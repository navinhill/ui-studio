export interface IconifyIconData {
  body: string
  width?: number
  height?: number
}

export interface IconifyCollectionJson {
  prefix: string
  width?: number
  height?: number
  icons: Record<string, IconifyIconData>
  aliases?: Record<string, { parent: string }>
}

export interface ParsedIconEntry {
  libraryId: string
  prefix: string
  name: string
  baseName: string
  label: string
  searchText: string
  variant: string
  body: string
  width: number
  height: number
  multicolor: boolean
}

export interface IconLibraryMeta {
  id: string
  prefix: string
  title: string
  license: string
  category: "ui" | "industry" | "color" | "brands"
  multicolor: boolean
  supportsStroke: boolean
  defaultStroke?: number
  variants?: readonly { id: string; label: string }[]
  defaultVariant?: string
  load: () => Promise<IconifyCollectionJson>
}

export const ICON_LIBRARIES: readonly IconLibraryMeta[] = [
  {
    id: "lucide",
    prefix: "lucide",
    title: "Lucide",
    license: "ISC",
    category: "ui",
    multicolor: false,
    supportsStroke: true,
    defaultStroke: 1.75,
    load: () => import("@iconify-json/lucide/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "phosphor",
    prefix: "ph",
    title: "Phosphor",
    license: "MIT",
    category: "ui",
    multicolor: false,
    supportsStroke: false,
    variants: [
      { id: "regular", label: "regular" },
      { id: "thin", label: "thin" },
      { id: "light", label: "light" },
      { id: "bold", label: "bold" },
      { id: "fill", label: "fill" },
      { id: "duotone", label: "duotone" },
    ],
    defaultVariant: "regular",
    load: () => import("@iconify-json/ph/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "tabler",
    prefix: "tabler",
    title: "Tabler",
    license: "MIT",
    category: "ui",
    multicolor: false,
    supportsStroke: true,
    defaultStroke: 1.5,
    variants: [
      { id: "outline", label: "Outline" },
      { id: "filled", label: "Filled" },
      { id: "all", label: "All Styles" },
    ],
    defaultVariant: "outline",
    load: () => import("@iconify-json/tabler/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "iconoir",
    prefix: "iconoir",
    title: "Iconoir",
    license: "MIT",
    category: "ui",
    multicolor: false,
    supportsStroke: true,
    defaultStroke: 1.5,
    variants: [
      { id: "outline", label: "Outline" },
      { id: "solid", label: "Solid" },
      { id: "all", label: "All Styles" },
    ],
    defaultVariant: "outline",
    load: () => import("@iconify-json/iconoir/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "healthicons",
    prefix: "healthicons",
    title: "Health & Medical",
    license: "MIT",
    category: "industry",
    multicolor: false,
    supportsStroke: false,
    variants: [
      { id: "outline", label: "Outline" },
      { id: "filled", label: "Filled" },
      { id: "all", label: "All Styles" },
    ],
    defaultVariant: "outline",
    load: () => import("@iconify-json/healthicons/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "temaki",
    prefix: "temaki",
    title: "Retail, Dining & Venues",
    license: "CC0",
    category: "industry",
    multicolor: false,
    supportsStroke: false,
    load: () => import("@iconify-json/temaki/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "maki",
    prefix: "maki",
    title: "Hospitality & Wayfinding",
    license: "CC0",
    category: "industry",
    multicolor: false,
    supportsStroke: false,
    load: () => import("@iconify-json/maki/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "meteocons",
    prefix: "meteocons",
    title: "Weather & Climate",
    license: "MIT",
    category: "industry",
    multicolor: true,
    supportsStroke: false,
    variants: [
      { id: "fill", label: "Filled" },
      { id: "outline", label: "Outline" },
      { id: "all", label: "All Styles" },
    ],
    defaultVariant: "fill",
    load: () => import("@iconify-json/meteocons/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "fluent-color",
    prefix: "fluent-color",
    title: "Fluent Color",
    license: "MIT",
    category: "color",
    multicolor: true,
    supportsStroke: false,
    load: () => import("@iconify-json/fluent-color/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "fluent-emoji-flat",
    prefix: "fluent-emoji-flat",
    title: "Fluent Emoji",
    license: "MIT",
    category: "color",
    multicolor: true,
    supportsStroke: false,
    load: () => import("@iconify-json/fluent-emoji-flat/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "simple-icons",
    prefix: "simple-icons",
    title: "Brand Marks",
    license: "CC0",
    category: "brands",
    multicolor: false,
    supportsStroke: false,
    load: () => import("@iconify-json/simple-icons/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "devicon",
    prefix: "devicon",
    title: "Developer & Tech",
    license: "MIT",
    category: "brands",
    multicolor: true,
    supportsStroke: false,
    load: () => import("@iconify-json/devicon/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
  {
    id: "circle-flags",
    prefix: "circle-flags",
    title: "Country Flags",
    license: "MIT",
    category: "brands",
    multicolor: true,
    supportsStroke: false,
    load: () => import("@iconify-json/circle-flags/icons.json").then((m) => m.default as unknown as IconifyCollectionJson),
  },
]

export const ICON_LIBRARY_MAP = new Map(ICON_LIBRARIES.map((lib) => [lib.id, lib]))

export interface IndustryFilter {
  id: string
  label: string
  libraries: string[]
  keywords: string[]
}

export const INDUSTRY_FILTERS: readonly IndustryFilter[] = [
  {
    id: "medical",
    label: "Medical & Health",
    libraries: ["healthicons", "tabler", "lucide"],
    keywords: ["hospital", "doctor", "medical", "clinic", "pill", "heart", "stethoscope", "syringe", "pharmacy", "health", "ambulance", "nurse", "dna", "virus", "vaccine", "dental", "blood", "pulse", "thermometer", "microscope"],
  },
  {
    id: "retail",
    label: "Retail & Commerce",
    libraries: ["temaki", "tabler", "lucide", "fluent-color"],
    keywords: ["shop", "store", "cart", "bag", "basket", "receipt", "tag", "barcode", "price", "cash", "credit", "wallet", "package", "box", "delivery", "truck", "discount", "coupon", "gift", "clothing", "shoe", "jewelry"],
  },
  {
    id: "food-beverage",
    label: "Restaurant & Beverage",
    libraries: ["temaki", "maki", "tabler", "fluent-emoji-flat"],
    keywords: ["restaurant", "coffee", "cafe", "beer", "wine", "cocktail", "drink", "cup", "mug", "food", "pizza", "burger", "bread", "bakery", "cake", "chef", "kitchen", "utensil", "fork", "knife", "spoon", "bowl", "plate", "ice-cream", "tea", "bottle", "bar"],
  },
  {
    id: "hospitality",
    label: "Hospitality & Travel",
    libraries: ["maki", "temaki", "tabler", "lucide"],
    keywords: ["hotel", "bed", "lodging", "airport", "plane", "train", "bus", "car", "taxi", "ferry", "compass", "map", "luggage", "suitcase", "ticket", "beach", "mountain", "camp", "park", "museum", "theater", "spa"],
  },
  {
    id: "finance",
    label: "Finance & Analytics",
    libraries: ["lucide", "tabler", "fluent-color", "phosphor"],
    keywords: ["bank", "currency", "dollar", "euro", "coin", "chart", "graph", "trend", "invoice", "calculator", "vault", "shield", "ledger", "percent", "piggy", "briefcase", "building"],
  },
  {
    id: "developer",
    label: "Developer & Cloud",
    libraries: ["devicon", "lucide", "tabler", "simple-icons"],
    keywords: ["code", "terminal", "git", "branch", "server", "database", "cloud", "api", "cpu", "bug", "docker", "react", "typescript", "python", "rust", "node", "kubernetes", "aws", "linux"],
  },
]

function humanizeIconName(raw: string): string {
  return raw
    .replace(/-(outline|filled|solid|thin|light|bold|fill|duotone|24px|16|20|24|28|32|48)$/i, "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

function parseCollection(meta: IconLibraryMeta, json: IconifyCollectionJson): ParsedIconEntry[] {
  const defaultW = json.width ?? 24
  const defaultH = json.height ?? 24
  const out: ParsedIconEntry[] = []

  // Fluent Color ships multiple size variants per icon (16, 20, 24, 28, 32, 48). Pick one crisp canonical size per icon.
  if (meta.id === "fluent-color") {
    const bestByBase = new Map<string, { name: string; size: number; data: IconifyIconData }>()
    for (const [name, data] of Object.entries(json.icons)) {
      const m = name.match(/^(.+)-(\d+)$/)
      const base = m ? m[1]! : name
      const size = m ? Number(m[2]) : 24
      const existing = bestByBase.get(base)
      if (!existing || Math.abs(size - 24) < Math.abs(existing.size - 24)) {
        bestByBase.set(base, { name, size, data })
      }
    }
    for (const [base, entry] of bestByBase.entries()) {
      const label = humanizeIconName(base)
      out.push({
        libraryId: meta.id,
        prefix: meta.prefix,
        name: entry.name,
        baseName: base,
        label,
        searchText: `${base} ${label} ${meta.title}`.toLowerCase(),
        variant: "color",
        body: entry.data.body,
        width: entry.data.width ?? defaultW,
        height: entry.data.height ?? defaultH,
        multicolor: true,
      })
    }
    return out
  }

  for (const [name, data] of Object.entries(json.icons)) {
    // Skip redundant size suffixes
    if (meta.id === "maki" && name.endsWith("-11")) continue
    if (meta.id === "healthicons" && (name.endsWith("-24px") || name.endsWith("-negative"))) continue

    let variant = "default"
    let baseName = name
    if (meta.id === "phosphor") {
      const m = name.match(/^(.+)-(thin|light|bold|fill|duotone)$/)
      if (m) {
        baseName = m[1]!
        variant = m[2]!
      } else {
        variant = "regular"
      }
    } else if (meta.id === "tabler") {
      if (name.endsWith("-filled")) {
        baseName = name.slice(0, -7)
        variant = "filled"
      } else {
        variant = "outline"
      }
    } else if (meta.id === "iconoir") {
      if (name.endsWith("-solid")) {
        baseName = name.slice(0, -6)
        variant = "solid"
      } else {
        variant = "outline"
      }
    } else if (meta.id === "healthicons") {
      if (name.endsWith("-outline")) {
        baseName = name.slice(0, -8)
        variant = "outline"
      } else {
        variant = "filled"
      }
    } else if (meta.id === "meteocons") {
      if (name.endsWith("-fill")) {
        baseName = name.slice(0, -5)
        variant = "fill"
      } else {
        variant = "outline"
      }
    }

    const label = humanizeIconName(baseName)
    out.push({
      libraryId: meta.id,
      prefix: meta.prefix,
      name,
      baseName,
      label,
      searchText: `${name} ${baseName} ${label} ${meta.title}`.toLowerCase(),
      variant,
      body: data.body,
      width: data.width ?? defaultW,
      height: data.height ?? defaultH,
      multicolor: meta.multicolor,
    })
  }
  return out
}

const collectionCache = new Map<string, Promise<ParsedIconEntry[]>>()
const resolvedCache = new Map<string, ParsedIconEntry[]>()

export function getCachedLibrary(libraryId: string): ParsedIconEntry[] | undefined {
  return resolvedCache.get(libraryId)
}

export function loadIconLibrary(libraryId: string): Promise<ParsedIconEntry[]> {
  const cached = collectionCache.get(libraryId)
  if (cached) return cached
  const meta = ICON_LIBRARY_MAP.get(libraryId)
  if (!meta) return Promise.resolve([])
  const promise = meta.load().then((json) => {
    const parsed = parseCollection(meta, json)
    resolvedCache.set(libraryId, parsed)
    return parsed
  })
  collectionCache.set(libraryId, promise)
  promise.catch(() => collectionCache.delete(libraryId))
  return promise
}

export function applyStrokeOverride(body: string, strokeWidth?: number): string {
  if (!strokeWidth) return body
  return body.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`)
}

export function buildSvgMarkup(icon: ParsedIconEntry, size: number, strokeWidth?: number): string {
  const body = strokeWidth ? applyStrokeOverride(icon.body, strokeWidth) : icon.body
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${icon.width} ${icon.height}" fill="none">${body}</svg>`
}

export function buildJsxMarkup(icon: ParsedIconEntry, size: number, strokeWidth?: number): string {
  const componentName =
    icon.baseName
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join("") + "Icon"
  const jsxBody = (strokeWidth ? applyStrokeOverride(icon.body, strokeWidth) : icon.body)
    .replaceAll("stroke-width=", "strokeWidth=")
    .replaceAll("stroke-linecap=", "strokeLinecap=")
    .replaceAll("stroke-linejoin=", "strokeLinejoin=")
    .replaceAll("fill-rule=", "fillRule=")
    .replaceAll("clip-rule=", "clipRule=")
    .replaceAll("fill-opacity=", "fillOpacity=")
    .replaceAll("stroke-opacity=", "strokeOpacity=")
    .replaceAll("stop-color=", "stopColor=")
    .replaceAll("stop-opacity=", "stopOpacity=")
    .replaceAll("class=", "className=")
  return `export function ${componentName}(props: React.SVGProps<SVGSVGElement>) {\n  return (\n    <svg width={${size}} height={${size}} viewBox="0 0 ${icon.width} ${icon.height}" fill="none" {...props}>\n      ${jsxBody}\n    </svg>\n  )\n}`
}
