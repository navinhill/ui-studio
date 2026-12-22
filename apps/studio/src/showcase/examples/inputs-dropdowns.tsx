import { useState } from "react"
import {
  Calendar,
  Code2,
  CreditCard,
  Eye,
  EyeOff,
  Heading1,
  Heading2,
  List,
  LogOut,
  Minus,
  Phone,
  Plus,
  Quote,
  Settings,
  Sparkles,
  Type,
  User,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/registry/bases/base/ui/avatar"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/registry/bases/base/ui/dropdown-menu"
import { Input } from "@/registry/bases/base/ui/input"
import { Label } from "@/registry/bases/base/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"

// 1. Account Settings Dropdown
export function AccountSettingsDropdownDemo() {
  const [lastAction, setLastAction] = useState("Ready")
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <div className="space-y-1">
        <div className="text-sm font-semibold">Account Settings Dropdown</div>
        <div className="text-muted-foreground text-xs">Last selected: <span className="font-mono text-foreground">{lastAction}</span></div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="inline-flex items-center gap-2.5 rounded-[var(--ui-radius-control)] border border-border bg-background px-3 py-1.5 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)]"
            />
          }
        >
          <Avatar className="size-7">
            <AvatarFallback className="text-xs">NH</AvatarFallback>
          </Avatar>
          <div className="leading-tight">
            <div className="text-xs font-semibold">James Navin Hill</div>
            <div className="text-muted-foreground text-[10px]">james@navinhill.com</div>
          </div>
          <Badge variant="secondary" className="text-[10px]">Pro</Badge>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-xs">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setLastAction("Profile")}>
              <User className="mr-2 size-3.5" /> Profile <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLastAction("Billing")}>
              <CreditCard className="mr-2 size-3.5" /> Billing <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLastAction("Settings")}>
              <Settings className="mr-2 size-3.5" /> Settings <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setLastAction("Signed out")} className="text-destructive">
              <LogOut className="mr-2 size-3.5" /> Sign out <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// 2. Block Type Selector Dropdown
const BLOCK_TYPES = [
  { id: "paragraph", label: "Paragraph", desc: "Plain body text", icon: Type },
  { id: "h1", label: "Heading 1", desc: "Large section heading", icon: Heading1 },
  { id: "h2", label: "Heading 2", desc: "Medium subsection heading", icon: Heading2 },
  { id: "list", label: "Bullet List", desc: "Unordered list items", icon: List },
  { id: "quote", label: "Blockquote", desc: "Highlighted pull quote", icon: Quote },
  { id: "code", label: "Code Block", desc: "Monospace syntax snippet", icon: Code2 },
  { id: "callout", label: "Callout", desc: "Emphasized notice box", icon: Sparkles },
] as const

