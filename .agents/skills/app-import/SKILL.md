---
name: app-import
description: Fold a compatible React app into the ui-studio shell and builder ecosystem — declare its AppManifest, adopt semantic theme tokens, and isolate backend/AI dependencies behind the host AppContext capability contract (data/storage/chat). Use when importing or authoring an app package for @navin_hill/ui-studio-shell or @navin_hill/ui-studio-builder.
---

# App Import

Import or author a React app so it mounts cleanly inside `@navin_hill/ui-studio-shell`
(content panel, full-bleed, or sandboxed iframe), integrates with sidebar navigation,
search, and settings, and stays completely decoupled from any concrete backend.

## The Capability Contract (North Star)

An app imports **capabilities**, never a concrete backend or provider SDK.
The host injects `AppProps` (`{ account, ctx }`) defined in `packages/shell/src/context.ts`:

- `account` — resolved tenant (`{ id, isPersonal }`)
- `ctx.data` — `AppDataController` (`get`, `put`, `remove`, `list`, `subscribe`), scoped to the app & account
- `ctx.storage` — `StorageAdapter` (`put`, `url`, `remove`)
- `ctx.chat` — `ChatTransport` (`stream(request, onText)`) — model-agnostic streaming transport

The app never imports database drivers, cloud storage SDKs, or LLM vendor clients directly.

## Owning Modules in `ui-studio`

| Concern | Owning Path |
| --- | --- |
| Capability contract (`AppContext`, `AppProps`) | `packages/shell/src/context.ts` |
| Manifest schema (`AppManifest`, `AppMount`, `AppCapability`) | `packages/shell/src/manifest.ts` |
| Host registry & mount runtime | `packages/shell/src/registry/{registry-provider,app-mount,settings}.ts*` |
| Builder manifest exporter | `packages/builder` (`exportAppManifest`) |
| Theme tokens & semantic CSS bridge | `packages/theme` (`@navin_hill/ui-studio-theme`) |

## Import Recipe

1. **Preview with `iframe` first (optional fit check).** Declare a manifest with `mount: 'iframe'` and `iframe: { src, sandbox }` to verify layout fit before porting code.
2. **Decouple data & AI calls.** Replace direct database, storage, or LLM client imports with `ctx.data`, `ctx.storage`, and `ctx.chat`. Declare required capabilities in `manifest.capabilities` (`'data' | 'storage' | 'chat'`) so the host verifies them before mounting.
3. **Adopt semantic theme tokens.** Replace hardcoded colors, fonts, and radii with `@navin_hill/ui-studio-theme` semantic tokens (`--background`, `--card`, `--foreground`, `--primary`, `--border`, `--ui-radius-{shell,panel,control,pill}`). Both light and dark modes work automatically when tokens are respected.
4. **Normalize routing.** Keep internal navigation self-contained (hash routing or local state) so the app does not fight the host shell's router.
5. **Define one `AppManifest`.** Provide `appId` (`^[a-z0-9][a-z0-9-]*$`), `title`, `mount` (`'content-panel' | 'full-bleed' | 'iframe' | 'custom'`), `route`, `group`, optional `capabilities`, optional `settings` (`AppSettingsSection`), and a lazy `loader: () => Promise<{ default: ComponentType<AppProps> }>`.
6. **Verify end-to-end.** Run `pnpm typecheck`, mount the app inside the shell across light & dark modes, and confirm navigation, search, and settings entries resolve strictly from the manifest.

## Rules & Pitfalls

- **One manifest drives everything.** Navigation, command search, mount mode, and settings rail entries derive from `AppManifest` — never maintain parallel hardcoded registries.
- **No host-specific leaks.** Do not hardcode a specific host app's paths, auth layer, or database schema inside an imported app package.
- **Settings stay owned by the app.** Contribute an `AppSettingsSection` (`id`, `label`, optional lazy `render`); the host prefixes `appId` to avoid collisions.
