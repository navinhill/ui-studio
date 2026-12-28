import { useEffect, useRef } from "react"
import { FitAddon } from "@xterm/addon-fit"
import { Terminal } from "@xterm/xterm"
import "@xterm/xterm/css/xterm.css"
import { RotateCcw, Terminal as TerminalIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useThemeRevision } from "@/theme/theme-sync"

/**
 * xterm only parses hex/rgb()/rgba() (no oklch/oklab), while ThemeParams resolve to
 * CSS Color 4 values. Convert the computed token color through a 1x1 canvas into sRGB.
 */
function toXtermColor(value: string, fallback: string, opaque = false): string {
  if (!value || value === "rgba(0, 0, 0, 0)" || value === "transparent") return fallback
  if (/^(#|rgba?\()/i.test(value)) return value
  try {
    if (typeof CSS !== "undefined" && typeof CSS.supports === "function" && !CSS.supports("color", value)) return fallback
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return fallback
    ctx.fillStyle = value
    ctx.fillRect(0, 0, 1, 1)
    const data = ctx.getImageData(0, 0, 1, 1).data
    const r = data[0] ?? 0
    const g = data[1] ?? 0
    const b = data[2] ?? 0
    const a = data[3] ?? 0
    if (a === 0) return fallback
    if (opaque || a === 255) return `rgb(${r}, ${g}, ${b})`
    return `rgba(${r}, ${g}, ${b}, ${Number((a / 255).toFixed(3))})`
  } catch {
    return fallback
  }
}

function resolveCssColor(el: HTMLElement, token: string, fallback: string, opaque = false): string {
  const probe = document.createElement("span")
  probe.style.color = `var(${token})`
  probe.style.display = "none"
  el.appendChild(probe)
  const resolved = getComputedStyle(probe).color
  el.removeChild(probe)
  return toXtermColor(resolved, fallback, opaque)
}

function buildTerminalTheme(el: HTMLElement) {
  return {
    background: resolveCssColor(el, "--code", "#111115", true),
    foreground: resolveCssColor(el, "--code-foreground", "#e4e4e7"),
    cursor: resolveCssColor(el, "--primary", "#a855f7"),
    selectionBackground: resolveCssColor(el, "--accent", "#3f3f46"),
    brightBlack: resolveCssColor(el, "--muted-foreground", "#71717a"),
    blue: resolveCssColor(el, "--chart-1", "#60a5fa"),
    green: resolveCssColor(el, "--chart-2", "#34d399"),
    yellow: resolveCssColor(el, "--chart-3", "#fbbf24"),
    magenta: resolveCssColor(el, "--chart-4", "#c084fc"),
    cyan: resolveCssColor(el, "--chart-5", "#22d3ee"),
  }
}

export interface TerminalSurfaceProps {
  title?: string
  cwd?: string
  initialLines?: string[]
  onCommand?: (command: string) => string | string[] | void
  className?: string
  height?: number
}

const DEFAULT_BANNER = [
  "\x1b[1mui-studio terminal\x1b[0m · xterm.js runtime synced to ThemeParams",
  "Type \x1b[32mhelp\x1b[0m, \x1b[32mls\x1b[0m, \x1b[32mgit status\x1b[0m, \x1b[32mpnpm build\x1b[0m, or \x1b[32mclear\x1b[0m.",
  "",
]

function builtInSandboxCommand(cmd: string): string[] | "__clear__" {
  const trimmed = cmd.trim()
  if (!trimmed) return []
  if (trimmed === "clear") return "__clear__"
  if (trimmed === "help") {
    return [
      "Available sandbox commands:",
      "  help        Show available commands",
      "  ls          List workspace packages",
      "  git status  Show working tree status",
      "  pnpm build  Run simulated studio build",
      "  whoami      Print current workspace context",
      "  clear       Clear terminal scrollback",
    ]
  }
  if (trimmed === "ls") {
    return ["apps/studio   packages/builder   packages/shell   packages/theme   packages/ui"]
  }
  if (trimmed === "git status") {
    return ["On branch main", "Your workspace is clean and wired to @navin_hill/ui-studio-theme."]
  }
  if (trimmed === "pnpm build") {
    return [
      "✓ @navin_hill/ui-studio-theme built in 0.4s",
      "✓ @navin_hill/ui-studio-builder built in 0.6s",
      "✓ @navin_hill/studio built in 4.8s",
    ]
  }
  if (trimmed === "whoami") {
    return ["ui-studio@local"]
  }
  return [`command not found: ${trimmed} (try "help")`]
}

/**
 * Interactive xterm.js terminal surface synced live to ui-studio semantic theme tokens.
 * Ships a safe client-side sandbox shell by default and accepts `onCommand` for real PTY bridges.
 */
export function TerminalSurface({
  title = "Terminal",
  cwd = "~/ui-studio",
  initialLines = DEFAULT_BANNER,
  onCommand,
  className,
  height = 240,
}: TerminalSurfaceProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)
  const revision = useThemeRevision()
  const onCommandRef = useRef(onCommand)
  onCommandRef.current = onCommand

  const writePrompt = (term: Terminal) => {
    term.write(`\r\n\x1b[36m${cwd}\x1b[0m $ `)
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 12,
      lineHeight: 1.45,
      fontFamily: 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)',
      theme: buildTerminalTheme(host),
      convertEol: true,
    })
    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    term.open(host)

    try {
      fitAddon.fit()
    } catch {
      // Container may start at 0 width in offscreen preview mounts
    }

    for (const line of initialLines) {
      term.writeln(line)
    }
    term.write(`\x1b[36m${cwd}\x1b[0m $ `)

    let buffer = ""
    const sub = term.onData((chunk) => {
      if (chunk === "\r") {
        term.write("\r\n")
        const command = buffer
        buffer = ""
        const custom = onCommandRef.current?.(command)
        if (custom !== undefined) {
          const lines = Array.isArray(custom) ? custom : [custom]
          for (const l of lines) term.writeln(l)
        } else {
          const result = builtInSandboxCommand(command)
          if (result === "__clear__") {
            term.clear()
          } else {
            for (const l of result) term.writeln(l)
          }
        }
        writePrompt(term)
        return
      }
      if (chunk === "\u007F") {
        if (buffer.length > 0) {
          buffer = buffer.slice(0, -1)
          term.write("\b \b")
        }
        return
      }
      if (chunk >= " " && chunk !== "\u007F") {
        buffer += chunk
        term.write(chunk)
      }
    })

    const ro = new ResizeObserver(() => {
      try {
        fitAddon.fit()
      } catch {
        // ignore zero-size resize
      }
    })
    ro.observe(host)

    termRef.current = term

    return () => {
      sub.dispose()
      ro.disconnect()
      term.dispose()
      termRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cwd])

  // Re-sync the xterm palette whenever the live <style id="ui-studio-theme"> sheet or dark class changes.
  useEffect(() => {
    const term = termRef.current
    const host = hostRef.current
    if (!term || !host) return
    term.options.theme = buildTerminalTheme(host)
  }, [revision])

  return (
    <div className={cn("border-border bg-card flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border", className)}>
      <div className="border-border bg-[var(--ui-panel,var(--muted)/40)] flex items-center justify-between gap-2 border-b px-3 py-1.5 text-xs">
        <div className="flex items-center gap-2">
          <TerminalIcon className="text-muted-foreground size-3.5" />
          <span className="font-medium">{title}</span>
          <Badge variant="outline" className="font-mono text-[10px]">
            {cwd}
          </Badge>
        </div>
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label="Clear terminal"
          onClick={() => termRef.current?.clear()}
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>
      <div ref={hostRef} style={{ height }} className="w-full overflow-hidden p-2" />
    </div>
  )
}

export function TerminalSurfaceDemo() {
  return <TerminalSurface height={260} />
}
