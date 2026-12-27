import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ChangeEvent } from "react"
import { Popover } from "@base-ui/react/popover"
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Folder,
  ImagePlus,
  Laptop,
  Layers,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Sun,
  Tablet,
  Terminal,
  Trash2,
  Type,
  X,
} from "lucide-react"

import {
  isPiece,
  load,
  names,
  type AsciiColorMode,
  type Piece,
  type PieceName,
  type PieceParam,
} from "@navin_hill/ascii"
import { banner, fonts, shadows, type Effect, type FontName, type ShadowName } from "@navin_hill/ascii/banner"
import {
  draw as drawLogo,
  isSvg,
  measureGlyphShapes,
  piece as buildMakePiece,
  raster,
  render as renderSvgSource,
  source as generateMakeSource,
  type Drawing,
  type Kind as MakeKind,
  type Source as MakeSource,
  type Style as MakeStyle,
} from "@navin_hill/ascii/make"
import { Ascii, Banner } from "@navin_hill/ascii/react"
import {
  ALL_PRESETS,
  compileSceneToCode,
  compileSceneToPiece,
  getLayerDefinition,
  listLayerDefinitions,
  type LayerSpec,
  type ParamDef,
  type SceneSpec,
} from "@navin_hill/ascii/studio"
import { bannerSvg, svg as renderPieceSvg } from "@navin_hill/ascii/svg"
import { labelsFor } from "@navin_hill/ascii/swatches"
import { CONTROL_RANGES, type ShellSettings, type ThemeParams } from "@navin_hill/ui-studio-theme"

import { EdgeResize } from "../components/EdgeResize"
import { NavinHillLogo } from "../components/NavinHillLogo"
import { StudioSmoothTabs } from "../components/StudioSidebar"
import { RangeField, SelectField, SwitchField } from "../workbench/controls"

type AuthorMode = "scenes" | "image" | "banner"
type ViewportSize = "compact" | "standard" | "wide"
type ExportFormat = "react" | "ts" | "html" | "svg" | "terminal"

const SAMPLE_MARKS: Array<{ id: string; label: string; svg: string }> = [
  {
    id: "navin-mark",
    label: "n_h Mark",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72"><rect width="120" height="72" fill="none"/><path d="M12 56V18h10v7c3-5 8-8 14-8 10 0 16 7 16 17v22H42V36c0-6-3-10-9-10s-11 4-11 10v20H12zm46 4v-8h20v8H58zm26-4V10h10v16c3-5 8-9 14-9 10 0 16 7 16 17v22h-10V36c0-6-3-10-9-10s-11 4-11 10v20H84z" fill="#2e6d6e"/></svg>`,
  },
  {
    id: "prism-ring",
    label: "Prism Ring",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="none" stroke="#2e6d6e" stroke-width="14"/><polygon points="60,24 90,82 30,82" fill="#e88b4f"/></svg>`,
  },
  {
    id: "signal-bars",
    label: "Signal Bars",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect x="10" y="54" width="18" height="28" rx="4" fill="#2e6d6e"/><rect x="38" y="38" width="18" height="44" rx="4" fill="#63a5a3"/><rect x="66" y="22" width="18" height="60" rx="4" fill="#e88b4f"/><rect x="94" y="8" width="18" height="74" rx="4" fill="#a94b63"/></svg>`,
  },
]

const BANNER_PRESETS: Array<{ id: string; label: string; text: string; font: FontName; shadow: ShadowName; effect: Effect; color: string }> = [
  { id: "navin-bold", label: "NAVIN", text: "NAVIN", font: "bold", shadow: "rounded", effect: "glint", color: "#2e6d6e" },
  { id: "ui-studio", label: "UI STUDIO", text: "UI STUDIO", font: "tall", shadow: "heavy", effect: "glint", color: "#63a5a3" },
  { id: "terminal-cli", label: "CLI", text: "NAVIN CLI", font: "block", shadow: "ascii", effect: "type", color: "#e88b4f" },
  { id: "editorial", label: "ATELIER", text: "ATELIER", font: "wide", shadow: "rounded", effect: "still", color: "#a94b63" },
]

const FONT_NAMES = Object.keys(fonts) as FontName[]
const SHADOW_NAMES = Object.keys(shadows) as ShadowName[]
const COLOR_MODES: AsciiColorMode[] = ["native", "theme-ink", "theme-palette"]
const COLOR_MODE_LABELS: Record<AsciiColorMode, string> = {
  native: "Native Palette",
  "theme-ink": "Theme Ink",
  "theme-palette": "Theme Palette",
}

const VIEWPORT_WIDTHS: Record<ViewportSize, string> = {
  compact: "max-w-[420px]",
  standard: "max-w-[760px]",
  wide: "max-w-full",
}

function readInitialQuery() {
  const hash = typeof window !== "undefined" ? window.location.hash : ""
  const q = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : ""
  const params = new URLSearchParams(q)
  const pieceParam = params.get("piece")
  const modeParam = params.get("mode")
  return {
    piece: pieceParam && isPiece(pieceParam) ? pieceParam : null,
    mode: (modeParam === "image" || modeParam === "banner" || modeParam === "scenes" ? modeParam : "scenes") as AuthorMode,
  }
}

export interface AsciiBuilderProps {
  activeTheme: ThemeParams
  dark: boolean
  onToggleDark: () => void
  workbenchOpen: boolean
  onToggleWorkbench: () => void
  onUpdateShell?: (patch: Partial<ShellSettings>) => void
  showShellToggles?: boolean
  sidebarHidden?: boolean
  onOpenSidebar?: () => void
}

