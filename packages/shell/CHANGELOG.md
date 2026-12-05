# @navin_hill/ui-studio-shell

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
- Updated dependencies [e2497ff]
  - @navin_hill/ui-studio@0.1.6

## 0.1.5

### Patch Changes

- 7d37470: fix(shell): stop the placeholder sidebar user pointing at `/avatar.png`
  
  The default `ShellUser` shipped with an avatar path that no consuming app has on
  disk, so every consumer requested a missing asset and logged a 404 until it
  injected a real user. The placeholder now has an empty avatar and renders the
  initials fallback instead.
- Updated dependencies [7d37470]
  - @navin_hill/ui-studio@0.1.5

## 0.1.4

### Patch Changes

- 9be5220: fix(shell): complete the Explorer header icon row — add Refresh Explorer and Collapse All Folders actions (design-system Button + lucide icons), wired to the file tree state
- Updated dependencies [9be5220]
  - @navin_hill/ui-studio@0.1.4

## 0.1.3

### Patch Changes

- 4812c38: chore: validate OIDC trusted publisher flow end-to-end
- Updated dependencies [4812c38]
  - @navin_hill/ui-studio@0.1.3

## 0.1.0

### Initial release

- Workstation shell chrome (`shell/*`): workstation-shell, settings-sheet, layout-menu, nav-customization, nav-sidebar, search-dialog, …
- AI/IDE workbench (`ai-elements/*`), dashboards (`dashboard/*`), calendar views
- App registry folded in (`registry/*`, `manifest`, `context`)
- One-way dependency on `@navin_hill/ui-studio`; no MakerKit (`@kit/*`) dependency
