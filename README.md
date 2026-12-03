# ui-studio

The design system, UI primitives and shell for Studio Admin — by [@navin_hill](https://github.com/navinhill).

This is a **takeover** of the design system out of the `studio-admin` monorepo, fully
decoupled from MakerKit: there is no `@kit/*` dependency anywhere in this repo.

For internal use and development. Published to the `@navin_hill` npm organization
(scoped packages are `restricted` = private by default on npm).

## Packages

| Package | Contents | Import examples |
| --- | --- | --- |
| `@navin_hill/ui-studio` | Theme engine (`theme/*`), theme store (`store/*`), theme customizer panel (`customizer`, `shell-surface-select`), and the UI primitives | `@navin_hill/ui-studio/button`, `@navin_hill/ui-studio/theme/presets`, `@navin_hill/ui-studio/customizer` |
| `@navin_hill/ui-studio-shell` | Workstation shell chrome (`shell/*`), settings sheet, AI/IDE workbench (`ai-elements/*`), dashboards (`dashboard/*`), app registry (`registry/*`) | `@navin_hill/ui-studio-shell/shell/workstation-shell`, `@navin_hill/ui-studio-shell/registry/registry-provider` |

Dependency direction is one-way: `ui-studio-shell` → `ui-studio` → external npm deps only
(`@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`,
`chroma-js`, `zustand`, …). Peers: `react`, `react-dom` (and `next`, optional, for the shell).

## Layout

```
packages/
  ui/       @navin_hill/ui-studio      src/admin, src/lib, src/studio (primitives)
                                  src/theme, src/store, src/customizer (design system)
  shell/    @navin_hill/ui-studio-shell  src/shell, src/ai-elements, src/dashboard,
                                  src/registry, src/manifest.ts, src/context.ts, …
```

## Develop

```sh
pnpm install
pnpm typecheck
```
