"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, X } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

/**
 * Parses a Date or local ISO calendar string ("YYYY-MM-DD") without UTC day drift.
 */
export function parseDateValue(value: Date | string | undefined): Date | undefined {
  if (!value) return undefined
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (iso) {
    const year = Number(iso[1])
    const month = Number(iso[2]) - 1
    const day = Number(iso[3])
    const local = new Date(year, month, day)
    return local.getFullYear() === year && local.getMonth() === month && local.getDate() === day
      ? local
      : undefined
  }
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

/**
 * Formats a Date into a local ISO calendar date string ("YYYY-MM-DD").
 */
export function formatIsoDate(date: Date | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return ""
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export interface DatePickerProps {
  id?: string
  value?: Date | string
  defaultValue?: Date | string
  onChange?: (date: Date | undefined) => void
  onValueChange?: (isoDate: string) => void
  placeholder?: string
  formatString?: string
  captionLayout?: React.ComponentProps<typeof Calendar>["captionLayout"]
  startMonth?: Date
  endMonth?: Date
  disabled?: boolean
  clearable?: boolean
  size?: "sm" | "default"
  align?: "start" | "center" | "end"
  side?: "top" | "bottom" | "left" | "right"
  className?: string
  popoverClassName?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}

export function DatePicker({
  id,
  value,
  defaultValue,
  onChange,
  onValueChange,
  placeholder = "Pick a date",
  formatString = "MMM d, yyyy",
  captionLayout = "dropdown",
  startMonth,
  endMonth,
  disabled = false,
  clearable = false,
  size = "default",
  align = "start",
  side = "bottom",
  className,
  popoverClassName,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: DatePickerProps) {
  const isControlled = value !== undefined
  const [uncontrolled, setUncontrolled] = React.useState<Date | undefined>(() =>
    parseDateValue(defaultValue)
  )
  const selected = isControlled ? parseDateValue(value) : uncontrolled
  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState<Date | undefined>(selected)

  React.useEffect(() => {
    if (selected) setMonth(selected)
  }, [selected?.getTime()])

  const commit = (next: Date | undefined) => {
    if (!isControlled) setUncontrolled(next)
    onChange?.(next)
    onValueChange?.(formatIsoDate(next))
  }

  const showClear = clearable && Boolean(selected) && !disabled

  return (
    <div data-slot="date-picker" className="relative flex w-full items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              aria-label={ariaLabel}
              aria-invalid={ariaInvalid}
              data-slot="date-picker-trigger"
              data-empty={!selected}
              className={cn(
                "w-full justify-start gap-2 rounded-[var(--ui-radius-control)] border-input bg-transparent px-2.5 font-normal text-foreground tabular-nums shadow-none transition-colors dark:bg-input/30",
                "hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground",
                "data-[empty=true]:text-muted-foreground",
                "data-[popup-open]:border-ring data-[popup-open]:ring-[3px] data-[popup-open]:ring-ring/50",
                size === "sm" ? "h-8 text-xs" : "h-9 text-sm",
                showClear && "pr-8",
                className
              )}
            />
          }
        >
          <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">
            {selected ? format(selected, formatString) : placeholder}
          </span>
        </PopoverTrigger>
        <PopoverContent
          align={align}
          side={side}
          sideOffset={6}
          className={cn("w-auto overflow-hidden p-0", popoverClassName)}
        >
          <Calendar
            mode="single"
            selected={selected}
            month={month}
            onMonthChange={setMonth}
            captionLayout={captionLayout}
            startMonth={startMonth}
            endMonth={endMonth}
            onSelect={(next) => {
              commit(next)
              if (next) setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {showClear ? (
        <button
          type="button"
          aria-label="Clear date"
          title="Clear"
          onClick={() => commit(undefined)}
          className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground absolute right-1.5 inline-flex size-5 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors"
        >
          <X className="size-3" />
        </button>
      ) : null}
    </div>
  )
}

export interface DateRangePickerProps {
  id?: string
  value?: DateRange
  defaultValue?: DateRange
  onChange?: (range: DateRange | undefined) => void
  placeholder?: string
  formatString?: string
  numberOfMonths?: number
  captionLayout?: React.ComponentProps<typeof Calendar>["captionLayout"]
  disabled?: boolean
  clearable?: boolean
  size?: "sm" | "default"
  align?: "start" | "center" | "end"
  side?: "top" | "bottom" | "left" | "right"
  className?: string
  popoverClassName?: string
  "aria-label"?: string
}

export function DateRangePicker({
  id,
  value,
  defaultValue,
  onChange,
  placeholder = "Pick a date range",
  formatString = "MMM d, yyyy",
  numberOfMonths = 2,
  captionLayout = "label",
  disabled = false,
  clearable = false,
  size = "default",
  align = "start",
  side = "bottom",
  className,
  popoverClassName,
  "aria-label": ariaLabel,
}: DateRangePickerProps) {
  const isControlled = value !== undefined
  const [uncontrolled, setUncontrolled] = React.useState<DateRange | undefined>(defaultValue)
  const selected = isControlled ? value : uncontrolled
  const [open, setOpen] = React.useState(false)

  const commit = (next: DateRange | undefined) => {
    if (!isControlled) setUncontrolled(next)
    onChange?.(next)
  }

  const label = selected?.from
    ? selected.to
      ? `${format(selected.from, formatString)} – ${format(selected.to, formatString)}`
      : format(selected.from, formatString)
    : placeholder

  const showClear = clearable && Boolean(selected?.from) && !disabled

  return (
    <div data-slot="date-range-picker" className="relative flex w-full items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              aria-label={ariaLabel}
              data-slot="date-picker-trigger"
              data-empty={!selected?.from}
              className={cn(
                "w-full justify-start gap-2 rounded-[var(--ui-radius-control)] border-input bg-transparent px-2.5 font-normal text-foreground tabular-nums shadow-none transition-colors dark:bg-input/30",
                "hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground",
                "data-[empty=true]:text-muted-foreground",
                "data-[popup-open]:border-ring data-[popup-open]:ring-[3px] data-[popup-open]:ring-ring/50",
                size === "sm" ? "h-8 text-xs" : "h-9 text-sm",
                showClear && "pr-8",
                className
              )}
            />
          }
        >
          <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </PopoverTrigger>
        <PopoverContent
          align={align}
          side={side}
          sideOffset={6}
          className={cn("w-auto overflow-hidden p-0", popoverClassName)}
        >
          <Calendar
            mode="range"
            defaultMonth={selected?.from}
            selected={selected}
            onSelect={commit}
            numberOfMonths={numberOfMonths}
            captionLayout={captionLayout}
          />
        </PopoverContent>
      </Popover>
      {showClear ? (
        <button
          type="button"
          aria-label="Clear date range"
          title="Clear"
          onClick={() => commit(undefined)}
          className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground absolute right-1.5 inline-flex size-5 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors"
        >
          <X className="size-3" />
        </button>
      ) : null}
    </div>
  )
}
