import { themeCss } from "@navin_hill/ui-studio-theme"

import { BLOCK_MAP, type ImportSpec } from "./blocks.ts"
import { MOTION_PRESET_RECIPES } from "./schema.ts"
import type {
  BentoGridNode,
  BentoTileNode,
  BuilderNode,
  ContainerNode,
  NodeId,
  ScreenId,
  ScreenNode,
  StudioDocument,
} from "./schema.ts"
import { nodeChildren, validateDocument } from "./validate.ts"

const indent = (text: string, spaces: number) =>
  text
    .split("\n")
    .map((line) => (line.trim() ? " ".repeat(spaces) + line : ""))
    .join("\n")

const pascalCase = (slug: string) =>
  slug
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : ""))
    .join("") || "StudioScreen"

const escHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

function resolveScreen(doc: StudioDocument, screenId?: ScreenId): ScreenNode {
  return (screenId ? doc.screens.find((s) => s.id === screenId) : undefined) ?? doc.screens[0]!
}

function collectUsedBlocks(doc: StudioDocument, rootIds: NodeId[]): Set<string> {
  const used = new Set<string>()
  const walk = (id: NodeId) => {
    const node = doc.nodes[id]
    if (!node) return
    if (node.kind === "widget" || node.kind === "marketing") used.add(node.blockType)
    for (const cid of nodeChildren(node)) walk(cid)
  }
  for (const r of rootIds) walk(r)
  return used
}

// ---------------------------------------------------------------------------
// 1. Clean React + Tailwind TSX Exporter (zero builder runtime dependency)
// ---------------------------------------------------------------------------

function mergeImports(specs: ImportSpec[]): string {
  const bySource = new Map<string, Set<string>>()
  for (const spec of specs) {
    const set = bySource.get(spec.from) ?? new Set<string>()
    for (const name of spec.names) set.add(name)
    bySource.set(spec.from, set)
  }
  return [...bySource.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([from, names]) => `import { ${[...names].sort().join(", ")} } from "${from}"`)
    .join("\n")
}

function tileSpanClasses(tile: BentoTileNode): string {
  const parts = [
    `col-span-${tile.span.sm.colSpan}`,
    `md:col-span-${tile.span.md.colSpan}`,
    `lg:col-span-${tile.span.lg.colSpan}`,
  ]
  if (tile.span.sm.colStart) parts.push(`col-start-${tile.span.sm.colStart}`)
  if (tile.span.md.colStart) parts.push(`md:col-start-${tile.span.md.colStart}`)
  if (tile.span.lg.colStart) parts.push(`lg:col-start-${tile.span.lg.colStart}`)
  if (tile.span.md.rowSpan > 1) parts.push(`md:row-span-${tile.span.md.rowSpan}`)
  if (tile.span.lg.rowSpan > 1) parts.push(`lg:row-span-${tile.span.lg.rowSpan}`)
  if (tile.span.md.rowStart) parts.push(`md:row-start-${tile.span.md.rowStart}`)
  if (tile.span.lg.rowStart) parts.push(`lg:row-start-${tile.span.lg.rowStart}`)
  return parts.join(" ")
}

function motionWrapperFor(node: BuilderNode): { recipe: string; delayMs: number } | null {
  const preset = node.motion?.preset
  if (!preset || preset === "none") return null
  const recipe = MOTION_PRESET_RECIPES[preset]
  if (!recipe) return null
  return { recipe, delayMs: Math.max(0, Math.round(node.motion?.delayMs ?? 0)) }
}

function emitNodeJsx(doc: StudioDocument, nodeId: NodeId, imports: ImportSpec[]): string {
  const node = doc.nodes[nodeId]
  const core = emitNodeCoreJsx(doc, nodeId, imports)
  const motion = node ? motionWrapperFor(node) : null
  if (!motion || !core) return core
  const style = motion.delayMs ? ` style={{ animationDelay: "${motion.delayMs}ms" }}` : ""
  return `<div data-motion="${motion.recipe}"${style}>\n${indent(core, 2)}\n</div>`
}

