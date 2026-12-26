import type { AuthAdapter } from "@navin_hill/contracts";
import {
  findUserById,
  getMembership,
  listOrganizationsForUser,
  listRoles,
  loadSessionForUser,
  updateMemberRole,
  updatePlatformUser,
} from "@navin_hill/core";
import { type SystemsDb, users } from "@navin_hill/db";
import {
  createRemoteJWKSet,
  decodeProtectedHeader,
  importJWK,
  importSPKI,
  type JWK,
  jwtVerify,
} from "jose";

/** JWT claim names used to map an external identity into the platform user/session. */
export interface OidcClaimMapping {
  subject?: string;
  email?: string;
  name?: string;
  org?: string;
  roles?: string;
  platformRole?: string;
}

export interface OidcAuthOptions {
  db: SystemsDb;
  /** Expected `iss` claim. */
  issuer: string;
  /** Expected `aud` claim. */
  audience: string;
  /** Remote JWKS endpoint (e.g. https://issuer/.well-known/jwks.json). */
  jwksUrl?: string;
  /** Static public key: PEM (SPKI) string, JWK object, or JWK JSON string. */
  publicKey?: string | JWK | JsonWebKey;
  /** Allowed JWS algorithms (default ["RS256", "ES256"], or ["HS256"] for localSecret-only setups). */
  algorithms?: string[];
  /** Shared secret for local/dev HS256 tokens. */
  localSecret?: string;
  /** Claim name overrides (defaults: sub, email, name, org, roles, platform_role/platformRole). */
  claims?: OidcClaimMapping;
  /** Request header carrying the token (default "authorization", expects `Bearer <jwt>`). */
  headerName?: string;
  /**
   * When true, an org claim that resolves to an existing membership also syncs
   * members.role from the token's role claim. Default false (membership roles are managed here).
   */
  syncRoles?: boolean;
  /**
   * When true, a platform-role claim of "admin" or "super_admin" is applied to users.role.
   * Default false: platform roles are never taken from token claims unless explicitly trusted.
   */
  trustPlatformRoleClaim?: boolean;
  /** Clock tolerance in seconds for exp/nbf/iat (default 30). */
  clockToleranceSeconds?: number;
}

export interface OidcAuthAdapter extends AuthAdapter {
  readonly kind: "oidc";
}

const DEFAULT_ALGORITHMS = ["RS256", "ES256"] as const;
const DEFAULT_CLOCK_TOLERANCE_SECONDS = 30;
const PLATFORM_ROLES = ["user", "admin", "super_admin"] as const;
type PlatformRole = (typeof PLATFORM_ROLES)[number];
const PLATFORM_RANK: Record<string, number> = { user: 0, admin: 1, super_admin: 2 };
const encoder = new TextEncoder();

type Claims = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Claim helpers                                                               */
/* -------------------------------------------------------------------------- */

function claimName(value: string | undefined, fallback: string): string {
  return value && value.trim().length > 0 ? value.trim() : fallback;
}

function claimString(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

/** Org claim may be a plain id/slug string or an object carrying an id. */
function extractOrgClaim(value: unknown): string | null {
  const direct = claimString(value);
  if (direct) return direct;
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    return claimString(record.id) ?? claimString(record.organizationId) ?? claimString(record.orgId) ?? null;
  }
  return null;
}

/** Role claim may be a comma-separated string or an array of strings. */
function extractRoleClaim(value: unknown): { roles: string[]; present: boolean } {
  const out: string[] = [];
  const push = (raw: unknown): void => {
    if (typeof raw !== "string") return;
    for (const part of raw.split(",")) {
      const role = part.trim().toLowerCase();
      if (role && !out.includes(role)) out.push(role);
    }
  };
  if (Array.isArray(value)) for (const item of value) push(item);
  else push(value);
  return { roles: out.length > 0 ? out : ["member"], present: out.length > 0 };
}

