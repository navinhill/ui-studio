/**
 * Generates an agnostic Open-Code Registry under apps/studio/public/r/:
 *   - index.json          (full manifest: theme CSS, UI primitives, EvilCharts, TanStack Charts, Forms & Hooks)
 *   - <item-name>.json    (shadcn-CLI-compatible item payload + framework-agnostic `uiStudio` metadata)
 *
 * Compatible with `npx shadcn add <url>/r/<name>.json` AND directly fetchable as
 * plain JSON from any framework, build script, or CLI without Next.js lock-in.
 */
import fs from "node:fs"
import path from "node:path"

const repo = path.resolve(import.meta.dirname, "..")
const outDir = path.join(repo, "apps/studio/public/r")
fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

const SCHEMA_URL = "https://ui.shadcn.com/schema/registry-item.json"

function readText(relPath) {
  return fs.readFileSync(path.join(repo, relPath), "utf8")
}

function titleFromSlug(slug) {
  return slug
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ")
}

function extractNpmDeps(source) {
  const deps = new Set()
  for (const match of source.matchAll(/from\s+["']([^"'./][^"']*)["']/g)) {
    const spec = match[1]
    if (spec.startsWith("@/") || spec.startsWith("@vendor-") || spec.startsWith("node:")) continue
    const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]
    if (pkg === "react" || pkg === "react-dom") continue
    deps.add(pkg)
  }
  return [...deps].sort()
}

const items = []

function registerItem(item) {
  items.push({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies ?? [],
    registryDependencies: item.registryDependencies ?? [],
    uiStudio: item.uiStudio,
  })
  fs.writeFileSync(
    path.join(outDir, `${item.name}.json`),
    JSON.stringify({ $schema: SCHEMA_URL, ...item }, null, 2) + "\n",
    "utf8",
  )
}

// 1. Framework-agnostic CSS & theme artifacts (requires packages/theme build first if present).
const themeDist = path.join(repo, "packages/theme/dist")
const cssArtifacts = [
  {
    name: "theme-default-css",
    file: "packages/theme/dist/default-theme.css",
    target: "styles/ui-studio-theme.css",
    title: "Default Theme CSS",
    description: "Standalone light + dark OKLCH CSS variables for the default Rosewood Manor palette.",
  },
  {
    name: "theme-tokens-css",
    file: "packages/theme/dist/tokens.css",
    target: "styles/ui-studio-tokens.css",
    title: "Semantic Token Bridge CSS",
    description: "Framework-agnostic semantic radius and surface helper rules (no Tailwind required).",
  },
  {
    name: "shell-runtime-css",
    file: "packages/theme/dist/shell.css",
    target: "styles/ui-studio-shell.css",
    title: "Shell Layout Runtime CSS",
    description: "Data-attribute driven shell layout and scrollbar runtime CSS.",
  },
]

if (fs.existsSync(themeDist)) {
  for (const css of cssArtifacts) {
    if (!fs.existsSync(path.join(repo, css.file))) continue
    registerItem({
      name: css.name,
      type: "registry:style",
      title: css.title,
      description: css.description,
      dependencies: [],
      registryDependencies: [],
      uiStudio: { framework: "agnostic", runtime: "css", category: "theme", license: "MIT" },
      files: [{ path: css.file, target: css.target, type: "registry:style", content: readText(css.file) }],
    })
  }
}

// 2. Base UI primitives (vendor/shadcn/registry/bases/base/ui, with Studio-side overrides where needed).
const shadcnUiDir = path.join(repo, "vendor/shadcn/registry/bases/base/ui")
const uiOverrides = {
  select: "apps/studio/src/vendor/select.tsx",
}
for (const entry of fs.readdirSync(shadcnUiDir).filter((f) => f.endsWith(".tsx") && !f.startsWith("_")).sort()) {
  const slug = entry.replace(/\.tsx$/, "")
  const rel = uiOverrides[slug] ?? `vendor/shadcn/registry/bases/base/ui/${entry}`
  const content = readText(rel)
  registerItem({
    name: `ui-${slug}`,
    type: "registry:ui",
    title: titleFromSlug(slug),
    description: `Base UI ${titleFromSlug(slug)} primitive wired to ui-studio semantic tokens.`,
    dependencies: extractNpmDeps(content),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "base-ui", category: "ui", license: "MIT" },
    files: [{ path: rel, target: `components/ui/${entry}`, type: "registry:ui", content }],
  })
}

