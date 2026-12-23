import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, Smartphone } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

const SLIDES = [
  { id: "s1", title: "Parametric Theme Workbench", tag: "OKLCH Engine", caption: "100 presets, 8 style profiles, and WCAG contrast verification.", grad: "from-[var(--chart-1)]/35 via-card to-[var(--chart-2)]/30" },
  { id: "s2", title: "Visual App & Bento Builders", tag: "No-Lock-In", caption: "Drag-and-drop shell composition with 5 clean code exporters.", grad: "from-[var(--chart-2)]/35 via-card to-[var(--chart-3)]/30" },
  { id: "s3", title: "Multi-Engine Chart Suite", tag: "3 Libraries", caption: "shadcn, EvilCharts, and TanStack Charts under one token roof.", grad: "from-[var(--chart-3)]/35 via-card to-[var(--chart-4)]/30" },
  { id: "s4", title: "tablecn Data Grids", tag: "TanStack v9", caption: "Faceted filters, multi-sort, and keyboard spreadsheet editing.", grad: "from-[var(--chart-4)]/35 via-card to-[var(--chart-5)]/30" },
  { id: "s5", title: "Dedicated AI Component Kit", tag: "45 Primitives", caption: "Streaming chat, reasoning traces, sandboxes, and voice controls.", grad: "from-[var(--chart-5)]/35 via-card to-[var(--chart-1)]/30" },
]

