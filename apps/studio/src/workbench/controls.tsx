import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react"
import { Select } from "@base-ui/react/select"
import { ChevronDown } from "lucide-react"

import { formatRange, type RangeSpec } from "@navin_hill/ui-studio-theme"
import { CopyIconButton } from "../components/CopyIconButton"

const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:pointer-events-none disabled:opacity-50"

/** Quiet control button: selection chips, toggles and list rows. Consumes only control tokens. */
const workbenchButtonBase = "inline-flex min-h-9 items-center gap-2 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ui-control-hover-bg)] active:bg-[var(--ui-control-active-bg)] data-[active=true]:border-primary data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:text-primary " + focusRing
export const workbenchButtonClass = workbenchButtonBase + " justify-center"

/** Action button: accent fill with its own shaded hover and pressed states. */
const primaryButtonBase = "inline-flex min-h-9 items-center gap-2 rounded-[var(--ui-radius-control)] border border-transparent bg-[var(--ui-button-bg)] px-3 py-2 text-xs font-medium text-[var(--ui-button-foreground)] transition-colors hover:bg-[var(--ui-button-hover-bg)] active:bg-[var(--ui-button-active-bg)] data-[active=true]:bg-[var(--ui-button-active-bg)] " + focusRing
export const primaryButtonClass = primaryButtonBase + " justify-center"

interface WorkbenchButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "quiet" | "primary"
  align?: "center" | "start" | "between"
}

export function WorkbenchButton({ className = "", variant = "quiet", align = "center", ...props }: WorkbenchButtonProps) {
  const justify = align === "start" ? "justify-start" : align === "between" ? "justify-between" : "justify-center"
  const base = variant === "primary" ? primaryButtonBase : workbenchButtonBase
  return <button type="button" className={`${base} ${justify} ${className}`.trim()} {...props} />
}

interface SectionProps {
  title: string
  open: boolean
  onToggle: () => void
  onReset?: () => void
  actionLabel?: string
  children: ReactNode
}

export function Section({ title, open, onToggle, onReset, actionLabel = "Reset", children }: SectionProps) {
  return (
    <section className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)]" data-section={title}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-11 w-full items-center gap-3 border-b border-border px-3 py-3 text-left hover:bg-[var(--ui-control-hover-bg)] data-[open=false]:border-b-0"
        data-open={open}
      >
        <span className="workbench-label">{title}</span>
      </button>
      {open ? (
        <>
          <div className="grid min-w-0 grid-cols-1 gap-4 px-4 py-4 [&>*]:min-w-0">
            {children}
          </div>
          {onReset ? (
            <div className="flex min-h-7 items-center justify-end border-t border-border/70 bg-[var(--ui-card-section-subtle-bg)]/50 px-3 py-1">
              <button
                type="button"
                onClick={onReset}
                aria-label={actionLabel + " " + title}
                className={"rounded-[var(--ui-radius-control)] px-2 py-0.5 text-[10.5px] font-medium leading-4 text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground " + focusRing}
              >
                {actionLabel}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  )
}

interface RangeFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  label: string
  value: number
  onChange: (value: number) => void
  formatValue?: (value: number) => string
}

export function RangeField({ label, value, onChange, formatValue = String, ...props }: RangeFieldProps) {
  const id = useId()
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="workbench-label">{label}</label>
        <output htmlFor={id} className="workbench-value">{formatValue(value)}</output>
      </div>
      <input
        {...props}
        id={id}
        aria-label={label}
        className="workbench-range"
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </div>
  )
}

export function MappedRangeField({ label, value, spec, onChange }: { label: string; value: number; spec: RangeSpec; onChange: (value: number) => void }) {
  return <RangeField label={label} value={value} min={spec.min} max={spec.max} step={spec.step} onChange={onChange} formatValue={(next) => formatRange(next, spec)} />
}

interface SelectFieldProps {
  label: string
  value: string
  options: { value: string; label: string }[]
  onValueChange: (value: string) => void
}

const EMPTY_OPTION = "__empty__"

