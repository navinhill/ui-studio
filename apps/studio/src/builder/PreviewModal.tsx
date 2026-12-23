import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, Laptop, RotateCcw, Smartphone, Tablet, X } from "lucide-react"

import type { ActionBinding, OverlayId, ScreenDevice, ScreenId, ScreenTransition, StudioDocument } from "@navin_hill/ui-studio-builder"
import { Button } from "@/registry/bases/base/ui/button"

import { DEVICE_FRAME_DIMENSIONS, OverlaySurface, ScreenSurface } from "./ScreenRenderer"

interface HistoryEntry {
  screenId: ScreenId
  transition: ScreenTransition
}

function transitionVariants(tr: ScreenTransition, reverse: boolean) {
  if (tr === "none") {
    return { initial: { opacity: 1, x: 0, scale: 1 }, animate: { opacity: 1, x: 0, scale: 1 }, exit: { opacity: 1, x: 0, scale: 1 } }
  }
  if (tr === "fade") {
    return {
      initial: { opacity: 0, x: 0, scale: 1 },
      animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.22 } },
      exit: { opacity: 0, x: 0, scale: 1, transition: { duration: 0.18 } },
    }
  }
  if (tr === "expand") {
    return reverse
      ? {
          initial: { opacity: 0, scale: 0.94, x: 0 },
          animate: { opacity: 1, scale: 1, x: 0, transition: { type: "spring" as const, stiffness: 360, damping: 28 } },
          exit: { opacity: 0, scale: 1.04, x: 0, transition: { duration: 0.18 } },
        }
      : {
          initial: { opacity: 0, scale: 0.92, x: 0 },
          animate: { opacity: 1, scale: 1, x: 0, transition: { type: "spring" as const, stiffness: 360, damping: 28 } },
          exit: { opacity: 0, scale: 1.04, x: 0, transition: { duration: 0.18 } },
        }
  }
  // slide
  return reverse
    ? {
        initial: { x: "-26%", opacity: 0.6, scale: 1 },
        animate: { x: 0, opacity: 1, scale: 1, transition: { type: "spring" as const, stiffness: 360, damping: 32 } },
        exit: { x: "100%", opacity: 1, scale: 1, transition: { duration: 0.24 } },
      }
    : {
        initial: { x: "100%", opacity: 1, scale: 1 },
        animate: { x: 0, opacity: 1, scale: 1, transition: { type: "spring" as const, stiffness: 360, damping: 32 } },
        exit: { x: "-26%", opacity: 0.6, scale: 1, transition: { duration: 0.24 } },
      }
}

