import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"

import { load as loadAscii, names as asciiNames, type Category as AsciiCategory } from "@navin_hill/ascii"
import {
  addNode,
  addScreen,
  BLOCK_DEFINITIONS,
  BUILDER_PRESETS,
  createNodeId,
  createPresetDocument,
  defaultBentoTileVariant,
  duplicateNode,
  exportAppManifest,
  exportCliInstall,
  exportDocumentJson,
  exportScreenTsx,
  exportStaticHtml,
  getBlockDefinition,
  removeNode,
  removeScreen,
  reorderChildren,
  resizeBentoTile,
  setBentoColumns,
  SHELL_VARIANTS,
  updateChrome,
  updateNodeProps,
  type BentoGridNode,
  type BentoTileNode,
  type Breakpoint,
  type ShellVariant,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import {
  applyPreset,
  applyStyle,
  createDefaultTheme,
  FONT_OPTIONS,
  THEME_PRESETS,
  THEME_STYLES,
} from "@navin_hill/ui-studio-theme"

import {
  deleteBuild,
  listBuilds,
  listIconLibraries,
  listTemplates,
  previewUrlForBuild,
  readBuild,
  readRegistryItem,
  readRegistrySummary,
  resolveBuildsDir,
  searchIcons,
  writeBuild,
} from "./store.ts"

export interface CreateServerOptions {
  buildsDir?: string
}

const jsonResult = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
})

function summarizeDoc(doc: StudioDocument) {
  return {
    id: doc.id,
    name: doc.name,
    mode: doc.mode,
    shellVariant: doc.chrome.shellVariant ?? "sidebar",
    preset: doc.theme.library.preset,
    style: doc.theme.library.style,
    screens: doc.screens.map((screen) => ({
      id: screen.id,
      title: screen.title,
      route: screen.route,
      rootIds: screen.rootIds,
      nodes: screen.rootIds.map((rid) => {
        const node = doc.nodes[rid]
        if (!node) return { id: rid, missing: true }
        if (node.kind === "bento-grid") {
          return {
            id: node.id,
            kind: node.kind,
            cols: node.cols,
            tiles: node.children.map((tid) => {
              const tile = doc.nodes[tid] as BentoTileNode | undefined
              const child = tile?.children[0] ? doc.nodes[tile.children[0]] : undefined
              return {
                tileId: tid,
                contentNodeId: child?.id,
                label: tile?.label,
                blockType: child && (child.kind === "widget" || child.kind === "marketing") ? child.blockType : undefined,
                span: tile?.span,
              }
            }),
          }
        }
        return {
          id: node.id,
          kind: node.kind,
          label: node.label,
          blockType: node.kind === "widget" || node.kind === "marketing" ? node.blockType : undefined,
        }
      }),
    })),
  }
}