function emitNodeCoreJsx(doc: StudioDocument, nodeId: NodeId, imports: ImportSpec[]): string {
  const node = doc.nodes[nodeId]
  if (!node) return ""

  if (node.kind === "widget" || node.kind === "marketing") {
    const def = BLOCK_MAP.get(node.blockType)
    if (!def) return `{/* Unknown block: ${node.blockType} */}`
    const emitted = def.emitJsx({ ...def.defaultProps, ...node.props })
    imports.push(...emitted.imports)
    return emitted.jsx
  }

  if (node.kind === "slot") {
    return `<div data-slot="${node.slotName}" className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">${node.description ?? `Slot: ${node.slotName}`}</div>`
  }

  if (node.kind === "bento-grid") {
    const grid = node as BentoGridNode
    const childrenJsx = grid.children.map((cid) => emitNodeJsx(doc, cid, imports)).filter(Boolean).join("\n")
    const cls = [
      "grid",
      `grid-cols-${grid.cols.sm}`,
      `md:grid-cols-${grid.cols.md}`,
      `lg:grid-cols-${grid.cols.lg}`,
      grid.dense ? "grid-flow-dense" : "",
    ]
      .filter(Boolean)
      .join(" ")
    return `<div className="${cls}" style={{ gap: ${grid.gap}, gridAutoRows: "minmax(${grid.rowHeight}px, auto)" }}>\n${indent(childrenJsx, 2)}\n</div>`
  }

  if (node.kind === "bento-tile") {
    const tile = node as BentoTileNode
    const childrenJsx = tile.children.map((cid) => emitNodeJsx(doc, cid, imports)).filter(Boolean).join("\n")
    const variantCls =
      tile.variant === "elevated"
        ? "shadow-md"
        : tile.variant === "accent"
          ? "ring-1 ring-primary/40"
          : ""
    const cls = ["min-w-0", tileSpanClasses(tile), variantCls].filter(Boolean).join(" ")
    return `<div className="${cls}">\n${indent(childrenJsx, 2)}\n</div>`
  }

  if (node.kind === "container") {
    const container = node as ContainerNode
    const childrenJsx = container.children.map((cid) => emitNodeJsx(doc, cid, imports)).filter(Boolean).join("\n")
    const padCls =
      container.layout.type === "stack" || container.layout.type === "grid"
        ? container.layout.padding === "sm"
          ? "p-3"
          : container.layout.padding === "md"
            ? "p-5"
            : container.layout.padding === "lg"
              ? "p-7"
              : ""
        : ""
    const surfaceCls =
      container.surface === "panel"
        ? "rounded-[var(--ui-radius-panel)] border bg-card text-card-foreground shadow-xs"
        : container.surface === "surface"
          ? "rounded-[var(--ui-radius-panel)] bg-muted/40"
          : ""

    if (container.layout.type === "grid") {
      const cols = typeof container.layout.cols === "number" ? container.layout.cols : (container.layout.cols.lg ?? 2)
      const cls = [`grid grid-cols-1 md:grid-cols-${cols}`, surfaceCls, padCls].filter(Boolean).join(" ")
      return `<div className="${cls}" style={{ gap: ${container.layout.gap} }}>\n${indent(childrenJsx, 2)}\n</div>`
    }
    if (container.layout.type === "section") {
      const cls = ["mx-auto w-full max-w-6xl py-8", surfaceCls].filter(Boolean).join(" ")
      return `<section className="${cls}">\n${indent(childrenJsx, 2)}\n</section>`
    }
    if (container.layout.type === "stack") {
      const dir = typeof container.layout.direction === "string" ? container.layout.direction : (container.layout.direction.lg ?? "vertical")
      const isRow = dir === "horizontal"
      const cls = [
        "flex",
        isRow ? "flex-row" : "flex-col",
        container.layout.wrap ? "flex-wrap" : "",
        container.layout.align === "center" ? "items-center" : container.layout.align === "end" ? "items-end" : container.layout.align === "start" ? "items-start" : "",
        container.layout.justify === "between" ? "justify-between" : container.layout.justify === "center" ? "justify-center" : container.layout.justify === "end" ? "justify-end" : "",
        surfaceCls,
        padCls,
      ]
        .filter(Boolean)
        .join(" ")
      return `<div className="${cls}" style={{ gap: ${container.layout.gap} }}>\n${indent(childrenJsx, 2)}\n</div>`
    }
    return `<div className="${["flex flex-col", surfaceCls].filter(Boolean).join(" ")}" style={{ gap: 16 }}>\n${indent(childrenJsx, 2)}\n</div>`
  }

  return ""
}