export function AsciiBuilder({
  activeTheme,
  dark,
  onToggleDark,
  workbenchOpen,
  onToggleWorkbench,
  onUpdateShell,
  showShellToggles = false,
  sidebarHidden = false,
  onOpenSidebar,
}: AsciiBuilderProps) {
  const initial = useMemo(() => readInitialQuery(), [])
  const [authorMode, setAuthorMode] = useState<AuthorMode>(initial.mode)
  const [leftOpen, setLeftOpen] = useState(true)
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [leftTab, setLeftTab] = useState<"primary" | "secondary">("primary")
  const [viewport, setViewport] = useState<ViewportSize>("standard")
  const [playing, setPlaying] = useState(true)
  const [colorMode, setColorMode] = useState<AsciiColorMode>("native")
  const [showCode, setShowCode] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>("react")
  const [copied, setCopied] = useState(false)
  const [projectMenuOpen, setProjectMenuOpen] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)

  // Scene & Library Piece State
  const [sceneSourceKind, setSceneSourceKind] = useState<"studio" | "piece">(initial.piece ? "piece" : "studio")
  const [sceneSpec, setSceneSpec] = useState<SceneSpec>(() => structuredClone(ALL_PRESETS[0]!))
  const [selectedLayerId, setSelectedLayerId] = useState<string>(() => ALL_PRESETS[0]!.layers[0]?.id ?? "")
  const [selectedPieceSlug, setSelectedPieceSlug] = useState<PieceName>(initial.piece ?? "tokyo-rain")
  const [loadedPiece, setLoadedPiece] = useState<Piece | null>(null)
  const [pieceOptions, setPieceOptions] = useState<Record<string, unknown>>({})
  const [libraryQuery, setLibraryQuery] = useState("")
  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState<number>(0)

  // Image / SVG Synthesizer State (/make/)
  const [makeSource, setMakeSource] = useState<MakeSource | null>(null)
  const [makeName, setMakeName] = useState("navin-mark")
  const [makeFile, setMakeFile] = useState("navin-mark.svg")
  const [makeStyle, setMakeStyle] = useState<MakeStyle>("logo")
  const [makeWidth, setMakeWidth] = useState(48)
  const [makeCategory, setMakeCategory] = useState<MakeKind>("logos")
  const [makeEvery, setMakeEvery] = useState(5)
  const [makeError, setMakeError] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Banner Composer State (/banner/)
  const [bannerText, setBannerText] = useState("NAVIN")
  const [bannerFont, setBannerFont] = useState<FontName>("bold")
  const [bannerShadow, setBannerShadow] = useState<ShadowName>("rounded")
  const [bannerEffect, setBannerEffect] = useState<Effect>("glint")
  const [bannerColor, setBannerColor] = useState("#2e6d6e")
  const [bannerColor2, setBannerColor2] = useState("#e88b4f")
  const [bannerUseGradient, setBannerUseGradient] = useState(true)

  // Load selected library piece on demand
  useEffect(() => {
    if (sceneSourceKind !== "piece") return
    let live = true
    load[selectedPieceSlug]().then((mod) => {
      if (!live) return
      setLoadedPiece(mod)
      const opts = "options" in mod.meta && mod.meta.options ? mod.meta.options : {}
      setPieceOptions({ ...opts })
      setSelectedSwatchIndex(0)
    })
    return () => {
      live = false
    }
  }, [sceneSourceKind, selectedPieceSlug])

  // Load default sample SVG into Image mode once entered
  useEffect(() => {
    if (authorMode !== "image" || makeSource) return
    let live = true
    renderSvgSource(SAMPLE_MARKS[0]!.svg)
      .then((src) => {
        if (live) setMakeSource(src)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [authorMode, makeSource])

  // Compile active SceneSpec into a live Piece
  const compiledStudioPiece = useMemo<Piece>(() => {
    try {
      return compileSceneToPiece(sceneSpec)
    } catch {
      return compileSceneToPiece(ALL_PRESETS[0]!)
    }
  }, [sceneSpec])

  // Synthesize active Image Drawing + Piece
  const makeDrawing = useMemo<Drawing | null>(() => {
    if (!makeSource) return null
    try {
      const glyphs = measureGlyphShapes()
      return drawLogo(makeSource, makeWidth, glyphs, makeStyle)
    } catch {
      return null
    }
  }, [makeSource, makeWidth, makeStyle])

  const makeSettings = useMemo(
    () => ({ proper: makeName || "logo", file: makeFile || "logo.svg", category: makeCategory, every: makeEvery }),
    [makeName, makeFile, makeCategory, makeEvery],
  )

  const synthesizedMakePiece = useMemo<Piece | null>(() => {
    if (!makeDrawing) return null
    try {
      return buildMakePiece(makeDrawing, makeSettings)
    } catch {
      return null
    }
  }, [makeDrawing, makeSettings])

  // Active Piece for Canvas & Export
  const activePiece: Piece | null = useMemo(() => {
    if (authorMode === "scenes") {
      return sceneSourceKind === "studio" ? compiledStudioPiece : loadedPiece
    }
    if (authorMode === "image") {
      return synthesizedMakePiece
    }
    try {
      return banner(bannerText || "NAVIN", {
        font: bannerFont,
        shadow: bannerShadow,
        effect: bannerEffect,
        color: bannerUseGradient ? [bannerColor, bannerColor2] : bannerColor,
      })
    } catch {
      return null
    }
  }, [
    authorMode,
    sceneSourceKind,
    compiledStudioPiece,
    loadedPiece,
    synthesizedMakePiece,
    bannerText,
    bannerFont,
    bannerShadow,
    bannerEffect,
    bannerColor,
    bannerColor2,
    bannerUseGradient,
  ])

  const activeTitle = useMemo(() => {
    if (authorMode === "scenes") {
      return sceneSourceKind === "studio" ? sceneSpec.name : loadedPiece?.meta.name ?? selectedPieceSlug
    }
    if (authorMode === "image") return makeName || "Image Piece"
    return bannerText || "Banner"
  }, [authorMode, sceneSourceKind, sceneSpec.name, loadedPiece, selectedPieceSlug, makeName, bannerText])

  const activeSwatchLabels = useMemo(() => {
    if (authorMode === "scenes" && sceneSourceKind === "piece") return labelsFor(selectedPieceSlug)
    return null
  }, [authorMode, sceneSourceKind, selectedPieceSlug])

  const activePalette = useMemo(() => {
    if (authorMode === "scenes" && sceneSourceKind === "studio") return sceneSpec.palette
    return activePiece?.meta.palette ? [...activePiece.meta.palette] : []
  }, [authorMode, sceneSourceKind, sceneSpec.palette, activePiece])

  // Generate code snippet for the chosen format
  const generatedCode = useMemo(() => {
    if (exportFormat === "react") {
      if (authorMode === "banner") {
        const colorProp = bannerUseGradient
          ? `color={[${JSON.stringify(bannerColor)}, ${JSON.stringify(bannerColor2)}]}`
          : `color=${JSON.stringify(bannerColor)}`
        const cmProp = colorMode === "native" ? "" : ` colorMode="${colorMode}"`
        return `import { Banner } from "@navin_hill/ascii/react"\n\nexport function HeroBanner() {\n  return (\n    <Banner\n      text=${JSON.stringify(bannerText || "NAVIN")}\n      font="${bannerFont}"\n      shadow="${bannerShadow}"\n      effect="${bannerEffect}"\n      ${colorProp}${cmProp}\n    />\n  )\n}`
      }
      if (authorMode === "scenes" && sceneSourceKind === "piece") {
        const cmProp = colorMode === "native" ? "" : ` colorMode="${colorMode}"`
        const optStr = Object.keys(pieceOptions).length > 0 ? ` options={${JSON.stringify(pieceOptions)}}` : ""
        return `import { Ascii } from "@navin_hill/ascii/react"\n\nexport function AsciiArt() {\n  return <Ascii piece="${selectedPieceSlug}"${optStr}${cmProp} />\n}`
      }
      const cmProp = colorMode === "native" ? "" : ` colorMode="${colorMode}"`
      return `import { Ascii } from "@navin_hill/ascii/react"\nimport piece from "./custom-piece"\n\nexport function CustomAscii() {\n  return <Ascii piece={piece}${cmProp} />\n}`
    }
    if (exportFormat === "ts") {
      if (authorMode === "scenes" && sceneSourceKind === "studio") {
        return compileSceneToCode(sceneSpec)
      }
      if (authorMode === "image" && makeDrawing) {
        return generateMakeSource(makeDrawing, makeSettings, true)
      }
      if (authorMode === "banner") {
        return `import { banner } from "@navin_hill/ascii/banner"\n\nexport default banner(${JSON.stringify(bannerText || "NAVIN")}, {\n  font: "${bannerFont}",\n  shadow: "${bannerShadow}",\n  effect: "${bannerEffect}",\n  color: ${bannerUseGradient ? JSON.stringify([bannerColor, bannerColor2]) : JSON.stringify(bannerColor)},\n})`
      }
      return `import piece from "@navin_hill/ascii/pieces/${selectedPieceSlug}"\nexport default piece`
    }
    if (exportFormat === "html") {
      if (authorMode === "banner") {
        return `<script type="module" src="https://unpkg.com/@navin_hill/ascii/dist/ascii.js"></script>\n<ascii-banner text="${bannerText || "NAVIN"}" font="${bannerFont}" shadow="${bannerShadow}"></ascii-banner>`
      }
      return `<script type="module" src="https://unpkg.com/@navin_hill/ascii/dist/ascii.js"></script>\n<ascii-art name="${selectedPieceSlug}"></ascii-art>`
    }
    if (exportFormat === "svg") {
      try {
        if (authorMode === "banner") {
          return bannerSvg(bannerText || "NAVIN", {
            font: bannerFont,
            shadow: bannerShadow,
            effect: bannerEffect,
            color: bannerUseGradient ? [bannerColor, bannerColor2] : bannerColor,
          })
        }
        if (activePiece) {
          return renderPieceSvg(activePiece, { options: sceneSourceKind === "piece" ? pieceOptions : undefined })
        }
      } catch (err) {
        return `<!-- Unable to render SVG: ${String((err as Error)?.message ?? err)} -->`
      }
      return "<!-- No active piece -->"
    }
    // Terminal CLI
    return authorMode === "banner"
      ? `npx @navin_hill/ascii banner ${JSON.stringify(bannerText || "NAVIN")} --font ${bannerFont}`
      : `npx @navin_hill/ascii play ${selectedPieceSlug}`
  }, [
    exportFormat,
    authorMode,
    sceneSourceKind,
    sceneSpec,
    selectedPieceSlug,
    pieceOptions,
    colorMode,
    makeDrawing,
    makeSettings,
    bannerText,
    bannerFont,
    bannerShadow,
    bannerEffect,
    bannerColor,
    bannerColor2,
    bannerUseGradient,
    activePiece,
  ])

  const handleCopy = useCallback(async (text = generatedCode) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      // ignore clipboard errors in headless environments
    }
  }, [generatedCode])

  const handleDownload = useCallback(
    (ext: "svg" | "ts") => {
      const content =
        ext === "svg"
          ? authorMode === "banner"
            ? bannerSvg(bannerText || "NAVIN", {
                font: bannerFont,
                shadow: bannerShadow,
                effect: bannerEffect,
                color: bannerUseGradient ? [bannerColor, bannerColor2] : bannerColor,
              })
            : activePiece
              ? renderPieceSvg(activePiece)
              : ""
          : authorMode === "scenes" && sceneSourceKind === "studio"
            ? compileSceneToCode(sceneSpec)
            : authorMode === "image" && makeDrawing
              ? generateMakeSource(makeDrawing, makeSettings, true)
              : generatedCode
      if (!content) return
      const blob = new Blob([content], { type: ext === "svg" ? "image/svg+xml" : "text/typescript" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${activeTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "ascii"}.${ext}`
      a.click()
      URL.revokeObjectURL(url)
    },
    [
      authorMode,
      bannerText,
      bannerFont,
      bannerShadow,
      bannerEffect,
      bannerColor,
      bannerColor2,
      bannerUseGradient,
      activePiece,
      sceneSourceKind,
      sceneSpec,
      makeDrawing,
      makeSettings,
      generatedCode,
      activeTitle,
    ],
  )

  const handleUploadImage = useCallback(async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setMakeError("")
    try {
      const src = isSvg(file) ? await renderSvgSource(await file.text()) : await raster(file)
      setMakeSource(src)
      setMakeFile(file.name)
      setMakeName(file.name.replace(/\.[^.]+$/, ""))
      if (src.photo) setMakeStyle("shade")
    } catch (err) {
      setMakeError(String((err as Error)?.message ?? err))
    }
  }, [])

  const updateLayerParam = useCallback((layerId: string, key: string, value: unknown) => {
    setSceneSpec((cur) => ({
      ...cur,
      layers: cur.layers.map((layer) =>
        layer.id === layerId ? { ...layer, params: { ...layer.params, [key]: value } } : layer,
      ),
    }))
  }, [])

  const toggleLayerEnabled = useCallback((layerId: string) => {
    setSceneSpec((cur) => ({
      ...cur,
      layers: cur.layers.map((layer) => (layer.id === layerId ? { ...layer, enabled: !layer.enabled } : layer)),
    }))
  }, [])

  const addLayer = useCallback((type: string) => {
    const def = getLayerDefinition(type)
    if (!def) return
    const defaults: Record<string, unknown> = {}
    for (const [k, p] of Object.entries(def.schema)) defaults[k] = (p as ParamDef).default
    const id = `${type}-${Date.now().toString(36)}`
    const next: LayerSpec = { id, type, name: def.label, enabled: true, params: defaults }
    setSceneSpec((cur) => ({ ...cur, layers: [...cur.layers, next] }))
    setSelectedLayerId(id)
  }, [])

  const removeLayer = useCallback((layerId: string) => {
    setSceneSpec((cur) => ({ ...cur, layers: cur.layers.filter((l) => l.id !== layerId) }))
  }, [])

  const handleReset = useCallback(() => {
    if (authorMode === "scenes") {
      if (sceneSourceKind === "studio") {
        setSceneSpec(structuredClone(ALL_PRESETS[0]!))
        setSelectedLayerId(ALL_PRESETS[0]!.layers[0]?.id ?? "")
      } else if (loadedPiece) {
        setPieceOptions({ ...(loadedPiece.meta.options ?? {}) })
      }
    } else if (authorMode === "banner") {
      setBannerText("NAVIN")
      setBannerFont("bold")
      setBannerShadow("rounded")
      setBannerEffect("glint")
      setBannerColor("#2e6d6e")
      setBannerColor2("#e88b4f")
      setBannerUseGradient(true)
    } else {
      setMakeStyle("logo")
      setMakeWidth(48)
      setMakeEvery(5)
    }
    setColorMode("native")
    setPlaying(true)
  }, [authorMode, sceneSourceKind, loadedPiece])

  const filteredPieceNames = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase()
    const list = q ? names.filter((n) => n.includes(q)) : [...names]
    return list.slice(0, 80)
  }, [libraryQuery])

  const leftTabs = useMemo(() => {
    if (authorMode === "scenes") {
      return [
        { key: "primary", label: "Library", icon: Folder },
        { key: "secondary", label: "Layers", icon: Layers },
      ] as const
    }
    if (authorMode === "image") {
      return [
        { key: "primary", label: "Source", icon: ImagePlus },
        { key: "secondary", label: "Palette", icon: Palette },
      ] as const
    }
    return [
      { key: "primary", label: "Presets", icon: Type },
      { key: "secondary", label: "Fonts", icon: Terminal },
    ] as const
  }, [authorMode])

  const activeLayer = sceneSpec.layers.find((l) => l.id === selectedLayerId) ?? sceneSpec.layers[0]
  const activeLayerDef = activeLayer ? getLayerDefinition(activeLayer.type) : undefined

  const cycleColorMode = () => {
    setColorMode((cur) => COLOR_MODES[(COLOR_MODES.indexOf(cur) + 1) % COLOR_MODES.length]!)
  }

  return (
    <div className="studio-builder-root" data-ascii-builder="" data-builder-mode="ascii">
      {leftOpen ? (
        <aside
          className="studio-builder-panel studio-builder-panel--left shrink-0"
          data-builder-panel="elements"
          aria-label="ASCII assets and layers"
        >
          <div className="studio-builder-panel-header">
            <div className="w-full min-w-0">
              <StudioSmoothTabs
                tabs={leftTabs}
                activeTabKey={leftTab}
                onSelect={(key) => setLeftTab(key as "primary" | "secondary")}
                ariaLabel="ASCII studio left panel views"
              />
            </div>
          </div>

          <div className="studio-builder-panel-body flex flex-col gap-3 px-2.5 pt-2.5 pb-8">
            <div
              role="group"
              aria-label="ASCII author mode"
              className="bg-muted/70 grid grid-cols-3 gap-0.5 rounded-[var(--ui-radius-control)] p-0.5"
            >
              {(
                [
                  { id: "scenes", label: "Scenes", icon: Layers },
                  { id: "image", label: "Image", icon: ImagePlus },
                  { id: "banner", label: "Banner", icon: Type },
                ] as const
              ).map((mode) => {
                const Icon = mode.icon
                const active = authorMode === mode.id
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-label={mode.label}
                    aria-pressed={active}
                    title={mode.label}
                    onClick={() => {
                      setAuthorMode(mode.id)
                      setLeftTab("primary")
                    }}
                    className={
                      "inline-flex h-7 items-center justify-center gap-1.5 rounded-[calc(var(--ui-radius-control)-2px)] text-[11px] font-medium transition-colors cursor-pointer " +
                      (active ? "bg-background text-primary shadow-xs" : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    <Icon className="size-3.5" />
                    <span>{mode.label}</span>
                  </button>
                )
              })}
            </div>
            {authorMode === "scenes" && leftTab === "primary" ? (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="workbench-label px-1 text-[10px] text-muted-foreground">Studio Scenes</span>
                  {ALL_PRESETS.map((preset) => {
                    const active = sceneSourceKind === "studio" && sceneSpec.name === preset.name
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setSceneSourceKind("studio")
                          setSceneSpec(structuredClone(preset))
                          setSelectedLayerId(preset.layers[0]?.id ?? "")
                        }}
                        className={
                          "flex items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer " +
                          (active
                            ? "border-primary bg-[var(--ui-control-active-bg)] text-primary"
                            : "border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] hover:bg-[var(--ui-control-hover-bg)]")
                        }
                      >
                        <span className="truncate capitalize">{preset.name}</span>
                        <span className="text-muted-foreground font-mono text-[10px]">{preset.layers.length}L</span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="workbench-label px-1 text-[10px] text-muted-foreground">Library ({names.length})</span>
                  <div className="border-border/60 bg-muted/65 flex h-8 items-center gap-2 rounded-[var(--ui-radius-control)] border px-2">
                    <Search className="text-muted-foreground size-3.5 shrink-0" />
                    <input
                      type="search"
                      value={libraryQuery}
                      onChange={(e) => setLibraryQuery(e.target.value)}
                      placeholder="Filter pieces..."
                      aria-label="Filter ASCII library pieces"
                      className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs outline-none [&::-webkit-search-cancel-button]:hidden"
                    />
                    {libraryQuery ? (
                      <button type="button" aria-label="Clear filter" onClick={() => setLibraryQuery("")}>
                        <X className="size-3 text-muted-foreground" />
                      </button>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    {filteredPieceNames.map((slug) => {
                      const active = sceneSourceKind === "piece" && selectedPieceSlug === slug
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => {
                            setSceneSourceKind("piece")
                            setSelectedPieceSlug(slug)
                          }}
                          className={
                            "flex items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer " +
                            (active
                              ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                              : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
                          }
                        >
                          <span className="truncate">{slug}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {authorMode === "scenes" && leftTab === "secondary" ? (
              <div className="flex flex-col gap-3">
                {sceneSourceKind === "studio" ? (
                  <>
                    <div className="flex flex-col gap-1.5">
                      {sceneSpec.layers.map((layer) => {
                        const selected = layer.id === activeLayer?.id
                        return (
                          <div
                            key={layer.id}
                            className={
                              "flex items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-2 py-1.5 text-xs " +
                              (selected
                                ? "border-primary bg-[var(--ui-control-active-bg)]"
                                : "border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)]")
                            }
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedLayerId(layer.id)}
                              className="min-w-0 flex-1 truncate text-left font-medium cursor-pointer"
                            >
                              {layer.name}
                            </button>
                            <button
                              type="button"
                              aria-label={layer.enabled ? "Hide layer" : "Show layer"}
                              title={layer.enabled ? "Hide layer" : "Show layer"}
                              onClick={() => toggleLayerEnabled(layer.id)}
                              className="studio-icon-button size-6"
                            >
                              {layer.enabled ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5 opacity-50" />}
                            </button>
                            <button
                              type="button"
                              aria-label="Remove layer"
                              title="Remove layer"
                              onClick={() => removeLayer(layer.id)}
                              className="studio-icon-button size-6"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {listLayerDefinitions().filter((d) => d.type !== "image").map((def) => (
                        <button
                          key={def.type}
                          type="button"
                          onClick={() => addLayer(def.type)}
                          aria-label={`Add ${def.label} layer`}
                          title={`Add ${def.label} layer`}
                          className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] hover:bg-[var(--ui-control-hover-bg)] inline-flex items-center gap-1 rounded-[var(--ui-radius-control)] border px-2 py-1 text-[11px] font-medium cursor-pointer"
                        >
                          <Plus className="size-3" />
                          <span>{def.label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : null}

                {activePalette.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    <span className="workbench-label px-1 text-[10px] text-muted-foreground">
                      Palette ({activePalette.length})
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {activePalette.map((hex, idx) => {
                        const swatchName = activeSwatchLabels?.[idx] ?? `Swatch ${idx + 1}`
                        return (
                          <button
                            key={`${idx}-${hex}`}
                            type="button"
                            title={`${swatchName} (${hex})`}
                            aria-label={swatchName}
                            onClick={() => setSelectedSwatchIndex(idx)}
                            style={{ backgroundColor: hex }}
                            className={
                              "h-6 w-full rounded-[var(--ui-radius-control)] border transition-transform cursor-pointer " +
                              (selectedSwatchIndex === idx ? "border-primary scale-105 ring-1 ring-primary" : "border-border/70")
                            }
                          />
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {authorMode === "image" && leftTab === "primary" ? (
              <div className="flex flex-col gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleUploadImage}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] hover:bg-[var(--ui-control-hover-bg)] flex flex-col items-center justify-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed p-5 text-xs font-medium cursor-pointer"
                >
                  <ImagePlus className="size-5 text-muted-foreground" />
                  <span>SVG, PNG, JPG, WebP, GIF</span>
                </button>
                {makeError ? <p className="text-destructive text-xs">{makeError}</p> : null}
                <div className="flex flex-col gap-1.5">
                  <span className="workbench-label px-1 text-[10px] text-muted-foreground">Sample Marks</span>
                  {SAMPLE_MARKS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        setMakeError("")
                        setMakeName(sample.id)
                        setMakeFile(`${sample.id}.svg`)
                        renderSvgSource(sample.svg).then(setMakeSource).catch(() => {})
                      }}
                      className={
                        "rounded-[var(--ui-radius-control)] border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer " +
                        (makeName === sample.id
                          ? "border-primary bg-[var(--ui-control-active-bg)] text-primary"
                          : "border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] hover:bg-[var(--ui-control-hover-bg)]")
                      }
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {authorMode === "image" && leftTab === "secondary" ? (
              <div className="grid grid-cols-4 gap-1.5">
                {(makeDrawing?.colors ?? []).map((rgb, i) => {
                  const hex = `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`
                  return (
                    <div
                      key={i}
                      title={hex}
                      style={{ backgroundColor: hex }}
                      className="h-8 rounded-[var(--ui-radius-control)] border border-border/70"
                    />
                  )
                })}
              </div>
            ) : null}

            {authorMode === "banner" && leftTab === "primary" ? (
              <div className="flex flex-col gap-1.5">
                {BANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setBannerText(preset.text)
                      setBannerFont(preset.font)
                      setBannerShadow(preset.shadow)
                      setBannerEffect(preset.effect)
                      setBannerColor(preset.color)
                    }}
                    className={
                      "flex items-center justify-between rounded-[var(--ui-radius-control)] border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer " +
                      (bannerText === preset.text && bannerFont === preset.font
                        ? "border-primary bg-[var(--ui-control-active-bg)] text-primary"
                        : "border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] hover:bg-[var(--ui-control-hover-bg)]")
                    }
                  >
                    <span className="truncate">{preset.label}</span>
                    <span className="text-muted-foreground font-mono text-[10px]">{preset.font}</span>
                  </button>
                ))}
              </div>
            ) : null}

            {authorMode === "banner" && leftTab === "secondary" ? (
              <div className="flex flex-col gap-1">
                {FONT_NAMES.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setBannerFont(f)}
                    className={
                      "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs capitalize transition-colors cursor-pointer " +
                      (bannerFont === f
                        ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                        : "hover:bg-[var(--ui-control-hover-bg)]")
                    }
                  >
                    {f}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {activeTheme.shell.resizing.panel && onUpdateShell ? (
            <EdgeResize
              axis="vertical"
              edge="right"
              label="Resize ASCII panel"
              value={activeTheme.shell.builderElementsWidth}
              min={CONTROL_RANGES.shell.builderElementsWidth.min}
              max={CONTROL_RANGES.shell.builderElementsWidth.max}
              onChange={(builderElementsWidth) => onUpdateShell({ builderElementsWidth })}
            />
          ) : null}
        </aside>
      ) : null}

      {/* Unified Right Workspace Column: single continuous header spanning Canvas + Inspector */}
      <div className="studio-builder-workspace @container">
        <header
          className="studio-builder-header"
          style={
            {
              "--builder-inspector-offset": inspectorOpen
                ? "var(--ui-shell-builder-inspector-width, 280px)"
                : "0px",
            } as CSSProperties
          }
        >
          {/* Left Group: Panel Toggle + Folder Selector + Mode Switcher */}
          <div className="relative z-10 flex min-w-0 items-center gap-1.5">
            {sidebarHidden ? (
              <>
                <a href="#/" aria-label="n_h home" className="inline-flex shrink-0 items-center text-foreground">
                  <NavinHillLogo className="h-[18px] w-[31px]" />
                </a>
                <button
                  type="button"
                  onClick={onOpenSidebar}
                  aria-label="Open sidebar"
                  title="Open sidebar"
                  className="studio-icon-button"
                >
                  <PanelLeftOpen className="size-4" />
                </button>
                <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setLeftOpen((o) => !o)}
              aria-label={leftOpen ? "Close library panel" : "Open library panel"}
              aria-pressed={leftOpen}
              data-active={leftOpen ? "true" : undefined}
              title={leftOpen ? "Close library panel" : "Open library panel"}
              className="studio-icon-button shrink-0"
            >
              {leftOpen ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
            </button>

            <Popover.Root open={projectMenuOpen} onOpenChange={setProjectMenuOpen}>
              <Popover.Trigger
                type="button"
                aria-label="ASCII project selector"
                className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 w-[164px] max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-left text-xs font-medium transition-colors"
              >
                <Folder className="text-muted-foreground size-3.5 shrink-0" />
                <span className="truncate capitalize">{activeTitle}</span>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
                  <Popover.Popup className="border-border bg-popover text-popover-foreground w-56 rounded-[var(--ui-radius-panel)] border p-1.5 shadow-[var(--shadow-md)]">
                    <div className="flex flex-col gap-0.5">
                      {(
                        [
                          { id: "scenes", label: "Scene Studio" },
                          { id: "image", label: "Image to ASCII" },
                          { id: "banner", label: "Banner Composer" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setAuthorMode(m.id)
                            setLeftTab("primary")
                            setProjectMenuOpen(false)
                          }}
                          className={
                            "flex items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs cursor-pointer " +
                            (authorMode === m.id
                              ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                              : "hover:bg-[var(--ui-control-hover-bg)]")
                          }
                        >
                          <span>{m.label}</span>
                          {authorMode === m.id ? <Check className="size-3.5" /> : null}
                        </button>
                      ))}
                    </div>
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
          </div>

          {/* Center Group: ONLY Screen Size centered over Main Canvas, flanked by icon controls */}
          <div className="studio-builder-header-center">
            <div
              data-builder-flank=""
              className="pointer-events-auto absolute right-[calc(100%+12px)] flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause animation" : "Play animation"}
                aria-pressed={playing}
                title={playing ? "Pause" : "Play"}
                className="studio-icon-button"
              >
                {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset composition"
                title="Reset"
                className="studio-icon-button"
              >
                <RotateCcw className="size-4" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Viewport size"
              className="pointer-events-auto bg-muted/70 flex items-center gap-0.5 rounded-[var(--ui-radius-control)] p-0.5"
            >
              {(
                [
                  { id: "compact", label: "Compact viewport", icon: Smartphone },
                  { id: "standard", label: "Standard viewport", icon: Tablet },
                  { id: "wide", label: "Wide viewport", icon: Laptop },
                ] as const
              ).map((vp) => {
                const Icon = vp.icon
                const active = viewport === vp.id
                return (
                  <button
                    key={vp.id}
                    type="button"
                    aria-label={vp.label}
                    aria-pressed={active}
                    title={vp.label}
                    onClick={() => setViewport(vp.id)}
                    className={
                      "inline-flex size-7 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors cursor-pointer " +
                      (active ? "bg-background text-primary shadow-xs" : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    <Icon className="size-3.5" />
                  </button>
                )
              })}
            </div>

            <div
              data-builder-flank=""
              className="pointer-events-auto absolute left-[calc(100%+12px)] flex items-center gap-1"
            >
              <button
                type="button"
                onClick={cycleColorMode}
                aria-label={`Color mode: ${COLOR_MODE_LABELS[colorMode]}`}
                title={`Color mode: ${COLOR_MODE_LABELS[colorMode]}`}
                data-active={colorMode !== "native" ? "true" : undefined}
                className="studio-icon-button"
              >
                <Palette className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                aria-label={showCode ? "Show canvas preview" : "Show code"}
                aria-pressed={showCode}
                data-active={showCode ? "true" : undefined}
                title={showCode ? "Preview" : "Code"}
                className="studio-icon-button"
              >
                <Code2 className="size-4" />
              </button>
            </div>
          </div>

          {/* Right Group: Copy, Export, Inspector Toggle, Shell Toggles */}
          <div className="relative z-10 flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label="Copy code"
              title="Copy code"
              className="studio-icon-button"
            >
              {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
            </button>

            <Popover.Root open={exportMenuOpen} onOpenChange={setExportMenuOpen}>
              <Popover.Trigger
                type="button"
                aria-label="Export ASCII"
                title="Export"
                className="studio-icon-button"
              >
                <Download className="size-4" />
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-50">
                  <Popover.Popup className="border-border bg-popover text-popover-foreground flex w-48 flex-col gap-1 rounded-[var(--ui-radius-panel)] border p-1.5 shadow-[var(--shadow-md)]">
                    {(
                      [
                        { id: "react", label: "React TSX" },
                        { id: "ts", label: "Standalone TS Piece" },
                        { id: "html", label: "HTML Web Component" },
                        { id: "svg", label: "Animated SVG" },
                        { id: "terminal", label: "Terminal CLI" },
                      ] as const
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => {
                          setExportFormat(fmt.id)
                          setShowCode(true)
                          setExportMenuOpen(false)
                        }}
                        className={
                          "flex items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs cursor-pointer " +
                          (exportFormat === fmt.id ? "bg-[var(--ui-control-active-bg)] text-primary font-medium" : "hover:bg-[var(--ui-control-hover-bg)]")
                        }
                      >
                        <span>{fmt.label}</span>
                        {exportFormat === fmt.id ? <Check className="size-3.5" /> : null}
                      </button>
                    ))}
                    <div className="bg-border my-1 h-px" />
                    <button
                      type="button"
                      onClick={() => {
                        handleDownload("svg")
                        setExportMenuOpen(false)
                      }}
                      className="hover:bg-[var(--ui-control-hover-bg)] rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs cursor-pointer"
                    >
                      Download .svg
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleDownload("ts")
                        setExportMenuOpen(false)
                      }}
                      className="hover:bg-[var(--ui-control-hover-bg)] rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs cursor-pointer"
                    >
                      Download .ts
                    </button>
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>

            <button
              type="button"
              onClick={() => setInspectorOpen((o) => !o)}
              aria-label={inspectorOpen ? "Close inspector" : "Open inspector"}
              aria-pressed={inspectorOpen}
              data-active={inspectorOpen ? "true" : undefined}
              title={inspectorOpen ? "Close inspector" : "Open inspector"}
              className="studio-icon-button"
            >
              {inspectorOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
            </button>

            {showShellToggles ? (
              <>
                <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onToggleDark}
                  aria-pressed={dark}
                  aria-label={dark ? "Use light mode" : "Use dark mode"}
                  title={dark ? "Light mode" : "Dark mode"}
                  className="studio-icon-button"
                >
                  {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </button>
                <button
                  type="button"
                  onClick={onToggleWorkbench}
                  aria-pressed={workbenchOpen}
                  aria-label="Open workbench"
                  title="Theme workbench"
                  className="studio-icon-button"
                >
                  <Palette className="size-4" />
                </button>
              </>
            ) : null}
          </div>
        </header>

        {/* Main Canvas + Right Inspector Split */}
        <div className="studio-builder-body">
          <div className="studio-builder-main @container flex flex-col items-center justify-center p-6" data-builder-canvas="">
            {showCode ? (
              <div className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
                <div className="border-[var(--ui-divider)] flex items-center justify-between border-b px-3 py-2">
                  <div className="flex items-center gap-1">
                    {(["react", "ts", "html", "svg", "terminal"] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setExportFormat(fmt)}
                        className={
                          "rounded-[var(--ui-radius-control)] px-2 py-1 font-mono text-[11px] uppercase transition-colors cursor-pointer " +
                          (exportFormat === fmt
                            ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground")
                        }
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    aria-label="Copy generated code"
                    title="Copy"
                    className="studio-icon-button size-7"
                  >
                    {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
                  </button>
                </div>
                <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                  {generatedCode}
                </pre>
              </div>
            ) : (
              <div
                className={
                  "border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] flex w-full flex-col items-center justify-center overflow-hidden rounded-[var(--ui-radius-panel)] border p-6 shadow-[var(--shadow-sm)] [&>canvas]:!h-auto [&>canvas]:!max-h-[68vh] [&>canvas]:!max-w-full [&>canvas]:object-contain " +
                  VIEWPORT_WIDTHS[viewport]
                }
              >
                {authorMode === "banner" ? (
                  <Banner
                    text={bannerText || "NAVIN"}
                    font={bannerFont}
                    shadow={bannerShadow}
                    effect={bannerEffect}
                    color={bannerUseGradient ? [bannerColor, bannerColor2] : bannerColor}
                    colorMode={colorMode}
                    paused={!playing}
                    className="max-w-full overflow-hidden font-mono text-[11px] leading-[1.15]"
                  />
                ) : activePiece ? (
                  <Ascii
                    piece={activePiece}
                    options={authorMode === "scenes" && sceneSourceKind === "piece" ? pieceOptions : undefined}
                    colorMode={colorMode}
                    paused={!playing}
                    className="max-h-[70vh] w-full max-w-full overflow-hidden font-mono text-[11px] leading-[1.15]"
                  />
                ) : (
                  <div className="text-muted-foreground py-16 font-mono text-xs">Loading ASCII canvas...</div>
                )}
              </div>
            )}
          </div>

          {inspectorOpen ? (
            <aside
              className="studio-builder-panel studio-builder-panel--right shrink-0"
              data-builder-panel="inspector"
              aria-label="ASCII properties"
            >
              {activeTheme.shell.resizing.panel && onUpdateShell ? (
                <EdgeResize
                  axis="vertical"
                  edge="left"
                  label="Resize ASCII inspector"
                  value={activeTheme.shell.builderInspectorWidth}
                  min={CONTROL_RANGES.shell.builderInspectorWidth.min}
                  max={CONTROL_RANGES.shell.builderInspectorWidth.max}
                  onChange={(builderInspectorWidth) => onUpdateShell({ builderInspectorWidth })}
                />
              ) : null}

              <div className="studio-builder-panel-body flex flex-col gap-4 px-3 pt-3 pb-8">
                <SelectField
                  label="Color Mode"
                  value={colorMode}
                  options={COLOR_MODES.map((m) => ({ value: m, label: COLOR_MODE_LABELS[m] }))}
                  onValueChange={(v) => setColorMode(v as AsciiColorMode)}
                />

                {authorMode === "scenes" && sceneSourceKind === "studio" ? (
                  <>
                    <SelectField
                      label="Dither"
                      value={sceneSpec.halftone?.dither ?? "bayer4"}
                      options={[
                        { value: "bayer4", label: "4×4 Bayer" },
                        { value: "bayer8", label: "8×8 Bayer" },
                        { value: "none", label: "None" },
                      ]}
                      onValueChange={(dither) =>
                        setSceneSpec((cur) => ({
                          ...cur,
                          halftone: { ...cur.halftone, dither: dither as "bayer4" | "bayer8" | "none" },
                        }))
                      }
                    />
                    <RangeField
                      label="Contrast"
                      value={sceneSpec.halftone?.contrast ?? 1}
                      min={0.5}
                      max={1.8}
                      step={0.05}
                      formatValue={(v) => v.toFixed(2)}
                      onChange={(contrast) =>
                        setSceneSpec((cur) => ({ ...cur, halftone: { ...cur.halftone, contrast } }))
                      }
                    />
                    <RangeField
                      label="FPS"
                      value={sceneSpec.fps ?? 15}
                      min={1}
                      max={30}
                      step={1}
                      formatValue={(v) => `${v}`}
                      onChange={(fps) => setSceneSpec((cur) => ({ ...cur, fps }))}
                    />

                    {activeLayer && activeLayerDef ? (
                      <div className="border-[var(--ui-divider)] flex flex-col gap-3 border-t pt-3">
                        <span className="workbench-label text-[10px] text-muted-foreground">{activeLayer.name}</span>
                        {(Object.entries(activeLayerDef.schema) as [string, ParamDef][]).map(([paramKey, def]) => {
                          const currentVal = activeLayer.params[paramKey] ?? def.default
                          if (def.type === "number") {
                            return (
                              <RangeField
                                key={paramKey}
                                label={def.label}
                                value={Number(currentVal)}
                                min={def.min}
                                max={def.max}
                                step={def.step ?? 0.1}
                                formatValue={(v) => `${Number(v.toFixed(2))}${def.unit ?? ""}`}
                                onChange={(val) => updateLayerParam(activeLayer.id, paramKey, val)}
                              />
                            )
                          }
                          if (def.type === "boolean") {
                            return (
                              <SwitchField
                                key={paramKey}
                                label={def.label}
                                checked={Boolean(currentVal)}
                                onChange={(val) => updateLayerParam(activeLayer.id, paramKey, val)}
                              />
                            )
                          }
                          if (def.type === "select") {
                            return (
                              <SelectField
                                key={paramKey}
                                label={def.label}
                                value={String(currentVal)}
                                options={def.options}
                                onValueChange={(val) => updateLayerParam(activeLayer.id, paramKey, val)}
                              />
                            )
                          }
                          if (def.type === "color") {
                            return (
                              <label key={paramKey} className="flex items-center justify-between gap-2 text-xs">
                                <span className="workbench-label">{def.label}</span>
                                <input
                                  type="color"
                                  value={String(currentVal)}
                                  onChange={(e) => updateLayerParam(activeLayer.id, paramKey, e.target.value)}
                                  className="h-7 w-10 cursor-pointer rounded-[var(--ui-radius-control)] border border-border bg-transparent p-0.5"
                                />
                              </label>
                            )
                          }
                          return null
                        })}
                      </div>
                    ) : null}
                  </>
                ) : null}

                {authorMode === "scenes" && sceneSourceKind === "piece" && loadedPiece?.meta.params ? (
                  <div className="border-[var(--ui-divider)] flex flex-col gap-3 border-t pt-3">
                    {Object.entries(loadedPiece.meta.params).map(([key, spec]: [string, PieceParam]) => {
                      const val = pieceOptions[key] ?? loadedPiece.meta.options?.[key]
                      const label = spec.label ?? key
                      if (spec.type === "boolean") {
                        return (
                          <SwitchField
                            key={key}
                            label={label}
                            checked={Boolean(val)}
                            onChange={(next) => setPieceOptions((cur) => ({ ...cur, [key]: next }))}
                          />
                        )
                      }
                      if (spec.type === "select") {
                        return (
                          <SelectField
                            key={key}
                            label={label}
                            value={String(val ?? spec.options[0]?.value ?? "")}
                            options={spec.options}
                            onValueChange={(next) => setPieceOptions((cur) => ({ ...cur, [key]: next }))}
                          />
                        )
                      }
                      if (spec.type === "color") {
                        return (
                          <label key={key} className="flex items-center justify-between gap-2 text-xs">
                            <span className="workbench-label">{label}</span>
                            <input
                              type="color"
                              value={String(val ?? "#2e6d6e")}
                              onChange={(e) => setPieceOptions((cur) => ({ ...cur, [key]: e.target.value }))}
                              className="h-7 w-10 cursor-pointer rounded-[var(--ui-radius-control)] border border-border bg-transparent p-0.5"
                            />
                          </label>
                        )
                      }
                      return (
                        <RangeField
                          key={key}
                          label={label}
                          value={Number(val ?? spec.min ?? 0)}
                          min={spec.min ?? 0}
                          max={spec.max ?? 100}
                          step={spec.step ?? 1}
                          formatValue={(v) => `${Number(v.toFixed(2))}${spec.unit ?? ""}`}
                          onChange={(next) => setPieceOptions((cur) => ({ ...cur, [key]: next }))}
                        />
                      )
                    })}
                  </div>
                ) : null}

                {authorMode === "image" ? (
                  <div className="border-[var(--ui-divider)] flex flex-col gap-3 border-t pt-3">
                    <SelectField
                      label="Style"
                      value={makeStyle}
                      options={[
                        { value: "logo", label: "Edge Glyphs" },
                        { value: "shade", label: "Shade Ramp" },
                      ]}
                      onValueChange={(v) => setMakeStyle(v as MakeStyle)}
                    />
                    <RangeField
                      label="Width"
                      value={makeWidth}
                      min={20}
                      max={80}
                      step={2}
                      formatValue={(v) => `${v}ch`}
                      onChange={setMakeWidth}
                    />
                    <SelectField
                      label="Animation"
                      value={makeCategory}
                      options={[
                        { value: "logos", label: "Glint" },
                        { value: "distros", label: "Scan" },
                        { value: "companies", label: "Brand Glint" },
                      ]}
                      onValueChange={(v) => setMakeCategory(v as MakeKind)}
                    />
                    <RangeField
                      label="Interval"
                      value={makeEvery}
                      min={3}
                      max={20}
                      step={1}
                      formatValue={(v) => `${v}s`}
                      onChange={setMakeEvery}
                    />
                  </div>
                ) : null}

                {authorMode === "banner" ? (
                  <div className="border-[var(--ui-divider)] flex flex-col gap-3 border-t pt-3">
                    <label className="grid gap-1.5">
                      <span className="workbench-label">Text</span>
                      <input
                        type="text"
                        value={bannerText}
                        onChange={(e) => setBannerText(e.target.value)}
                        className="border-border bg-[var(--ui-control-bg)] text-foreground h-8 rounded-[var(--ui-radius-control)] border px-2.5 text-xs outline-none focus-visible:border-primary"
                      />
                    </label>
                    <SelectField
                      label="Font"
                      value={bannerFont}
                      options={FONT_NAMES.map((f) => ({ value: f, label: f[0]!.toUpperCase() + f.slice(1) }))}
                      onValueChange={(v) => setBannerFont(v as FontName)}
                    />
                    <SelectField
                      label="Shadow"
                      value={bannerShadow}
                      options={SHADOW_NAMES.map((s) => ({ value: s, label: s[0]!.toUpperCase() + s.slice(1) }))}
                      onValueChange={(v) => setBannerShadow(v as ShadowName)}
                    />
                    <SelectField
                      label="Effect"
                      value={bannerEffect}
                      options={[
                        { value: "glint", label: "Glint" },
                        { value: "type", label: "Type" },
                        { value: "still", label: "Still" },
                      ]}
                      onValueChange={(v) => setBannerEffect(v as Effect)}
                    />
                    <SwitchField label="Gradient" checked={bannerUseGradient} onChange={setBannerUseGradient} />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center justify-between gap-2 text-xs">
                        <span className="workbench-label">Start</span>
                        <input
                          type="color"
                          value={bannerColor}
                          onChange={(e) => setBannerColor(e.target.value)}
                          className="h-7 w-10 cursor-pointer rounded-[var(--ui-radius-control)] border border-border bg-transparent p-0.5"
                        />
                      </label>
                      {bannerUseGradient ? (
                        <label className="flex items-center justify-between gap-2 text-xs">
                          <span className="workbench-label">End</span>
                          <input
                            type="color"
                            value={bannerColor2}
                            onChange={(e) => setBannerColor2(e.target.value)}
                            className="h-7 w-10 cursor-pointer rounded-[var(--ui-radius-control)] border border-border bg-transparent p-0.5"
                          />
                        </label>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  )
}
