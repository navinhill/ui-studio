import { memo, startTransition, Suspense, useEffect, useMemo, useRef, useState } from "react"

import { getBlockDefinition } from "@navin_hill/ui-studio-builder"

import { BackdropLayer } from "./backdrops"
import { BlockRenderer } from "./BlockRenderer"
import type { PaletteEntry } from "./catalog-parts"

const COMPACT_COMPONENTS = new Set([
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "button-group",
  "checkbox",
  "context-menu",
  "dialog",
  "alert-dialog",
  "drawer",
  "dropdown-menu",
  "hover-card",
  "input",
  "input-otp",
  "kbd",
  "label",
  "marker",
  "native-select",
  "pagination",
  "popover",
  "progress",
  "radio-group",
  "select",
  "separator",
  "sheet",
  "skeleton",
  "slider",
  "spinner",
  "switch",
  "toast",
  "toggle",
  "toggle-group",
  "tooltip",
])

const COMPACT_PRIMITIVES = new Set([
  "ui-button",
  "ui-icon-button",
  "ui-badge",
  "ui-text",
  "ui-input",
  "ui-select",
  "ui-switch",
  "ui-checkbox",
  "ui-slider",
  "ui-tabs",
  "ui-progress",
  "ui-divider",
])

const WIDE_PARTS = new Set([
  "data-table-card",
  "hero-split",
  "pricing-tiers",
  "cta-banner",
])

interface StageSpec {
  width: number
  height: number
  centered: boolean
}

function getStageSpec(entry: PaletteEntry): StageSpec {
  if (entry.sectionId === "apps" || entry.sectionId === "shells" || entry.sectionId === "blocks" || entry.sectionId === "tables") {
    return { width: 880, height: 480, centered: false }
  }
  if (entry.sectionId === "charts" || entry.sectionId === "ai" || entry.sectionId === "motion" || entry.sectionId === "backgrounds") {
    return { width: 520, height: 290, centered: false }
  }
  if (entry.sectionId === "forms") {
    return { width: 640, height: 360, centered: false }
  }
  if (entry.sectionId === "navigation") {
    if (entry.blockType === "nav-rail") return { width: 320, height: 240, centered: false }
    return { width: 420, height: 180, centered: true }
  }
  if (entry.sectionId === "controls") {
    if (COMPACT_PRIMITIVES.has(entry.blockType)) {
      return { width: 280, height: 148, centered: true }
    }
    return { width: 380, height: 200, centered: true }
  }
  if (entry.sectionId === "components") {
    const slug = entry.id.replace(/^component:/, "")
    if (
      [
        "sidebar",
        "data-table",
        "pro-data-table",
        "media-primitives",
        "node-workflow-canvas",
        "network-graph",
        "code-editor",
        "terminal-surface",
        "ai-chat-primitives",
        "rich-text-editor",
      ].includes(slug)
    ) {
      return { width: 780, height: 420, centered: false }
    }
    if (COMPACT_COMPONENTS.has(slug)) {
      return { width: 310, height: 168, centered: true }
    }
    return { width: 460, height: 250, centered: true }
  }
  if (WIDE_PARTS.has(entry.blockType)) {
    return { width: 780, height: 420, centered: false }
  }
  if (entry.blockType === "kpi-card" || entry.blockType === "stat-progress") {
    return { width: 340, height: 184, centered: true }
  }
  return { width: 460, height: 250, centered: false }
}

const PREVIEW_HEIGHT = 112
const UNMOUNT_GRACE_MS = 1200

/**
 * Live structural miniature preview for Container, Overlay, and Surface Backdrop entries
 * so every single palette item renders with the exact same visual richness as real components.
 */