export function PreviewModal({
  open,
  doc,
  initialScreenId,
  onClose,
}: {
  open: boolean
  doc: StudioDocument
  initialScreenId: ScreenId
  onClose: () => void
}) {
  const [stack, setStack] = useState<HistoryEntry[]>([{ screenId: initialScreenId, transition: "none" }])
  const [reverse, setReverse] = useState(false)
  const [activeOverlayId, setActiveOverlayId] = useState<OverlayId | null>(null)
  const [toggleState, setToggleState] = useState<Record<string, boolean>>({})
  const [deviceOverride, setDeviceOverride] = useState<ScreenDevice | null>(null)

  useEffect(() => {
    if (!open) return
    setStack([{ screenId: initialScreenId, transition: "none" }])
    setReverse(false)
    setActiveOverlayId(null)
    setToggleState({})
    setDeviceOverride(null)
  }, [open, initialScreenId])

  const overlayRef = useRef<OverlayId | null>(activeOverlayId)
  overlayRef.current = activeOverlayId

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        if (overlayRef.current) {
          overlayRef.current = null
          setActiveOverlayId(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const currentEntry = stack[stack.length - 1] ?? { screenId: doc.screens[0]!.id, transition: "none" as ScreenTransition }
  const currentScreen = doc.screens.find((s) => s.id === currentEntry.screenId) ?? doc.screens[0]!
  const activeOverlay = activeOverlayId ? doc.overlays.find((o) => o.id === activeOverlayId) ?? null : null
  const device = deviceOverride ?? currentScreen.device ?? "tablet"
  const dims = DEVICE_FRAME_DIMENSIONS[device]
  const variants = transitionVariants(currentEntry.transition, reverse)

  const goBack = (overrideTransition?: ScreenTransition) => {
    if (activeOverlayId) {
      setActiveOverlayId(null)
      return
    }
    if (stack.length <= 1) return
    setReverse(true)
    setStack((prev) => {
      const next = prev.slice(0, -1)
      if (overrideTransition && next.length > 0) {
        next[next.length - 1] = { ...next[next.length - 1]!, transition: overrideTransition }
      }
      return next
    })
  }

  const handleTrigger = (action: ActionBinding, nodeId: string) => {
    if (action.kind === "navigate") {
      if (action.screenId === currentScreen.id) return
      setActiveOverlayId(null)
      setReverse(false)
      setStack((prev) => [...prev, { screenId: action.screenId, transition: action.transition ?? "slide" }])
    } else if (action.kind === "back") {
      goBack(action.transition)
    } else if (action.kind === "open-overlay") {
      setActiveOverlayId(action.overlayId)
    } else if (action.kind === "close-overlay") {
      setActiveOverlayId(null)
    } else if (action.kind === "toggle-state") {
      const key = action.key || nodeId
      setToggleState((prev) => ({ ...prev, [key]: !prev[key] }))
    } else if (action.kind === "external-link" && action.href) {
      window.open(action.href, "_blank", "noopener,noreferrer")
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Preview"
      className="bg-background/90 fixed inset-0 z-[120] flex flex-col backdrop-blur-md"
    >
      {/* Preview Top Bar */}
      <header className="border-border bg-card/85 flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="outline"
            disabled={stack.length <= 1 && !activeOverlayId}
            onClick={() => goBack()}
            aria-label="Back"
            title="Back"
            className="size-8"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex items-center gap-1.5 text-xs">
            {doc.screens.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveOverlayId(null)
                  setReverse(false)
                  setStack([{ screenId: s.id, transition: "fade" }])
                }}
                className={
                  "rounded-full px-2.5 py-1 font-medium transition-colors " +
                  (s.id === currentScreen.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground")
                }
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="bg-muted flex items-center gap-0.5 rounded-full p-0.5">
            {(
              [
                { id: "phone", icon: Smartphone, label: "Phone" },
                { id: "tablet", icon: Tablet, label: "Tablet" },
                { id: "desktop", icon: Laptop, label: "Desktop" },
              ] as const
            ).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                title={label}
                onClick={() => setDeviceOverride(id)}
                className={
                  "inline-flex size-7 items-center justify-center rounded-full transition-colors " +
                  (device === id ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")
                }
              >
                <Icon className="size-3.5" />
              </button>
            ))}
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Reset preview"
            title="Reset preview"
            onClick={() => {
              setStack([{ screenId: doc.screens[0]!.id, transition: "none" }])
              setActiveOverlayId(null)
              setToggleState({})
            }}
            className="size-8"
          >
            <RotateCcw className="size-4" />
          </Button>
          <Button type="button" size="icon" variant="outline" className="size-8" onClick={onClose} title="Exit Preview (Esc)">
            <X className="size-4" />
          </Button>
        </div>
      </header>

      {/* Interactive Device Stage */}
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-6">
        <div
          style={{
            width: Math.min(dims.width, typeof window !== "undefined" ? window.innerWidth - 64 : dims.width),
            height: Math.min(dims.minHeight, typeof window !== "undefined" ? window.innerHeight - 120 : dims.minHeight),
          }}
          className="border-foreground/20 bg-background relative overflow-hidden rounded-[22px] border-[3px] shadow-[var(--shadow-xl,0_24px_60px_rgba(0,0,0,0.22))] transition-all duration-200"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={currentScreen.id}
              initial={variants.initial}
              animate={variants.animate}
              exit={variants.exit}
              className="absolute inset-0 flex"
            >
              <ScreenSurface
                screen={currentScreen}
                ctx={{
                  doc,
                  breakpoint: dims.breakpoint,
                  isPreview: true,
                  toggleState,
                  onTrigger: handleTrigger,
                }}
              />
            </motion.div>
          </AnimatePresence>

          {/* Animated Overlay Layer (Dialog / Sheet / Drawer) */}
          <AnimatePresence>
            {activeOverlay ? (
              <motion.div
                key={activeOverlay.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveOverlayId(null)}
                className={
                  "absolute inset-0 z-40 flex bg-black/40 backdrop-blur-[2px] " +
                  (activeOverlay.kind === "sheet"
                    ? activeOverlay.side === "left"
                      ? "items-stretch justify-start"
                      : "items-stretch justify-end"
                    : activeOverlay.kind === "drawer"
                      ? "items-end justify-center"
                      : "items-center justify-center p-6")
                }
              >
                <motion.div
                  onClick={(e) => e.stopPropagation()}
                  initial={
                    activeOverlay.kind === "sheet"
                      ? { x: activeOverlay.side === "left" ? "-100%" : "100%" }
                      : activeOverlay.kind === "drawer"
                        ? { y: "100%" }
                        : { scale: 0.92, opacity: 0 }
                  }
                  animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  exit={
                    activeOverlay.kind === "sheet"
                      ? { x: activeOverlay.side === "left" ? "-100%" : "100%" }
                      : activeOverlay.kind === "drawer"
                        ? { y: "100%" }
                        : { scale: 0.94, opacity: 0 }
                  }
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={
                    activeOverlay.kind === "sheet"
                      ? "h-full w-80 max-w-[85%]"
                      : activeOverlay.kind === "drawer"
                        ? "w-full max-w-lg"
                        : "w-full max-w-sm"
                  }
                >
                  <OverlaySurface
                    overlay={activeOverlay}
                    ctx={{
                      doc,
                      breakpoint: dims.breakpoint,
                      isPreview: true,
                      toggleState,
                      onTrigger: handleTrigger,
                    }}
                  />
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
