# `@navin_hill/ui-studio-builder`

Framework-agnostic data model, document operations, undo/redo history, block registry, starter presets, and multi-target exporters for the **ui-studio** Visual App Builder and Bento Grid Builder.

- **Zero React / DOM / Next.js dependencies** — depends only on `@navin_hill/ui-studio-theme` and `zod`.
- **Unified normalized schema** (`StudioDocument` v1) covering multi-screen apps, responsive 12-column bento grids, and marketing pages on one `ThemeParams` model.
- **Five deterministic exporters**:
  1. `exportScreenTsx` — clean React + Tailwind v4 TSX (zero builder runtime lock-in)
  2. `exportStaticHtml` — standalone zero-JS `<!doctype html>` embedding live `themeCss()` + responsive bento CSS
  3. `exportCliInstall` — `pnpm add` + open-code `/r/*.json` registry commands
  4. `exportAppManifest` — `@navin_hill/ui-studio-shell` `AppManifest` adapter for `studio-admin`
  5. `exportDocumentJson` / `parseDocumentJson` — versioned, Zod-validated portable project JSON
