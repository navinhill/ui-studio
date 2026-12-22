import { useEffect, useRef, useState } from "react"
import { motion } from "motion/react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

function Stage({
  title,
  badge,
  controls,
  children,
}: {
  title: string
  badge: string
  controls?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-background text-foreground">
      {children}
      <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
        <Badge variant="outline" className="bg-background/75 backdrop-blur-sm">
          {badge}
        </Badge>
        <h3 className="font-heading text-2xl font-semibold tracking-tight">{title}</h3>
      </div>
      {controls ? <div className="absolute right-3 bottom-3 z-20 flex items-center gap-1.5">{controls}</div> : null}
    </div>
  )
}

// 1. Background Canvas (layered interactive composer)
export function BackgroundCanvasDemo() {
  const [layer, setLayer] = useState<"mesh" | "aurora" | "grid">("mesh")
  return (
    <Stage
      title="Background Canvas"
      badge="Composable Surface"
      controls={
        <>
          {(["mesh", "aurora", "grid"] as const).map((m) => (
            <Button key={m} size="sm" variant={layer === m ? "default" : "outline"} className="h-7 text-xs capitalize" onClick={() => setLayer(m)}>
              {m}
            </Button>
          ))}
        </>
      }
    >
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background:
            layer === "mesh"
              ? "radial-gradient(circle at 20% 25%, color-mix(in oklab, var(--chart-1) 35%, transparent), transparent 50%), radial-gradient(circle at 80% 75%, color-mix(in oklab, var(--chart-2) 32%, transparent), transparent 55%)"
              : layer === "aurora"
                ? "linear-gradient(125deg, color-mix(in oklab, var(--chart-1) 28%, transparent), color-mix(in oklab, var(--chart-3) 26%, transparent), color-mix(in oklab, var(--chart-2) 24%, transparent))"
                : "linear-gradient(to right, color-mix(in oklab, var(--border) 60%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--border) 60%, transparent) 1px, transparent 1px)",
          backgroundSize: layer === "grid" ? "28px 28px" : "100% 100%",
        }}
      />
    </Stage>
  )
}

// 2. Aurora
export function AuroraBackgroundDemo() {
  return (
    <Stage title="Aurora Borealis" badge="Animated Ribbons">
      <motion.div
        aria-hidden="true"
        animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -inset-10 opacity-70 blur-3xl"
        style={{
          backgroundImage:
            "linear-gradient(110deg, color-mix(in oklab, var(--chart-1) 45%, transparent) 10%, color-mix(in oklab, var(--chart-2) 40%, transparent) 38%, color-mix(in oklab, var(--chart-3) 42%, transparent) 66%, color-mix(in oklab, var(--chart-4) 36%, transparent) 92%)",
          backgroundSize: "240% 240%",
        }}
      />
    </Stage>
  )
}

// 3. Beams
export function BeamsBackgroundDemo() {
  return (
    <Stage title="Volumetric Beams" badge="Directional Light">
      <svg viewBox="0 0 800 340" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="studio-beam-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--primary)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.path
            key={i}
            d={`M ${-80 + i * 130},-20 Q ${180 + i * 90},160 ${260 + i * 130},360`}
            fill="none"
            stroke="url(#studio-beam-grad)"
            strokeWidth={2 + (i % 3)}
            initial={{ pathLength: 0.25, pathOffset: 0 }}
            animate={{ pathOffset: [0, 1] }}
            transition={{ duration: 5 + i * 0.9, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </svg>
    </Stage>
  )
}

// 4. Dot Pattern
export function DotPatternBackgroundDemo() {
  return (
    <Stage title="Dot Pattern" badge="SVG Radial Mask">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(color-mix(in oklab, var(--foreground) 32%, transparent) 1.25px, transparent 1.25px)",
          backgroundSize: "18px 18px",
          maskImage: "radial-gradient(ellipse at center, black 45%, transparent 88%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 88%)",
        }}
      />
    </Stage>
  )
}

// 5. Fog
export function FogBackgroundDemo() {
  return (
    <Stage title="Atmospheric Fog" badge="Drifting Layers">
      <motion.div
        animate={{ x: ["-6%", "6%", "-6%"] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -inset-12 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 30% 60%, color-mix(in oklab, var(--primary) 28%, transparent), transparent 70%), radial-gradient(ellipse 60% 40% at 72% 40%, color-mix(in oklab, var(--chart-3) 26%, transparent), transparent 70%)",
        }}
      />
    </Stage>
  )
}

// 6. Gradient
export function GradientBackgroundDemo() {
  return (
    <Stage title="Fluid Token Gradient" badge="CSS Gradient">
      <motion.div
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        className="absolute -inset-24 opacity-45 blur-2xl"
        style={{
          background:
            "conic-gradient(from 0deg, var(--chart-1), var(--chart-2), var(--chart-3), var(--chart-4), var(--chart-1))",
        }}
      />
    </Stage>
  )
}