export function createUiStudioMcpServer(options: CreateServerOptions = {}) {
  const buildsDir = resolveBuildsDir(options.buildsDir)

  const server = new McpServer({
    name: "@navin_hill/ui-studio-mcp",
    version: "0.1.0",
  })

  // 1. Browse catalog, blocks, presets, and shells
  server.tool(
    "list_catalog",
    "List available ui-studio builder blocks, starter presets, shell variants, and Open-Code Registry components/charts/blocks.",
    {
      query: z.string().optional().describe("Optional keyword filter"),
      category: z.string().optional().describe("Optional registry category filter (ui, charts, tables, ai, motion, backgrounds, forms, blocks, shells, apps, templates, harvested, ascii)"),
    },
    async ({ query, category }) => {
      const q = query?.trim().toLowerCase() ?? ""
      const blocks = BLOCK_DEFINITIONS.filter((b) =>
        !q || `${b.type} ${b.title} ${b.description} ${b.category}`.toLowerCase().includes(q),
      ).map((b) => ({
        type: b.type,
        kind: b.kind,
        category: b.category,
        title: b.title,
        description: b.description,
        defaultBentoSpan: b.defaultBentoSpan.lg,
        defaultProps: b.defaultProps,
      }))

      const registry = readRegistrySummary()
      const registryItems = (registry?.items ?? [])
        .filter((item) => {
          if (category && item.uiStudio?.category !== category) return false
          if (q && !`${item.name} ${item.title} ${item.description}`.toLowerCase().includes(q)) return false
          return true
        })
        .slice(0, 80)

      return jsonResult({
        shellVariants: SHELL_VARIANTS,
        starterPresets: BUILDER_PRESETS.map((p) => ({ id: p.id, mode: p.mode, title: p.title, description: p.description })),
        builderBlocks: blocks,
        registryCategories: registry?.categories ?? {},
        registryItems,
      })
    },
  )

  // 2. List themes, styles, and fonts
  server.tool(
    "list_themes",
    "List available OKLCH theme presets, style profiles, and bundled font families.",
    {
      query: z.string().optional().describe("Optional search filter for theme preset names"),
    },
    async ({ query }) => {
      const q = query?.trim().toLowerCase() ?? ""
      const presets = THEME_PRESETS.filter(
        (p) => !q || `${p.id} ${p.title} ${p.badge ?? ""}`.toLowerCase().includes(q),
      ).map((p) => ({ id: p.id, title: p.title, group: p.badge ?? "Curated" }))
      return jsonResult({
        presetCount: presets.length,
        presets,
        styles: THEME_STYLES.map((s) => ({ id: s.id, title: s.title })),
        fonts: FONT_OPTIONS.map((f) => ({ id: f.id, label: f.label, category: f.category })),
      })
    },
  )

  // 3. List icon libraries
  server.tool(
    "list_icon_libraries",
    "List all 13 bundled open-source icon libraries with licenses, domains (medical, retail, restaurant/beverage, UI, emoji, brands), and icon counts.",
    {},
    async () => jsonResult({ libraries: listIconLibraries() }),
  )

  // 4. Search icons
  server.tool(
    "search_icons",
    "Search across 34,000+ bundled open-source icons by keyword and optional library ID, returning icon identifiers and SVG markup.",
    {
      query: z.string().min(1).describe("Keyword to search (e.g. 'hospital', 'coffee', 'shopping cart', 'credit card')"),
      library: z.string().optional().describe("Optional library ID (e.g. 'lucide', 'phosphor', 'tabler', 'healthicons', 'temaki', 'maki', 'fluent-emoji-flat')"),
      limit: z.number().int().min(1).max(50).optional().default(16),
    },
    async ({ query, library, limit }) => {
      const matches = searchIcons(query, library, limit)
      return jsonResult({ count: matches.length, matches })
    },
  )

  // 5. List live builds
  server.tool(
    "list_builds",
    "List all Studio Builder builds currently available for live preview in App Builder and Bento Builder.",
    {},
    async () => {
      const builds = listBuilds(buildsDir).map((b) => ({
        id: b.id,
        title: b.title,
        mode: b.mode,
        updatedAt: b.updatedAt,
        screens: b.doc.screens.length,
        nodeCount: Object.keys(b.doc.nodes).length,
        previewUrl: previewUrlForBuild(b),
      }))
      return jsonResult({ builds })
    },
  )

  // 6. Get build details
  server.tool(
    "get_build",
    "Inspect a Studio Builder build's screens, nodes, bento tiles, and active theme.",
    {
      buildId: z.string().min(1),
      includeRawDocument: z.boolean().optional().default(false),
    },
    async ({ buildId, includeRawDocument }) => {
      const record = readBuild(buildId, buildsDir)
      if (!record) return jsonResult({ error: `Build '${buildId}' not found` })
      return jsonResult({
        id: record.id,
        title: record.title,
        mode: record.mode,
        updatedAt: record.updatedAt,
        previewUrl: previewUrlForBuild(record),
        summary: summarizeDoc(record.doc),
        ...(includeRawDocument ? { document: record.doc } : {}),
      })
    },
  )

  // 7. Create a new build and publish to live Studio preview
  server.tool(
    "create_build",
    "Create a new App or Bento build from a starter preset or blank canvas and publish it immediately for live preview in the Studio Builder.",
    {
      buildId: z.string().min(1).describe("Slug identifier for the build (e.g. 'clinic-dashboard' or 'bistro-bento')"),
      title: z.string().min(1).describe("Human-readable project title"),
      mode: z.enum(["app", "bento"]).default("app"),
      presetId: z.string().optional().describe("Starter preset ID (defaults to 'app-blank' or 'bento-blank' when omitted)"),
      shellVariant: z.enum(SHELL_VARIANTS).optional(),
      themePreset: z.string().optional().describe("Optional OKLCH theme preset ID"),
      themeStyle: z.string().optional().describe("Optional style profile ID"),
    },
    async ({ buildId, title, mode, presetId, shellVariant, themePreset, themeStyle }) => {
      let theme = themePreset ? applyPreset(themePreset) : createDefaultTheme()
      if (themeStyle) theme = applyStyle(theme, themeStyle)
      const chosenPreset = presetId ?? (mode === "bento" ? "bento-blank" : "app-blank")
      let doc = createPresetDocument(chosenPreset, theme)
      doc = {
        ...doc,
        id: buildId,
        name: title,
        mode,
        chrome: {
          ...doc.chrome,
          brandTitle: title,
          ...(shellVariant
            ? {
                shellVariant,
                showNav: shellVariant !== "minimal" && shellVariant !== "top-nav",
                showHeader: shellVariant !== "minimal",
              }
            : {}),
        },
        app: {
          ...doc.app,
          title,
          slug: buildId.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "app",
        },
      }
      const saved = writeBuild(buildId, doc, mode, title, buildsDir)
      return jsonResult({
        ok: true,
        id: saved.id,
        title: saved.title,
        mode: saved.mode,
        previewUrl: previewUrlForBuild(saved),
        summary: summarizeDoc(saved.doc),
      })
    },
  )

  // 8. Manage screens in an App build
  server.tool(
    "manage_screens",
    "Add or remove screens in a Studio Builder build and update the live preview immediately.",
    {
      buildId: z.string().min(1),
      action: z.enum(["add", "remove"]),
      screenId: z.string().optional().describe("Required when action is 'remove'"),
      title: z.string().optional().describe("Screen title when adding"),
      route: z.string().optional().describe("Screen route when adding (e.g. '/analytics')"),
      withBentoGrid: z.boolean().optional().default(true).describe("Include a 12-column Bento grid on the new screen"),
    },
    async ({ buildId, action, screenId, title, route, withBentoGrid }) => {
      const record = readBuild(buildId, buildsDir)
      if (!record) return jsonResult({ error: `Build '${buildId}' not found` })
      let doc = record.doc
      if (action === "remove") {
        if (!screenId) return jsonResult({ error: "screenId is required for remove" })
        doc = removeScreen(doc, screenId)
      } else {
        const nextTitle = title?.trim() || `Screen ${doc.screens.length + 1}`
        const slug = nextTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `screen-${doc.screens.length + 1}`
        const added = addScreen(doc, {
          slug,
          title: nextTitle,
          route: route || `/${slug}`,
          rootIds: [],
          layout: { surface: "flat", density: "comfortable", maxWidth: "full", padding: "md" },
        })
        doc = added.doc
        if (withBentoGrid) {
          const grid: BentoGridNode = {
            id: createNodeId("bento"),
            kind: "bento-grid",
            label: "Bento Grid",
            cols: { sm: 1, md: 6, lg: 12 },
            rowHeight: 148,
            gap: 16,
            dense: true,
            children: [],
          }
          doc = addNode(doc, { kind: "screen", screenId: added.screenId }, grid)
        }
      }
      const saved = writeBuild(record.id, doc, record.mode, record.title, buildsDir)
      return jsonResult({ ok: true, previewUrl: previewUrlForBuild(saved), summary: summarizeDoc(saved.doc) })
    },
  )

  // 9. Compose nodes (add, update props, resize tile, reorder, duplicate, remove)
  server.tool(
    "compose_nodes",
    "Add, edit, resize, reorder, duplicate, or delete blocks/widgets/charts/components inside a Studio Builder build and broadcast live to the user preview.",
    {
      buildId: z.string().min(1),
      action: z.enum(["add", "update_props", "resize_tile", "reorder", "duplicate", "remove", "set_grid_columns"]),
      screenId: z.string().optional().describe("Target screen ID (defaults to first screen)"),
      blockType: z.string().optional().describe("Block type from list_catalog (e.g. 'kpi-card', 'chart-evil-area', 'data-table-card', 'hero-split', 'catalog-part')"),
      label: z.string().optional(),
      props: z.record(z.string(), z.unknown()).optional(),
      nodeId: z.string().optional().describe("Target node or tile ID for update/resize/duplicate/remove"),
      colSpan: z.number().int().min(1).max(12).optional(),
      rowSpan: z.number().int().min(1).max(4).optional(),
      breakpoint: z.enum(["sm", "md", "lg"]).optional().default("lg"),
      fromIndex: z.number().int().min(0).optional(),
      toIndex: z.number().int().min(0).optional(),
      cols: z.object({ sm: z.number().int().min(1).max(4), md: z.number().int().min(1).max(12), lg: z.number().int().min(1).max(12) }).optional(),
    },
    async (args) => {
      const record = readBuild(args.buildId, buildsDir)
      if (!record) return jsonResult({ error: `Build '${args.buildId}' not found` })
      let doc = record.doc
      const screen = doc.screens.find((s) => s.id === args.screenId) ?? doc.screens[0]!
      const primaryGrid = screen.rootIds
        .map((id) => doc.nodes[id])
        .find((n): n is BentoGridNode => n?.kind === "bento-grid")

      if (args.action === "add") {
        const type = args.blockType ?? "kpi-card"
        const def = getBlockDefinition(type)
        if (!def) return jsonResult({ error: `Unknown blockType '${type}'. Call list_catalog to inspect valid types.` })
        const innerId = createNodeId(def.kind === "marketing" ? "m" : "w")
        const mergedProps = { ...def.defaultProps, ...(args.props ?? {}) }
        const innerNode: WidgetNode | StudioDocument["nodes"][string] =
          def.kind === "marketing"
            ? { id: innerId, kind: "marketing", label: args.label ?? def.title, blockType: def.type, props: mergedProps }
            : { id: innerId, kind: "widget", label: args.label ?? def.title, blockType: def.type, props: mergedProps }

        if (primaryGrid) {
          const tileId = createNodeId("t")
          const lgCols = Math.min(primaryGrid.cols.lg, args.colSpan ?? def.defaultBentoSpan.lg.colSpan)
          const lgRows = args.rowSpan ?? def.defaultBentoSpan.lg.rowSpan
          const tile: BentoTileNode = {
            id: tileId,
            kind: "bento-tile",
            label: args.label ?? def.title,
            span: {
              sm: { colSpan: Math.min(primaryGrid.cols.sm, def.defaultBentoSpan.sm.colSpan), rowSpan: 1 },
              md: { colSpan: Math.min(primaryGrid.cols.md, lgCols), rowSpan: lgRows },
              lg: { colSpan: lgCols, rowSpan: lgRows },
            },
            variant: defaultBentoTileVariant(def.type),
            padding: "none",
            children: [innerId],
          }
          doc = addNode(doc, { kind: "node", nodeId: primaryGrid.id }, tile, undefined, { [innerId]: innerNode })
        } else {
          doc = addNode(doc, { kind: "screen", screenId: screen.id }, innerNode)
        }
      } else if (args.action === "update_props") {
        if (!args.nodeId || !args.props) return jsonResult({ error: "nodeId and props are required" })
        const target = doc.nodes[args.nodeId]
        const contentId = target?.kind === "bento-tile" ? target.children[0] : args.nodeId
        if (!contentId) return jsonResult({ error: `Target '${args.nodeId}' has no content node` })
        doc = updateNodeProps(doc, contentId, args.props)
      } else if (args.action === "resize_tile") {
        if (!args.nodeId) return jsonResult({ error: "nodeId (tile ID) is required" })
        doc = resizeBentoTile(doc, args.nodeId, args.breakpoint as Breakpoint, {
          ...(args.colSpan ? { colSpan: args.colSpan } : {}),
          ...(args.rowSpan ? { rowSpan: args.rowSpan } : {}),
        })
      } else if (args.action === "reorder") {
        if (args.fromIndex == null || args.toIndex == null) return jsonResult({ error: "fromIndex and toIndex are required" })
        const target = primaryGrid
          ? { kind: "node" as const, nodeId: primaryGrid.id }
          : { kind: "screen" as const, screenId: screen.id }
        doc = reorderChildren(doc, target, args.fromIndex, args.toIndex)
      } else if (args.action === "duplicate") {
        if (!args.nodeId) return jsonResult({ error: "nodeId is required" })
        doc = duplicateNode(doc, args.nodeId).doc
      } else if (args.action === "remove") {
        if (!args.nodeId) return jsonResult({ error: "nodeId is required" })
        doc = removeNode(doc, args.nodeId)
      } else if (args.action === "set_grid_columns") {
        if (!primaryGrid || !args.cols) return jsonResult({ error: "A bento grid and cols {sm,md,lg} are required" })
        doc = setBentoColumns(doc, primaryGrid.id, args.cols)
      }

      const saved = writeBuild(record.id, doc, record.mode, record.title, buildsDir)
      return jsonResult({ ok: true, previewUrl: previewUrlForBuild(saved), summary: summarizeDoc(saved.doc) })
    },
  )

  // 10. Apply theme or shell chrome updates to a build
  server.tool(
    "apply_build_theme",
    "Update a build's OKLCH theme preset, style profile, or app shell variant and push live to the Studio Builder preview.",
    {
      buildId: z.string().min(1),
      themePreset: z.string().optional(),
      themeStyle: z.string().optional(),
      shellVariant: z.enum(SHELL_VARIANTS).optional(),
    },
    async ({ buildId, themePreset, themeStyle, shellVariant }) => {
      const record = readBuild(buildId, buildsDir)
      if (!record) return jsonResult({ error: `Build '${buildId}' not found` })
      let nextTheme = themePreset ? applyPreset(themePreset) : record.doc.theme
      if (themeStyle) nextTheme = applyStyle(nextTheme, themeStyle)
      let doc: StudioDocument = { ...record.doc, theme: nextTheme }
      if (shellVariant) {
        doc = updateChrome(doc, {
          shellVariant: shellVariant as ShellVariant,
          showNav: shellVariant !== "minimal" && shellVariant !== "top-nav",
          showHeader: shellVariant !== "minimal",
        })
      }
      const saved = writeBuild(record.id, doc, record.mode, record.title, buildsDir)
      return jsonResult({ ok: true, previewUrl: previewUrlForBuild(saved), summary: summarizeDoc(saved.doc) })
    },
  )

  // 11. Export build code or remove build
  server.tool(
    "export_build",
    "Export a Studio Builder build to clean React TSX, standalone HTML+CSS, CLI registry install commands, AppManifest, or Project JSON.",
    {
      buildId: z.string().min(1),
      format: z.enum(["react-tsx", "html-css", "registry-cli", "app-manifest", "json"]).default("react-tsx"),
      screenId: z.string().optional(),
      dark: z.boolean().optional().default(false),
    },
    async ({ buildId, format, screenId, dark }) => {
      const record = readBuild(buildId, buildsDir)
      if (!record) return jsonResult({ error: `Build '${buildId}' not found` })
      let output = ""
      if (format === "react-tsx") output = exportScreenTsx(record.doc, screenId)
      else if (format === "html-css") output = exportStaticHtml(record.doc, { screenId, dark })
      else if (format === "registry-cli") output = exportCliInstall(record.doc)
      else if (format === "app-manifest") output = exportAppManifest(record.doc)
      else output = exportDocumentJson(record.doc)
      return { content: [{ type: "text" as const, text: output }] }
    },
  )

  server.tool(
    "delete_build",
    "Delete a saved Agent build from the Studio live preview workspace.",
    { buildId: z.string().min(1) },
    async ({ buildId }) => jsonResult({ ok: deleteBuild(buildId, buildsDir), buildId }),
  )

  // 13. Search 267 animated ASCII pieces (scenes, UI widgets, charts, logos, distros, 3D/physics)
  server.tool(
    "search_ascii",
    "Search all 267 @navin_hill/ascii pieces by keyword or category, returning metadata, React usage, and Visual Builder ascii-surface props.",
    {
      query: z.string().optional().describe("Optional keyword filter"),
      category: z
        .enum([
          "scenes",
          "shapes",
          "space",
          "physics",
          "nature",
          "creatures",
          "objects",
          "generative",
          "effects",
          "ui",
          "data",
          "type",
          "logos",
          "companies",
          "distros",
        ])
        .optional()
        .describe("Optional ASCII piece category"),
      limit: z.number().int().min(1).max(60).optional().default(24),
    },
    async ({ query, category, limit }) => {
      const results = await searchAsciiPieces(query ?? "", category, limit)
      return jsonResult({ totalPieces: asciiNames.length, count: results.length, pieces: results })
    },
  )

  // 14. Built-in site templates (metadata comes from the Open-Code Registry)
  server.tool(
    "list_templates",
    "List built-in ui-studio site templates (slug, pages, routes, motion recipes, suggested theme preset, npm package, registry item).",
    {
      query: z.string().optional().describe("Optional keyword filter"),
    },
    async ({ query }) => {
      const templates = listTemplates(query ?? "")
      return jsonResult({ count: templates.length, templates })
    },
  )

  server.tool(
    "get_template",
    "Get one ui-studio site template: pages/routes, motion recipes, suggested theme preset, registry payload, install and usage instructions.",
    {
      slug: z.string().min(1).describe("Template slug or registry name, e.g. padel-club or template-padel-club"),
    },
    async ({ slug }) => {
      const key = slug.trim().replace(/^template-/, "")
      const template = listTemplates().find((t) => t.slug === key || t.name === slug.trim())
      if (!template) {
        return jsonResult({ error: `Unknown template: ${slug}`, available: listTemplates().map((t) => t.slug) })
      }
      const component = template.component ?? "Template"
      const registryItem = readRegistryItem(template.name)
      return jsonResult({
        template,
        registryItem,
        install: {
          packages: template.dependencies,
          command: `pnpm add ${template.dependencies.join(" ")}`,
          registry: `npx shadcn@latest add ${template.name}`,
          cli: `navin init my-site --template ${template.slug}`,
          addToExisting: `navin add template:${template.slug}`,
        },
        usage: `import { ${component} } from "${template.package}"\n\n<${component} page="${template.pages[0] ?? "home"}" />`,
        notes:
          "Copy, media and navigation are replaceable through the template content slots; detail pages take a slug. The suggested theme preset carries the original palette.",
      })
    },
  )

  return server
}