// 3. EvilCharts shared helpers + Recharts & ECharts primitives (vendor/evilcharts/registry).
const evilRoot = path.join(repo, "vendor/evilcharts/registry")
if (fs.existsSync(evilRoot)) {
  for (const sub of ["ui", "charts"]) {
    const dir = path.join(evilRoot, sub)
    if (!fs.existsSync(dir)) continue
    for (const entry of fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort()) {
      const slug = entry.replace(/\.tsx$/, "")
      const rel = `vendor/evilcharts/registry/${sub}/${entry}`
      const content = readText(rel)
      const engine = slug.startsWith("echarts-") ? "echarts" : "recharts"
      registerItem({
        name: `evil-${slug}`,
        type: "registry:component",
        title: `EvilCharts ${titleFromSlug(slug)}`,
        description: `EvilCharts (${engine}) ${sub === "ui" ? "shared helper" : "compound chart primitive"}.`,
        dependencies: extractNpmDeps(content),
        registryDependencies: [],
        uiStudio: { framework: "react", runtime: engine, category: "charts", license: "MIT" },
        files: [{ path: rel, target: `components/charts/evilcharts/${sub}/${entry}`, type: "registry:component", content }],
      })
    }
  }
}

// 4. TanStack Charts themed recipes.
const tanstackRel = "apps/studio/src/showcase/charts/tanstack-charts.tsx"
if (fs.existsSync(path.join(repo, tanstackRel))) {
  const content = readText(tanstackRel)
  registerItem({
    name: "charts-tanstack",
    type: "registry:block",
    title: "TanStack Charts Suite",
    description: "Themed @tanstack/charts + @tanstack/react-charts examples (area, multi-series, grouped bar, horizontal bar, histogram).",
    dependencies: extractNpmDeps(content),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "tanstack-charts", category: "charts", license: "MIT" },
    files: [{ path: tanstackRel, target: "components/charts/tanstack-charts.tsx", type: "registry:block", content }],
  })
}

// 5. Forms & reusable form hooks.
const hooksRel = "apps/studio/src/showcase/forms/hooks.ts"
const formsRel = "apps/studio/src/showcase/forms/forms-demos.tsx"
if (fs.existsSync(path.join(repo, hooksRel))) {
  const content = readText(hooksRel)
  registerItem({
    name: "form-hooks",
    type: "registry:hook",
    title: "Form Hooks",
    description: "Framework-agnostic React form hooks: useZodForm, useFormPersist, useUnsavedChanges, useMultiStepForm, useAsyncSubmit.",
    dependencies: extractNpmDeps(content),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "rhf-zod", category: "forms", license: "MIT" },
    files: [{ path: hooksRel, target: "hooks/use-studio-forms.ts", type: "registry:hook", content }],
  })
}
if (fs.existsSync(path.join(repo, formsRel))) {
  const content = readText(formsRel)
  registerItem({
    name: "forms-masterclass",
    type: "registry:block",
    title: "Forms Masterclass Suite",
    description: "Registration form, validation-modes comparator, multi-step wizard, dynamic field array, and hooks sandbox.",
    dependencies: extractNpmDeps(content),
    registryDependencies: ["form-hooks"],
    uiStudio: { framework: "react", runtime: "rhf-zod", category: "forms", license: "MIT" },
    files: [{ path: formsRel, target: "components/forms/forms-demos.tsx", type: "registry:block", content }],
  })
}

