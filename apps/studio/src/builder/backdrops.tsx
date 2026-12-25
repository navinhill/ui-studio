import type { CSSProperties } from "react"
import type { BackdropConfig } from "@navin_hill/ui-studio-builder"

export interface BackdropPreset {
  id: string
  title: string
  description: string
  config: BackdropConfig
}

export const BACKDROP_PRESETS: BackdropPreset[] = [
  {
    id: "backdrop-radial-glow",
    title: "Radial Glow",
    description: "Soft primary accent bloom bound to theme tokens.",
    config: { kind: "gradient", variant: "radial-glow", opacity: 80 },
  },
  {
    id: "backdrop-mesh-soft",
    title: "Aurora Mesh",
    description: "Multi-point editorial gradient across primary and accent tones.",
    config: { kind: "gradient", variant: "aurora-mesh", opacity: 75 },
  },
  {
    id: "backdrop-dots",
    title: "Dot Matrix",
    description: "Crisp 16px architectural dot grid over the active surface.",
    config: { kind: "pattern", variant: "dots", opacity: 60 },
  },
  {
    id: "backdrop-grid",
    title: "Graph Grid",
    description: "Fine 24px coordinate lines for analytical surfaces.",
    config: { kind: "pattern", variant: "grid", opacity: 50 },
  },
  {
    id: "backdrop-stripes",
    title: "Diagonal Grain",
    description: "Subtle 45-degree hairline texture.",
    config: { kind: "pattern", variant: "stripes", opacity: 45 },
  },
  {
    id: "backdrop-surface-wash",
    title: "Tinted Surface",
    description: "Soft accent wash over card or screen background.",
    config: { kind: "color", token: "accent", opacity: 32 },
  },
  {
    id: "backdrop-primary-wash",
    title: "Primary Wash",
    description: "Hero spotlight wash derived from primary OKLCH token.",
    config: { kind: "color", token: "primary", opacity: 22 },
  },
]

export function backdropStyle(backdrop?: BackdropConfig): CSSProperties | null {
  if (!backdrop || backdrop.kind === "none") return null
  const alpha = Math.max(0, Math.min(100, backdrop.opacity ?? 75)) / 100

  if (backdrop.kind === "color") {
    const token =
      backdrop.token === "primary"
        ? "var(--primary)"
        : backdrop.token === "secondary"
          ? "var(--secondary)"
          : backdrop.token === "muted"
            ? "var(--muted)"
            : "var(--accent)"
    return {
      backgroundColor: `color-mix(in oklch, ${token} ${Math.round(alpha * 100)}%, transparent)`,
    }
  }

  if (backdrop.kind === "gradient") {
    if (backdrop.variant === "aurora-mesh") {
      return {
        backgroundImage: [
          `radial-gradient(circle at 14% 18%, color-mix(in oklch, var(--primary) ${Math.round(44 * alpha)}%, transparent), transparent 58%)`,
          `radial-gradient(circle at 86% 24%, color-mix(in oklch, var(--chart-2, var(--accent)) ${Math.round(40 * alpha)}%, transparent), transparent 54%)`,
          `radial-gradient(circle at 58% 88%, color-mix(in oklch, var(--chart-3, var(--secondary)) ${Math.round(34 * alpha)}%, transparent), transparent 58%)`,
        ].join(", "),
      }
    }
    return {
      backgroundImage: [
        `radial-gradient(ellipse 90% 70% at 50% 0%, color-mix(in oklch, var(--primary) ${Math.round(42 * alpha)}%, transparent), transparent 72%)`,
        `radial-gradient(ellipse 60% 45% at 80% 100%, color-mix(in oklch, var(--chart-2, var(--accent)) ${Math.round(18 * alpha)}%, transparent), transparent 70%)`,
      ].join(", "),
    }
  }

  if (backdrop.kind === "pattern") {
    const line = `color-mix(in oklch, var(--foreground) ${Math.round(28 * alpha)}%, transparent)`
    if (backdrop.variant === "grid") {
      return {
        backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
        backgroundSize: "24px 24px",
      }
    }
    if (backdrop.variant === "stripes") {
      return {
        backgroundImage: `repeating-linear-gradient(135deg, ${line} 0px, ${line} 1px, transparent 1px, transparent 10px)`,
      }
    }
    return {
      backgroundImage: `radial-gradient(${line} 1.35px, transparent 1.35px)`,
      backgroundSize: "16px 16px",
    }
  }

  if (backdrop.kind === "image" && backdrop.imageUrl) {
    return {
      backgroundImage: `url("${backdrop.imageUrl}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      opacity: alpha,
    }
  }

  return null
}

export function BackdropLayer({ backdrop }: { backdrop?: BackdropConfig }) {
  const style = backdropStyle(backdrop)
  if (!style) return null
  return (
    <div
      aria-hidden="true"
      data-backdrop-layer={backdrop?.variant ?? backdrop?.token ?? backdrop?.kind ?? "active"}
      className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
      style={style}
    />
  )
}
