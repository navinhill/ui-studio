# @navin_hill/ui-studio-templates

## 0.1.3

### Patch Changes

- ae595d7: Migrate `@navin_hill/ui-studio-builder`, `@navin_hill/ui-studio-mcp`, and `@navin_hill/ui-studio-templates` (plus the Studio app) from Zod 3 to Zod 4 (`^4.6.7`). Update builder record schemas to Zod 4's two-argument `z.record(keySchema, valueSchema)` form, constrain `useZodForm` to schemas with `FieldValues` input and output, and tighten the MCP ASCII test so draft landmarks stay unlisted.

## 0.1.2

### Patch Changes

- 3d8313a: Ship the MIT `LICENSE` in both published npm packages and add the repository homepage/bugs metadata to their manifests; point the motion README's Framer archive audit note at in-repo worked audits.
- Updated dependencies [3d8313a]
  - @navin_hill/ui-studio-motion@0.1.1

## 0.1.1

### Patch Changes

- 57202c2: Hive template: the nav header is now sticky and in flow instead of `position: fixed`, so it stays inside host scroll containers (including the Studio showcase) and never covers host chrome; initial render no longer scrolls the host page, and hosts that supply `onNavigate` own scroll restoration.

## 0.1.0

### Minor Changes

- First public release. Template model (manifest + replaceable content slots + media store) and built-in site templates for ui-studio:
  - pure entry (`@navin_hill/ui-studio-templates`): schema, slot accessors, validation, built-in manifests + content
  - React entry (`@navin_hill/ui-studio-templates/react`): `TemplateProvider`, `useTemplate`, `TemplateLink`, `Slot`, `Media`
  - five converted Framer templates with pure `routes.ts` helpers: `padel-club` (12 pages), `morrow` (15 pages), `hive` (6 pages), `morph` (7 pages), `relay` (2 pages)
  - templates use semantic theme tokens only and `@navin_hill/ui-studio-motion` for motion.
