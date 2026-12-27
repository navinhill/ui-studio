# `@navin_hill/ui-studio-mcp`

Model Context Protocol server enabling AI agents to inspect the **ui-studio** design system, search **34,201 bundled open-source icons across 13 libraries**, compose multi-screen App and Bento layouts, apply OKLCH themes and shells, export production code, and publish live previews directly into the Studio Visual Builder.

## Connect an Agent Client

Add to your MCP client configuration (Claude Code, Cursor, Antigravity, Codex, Windsurf):

```json
{
  "mcpServers": {
    "ui-studio": {
      "command": "node",
      "args": ["packages/mcp/src/cli.ts"]
    }
  }
}
```

Or run locally via `pnpm mcp`. Start the Studio dev server (`pnpm dev` → `http://127.0.0.1:4330`). Any build created or updated by an agent via MCP appears immediately in the Studio Visual Builder for live preview, interactive editing, theming, and export.

## Available Tools (15)

- `list_catalog` — browse 32 builder blocks, 8 starter presets, 7 shell variants, and 154 Open-Code Registry items (including the 5 site templates and motion recipes)
- `list_themes` — browse 113 OKLCH presets (including 5 `Templates` presets), 8 style profiles, and 261 font families
- `list_templates` / `get_template` — browse built-in site templates (`padel-club`, `morrow`, `hive`, `morph`, `relay`) and read a template's registry payload (pages, routes, motion, suggested theme preset, package)
- `list_icon_libraries` / `search_icons` — browse and search 34,201 icons across 13 libraries (Lucide, Phosphor, Tabler, Iconoir, Healthicons, Temaki, Maki, Meteocons, Fluent Color, Fluent Emoji Flat, Simple Icons, Devicon, Circle Flags) with SVG markup
- `search_ascii` — search the animated ASCII library (scenes, widgets, charts, logos, landmarks, distros) from `@navin_hill/ascii`
- `list_builds` / `get_build` / `create_build` / `delete_build` — manage live Agent builds
- `manage_screens` — add or remove screens in multi-screen applications
- `compose_nodes` — add, edit props, resize Bento spans, reorder, duplicate, remove nodes, or set responsive grid columns
- `apply_build_theme` — switch OKLCH presets, style profiles, and app shell layouts live
- `export_build` — export clean React TSX, standalone HTML+CSS, CLI registry install commands, `AppManifest`, or Project JSON

## Observability

When root `.env` provides Sentry / PostHog keys, `packages/mcp/src/observability.ts` instruments MCP tool invocations via `Sentry.wrapMcpServerWithSentry(...)` and PostHog (`posthog-node`). Telemetry disables automatically under `node --test` or `UI_STUDIO_TELEMETRY=0` (see [docs/observability.md](../../docs/observability.md)).