function SpecialPartPreview({ entry }: { entry: PaletteEntry }) {
  if (entry.role === "background" && entry.backdrop) {
    return (
      <div className="bg-background relative flex h-full w-full items-end overflow-hidden p-2.5">
        <BackdropLayer backdrop={entry.backdrop} />
        <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)]/90 relative z-10 flex w-full items-center justify-between rounded-[var(--ui-radius-control)] border px-2 py-1 backdrop-blur-xs">
          <span className="text-foreground text-[10px] font-medium">Surface Layer</span>
          <span className="bg-primary/15 text-primary rounded px-1.5 py-0.5 font-mono text-[9px]">Drop on frame</span>
        </div>
      </div>
    )
  }

  if (entry.containerKind === "card") {
    return (
      <div className="bg-muted/20 flex h-full w-full items-center justify-center p-3">
        <div className="border-[var(--ui-divider)] bg-card flex w-full flex-col gap-2 rounded-[var(--ui-radius-panel)] border p-2.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="bg-foreground/20 h-2 w-16 rounded-full" />
            <span className="bg-primary/25 h-3.5 w-10 rounded-[var(--ui-radius-control)]" />
          </div>
          <span className="bg-muted-foreground/20 h-1.5 w-3/4 rounded-full" />
          <div className="border-[var(--ui-divider)] flex items-center justify-center rounded-[var(--ui-radius-control)] border border-dashed py-1.5 text-[9px] text-muted-foreground">
            Drop controls inside
          </div>
        </div>
      </div>
    )
  }

  if (entry.containerKind === "row") {
    return (
      <div className="bg-muted/20 flex h-full w-full items-center justify-center p-3">
        <div className="border-primary/40 bg-background/90 flex w-full items-center gap-1.5 rounded-[var(--ui-radius-panel)] border border-dashed p-2">
          <span className="bg-primary text-primary-foreground rounded-[var(--ui-radius-control)] px-2.5 py-1 text-[10px] font-medium">
            Primary
          </span>
          <span className="bg-secondary text-secondary-foreground rounded-[var(--ui-radius-control)] px-2.5 py-1 text-[10px] font-medium">
            Secondary
          </span>
          <span className="border-[var(--ui-divider)] ml-auto rounded-[var(--ui-radius-control)] border px-2 py-1 font-mono text-[9px] text-muted-foreground">
            x-row
          </span>
        </div>
      </div>
    )
  }

  if (entry.containerKind === "stack") {
    return (
      <div className="bg-muted/20 flex h-full w-full items-center justify-center p-3">
        <div className="border-primary/40 bg-background/90 flex w-full flex-col gap-1.5 rounded-[var(--ui-radius-panel)] border border-dashed p-2">
          <span className="bg-card border-[var(--ui-divider)] h-5 w-full rounded-[var(--ui-radius-control)] border" />
          <span className="bg-card border-[var(--ui-divider)] h-5 w-full rounded-[var(--ui-radius-control)] border" />
          <span className="bg-card border-[var(--ui-divider)] h-4 w-2/3 rounded-[var(--ui-radius-control)] border" />
        </div>
      </div>
    )
  }

  if (entry.containerKind === "bento-grid") {
    return (
      <div className="bg-muted/20 grid h-full w-full grid-cols-12 grid-rows-2 gap-1.5 p-2.5">
        <div className="border-[var(--ui-divider)] bg-card col-span-7 row-span-2 rounded-[var(--ui-radius-control)] border" />
        <div className="border-[var(--ui-divider)] bg-card col-span-5 row-span-1 rounded-[var(--ui-radius-control)] border" />
        <div className="border-primary/40 bg-primary/10 col-span-5 row-span-1 rounded-[var(--ui-radius-control)] border" />
      </div>
    )
  }

  if (entry.role === "overlay") {
    const isSheet = entry.overlayKind === "sheet"
    const isDrawer = entry.overlayKind === "drawer"
    return (
      <div className="bg-foreground/8 relative flex h-full w-full overflow-hidden p-2">
        {isSheet ? (
          <div className="border-[var(--ui-divider)] bg-card ml-auto flex h-full w-3/5 flex-col justify-between rounded-[var(--ui-radius-control)] border p-2 shadow-sm">
            <div className="space-y-1">
              <span className="bg-foreground/25 block h-2 w-14 rounded-full" />
              <span className="bg-muted-foreground/20 block h-1.5 w-full rounded-full" />
            </div>
            <span className="bg-primary ml-auto h-4 w-10 rounded-[var(--ui-radius-control)]" />
          </div>
        ) : isDrawer ? (
          <div className="border-[var(--ui-divider)] bg-card mt-auto flex h-3/5 w-full flex-col items-center justify-between rounded-t-[var(--ui-radius-panel)] border p-2 shadow-sm">
            <span className="bg-muted-foreground/35 h-1 w-8 rounded-full" />
            <div className="flex w-full items-center justify-between">
              <span className="bg-foreground/20 h-2 w-16 rounded-full" />
              <span className="bg-primary h-4 w-10 rounded-[var(--ui-radius-control)]" />
            </div>
          </div>
        ) : (
          <div className="border-[var(--ui-divider)] bg-card m-auto flex w-4/5 flex-col gap-1.5 rounded-[var(--ui-radius-panel)] border p-2.5 shadow-sm">
            <span className="bg-foreground/25 h-2 w-16 rounded-full" />
            <span className="bg-muted-foreground/20 h-1.5 w-full rounded-full" />
            <div className="mt-1 flex justify-end gap-1">
              <span className="bg-muted h-4 w-8 rounded-[var(--ui-radius-control)]" />
              <span className="bg-primary h-4 w-10 rounded-[var(--ui-radius-control)]" />
            </div>
          </div>
        )}
      </div>
    )
  }

  return null
}

