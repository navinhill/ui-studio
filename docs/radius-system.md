# Radius system

Status: **implemented (confirmed 2026-12-19).** Four semantic roles are now applied
consistently across the studio, vendor components and app previews without editing
`vendor/`.

## Industry-standard scale

| Token | Range | Default | Role |
| --- | --- | --- | --- |
| **Shell** | 0–48px | 16px | Outer shell frame, **floating** app regions (sidebar / top rail, header, workbench, content), app preview frame, dialogue / sheet overlays. Seamed regions stay square (0). |
| **Panel** | 0–48px | 8px | Sections, cards, popovers, menus, dialogs, preview frames, tiles, code blocks — anything panel-like, whether or not it is clickable. |
| **Control** | 0–48px | 8px | Interactive controls only: buttons, inputs, selects, textareas, tabs, segmented controls, toggles, color-picker controls, nav links. |
| **Pill** | 0–999px | 999px | Fully rounded elements: badges, chips, avatars, switches, thumbs, scrollbar thumbs. |

**Pill standard**: the industry convention is a large "full round" sentinel that the browser
clamps to half the element height — Tailwind's `rounded-full` is `calc(infinity * 1px)`;
Bootstrap/MUI/older systems use `999px` or `9999px`. The source now follows that
convention: default **999px**, slider range **0–999px** (so 999 or anything above half
the element height is fully round). Drafts saved before the reset hydrate to 999px.
The earlier temporary 0–48 / default 16 range was removed.

## Mapping now applied

- **Shell** → `--ui-radius-shell`
  - Floating shell regions in `studio.css`: `.studio-catalog`, `.studio-toprail`,
    `.studio-workbench`, `.studio-content-surface` when their surface treatment is
    `floating` (there is no separate header region).
  - App showcase preview frame (`ShellPage`).
  - Studio workbench dialogue overlay and sheet overlay inner corners.
- **Panel** → `--ui-radius-panel`
  - Workbench `Section` containers, select popup, palette swatches, preview boxes,
    icon tiles, showcase configurator card.
  - Vendor `[data-slot]` bridge (see below): card, accordion item, alert, dialog/sheet/
    drawer content, popover, hover card, dropdown/context/menubar/select/combobox/command/
    navigation-menu content, empty, item, code block, table container, carousel,
    standalone calendar, attachment, bubble, questionnaire, tooltip content.
  - Clickable cards/list tiles in app examples use Panel, never Control (Eucordia
    checklist/guest rows, vendor list rows, photo tiles, summary tiles, etc.).
- **Control** → `--ui-radius-control` (also `--radius`)
  - Buttons, inputs, selects, textareas, tabs, segmented controls, switches, checkboxes,
    radio items, nav/flyout links, color-picker controls, workbench buttons/tabs.
- **Pill** → `--ui-radius-pill` (also Tailwind `rounded-full`)
  - Badges, chips/filter chips, avatars (`Initials`), switch track/knob, slider thumbs,
    resize highlight, scrollbar thumbs, status dots.

## Vendor bridge — what was wrong and what it fixes

Before, `index.css` derived every Tailwind radius utility from `--radius`, which was
Control Radius:

```
--radius-sm/md/lg  = fractions of Control
--radius-xl/2xl    = multiples of Control
```

Vendor `Card`, `Dialog`, `Popover`, `Sheet` and menus are written upstream with
`rounded-xl` / `rounded-lg`, so **changing Control Radius silently resized cards,
dialogs and menus**. Control Radius was doing triple duty: real controls, panel/card
surfaces and overlay surfaces.

The bridge keeps `vendor/` verbatim and fixes this in two layers:

1. **Token remap** in `apps/studio/src/styles/index.css` and `:root` in `studio.css`:
   `--radius-sm/md/lg` → Control, `--radius-xl/2xl` → Panel, `--radius-3xl/4xl` → Shell,
   `--radius-full` → Pill.
2. **Semantic `[data-slot]` override sheet** in `studio.css` for mixed cases where the
   upstream class name does not match the role (menus/accordions/alerts that use
   `rounded-lg`, Card variants, table/carousel/attachment containers, etc.). These are
   forced to Panel Radius by `data-slot`, so classification follows role, not utility class.

Verified in `verify-workbench.mjs`: changing Control Radius to 48px leaves a
`[data-slot="card"]` at Panel Radius (8px) while real `rounded-lg` controls become 48px;
changing Panel Radius updates the card.

## Source values

`ThemeParams.radius` in `packages/theme/src/schema.ts`: `shell`, `panel`, `control`,
`pill` (px). Ranges live in `packages/theme/src/control-map.ts` and resolve in
`packages/theme/src/resolve.ts` as `--ui-radius-shell/panel/control/pill`, with
`--radius: var(--ui-radius-control)`.

## Files

- `packages/theme/src/{schema,control-map,defaults,resolve}.ts`
- `apps/studio/src/styles/{index.css,studio.css}`
- `apps/studio/src/workbench/storage.ts` (legacy pill/workspace migration)
- `apps/studio/src/workbench/ShellTab.tsx` (Radius System editor)
- `apps/studio/src/showcase/shells/*` (app cards/tiles moved to Panel, avatars to Pill)
