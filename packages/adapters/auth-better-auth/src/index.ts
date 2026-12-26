import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import {
  ALL_PERMISSIONS,
  type AuthAdapter,
  ROLE_PERMISSIONS,
  type RuntimeAdapter,
  statements,
  toStatementMap,
} from "@navin_hill/contracts";
import { DomainError, loadSessionForUser } from "@navin_hill/core";
import { type SystemsDb, authSchema } from "@navin_hill/db";
import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/organization/access";

/**
 * Better Auth access control built from the platform permission registry.
 * defaultStatements supplies the resources Better Auth's own organization endpoints
 * check (organization, member, invitation, team, ac); our statements add the rest.
 */
const platformStatements = { ...defaultStatements, ...statements } as const;
export const accessControl = createAccessControl(platformStatements);

type RoleStatements = Parameters<typeof accessControl.newRole>[0];

function roleStatements(permissions: readonly string[]): RoleStatements {
  const expanded = permissions.includes("*") ? ALL_PERMISSIONS : permissions;
  return toStatementMap(expanded) as RoleStatements;
}

export const builtinRoles = {
  owner: accessControl.newRole(roleStatements(ROLE_PERMISSIONS.owner)),
  admin: accessControl.newRole(roleStatements(ROLE_PERMISSIONS.admin)),
  member: accessControl.newRole(roleStatements(ROLE_PERMISSIONS.member)),
};

type BetterAuthConfig = NonNullable<Parameters<typeof betterAuth>[0]>;
type BetterAuthPlugins = NonNullable<BetterAuthConfig["plugins"]>;

export interface BetterAuthOptions {
  db: SystemsDb;
  secret: string;
  baseURL: string;
  trustedOrigins?: string[];
  runtime?: RuntimeAdapter;
  emailAndPassword?: {
    enabled?: boolean;
    minPasswordLength?: number;
    /** Send password reset email (wire @navin_hill/notifications/email). */
    sendResetPassword?: (params: { user: { id: string; email: string; name: string }; url: string; token: string }) => Promise<void> | void;
    resetPasswordTokenExpiresIn?: number;
  };
  /** Enable email verification when sendVerificationEmail is provided. */
  emailVerification?: {
    sendVerificationEmail?: (params: { user: { id: string; email: string; name: string }; url: string; token: string }) => Promise<void> | void;
    sendOnSignUp?: boolean;
    autoSignInAfterVerification?: boolean;
  };
  /** Enable/disable Better Auth's built-in rate limiter. */
  rateLimit?: { enabled?: boolean; window?: number; max?: number };
  /** Provider map passed through to Better Auth (e.g. { google: { clientId, clientSecret } }). */
  socialProviders?: Record<string, unknown>;
  /** Extra Better Auth plugins (admin, passkey, magic-link, two-factor, api-key, sso, scim, ...). */
  plugins?: BetterAuthPlugins;
  organization?: {
    teams?: boolean;
    dynamicAccessControl?: boolean;
    creatorRole?: "owner" | "admin";
  };
}

function ipHeadersFor(runtime: RuntimeAdapter | undefined): string[] {
  switch (runtime?.kind) {
    case "cloudflare":
      return ["cf-connecting-ip"];
    case "netlify":
      return ["x-nf-client-connection-ip", "x-forwarded-for"];
    case "vercel":
      return ["x-real-ip", "x-forwarded-for"];
    default:
      return ["x-forwarded-for"];
  }
}

/** Creates the Better Auth instance (per request on Workers, singleton on Node). */
export function createBetterAuth(options: BetterAuthOptions) {
  return betterAuth({
    appName: "navin",
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: options.trustedOrigins ?? [options.baseURL],
    database: drizzleAdapter(options.db, { provider: "pg", schema: authSchema }),
    emailAndPassword: {
      enabled: options.emailAndPassword?.enabled ?? true,
      minPasswordLength: options.emailAndPassword?.minPasswordLength ?? 8,
      ...(options.emailAndPassword?.sendResetPassword
        ? {
            sendResetPassword: async (data: { user: { id: string; email: string; name: string }; url: string; token: string }) => {
              await options.emailAndPassword?.sendResetPassword?.({ user: data.user, url: data.url, token: data.token });
            },
          }
        : {}),
      ...(options.emailAndPassword?.resetPasswordTokenExpiresIn
        ? { resetPasswordTokenExpiresIn: options.emailAndPassword.resetPasswordTokenExpiresIn }
        : {}),
    },
    ...(options.emailVerification?.sendVerificationEmail
      ? {
          emailVerification: {
            sendVerificationEmail: async (data: { user: { id: string; email: string; name: string }; url: string; token: string }) => {
              await options.emailVerification?.sendVerificationEmail?.({ user: data.user, url: data.url, token: data.token });
            },
            sendOnSignUp: options.emailVerification.sendOnSignUp ?? false,
            autoSignInAfterVerification: options.emailVerification.autoSignInAfterVerification ?? true,
          },
        }
      : {}),
    ...(options.rateLimit ? { rateLimit: options.rateLimit } : {}),
    socialProviders: options.socialProviders as never,
    advanced: {
      useSecureCookies: options.runtime?.isProduction ?? options.baseURL.startsWith("https://"),
      ipAddress: { ipAddressHeaders: ipHeadersFor(options.runtime) },
    },
    plugins: [
      organization({
        ac: accessControl,
        roles: builtinRoles,
        creatorRole: options.organization?.creatorRole ?? "owner",
        dynamicAccessControl: {
          enabled: options.organization?.dynamicAccessControl ?? true,
        },
        teams: { enabled: options.organization?.teams ?? true },
      }),
      ...(options.plugins ?? []),
    ] as BetterAuthPlugins,
  });
}

export type BetterAuthInstance = ReturnType<typeof createBetterAuth>;

/** Wraps a Better Auth instance as the platform AuthAdapter (session contract + handler). */
export function createBetterAuthAuthAdapter(params: {
  auth: BetterAuthInstance;
  db: SystemsDb;
}): AuthAdapter {
  const { auth, db } = params;
  return {
    kind: "better-auth",
    handler: (request) => auth.handler(request),
    async getSession(request) {
      const result = await auth.api.getSession({ headers: request.headers });
      if (!result) return null;
      const activeOrganizationId =
        (result.session as { activeOrganizationId?: string | null }).activeOrganizationId ?? null;
      return loadSessionForUser(db, result.user.id, {
        activeOrgId: activeOrganizationId,
        authMethod: "better-auth",
      });
    },
    async activateOrganization(request, organizationId) {
      try {
        const api = auth.api as unknown as {
          setActiveOrganization(input: { headers: Headers; body: { organizationId: string } }): Promise<unknown>;
        };
        await api.setActiveOrganization({
          headers: request.headers,
          body: { organizationId },
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to switch organization";
        throw DomainError.forbidden(message);
      }
    },
  };
}
