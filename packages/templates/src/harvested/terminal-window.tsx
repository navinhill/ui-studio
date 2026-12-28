"use client"

/**
 * WindowFrame & NotFoundTerminal — macOS-style window container and interactive typed 404 terminal
 * harvested from Framer archive `Terminal [O9GOA9fUZbkvlXCr9aRQ]/code/WritingWindow.tsx` & `NotFoundTerminal.tsx`.
 * Adapted to ui-studio semantic OKLCH tokens, `motion/react`, keyboard navigation, and `prefers-reduced-motion`.
 */
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

export interface WindowFrameProps {
  title?: string
  onClose?: () => void
  onMinimize?: () => void
  closeLabel?: string
  minimizeLabel?: string
  className?: string
  children: React.ReactNode
}

export function WindowFrame({
  title = "window",
  onClose,
  onMinimize,
  closeLabel = "Close window",
  minimizeLabel = "Minimize window",
  className = "",
  children,
}: WindowFrameProps) {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = React.useState(false)

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card text-card-foreground shadow-lg ${className}`}
    >
      <div className="relative flex h-10 shrink-0 items-center border-b border-border bg-muted/60 px-3.5">
        <div
          className="flex items-center gap-1.5 py-1"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <button
            type="button"
            aria-label={closeLabel}
            title={closeLabel}
            onClick={onClose}
            className="flex size-3 items-center justify-center rounded-full bg-foreground/75 text-background transition-transform active:scale-90"
          >
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 10 10"
              className="size-2"
              initial={false}
              animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.5 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              <path d="M2.5 2.5 7.5 7.5M7.5 2.5 2.5 7.5" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
            </motion.svg>
          </button>
          <button
            type="button"
            aria-label={minimizeLabel}
            title={minimizeLabel}
            onClick={onMinimize}
            className="flex size-3 items-center justify-center rounded-full bg-muted-foreground/55 text-background transition-transform active:scale-90"
          >
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 10 10"
              className="size-2"
              initial={false}
              animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.5 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              <path d="M2.2 5h5.6" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
            </motion.svg>
          </button>
          <span aria-hidden="true" className="size-3 rounded-full bg-border" />
        </div>
        <span className="pointer-events-none absolute inset-x-0 text-center font-mono text-xs text-muted-foreground">
          {title}
        </span>
      </div>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  )
}

export interface TerminalCommandLink {
  command: string
  hint: string
  href: string
}

export interface NotFoundTerminalProps {
  prompt?: string
  path?: string
  errorText?: string
  message?: string
  links?: readonly TerminalCommandLink[]
  footer?: string
  ariaLabel?: string
  onNavigate?: (href: string) => void
  className?: string
}

interface TerminalLine {
  text: string
  kind?: "dim" | "err" | "cmd"
  href?: string
  hint?: string
}

const DEFAULT_LINKS: readonly TerminalCommandLink[] = [
  { command: "cd ~", hint: "home", href: "/" },
  { command: "open work", hint: "selected projects", href: "/#work" },
  { command: "open writing", hint: "essays and notes", href: "/#writing" },
  { command: "open about", hint: "background", href: "/#about" },
]

export function NotFoundTerminal({
  prompt = "guest@studio ~ % ",
  path = "/this-page",
  errorText = "cd: no such file or directory:",
  message = "That page moved, or never existed. Try one of these:",
  links = DEFAULT_LINKS,
  footer = "Press return while focused to go home.",
  ariaLabel = "Interactive 404 terminal",
  onNavigate,
  className = "",
}: NotFoundTerminalProps) {
  const reduce = useReducedMotion()
  const safePath = path.length > 48 ? `${path.slice(0, 45)}...` : path
  const homeHref = links[0]?.href ?? "/"

  const afterLines = React.useMemo<TerminalLine[]>(
    () => [
      { text: `${errorText} ${safePath}`, kind: "err" },
      { text: "" },
      { text: message, kind: "dim" },
      ...links.map((item) => ({ text: item.command, href: item.href, hint: item.hint })),
    ],
    [errorText, safePath, message, links],
  )

  const [lines, setLines] = React.useState<TerminalLine[]>([])
  const [typed, setTyped] = React.useState("")
  const [phase, setPhase] = React.useState<"idle" | "typing" | "done">("idle")

  React.useEffect(() => {
    let cancelled = false
    const stamp = "Last login: today on ttys404"
    const cmd = `cd ${safePath}`

    if (reduce) {
      setTyped("")
      setLines([{ text: stamp, kind: "dim" }, { text: `${prompt}${cmd}`, kind: "cmd" }, ...afterLines])
      setPhase("done")
      return
    }

    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

    const run = async () => {
      setLines([{ text: stamp, kind: "dim" }])
      setTyped("")
      setPhase("idle")
      await wait(320)
      if (cancelled) return
      setPhase("typing")
      for (let i = 1; i <= cmd.length; i += 1) {
        if (cancelled) return
        setTyped(cmd.slice(0, i))
        await wait(28)
      }
      await wait(220)
      if (cancelled) return
      setTyped("")
      setLines((prev) => [...prev, { text: `${prompt}${cmd}`, kind: "cmd" }])
      for (const ln of afterLines) {
        await wait(ln.href ? 55 : 95)
        if (cancelled) return
        setLines((prev) => [...prev, ln])
      }
      setPhase("done")
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [prompt, safePath, afterLines, reduce])

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return
    event.preventDefault()
    onNavigate(href)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (phase === "done" && event.key === "Enter" && onNavigate) {
      event.preventDefault()
      onNavigate(homeHref)
    }
  }

  const user = prompt.split("@")[0] || "guest"

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <WindowFrame title={`${user} — zsh — 404`} onClose={onNavigate ? () => onNavigate(homeHref) : undefined}>
        <div className="min-h-[260px] p-5 font-mono text-xs leading-7 sm:text-sm">
          {lines.map((ln, idx) =>
            ln.href ? (
              <div key={idx}>
                <a
                  href={ln.href}
                  onClick={(e) => handleLinkClick(e, ln.href!)}
                  className="-mx-1.5 inline-flex flex-wrap gap-3 rounded-sm px-1.5 text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{"  "}{ln.text}</span>
                  {ln.hint ? <span className="text-muted-foreground"># {ln.hint}</span> : null}
                </a>
              </div>
            ) : (
              <div
                key={idx}
                className={
                  ln.kind === "err"
                    ? "text-destructive"
                    : ln.kind === "dim"
                      ? "text-muted-foreground"
                      : "text-foreground"
                }
              >
                {ln.text || "\u00a0"}
              </div>
            ),
          )}
          <div className="text-foreground">
            <span>{prompt}</span>
            <span>{typed}</span>
            <span
              aria-hidden="true"
              className={`ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-0.5 bg-foreground ${
                phase === "typing" || reduce ? "" : "animate-pulse"
              }`}
            />
          </div>
          {phase === "done" && footer ? <div className="mt-3 text-muted-foreground">{footer}</div> : null}
        </div>
      </WindowFrame>
    </div>
  )
}
