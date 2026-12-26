# @navin_hill/auth-oidc

OIDC/JWT external verifier `AuthAdapter`: verifies bearer JWTs (JWKS, static key or local HS256 secret) and maps claims to platform sessions.

## Overview

Implements the `AuthAdapter` port from `@navin_hill/contracts` with `kind: "oidc"`. It is stateless: each request presents a JWT that is verified locally with `jose` against a remote JWKS, a static public key, or a local HS256 secret. Verified claims are mapped to an `oidc_<sub>` user row and resolved through the core session loader into the same `Session` contract every surface reads. No handler or login route is mounted; the host's existing login page and the external IdP keep working. Choose it when an external IdP already mints JWTs and should remain the source of identity.

## Install

```sh
pnpm add @navin_hill/auth-oidc
```

Depends on `jose` (`^6.3.1`), `@navin_hill/contracts`, `@navin_hill/core` and `@navin_hill/db`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createOidcAuth } from "@navin_hill/auth-oidc";

const auth = createOidcAuth({
  db,
  issuer: "https://idp.example.com/",
  audience: "https://api.example.com",
  jwksUrl: "https://idp.example.com/.well-known/jwks.json",
  claims: { org: "org_id" },
  // syncRoles: true,               // opt-in: sync membership role from the token role claim
  // trustPlatformRoleClaim: true,  // opt-in: accept admin/super_admin platform claims
});

const session = await auth.getSession(request); // reads "Authorization: Bearer <jwt>"
```

For local development, `createOidcAuth({ db, issuer: "https://local.test", audience: "api", localSecret })` verifies HS256 tokens and defaults `algorithms` to `["HS256"]`.

## Options (`OidcAuthOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `db` | `SystemsDb` | required | Database for user upserts and session loading. |
| `issuer`, `audience` | `string` | required | Expected `iss` and `aud` claims. |
| `jwksUrl` | `string` | - | Remote JWKS endpoint. One of `jwksUrl`, `publicKey` or `localSecret` is required. |
| `publicKey` | `string \| JWK \| JsonWebKey` | - | Static public key: PEM (SPKI) string, JWK object, or JWK JSON string. |
| `algorithms` | `string[]` | `["RS256", "ES256"]`, or `["HS256"]` for `localSecret`-only setups | Allowed JWS algorithms; an empty array is treated as unset. |
| `localSecret` | `string` | - | Shared secret for local/dev HS256 tokens. |
| `claims` | `OidcClaimMapping` | `sub`, `email`, `name`, `org`, `roles`, `platform_role`/`platformRole` | Claim name overrides: `{ subject, email, name, org, roles, platformRole }`. |
| `headerName` | `string` | `"authorization"` | Header carrying the token; expects `Bearer <jwt>`. A custom header may also carry a bare token (no whitespace). |
| `syncRoles` | `boolean` | `false` | Sync membership `role` from the role claim when the org claim resolves to an existing membership. |
| `trustPlatformRoleClaim` | `boolean` | `false` | Apply a platform-role claim of `"admin"` or `"super_admin"` to the user row. |
| `clockToleranceSeconds` | `number` | `30` | Clock tolerance for `exp`/`nbf`/`iat`. |

## API

`createOidcAuth(options: OidcAuthOptions): OidcAuthAdapter`, where `OidcAuthAdapter extends AuthAdapter` and narrows `kind` to `"oidc"`. The package also exports the types `OidcAuthOptions`, `OidcClaimMapping` and `OidcAuthAdapter`.

## Notes

- The factory throws `Error("auth-oidc requires one of jwksUrl, publicKey or localSecret")` when no credential is configured. Precedence is `jwksUrl` (remote JWKS via `createRemoteJWKSet`), else `publicKey` (header `alg` must be in the algorithm list before key import), else `localSecret`.
- Missing headers, malformed or expired tokens, wrong issuer/audience, a missing subject or a banned user make `getSession` return `null`. There is no `handler` and no `activateOrganization`; the active organization is derived from the token on each request.
- User mapping: id is `oidc_<sub>` (a `sub` already starting with `oidc_` is not prefixed twice); email falls back to `<sub>@oidc.local` and name falls back to the email. Each valid request upserts only `name`, `email` and `updatedAt`, so locally set bans and platform roles survive.
- Organization claims never create memberships. The `org` claim (a string, or an object with `id`/`organizationId`/`orgId`) is honoured only when it matches an organization the user already belongs to by id or slug; otherwise the personal (or first) organization is selected. Memberships are managed inside the platform.
- Role claim handling: comma-separated string or array, lowercased, defaulting to `["member"]`. `syncRoles` runs only when the org claim resolved and only selects a role that exists for that organization (built-in or custom); ownership/last-owner guard failures keep the existing role. `trustPlatformRoleClaim` only elevates to `admin` or `super_admin`, never demotes, ignores guarded failures, and defaults to off because platform roles should be set locally.
- Tests cover HS256, RS256/ES256 static keys (JWK and PEM), a mocked JWKS fetch, custom claim mapping and header names, org/role/platform-role trust rules and banned users.

## Related packages

- `@navin_hill/auth-better-auth`
- `@navin_hill/auth-none`
- `@navin_hill/http-hono`