function extractPlatformRoleClaim(claims: Claims, claimNameOverride: string | null): PlatformRole | null {
  const raw = claimNameOverride
    ? claims[claimNameOverride]
    : (claims.platform_role ?? claims.platformRole);
  const candidates = Array.isArray(raw) ? raw : [raw];
  for (const candidate of candidates) {
    const value = claimString(candidate)?.toLowerCase();
    if (value === "admin" || value === "super_admin") return value;
  }
  return null;
}

function extractBearerToken(request: Request, headerName: string): string | null {
  let raw: string | null;
  try {
    raw = request.headers.get(headerName);
  } catch {
    return null;
  }
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const bearer = /^Bearer\s+(\S+)$/i.exec(trimmed);
  if (bearer?.[1]) return bearer[1];
  // Non-Authorization custom headers may carry the bare token without the Bearer prefix.
  if (headerName.toLowerCase() !== "authorization" && !/\s/.test(trimmed)) return trimmed;
  return null;
}

/* -------------------------------------------------------------------------- */
/* JWT verification                                                            */
/* -------------------------------------------------------------------------- */

interface TokenVerifier {
  verify(token: string): Promise<Claims | null>;
}

async function importStaticPublicKey(publicKey: string | JWK | JsonWebKey, algorithm: string): Promise<CryptoKey | Uint8Array> {
  if (typeof publicKey === "string") {
    const trimmed = publicKey.trim();
    if (trimmed.startsWith("-----BEGIN")) return importSPKI(trimmed, algorithm);
    return importJWK(JSON.parse(trimmed) as JWK, algorithm);
  }
  return importJWK(publicKey as JWK, algorithm);
}

function createTokenVerifier(options: OidcAuthOptions): TokenVerifier {
  const configuredAlgorithms = options.algorithms && options.algorithms.length > 0 ? [...options.algorithms] : null;
  const symmetricOnly = Boolean(options.localSecret) && !options.jwksUrl && options.publicKey === undefined;
  const algorithms = configuredAlgorithms ?? (symmetricOnly ? ["HS256"] : [...DEFAULT_ALGORITHMS]);
  const verifyOptions = {
    issuer: options.issuer,
    audience: options.audience,
    algorithms,
    clockTolerance: options.clockToleranceSeconds ?? DEFAULT_CLOCK_TOLERANCE_SECONDS,
  };

  if (options.jwksUrl) {
    const jwks = createRemoteJWKSet(new URL(options.jwksUrl));
    return {
      async verify(token) {
        try {
          const { payload } = await jwtVerify(token, jwks, verifyOptions);
          return payload as Claims;
        } catch {
          return null;
        }
      },
    };
  }

  if (options.publicKey !== undefined) {
    const publicKey = options.publicKey;
    const keyCache = new Map<string, CryptoKey | Uint8Array>();
    return {
      async verify(token) {
        let headerAlgorithm: string | undefined;
        try {
          headerAlgorithm = decodeProtectedHeader(token).alg;
        } catch {
          return null;
        }
        if (!headerAlgorithm || !algorithms.includes(headerAlgorithm)) return null;
        try {
          let key = keyCache.get(headerAlgorithm);
          if (!key) {
            key = await importStaticPublicKey(publicKey, headerAlgorithm);
            keyCache.set(headerAlgorithm, key);
          }
          const { payload } = await jwtVerify(token, key, verifyOptions);
          return payload as Claims;
        } catch {
          return null;
        }
      },
    };
  }

  if (options.localSecret) {
    const key = new Uint8Array(encoder.encode(options.localSecret));
    return {
      async verify(token) {
        try {
          const { payload } = await jwtVerify(token, key, verifyOptions);
          return payload as Claims;
        } catch {
          return null;
        }
      },
    };
  }

  throw new Error("auth-oidc requires one of jwksUrl, publicKey or localSecret");
}

/* -------------------------------------------------------------------------- */
/* AuthAdapter                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * External OIDC/JWT verifier AuthAdapter. Stateless: each request presents a Bearer JWT
 * which is verified (JWKS, static PEM/JWK public key, or local HS256 secret), mapped to
 * an `oidc_*` user row, and resolved through loadSessionForUser(). No handler is mounted;
 * the host's existing login page keeps working for other methods.
 *
 * Organization claims never create memberships: the claim is honoured only when it matches
 * an organization (id or slug) the user already belongs to, otherwise the personal org is used.
 */