export function exportScreenTsx(doc: StudioDocument, screenId?: ScreenId): string {
  const screen = resolveScreen(doc, screenId)
  const imports: ImportSpec[] = []
  const body = screen.rootIds.map((id) => emitNodeJsx(doc, id, imports)).filter(Boolean).join("\n\n")
  const componentName = pascalCase(screen.slug || doc.app.slug) + "Page"
  const importBlock = mergeImports(imports)

  return `// Generated by ui-studio (${doc.name} · ${screen.title})
// Zero builder runtime dependency — edit freely.
${importBlock ? importBlock + "\n" : ""}
export default function ${componentName}() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
${indent(body || "<div />", 6)}
    </main>
  )
}
`
}

// ---------------------------------------------------------------------------
// 2. Standalone Zero-JS Static HTML + CSS Exporter
// ---------------------------------------------------------------------------

function emitNodeHtml(doc: StudioDocument, nodeId: NodeId): string {
  const node = doc.nodes[nodeId]
  const core = emitNodeCoreHtml(doc, nodeId)
  const motion = node ? motionWrapperFor(node) : null
  if (!motion || !core) return core
  const style = motion.delayMs ? ` style="animation-delay:${motion.delayMs}ms"` : ""
  return `<div data-motion="${motion.recipe}"${style}>\n${indent(core, 2)}\n</div>`
}

function emitNodeCoreHtml(doc: StudioDocument, nodeId: NodeId): string {
  const node = doc.nodes[nodeId]
  if (!node) return ""

  if (node.kind === "widget" || node.kind === "marketing") {
    const def = BLOCK_MAP.get(node.blockType)
    return def ? def.emitHtml({ ...def.defaultProps, ...node.props }) : `<!-- Unknown block: ${escHtml(node.blockType)} -->`
  }

  if (node.kind === "slot") {
    return `<div class="us-card us-muted">${escHtml(node.description ?? `Slot: ${node.slotName}`)}</div>`
  }

  if (node.kind === "bento-grid") {
    const grid = node as BentoGridNode
    const inner = grid.children.map((cid) => emitNodeHtml(doc, cid)).join("\n")
    return `<div class="us-bento${grid.dense ? " us-bento-dense" : ""}" style="--bento-cols-sm:${grid.cols.sm};--bento-cols-md:${grid.cols.md};--bento-cols-lg:${grid.cols.lg};--bento-gap:${grid.gap}px;--bento-row:${grid.rowHeight}px;">\n${indent(inner, 2)}\n</div>`
  }

  if (node.kind === "bento-tile") {
    const tile = node as BentoTileNode
    const inner = tile.children.map((cid) => emitNodeHtml(doc, cid)).join("\n")
    const style = [
      `--col-sm:${tile.span.sm.colSpan}`,
      `--col-md:${tile.span.md.colSpan}`,
      `--col-lg:${tile.span.lg.colSpan}`,
      `--row-md:${tile.span.md.rowSpan}`,
      `--row-lg:${tile.span.lg.rowSpan}`,
    ].join(";")
    return `<div class="us-tile us-tile-${tile.variant}" style="${style}">\n${indent(inner, 2)}\n</div>`
  }

  if (node.kind === "container") {
    const container = node as ContainerNode
    const inner = container.children.map((cid) => emitNodeHtml(doc, cid)).join("\n")
    const cardCls = container.surface === "panel" ? " us-card" : ""
    if (container.layout.type === "grid") {
      const cols = typeof container.layout.cols === "number" ? container.layout.cols : (container.layout.cols.lg ?? 2)
      return `<div class="us-grid${cardCls}" style="--grid-cols:${cols};gap:${container.layout.gap}px;">\n${indent(inner, 2)}\n</div>`
    }
    if (container.layout.type === "stack") {
      const dir = typeof container.layout.direction === "string" ? container.layout.direction : (container.layout.direction.lg ?? "vertical")
      const baseCls = dir === "horizontal" ? "us-row-gap" : "us-stack"
      return `<div class="${baseCls}${cardCls}" style="gap:${container.layout.gap}px;">\n${indent(inner, 2)}\n</div>`
    }
    return `<div class="us-stack${cardCls}">\n${indent(inner, 2)}\n</div>`
  }

  return ""
}

