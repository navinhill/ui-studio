---
name: app-import
description: Fold an external app into studio-admin as an importable package — register its manifest, migrate its data layer (Path A vs B), map its theme tokens, and wash its provider/LLM calls behind the host contract. Use when adding/importing an app (Sherlock, StoryBoard, Realtor, or any compatible React app) into the content panel, or when wiring the host capability contract (data/storage/chat) for a new app.
---

# App Import

Import a compatible React app so it renders in the studio-admin content panel,
appears in the sidebar + settings rail, and adopts the host's identity/auth/data
model — without coupling to a concrete backend.

## The contract (north star)

An app imports a **capability**, never a concrete backend. The host provides:

- `account` — resolved tenant (`{ id, isPersonal }`)
- `data` — `AppDataController` (get/put/remove/list/subscribe), account-scoped
- `storage` — `StorageAdapter` (bucket put/url/remove)
- `chat` — `ChatTransport` (model-agnostic stream; Agency Gateway)

The app never imports `@supabase/supabase-js`, `firebase/firestore`,
`better-sqlite3`, or `@google/genai`. Described in
`@navin_hill/ui-studio-shell/context` (node_modules).

## The shape

| Piece                       | Location                                                             |
| --------------------------- | -------------------------------------------------------------------- |
| Contract types              | `@navin_hill/ui-studio-shell/{manifest,context}`                     |
| Registry + mount + settings | `@navin_hill/ui-studio-shell/registry/*`                             |
| Host AppContext (Supabase)  | `apps/web/lib/apps/app-context.client.ts`                            |
| App Catalog (Layer 1)       | `apps/web/lib/apps/catalog.ts` (`BUILT_IN_APPS` + `IMPORTABLE_APPS`) |
| Client loaders (imports)    | `apps/web/lib/apps/loaders.client.ts`                                |
| Account resolver            | `apps/web/lib/server/workspace/resolve-workspace-account.ts`         |
| Installed-apps data layer   | `workspace/apps/_lib/{schemas,server}`                               |
| Schema (Path B)             | `apps/web/supabase/schemas/18-installed-apps.sql`                    |

## Import recipe

1. **Vet with iframe first (fit/feel).** Register an `iframe` manifest pointing
   at the app's deployed URL to preview it without a runtime port.
2. **Choose the data path (the hard decision):**
   - **Path B (default for permissioned apps)** — migrate tables into `public`
     with an `account_id` FK, RLS on, column-level grants. The app inherits the
     tenant model. Authorization is enforced by the host.
   - **Path A (external)** — keep the app's own Neon/S3/Drive; store non-secret
     connection metadata in `app_connections`, credentials in Supabase Vault.
     **Cannot be RLS-enforced** — access control lives in the external system.
3. **Port the UI.** Copy into `packages/studio-<app>` (published as
   `@navin_hill/studio-<app>`),
   swap the router off `react-router-dom` (or keep an internal hash router),
   read theme **semantic tokens** (never raw hex).
4. **Wash providers.** Replace direct `@google/genai` etc. with `ctx.chat` /
   `ctx.data`. Keys stay server-side.
5. **Register the manifest** in `apps/web/lib/apps/catalog.ts`:
   - Built-in seed page → `BUILT_IN_APPS` with `mount: 'route'`, `route`, `group`.
   - Imported package → `IMPORTABLE_APPS` with `mount: 'content-panel'` (or
     `iframe`/`full-bleed`/`custom`), `capabilities`, optional `settings`.
   - Put the lazy `loader` in `apps/web/lib/apps/loaders.client.ts` (client-only
     — a function never crosses the RSC boundary; the catalog holds metadata
     only).
     Nav/search/settings all read the registry automatically — **no separate
     wiring step**. A manifest IS the nav entry, search row, and settings section.
6. **Ship the schema** when Path B: add `apps/web/supabase/schemas/NN-<app>.sql`,
   mirror into a migration, add `database.types.ts` rows, enable RLS +
   column-scoped grants + `account_id = auth.uid() OR has_role_on_account(id)`
   (personal accounts have no membership row).

## Constraints / traps

- **Personal accounts have no membership row.** Every RLS policy must include
  `account_id = (select auth.uid()) OR has_role_on_account(account_id)`.
- **`ALTER TYPE ... ADD VALUE` fails inside a migration transaction.** Reuse
  existing permissions (`settings.manage`) rather than adding enum values.
- **Column privileges beat RLS for identity columns.** grant `update (cols)`,
  never table-level UPDATE on tables with `account_id`/FK identity columns.
- **`cleanupUnusedCatalogs: true`** prunes `pnpm-workspace.yaml` entries with no
  referent — add the `package.json` dep in the same pass.
- **Theme is free if you hold discipline** — semantic tokens, one-time
  token-name mapping for apps with their own design tokens.

## After import

- `pnpm --filter web typecheck` then `pnpm --filter web build`.
- If schema/RMSS changed, run the RLS review: `/rls-review` (cloud-only DB — no
  local pgTAP suite; verify against the live project).
- Update `planning/research/audit/app-import-framework-audit.md` with the new
  documented app + any deviations.
