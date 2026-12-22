import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"

const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"

interface CopyIconButtonProps {
  label: string
  /** Ready-made text to copy. */
  value?: string
  /** Optional async/lazy resolver; used when the source is loaded on demand. */
  resolveValue?: () => Promise<string>
  title?: string
  className?: string
}

/** Borderless ghost icon button that copies a value and briefly confirms with a check. */
export function CopyIconButton({ label, value = "", resolveValue, title, className = "" }: CopyIconButtonProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])
  const copy = () => {
    void Promise.resolve(resolveValue ? resolveValue() : value)
      .then((text) => navigator.clipboard?.writeText(text))
      .then(() => {
        setCopied(true)
        if (timer.current) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), 1200)
      })
      .catch(() => undefined)
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={title ?? (copied ? "Copied" : label)}
      onClick={copy}
      className={"inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ui-radius-control)] text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground active:bg-[var(--ui-control-active-bg)] " + focusRing + " " + className}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  )
}
