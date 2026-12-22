import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react"

// 1. useIsomorphicLayoutEffect
export const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

// 2. useBoolean
export function useBoolean(defaultValue = false) {
  const [value, setValue] = useState(Boolean(defaultValue))
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  const toggle = useCallback(() => setValue((x) => !x), [])
  return { value, setValue, setTrue, setFalse, toggle }
}

// 3. useToggle
export function useToggle(defaultValue = false): [boolean, () => void, (value: boolean) => void] {
  const [value, setValue] = useState(Boolean(defaultValue))
  const toggle = useCallback(() => setValue((x) => !x), [])
  return [value, toggle, setValue]
}

// 4. useCounter
export function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue)
  const increment = useCallback(() => setCount((x) => x + 1), [])
  const decrement = useCallback(() => setCount((x) => x - 1), [])
  const reset = useCallback(() => setCount(initialValue), [initialValue])
  return { count, setCount, increment, decrement, reset }
}

// 5. useStep
export function useStep(maxStep: number) {
  const [currentStep, setCurrentStep] = useState(1)
  const canGoToNextStep = currentStep + 1 <= maxStep
  const canGoToPrevStep = currentStep - 1 >= 1
  const setStep = useCallback(
    (step: number) => setCurrentStep(Math.min(maxStep, Math.max(1, step))),
    [maxStep],
  )
  const goToNextStep = useCallback(() => setCurrentStep((s) => Math.min(maxStep, s + 1)), [maxStep])
  const goToPrevStep = useCallback(() => setCurrentStep((s) => Math.max(1, s - 1)), [])
  const reset = useCallback(() => setCurrentStep(1), [])
  return [currentStep, { goToNextStep, goToPrevStep, canGoToNextStep, canGoToPrevStep, setStep, reset }] as const
}

// 6. useMap
export function useMap<K, V>(initialEntries?: Iterable<readonly [K, V]>) {
  const [map, setMap] = useState(() => new Map<K, V>(initialEntries))
  const set = useCallback((key: K, value: V) => {
    setMap((prev) => {
      const copy = new Map(prev)
      copy.set(key, value)
      return copy
    })
  }, [])
  const remove = useCallback((key: K) => {
    setMap((prev) => {
      const copy = new Map(prev)
      copy.delete(key)
      return copy
    })
  }, [])
  const reset = useCallback(() => setMap(new Map()), [])
  return [map, { set, remove, reset }] as const
}

// 7. useCopyToClipboard
export function useCopyToClipboard(): [string | null, (text: string) => Promise<boolean>] {
  const [copiedText, setCopiedText] = useState<string | null>(null)
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(text)
      return true
    } catch {
      setCopiedText(null)
      return false
    }
  }, [])
  return [copiedText, copy]
}

// 8. useCountdown
export function useCountdown(countStart: number, intervalMs = 1000) {
  const [count, setCount] = useState(countStart)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running || count <= 0) return
    const id = window.setInterval(() => setCount((c) => Math.max(0, c - 1)), intervalMs)
    return () => window.clearInterval(id)
  }, [running, count, intervalMs])
  const startCountdown = useCallback(() => setRunning(true), [])
  const stopCountdown = useCallback(() => setRunning(false), [])
  const resetCountdown = useCallback(() => {
    setRunning(false)
    setCount(countStart)
  }, [countStart])
  return [count, { startCountdown, stopCountdown, resetCountdown, running }] as const
}

// 9. useInterval
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback)
  useIsomorphicLayoutEffect(() => { savedCallback.current = callback }, [callback])
  useEffect(() => {
    if (delay === null) return
    const id = window.setInterval(() => savedCallback.current(), delay)
    return () => window.clearInterval(id)
  }, [delay])
}

// 10. useTimeout
export function useTimeout(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback)
  useIsomorphicLayoutEffect(() => { savedCallback.current = callback }, [callback])
  useEffect(() => {
    if (delay === null) return
    const id = window.setTimeout(() => savedCallback.current(), delay)
    return () => window.clearTimeout(id)
  }, [delay])
}

// 11. useDebounceValue
export function useDebounceValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay])
  return debounced
}

// 12. useDebounceCallback
export function useDebounceCallback<T extends (...args: never[]) => void>(fn: T, delay = 300) {
  const timer = useRef<number | null>(null)
  const fnRef = useRef(fn)
  fnRef.current = fn
  return useCallback(
    (...args: Parameters<T>) => {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => fnRef.current(...args), delay)
    },
    [delay],
  )
}

// 13. useDocumentTitle
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const prev = document.title
    document.title = title
    return () => { document.title = prev }
  }, [title])
}

// 14. useEventCallback
export function useEventCallback<Args extends unknown[], R>(fn: (...args: Args) => R) {
  const ref = useRef(fn)
  useIsomorphicLayoutEffect(() => { ref.current = fn }, [fn])
  return useCallback((...args: Args) => ref.current(...args), [])
}

// 15. useEventListener
export function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
) {
  const saved = useRef(handler)
  useIsomorphicLayoutEffect(() => { saved.current = handler }, [handler])
  useEffect(() => {
    const listener = (e: WindowEventMap[K]) => saved.current(e)
    window.addEventListener(eventName, listener)
    return () => window.removeEventListener(eventName, listener)
  }, [eventName])
}

// 16. useClickAnywhere
export function useClickAnywhere(handler: (event: MouseEvent) => void) {
  useEventListener("click", handler)
}

