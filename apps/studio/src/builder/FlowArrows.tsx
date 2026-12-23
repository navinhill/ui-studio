import { useLayoutEffect, useState } from "react"
import { Unlink } from "lucide-react"

import { SCREEN_TRANSITIONS, type ActionBinding, type ScreenTransition, type StudioDocument } from "@navin_hill/ui-studio-builder"

export interface FlowArrowItem {
  id: string
  nodeId: string
  slot: string
  targetKey: string
  transition: ScreenTransition
  d: string
  mx: number
  my: number
  isOverlay: boolean
}

const TRANSITION_LABELS: Record<ScreenTransition, string> = {
  slide: "Slide",
  fade: "Fade",
  expand: "Expand",
  none: "Instant",
}

/**
 * Measures real [data-flow-source] anchors and [data-flow-target] frames inside the
 * spatial canvas and draws interactive cubic Bezier flow curves (inspired by m3e-canvas).
 */
export function FlowArrows({
  stageRef,
  doc,
  zoom,
  visible,
  selectedLinkId,
  onSelectLink,
  onChangeTransition,
  onRemoveLink,
}: {
  stageRef: React.RefObject<HTMLDivElement | null>
  doc: StudioDocument
  zoom: number
  visible: boolean
  selectedLinkId: string | null
  onSelectLink: (id: string | null) => void
  onChangeTransition: (nodeId: string, slot: string, transition: ScreenTransition) => void
  onRemoveLink: (nodeId: string, slot: string) => void
}) {
  const [arrows, setArrows] = useState<FlowArrowItem[]>([])

  useLayoutEffect(() => {
    if (!visible) {
      setArrows([])
      return
    }
    const stage = stageRef.current
    if (!stage) return

    const measure = () => {
      const stageRect = stage.getBoundingClientRect()
      const invZ = 1 / Math.max(0.1, zoom)
      const toCanvas = (rect: DOMRect) => ({
        l: (rect.left - stageRect.left) * invZ,
        t: (rect.top - stageRect.top) * invZ,
        r: (rect.right - stageRect.left) * invZ,
        b: (rect.bottom - stageRect.top) * invZ,
      })

      const targetRects = new Map<string, { l: number; t: number; r: number; b: number }>()
      for (const el of stage.querySelectorAll<HTMLElement>("[data-flow-target]")) {
        const key = el.dataset.flowTarget
        if (key) targetRects.set(key, toCanvas(el.getBoundingClientRect()))
      }

      const next: FlowArrowItem[] = []
      const linkActions = new Map<string, { nodeId: string; slot: string; action: ActionBinding }>()
      for (const node of Object.values(doc.nodes)) {
        if ((node.kind !== "widget" && node.kind !== "marketing") || !node.actions) continue
        for (const [slot, action] of Object.entries(node.actions)) {
          if (action.kind === "navigate" || action.kind === "open-overlay") {
            linkActions.set(`${node.id}|${slot}`, { nodeId: node.id, slot, action })
          }
        }
      }

      for (const el of stage.querySelectorAll<HTMLElement>("[data-flow-source]")) {
        const key = el.dataset.flowSource
        if (!key) continue
        const entry = linkActions.get(key)
        if (!entry) continue
        const isOverlay = entry.action.kind === "open-overlay"
        const targetKey =
          entry.action.kind === "open-overlay"
            ? `overlay:${entry.action.overlayId}`
            : entry.action.kind === "navigate"
              ? `screen:${entry.action.screenId}`
              : ""
        const tr = targetRects.get(targetKey)
        if (!tr) continue
        const sr = toCanvas(el.getBoundingClientRect())

        // Avoid drawing arrow onto the same frame that contains the source
        const srcFrame = el.closest<HTMLElement>("[data-flow-target]")?.dataset.flowTarget
        if (srcFrame === targetKey) continue

        const rightward = (tr.l + tr.r) / 2 >= (sr.l + sr.r) / 2
        const sx = rightward ? sr.r + 2 : sr.l - 2
        const sy = (sr.t + sr.b) / 2
        const tx = rightward ? tr.l - 10 : tr.r + 10
        const ty = Math.max(tr.t + 36, Math.min(tr.b - 36, sy))
        const dx = Math.max(64, Math.abs(tx - sx) * 0.45)
        const c1x = sx + (rightward ? dx : -dx)
        const c2x = tx + (rightward ? -dx : dx)
        const d = `M ${sx} ${sy} C ${c1x} ${sy}, ${c2x} ${ty}, ${tx} ${ty}`
        const mx = 0.125 * sx + 0.375 * c1x + 0.375 * c2x + 0.125 * tx
        const my = 0.125 * sy + 0.375 * sy + 0.375 * ty + 0.125 * ty

        const transition: ScreenTransition =
          (entry.action.kind === "navigate" || entry.action.kind === "open-overlay") && entry.action.transition
            ? entry.action.transition
            : "slide"

        next.push({
          id: key,
          nodeId: entry.nodeId,
          slot: entry.slot,
          targetKey,
          transition,
          d,
          mx,
          my,
          isOverlay,
        })
      }

      setArrows(next)
    }

    const frame = requestAnimationFrame(measure)
    const ro = new ResizeObserver(() => measure())
    ro.observe(stage)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [stageRef, doc, zoom, visible])

  if (!visible || arrows.length === 0) return null

  const selectedArrow = arrows.find((a) => a.id === selectedLinkId) ?? null

  return (
    <>
      <svg
        aria-hidden="true"
        width={1}
        height={1}
        className="pointer-events-none absolute top-0 left-0 z-30 overflow-visible"
      >
        <defs>
          <marker
            id="studio-flow-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--primary)" />
          </marker>
          <marker
            id="studio-flow-arrow-overlay"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--chart-2, var(--primary))" />
          </marker>
        </defs>

        {arrows.map((arrow) => {
          const isSelected = arrow.id === selectedLinkId
          const stroke = arrow.isOverlay ? "var(--chart-2, var(--primary))" : "var(--primary)"
          return (
            <g key={arrow.id}>
              <path
                d={arrow.d}
                fill="none"
                stroke="transparent"
                strokeWidth={Math.max(14, 18 / Math.max(0.4, zoom))}
                className="pointer-events-auto cursor-pointer"
                onPointerDown={(e) => {
                  e.stopPropagation()
                  onSelectLink(isSelected ? null : arrow.id)
                }}
              />
              <path
                d={arrow.d}
                fill="none"
                stroke={stroke}
                strokeWidth={isSelected ? 2.75 : 2}
                strokeDasharray={isSelected ? undefined : "6 5"}
                strokeLinecap="round"
                opacity={isSelected ? 1 : 0.72}
                markerEnd={arrow.isOverlay ? "url(#studio-flow-arrow-overlay)" : "url(#studio-flow-arrow)"}
              />
            </g>
          )
        })}
      </svg>

      {selectedArrow ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            left: selectedArrow.mx,
            top: selectedArrow.my,
            transform: "translate(-50%, -50%)",
          }}
          className="bg-[var(--ui-panel)] text-foreground border-[var(--ui-divider)] absolute z-40 flex items-center gap-1 rounded-[var(--ui-radius-control)] border p-1 shadow-[var(--shadow-md)]"
        >
          {SCREEN_TRANSITIONS.map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => onChangeTransition(selectedArrow.nodeId, selectedArrow.slot, tr)}
              className={
                "rounded-[calc(var(--ui-radius-control)-2px)] px-2 py-0.5 text-[11px] font-medium transition-colors " +
                (selectedArrow.transition === tr
                  ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                  : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
              }
            >
              {TRANSITION_LABELS[tr]}
            </button>
          ))}
          <span className="bg-[var(--ui-divider)] mx-0.5 h-3.5 w-px" />
          <button
            type="button"
            title="Remove trigger link"
            onClick={() => {
              onRemoveLink(selectedArrow.nodeId, selectedArrow.slot)
              onSelectLink(null)
            }}
            className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive inline-flex size-6 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)]"
          >
            <Unlink className="size-3.5" />
          </button>
        </div>
      ) : null}
    </>
  )
}
