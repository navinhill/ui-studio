/**
 * Builds src/catalog/generated.json from the verbatim upstream copy in
 * vendor/shadcn. Every component and every demo file is listed.
 *
 * A demo is "mountable" when its whole import chain stays inside the vendor
 * copy and the packages the vendor manifest declares, and never reaches code
 * that only runs inside shadcn's docs site. Anything else is listed with what
 * blocks it, so nothing is dropped silently.
 */
import fs from "node:fs"
import path from "node:path"

import { FONT_OPTIONS } from "@navin_hill/ui-studio-theme"
import { createVendorWalker } from "./vendor-imports.mjs"

const app = path.resolve(import.meta.dirname, "..")
const repo = path.resolve(app, "../..")
const vendor = path.join(repo, "vendor/shadcn")
const manifest = JSON.parse(fs.readFileSync(path.join(vendor, "package.json"), "utf8"))
const declared = new Set(Object.keys(manifest.dependencies))
const collect = createVendorWalker({ vendor, app })

const rel = (f) => path.relative(vendor, f).split(path.sep).join("/")
const list = (dir, ext) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(ext)).sort().map((f) => path.join(dir, f)) : []

const frontmatter = (file) => {
  if (!fs.existsSync(file)) return {}
  const match = fs.readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return {}
  const out = {}
  for (const line of match[1].split(/\r?\n/)) {
    const entry = line.match(/^(\w+):\s*(.*)$/)
    if (!entry) continue
    let value = entry[2].trim()
    if (/^["'].*["']$/.test(value)) value = value.slice(1, -1)
    out[entry[1]] = value
  }
  return out
}

const titleCase = (s) => s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")

const COMPONENT_DESCRIPTIONS = {
  sonner: "Opinionated toast notification system supporting status variants, actions, descriptions, and promise states.",
  direction: "Context provider for switching left-to-right and right-to-left reading directions across Base UI primitives.",
}

const CHART_VARIANT_TITLES = {
  axes: "with Axes",
  default: "Default",
  gradient: "Gradient",
  icons: "with Icons",
  interactive: "Interactive",
  legend: "with Legend",
  linear: "Linear",
  stacked: "Stacked",
  "stacked-expand": "Expanded Stacked",
  step: "Step",
  active: "Active Highlight",
  horizontal: "Horizontal",
  label: "with Labels",
  "label-custom": "Custom Labels",
  mixed: "Mixed Series",
  multiple: "Multiple Series",
  negative: "Negative Values",
  "dots-colors": "Colored Dots",
  "dots-custom": "Custom Dots",
  dots: "with Dots",
  donut: "Donut",
  "donut-active": "Active Donut",
  "donut-text": "Donut with Metric",
  "label-list": "with Label List",
  separator: "with Separator",
  "grid-circle": "Circular Grid",
  "grid-circle-fill": "Filled Circular Grid",
  "grid-circle-no-lines": "Clean Circular Grid",
  "grid-custom": "Custom Grid",
  "grid-fill": "Filled Grid",
  "grid-none": "Borderless Grid",
  "lines-only": "Lines Only",
  radius: "Radial Axis",
  grid: "with Grid",
  shape: "Shaped Track",
  text: "with Center Metric",
  advanced: "Advanced Layout",
  formatter: "Custom Formatter",
  "indicator-line": "Line Indicator",
  "indicator-none": "Minimal Indicator",
  "label-formatter": "Formatted Label",
  "label-none": "No Header Label",
}

const CHART_FAMILY_LABELS = {
  area: { name: "Area Chart", desc: "Continuous filled area visualization bound to theme chart tokens." },
  bar: { name: "Bar Chart", desc: "Categorical bar comparison wired to semantic surface and chart tokens." },
  line: { name: "Line Chart", desc: "Trend line series with smooth curves, hover readouts, and theme tokens." },
  pie: { name: "Pie Chart", desc: "Proportional circular breakdown styled with theme chart palette." },
  radar: { name: "Radar Chart", desc: "Multi-axis polar comparison chart synchronized with theme colors." },
  radial: { name: "Radial Chart", desc: "Concentric radial gauge and progress rings bound to theme tokens." },
  tooltip: { name: "Tooltip Variant", desc: "Interactive chart tooltip styling and custom readout formatting." },
}

function humanizeChart(slug) {
  const parts = slug.replace(/^chart-/, "").split("-")
  const family = parts[0]
  const variantKey = parts.slice(1).join("-")
  const familyInfo = CHART_FAMILY_LABELS[family] ?? { name: titleCase(family), desc: "Interactive chart visualization bound to theme tokens." }
  const variantLabel = CHART_VARIANT_TITLES[variantKey] ?? titleCase(variantKey)
  const title = variantKey === "default" ? `${familyInfo.name}` : `${familyInfo.name} · ${variantLabel}`
  const variantDesc = variantKey === "default"
    ? familyInfo.desc
    : `${variantLabel} variation of the ${familyInfo.name.toLowerCase()}. ${familyInfo.desc}`
  return { title, description: variantDesc }
}

/** Everything in the demo's import chain that the app cannot provide. */
function blockers(file) {
  const chain = collect([file])
  const blockedBy = [
    ...chain.unresolved.keys(),
    ...[...chain.npm.keys()].filter((name) => !declared.has(name)).map((name) => name + " (not installed)"),
    ...chain.docsOnly.keys(),
  ]
  return blockedBy
}

const demoEntry = (file) => {
  const id = path.basename(file, ".tsx")
  const blockedBy = blockers(file)
  return { id, file: rel(file), rtl: id.endsWith("-rtl"), mountable: blockedBy.length === 0, blockedBy }
}

const ownerOf = (stem, names) => {
  let best = null
  for (const name of names) {
    if (stem === name || stem.startsWith(name + "-")) {
      if (!best || name.length > best.length) best = name
    }
  }
  return best
}

// --- components (authored Base UI base) ------------------------------------
const uiDir = path.join(vendor, "registry/bases/base/ui")
const names = list(uiDir, ".tsx").map((f) => path.basename(f, ".tsx")).filter((n) => !n.startsWith("_")).sort()
const demoFiles = list(path.join(vendor, "examples/base"), ".tsx")

const docDir = path.join(vendor, "docs/components/base")
const docFrontmatter = new Map(list(docDir, ".mdx").map((file) => [path.basename(file, ".mdx"), frontmatter(file)]))

const primitiveItems = names.map((name) => {
  const doc = path.join(docDir, name + ".mdx")
  const fm = docFrontmatter.get(name) ?? {}
  return {
    name,
    title: fm.title || titleCase(name),
    description: fm.description || COMPONENT_DESCRIPTIONS[name] || `${fm.title || titleCase(name)} interface primitive built on Base UI and theme tokens.`,
    source: "registry/bases/base/ui/" + name + ".tsx",
    docs: fs.existsSync(doc),
    demos: demoFiles.filter((f) => ownerOf(path.basename(f, ".tsx"), names) === name).map(demoEntry),
  }
})

// Documented compositions (Data Table, Date Picker, Typography) ship a docs
// page with previews but no single ui/<name>.tsx. Keep them as components so
// their documented examples are never dropped silently.
const primitiveNames = new Set(names)
const composedItems = [...docFrontmatter.entries()]
  .filter(([name, fm]) => fm.component === "true" && !primitiveNames.has(name))
  .map(([name, fm]) => ({
    name,
    title: fm.title || titleCase(name),
    description: fm.description || "",
    source: "docs/components/base/" + name + ".mdx",
    docs: true,
    demos: demoFiles
      .filter((f) => { const stem = path.basename(f, ".tsx"); return stem === name || stem.startsWith(name + "-") })
      .map(demoEntry),
  }))
const components = [...primitiveItems, ...composedItems].sort((a, b) => a.name.localeCompare(b.name))

// --- charts (registry chart components, rendered as they are) -------------
const chartDir = path.join(vendor, "registry/new-york-v4/charts")
const chartNames = list(chartDir, ".tsx")
  .map((f) => path.basename(f, ".tsx"))
  .filter((n) => /^chart-[a-z0-9-]+$/.test(n))
  .sort()

const chartItems = chartNames.map((name) => {
  const file = path.join(chartDir, name + ".tsx")
  const blockedBy = blockers(file)
  const meta = humanizeChart(name)
  return {
    name,
    title: meta.title,
    description: meta.description,
    source: rel(file),
    docs: false,
    demos: [{ id: name, file: rel(file), rtl: false, mountable: blockedBy.length === 0, blockedBy }],
  }
})

// The first page under Charts shows every chart at once, in responsive columns.
const allCharts = {
  name: "all",
  title: "All Charts",
  description: "Every chart component on one page.",
  source: "registry/new-york-v4/charts",
  docs: false,
  layout: "grid",
  demos: chartItems.flatMap((item) => item.demos),
}
const charts = [allCharts, ...chartItems]

const allDemos = [...components, ...chartItems].flatMap((item) => item.demos)
const blocked = allDemos.filter((d) => !d.mountable).map((d) => ({ file: d.file, by: d.blockedBy }))

const catalog = {
  upstream: {
    repo: "https://github.com/shadcn-ui/ui",
    commit: "b19754fa65a9b47d361d1c4c3d4167505fdaf41c",
    license: "MIT",
    copied: "2026-12-18",
  },
  groups: [
    {
      id: "components",
      title: "Components",
      description: "shadcn components on the Base UI base, as copied from upstream.",
      items: components,
    },
    {
      id: "charts",
      title: "Charts",
      description: "shadcn chart components, as copied from upstream.",
      items: charts,
    },
  ],
  summary: {
    components: components.length,
    charts: chartItems.length,
    demos: allDemos.length,
    mountableDemos: allDemos.length - blocked.length,
    blockedDemos: blocked.length,
    blocked,
  },
}

const out = path.join(app, "src/catalog/generated.json")
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(catalog, null, 2) + "\n")

const fontImports = FONT_OPTIONS.flatMap((font) => (font.source?.files ?? []).map(
  (file) => `@import "${font.source.packageName}/${file}";`,
))
fs.writeFileSync(
  path.join(app, "src/styles/fonts.css"),
  "/* Generated from the shared FONT_OPTIONS registry. Do not edit. */\n" + fontImports.join("\n") + "\n",
)

// Production must not parse demos that the UI does not mount. In particular,
// docs-only and RTL examples can contain unresolved docs-app or ui-rtl imports.
const mountedDemos = allDemos.filter((demo) => demo.mountable && !demo.rtl)
const importPath = (file) => "@vendor-shadcn/" + file
const moduleLines = mountedDemos.map((demo) => `  [${JSON.stringify(demo.file)}]: () => import(${JSON.stringify(importPath(demo.file))}),`)
const sourceLines = mountedDemos.map((demo) => `  [${JSON.stringify(demo.file)}]: () => import(${JSON.stringify(importPath(demo.file) + "?raw")}).then((module) => module.default),`)
const generatedModules = `/* Generated by scripts/build-catalog.mjs. Do not edit. */\n\nexport const demoModules = {\n${moduleLines.join("\n")}\n}\n\nexport const demoSources = {\n${sourceLines.join("\n")}\n}\n`
fs.writeFileSync(path.join(app, "src/showcase/generated-modules.ts"), generatedModules)

const reasons = new Map()
for (const entry of blocked) {
  const key = entry.by[0] || "(unknown)"
  reasons.set(key, (reasons.get(key) || 0) + 1)
}
console.log(
  "components " + components.length + " · charts " + chartItems.length + " · demos " + allDemos.length +
    " · mountable " + (allDemos.length - blocked.length) + " · blocked " + blocked.length
)
console.log(
  "top blockers: " +
    [...reasons.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + " ×" + v).join(", ")
)