const STATIC_HTML_RUNTIME_CSS = `
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.us-shell { display: flex; min-height: 100svh; }
.us-nav {
  width: var(--ui-shell-sidebar-width, 240px);
  flex: 0 0 auto;
  padding: 20px 16px;
  border-right: 1px solid var(--border);
  background: var(--sidebar, var(--card));
}
.us-brand { font-family: var(--font-display, var(--font-sans)); font-weight: 600; font-size: 0.95rem; margin-bottom: 16px; }
.us-nav-link { display: block; padding: 7px 10px; border-radius: var(--ui-radius-control, 6px); color: var(--foreground); text-decoration: none; font-size: 0.875rem; }
.us-nav-link[aria-current="page"] { background: var(--accent); color: var(--accent-foreground); font-weight: 500; }
.us-page { flex: 1 1 auto; max-width: 1280px; margin: 0 auto; padding: 28px 24px; display: flex; flex-direction: column; gap: 20px; width: 100%; }
.us-bento { display: grid; grid-template-columns: repeat(var(--bento-cols-sm, 1), minmax(0, 1fr)); gap: var(--bento-gap, 16px); grid-auto-rows: minmax(var(--bento-row, 140px), auto); }
.us-bento-dense { grid-auto-flow: dense; }
.us-tile { min-width: 0; grid-column: span var(--col-sm, 1); display: flex; flex-direction: column; }
.us-tile > * { height: 100%; }
@media (min-width: 768px) {
  .us-bento { grid-template-columns: repeat(var(--bento-cols-md, 6), minmax(0, 1fr)); }
  .us-tile { grid-column: span var(--col-md, 3); grid-row: span var(--row-md, 1); }
}
@media (min-width: 1024px) {
  .us-bento { grid-template-columns: repeat(var(--bento-cols-lg, 12), minmax(0, 1fr)); }
  .us-tile { grid-column: span var(--col-lg, 4); grid-row: span var(--row-lg, 1); }
}
.us-grid { display: grid; grid-template-columns: repeat(var(--grid-cols, 2), minmax(0, 1fr)); gap: 16px; }
.us-grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.us-stack { display: flex; flex-direction: column; gap: 14px; }
.us-card {
  background: var(--card);
  color: var(--card-foreground, var(--foreground));
  border: 1px solid var(--border);
  border-radius: var(--ui-radius-panel, 10px);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.us-tile-elevated .us-card { box-shadow: var(--shadow-md, 0 6px 20px rgba(0,0,0,0.08)); }
.us-tile-accent .us-card, .us-card-accent { border-color: var(--primary); }
.us-card-head h3, .us-heading { margin: 0; font-family: var(--font-display, var(--font-sans)); font-weight: 600; font-size: 1.05rem; }
.us-hero { padding: 36px; gap: 14px; }
.us-hero-title { margin: 0; font-family: var(--font-display, var(--font-sans)); font-size: clamp(1.75rem, 4vw, 2.75rem); line-height: 1.1; }
.us-kpi { font-size: 1.75rem; font-weight: 600; letter-spacing: -0.02em; }
.us-muted { color: var(--muted-foreground); margin: 0; }
.us-sm { font-size: 0.875rem; }
.us-xs { font-size: 0.75rem; }
.us-row-between { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.us-row-gap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.us-badge {
  display: inline-flex; align-items: center; width: fit-content;
  padding: 2px 10px; font-size: 0.75rem; font-weight: 500;
  border-radius: var(--ui-radius-pill, 999px);
  background: var(--secondary); color: var(--secondary-foreground);
}
.us-badge-danger { background: var(--destructive); color: var(--destructive-foreground); }
.us-btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 8px 14px; font-size: 0.85rem; font-weight: 500; cursor: pointer;
  border-radius: var(--ui-radius-control, 6px);
  border: 1px solid var(--primary); background: var(--primary); color: var(--primary-foreground);
}
.us-btn-outline { background: transparent; color: var(--foreground); border-color: var(--border); }
.us-input {
  width: 100%; padding: 8px 10px; font-size: 0.875rem;
  border-radius: var(--ui-radius-control, 6px);
  border: 1px solid var(--input, var(--border)); background: var(--background); color: var(--foreground);
}
.us-field { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; }
.us-progress { height: 8px; width: 100%; border-radius: var(--ui-radius-pill, 999px); background: var(--muted); overflow: hidden; }
.us-progress-bar { height: 100%; background: var(--primary); border-radius: inherit; }
.us-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
.us-table th, .us-table td { padding: 8px 6px; border-bottom: 1px solid var(--border); text-align: left; }
.us-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; font-size: 0.875rem; }
.us-note { padding: 10px 12px; border-radius: var(--ui-radius-control, 6px); background: var(--muted); color: var(--muted-foreground); font-size: 0.85rem; }
.us-svg-chart { width: 100%; height: auto; display: block; }
@media (prefers-reduced-motion: no-preference) {
  [data-motion] { animation-duration: 0.9s; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); animation-fill-mode: both; }
  [data-motion="reveal-up"] { animation-name: us-motion-reveal-up; }
  [data-motion="reveal-fade"] { animation-name: us-motion-reveal-fade; }
  [data-motion="reveal-scale"] { animation-name: us-motion-reveal-scale; }
  [data-motion="reveal-left"] { animation-name: us-motion-reveal-left; }
  [data-motion="reveal-right"] { animation-name: us-motion-reveal-right; }
  @supports (animation-timeline: view()) {
    [data-motion] { animation-timeline: view(); animation-range: entry 0% cover 32%; animation-delay: 0ms !important; }
  }
  @keyframes us-motion-reveal-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
  @keyframes us-motion-reveal-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes us-motion-reveal-scale { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: none; } }
  @keyframes us-motion-reveal-left { from { opacity: 0; transform: translateX(-24px); } to { opacity: 1; transform: none; } }
  @keyframes us-motion-reveal-right { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: none; } }
}
`

