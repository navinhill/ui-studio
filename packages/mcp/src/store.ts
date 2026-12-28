import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { validateDocument, type StudioDocument } from "@navin_hill/ui-studio-builder"

const requireFromHere = createRequire(import.meta.url)

export interface AgentBuildRecord {
  id: string
  title: string
  mode: "app" | "bento"
  updatedAt: string
  updatedBy: "agent" | "user"
  doc: StudioDocument
}

const here = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(here, "../../..")
export const STUDIO_ROOT = path.join(REPO_ROOT, "apps/studio")

export function resolveBuildsDir(overrideDir?: string): string {
  if (overrideDir) return path.resolve(overrideDir)
  if (process.env.UI_STUDIO_BUILDS_DIR) return path.resolve(process.env.UI_STUDIO_BUILDS_DIR)
  if (fs.existsSync(STUDIO_ROOT)) return path.join(STUDIO_ROOT, ".studio-builds")
  return path.join(process.cwd(), ".studio-builds")
}

export function sanitizeBuildId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "agent-build"
}

export function previewUrlForBuild(record: Pick<AgentBuildRecord, "id" | "mode">): string {
  const base = process.env.UI_STUDIO_URL ?? "http://127.0.0.1:4330"
  const route = record.mode === "bento" ? "bento-builder" : "app-builder"
  return `${base}/#/builders/${route}?build=${encodeURIComponent(record.id)}`
}

export function listBuilds(buildsDir = resolveBuildsDir()): AgentBuildRecord[] {
  if (!fs.existsSync(buildsDir)) return []
  const out: AgentBuildRecord[] = []
  for (const file of fs.readdirSync(buildsDir)) {
    if (!file.endsWith(".json")) continue
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(buildsDir, file), "utf8")) as AgentBuildRecord
      if (parsed && typeof parsed.id === "string" && parsed.doc) out.push(parsed)
    } catch {
      // Skip malformed build files
    }
  }
  out.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
  return out
}

export function readBuild(id: string, buildsDir = resolveBuildsDir()): AgentBuildRecord | null {
  const safeId = sanitizeBuildId(id)
  const filePath = path.join(buildsDir, `${safeId}.json`)
  if (!fs.existsSync(filePath)) return null
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as AgentBuildRecord
}

export function writeBuild(
  id: string,
  doc: StudioDocument,
  mode: "app" | "bento",
  title?: string,
  buildsDir = resolveBuildsDir(),
): AgentBuildRecord {
  const issues = validateDocument(doc)
  if (issues.length > 0) {
    throw new Error(`Invalid StudioDocument: ${issues.join("; ")}`)
  }
  const safeId = sanitizeBuildId(id)
  const record: AgentBuildRecord = {
    id: safeId,
    title: title?.trim() || doc.name || safeId,
    mode,
    updatedAt: new Date().toISOString(),
    updatedBy: "agent",
    doc,
  }
  fs.mkdirSync(buildsDir, { recursive: true })
  const target = path.join(buildsDir, `${safeId}.json`)
  const tmp = `${target}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(record, null, 2) + "\n", "utf8")
  fs.renameSync(tmp, target)
  return record
}

export function deleteBuild(id: string, buildsDir = resolveBuildsDir()): boolean {
  const safeId = sanitizeBuildId(id)
  const target = path.join(buildsDir, `${safeId}.json`)
  if (!fs.existsSync(target)) return false
  fs.unlinkSync(target)
  return true
}

export interface IconLibrarySummary {
  id: string
  prefix: string
  title: string
  license: string
  domain: string
  count: number
}

const ICON_LIBRARY_SPECS = [
  { id: "lucide", pkg: "@iconify-json/lucide", title: "Lucide", license: "ISC", domain: "Product UI" },
  { id: "phosphor", pkg: "@iconify-json/ph", title: "Phosphor", license: "MIT", domain: "Product UI (6 weights)" },
  { id: "tabler", pkg: "@iconify-json/tabler", title: "Tabler", license: "MIT", domain: "Product UI & Commerce" },
  { id: "iconoir", pkg: "@iconify-json/iconoir", title: "Iconoir", license: "MIT", domain: "Product UI" },
  { id: "healthicons", pkg: "@iconify-json/healthicons", title: "Health & Medical", license: "MIT", domain: "Medical & Healthcare" },
  { id: "temaki", pkg: "@iconify-json/temaki", title: "Retail, Dining & Venues", license: "CC0", domain: "Retail, Restaurant & Beverage" },
  { id: "maki", pkg: "@iconify-json/maki", title: "Hospitality & Wayfinding", license: "CC0", domain: "Hospitality, Dining & Maps" },
  { id: "meteocons", pkg: "@iconify-json/meteocons", title: "Weather & Climate", license: "MIT", domain: "Weather" },
  { id: "fluent-color", pkg: "@iconify-json/fluent-color", title: "Fluent Color", license: "MIT", domain: "Multicolor Business & Retail" },
  { id: "fluent-emoji-flat", pkg: "@iconify-json/fluent-emoji-flat", title: "Fluent Emoji", license: "MIT", domain: "Emoji, Food & Objects" },
  { id: "simple-icons", pkg: "@iconify-json/simple-icons", title: "Brand Marks", license: "CC0", domain: "Brands & Payments" },
  { id: "devicon", pkg: "@iconify-json/devicon", title: "Developer & Tech", license: "MIT", domain: "Programming & Cloud" },
  { id: "circle-flags", pkg: "@iconify-json/circle-flags", title: "Country Flags", license: "MIT", domain: "Flags & Localization" },
] as const

interface RawIconifyJson {
  prefix: string
  width?: number
  height?: number
  icons: Record<string, { body: string; width?: number; height?: number }>
}

const iconFileCache = new Map<string, RawIconifyJson>()

function loadIconifyPackage(pkg: string): RawIconifyJson | null {
  if (iconFileCache.has(pkg)) return iconFileCache.get(pkg)!
  const candidates: string[] = []
  try {
    candidates.push(requireFromHere.resolve(`${pkg}/icons.json`))
  } catch {
    // Fallback to monorepo node_modules paths below
  }
  candidates.push(
    path.join(STUDIO_ROOT, "node_modules", pkg, "icons.json"),
    path.join(REPO_ROOT, "node_modules", pkg, "icons.json"),
  )
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const parsed = JSON.parse(fs.readFileSync(p, "utf8")) as RawIconifyJson
      iconFileCache.set(pkg, parsed)
      return parsed
    }
  }
  return null
}

export function listIconLibraries(): IconLibrarySummary[] {
  return ICON_LIBRARY_SPECS.map((spec) => {
    const json = loadIconifyPackage(spec.pkg)
    return {
      id: spec.id,
      prefix: json?.prefix ?? spec.id,
      title: spec.title,
      license: spec.license,
      domain: spec.domain,
      count: json ? Object.keys(json.icons).length : 0,
    }
  })
}

export function searchIcons(query: string, libraryId?: string, limit = 24) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const specs = libraryId
    ? ICON_LIBRARY_SPECS.filter((s) => s.id === libraryId || s.pkg.endsWith(`/${libraryId}`))
    : ICON_LIBRARY_SPECS
  const matches: Array<{ library: string; prefix: string; name: string; svg: string }> = []
  for (const spec of specs) {
    const json = loadIconifyPackage(spec.pkg)
    if (!json) continue
    const defW = json.width ?? 24
    const defH = json.height ?? 24
    for (const [name, data] of Object.entries(json.icons)) {
      const hay = `${name} ${spec.title} ${spec.domain}`.toLowerCase()
      if (terms.length && !terms.every((t) => hay.includes(t))) continue
      const w = data.width ?? defW
      const h = data.height ?? defH
      matches.push({
        library: spec.id,
        prefix: json.prefix,
        name,
        svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 ${w} ${h}" fill="none">${data.body}</svg>`,
      })
      if (matches.length >= limit) return matches
    }
  }
  return matches
}