export async function searchAsciiPieces(query = "", category?: AsciiCategory, limit = 24) {
  const q = query.trim().toLowerCase()
  const out: Array<{
    slug: string
    name: string
    category: AsciiCategory
    note: string
    cols: number
    rows: number
    fps: number
    colored: boolean
    reactSnippet: string
    builderBlockProps: { mode: "piece"; piece: string; colorMode: "native"; playing: boolean }
  }> = []
  for (const slug of asciiNames) {
    if (q && !slug.includes(q)) {
      const mod = await loadAscii[slug]()
      if (category && mod.meta.category !== category) continue
      const hay = `${slug} ${mod.meta.name} ${mod.meta.note} ${mod.meta.category}`.toLowerCase()
      if (!hay.includes(q)) continue
      const palette = "palette" in mod.meta && Array.isArray(mod.meta.palette) ? mod.meta.palette : undefined
      out.push({
        slug,
        name: mod.meta.name,
        category: mod.meta.category,
        note: mod.meta.note,
        cols: mod.meta.cols,
        rows: mod.meta.rows,
        fps: mod.meta.fps,
        colored: Boolean(palette?.length),
        reactSnippet: `<Ascii piece="${slug}" />`,
        builderBlockProps: { mode: "piece", piece: slug, colorMode: "native", playing: true },
      })
    } else {
      const mod = await loadAscii[slug]()
      if (category && mod.meta.category !== category) continue
      const palette = "palette" in mod.meta && Array.isArray(mod.meta.palette) ? mod.meta.palette : undefined
      out.push({
        slug,
        name: mod.meta.name,
        category: mod.meta.category,
        note: mod.meta.note,
        cols: mod.meta.cols,
        rows: mod.meta.rows,
        fps: mod.meta.fps,
        colored: Boolean(palette?.length),
        reactSnippet: `<Ascii piece="${slug}" />`,
        builderBlockProps: { mode: "piece", piece: slug, colorMode: "native", playing: true },
      })
    }
    if (out.length >= limit) break
  }
  return out
}

export * from "./store.ts"
