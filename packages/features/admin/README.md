# @navin_hill/admin

Platform-admin feature: user moderation, organization lookup, platform stats and a React admin panel.

## Overview

`@navin_hill/admin` exposes the platform-level administration services from `@navin_hill/core`. Unlike organization roles in the single permission registry, platform administration is driven by the user's platform role (`user`, `admin`, `super_admin`) and `admin:*` permission keys are never granted by an organization role. The `./react` entry renders a stats/moderation panel on `@navin_hill/ui-studio` primitives and semantic tokens.

## Install

```sh
pnpm add @navin_hill/admin
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import the tokens once in your app stylesheet:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  getPlatformStats,
  isPlatformAdmin,
  listPlatformUsers,
  requirePlatformAdmin,
  updatePlatformUser,
} from "@navin_hill/admin";
import type { Session } from "@navin_hill/contracts";
import type { SystemsDb } from "@navin_hill/db";

export async function banUser(db: SystemsDb, session: Session | null, userId: string) {
  const admin = requirePlatformAdmin(session);
  await updatePlatformUser(db, {
    userId,
    banned: true,
    banReason: "Abuse report",
    actorUserId: admin.user.id,
  });
  return { stats: await getPlatformStats(db), users: await listPlatformUsers(db, { search: "example" }) };
}
```

```tsx
import { AdminPanel } from "@navin_hill/admin/react";

<AdminPanel
  stats={{ users: 120, organizations: 18, projects: 42, bannedUsers: 1 }}
  users={users}
  organizations={organizations}
  canManage={isPlatformAdmin(session)}
  currentUserId={session?.user.id}
  onSearchUsers={(search) => setSearch(search)}
  onUpdateUser={(userId, patch) => saveUser(userId, patch)}
/>
```

## API

- `.` — `isPlatformAdmin`, `requirePlatformAdmin`, `listPlatformUsers(db, { search?, limit? })`, `updatePlatformUser(db, { userId, platformRole?, banned?, banReason?, banExpiresAt?, actorUserId })`, `listPlatformOrganizations(db, { search?, limit? })`, `getPlatformStats(db)`, `listUserOrganizations(db, userId)`; types `PlatformUserSummary`, `PlatformOrganizationSummary`.
- `./react` — `AdminPanel` with props `stats` (`{ users, organizations, projects, bannedUsers }`), `users`, `organizations`, `canManage`, `currentUserId?`, `onSearchUsers?(search)`, `onUpdateUser?(userId, patch)`; type `AdminPanelProps`.

## Notes

- `isPlatformAdmin` accepts sessions whose `platformRole` is `admin` or `super_admin`. `requirePlatformAdmin` throws `unauthorized` without a session and `forbidden` for other roles.
- `updatePlatformUser` refuses to let an actor demote or ban themselves and refuses to demote the last `super_admin`. Banning a user deletes their sessions immediately. Every update writes an `admin.user_updated` audit event with before/after state.
- `listPlatformUsers` / `listPlatformOrganizations` clamp `limit` to 1..500 (default 100) and search by email/name or name/slug respectively.
- `AdminPanel` disables destructive controls when `canManage` is false and hides self-demote/ban actions for `currentUserId`; it uses `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/core` — implementation of the admin services.
- `@navin_hill/contracts` — `Session` and `admin:*` permission keys.
- `@navin_hill/audit` — audit log that receives `admin.user_updated` events.
- `@navin_hill/access` — organization-level role controls.
