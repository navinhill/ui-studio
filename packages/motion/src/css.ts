import { MOTION_DURATIONS, MOTION_EASINGS } from "./catalog.ts"

/** CSS custom properties for every motion token. Emitted on :root. */
export function motionTokensCss(): string {
  const lines: string[] = []
  for (const [id, ms] of Object.entries(MOTION_DURATIONS)) lines.push(`  --motion-duration-${kebab(id)}: ${ms}ms;`)
  for (const [id, easing] of Object.entries(MOTION_EASINGS)) lines.push(`  --motion-ease-${kebab(id)}: ${easing.css};`)
  lines.push("  --motion-stagger: 80ms;")
  lines.push("  --motion-distance-sm: 16px;")
  lines.push("  --motion-distance-md: 20px;")
  lines.push("  --motion-distance-lg: 24px;")
  lines.push("  --motion-distance-xl: 40px;")
  return `:root {\n${lines.join("\n")}\n}\n`
}

/**
 * Zero-JS CSS entrance utilities (`data-motion="reveal-up|reveal-fade|reveal-scale|reveal-blur"`).
 * Uses `animation-timeline: view()` where supported and falls back to a plain CSS animation, so the
 * same markup animates without JavaScript in the HTML exporter. Reduced motion is always honoured.
 */
export function motionUtilitiesCss(): string {
  return `/* ui-studio motion utilities — generated from @navin_hill/ui-studio-motion */
@media (prefers-reduced-motion: no-preference) {
  [data-motion] { animation-duration: var(--motion-duration-slower); animation-timing-function: var(--motion-ease-out-quint); animation-fill-mode: both; }
  [data-motion="reveal-fade"] { animation-name: ui-reveal-fade; }
  [data-motion="reveal-up"] { animation-name: ui-reveal-up; }
  [data-motion="reveal-scale"] { animation-name: ui-reveal-scale; }
  [data-motion="reveal-blur"] { animation-name: ui-reveal-blur; }
  [data-motion-delay="1"] { animation-delay: 80ms; }
  [data-motion-delay="2"] { animation-delay: 160ms; }
  [data-motion-delay="3"] { animation-delay: 240ms; }
  [data-motion-delay="4"] { animation-delay: 320ms; }
  [data-motion-delay="5"] { animation-delay: 400ms; }
  @supports (animation-timeline: view()) {
    [data-motion] { animation-timeline: view(); animation-range: entry 0% cover 32%; animation-delay: 0ms; }
  }
  @keyframes ui-reveal-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes ui-reveal-up { from { opacity: 0; transform: translateY(var(--motion-distance-md)); } to { opacity: 1; transform: none; } }
  @keyframes ui-reveal-scale { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: none; } }
  @keyframes ui-reveal-blur { from { opacity: 0; filter: blur(10px); transform: translateY(var(--motion-distance-sm)); } to { opacity: 1; filter: blur(0); transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  [data-motion] { animation: none !important; }
}` + "\n"
}

/** Full stylesheet: tokens + utilities. */
export function motionCss(): string {
  return motionTokensCss() + "\n" + motionUtilitiesCss()
}

function kebab(value: string): string {
  return value.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())
}