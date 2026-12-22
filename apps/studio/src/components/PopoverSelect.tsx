import { useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { ChevronDown } from "lucide-react"

interface PopoverSelectProps {
  label: string
  /** Accessible name for the trigger, e.g. "Icon size". */
  ariaLabel: string
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
}

/**
 * Compact in-style selector: the trigger shows only the current value, no
 * chevron, and opens a popover directly below (centered under the trigger)
 * listing the available choices.
 */
export function PopoverSelect({ label, ariaLabel, value, options, onChange }: PopoverSelectProps) {
  const [open, setOpen] = useState(false)
  const current = options.find((option) => option.value === value) ?? options[0]
  return (
    <div className="grid gap-2">
      <span className="workbench-label">{label}</span>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          className="inline-flex min-h-9 min-w-24 items-center justify-center gap-1.5 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-1.5 text-xs font-medium outline-none transition-colors hover:bg-[var(--ui-control-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] data-[popup-open]:bg-[var(--ui-control-active-bg)]"
        >
          <span>{current?.label}</span>
          <ChevronDown data-select-chevron="" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="center" sideOffset={4} collisionPadding={8} className="isolate z-[75]">
            <Popover.Popup
              role="listbox"
              aria-label={label + " options"}
              className="min-w-28 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--popover)] p-1 text-popover-foreground shadow-[var(--shadow-md)] outline-none"
            >
              {options.map((option) => {
                const active = option.value === value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-active={active}
                    onClick={() => { onChange(option.value); setOpen(false) }}
                    className="flex min-h-8 w-full items-center justify-center rounded-[var(--ui-radius-control)] px-3 py-1.5 text-center text-xs outline-none transition-colors hover:bg-[var(--ui-control-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ring)] data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:font-medium data-[active=true]:text-primary"
                  >
                    {option.label}
                  </button>
                )
              })}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