// 1. Gallery Carousel 3D (Prism / Cylinder)
export function GalleryCarousel3DDemo() {
  const [index, setIndex] = useState(0)
  const stepAngle = 360 / SLIDES.length

  return (
    <div className="flex w-full flex-col items-center gap-5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
      <div className="flex w-full items-center justify-between">
        <Badge variant="outline">Gallery Carousel 3D</Badge>
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" className="size-8 p-0" onClick={() => setIndex((i) => i - 1)} aria-label="Previous 3D slide">
            <ArrowLeft className="size-3.5" />
          </Button>
          <Button size="sm" variant="outline" className="size-8 p-0" onClick={() => setIndex((i) => i + 1)} aria-label="Next 3D slide">
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="relative flex h-60 w-full items-center justify-center overflow-hidden" style={{ perspective: 1000 }}>
        <motion.div
          animate={{ rotateY: -index * stepAngle }}
          transition={{ type: "spring", stiffness: 160, damping: 22 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-44 w-64"
        >
          {SLIDES.map((s, i) => (
            <div
              key={s.id}
              style={{
                transform: `rotateY(${i * stepAngle}deg) translateZ(220px)`,
                backfaceVisibility: "hidden",
              }}
              className={`absolute inset-0 flex flex-col justify-between rounded-[var(--ui-radius-panel)] border border-border bg-gradient-to-br p-4 shadow-[var(--shadow-md)] ${s.grad}`}
            >
              <Badge variant="secondary" className="w-fit text-[10px]">{s.tag}</Badge>
              <div>
                <h4 className="font-heading text-sm font-semibold">{s.title}</h4>
                <p className="text-muted-foreground mt-1 text-[11px]">{s.caption}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

// 2. Gallery Carousel Vertical
export function GalleryCarouselVerticalDemo() {
  const [active, setActive] = useState(0)
  const slide = SLIDES[active]!

  return (
    <div className="grid gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 md:grid-cols-[180px_1fr]">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Badge variant="outline">Vertical Rail</Badge>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" className="size-6 p-0" onClick={() => setActive((a) => (a + SLIDES.length - 1) % SLIDES.length)}>
              <ArrowUp className="size-3" />
            </Button>
            <Button size="sm" variant="ghost" className="size-6 p-0" onClick={() => setActive((a) => (a + 1) % SLIDES.length)}>
              <ArrowDown className="size-3" />
            </Button>
          </div>
        </div>
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActive(i)}
            className={
              "rounded-[var(--ui-radius-control)] border px-3 py-2 text-left text-xs transition-all " +
              (active === i ? "border-primary bg-[var(--ui-control-active-bg)] font-semibold text-primary" : "border-border bg-background hover:bg-[var(--ui-control-hover-bg)]")
            }
          >
            <div className="truncate">{s.title}</div>
          </button>
        ))}
      </div>

      <motion.div
        key={slide.id}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex min-h-[240px] flex-col justify-between rounded-[var(--ui-radius-panel)] border border-border bg-gradient-to-br p-6 ${slide.grad}`}
      >
        <Badge variant="secondary" className="w-fit">{slide.tag}</Badge>
        <div className="space-y-1.5">
          <h3 className="font-heading text-xl font-semibold">{slide.title}</h3>
          <p className="text-muted-foreground text-sm">{slide.caption}</p>
        </div>
      </motion.div>
    </div>
  )
}

// 3. Gallery App Screens
export function GalleryAppScreensDemo() {
  const [selected, setSelected] = useState(1)
  return (
    <div className="flex w-full flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <Badge variant="outline">Gallery App Screens</Badge>
        <span className="text-muted-foreground text-xs">{SLIDES[selected]!.title}</span>
      </div>
      <div className="flex items-center justify-center gap-4 overflow-x-auto py-2">
        {SLIDES.slice(0, 4).map((s, i) => {
          const isFocus = i === selected
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => setSelected(i)}
              animate={{ scale: isFocus ? 1 : 0.9, opacity: isFocus ? 1 : 0.65 }}
              className={`flex h-64 w-40 shrink-0 flex-col justify-between rounded-[22px] border-2 p-3 text-left shadow-[var(--shadow-md)] bg-gradient-to-b ${s.grad} ${isFocus ? "border-primary" : "border-border"}`}
            >
              <div className="mx-auto h-1.5 w-10 rounded-full bg-foreground/20" />
              <div className="space-y-1.5">
                <Smartphone className="size-4 text-primary" />
                <div className="text-xs font-semibold leading-tight">{s.title}</div>
                <p className="text-muted-foreground text-[10px] leading-snug">{s.caption}</p>
              </div>
              <div className="h-1 w-12 self-center rounded-full bg-foreground/25" />
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

// 4. Gallery Carousel (Standard Horizontal + Autoplay)
export function GalleryCarouselDemo() {
  const [idx, setIdx] = useState(0)
  const [auto, setAuto] = useState(false)

  useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 2600)
    return () => window.clearInterval(id)
  }, [auto])

  const slide = SLIDES[idx]!

  return (
    <div className="flex w-full flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <Badge variant="outline">Gallery Carousel</Badge>
        <div className="flex items-center gap-1.5">
          <Button
            size="icon-xs"
            variant="outline"
            aria-label={auto ? "Pause" : "Play"}
            title={auto ? "Pause" : "Play"}
            aria-pressed={auto}
            onClick={() => setAuto((a) => !a)}
          >
            {auto ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
          <Button size="sm" variant="outline" className="size-7 p-0" onClick={() => setIdx((i) => (i + SLIDES.length - 1) % SLIDES.length)}>
            <ArrowLeft className="size-3.5" />
          </Button>
          <Button size="sm" variant="outline" className="size-7 p-0" onClick={() => setIdx((i) => (i + 1) % SLIDES.length)}>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>

      <motion.div
        key={slide.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`flex h-52 flex-col justify-between rounded-[var(--ui-radius-panel)] border border-border bg-gradient-to-r p-6 ${slide.grad}`}
      >
        <Badge variant="secondary" className="w-fit">{slide.tag}</Badge>
        <div>
          <h3 className="font-heading text-xl font-semibold">{slide.title}</h3>
          <p className="text-muted-foreground mt-1 text-xs">{slide.caption}</p>
        </div>
      </motion.div>

      <div className="flex justify-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => setIdx(i)}
            className={"h-2 rounded-full transition-all " + (i === idx ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30")}
          />
        ))}
      </div>
    </div>
  )
}

// 5. Gallery Coverflow
export function GalleryCoverflowDemo() {
  const [center, setCenter] = useState(2)
  return (
    <div className="flex w-full flex-col items-center gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
      <div className="flex w-full items-center justify-between">
        <Badge variant="outline">Gallery Coverflow</Badge>
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" className="size-8 p-0" onClick={() => setCenter((c) => Math.max(0, c - 1))}>
            <ArrowLeft className="size-3.5" />
          </Button>
          <Button size="sm" variant="outline" className="size-8 p-0" onClick={() => setCenter((c) => Math.min(SLIDES.length - 1, c + 1))}>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden" style={{ perspective: 900 }}>
        {SLIDES.map((s, i) => {
          const offset = i - center
          const abs = Math.abs(offset)
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => setCenter(i)}
              animate={{
                x: offset * 120,
                scale: abs === 0 ? 1 : Math.max(0.72, 1 - abs * 0.14),
                rotateY: offset * -28,
                opacity: abs > 2 ? 0 : 1 - abs * 0.22,
                zIndex: 20 - abs,
              }}
              transition={{ type: "spring", stiffness: 240, damping: 24 }}
              className={`absolute flex h-44 w-56 flex-col justify-between rounded-[var(--ui-radius-panel)] border border-border bg-gradient-to-br p-4 text-left shadow-[var(--shadow-md)] ${s.grad}`}
            >
              <Badge variant="secondary" className="w-fit text-[10px]">{s.tag}</Badge>
              <div>
                <div className="font-heading text-sm font-semibold">{s.title}</div>
                <p className="text-muted-foreground mt-0.5 line-clamp-2 text-[11px]">{s.caption}</p>
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
