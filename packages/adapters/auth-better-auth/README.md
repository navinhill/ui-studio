# @navin_hill/auth-better-auth

Better Auth `AuthAdapter`: email/password and social sign-in, organizations, teams, dynamic access control and sessions on PostgreSQL.

## Overview

Wraps a Better Auth instance (`better-auth` + `@better-auth/drizzle-adapter`) as the platform `AuthAdapter` from `@navin_hill/contracts` with `kind: "better-auth"`. Better Auth owns credentials, sessions and the `organization` plugin (organizations, members, invitations, teams, dynamic roles) stored in the shared `@navin_hill/db` `authSchema`; `getSession` delegates to Better Auth and then loads the platform `Session` (roles, permissions, platform role, active organization) through core's `loadSessionForUser`. Choose it for full multi-user authentication on a Postgres-compatible database, served through `@navin_hill/http-hono`, which forwards `/api/auth/*` to the handler. Targets Node and Workers via the matching database and runtime adapters.

## Install

```sh
pnpm add @navin_hill/auth-better-auth
```

Depends on `better-auth` and `@better-auth/drizzle-adapter` (`^1.7.32`), `@navin_hill/contracts`, `@navin_hill/core` and `@navin_hill/db`. Requires a migrated Postgres-compatible `SystemsDb` (`@navin_hill/db-pg`, `@navin_hill/db-neon`, or `@navin_hill/db-memory` for tests). Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createBetterAuth, createBetterAuthAuthAdapter } from "@navin_hill/auth-better-auth";
import { createHttpApp } from "@navin_hill/http-hono";
import { createNodeRuntime } from "@navin_hill/runtime-node";

const runtime = createNodeRuntime();
const auth = createBetterAuth({
  db,
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: "https://app.example.com",
  runtime, // selects secure cookies and IP headers
  organization: { teams: true, dynamicAccessControl: true, creatorRole: "owner" },
});
const app = createHttpApp({ db, runtime, auth: createBetterAuthAuthAdapter({ auth, db }) });
```

## Options (`BetterAuthOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `db` | `SystemsDb` | required | Drizzle database (Postgres provider) used for `authSchema` and platform session loading. |
| `secret` | `string` | required | Better Auth signing secret. |
| `baseURL` | `string` | required | Public base URL; also the default `trustedOrigins`. |
| `trustedOrigins` | `string[]` | `[baseURL]` | Allowed origins. |
| `runtime` | `RuntimeAdapter` | - | Drives `advanced.useSecureCookies` and `advanced.ipAddress.ipAddressHeaders`. |
| `emailAndPassword` | object | `enabled: true`, `minPasswordLength: 8` | `enabled`, `minPasswordLength`, `sendResetPassword({ user, url, token })`, `resetPasswordTokenExpiresIn`. |
| `emailVerification` | object | disabled | Enabled only when `sendVerificationEmail` is provided; `sendOnSignUp` defaults to `false`, `autoSignInAfterVerification` to `true`. |
| `rateLimit`, `socialProviders`, `plugins` | object, `Record<string, unknown>`, plugins | - | Passed through to Better Auth: `{ enabled?, window?, max? }`; provider map such as `{ google: { clientId, clientSecret } }`; extra plugins appended after the organization plugin. |
| `organization` | object | `teams: true`, `dynamicAccessControl: true`, `creatorRole: "owner"` | Organization plugin options. |

## API

`createBetterAuth(options: BetterAuthOptions)` returns the configured Better Auth instance (`BetterAuthInstance`); `createBetterAuthAuthAdapter({ auth, db })` wraps it as an `AuthAdapter` (`kind: "better-auth"`) with `handler`, `getSession` and `activateOrganization`. Also exported: `accessControl` (Better Auth `defaultStatements` merged with the platform `statements`), `builtinRoles` (`owner`, `admin`, `member` from `ROLE_PERMISSIONS`), and the types `BetterAuthOptions` and `BetterAuthInstance`.

## Notes

- Instance lifetime: the source comment specifies creating the instance per request on Workers and keeping a singleton on Node.
- Cookies: `advanced.useSecureCookies` is `runtime?.isProduction ?? baseURL.startsWith("https://")`. Pass `runtime` (for example `createCloudflareRuntime`) so production detection matches the deployment; without it, an `https://` base URL still enables secure cookies.
- IP headers: `cloudflare` uses `cf-connecting-ip`; `netlify` uses `x-nf-client-connection-ip`, `x-forwarded-for`; `vercel` uses `x-real-ip`, `x-forwarded-for`; any other or missing `runtime` uses `x-forwarded-for`.
- `getSession` calls `auth.api.getSession({ headers: request.headers })`, reads `session.activeOrganizationId`, and returns `loadSessionForUser(db, user.id, { activeOrgId, authMethod: "better-auth" })`, or `null` when Better Auth has no session.
- `activateOrganization(request, organizationId)` calls Better Auth's `setActiveOrganization` and rethrows failures as `DomainError.forbidden`; `@navin_hill/http-hono` invokes it from `POST /api/orgs/:orgId/activate`.
- The handler is exposed as `adapter.handler(request)`; `http-hono` mounts it at `/api/auth/*` for all methods when present, and platform routes then authenticate via the Better Auth session cookie.
- Password reset and email verification are only wired when `emailAndPassword.sendResetPassword` or `emailVerification.sendVerificationEmail` is supplied (for example from `@navin_hill/notifications/email`); the `emailVerification` block is omitted entirely when no callback is given.
- Requires the platform migrations (`authSchema` tables) to exist in the database. Extra Better Auth plugins (admin, passkey, magic-link, two-factor, api-key, sso, scim) can be appended through `plugins`.

## Related packages

- `@navin_hill/auth-none`
- `@navin_hill/auth-oidc`
- `@navin_hill/http-hono`
- `@navin_hill/db-pg`
- `@navin_hill/runtime-node`
