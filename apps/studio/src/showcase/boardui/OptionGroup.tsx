import type { ReactNode } from "react"

export interface OptionItem<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

/**
 * Fused BoardUI-style toolbar Button Group used inside demos so users can
 * explore component variations in place without redundant stacked sections.
 */
export function OptionGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "sm",
}: {
  label: string
  value: T
  options: readonly OptionItem<T>[]
  onChange: (next: T) => void
  size?: "xs" | "sm"
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground text-[11px] font-medium">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="border-border bg-background inline-flex items-center divide-x divide-border overflow-hidden rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-xs)]"
      >
        {options.map((opt) => {
          const active = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={
                "inline-flex cursor-pointer items-center gap-1.5 font-medium whitespace-nowrap transition-colors " +
                (size === "xs" ? "h-7 px-2.5 text-[11px] " : "h-8 px-3 text-xs ") +
                (active
                  ? "bg-[var(--ui-control-active-bg)] text-foreground"
                  : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
              }
            >
              {opt.icon}
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