// 7. Grid Pattern
export function GridPatternBackgroundDemo() {
  const [hot, setHot] = useState<number[]>([5, 14, 23, 31, 42])
  return (
    <Stage
      title="Interactive Grid Pattern"
      badge="Architectural Grid"
      controls={
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs"
          onClick={() => setHot(Array.from({ length: 6 }, () => Math.floor(Math.random() * 60)))}
        >
          Shuffle Cells
        </Button>
      }
    >
      <div className="absolute inset-0 grid grid-cols-12 grid-rows-5">
        {Array.from({ length: 60 }, (_, i) => (
          <div
            key={i}
            onMouseEnter={() => setHot((prev) => [...prev.slice(-6), i])}
            className="border-r border-b border-border/50 transition-colors duration-300"
            style={{
              backgroundColor: hot.includes(i) ? "color-mix(in oklab, var(--primary) 20%, transparent)" : "transparent",
            }}
          />
        ))}
      </div>
    </Stage>
  )
}

// 8. Matrix Rain
export function MatrixBackgroundDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    canvas.width = 720
    canvas.height = 320
    const cols = Math.floor(canvas.width / 16)
    const drops = Array.from({ length: cols }, (_, i) => (i * 5) % 20)
    const glyphs = "01NHSTUDIO<>/{}[]#*"
    const tick = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#10b981"
      ctx.font = "13px monospace"
      for (let i = 0; i < drops.length; i++) {
        const ch = glyphs[(drops[i]! + i) % glyphs.length]!
        ctx.fillText(ch, i * 16, drops[i]! * 16)
        if (drops[i]! * 16 > canvas.height && Math.random() > 0.96) drops[i] = 0
        drops[i]! += 1
      }
    }
    const id = window.setInterval(tick, 70)
    return () => window.clearInterval(id)
  }, [])

  return (
    <Stage title="Matrix Rain" badge="HTML5 Canvas">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-55" />
    </Stage>
  )
}

// 9. Mesh Gradient
export function MeshGradientBackgroundDemo() {
  return (
    <Stage title="Mesh Gradient" badge="Multi-Orb Blend">
      <motion.div
        animate={{ scale: [1, 1.12, 1], x: [0, 28, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-12 left-8 size-64 rounded-full opacity-40 blur-3xl"
        style={{ background: "var(--chart-1)" }}
      />
      <motion.div
        animate={{ scale: [1.1, 0.96, 1.1], y: [0, -24, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-10 -bottom-12 size-72 rounded-full opacity-35 blur-3xl"
        style={{ background: "var(--chart-2)" }}
      />
      <motion.div
        animate={{ x: [-20, 20, -20] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-12 right-1/3 size-56 rounded-full opacity-35 blur-3xl"
        style={{ background: "var(--chart-3)" }}
      />
    </Stage>
  )
}

// 10. Particles Constellation
export function ParticlesBackgroundDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const W = (canvas.width = 720)
    const H = (canvas.height = 320)
    const pts = Array.from({ length: 44 }, (_, i) => ({
      x: ((i * 83) % W),
      y: ((i * 59) % H),
      vx: ((i % 5) - 2) * 0.35 || 0.25,
      vy: (((i + 2) % 5) - 2) * 0.3 || -0.22,
    }))
    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const stroke = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "#888"
      ctx.fillStyle = stroke
      ctx.strokeStyle = stroke
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]!
        p.x = (p.x + p.vx + W) % W
        p.y = (p.y + p.vy + H) % H
        ctx.globalAlpha = 0.55
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2)
        ctx.fill()
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j]!
          const d = Math.hypot(p.x - q.x, p.y - q.y)
          if (d < 92) {
            ctx.globalAlpha = (1 - d / 92) * 0.22
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <Stage title="Particle Constellation" badge="Canvas Network">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </Stage>
  )
}

// 11. Starfield
export function StarfieldBackgroundDemo() {
  const [warp, setWarp] = useState(1.2)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const W = (canvas.width = 720)
    const H = (canvas.height = 320)
    const stars = Array.from({ length: 120 }, (_, i) => ({
      x: ((i * 97) % W) - W / 2,
      y: ((i * 53) % H) - H / 2,
      z: (i * 7) % W + 1,
    }))
    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const col = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "#fff"
      ctx.fillStyle = col
      for (const s of stars) {
        s.z -= warp * 3.2
        if (s.z <= 1) s.z = W
        const sx = (s.x / s.z) * 260 + W / 2
        const sy = (s.y / s.z) * 260 + H / 2
        const r = Math.max(0.6, (1 - s.z / W) * 2.6)
        ctx.globalAlpha = Math.max(0.15, 1 - s.z / W)
        ctx.beginPath()
        ctx.arc(sx, sy, r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [warp])

  return (
    <Stage
      title="3D Warp Starfield"
      badge="Depth Projection"
      controls={
        <>
          <Button size="sm" variant={warp === 0.6 ? "default" : "outline"} className="h-7 text-xs" onClick={() => setWarp(0.6)}>Cruise</Button>
          <Button size="sm" variant={warp === 1.2 ? "default" : "outline"} className="h-7 text-xs" onClick={() => setWarp(1.2)}>Normal</Button>
          <Button size="sm" variant={warp === 2.8 ? "default" : "outline"} className="h-7 text-xs" onClick={() => setWarp(2.8)}>Warp</Button>
        </>
      }
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </Stage>
  )
}
