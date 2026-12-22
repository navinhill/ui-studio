# `@navin_hill/ui-studio-mcp`

Model Context Protocol server enabling AI agents to inspect the ui-studio design system, search 34,000+ open-source icons, compose multi-screen App and Bento layouts, apply OKLCH themes, export production code, and publish live previews directly into the Studio Builders.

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

Start the Studio dev server (`pnpm dev` -> `http://127.0.0.1:4330`). Any build created or updated by an agent via MCP appears immediately in the App Builder and Bento Builder for live preview, editing, theming, and export.

## Available Tools

- `list_catalog` — browse builder blocks, starter presets, shell variants, and Open-Code Registry items
- `list_themes` — browse 100 OKLCH presets, 8 style profiles, and 43 font families
- `list_icon_libraries` / `search_icons` — browse and search 13 full open-source icon libraries with SVG output
- `list_builds` / `get_build` / `create_build` / `delete_build` — manage live Agent builds
- `manage_screens` — add or remove screens in multi-screen applications
- `compose_nodes` — add, edit props, resize Bento spans, reorder, duplicate, or remove nodes
- `apply_build_theme` — switch presets, style profiles, and app shell layouts live
- `export_build` — export clean React TSX, HTML+CSS, CLI install commands, AppManifest, or Project JSON
