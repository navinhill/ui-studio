# `@navin_hill/ui-studio-builder`

Framework-agnostic data model, document operations, undo/redo history, block registry, starter presets, share links, and multi-target exporters for the **ui-studio** Unified Visual Builder.

## What is included

- **Zero React / DOM / Next.js dependencies** — depends only on `@navin_hill/ui-studio-theme` and `zod`.
- **Unified normalized schema (`StudioDocument` v1)** — multi-screen apps, responsive 12-column Bento grids, bottom-up x/y rows & stacks (`insertBesideNode`, `insertStackedNode`, `wrapNodeInContainer`), docked chrome across **7 shell variants** (`sidebar`, `inset`, `dual-rail`, `top-nav`, `hybrid`, `workstation`, `minimal`), backdrops, overlays, interactive action triggers, Bezier flow links, tidy layout, and share links (`createShareLink` / `decodeShareLink`) all on one `ThemeParams` model.
- **31 typed block definitions** with Zod prop schemas and **8 validated starter presets**.
- **Coalesced undo/redo history** (`createHistory`, `commitHistory`, `undoHistory`, `redoHistory`) and graph/span integrity validation (`validateDocument`).
- **5 deterministic exporters**:
  1. `exportScreenTsx` — clean React + Tailwind v4 TSX (zero builder runtime lock-in)
  2. `exportStaticHtml` — standalone zero-JS `<!doctype html>` embedding live `themeCss()` + responsive Bento CSS
  3. `exportCliInstall` — `pnpm add` + open-code `/r/*.json` registry commands
  4. `exportAppManifest` — `@navin_hill/ui-studio-shell` `AppManifest` adapter for `studio-admin`
  5. `exportDocumentJson` / `parseDocumentJson` — versioned, Zod-validated portable project JSON
