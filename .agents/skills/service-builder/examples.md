# Service Builder Examples (`ui-studio`)

## Theme / Preset Service Pattern

```ts
// Pure service: depends only on injected theme sources, never on React or DOM
export interface PresetRepository {
  getAll(): ThemePreset[]
  findById(id: string): ThemePreset | undefined
}

export function createThemeCatalogService(repo: PresetRepository) {
  return {
    listGroups(): string[] {
      return [...new Set(repo.getAll().map((p) => p.badge).filter(Boolean) as string[])]
    },
    search(query: string): ThemePreset[] {
      const q = query.trim().toLowerCase()
      return repo.getAll().filter((p) => !q || `${p.id} ${p.title} ${p.badge ?? ""}`.toLowerCase().includes(q))
    },
  }
}
```

## MCP Adapter Pattern (`packages/mcp`)

```ts
server.tool(
  "search_presets",
  "Search curated OKLCH theme presets by name or group.",
  { query: z.string().optional() },
  async ({ query }) => ({
    content: [{ type: "text", text: JSON.stringify(themeCatalog.search(query ?? ""), null, 2) }],
  }),
)
```
