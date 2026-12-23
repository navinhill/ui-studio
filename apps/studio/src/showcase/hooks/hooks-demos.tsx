import { useRef, useState } from "react"
import { Check, Copy, Lock, Play, Pause, RotateCcw, Unlock } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"

import {
  useBoolean,
  useClickAnywhere,
  useCopyToClipboard,
  useCountdown,
  useCounter,
  useDarkMode,
  useDebounceCallback,
  useDebounceValue,
  useHover,
  useIntersectionObserver,
  useInterval,
  useIsClient,
  useIsMobile,
  useIsMounted,
  useLocalStorage,
  useMap,
  useMediaQuery,
  useMousePosition,
  useOnClickOutside,
  useResizeObserver,
  useScreen,
  useScrollLock,
  useSessionStorage,
  useStep,
  useTernaryDarkMode,
  useTimeout,
  useToggle,
  useWindowSize,
} from "./shadcn-hooks"

export function HooksStateStorageDemo() {
  const bool = useBoolean(false)
  const [toggled, toggle] = useToggle(true)
  const counter = useCounter(5)
  const [step, stepHelpers] = useStep(4)
  const [map, mapActions] = useMap<string, string>([
    ["theme", "rosewood-manor"],
    ["radius", "8px"],
  ])
  const [stored, setStored] = useLocalStorage("nh-hooks-demo-note", "Saved in localStorage")
  const [sessionNote, setSessionNote] = useSessionStorage("nh-hooks-demo-session", "Session draft")

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useBoolean · useToggle · useCounter · useStep</Badge>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button size="sm" variant="outline" onClick={bool.toggle}>useBoolean: {String(bool.value)}</Button>
          <Button size="sm" variant="outline" onClick={toggle}>useToggle: {String(toggled)}</Button>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono">useCounter: {counter.count}</span>
          <Button size="sm" variant="outline" className="h-7 px-2" onClick={counter.decrement}>-</Button>
          <Button size="sm" variant="outline" className="h-7 px-2" onClick={counter.increment}>+</Button>
          <Button size="sm" variant="ghost" className="h-7 px-2" onClick={counter.reset}>Reset</Button>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono">useStep: {step} / 4</span>
          <Button size="sm" variant="outline" className="h-7 px-2" onClick={stepHelpers.goToPrevStep} disabled={!stepHelpers.canGoToPrevStep}>Prev</Button>
          <Button size="sm" variant="outline" className="h-7 px-2" onClick={stepHelpers.goToNextStep} disabled={!stepHelpers.canGoToNextStep}>Next</Button>
        </div>
      </div>

      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useMap · useLocalStorage · useReadLocalStorage · useSessionStorage</Badge>
        <div className="flex flex-wrap items-center gap-1.5">
          {[...map.entries()].map(([k, v]) => (
            <Badge key={k} variant="secondary" className="font-mono text-[10px]">{k}={v}</Badge>
          ))}
          <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => mapActions.set(`k${map.size + 1}`, "ok")}>+ entry</Button>
        </div>
        <div className="grid gap-2">
          <Input value={stored} onChange={(e) => setStored(e.target.value)} className="h-8 text-xs" aria-label="Local storage value" />
          <Input value={sessionNote} onChange={(e) => setSessionNote(e.target.value)} className="h-8 text-xs" aria-label="Session storage value" />
        </div>
      </div>
    </div>
  )
}

