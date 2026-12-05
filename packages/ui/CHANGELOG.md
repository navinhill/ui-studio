# @navin_hill/ui-studio

## 0.1.6

### Patch Changes

- e2497ff: feat(shell): surface slots for terminal, chat and context panels
  
  `WorkstationShell` now accepts `terminalSlot`, `chatSlot` and `contextSlot`.
  The shell keeps ownership of placement, sizing, docking and the maximize /
  collapse controls, and hands those controls to the slot as a render prop so a
  host can drive them. Built-in surfaces remain the fallback, so the shell is
  still usable standalone.
  
  This is what lets the desktop host run a live PTY, a real filesystem explorer
  and its own chat surface inside the shell instead of the built-in mocks.

## 0.1.5

### Patch Changes

- 7d37470: fix(shell): stop the placeholder sidebar user pointing at `/avatar.png`
  
  The default `ShellUser` shipped with an avatar path that no consuming app has on
  disk, so every consumer requested a missing asset and logged a 404 until it
  injected a real user. The placeholder now has an empty avatar and renders the
  initials fallback instead.

## 0.1.4

### Patch Changes

- 9be5220: fix(shell): complete the Explorer header icon row — add Refresh Explorer and Collapse All Folders actions (design-system Button + lucide icons), wired to the file tree state

## 0.1.3

### Patch Changes

- 4812c38: chore: validate OIDC trusted publisher flow end-to-end

## 0.1.2

### Patch Changes

- ship `@types/chroma-js` as a dependency so consumers typecheck under `strict`

## 0.1.1

### Patch Changes

- fix `./theme/*` wildcard exports to include explicit extensions (`.ts` + `styles/*.css`) so Node ESM resolution works

## 0.1.0

### Initial release

- Design system takeover from studio-admin, fully decoupled from MakerKit (`@kit/*`): zero `@kit` imports/deps
- UI primitives (Base UI + shadcn derived): 29 subpath exports (`button`, `dialog`, `select`, `tabs`, `slider`, `toast`, `utils`, …)
- Theme engine: `theme/*` (presets, color converter, fonts, shadows, style profiles, CSS parser, code generator)
- Theme store + provider: `store/theme-store`, `store/theme-provider`
- Customizer UI: `customizer`, `shell-surface-select`
