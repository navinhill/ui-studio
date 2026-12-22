import { useState } from "react"
import { Bell, Lock, Minus, Palette, Plus, ShieldAlert, User } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/bases/base/ui/alert-dialog"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Checkbox } from "@/registry/bases/base/ui/checkbox"
import { Input } from "@/registry/bases/base/ui/input"
import { Label } from "@/registry/bases/base/ui/label"
import { RadioGroup, RadioGroupItem } from "@/registry/bases/base/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Switch } from "@/registry/bases/base/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/bases/base/ui/tabs"

// 1. Form with Checkbox
export function FormWithCheckboxDemo() {
  const options = ["Design Tokens", "Charts", "Data Tables", "AI Components"] as const
  const [selected, setSelected] = useState<string[]>(["Design Tokens", "Data Tables"])
  const [saved, setSaved] = useState("")

  const toggle = (item: string) =>
    setSelected((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSaved(selected.join(", ") || "None")
      }}
      className="flex w-full max-w-md flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5"
    >
      <div>
        <h3 className="text-sm font-semibold">Registry Modules</h3>
        <p className="text-muted-foreground text-xs">Choose which modules to bundle in your export.</p>
      </div>
      <div className="grid gap-2.5">
        {options.map((item) => (
          <label key={item} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox checked={selected.includes(item)} onCheckedChange={() => toggle(item)} />
            <span>{item}</span>
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between pt-1">
        <Button type="submit" size="sm">Save selection</Button>
        {saved ? <span className="text-muted-foreground text-xs">Saved: {saved}</span> : null}
      </div>
    </form>
  )
}

// 2. Form with Mixed Controls
export function FormWithMixedControlsDemo() {
  const [name, setName] = useState("Navin Hill Studio")
  const [plan, setPlan] = useState("pro")
  const [autoInk, setAutoInk] = useState(true)
  const [newsletter, setNewsletter] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
      }}
      className="flex w-full max-w-md flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5"
    >
      <div className="grid gap-1.5">
        <Label htmlFor="mixed-name" className="text-xs">Workspace Name</Label>
        <Input id="mixed-name" value={name} onChange={(e) => setName(e.target.value)} className="h-9 text-xs" />
      </div>
      <div className="grid gap-1.5">
        <Label className="text-xs">Plan Tier</Label>
        <Select value={plan} onValueChange={(v) => v && setPlan(v)}>
          <SelectTrigger className="h-9 w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="pro">Pro Studio</SelectItem>
            <SelectItem value="enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between rounded-[var(--ui-radius-control)] border border-border px-3 py-2.5">
        <div>
          <div className="text-xs font-medium">Automatic WCAG Ink</div>
          <div className="text-muted-foreground text-[11px]">Keep text contrast ≥ 4.5:1 automatically</div>
        </div>
        <Switch checked={autoInk} onCheckedChange={setAutoInk} />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-xs">
        <Checkbox checked={newsletter} onCheckedChange={(c) => setNewsletter(Boolean(c))} />
        Send monthly release changelogs
      </label>
      <div className="flex items-center justify-between">
        <Button type="submit" size="sm">Update Workspace</Button>
        {submitted ? <Badge variant="secondary">Updated</Badge> : null}
      </div>
    </form>
  )
}

