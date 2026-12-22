import { memo, startTransition, Suspense, useEffect, useMemo, useRef, useState } from "react"

import { getBlockDefinition } from "@navin_hill/ui-studio-builder"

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
  if (entry.sectionId === "ai") {
    return { width: 640, height: 360, centered: false }
  }
  if (entry.sectionId === "charts" || entry.sectionId === "backgrounds" || entry.sectionId === "motion") {
    return { width: 520, height: 290, centered: false }
  }
  if (entry.sectionId === "forms") {
    return { width: 520, height: 320, centered: false }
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
 * Renders the ACTUAL live, theme-reactive component, chart, form, or app shell
 * inside a crisp miniature scaled viewport.
 *
 * Performance & stability guarantees:
 * - Bidirectional IntersectionObserver mounts only cards near the section's
 *   visible scroll window (~2–4 cards) and releases off-screen trees after a
 *   1.2s grace period so canvas/SVG memory stays flat even with 186+ parts.
 * - Dynamic chunks & resolved components are cached synchronously in modules.ts
 *   so scrolling back renders instantly with zero network hit or flash.
 * - Uses startTransition for non-blocking hydration, `inert` to isolate focus
 *   and pointer events, and React.memo to prevent unrelated builder re-renders.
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

  // Bidirectional visibility window relative to the nearest scrollable section container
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

  // Mark scaled live preview inert so focus, keyboard nav, and tooltips never leak out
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
      className="border-border/80 bg-background relative w-full overflow-hidden rounded-[var(--ui-radius-control)] border"
    >
      {mounted ? (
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
          <div className={stage.centered ? "w-full" : "h-full w-full"}>
            <Suspense fallback={<div className="bg-muted/25 h-full w-full animate-pulse rounded-sm" />}>
              <BlockRenderer blockType={entry.blockType} props={resolvedProps} />
            </Suspense>
          </div>
        </div>
      ) : (
        <div className="bg-muted/15 h-full w-full" />
      )}
    </div>
  )
})
