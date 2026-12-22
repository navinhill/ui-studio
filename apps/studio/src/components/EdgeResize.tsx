import { useRef, type KeyboardEvent, type PointerEvent } from "react"

interface EdgeResizeProps {
  axis: "vertical" | "horizontal"
  /** Which edge of the container the handle sits on. "left" inverts horizontal drag delta. */
  edge?: "right" | "left" | "bottom"
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

/**
 * Invisible drag strip sitting on the existing seam of a shell or builder panel.
 */
export function EdgeResize({ axis, edge, label, value, min, max, onChange }: EdgeResizeProps) {
  const drag = useRef<{ start: number; value: number } | null>(null)
  const resolvedEdge = edge ?? (axis === "vertical" ? "right" : "bottom")
  const invert = resolvedEdge === "left"
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next)))
  const coordinate = (event: PointerEvent<HTMLDivElement>) => (axis === "vertical" ? event.clientX : event.clientY)
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { start: coordinate(event), value }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const delta = coordinate(event) - drag.current.start
    onChange(clamp(drag.current.value + (invert ? -delta : delta)))
  }
  const stop = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const back = axis === "vertical" ? "ArrowLeft" : "ArrowUp"
    const forward = axis === "vertical" ? "ArrowRight" : "ArrowDown"
    let next = value
    if (event.key === back) next = value + (invert ? 4 : -4)
    else if (event.key === forward) next = value + (invert ? -4 : 4)
    else if (event.key === "Home") next = min
    else if (event.key === "End") next = max
    else return
    event.preventDefault()
    onChange(clamp(next))
  }
  return (
    <div
      role="separator"
      aria-orientation={axis === "vertical" ? "vertical" : "horizontal"}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-resize-handle={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
      className={
        "studio-edge-resize studio-edge-resize--" +
        axis +
        (resolvedEdge === "left" ? " studio-edge-resize--left" : "")
      }
    />
  )
}
