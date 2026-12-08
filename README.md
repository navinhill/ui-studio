# ui-studio

The design system, UI primitives and shell for Studio Admin — by [@navin_hill](https://github.com/navinhill).

Published publicly to npm under the `@navin_hill` organization
(`publishConfig.access: "public"`).

## Packages

| Package                       | Contents                                                                                                                                          | Import examples                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `@navin_hill/ui-studio`       | Theme engine (`theme/*`), theme store (`store/*`), theme customizer panel (`customizer`, `shell-surface-select`), and the UI primitives           | `@navin_hill/ui-studio/button`, `@navin_hill/ui-studio/theme/presets`, `@navin_hill/ui-studio/customizer`       |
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

## Release flow (changelogs every time)

1. Add a changeset: `pnpm changeset` → writes `.changeset/<name>.md` (patch/minor/major; both packages are `fixed`, they version together)
2. CI (`.github/workflows/changeset.yml`) commits the version bump + each package's `CHANGELOG.md` directly to main
3. That commit triggers `.github/workflows/release.yml`: typecheck → `changeset publish` to npm via **OIDC trusted publishing** (no stored npm token; job runs in the `npm-publish` GitHub environment with `id-token: write`) → GitHub release created from the changelog

npm Trusted Publisher settings (per package, both `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell`):
Publisher `GitHub Actions` · org `navinhill` · repo `ui-studio` · workflow `release.yml` · environment `npm-publish` · allowed actions: **publish + dist-tag**.