export function exportStaticHtml(
  doc: StudioDocument,
  options: { screenId?: ScreenId; dark?: boolean } = {},
): string {
  const screen = resolveScreen(doc, options.screenId)
  const resolvedThemeCss = themeCss(doc.theme)
  const contentHtml = screen.rootIds.map((id) => emitNodeHtml(doc, id)).filter(Boolean).join("\n")

  const navHtml =
    doc.chrome.showNav && doc.mode === "app"
      ? `<aside class="us-nav">
      <div class="us-brand">${escHtml(doc.chrome.brandTitle || doc.name)}</div>
      <nav aria-label="Primary navigation">
        ${doc.screens
          .map(
            (s) =>
              `<a class="us-nav-link" href="#${escHtml(s.slug)}"${s.id === screen.id ? ' aria-current="page"' : ""}>${escHtml(s.title)}</a>`,
          )
          .join("\n        ")}
      </nav>
    </aside>`
      : ""

  return `<!doctype html>
<html lang="en"${options.dark ? ' class="dark"' : ""}>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(doc.name)} · ${escHtml(screen.title)}</title>
  <style>
/* Theme tokens generated by @navin_hill/ui-studio-theme */
${resolvedThemeCss}

/* Standalone framework-agnostic layout & component CSS */
${STATIC_HTML_RUNTIME_CSS.trim()}
  </style>
</head>
<body>
  <div class="us-shell">
    ${navHtml}
    <main class="us-page">
${indent(contentHtml, 6)}
    </main>
  </div>
</body>
</html>
`
}