// 17. useOnClickOutside
export function useOnClickOutside<T extends HTMLElement>(ref: RefObject<T | null>, handler: (event: MouseEvent) => void) {
  useEventListener("mousedown", (event) => {
    if (!ref.current || ref.current.contains(event.target as Node)) return
    handler(event)
  })
}

// 18. useHover
export function useHover<T extends HTMLElement>(ref: RefObject<T | null>) {
  const [hovered, setHovered] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const enter = () => setHovered(true)
    const leave = () => setHovered(false)
    el.addEventListener("mouseenter", enter)
    el.addEventListener("mouseleave", leave)
    return () => {
      el.removeEventListener("mouseenter", enter)
      el.removeEventListener("mouseleave", leave)
    }
  }, [ref])
  return hovered
}

// 19. useIntersectionObserver
export function useIntersectionObserver(ref: RefObject<Element | null>, threshold = 0.2) {
  const [isIntersecting, setIntersecting] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const obs = new IntersectionObserver(([entry]) => setIntersecting(Boolean(entry?.isIntersecting)), { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, threshold])
  return isIntersecting
}

// 20. useResizeObserver
export function useResizeObserver(ref: RefObject<Element | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === "undefined") return
    const obs = new ResizeObserver(([entry]) => {
      if (!entry) return
      setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) })
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref])
  return size
}

// 21. useIsClient
export function useIsClient() {
  const [isClient, setIsClient] = useState(false)
  useEffect(() => setIsClient(true), [])
  return isClient
}

// 22. useIsMounted
export function useIsMounted() {
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  return useCallback(() => mounted.current, [])
}

// 23. useUnmount
export function useUnmount(fn: () => void) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => () => ref.current(), [])
}

// 24. useMediaQuery
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false,
  )
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [query])
  return matches
}

// 25. useIsMobile
export function useIsMobile(breakpoint = 768) {
  return useMediaQuery(`(max-width: ${breakpoint - 1}px)`)
}

// 26. useDarkMode
export function useDarkMode() {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)")
  const [isDarkMode, setIsDarkMode] = useState(prefersDark)
  return {
    isDarkMode,
    toggle: () => setIsDarkMode((d) => !d),
    enable: () => setIsDarkMode(true),
    disable: () => setIsDarkMode(false),
  }
}

// 27. useTernaryDarkMode
export function useTernaryDarkMode() {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)")
  const [mode, setMode] = useState<"system" | "dark" | "light">("system")
  const isDarkMode = mode === "dark" || (mode === "system" && prefersDark)
  const toggleTernaryDarkMode = useCallback(() => {
    setMode((m) => (m === "system" ? "light" : m === "light" ? "dark" : "system"))
  }, [])
  return { isDarkMode, ternaryDarkMode: mode, setTernaryDarkMode: setMode, toggleTernaryDarkMode }
}

// 28. useLocalStorage
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [stored, setStored] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initialValue
    } catch {
      return initialValue
    }
  })
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStored((prev) => {
        const next = typeof value === "function" ? (value as (p: T) => T)(prev) : value
        try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* noop */ }
        return next
      })
    },
    [key],
  )
  return [stored, setValue] as const
}

// 29. useReadLocalStorage
export function useReadLocalStorage<T>(key: string): T | null {
  const [val, setVal] = useState<T | null>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  })
  useEventListener("storage", (e) => {
    if (e.key === key) setVal(e.newValue ? (JSON.parse(e.newValue) as T) : null)
  })
  return val
}

// 30. useSessionStorage
export function useSessionStorage<T>(key: string, initialValue: T) {
  const [stored, setStored] = useState<T>(() => {
    try {
      const raw = sessionStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initialValue
    } catch {
      return initialValue
    }
  })
  const setValue = useCallback(
    (value: T) => {
      setStored(value)
      try { sessionStorage.setItem(key, JSON.stringify(value)) } catch { /* noop */ }
    },
    [key],
  )
  return [stored, setValue] as const
}

// 31. useMousePosition
export function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  useEventListener("mousemove", (e) => setPos({ x: Math.round(e.clientX), y: Math.round(e.clientY) }))
  return pos
}

// 32. useWindowSize
export function useWindowSize() {
  const [size, setSize] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  }))
  useEventListener("resize", () => setSize({ width: window.innerWidth, height: window.innerHeight }))
  return size
}

// 33. useScreen
export function useScreen() {
  const [screenInfo, setScreenInfo] = useState(() => ({
    width: typeof window !== "undefined" ? window.screen.width : 0,
    height: typeof window !== "undefined" ? window.screen.height : 0,
  }))
  useEventListener("resize", () => setScreenInfo({ width: window.screen.width, height: window.screen.height }))
  return screenInfo
}

// 34. useScrollLock
export function useScrollLock() {
  const [locked, setLocked] = useState(false)
  useEffect(() => {
    if (!locked) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = prev }
  }, [locked])
  return { isLocked: locked, lock: () => setLocked(true), unlock: () => setLocked(false) }
}

// 35. useScript
export function useScript(src: string | null) {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(src ? "loading" : "idle")
  useEffect(() => {
    if (!src) {
      setStatus("idle")
      return
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    if (existing) {
      setStatus("ready")
      return
    }
    const script = document.createElement("script")
    script.src = src
    script.async = true
    const onLoad = () => setStatus("ready")
    const onError = () => setStatus("error")
    script.addEventListener("load", onLoad)
    script.addEventListener("error", onError)
    document.body.appendChild(script)
    return () => {
      script.removeEventListener("load", onLoad)
      script.removeEventListener("error", onError)
    }
  }, [src])
  return status
}
