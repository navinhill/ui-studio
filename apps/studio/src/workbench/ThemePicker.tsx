import { useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { ChevronDown } from "lucide-react"

interface ThemeOption { value: string; label: string }
interface ThemeGroup { label?: string; options: ThemeOption[] }

interface ThemePickerProps {
  label: string
  value: string
  currentLabel: string
  groups: ThemeGroup[]
  /** Fires as the pointer or wheel lands on an option, before committing. */
  onPreview: (value: string) => void
  onCommit: (value: string) => void
  /** Called once when the popup opens so the caller can snapshot the current theme. */
  onOpen: () => void
  /** Called when the popup closes without choosing (Escape, outside click). */
  onCancel: () => void
}

/**
 * Grouped theme chooser without chevrons: group names appear once as muted
 * headings, options are plain titles, and hovering or wheel-scrolling the list
 * previews each theme live. Closing without a choice restores the snapshot.
 */
export function ThemePicker({ label, value, currentLabel, groups, onPreview, onCommit, onOpen, onCancel }: ThemePickerProps) {
  const [open, setOpen] = useState(false)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const lastPreview = useRef<string | null>(null)
  const committed = useRef(false)

  const previewValue = (id: string) => {
    if (!id || lastPreview.current === id) return
    lastPreview.current = id
    onPreview(id)
  }
  const syncFromPointer = () => {
    const at = pointer.current
    const popup = popupRef.current
    if (!at || !popup) return
    const node = document.elementFromPoint(at.x, at.y)
    const option = node?.closest<HTMLElement>("[data-theme-option]")
    if (option && popup.contains(option)) previewValue(option.dataset.themeOption ?? "")
  }
  const changeOpen = (next: boolean) => {
    if (next) {
      lastPreview.current = null
      committed.current = false
      onOpen()
      setOpen(true)
    } else {
      setOpen(false)
      if (!committed.current) onCancel()
      committed.current = false
    }
  }
  const commit = (next: string) => {
    committed.current = true
    onCommit(next)
    setOpen(false)
  }

  return (
    <div className="grid min-w-0 gap-2">
      <span className="workbench-label">{label}</span>
      <Popover.Root open={open} onOpenChange={changeOpen}>
        <Popover.Trigger
          aria-label={label}
          className="flex min-h-9 w-full min-w-0 items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-2 text-left text-xs font-medium outline-none transition-colors hover:bg-[var(--ui-control-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] data-[popup-open]:bg-[var(--ui-control-active-bg)]"
        >
          <span className="truncate">{currentLabel}</span>
          <ChevronDown data-select-chevron="" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={4} collisionPadding={8} className="isolate z-[80]">
            <Popover.Popup
              ref={popupRef}
              role="listbox"
              aria-label={label + " options"}
              onScroll={syncFromPointer}
              onPointerMove={(event) => { pointer.current = { x: event.clientX, y: event.clientY }; syncFromPointer() }}
              onPointerLeave={() => { pointer.current = null }}
              className="max-h-[min(24rem,var(--available-height))] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-[var(--ui-radius-panel)] border border-border bg-[var(--popover)] p-1 text-popover-foreground shadow-[var(--shadow-md)] outline-none"
            >
              {groups.map((group, groupIndex) => (
                <div key={group.label ?? "top-" + groupIndex} role="group" aria-label={group.label}>
                  {group.label ? <div className="workbench-label px-2.5 pt-2.5 pb-1 text-[10px] text-muted-foreground">{group.label}</div> : null}
                  {group.options.map((option) => {
                    const active = option.value === value
                    return (
                      <button
                        key={option.value === "" ? "__custom__" : option.value}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-theme-option={option.value}
                        data-active={active}
                        onPointerMove={(event) => { pointer.current = { x: event.clientX, y: event.clientY }; previewValue(option.value) }}
                        onClick={() => commit(option.value)}
                        className="flex min-h-8 w-full items-center rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs outline-none transition-colors hover:bg-[var(--ui-control-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ring)] data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:font-medium data-[active=true]:text-primary"
                      >
                        <span className="truncate">{option.label}</span>
                      </button>
                    )
                  })}
                </div>
              ))}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
