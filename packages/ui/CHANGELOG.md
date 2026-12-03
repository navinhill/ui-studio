# @navin_hill/ui-studio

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