/** Themed listbox. The native select popup cannot use our tokens, so this is Base UI. */
export function SelectField({ label, value, options, onValueChange }: SelectFieldProps) {
  const encoded = options.map((option) => ({
    value: option.value === "" ? EMPTY_OPTION : option.value,
    label: option.label,
  }))
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2">
      <span className="workbench-label">{label}</span>
      <Select.Root
        value={value === "" ? EMPTY_OPTION : value}
        onValueChange={(next) => onValueChange(next === EMPTY_OPTION ? "" : String(next))}
        items={encoded}
      >
        <Select.Trigger
          aria-label={label}
          className="flex min-h-9 w-full min-w-0 items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-2 text-left text-xs font-medium outline-none transition-colors hover:bg-[var(--ui-control-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] data-[popup-open]:bg-[var(--ui-control-active-bg)]"
        >
          <Select.Value className="truncate" />
          <ChevronDown data-select-chevron="" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner side="bottom" sideOffset={4} align="start" alignItemWithTrigger={false} collisionPadding={8} className="z-[75]">
            <Select.Popup className="max-h-[min(22rem,var(--available-height))] min-w-(--anchor-width) overflow-y-auto overscroll-contain rounded-[var(--ui-radius-panel)] border border-border bg-[var(--popover)] p-1 shadow-[var(--shadow-md)]">
              <Select.List>
                {encoded.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    className="flex min-h-8 cursor-default items-center justify-between gap-3 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs outline-none select-none data-[highlighted]:bg-[var(--ui-control-hover-bg)] data-[selected]:font-medium data-[selected]:text-primary"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}

interface SegmentedFieldProps {
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
  disabled?: boolean
}

/** Two-or-more option segmented control using quiet control tokens. */
export function SegmentedField({ label, value, options, onChange, disabled = false }: SegmentedFieldProps) {
  const id = useId()
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2" role="group" aria-labelledby={id} data-disabled={disabled || undefined}>
      <span id={id} className="workbench-label">{label}</span>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-card-section-subtle-bg)] p-1">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              aria-label={label + ": " + option.label}
              data-active={active}
              onClick={() => onChange(option.value)}
              className={"inline-flex min-h-8 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] border border-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-[active=true]:border-border data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:text-primary " + focusRing}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Swatch({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-[var(--ui-radius-panel)] border border-border p-2" data-swatch={label}>
      <div className="flex items-center justify-between gap-1">
        <div className="workbench-label min-w-0 truncate text-[8.5px] tracking-[0.04em]" title={label}>{label}</div>
        <CopyIconButton label={"Copy " + label} value={value} className="-my-1 -mr-1 size-6" />
      </div>
      <div className="mt-1.5 h-10 w-full rounded-[var(--ui-radius-control)] border border-border" style={{ background: value }} />
      <div className="mt-1.5 break-all font-mono text-[9.5px] leading-4 text-foreground/60">{value}</div>
    </div>
  )
}

interface SwitchProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
  disabled?: boolean
}

/** Compact labelled switch row used for workbench preferences. */
export function SwitchField({ label, checked, onChange, className = "", disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={"flex min-h-9 w-full items-center justify-between gap-3 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-2 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)] disabled:pointer-events-none disabled:opacity-60 " + focusRing + " " + className}
    >
      <span className="min-w-0">
        <span className="block text-xs font-medium">{label}</span>
      </span>
      <span
        aria-hidden="true"
        data-on={checked}
        className="relative h-5 w-9 shrink-0 rounded-[var(--ui-radius-pill)] border border-border bg-[var(--ui-surface)] transition-colors data-[on=true]:border-primary data-[on=true]:bg-[var(--ui-button-bg)]"
      >
        <span className="absolute top-1/2 left-0.5 size-3.5 -translate-y-1/2 rounded-[var(--ui-radius-pill)] bg-[var(--muted-foreground)] transition-transform data-[on=true]:translate-x-4 data-[on=true]:bg-[var(--ui-button-foreground)]" data-on={checked} />
      </span>
    </button>
  )
}

export function CodePreview({ value, copyLabel = "Copy code" }: { value: string; copyLabel?: string }) {
  return (
    <div className="relative min-w-0 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-subtle-bg)]">
      <CopyIconButton label={copyLabel} value={value} className="absolute top-1.5 right-1.5 z-10" />
      <pre className="max-h-72 overflow-auto p-3 pr-11 font-mono text-[11px] leading-5 text-muted-foreground"><code>{value}</code></pre>
    </div>
  )
}