export function createOidcAuth(options: OidcAuthOptions): OidcAuthAdapter {
  const verifier = createTokenVerifier(options);
  const headerName = claimName(options.headerName, "authorization");
  const claims = {
    subject: claimName(options.claims?.subject, "sub"),
    email: claimName(options.claims?.email, "email"),
    name: claimName(options.claims?.name, "name"),
    org: claimName(options.claims?.org, "org"),
    roles: claimName(options.claims?.roles, "roles"),
    platformRole: options.claims?.platformRole?.trim() || null,
  };

  async function resolveOrgId(userId: string, orgClaim: string | null): Promise<string | null> {
    if (!orgClaim) return null;
    const organizations = await listOrganizationsForUser(options.db, userId);
    const match =
      organizations.find((organization) => organization.id === orgClaim) ??
      organizations.find((organization) => organization.slug === orgClaim);
    return match ? match.id : null;
  }

  async function syncPlatformRole(userId: string, claimed: PlatformRole | null): Promise<void> {
    if (!claimed) return;
    const existing = await findUserById(options.db, userId);
    const current = existing?.role ?? "user";
    // Only ever elevate from the claim; never demote a platform role from a token.
    if ((PLATFORM_RANK[claimed] ?? 0) <= (PLATFORM_RANK[current] ?? 0)) return;
    try {
      await updatePlatformUser(options.db, { userId, platformRole: claimed, actorUserId: userId });
    } catch {
      // Role-claim sync must never break authentication (e.g. last super_admin guard).
    }
  }

  async function syncMembershipRole(
    organizationId: string,
    userId: string,
    roleClaim: string[],
  ): Promise<void> {
    const membership = await getMembership(options.db, organizationId, userId);
    if (!membership) return;
    // Allow built-in roles and custom roles defined for this organization only.
    const validRoles = new Set((await listRoles(options.db, organizationId)).map((role) => role.name));
    const targetRole = roleClaim.find((role) => validRoles.has(role));
    if (!targetRole || membership.role === targetRole) return;
    try {
      await updateMemberRole(options.db, {
        organizationId,
        memberId: membership.id,
        role: targetRole,
        actorUserId: userId,
      });
    } catch {
      // Unknown role or ownership guard (last owner): keep the existing membership role.
    }
  }

  return {
    kind: "oidc",
    async getSession(request) {
      const token = extractBearerToken(request, headerName);
      if (!token) return null;
      const payload = await verifier.verify(token);
      if (!payload) return null;

      const subject = claimString(payload[claims.subject]);
      if (!subject) return null;

      const userId = subject.startsWith("oidc_") ? subject : `oidc_${subject}`;
      const email = claimString(payload[claims.email]) ?? `${subject}@oidc.local`;
      const name = claimString(payload[claims.name]) ?? email;
      const orgClaim = extractOrgClaim(payload[claims.org]);
      const roleClaim = extractRoleClaim(payload[claims.roles]);
      const trustedPlatformRole =
        options.trustPlatformRoleClaim === true
          ? extractPlatformRoleClaim(payload, claims.platformRole)
          : null;

      // Upsert only profile fields: banned flag and platform role set locally are preserved.
      await options.db
        .insert(users)
        .values({ id: userId, email, name, emailVerified: true })
        .onConflictDoUpdate({
          target: users.id,
          set: { name, email, updatedAt: new Date() },
        });

      await syncPlatformRole(userId, trustedPlatformRole);

      const resolvedOrgId = await resolveOrgId(userId, orgClaim);

      if (options.syncRoles === true && resolvedOrgId && roleClaim.present) {
        await syncMembershipRole(resolvedOrgId, userId, roleClaim.roles);
      }

      return loadSessionForUser(options.db, userId, {
        activeOrgId: resolvedOrgId,
        authMethod: "oidc",
      });
    },
  };
}
