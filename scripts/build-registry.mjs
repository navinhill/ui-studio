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