/**
 * Renders the ACTUAL live, theme-reactive component, chart, form, primitive, backdrop,
 * or app shell inside a crisp miniature scaled viewport.
 */
export const LiveElementPreview = memo(function LiveElementPreview({
  entry,
}: {
  entry: PaletteEntry
}) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const unmountTimerRef = useRef<number | null>(null)
  const [mounted, setMounted] = useState(false)
  const [boxWidth, setBoxWidth] = useState(212)

  const isSpecial =
    (entry.role === "background" && Boolean(entry.backdrop)) ||
    Boolean(entry.containerKind) ||
    entry.role === "overlay"

  useEffect(() => {
    const el = hostRef.current
    if (!el) return

    const updateWidth = () => {
      const w = el.clientWidth
      if (w > 40) setBoxWidth(w)
    }
    updateWidth()

    if (typeof IntersectionObserver === "undefined") {
      setMounted(true)
      return
    }

    const scrollRoot = el.closest<HTMLElement>("[data-builder-section-scroll]") ?? null
    const io = new IntersectionObserver(
      (obsEntries) => {
        const visible = obsEntries.some((e) => e.isIntersecting)
        if (visible) {
          if (unmountTimerRef.current !== null) {
            window.clearTimeout(unmountTimerRef.current)
            unmountTimerRef.current = null
          }
          updateWidth()
          startTransition(() => setMounted(true))
        } else if (unmountTimerRef.current === null) {
          unmountTimerRef.current = window.setTimeout(() => {
            unmountTimerRef.current = null
            startTransition(() => setMounted(false))
          }, UNMOUNT_GRACE_MS)
        }
      },
      { root: scrollRoot, rootMargin: "120px 0px", threshold: 0 },
    )
    io.observe(el)

    return () => {
      io.disconnect()
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current)
        unmountTimerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    const node = stageRef.current as (HTMLDivElement & { inert?: boolean }) | null
    if (node) node.inert = true
  }, [mounted])

  const stage = useMemo(() => getStageSpec(entry), [entry])
  const scale = boxWidth / stage.width

  const resolvedProps = useMemo(() => {
    const def = getBlockDefinition(entry.blockType)
    const base = { ...(def?.defaultProps ?? {}), ...(entry.defaultProps ?? {}) }
    if (entry.blockType === "catalog-part") {
      base.showFrame = false
    }
    return base
  }, [entry])

  return (
    <div
      ref={hostRef}
      data-live-preview={entry.id}
      data-preview-mounted={mounted ? "true" : "false"}
      style={{ height: `${PREVIEW_HEIGHT}px`, contain: "layout paint" }}
      className="border-[var(--ui-divider)] bg-background relative w-full overflow-hidden rounded-[var(--ui-radius-control)] border"
    >
      {mounted ? (
        isSpecial ? (
          <SpecialPartPreview entry={entry} />
        ) : (
          <div
            ref={stageRef}
            aria-hidden="true"
            style={{
              width: `${stage.width}px`,
              height: `${Math.max(stage.height, Math.ceil(PREVIEW_HEIGHT / scale))}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            className={
              "pointer-events-none select-none overflow-hidden " +
              (stage.centered ? "flex items-center justify-center p-4" : "p-3")
            }
          >
            <div className={stage.centered ? "flex w-full items-center justify-center" : "h-full w-full"}>
              <Suspense fallback={<div className="bg-muted/25 h-full w-full animate-pulse rounded-sm" />}>
                <BlockRenderer blockType={entry.blockType} props={resolvedProps} />
              </Suspense>
            </div>
          </div>
        )
      ) : (
        <div className="bg-muted/15 h-full w-full" />
      )}
    </div>
  )
})
