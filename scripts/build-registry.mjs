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
import { pathToFileURL } from "node:url"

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
    description: "Standalone light + dark OKLCH CSS variables for the default Navin Teal palette.",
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
  calendar: "apps/studio/src/vendor/calendar.tsx",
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
    registryDependencies: slug === "calendar" ? ["ui-button", "ui-select"] : [],
    uiStudio: { framework: "react", runtime: "base-ui", category: "ui", license: "MIT" },
    files: [{ path: rel, target: `components/ui/${entry}`, type: "registry:ui", content }],
  })
}

// 2b. Studio-authored composed Base UI primitives (DatePicker + DateRangePicker).
const datePickerRel = "apps/studio/src/vendor/date-picker.tsx"
if (fs.existsSync(path.join(repo, datePickerRel))) {
  const content = readText(datePickerRel)
  registerItem({
    name: "ui-date-picker",
    type: "registry:ui",
    title: "Date Picker",
    description: "System-styled DatePicker and DateRangePicker primitives built on Base UI Popover, Select, and react-day-picker with local ISO helpers.",
    dependencies: extractNpmDeps(content),
    registryDependencies: ["ui-button", "ui-calendar", "ui-popover"],
    uiStudio: { framework: "react", runtime: "base-ui", category: "ui", license: "MIT" },
    files: [{ path: datePickerRel, target: "components/ui/date-picker.tsx", type: "registry:ui", content }],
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

// 4. TanStack Charts, EvilCharts Variants & shadcn Advanced Charts.
const extraChartSuites = [
  { name: "charts-tanstack", rel: "apps/studio/src/showcase/charts/tanstack-charts.tsx", target: "components/charts/tanstack-charts.tsx", title: "TanStack Charts Suite", description: "Complete 25-chart TanStack Charts suite wired to semantic theme tokens.", runtime: "tanstack-charts" },
  { name: "charts-evil-variants", rel: "apps/studio/src/showcase/charts/evilcharts-variants.tsx", target: "components/charts/evilcharts-variants.tsx", title: "EvilCharts Variants Suite", description: "Hatched, glowing, animated dashed, rounded donut, semi-gauge, and gradient Sankey charts across Recharts and ECharts.", runtime: "recharts-echarts" },
  { name: "charts-shadcn-advanced", rel: "apps/studio/src/showcase/charts/shadcn-advanced-charts.tsx", target: "components/charts/shadcn-advanced-charts.tsx", title: "Advanced & Geo Charts Suite", description: "20 advanced charts including Streamgraph, Marimekko, Waffle, Funnel, Gantt, Candlestick, Choropleth, Globe, Route Map, and Bubble Map.", runtime: "d3-svg" },
]
for (const suite of extraChartSuites) {
  if (!fs.existsSync(path.join(repo, suite.rel))) continue
  const content = readText(suite.rel)
  registerItem({
    name: suite.name,
    type: "registry:block",
    title: suite.title,
    description: suite.description,
    dependencies: extractNpmDeps(content),
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: suite.runtime, category: "charts", license: "MIT" },
    files: [{ path: suite.rel, target: suite.target, type: "registry:block", content }],
  })
}

// 4b. Data Tables, AI Suite, Motion, Backgrounds, Hooks & UI Examples
const extendedSuites = [
  { name: "table-faceted-data-table", rel: "apps/studio/src/showcase/tables/tablecn-data-table.tsx", target: "components/tables/faceted-data-table.tsx", title: "Faceted Data Table", description: "Faceted filters, slider ranges, date filtering, multi-sort, bulk actions, and CSV export.", category: "tables", runtime: "tanstack-table-v9", deps: ["ui-calendar", "ui-date-picker"] },
  { name: "table-spreadsheet-grid", rel: "apps/studio/src/showcase/tables/tablecn-data-grid.tsx", target: "components/tables/spreadsheet-data-grid.tsx", title: "Spreadsheet Data Grid", description: "Keyboard-navigable spreadsheet grid with inline editing, density controls, and TSV clipboard copy.", category: "tables", runtime: "tanstack-table-v9" },
  { name: "ai-conversation-suite", rel: "apps/studio/src/showcase/ai/ai-conversation.tsx", target: "components/ai/ai-conversation.tsx", title: "AI Conversation Suite", description: "Message bubbles, auto-scroller, conversation branches, prompt attachments, and inline citations.", category: "ai", runtime: "base-ui" },
  { name: "ai-agents-reasoning", rel: "apps/studio/src/showcase/ai/ai-agents-reasoning.tsx", target: "components/ai/ai-agents-reasoning.tsx", title: "AI Agents & Reasoning Suite", description: "Agent persona switcher, subagent status, context meter, reasoning traces, plans, and tool approval.", category: "ai", runtime: "base-ui" },
  { name: "ai-developer-sandbox", rel: "apps/studio/src/showcase/ai/ai-developer-sandbox.tsx", target: "components/ai/ai-developer-sandbox.tsx", title: "AI Developer & Sandbox Suite", description: "Artifact switcher, sandbox execution controls, repository metadata, stack traces, and test reports.", category: "ai", runtime: "base-ui" },
  { name: "ai-voice-media", rel: "apps/studio/src/showcase/ai/ai-voice-media.tsx", target: "components/ai/ai-voice-media.tsx", title: "AI Voice & Media Suite", description: "Model, voice, and microphone selectors, speech capture, audio briefing player, and generated media.", category: "ai", runtime: "base-ui" },
  { name: "motion-primitives", rel: "apps/studio/src/showcase/motion/motion-primitives.tsx", target: "components/motion/motion-primitives.tsx", title: "Motion Primitives Suite", description: "Text reveals, sliding numbers, orbital text, pointer spotlights, tilt cards, magnetic buttons, and morph dialogs.", category: "motion", runtime: "motion" },
  { name: "motion-ui-effects", rel: "apps/studio/src/showcase/examples/ui-effects.tsx", target: "components/motion/ui-effects.tsx", title: "3D & Visual Effects Suite", description: "3D perspective card, 3D marquee, hover pin, animated beams, stacked testimonials, and micro interactions.", category: "motion", runtime: "motion" },
  { name: "backgrounds-suite", rel: "apps/studio/src/showcase/backgrounds/backgrounds-suite.tsx", target: "components/backgrounds/backgrounds-suite.tsx", title: "Procedural Backgrounds Suite", description: "Aurora, beams, fog, conic and mesh gradients, dot and grid patterns, matrix rain, particles, and warp starfield.", category: "backgrounds", runtime: "canvas-css" },
  { name: "hooks-utility-library", rel: "apps/studio/src/showcase/hooks/shadcn-hooks.ts", target: "hooks/use-studio-utilities.ts", title: "React Utility Hooks Library", description: "35 reusable React hooks covering state, storage, timing, debounce, DOM observation, viewport, and lifecycle.", category: "hooks", runtime: "react" },
  { name: "block-gallery-suite", rel: "apps/studio/src/showcase/blocks/gallery-blocks.tsx", target: "components/blocks/gallery-blocks.tsx", title: "Gallery & Carousel Blocks", description: "3D carousel, vertical carousel, app screens showcase, slide carousel, and coverflow galleries.", category: "blocks", runtime: "base-ui" },
  { name: "ui-input-dropdown-patterns", rel: "apps/studio/src/showcase/examples/inputs-dropdowns.tsx", target: "components/patterns/inputs-dropdowns.tsx", title: "Input & Dropdown Patterns", description: "Account dropdown, block-type selector, date input, password toggle, numeric stepper, and phone input.", category: "patterns", runtime: "base-ui", deps: ["ui-date-picker"] },
  { name: "ui-alert-patterns", rel: "apps/studio/src/showcase/examples/alerts-suite.tsx", target: "components/patterns/alerts-suite.tsx", title: "Alert Patterns Suite", description: "Complete library of standard, info, success, warning, and error alert banners.", category: "patterns", runtime: "base-ui" },
  { name: "ui-tabs-accordion-patterns", rel: "apps/studio/src/showcase/examples/forms-tabs-accordions.tsx", target: "components/patterns/forms-tabs-accordions.tsx", title: "Tabs, Accordion & Dialog Patterns", description: "Controlled and nested tabs, plus/minus accordions, centered confirmation dialogs, and form control patterns.", category: "patterns", runtime: "base-ui" },
]
for (const entry of extendedSuites) {
  if (!fs.existsSync(path.join(repo, entry.rel))) continue
  const content = readText(entry.rel)
  registerItem({
    name: entry.name,
    type: entry.category === "hooks" ? "registry:hook" : "registry:block",
    title: entry.title,
    description: entry.description,
    dependencies: extractNpmDeps(content),
    registryDependencies: entry.deps ?? [],
    uiStudio: { framework: "react", runtime: entry.runtime, category: entry.category, license: "MIT" },
    files: [{ path: entry.rel, target: entry.target, type: entry.category === "hooks" ? "registry:hook" : "registry:block", content }],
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
  { name: "block-auth-card", rel: "apps/studio/src/showcase/boardui/application-suite.tsx", title: "Auth Card, Stat Cards, Sidebar & Settings Suite", deps: [] },
  { name: "block-boardui-inputs", rel: "apps/studio/src/showcase/boardui/core-inputs.tsx", title: "Color Picker, Tag Group, Time, Token, Number & Search Fields", deps: [] },
  { name: "block-boardui-feedback", rel: "apps/studio/src/showcase/boardui/core-feedback-actions.tsx", title: "Toast, Announcement, Meter, Social Buttons & Notification Center", deps: [] },
  { name: "block-boardui-ai", rel: "apps/studio/src/showcase/boardui/ai-suite.tsx", title: "Agent Thinking, Composer Loader, Composer Attachments & Web Search", deps: [] },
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
  { name: "app-invoice-builder", rel: "apps/studio/src/showcase/apps/invoice-builder-app.tsx", title: "Invoice Builder App", deps: ["ui-date-picker"] },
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
    registryDependencies: appItem.deps ?? [],
    uiStudio: { framework: "react", runtime: "base-ui", category: "apps", license: "MIT" },
    files: [{ path: appItem.rel, target: `components/apps/${path.basename(appItem.rel)}`, type: "registry:block", content }],
  })
}

// 10. ASCII Suite (framework-agnostic @navin_hill/ascii React + Banner + Scene Studio items)
const asciiRegistryItems = [
  {
    name: "ascii-react",
    rel: "packages/ascii/src/react.tsx",
    target: "components/ascii/ascii-react.tsx",
    title: "ASCII React Component",
    description: "Animated <Ascii /> and <Banner /> React components with native, theme-ink, and theme-palette OKLCH color modes.",
    dependencies: ["@navin_hill/ascii"],
  },
  {
    name: "ascii-banner",
    rel: "packages/ascii/src/banner.ts",
    target: "lib/ascii/banner.ts",
    title: "ASCII Banner Engine",
    description: "Animated block-letter display banner generator with 8 pixel fonts, shadows, gradients, and glint/type effects.",
    dependencies: ["@navin_hill/ascii"],
  },
  {
    name: "ascii-scene-studio",
    rel: "packages/ascii/src/studio/engine.ts",
    target: "lib/ascii/scene-engine.ts",
    title: "ASCII Scene Studio Engine",
    description: "Modular 200x100 layered procedural ASCII scene compiler with Bayer dithering and palette quantization.",
    dependencies: ["@navin_hill/ascii"],
  },
]

for (const asciiItem of asciiRegistryItems) {
  if (!fs.existsSync(path.join(repo, asciiItem.rel))) continue
  const content = readText(asciiItem.rel)
  registerItem({
    name: asciiItem.name,
    type: "registry:component",
    title: asciiItem.title,
    description: asciiItem.description,
    dependencies: asciiItem.dependencies,
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "ascii", category: "ascii", license: "MIT" },
    files: [{ path: asciiItem.rel, target: asciiItem.target, type: "registry:component", content }],
  })
}

// 11. Motion Library + Harvested Components + Site Templates (@navin_hill/ui-studio-motion, @navin_hill/ui-studio-templates)
const motionLibraryRel = "packages/motion/src/react.tsx"
if (fs.existsSync(path.join(repo, motionLibraryRel))) {
  const content = readText(motionLibraryRel)
  registerItem({
    name: "motion-library",
    type: "registry:block",
    title: "Motion Library",
    description:
      "20 Framer-audited motion recipes and 15 React components: Reveal, Stagger, StaggerItem, TextReveal, Marquee, CircularText, Counter, ScrollProgress, Parallax, PixelWipe, Grain, Handwriting, ImageCurtain, HoverLift, and MotionProvider — every recipe honours prefers-reduced-motion.",
    dependencies: ["motion"],
    registryDependencies: [],
    uiStudio: { framework: "react", runtime: "motion", category: "motion", license: "MIT", package: "@navin_hill/ui-studio-motion" },
    files: [{ path: motionLibraryRel, target: "components/motion/ui-motion.tsx", type: "registry:block", content }],
  })
}

// 11b. Harvested Template Components (packages/templates/src/harvested/)
const harvestedCatalogPath = path.join(repo, "packages/templates/src/harvested/catalog.ts")
if (fs.existsSync(harvestedCatalogPath)) {
  const harvestedMod = await import(pathToFileURL(harvestedCatalogPath).href)
  const harvestedList = harvestedMod.HARVESTED_COMPONENTS_CATALOG ?? []
  for (const entry of harvestedList) {
    const absFile = path.join(repo, entry.file)
    if (!fs.existsSync(absFile)) continue
    const content = readText(entry.file)
    registerItem({
      name: `harvested-${entry.slug}`,
      type: "registry:component",
      title: entry.name,
      description: entry.description,
      dependencies: extractNpmDeps(content),
      registryDependencies: [],
      uiStudio: {
        framework: "react",
        runtime: "motion",
        category: "harvested",
        license: "MIT",
        package: "@navin_hill/ui-studio-templates/components",
        exports: [...entry.exports],
        sourceTemplate: entry.sourceTemplate,
        sourceFramerId: entry.sourceFramerId,
        ...(entry.originalOwner ? { originalOwner: entry.originalOwner } : {}),
        notice: entry.notice,
      },
      files: [{ path: entry.file, target: `components/harvested/${entry.slug}.tsx`, type: "registry:component", content }],
    })
  }
}

// 11c. Site Templates: every folder in packages/templates/src/templates with a manifest.ts becomes a registry item
const templatesSrcDir = path.join(repo, "packages/templates/src/templates")
if (fs.existsSync(templatesSrcDir)) {
  for (const dirent of fs.readdirSync(templatesSrcDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue
    const slug = dirent.name
    const dir = path.join(templatesSrcDir, slug)
    const manifestPath = path.join(dir, "manifest.ts")
    const templateIndexPath = path.join(dir, "index.tsx")
    if (!fs.existsSync(manifestPath) || !fs.existsSync(templateIndexPath)) continue
    const mod = await import(pathToFileURL(manifestPath).href)
    const manifestEntry = Object.entries(mod).find(
      ([, value]) => value && typeof value === "object" && typeof value.slug === "string" && Array.isArray(value.pages),
    )
    if (!manifestEntry) continue
    const [manifestExport, manifest] = manifestEntry
    const indexSrc = fs.readFileSync(templateIndexPath, "utf8")
    const component = /export function ([A-Za-z0-9_]+Template)\b/.exec(indexSrc)?.[1] ?? "SiteTemplate"
    const creditLine = manifest.provenance?.originalOwner
      ? `Original credit: ${manifest.provenance.originalOwner}. `
      : ""
    const noticeLine = manifest.provenance?.notice ?? "Adapted for ui-studio semantic OKLCH tokens and replaceable slots."
    const starterTsx = `"use client"

/**
 * ${manifest.name} starter wrapper generated from the ui-studio Open-Code Registry.
 * ${creditLine}${noticeLine}
 */
import { ${component}, ${manifestExport} } from "@navin_hill/ui-studio-templates/${slug}"

export const TEMPLATE_MANIFEST = ${manifestExport}

export function ${component}Page() {
  return <${component} />
}

export default ${component}Page
`
    registerItem({
      name: `template-${slug}`,
      type: "registry:block",
      title: `${manifest.name} Site Template`,
      description: `${manifest.description} Source ships in @navin_hill/ui-studio-templates/${slug}.`,
      dependencies: ["@navin_hill/ui-studio-templates", "@navin_hill/ui-studio-motion", "motion"],
      registryDependencies: ["motion-library"],
      uiStudio: {
        framework: "react",
        runtime: "motion",
        category: "templates",
        license: "MIT",
        template: {
          slug: manifest.slug,
          package: `@navin_hill/ui-studio-templates/${slug}`,
          component,
          assetBase: manifest.assetBase,
          pages: manifest.pages.map((page) => page.id),
          routes: manifest.pages.map((page) => ({ id: page.id, route: page.route, kind: page.kind ?? "page" })),
          motion: manifest.motion,
          ...(manifest.suggestedPreset ? { suggestedPreset: manifest.suggestedPreset } : {}),
          ...(manifest.category ? { category: manifest.category } : {}),
          ...(manifest.vertical ? { vertical: manifest.vertical } : {}),
          ...(manifest.style ? { style: manifest.style } : {}),
          ...(manifest.compatibleArchetypes ? { compatibleArchetypes: manifest.compatibleArchetypes } : {}),
          ...(manifest.defaultArchetype ? { defaultArchetype: manifest.defaultArchetype } : {}),
          ...(manifest.provenance ? { provenance: manifest.provenance } : {}),
          manifest: `packages/templates/src/templates/${slug}/manifest.ts`,
        },
      },
      files: [
        {
          path: `packages/templates/src/templates/${slug}/index.tsx`,
          target: `components/templates/${slug}-site.tsx`,
          type: "registry:block",
          content: starterTsx,
        },
      ],
    })
  }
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