// 3. Form with Radio Buttons
export function FormWithRadioButtonsDemo() {
  const [cadence, setCadence] = useState("instant")
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <div>
        <h3 className="text-sm font-semibold">Release Notifications</h3>
        <p className="text-muted-foreground text-xs">Choose when registry updates trigger alerts.</p>
      </div>
      <RadioGroup value={cadence} onValueChange={(v) => setCadence(String(v))} className="grid gap-2.5">
        {[
          { id: "instant", label: "Instant webhooks", desc: "Immediate notification on publish" },
          { id: "daily", label: "Daily digest", desc: "Single morning summary" },
          { id: "none", label: "Muted", desc: "Check manually in studio" },
        ].map((opt) => (
          <label key={opt.id} className="flex cursor-pointer items-start gap-2.5 rounded-[var(--ui-radius-control)] border border-border p-3 hover:bg-[var(--ui-control-hover-bg)]">
            <RadioGroupItem value={opt.id} id={`radio-${opt.id}`} className="mt-0.5" />
            <div className="leading-tight">
              <div className="text-xs font-medium">{opt.label}</div>
              <div className="text-muted-foreground text-[11px]">{opt.desc}</div>
            </div>
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}

// 4. Form with Switch
export function FormWithSwitchDemo() {
  const [state, setState] = useState({ syncModes: true, reducedMotion: false, telemetry: true })
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <h3 className="text-sm font-semibold">Studio Preferences</h3>
      {[
        { key: "syncModes" as const, title: "Sync Light & Dark Hues", desc: "Mirror accent edits across both color modes" },
        { key: "reducedMotion" as const, title: "Reduced Motion Preview", desc: "Preview static transitions across components" },
        { key: "telemetry" as const, title: "Contrast Audit Badges", desc: "Show live WCAG pass/fail ratios in workbench" },
      ].map((item) => (
        <div key={item.key} className="flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] border border-border p-3">
          <div>
            <div className="text-xs font-medium">{item.title}</div>
            <div className="text-muted-foreground text-[11px]">{item.desc}</div>
          </div>
          <Switch
            checked={state[item.key]}
            onCheckedChange={(checked) => setState((prev) => ({ ...prev, [item.key]: checked }))}
          />
        </div>
      ))}
    </div>
  )
}

// 5. Controlled, Full-Width & Nested Tabs
export function TabsExamplesSuiteDemo() {
  const [controlled, setControlled] = useState("tokens")
  return (
    <div className="grid gap-6">
      {/* Controlled Tabs */}
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline">Controlled Tabs</Badge>
          <div className="flex gap-1">
            {["tokens", "layout", "export"].map((t) => (
              <Button key={t} size="sm" variant={controlled === t ? "default" : "ghost"} className="h-6 px-2 text-[11px] capitalize" onClick={() => setControlled(t)}>
                Jump: {t}
              </Button>
            ))}
          </div>
        </div>
        <Tabs value={controlled} onValueChange={(v) => setControlled(String(v))}>
          <TabsList>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>
          <TabsContent value="tokens" className="pt-2 text-xs text-muted-foreground">Controlled state: OKLCH palette &amp; typography scales.</TabsContent>
          <TabsContent value="layout" className="pt-2 text-xs text-muted-foreground">Controlled state: Shell regions, density, and floating surfaces.</TabsContent>
          <TabsContent value="export" className="pt-2 text-xs text-muted-foreground">Controlled state: Clean TSX, CSS, and open-code JSON outputs.</TabsContent>
        </Tabs>
      </div>

      {/* Full-Width Tabs */}
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">Full-Width Tabs</Badge>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-2 text-xs text-muted-foreground">Equal-width tab bar spanning 100% of container width.</TabsContent>
          <TabsContent value="analytics" className="pt-2 text-xs text-muted-foreground">Real-time chart metrics and export telemetry.</TabsContent>
          <TabsContent value="billing" className="pt-2 text-xs text-muted-foreground">Team seats, usage quotas, and invoices.</TabsContent>
        </Tabs>
      </div>

      {/* Nested Tabs */}
      <div className="space-y-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">Nested Tabs</Badge>
        <Tabs defaultValue="design" className="w-full">
          <TabsList>
            <TabsTrigger value="design">Design System</TabsTrigger>
            <TabsTrigger value="code">Code Output</TabsTrigger>
          </TabsList>
          <TabsContent value="design" className="mt-3 rounded-[var(--ui-radius-control)] border border-border p-3">
            <Tabs defaultValue="colors">
              <TabsList>
                <TabsTrigger value="colors">Colors</TabsTrigger>
                <TabsTrigger value="radii">Radii</TabsTrigger>
                <TabsTrigger value="type">Typography</TabsTrigger>
              </TabsList>
              <TabsContent value="colors" className="pt-2 text-xs text-muted-foreground">Nested sub-tab: OKLCH primaries, surfaces, and chart slots.</TabsContent>
              <TabsContent value="radii" className="pt-2 text-xs text-muted-foreground">Nested sub-tab: Shell / Panel / Control / Pill radius mapping.</TabsContent>
              <TabsContent value="type" className="pt-2 text-xs text-muted-foreground">Nested sub-tab: 43 bundled local variable fonts.</TabsContent>
            </Tabs>
          </TabsContent>
          <TabsContent value="code" className="mt-3 rounded-[var(--ui-radius-control)] border border-border p-3 text-xs text-muted-foreground">
            Outer Code tab content with independent inner tab history.
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

// 6. Accordion with Plus/Minus Toggle (Form + Icons)
export function PlusMinusAccordionsDemo() {
  const [openForm, setOpenForm] = useState<string>("profile")
  const [openIcon, setOpenIcon] = useState<string>("theme")

  const iconSections = [
    { id: "theme", title: "Parametric Theming", icon: Palette, body: "Every token derives from one OKLCH ThemeParams source with WCAG ink pairing." },
    { id: "security", title: "Access & SSO", icon: Lock, body: "Zero-trust Cloudflare Access seats and scoped API keys." },
    { id: "alerts", title: "Realtime Notifications", icon: Bell, body: "Instant webhooks for build completions and registry updates." },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Accordion Form with +/- */}
      <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="mb-3">Accordion Form (+/- Toggle)</Badge>
        <div className="divide-y divide-border rounded-[var(--ui-radius-control)] border border-border">
          {[
            { id: "profile", title: "1. Account Details", fields: ["Full Name", "Work Email"] },
            { id: "workspace", title: "2. Workspace Slug", fields: ["Organization", "Custom Domain"] },
          ].map((sec) => {
            const open = openForm === sec.id
            return (
              <div key={sec.id}>
                <button
                  type="button"
                  onClick={() => setOpenForm(open ? "" : sec.id)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold hover:bg-[var(--ui-control-hover-bg)]"
                >
                  <span>{sec.title}</span>
                  {open ? <Minus className="size-3.5 text-primary" /> : <Plus className="size-3.5 text-muted-foreground" />}
                </button>
                {open ? (
                  <div className="grid gap-2.5 px-4 pb-4">
                    {sec.fields.map((f) => (
                      <div key={f} className="grid gap-1">
                        <Label className="text-[11px]">{f}</Label>
                        <Input placeholder={f} className="h-8 text-xs" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      {/* Accordion with Icons + +/- */}
      <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="mb-3">Accordion with Icons (+/- Toggle)</Badge>
        <div className="divide-y divide-border rounded-[var(--ui-radius-control)] border border-border">
          {iconSections.map((sec) => {
            const open = openIcon === sec.id
            const Icon = sec.icon
            return (
              <div key={sec.id}>
                <button
                  type="button"
                  onClick={() => setOpenIcon(open ? "" : sec.id)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold hover:bg-[var(--ui-control-hover-bg)]"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="size-3.5 text-primary" />
                    {sec.title}
                  </span>
                  {open ? <Minus className="size-3.5 text-primary" /> : <Plus className="size-3.5 text-muted-foreground" />}
                </button>
                {open ? <p className="px-4 pb-3 text-xs leading-relaxed text-muted-foreground">{sec.body}</p> : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// 7. Alert Dialog Confirmation with Centered Icon
export function AlertDialogCenteredIconDemo() {
  const [status, setStatus] = useState("Idle")
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <div className="space-y-1">
        <div className="text-sm font-semibold">Confirmation Alert Dialog (Centered Icon)</div>
        <div className="text-muted-foreground text-xs">Status: <span className="font-mono text-foreground">{status}</span></div>
      </div>
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>
          Delete Project
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-sm text-center">
          <AlertDialogHeader className="items-center text-center">
            <div className="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
              <ShieldAlert className="size-6" />
            </div>
            <AlertDialogTitle className="text-center">Delete this workspace?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              This permanently removes all saved drafts, builder screens, and exported manifests.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel onClick={() => setStatus("Cancelled")}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setStatus("Confirmed deletion")}>
              <User className="mr-1.5 size-3.5" /> Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