export function readRegistrySummary() {
  const candidates = [
    path.join(STUDIO_ROOT, "public/r/index.json"),
    path.join(here, "registry-index.json"),
    path.resolve(here, "../dist/registry-index.json"),
  ]
  const indexPath = candidates.find((p) => fs.existsSync(p))
  if (!indexPath) return null
  try {
    return JSON.parse(fs.readFileSync(indexPath, "utf8")) as {
      count: number
      categories: Record<string, number>
      items: Array<{ name: string; title: string; description: string; type: string; uiStudio?: { category?: string } }>
    }
  } catch {
    return null
  }
}

export interface TemplateRegistryEntry {
  name: string
  slug: string
  title: string
  description: string
  package: string
  component?: string
  assetBase: string
  pages: string[]
  routes?: Array<{ id: string; route: string; kind: string }>
  motion?: string[]
  suggestedPreset?: string
  category?: string
  vertical?: string
  style?: string
  compatibleArchetypes?: string[]
  defaultArchetype?: string
  provenance?: Record<string, unknown>
  manifest: string
  dependencies: string[]
  registryDependencies: string[]
}

interface RegistryTemplateMeta {
  slug?: string
  package?: string
  component?: string
  assetBase?: string
  pages?: string[]
  routes?: Array<{ id: string; route: string; kind: string }>
  motion?: string[]
  suggestedPreset?: string
  category?: string
  vertical?: string
  style?: string
  compatibleArchetypes?: string[]
  defaultArchetype?: string
  provenance?: Record<string, unknown>
  manifest?: string
}

type RegistryIndexWithTemplates = {
  items: Array<{
    name: string
    title: string
    description: string
    dependencies?: string[]
    registryDependencies?: string[]
    uiStudio?: { category?: string; template?: RegistryTemplateMeta }
  }>
}

/** Built-in site templates declared in the Open-Code Registry (`uiStudio.category === "templates"`). */
export function listTemplates(query = ""): TemplateRegistryEntry[] {
  const registry = readRegistrySummary() as RegistryIndexWithTemplates | null
  const q = query.trim().toLowerCase()
  return (registry?.items ?? [])
    .filter((item) => item.uiStudio?.category === "templates" && item.uiStudio.template)
    .map((item) => {
      const tpl = item.uiStudio!.template!
      return {
        name: item.name,
        slug: tpl.slug ?? item.name.replace(/^template-/, ""),
        title: item.title,
        description: item.description,
        package: tpl.package ?? "",
        component: tpl.component,
        assetBase: tpl.assetBase ?? "",
        pages: tpl.pages ?? [],
        routes: tpl.routes,
        motion: tpl.motion,
        suggestedPreset: tpl.suggestedPreset,
        category: tpl.category,
        vertical: tpl.vertical,
        style: tpl.style,
        compatibleArchetypes: tpl.compatibleArchetypes,
        defaultArchetype: tpl.defaultArchetype,
        provenance: tpl.provenance,
        manifest: tpl.manifest ?? "",
        dependencies: item.dependencies ?? [],
        registryDependencies: item.registryDependencies ?? [],
      }
    })
    .filter((t) => !q || `${t.slug} ${t.title} ${t.description} ${t.pages.join(" ")}`.toLowerCase().includes(q))
}

/** Read a single Open-Code Registry payload by item name (guards against path traversal). */
export function readRegistryItem(name: string): Record<string, unknown> | null {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) return null
  const file = path.join(STUDIO_ROOT, "public/r", `${name}.json`)
  if (!fs.existsSync(file)) return null
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>
  } catch {
    return null
  }
}