// ---------------------------------------------------------------------------
// 3. CLI / Open-Code Registry Install Snippet Exporter
// ---------------------------------------------------------------------------

export function exportCliInstall(doc: StudioDocument, registryBaseUrl = "http://127.0.0.1:4330/r"): string {
  const allRoots = [...doc.screens.flatMap((s) => s.rootIds), ...doc.overlays.flatMap((o) => o.rootIds)]
  const usedBlocks = collectUsedBlocks(doc, allRoots)
  const registryItems = new Set<string>(["theme-default-css", "theme-tokens-css"])
  const npmDeps = new Set<string>(["@navin_hill/ui-studio-theme"])

  if (doc.mode === "app") registryItems.add("shell-runtime-css")
  for (const blockType of usedBlocks) {
    const def = BLOCK_MAP.get(blockType)
    if (!def) continue
    for (const dep of def.registryDeps) registryItems.add(dep)
    for (const npm of def.npmDeps) npmDeps.add(npm)
  }

  const urls = [...registryItems].sort().map((item) => `${registryBaseUrl}/${item}.json`)
  return `# 1. Install runtime dependencies
pnpm add ${[...npmDeps].sort().join(" ")}

# 2. Pull open-code registry items (shadcn CLI compatible or plain JSON fetch)
npx shadcn@latest add \\
  ${urls.join(" \\\n  ")}
`
}

// ---------------------------------------------------------------------------
// 4. packages/shell (studio-admin) AppManifest Exporter
// ---------------------------------------------------------------------------

export function exportAppManifest(doc: StudioDocument): string {
  const caps = doc.app.capabilities.map((c) => `'${c}'`).join(", ")
  const componentName = pascalCase(doc.app.slug) + "App"
  return `// Generated by ui-studio — compatible with @navin_hill/ui-studio-shell (AppManifest & AppProps)
import type { AppManifest } from '@navin_hill/ui-studio-shell/manifest'

export const ${pascalCase(doc.app.slug)}Manifest: AppManifest = {
  appId: '${doc.app.slug}',
  title: '${doc.app.title.replaceAll("'", "\\'")}',
  mount: '${doc.app.mount}',
  route: '${doc.app.baseRoute}',
  group: { id: 1, label: 'Workspace' },
  capabilities: [${caps}],
  loader: () => import('./${componentName}'),
}
`
}

// ---------------------------------------------------------------------------
// 5. Portable Versioned JSON Export / Parse
// ---------------------------------------------------------------------------

export function exportDocumentJson(doc: StudioDocument): string {
  return JSON.stringify(doc, null, 2) + "\n"
}

export function parseDocumentJson(raw: string): { ok: true; doc: StudioDocument } | { ok: false; errors: string[] } {
  try {
    const parsed = JSON.parse(raw) as StudioDocument
    const errors = validateDocument(parsed)
    if (errors.length) return { ok: false, errors }
    return { ok: true, doc: parsed }
  } catch (err) {
    return { ok: false, errors: [err instanceof Error ? err.message : String(err)] }
  }
}