export function BlockTypeSelectorDropdownDemo() {
  const [selected, setSelected] = useState<(typeof BLOCK_TYPES)[number]>(BLOCK_TYPES[1]!)
  const CurrentIcon = selected.icon

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <div className="space-y-1">
        <div className="text-sm font-semibold">Block Type Selector</div>
        <div className="text-muted-foreground text-xs">{selected.desc}</div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="gap-2 text-xs" />}>
          <CurrentIcon className="size-3.5 text-primary" />
          {selected.label}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-xs text-muted-foreground">Turn into</DropdownMenuLabel>
            {BLOCK_TYPES.map((bt) => {
              const Icon = bt.icon
              return (
                <DropdownMenuItem key={bt.id} onClick={() => setSelected(bt)} className="flex items-start gap-2.5 py-2">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded border border-border bg-background">
                    <Icon className="size-3.5 text-primary" />
                  </span>
                  <div className="leading-tight">
                    <div className="text-xs font-medium">{bt.label}</div>
                    <div className="text-muted-foreground text-[10px]">{bt.desc}</div>
                  </div>
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// 3. Date Input
export function DateInputDemo() {
  const [date, setDate] = useState("2026-12-22")
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <Label htmlFor="studio-date-input" className="text-xs font-medium">Launch Date</Label>
      <div className="relative">
        <Calendar className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
        <Input
          id="studio-date-input"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="pl-9 text-xs"
        />
      </div>
      <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground">
        <span>ISO: <code className="font-mono text-foreground">{date || "—"}</code></span>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => setDate("2026-12-22")}>Today</Button>
          <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => setDate("2027-01-01")}>New Year</Button>
        </div>
      </div>
    </div>
  )
}

// 4. Password Input with Toggle
export function PasswordInputWithToggleDemo() {
  const [visible, setVisible] = useState(false)
  const [value, setValue] = useState("NavinHill#2026!")
  const score = (value.length >= 8 ? 1 : 0) + (/[A-Z]/.test(value) ? 1 : 0) + (/\d/.test(value) ? 1 : 0) + (/[^A-Za-z0-9]/.test(value) ? 1 : 0)
  const label = score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong"

  return (
    <div className="flex w-full max-w-sm flex-col gap-2.5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <Label htmlFor="studio-password-input" className="text-xs font-medium">Workspace Password</Label>
      <div className="relative">
        <Input
          id="studio-password-input"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="pr-9 text-xs"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((v) => !v)}
          className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ background: step <= score ? "var(--primary)" : "var(--muted)" }}
          />
        ))}
        <span className="ml-1 font-mono text-[10px] text-muted-foreground">{label}</span>
      </div>
    </div>
  )
}

// 5. Number Input with Controls
export function NumberInputWithControlsDemo() {
  const [count, setCount] = useState(12)
  const min = 1
  const max = 48
  return (
    <div className="flex w-full max-w-xs flex-col gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <Label htmlFor="studio-number-input" className="text-xs font-medium">Grid Columns (1–48)</Label>
      <div className="flex items-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Decrease"
          onClick={() => setCount((c) => Math.max(min, c - 1))}
          disabled={count <= min}
          className="h-9 rounded-r-none px-2.5"
        >
          <Minus className="size-3.5" />
        </Button>
        <Input
          id="studio-number-input"
          type="number"
          min={min}
          max={max}
          value={count}
          onChange={(e) => setCount(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
          className="h-9 rounded-none border-x-0 text-center font-mono text-xs tabular-nums"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Increase"
          onClick={() => setCount((c) => Math.min(max, c + 1))}
          disabled={count >= max}
          className="h-9 rounded-l-none px-2.5"
        >
          <Plus className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}

// 6. Phone Input
const COUNTRIES = [
  { code: "US", dial: "+1", label: "US +1" },
  { code: "UK", dial: "+44", label: "UK +44" },
  { code: "CA", dial: "+1", label: "CA +1" },
  { code: "DE", dial: "+49", label: "DE +49" },
  { code: "JP", dial: "+81", label: "JP +81" },
] as const

export function PhoneInputDemo() {
  const [country, setCountry] = useState("US")
  const [digits, setDigits] = useState("4155550192")
  const formatted = digits.replace(/\D/g, "").slice(0, 10).replace(/(\d{3})(\d{3})(\d{0,4})/, (_, a, b, c) => (c ? `(${a}) ${b}-${c}` : b ? `(${a}) ${b}` : a))
  const dial = COUNTRIES.find((c) => c.code === country)?.dial ?? "+1"

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <Label htmlFor="studio-phone-input" className="text-xs font-medium">Phone Number</Label>
      <div className="flex gap-2">
        <Select value={country} onValueChange={(v) => v && setCountry(v)}>
          <SelectTrigger className="h-9 w-24 text-xs" aria-label="Country code">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Phone className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
          <Input
            id="studio-phone-input"
            type="tel"
            value={formatted}
            onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="(415) 555-0192"
            className="h-9 pl-9 font-mono text-xs"
          />
        </div>
      </div>
      <div className="text-muted-foreground font-mono text-[11px]">E.164: {dial}{digits}</div>
    </div>
  )
}
