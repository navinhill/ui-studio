"use client"

import * as React from "react"
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type DropdownProps,
  type Locale,
} from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

function CalendarDropdown({
  value,
  onChange,
  options = [],
  disabled,
  "aria-label": ariaLabel,
}: DropdownProps) {
  const stringValue = value != null ? String(value) : ""
  const selectedOption = options.find((opt) => String(opt.value) === stringValue)

  const handleValueChange = (nextValue: string | null) => {
    if (nextValue == null || !onChange) return
    const syntheticEvent = {
      target: { value: nextValue },
      currentTarget: { value: nextValue },
    } as React.ChangeEvent<HTMLSelectElement>
    onChange(syntheticEvent)
  }

  return (
    <Select
      value={stringValue}
      onValueChange={handleValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        size="sm"
        aria-label={ariaLabel}
        className="cn-calendar-dropdown-trigger h-7 gap-1 rounded-[var(--ui-radius-control)] border-border bg-[var(--ui-control-bg)] px-2 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[var(--ui-control-hover-bg)] focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="truncate">{selectedOption?.label ?? stringValue}</span>
      </SelectTrigger>
      <SelectContent
        align="center"
        side="bottom"
        sideOffset={4}
        className="max-h-60 min-w-[5.25rem] border border-border bg-[var(--popover)] p-1 shadow-[var(--shadow-md)]"
      >
        {options.map((opt) => (
          <SelectItem
            key={opt.value}
            value={String(opt.value)}
            disabled={opt.disabled}
            className="text-xs tabular-nums"
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  startMonth,
  endMonth,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()
  const currentYear = new Date().getFullYear()
  const resolvedStartMonth =
    startMonth ?? (captionLayout !== "label" ? new Date(currentYear - 100, 0) : undefined)
  const resolvedEndMonth =
    endMonth ?? (captionLayout !== "label" ? new Date(currentYear + 15, 11) : undefined)

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      startMonth={resolvedStartMonth}
      endMonth={resolvedEndMonth}
      className={cn(
        "cn-calendar group/calendar bg-card text-card-foreground rounded-[var(--ui-radius-panel)] p-3 [--cell-radius:var(--ui-radius-control)] [--cell-size:--spacing(8)] in-data-[slot=card-content]:rounded-none in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:rounded-none in-data-[slot=popover-content]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-3", defaultClassNames.month),
        nav: cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "pointer-events-auto size-(--cell-size) rounded-[var(--ui-radius-control)] p-0 text-muted-foreground select-none hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-40",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "pointer-events-auto size-(--cell-size) rounded-[var(--ui-radius-control)] p-0 text-muted-foreground select-none hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-40",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "relative z-20 flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn("relative", defaultClassNames.dropdown_root),
        dropdown: cn("sr-only", defaultClassNames.dropdown),
        caption_label: cn(
          "font-medium tracking-tight text-foreground select-none",
          captionLayout === "label"
            ? "cn-calendar-caption text-sm"
            : "cn-calendar-caption-label flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 rounded-(--cell-radius) pb-1 text-center text-[0.75rem] font-medium text-muted-foreground select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-1 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.75rem] text-muted-foreground tabular-nums select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full p-0 text-center select-none",
          defaultClassNames.day
        ),
        range_start: cn(
          "relative isolate z-0 rounded-l-(--cell-radius) bg-[var(--ui-control-active-bg)]",
          defaultClassNames.range_start
        ),
        range_middle: cn(
          "rounded-none bg-[var(--ui-control-active-bg)] first:rounded-l-(--cell-radius) last:rounded-r-(--cell-radius)",
          defaultClassNames.range_middle
        ),
        range_end: cn(
          "relative isolate z-0 rounded-r-(--cell-radius) bg-[var(--ui-control-active-bg)]",
          defaultClassNames.range_end
        ),
        today: cn("text-foreground", defaultClassNames.today),
        outside: cn(
          "text-muted-foreground/55 aria-selected:text-muted-foreground/75",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground/40 opacity-45",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => (
          <div
            data-slot="calendar"
            ref={rootRef}
            className={cn(className)}
            {...props}
          />
        ),
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeft className={cn("cn-rtl-flip size-4", className)} {...props} />
            )
          }
          if (orientation === "right") {
            return (
              <ChevronRight className={cn("cn-rtl-flip size-4", className)} {...props} />
            )
          }
          return <ChevronDown className={cn("size-4", className)} {...props} />
        },
        Dropdown: CalendarDropdown,
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        WeekNumber: ({ children, ...props }) => (
          <td {...props}>
            <div className="flex size-(--cell-size) items-center justify-center text-center">
              {children}
            </div>
          </td>
        ),
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const isSelectedSingle =
    modifiers.selected &&
    !modifiers.range_start &&
    !modifiers.range_end &&
    !modifiers.range_middle
  const isTodayUnselected = Boolean(modifiers.today && !modifiers.selected)

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={isSelectedSingle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-today-unselected={isTodayUnselected || undefined}
      className={cn(
        "cn-calendar-day-button relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-0.5 rounded-(--cell-radius) border-0 text-[0.8125rem] leading-none font-normal tabular-nums shadow-none transition-colors",
        "hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground",
        "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-20 group-data-[focused=true]/day:ring-2 group-data-[focused=true]/day:ring-ring",
        "data-[today-unselected=true]:bg-[var(--ui-control-hover-bg)] data-[today-unselected=true]:font-semibold data-[today-unselected=true]:text-foreground data-[today-unselected=true]:ring-1 data-[today-unselected=true]:ring-inset data-[today-unselected=true]:ring-primary/50",
        "data-[selected-single=true]:bg-primary data-[selected-single=true]:font-medium data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:hover:bg-primary data-[selected-single=true]:hover:text-primary-foreground",
        "data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:font-medium data-[range-start=true]:text-primary-foreground data-[range-start=true]:hover:bg-primary data-[range-start=true]:hover:text-primary-foreground",
        "data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:font-medium data-[range-end=true]:text-primary-foreground data-[range-end=true]:hover:bg-primary data-[range-end=true]:hover:text-primary-foreground",
        "data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-transparent data-[range-middle=true]:text-foreground data-[range-middle=true]:hover:bg-[color-mix(in_oklab,var(--primary)_22%,transparent)] data-[range-middle=true]:hover:text-foreground",
        "[&>span]:text-[10px] [&>span]:opacity-75",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
