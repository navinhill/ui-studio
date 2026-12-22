# Upstream: shadcn/ui

| | |
| --- | --- |
| Source | https://github.com/shadcn-ui/ui |
| Commit | b19754fa65a9b47d361d1c4c3d4167505fdaf41c (2026-12-17) |
| License | MIT, see LICENSE.md |
| Copied | 2026-12-18, verbatim |

## What is here

| Here | Upstream | Contents |
| --- | --- | --- |
| registry/ | apps/v4/registry | the component registry: bases (base, radix, aria, ui-sdk), style sheets, charts, blocks, theming files |
| examples/ | apps/v4/examples | demos for every component, per base |
| docs/components/ | apps/v4/content/docs/components | component documentation (titles, descriptions) |
| reference/shadcn-tailwind.css | packages/shadcn/src/tailwind.css | runtime CSS that shadcn's base style imports as shadcn/tailwind.css |
| reference/docs-app-globals.css | apps/v4/app/globals.css | the shadcn docs app stylesheet, kept as the reference token setup |

## Rule for this folder

Files here are not edited. The library is wired in through the app: aliases in
apps/studio/vite.config.ts and tokens in apps/studio/src/styles/index.css.
Our own changes live in the app and in ui-studio's packages.

`package.json` is ours, not upstream's: it declares the dependencies upstream uses, so the
copied files resolve inside this workspace. Upstream has no package manifest in this folder.

The copy was made from the reference clone at C:\Users\james\projects\software\oss\shadcn-ui.
