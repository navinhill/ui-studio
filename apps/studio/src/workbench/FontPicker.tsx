import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { Check, Search, X } from "lucide-react"

import {
  ensureFontLoaded,
  type FontCategory,
  type FontOption,
} from "@navin_hill/ui-studio-theme"

const CATEGORY_TABS: { id: "all" | FontCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "sans", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "display", label: "Display" },
  { id: "mono", label: "Mono" },
  { id: "script", label: "Script" },
]

function FontPickerRow({
  option,
  selected,
  onPick,
}: {
  option: FontOption
  selected: boolean
  onPick: (id: string) => void
}) {
  const rowRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!option.selfHosted) return
    const node = rowRef.current
    if (!node || typeof IntersectionObserver === "undefined") {
      ensureFontLoaded(option.id)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          ensureFontLoaded(option.id)
          obs.disconnect()
        }
      },
      { rootMargin: "120px 0px" },
    )
    obs.observe(node)
    return () => obs.disconnect()
  }, [option.id, option.selfHosted])

  return (
    <button
      ref={rowRef}
      type="button"
      onClick={() => {
        ensureFontLoaded(option.id)
        onPick(option.id)
      }}
      className={
        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left transition-colors " +
        (selected
          ? "bg-[var(--ui-control-active-bg)] text-primary"
          : "text-foreground/90 hover:bg-[var(--ui-control-hover-bg)]")
      }
    >
      <span className="min-w-0 truncate text-[13px]" style={{ fontFamily: option.cssValue }}>
        {option.label}
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        <span className="text-muted-foreground/70 text-[10px] capitalize">{option.category}</span>
        {selected ? <Check className="text-primary size-3.5" /> : null}
      </span>
    </button>
  )
}

export function FontPickerField({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string
  value: string
  options: FontOption[]
  onValueChange: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<"all" | FontCategory>("all")
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())

  const selected = useMemo(
    () => options.find((opt) => opt.id === value) ?? options[0]!,
    [options, value],
  )

  useEffect(() => {
    if (selected.selfHosted) ensureFontLoaded(selected.id)
  }, [selected])

  const filtered = useMemo(() => {
    return options.filter((opt) => {
      if (category !== "all" && opt.category !== category) return false
      if (!deferredQuery) return true
      return (
        opt.label.toLowerCase().includes(deferredQuery) ||
        opt.id.toLowerCase().includes(deferredQuery) ||
        opt.category.toLowerCase().includes(deferredQuery)
      )
    })
  }, [options, category, deferredQuery])

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="workbench-label text-muted-foreground">{label}</span>
        <span className="text-muted-foreground font-mono text-[10px] tabular-nums">{options.length}</span>
      </div>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setQuery("")
        }}
      >
        <Popover.Trigger
          type="button"
          aria-label={label}
          className="border-border bg-[var(--ui-control-bg)] text-foreground hover:bg-[var(--ui-control-hover-bg)] flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-left text-xs transition-colors outline-none"
        >
          <span className="truncate font-medium" style={{ fontFamily: selected.cssValue }}>
            {selected.label}
          </span>
          <span className="text-muted-foreground shrink-0 text-[10px] capitalize">{selected.category}</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} className="isolate z-[90]">
            <Popover.Popup
              aria-label={label + " picker"}
              className="border-border bg-[var(--popover)] text-popover-foreground flex w-[300px] max-w-[calc(100vw-2rem)] flex-col gap-2 rounded-[var(--ui-radius-panel)] border p-2 shadow-[var(--shadow-md)] outline-none"
            >
              <div className="border-border bg-[var(--ui-control-bg)] focus-within:border-ring focus-within:ring-ring/40 flex h-8 items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 transition-colors focus-within:ring-2">
                <Search className="text-muted-foreground size-3.5 shrink-0" />
                <input
                  autoFocus
                  type="search"
                  data-slot="font-search-input"
                  aria-label="Search fonts"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search fonts..."
                  className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Clear font search"
                    onClick={() => setQuery("")}
                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Font category">
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategory(tab.id)}
                      className={
                        "h-6 cursor-pointer rounded-[var(--ui-radius-control)] border px-2 text-[11px] font-medium transition-colors " +
                        (active
                          ? "border-primary bg-[var(--ui-control-active-bg)] text-primary"
                          : "border-transparent bg-[var(--ui-control-bg)] text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                      }
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex max-h-64 flex-col gap-0.5 overflow-y-auto pr-0.5">
                {filtered.length === 0 ? (
                  <p className="text-muted-foreground py-6 text-center text-xs">No matching fonts.</p>
                ) : (
                  filtered.map((opt) => (
                    <FontPickerRow
                      key={opt.id}
                      option={opt}
                      selected={opt.id === value}
                      onPick={(id) => {
                        onValueChange(id)
                        setOpen(false)
                      }}
                    />
                  ))
                )}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