export function HooksTimingDebounceDemo() {
  const [countdown, { startCountdown, stopCountdown, resetCountdown, running }] = useCountdown(30, 1000)
  const [ticks, setTicks] = useState(0)
  const [intervalOn, setIntervalOn] = useState(false)
  const [timeoutMsg, setTimeoutMsg] = useState("Waiting")
  const [timeoutDelay, setTimeoutDelay] = useState<number | null>(null)
  const [rawQuery, setRawQuery] = useState("")
  const debouncedQuery = useDebounceValue(rawQuery, 400)
  const [cbCount, setCbCount] = useState(0)
  const debouncedClick = useDebounceCallback(() => setCbCount((c) => c + 1), 350)

  useInterval(() => setTicks((t) => t + 1), intervalOn ? 500 : null)
  useTimeout(() => {
    setTimeoutMsg("Fired after 1.2s!")
    setTimeoutDelay(null)
  }, timeoutDelay)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useCountdown · useInterval · useTimeout</Badge>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-base font-semibold tabular-nums">{countdown}s</span>
          <Button
            size="icon-xs"
            variant="outline"
            aria-label={running ? "Pause" : "Play"}
            title={running ? "Pause" : "Play"}
            onClick={running ? stopCountdown : startCountdown}
          >
            {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
          <Button size="icon-xs" variant="ghost" aria-label="Reset" title="Reset" onClick={resetCountdown}>
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button size="sm" variant="outline" className="h-7" onClick={() => setIntervalOn((v) => !v)}>
            useInterval ({ticks})
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            onClick={() => {
              setTimeoutMsg("Scheduled...")
              setTimeoutDelay(1200)
            }}
          >
            useTimeout: {timeoutMsg}
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useDebounceValue · useDebounceCallback</Badge>
        <Input
          value={rawQuery}
          onChange={(e) => setRawQuery(e.target.value)}
          placeholder="Type rapidly to see 400ms debounce..."
          className="h-8 text-xs"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Debounced: <code className="font-mono text-foreground">{debouncedQuery || "—"}</code></span>
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => debouncedClick()}>
            Debounced calls: {cbCount}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function HooksDomViewportDemo() {
  const hoverRef = useRef<HTMLDivElement | null>(null)
  const outsideRef = useRef<HTMLDivElement | null>(null)
  const resizeRef = useRef<HTMLDivElement | null>(null)
  const hovered = useHover(hoverRef)
  const isVisible = useIntersectionObserver(resizeRef, 0.1)
  const boxSize = useResizeObserver(resizeRef)
  const mouse = useMousePosition()
  const win = useWindowSize()
  const scr = useScreen()
  const isWide = useMediaQuery("(min-width: 1024px)")
  const isMobile = useIsMobile()
  const [clicks, setClicks] = useState(0)
  const [outsideHits, setOutsideHits] = useState(0)

  useClickAnywhere(() => setClicks((c) => c + 1))
  useOnClickOutside(outsideRef, () => setOutsideHits((c) => c + 1))

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useHover · useMousePosition · useClickAnywhere · useOnClickOutside</Badge>
        <div
          ref={hoverRef}
          className={
            "rounded-[var(--ui-radius-control)] border p-3 text-xs transition-colors " +
            (hovered ? "border-primary bg-[var(--ui-control-active-bg)] text-primary" : "border-border bg-background")
          }
        >
          {hovered ? "Hovered! Pointer is inside target." : "Hover this area"}
        </div>
        <div ref={outsideRef} className="rounded-[var(--ui-radius-control)] border border-dashed border-border p-2.5 text-xs text-muted-foreground">
          Pointer: <span className="font-mono text-foreground">{mouse.x}, {mouse.y}</span> · Total clicks: <span className="font-mono text-foreground">{clicks}</span> · Outside: <span className="font-mono text-foreground">{outsideHits}</span>
        </div>
      </div>

      <div ref={resizeRef} className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useResizeObserver · useIntersectionObserver · useWindowSize · useScreen · useMediaQuery · useIsMobile</Badge>
        <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
          <div className="rounded bg-background p-2 border border-border/70">Box: {boxSize.width}×{boxSize.height}</div>
          <div className="rounded bg-background p-2 border border-border/70">Win: {win.width}×{win.height}</div>
          <div className="rounded bg-background p-2 border border-border/70">Screen: {scr.width}×{scr.height}</div>
          <div className="rounded bg-background p-2 border border-border/70">Visible: {String(isVisible)} · Wide: {String(isWide)} · Mob: {String(isMobile)}</div>
        </div>
      </div>
    </div>
  )
}

export function HooksBrowserLifecycleDemo() {
  const [copiedText, copy] = useCopyToClipboard()
  const dark = useDarkMode()
  const ternary = useTernaryDarkMode()
  const isClient = useIsClient()
  const isMounted = useIsMounted()
  const scrollLock = useScrollLock()

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useCopyToClipboard · useScrollLock · useDocumentTitle · useScript</Badge>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={copiedText ? "Copied" : "Copy install command"}
            title={copiedText ? "Copied" : "Copy install command"}
            onClick={() => void copy("pnpm add @navin_hill/ui-studio-theme")}
          >
            {copiedText ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
          </Button>
          <Button
            size="icon-sm"
            variant={scrollLock.isLocked ? "destructive" : "outline"}
            aria-label={scrollLock.isLocked ? "Unlock scroll" : "Lock scroll"}
            title={scrollLock.isLocked ? "Unlock scroll" : "Lock scroll"}
            onClick={scrollLock.isLocked ? scrollLock.unlock : scrollLock.lock}
          >
            {scrollLock.isLocked ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">useDarkMode · useTernaryDarkMode · useIsClient · useIsMounted · useEventCallback · useUnmount</Badge>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button size="sm" variant="outline" className="h-7" onClick={dark.toggle}>
            useDarkMode: {dark.isDarkMode ? "dark" : "light"}
          </Button>
          <Button size="sm" variant="outline" className="h-7" onClick={ternary.toggleTernaryDarkMode}>
            useTernaryDarkMode: {ternary.ternaryDarkMode}
          </Button>
          <Badge variant="secondary" className="font-mono text-[10px]">
            client={String(isClient)} mounted={String(isMounted())}
          </Badge>
        </div>
      </div>
    </div>
  )
}