// 6. Layer 1 Primitives (Pro DataTable, Media, IDE, AI Chat, Canvas & Graph, Rich Text Editor)
const layer1Entries = [
  { name: "ui-pro-data-table", rel: "apps/studio/src/primitives/data-table/pro-data-table.tsx", target: "components/primitives/pro-data-table.tsx", title: "Pro Data Table", description: "TanStack Table v9 Pro DataTable with drag reorder, resize, pinning, header menus, faceted filters, pagination, and CSV export.", runtime: "tanstack-table-v9" },
  { name: "ui-media-primitives", rel: "apps/studio/src/primitives/media/media-primitives.tsx", target: "components/primitives/media-primitives.tsx", title: "Media & Uploader Primitives", description: "MediaCard, MediaGrid, keyboard MediaLightbox, and transport-agnostic FileDropzone.", runtime: "base-ui" },
  { name: "ui-code-editor", rel: "apps/studio/src/primitives/ide/code-editor.tsx", target: "components/primitives/code-editor.tsx", title: "Code Editor", description: "Token-synced CodeMirror 6 editor with language resolution and Mod-S save shortcut.", runtime: "codemirror6", extraFiles: [{ rel: "apps/studio/src/primitives/ide/editor-config.ts", target: "components/primitives/editor-config.ts" }] },
  { name: "ui-file-tree", rel: "apps/studio/src/primitives/ide/file-tree.tsx", target: "components/primitives/file-tree.tsx", title: "File Tree Explorer", description: "Pluggable file tree explorer with live search filter and dirty file badges.", runtime: "base-ui" },
  { name: "ui-terminal-surface", rel: "apps/studio/src/primitives/ide/terminal-surface.tsx", target: "components/primitives/terminal-surface.tsx", title: "Terminal Surface", description: "Theme-synced xterm.js terminal surface with pluggable PTY command adapter.", runtime: "xterm" },
  { name: "ui-ai-chat-primitives", rel: "apps/studio/src/primitives/ai/ai-chat-primitives.tsx", target: "components/primitives/ai-chat-primitives.tsx", title: "AI Chat Primitives", description: "Framework-agnostic conversation stream, reasoning trace, artifact card, and prompt composer.", runtime: "base-ui" },
  { name: "ui-node-workflow-canvas", rel: "apps/studio/src/primitives/canvas/node-workflow-canvas.tsx", target: "components/primitives/node-workflow-canvas.tsx", title: "Node Workflow Canvas", description: "MIT @xyflow/react workflow editor with custom token-styled nodes and simulation run.", runtime: "xyflow" },
  { name: "ui-network-graph", rel: "apps/studio/src/primitives/canvas/network-graph.tsx", target: "components/primitives/network-graph.tsx", title: "Network Graph", description: "MIT D3 v7 relationship graph with deterministic structured hub/tier layout and force physics.", runtime: "d3", extraFiles: [{ rel: "apps/studio/src/primitives/canvas/graph-layout.ts", target: "components/primitives/graph-layout.ts" }] },
  { name: "ui-rich-text-editor", rel: "apps/studio/src/primitives/editor/rich-text-editor.tsx", target: "components/primitives/rich-text-editor.tsx", title: "Rich Text Editor", description: "Token-themed markdown & rich preview document editor with formatting toolbar.", runtime: "base-ui" },
]

for (const entry of layer1Entries) {
  if (!fs.existsSync(path.join(repo, entry.rel))) continue
  const files = [
    { path: entry.rel, target: entry.target, type: "registry:ui", content: readText(entry.rel) },
    ...(entry.extraFiles ?? [])
      .filter((ef) => fs.existsSync(path.join(repo, ef.rel)))
      .map((ef) => ({ path: ef.rel, target: ef.target, type: "registry:lib", content: readText(ef.rel) })),
  ]
  const combinedSource = files.map((f) => f.content).join("\n")
  registerItem({
    name: entry.name,
    type: "registry:ui",
    title: entry.title,
    description: entry.description,
    dependencies: extractNpmDeps(combinedSource),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: entry.runtime, category: "primitives", license: "MIT" },
    files,
  })
}

// 7. Layer 2 Composed Blocks
const layer2Blocks = [
  { name: "block-pro-data-table-crud", rel: "apps/studio/src/showcase/blocks/pro-data-table-crud.tsx", title: "Pro Data Table CRUD Block", deps: ["ui-pro-data-table"] },
  { name: "block-media-gallery", rel: "apps/studio/src/showcase/blocks/media-gallery-block.tsx", title: "Media Gallery Block", deps: ["ui-media-primitives"] },
  { name: "block-changelog", rel: "apps/studio/src/showcase/blocks/changelog-block.tsx", title: "Simple Changelog Block", deps: ["ui-media-primitives"] },
  { name: "block-ai-chat-workspace", rel: "apps/studio/src/showcase/blocks/ai-chat-workspace.tsx", title: "AI Chat Workspace Block", deps: ["ui-ai-chat-primitives"] },
  { name: "block-canvas-suite", rel: "apps/studio/src/showcase/blocks/canvas-blocks.tsx", title: "Workflow & Graph Blocks", deps: ["ui-node-workflow-canvas", "ui-network-graph"] },
  { name: "block-kanban-board", rel: "apps/studio/src/showcase/blocks/kanban-board-block.tsx", title: "Kanban Board Block", deps: [] },
  { name: "block-auth-screens", rel: "apps/studio/src/showcase/blocks/auth-blocks.tsx", title: "Auth Screens Suite", deps: ["ui-media-primitives"] },
  { name: "block-marketing-sections", rel: "apps/studio/src/showcase/blocks/marketing-blocks.tsx", title: "Marketing Sections Suite", deps: ["ui-media-primitives"] },
]

