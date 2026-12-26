# @navin_hill/auth

Auth feature: session helpers, local-owner bootstrap, auth adapter composition and React sign-in/sign-up/password screens.

## Overview

`@navin_hill/auth` exposes the identity helpers from `@navin_hill/core` and the `Session` / `AuthAdapter` contracts from `@navin_hill/contracts`. Every surface (HTTP guards, UI, MCP, agents) reads sessions through the `AuthAdapter` contract; concrete adapters (`@navin_hill/auth-better-auth`, `@navin_hill/auth-oidc`, `@navin_hill/auth-none`) implement it and never import feature packages. The `./react` entry provides auth forms built on `@navin_hill/ui-studio` primitives and semantic tokens.

## Install

```sh
pnpm add @navin_hill/auth
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import tokens once:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { loadSessionForUser, sessionCan, composeAuthAdapters, createApiKeyAuthAdapter } from "@navin_hill/auth";
import type { SystemsDb } from "@navin_hill/db";

export async function currentSession(db: SystemsDb, userId: string) {
  const session = await loadSessionForUser(db, userId, { activeOrgId: null, authMethod: "better-auth" });
  return { session, canCreateProject: sessionCan(session, "project:create") };
}

// Compose a primary adapter with API-key (and OAuth bearer) fallback.
export const auth = (db: SystemsDb, primary: Parameters<typeof composeAuthAdapters>[0]) =>
  composeAuthAdapters(primary, createApiKeyAuthAdapter(db));
```

```tsx
import { SignInForm } from "@navin_hill/auth/react";

<SignInForm
  onSignIn={async ({ email, password }) => signIn.email({ email, password })}
  onSwitchToSignUp={() => navigate("/sign-up")}
/>
```

## API

- `.` — `loadSessionForUser(db, userId, { activeOrgId?, authMethod })`, `getOrgAccess(db, organizationId, userId)`, `ensureLocalOwner(db, { id?, email?, name?, platformRole? })`, `LOCAL_OWNER_ID`, `createApiKeyAuthAdapter(db)`, `composeAuthAdapters(primary, ...fallbacks)`, `sessionCan(session, permission)`, `hasPermission`, `isBuiltinRole`; types `AuthAdapter`, `AuthMethod`, `Session`, `SessionOrganization`, `SessionUser`.
- `./react` — `SignInForm` (`onSignIn`, `onSwitchToSignUp`, `title`, `description`), `SignUpForm` (`onSignUp`, `onSwitchToSignIn`, `title`, `description`), `UserBadge` (`user`, `onSignOut`), `ForgotPasswordForm` (`onRequestReset`, `onBackToSignIn`), `ResetPasswordForm` (`token`, `onResetPassword`, `onDone`); types `SignInValues`, `SignUpValues`, `SignInFormProps`, `SignUpFormProps`, `UserBadgeProps`, `ForgotPasswordFormProps`, `ResetPasswordFormProps`.

## Notes

- `loadSessionForUser` returns `null` for missing or actively banned users, ensures the user's personal organization exists, picks the requested organization if the user is still a member (otherwise personal/first), and expands built-in and dynamic roles into `session.permissions`. Banned status is checked by `isUserBanned` (an expired `banExpires` lifts the ban).
- `ensureLocalOwner` creates the synthetic authless owner for browser/local/static modes so the same org/member/project code paths run without an auth provider.
- `composeAuthAdapters(primary, ...fallbacks)` keeps the primary adapter's `kind` and handler. Requests carrying an `authorization` or `x-api-key` header try fallbacks first (so API keys / OAuth bearer tokens beat ambient cookies or local identity); other requests try the primary first, then fallbacks when it returns no session.
- Forms call `onSignIn`/`onSignUp`/`onRequestReset`/`onResetPassword` callbacks and surface thrown errors inline; wire them to your adapter's endpoints. `ResetPasswordForm` checks that the two passwords match before calling back. React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/contracts` — `Session` and `AuthAdapter` contracts.
- `@navin_hill/core` — session resolution and adapter composition.
- `@navin_hill/access` — roles and permissions shown in the UI.
- `@navin_hill/organizations` — organization switching after sign-in.
- `@navin_hill/projects` — the tenant-scoped screens auth forms lead into.