for (const block of layer2Blocks) {
  if (!fs.existsSync(path.join(repo, block.rel))) continue
  const content = readText(block.rel)
  registerItem({
    name: block.name,
    type: "registry:block",
    title: block.title,
    description: `${block.title} wired to ui-studio semantic tokens and Base UI primitives.`,
    dependencies: extractNpmDeps(content),
    registryDependencies: block.deps,
    uiStudio: { framework: "react", runtime: "base-ui", category: "blocks", license: "MIT" },
    files: [{ path: block.rel, target: `components/blocks/${path.basename(block.rel)}`, type: "registry:block", content }],
  })
}

// 8. Layer 3 Pure Structural Application Shells
const structuralShellsRel = "apps/studio/src/showcase/app-shells/structural-shells.tsx"
if (fs.existsSync(path.join(repo, structuralShellsRel))) {
  const content = readText(structuralShellsRel)
  registerItem({
    name: "shells-structural-suite",
    type: "registry:block",
    title: "Structural Application Shells Suite",
    description: "7 content-agnostic shells: Sidebar, Inset Floating, Dual Rail, Top Nav, Hybrid, Workstation Split, and Minimal Focus.",
    dependencies: extractNpmDeps(content),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "base-ui", category: "shells", license: "MIT" },
    files: [{ path: structuralShellsRel, target: "components/shells/structural-shells.tsx", type: "registry:block", content }],
  })
}

// 9. Layer 4 Curated Generic Apps
const layer4Apps = [
  { name: "app-mail", rel: "apps/studio/src/showcase/apps/mail-app.tsx", title: "Mail App" },
  { name: "app-messages", rel: "apps/studio/src/showcase/apps/messages-app.tsx", title: "Messages App" },
  { name: "app-ide-workbench", rel: "apps/studio/src/showcase/apps/ide-workbench-app.tsx", title: "IDE & AI Workbench App" },
  { name: "app-kanban-tasks", rel: "apps/studio/src/showcase/apps/kanban-tasks-app.tsx", title: "Kanban & Tasks App" },
  { name: "app-invoice-builder", rel: "apps/studio/src/showcase/apps/invoice-builder-app.tsx", title: "Invoice Builder App" },
  { name: "app-analytics-crm", rel: "apps/studio/src/showcase/apps/analytics-crm-app.tsx", title: "Analytics & CRM App" },
  { name: "app-finance-ops", rel: "apps/studio/src/showcase/apps/finance-ops-app.tsx", title: "Finance & Billing App" },
  { name: "app-workflow-graph-studio", rel: "apps/studio/src/showcase/apps/workflow-graph-studio-app.tsx", title: "Workflow & Graph Studio App" },
]

for (const appItem of layer4Apps) {
  if (!fs.existsSync(path.join(repo, appItem.rel))) continue
  const content = readText(appItem.rel)
  registerItem({
    name: appItem.name,
    type: "registry:block",
    title: appItem.title,
    description: `${appItem.title} built on ui-studio primitives and ThemeParams.`,
    dependencies: extractNpmDeps(content),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "base-ui", category: "apps", license: "MIT" },
    files: [{ path: appItem.rel, target: `components/apps/${path.basename(appItem.rel)}`, type: "registry:block", content }],
  })
}

const index = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "@navin_hill/ui-studio",
  homepage: "https://github.com/navinhill/ui-studio",
  generatedAt: new Date().toISOString(),
  count: items.length,
  categories: items.reduce((acc, item) => {
    const key = item.uiStudio?.category ?? "other"
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {}),
  items,
}

fs.writeFileSync(path.join(outDir, "index.json"), JSON.stringify(index, null, 2) + "\n", "utf8")
console.log(`Built agnostic registry -> apps/studio/public/r/ (${items.length} items: ${JSON.stringify(index.categories)})`)
