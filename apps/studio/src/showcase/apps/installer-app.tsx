import { useMemo, useRef, useState } from "react"
import { Check, Copy, RotateCcw, Trash2, X } from "lucide-react"
import {
  ARCHETYPES,
  CAPABILITY_PORTS,
  DOMAIN_STUDIOS,
  HORIZONTAL_APPS,
  MODE_PRESETS,
  applyArchetypeDefaults,
  capabilityEnvRequirements,
  getApp,
  getArchetype,
  getCapabilityAdapter,
  getCapabilityPort,
  getDomainStudio,
  getSiteTemplate,
  installFlowIssues,
  planPackages,
  renderEnvExample,
  renderNavinConfigSource,
  resolveCapabilities,
  resolveProjectApps,
  setCapability,
  templatesForArchetype,
  type NavinArchetype,
  type NavinAuthoring,
  type NavinCapabilityFallback,
  type NavinCapabilityId,
  type NavinCapabilityScope,
  type NavinCapabilityState,
  type NavinConfig,
  type NavinMode,
  type ResolvedCapability,
} from "@navin_hill/contracts"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

const AUTHORING_OPTIONS: readonly { value: NavinAuthoring; label: string }[] = [
  { value: "bundled", label: "Bundled" },
  { value: "dev-only", label: "Dev only" },
  { value: "stripped", label: "Stripped" },
]
const MODE_OPTIONS: readonly { value: NavinMode; label: string }[] = [
  { value: "browser", label: "Browser" },
  { value: "local", label: "Local" },
  { value: "cloud", label: "Cloud" },
  { value: "static", label: "Static" },
  { value: "hybrid", label: "Hybrid" },
]
const STATE_OPTIONS: readonly { value: NavinCapabilityState; label: string }[] = [
  { value: "absent", label: "Absent" },
  { value: "staged", label: "Staged" },
  { value: "enabled", label: "Enabled" },
]
const FALLBACK_OPTIONS: readonly { value: NavinCapabilityFallback; label: string }[] = [
  { value: "mock", label: "Mock" },
  { value: "hidden", label: "Hidden" },
]
const SCOPE_OPTIONS: readonly { value: NavinCapabilityScope; label: string }[] = [
  { value: "per-profile", label: "Per-profile" },
  { value: "shared", label: "Shared control plane" },
]

type CodeTab = "config" | "env" | "packages" | "preflight"

const CODE_TABS: readonly { id: CodeTab; label: string; description: string }[] = [
  { id: "config", label: "navinhill.config.ts", description: "Deterministic project config emitted by navin init and the CLI lifecycle commands." },
  { id: "env", label: ".env.example", description: "Environment keys required by each adapter, with staged keys commented out until promoted." },
  { id: "packages", label: "Packages", description: "Workspace package plan grouped by capability port, plus the equivalent navin init command." },
  { id: "preflight", label: "Preflight", description: "Doctor checks for adapter compatibility, capability dependencies and missing environment keys." },
]

function initialState(): NavinConfig {
  const archetype = getArchetype("studio")
  return applyArchetypeDefaults(MODE_PRESETS[archetype?.defaultMode ?? "local"], "studio", { name: "wedding-studio" })
}

function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "my-project"
}

function stateBadgeClass(state: NavinCapabilityState): string {
  if (state === "enabled") return "border-primary/40 bg-primary/10 text-primary"
  if (state === "staged") return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
  return "border-border text-muted-foreground"
}

function capabilitySummary(capability: ResolvedCapability): string {
  if (capability.state === "absent") return "Not installed"
  if (capability.state === "staged") {
    return `${capability.adapterLabel} · ${capability.fallback === "mock" ? "mock fallback" : "hidden"}`
  }
  return capability.adapterLabel
}

function buildCliCommand(config: NavinConfig): string {
  const parts = ["navin init", slugify(config.name ?? "my-project"), "--archetype", config.archetype ?? "apps"]
  if (config.flavor) parts.push("--flavor", config.flavor)
  if (config.studio) parts.push("--studio", config.studio)
  if (config.ui?.template) parts.push("--template", config.ui.template)
  if (config.ui?.theme) parts.push("--theme", config.ui.theme)
  if (config.authoring) parts.push("--authoring", config.authoring)
  if (config.mode) parts.push("--mode", config.mode)
  if (config.apps?.length) parts.push("--apps", config.apps.join(","))
  const resolved = resolveCapabilities(config)
  for (const port of CAPABILITY_PORTS) {
    const capability = resolved[port.id]
    if (capability.state === "absent") continue
    const value =
      capability.state === "staged"
        ? `${capability.state}:${capability.adapter}:${capability.fallback}`
        : `${capability.state}:${capability.adapter}`
    const scope = capability.scope === "shared" ? "@shared" : ""
    parts.push("--capability", `${port.id}=${value}${scope}`)
  }
  return parts.join(" ")
}

interface PreflightItem {
  severity: "error" | "warning" | "ok"
  label: string
  detail: string
}

function buildPreflight(config: NavinConfig): PreflightItem[] {
  const resolved = resolveCapabilities(config)
  const items: PreflightItem[] = []
  for (const issue of installFlowIssues(config)) {
    items.push({ severity: issue.severity === "error" ? "error" : "warning", label: issue.path, detail: issue.message })
  }
  for (const port of CAPABILITY_PORTS) {
    const capability = resolved[port.id]
    if (capability.state === "absent") continue
    const adapter = getCapabilityAdapter(port, capability.adapter)
    if (capability.state === "enabled") {
      for (const requirement of capabilityEnvRequirements(port.id, capability.adapter)) {
        items.push({
          severity: "warning",
          label: `${port.label} · ${requirement.label}`,
          detail: `Set ${requirement.keys.join(requirement.mode === "any" ? " or " : ", ")} in .env before deploying.`,
        })
      }
      if (adapter?.note) items.push({ severity: "warning", label: port.label, detail: adapter.note })
    } else {
      const fallback = capability.fallback === "mock" ? port.mock?.label : port.hidden?.label
      items.push({
        severity: "ok",
        label: port.label,
        detail: `Staged: ${fallback ?? capability.fallback} serves requests until "navin enable ${port.id}".`,
      })
    }
  }
  return items
}

function Pills<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="workbench-label text-muted-foreground w-20 shrink-0 text-[10px]">{label}</span>
      <div
        className="border-border bg-card inline-flex flex-wrap items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
        role="group"
        aria-label={label}
      >
        {options.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="xs"
            variant={value === option.value ? "default" : "ghost"}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className="rounded-[calc(var(--ui-radius-control)-2px)]"
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

function FieldLabel({ children }: { children: string }) {
  return <span className="workbench-label text-muted-foreground text-[10px]">{children}</span>
}

export function InstallerApp() {
  const [config, setConfig] = useState<NavinConfig>(initialState)
  const [activeId, setActiveId] = useState<NavinCapabilityId | null>(null)
  const [codeTab, setCodeTab] = useState<CodeTab>("config")
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const archetype = useMemo(() => getArchetype(config.archetype ?? "apps"), [config.archetype])
  const compatibleTemplates = useMemo(() => templatesForArchetype(config.archetype ?? "apps"), [config.archetype])
  const resolved = useMemo(() => resolveCapabilities(config), [config])
  const projectApps = useMemo(() => resolveProjectApps(config), [config])
  const packagePlan = useMemo(() => planPackages(config), [config])
  const preflight = useMemo(() => buildPreflight(config), [config])
  const configSource = useMemo(() => renderNavinConfigSource(config), [config])
  const envSource = useMemo(() => renderEnvExample(config), [config])
  const cliCommand = useMemo(() => buildCliCommand(config), [config])

  const counts = useMemo(() => {
    const tally = { enabled: 0, staged: 0, absent: 0 }
    for (const port of CAPABILITY_PORTS) tally[resolved[port.id].state] += 1
    return tally
  }, [resolved])

  const activePort = activeId ? getCapabilityPort(activeId) : undefined
  const activeCapability = activeId ? resolved[activeId] : undefined
  const activeAdapter = activePort && activeCapability ? getCapabilityAdapter(activePort, activeCapability.adapter) : undefined
  const errorCount = preflight.filter((item) => item.severity === "error").length
  const warningCount = preflight.filter((item) => item.severity === "warning").length

  const chooseArchetype = (next: NavinArchetype) => {
    const definition = getArchetype(next)
    if (!definition) return
    setConfig(applyArchetypeDefaults(MODE_PRESETS[definition.defaultMode], next, { name: config.name }))
    setActiveId(null)
  }

  const chooseMode = (mode: NavinMode) => {
    if (mode === config.mode || !config.archetype) return
    setConfig(
      applyArchetypeDefaults(MODE_PRESETS[mode], config.archetype, {
        name: config.name,
        flavor: config.flavor,
        studio: config.studio,
        apps: config.apps,
        authoring: config.authoring,
        template: config.ui?.template,
        theme: config.ui?.theme,
      }),
    )
  }

  const chooseFlavor = (flavor: string) => {
    if (!archetype) return
    const definition = archetype.flavors.find((entry) => entry.id === flavor)
    const template = definition?.template
    setConfig((current) => ({
      ...current,
      flavor,
      ...(template
        ? { ui: { ...current.ui, template, theme: getSiteTemplate(template)?.suggestedPreset ?? current.ui?.theme } }
        : {}),
    }))
  }

  const chooseStudio = (studioId: string) => {
    const studio = getDomainStudio(studioId)
    if (!studio) return
    setConfig((current) => ({
      ...current,
      studio: studio.id,
      authoring: current.authoring ?? studio.defaultAuthoring,
      ui: { ...current.ui, theme: studio.defaultTheme },
    }))
  }

  const chooseTemplate = (template: string | undefined) => {
    setConfig((current) => {
      if (!template) {
        const nextUi = { ...current.ui }
        delete nextUi.template
        return { ...current, ui: nextUi }
      }
      return {
        ...current,
        ui: { ...current.ui, template, theme: getSiteTemplate(template)?.suggestedPreset ?? current.ui?.theme },
      }
    })
  }

  const toggleApp = (appId: string) => {
    setConfig((current) => {
      const apps = current.apps ?? []
      return { ...current, apps: apps.includes(appId) ? apps.filter((id) => id !== appId) : [...apps, appId] }
    })
  }

  const updateCapability = (id: NavinCapabilityId, patch: { state?: NavinCapabilityState; adapter?: string; scope?: NavinCapabilityScope; fallback?: NavinCapabilityFallback }) => {
    setConfig((current) => setCapability(current, id, patch))
  }

  const selectCapability = (id: NavinCapabilityId) => {
    setActiveId((current) => (current === id ? current : id))
    const capability = resolved[id]
    if (capability.state === "absent") {
      setConfig((current) => setCapability(current, id, { state: "staged" }))
    }
  }

  const removeCapability = (id: NavinCapabilityId) => {
    setConfig((current) => setCapability(current, id, { state: "absent" }))
  }

  const reset = () => {
    setConfig(initialState())
    setActiveId(null)
    setCodeTab("config")
  }

  const copyPayload =
    codeTab === "config"
      ? configSource
      : codeTab === "env"
        ? envSource
        : codeTab === "packages"
          ? [cliCommand, "", ...packagePlan.map((entry) => `${entry.port}: ${entry.packages.join(", ")}`)].join("\n")
          : preflight.map((item) => `[${item.severity}] ${item.label}: ${item.detail}`).join("\n")

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyPayload)
      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable in sandboxed frames.
    }
  }

  const studioDefinition = config.studio ? getDomainStudio(config.studio) : undefined

  return (
    <div className="bg-background flex w-full flex-col gap-5 p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">Project Installer</h2>
          <p className="text-muted-foreground text-xs">
            Compose an archetype, apps and capability ports, then inspect the exact config, env and preflight output.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="outline" className="font-mono text-[10px]">{slugify(config.name ?? "my-project")}</Badge>
          <Button type="button" size="icon-sm" variant="ghost" aria-label="Reset installer" title="Reset" onClick={reset}>
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </header>

      <section className="flex flex-col gap-2" aria-label="Archetype">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">1 · Archetype</h3>
          <FieldLabel>{`${config.mode} mode`}</FieldLabel>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {ARCHETYPES.map((entry) => {
            const active = entry.id === config.archetype
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => chooseArchetype(entry.id)}
                aria-pressed={active}
                className={cn(
                  "rounded-[var(--ui-radius-control)] border p-3 text-left transition-colors",
                  active
                    ? "border-primary bg-[var(--ui-control-active-bg)]"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{entry.label}</span>
                  {active ? <Check className="text-primary size-3.5" /> : null}
                </div>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{entry.description}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-label="Project shape">
        <h3 className="text-sm font-medium">2 · Project shape</h3>
        <Card className="gap-3 p-4">
          <Pills label="Mode" value={config.mode} options={MODE_OPTIONS} onChange={chooseMode} />
          {archetype && archetype.flavors.length > 1 ? (
            <Pills
              label="Flavor"
              value={config.flavor ?? archetype.defaultFlavor}
              options={archetype.flavors.map((flavor) => ({ value: flavor.id, label: flavor.label }))}
              onChange={chooseFlavor}
            />
          ) : null}
          {config.archetype === "studio" ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="workbench-label text-muted-foreground w-20 shrink-0 text-[10px]">Domain studio</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Domain studio">
                {DOMAIN_STUDIOS.map((studio) => {
                  const active = studio.id === config.studio
                  return (
                    <Button
                      key={studio.id}
                      type="button"
                      size="xs"
                      variant={active ? "default" : "outline"}
                      aria-pressed={active}
                      onClick={() => chooseStudio(studio.id)}
                    >
                      {studio.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          ) : null}
          {compatibleTemplates.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="workbench-label text-muted-foreground w-20 shrink-0 text-[10px]">Template</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Template">
                {config.archetype !== "website" ? (
                  <Button
                    type="button"
                    size="xs"
                    variant={!config.ui?.template ? "default" : "outline"}
                    aria-pressed={!config.ui?.template}
                    onClick={() => chooseTemplate(undefined)}
                  >
                    None
                  </Button>
                ) : null}
                {compatibleTemplates.map((entry) => {
                  const active = config.ui?.template === entry.slug
                  return (
                    <Button
                      key={entry.slug}
                      type="button"
                      size="xs"
                      variant={active ? "default" : "outline"}
                      aria-pressed={active}
                      onClick={() => chooseTemplate(entry.slug)}
                    >
                      {entry.slug}
                      <span className={cn("ml-1 text-[10px]", active ? "opacity-75" : "text-muted-foreground")}>{entry.suggestedPreset}</span>
                    </Button>
                  )
                })}
              </div>
            </div>
          ) : null}
          {config.archetype !== "website" ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <FieldLabel>Apps</FieldLabel>
                <span className="text-muted-foreground text-[11px]">{projectApps.length} included</span>
              </div>
              {studioDefinition ? (
                <p className="text-muted-foreground text-[11px]">
                  {studioDefinition.label} ships {studioDefinition.apps.map((id) => getApp(id)?.label ?? id).join(", ")}.
                </p>
              ) : null}
              <div className="grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3" role="group" aria-label="Apps">
                {HORIZONTAL_APPS.map((app) => {
                  const selected = (config.apps ?? []).includes(app.id)
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => toggleApp(app.id)}
                      aria-pressed={selected}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors",
                        selected
                          ? "border-primary/50 bg-[var(--ui-control-active-bg)] text-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40",
                      )}
                    >
                      <span className="flex flex-col">
                        <span className={cn("font-medium", selected && "text-foreground")}>{app.label}</span>
                        <span className="text-muted-foreground text-[10px]">{app.group}</span>
                      </span>
                      {selected ? <Check className="text-primary size-3.5 shrink-0" /> : null}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
          {config.archetype === "studio" || config.archetype === "ui-studio" || config.archetype === "apps" ? (
            <Pills
              label="Authoring"
              value={config.authoring ?? archetype?.defaultAuthoring ?? "stripped"}
              options={AUTHORING_OPTIONS}
              onChange={(authoring) => setConfig((current) => ({ ...current, authoring }))}
            />
          ) : null}
        </Card>
      </section>

      <section className="flex flex-col gap-2" aria-label="Capabilities">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">3 · Capabilities</h3>
          <div className="text-muted-foreground flex items-center gap-2 text-[11px]">
            <span className="text-primary">{counts.enabled} enabled</span>
            <span className="text-amber-700 dark:text-amber-400">{counts.staged} staged</span>
            <span>{counts.absent} absent</span>
          </div>
        </div>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid h-fit gap-2 sm:grid-cols-2 2xl:grid-cols-3" role="group" aria-label="Capability ports">
            {CAPABILITY_PORTS.map((port) => {
              const capability = resolved[port.id]
              const active = activeId === port.id
              return (
                <button
                  key={port.id}
                  type="button"
                  onClick={() => selectCapability(port.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex flex-col gap-1.5 rounded-[var(--ui-radius-control)] border p-2.5 text-left transition-colors",
                    active
                      ? "border-primary bg-[var(--ui-control-active-bg)]"
                      : "border-border bg-card hover:border-primary/40",
                    capability.state === "absent" && !active && "opacity-80",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{port.label}</span>
                    <Badge variant="outline" className={cn("text-[10px] capitalize", stateBadgeClass(capability.state))}>
                      {capability.state}
                    </Badge>
                  </span>
                  <span className="text-muted-foreground flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate">{capabilitySummary(capability)}</span>
                    {capability.state !== "absent" && capability.scope === "shared" ? (
                      <span className="text-primary shrink-0">Shared</span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </div>

          <aside className="xl:sticky xl:top-4 xl:self-start">
            {activePort && activeCapability ? (
              <Card className="gap-3 p-4" data-capability-drawer={activePort.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-heading text-sm font-semibold">{activePort.label}</h4>
                    <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{activePort.description}</p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {activeCapability.state !== "absent" ? (
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Remove ${activePort.label}`}
                        title="Remove capability"
                        onClick={() => removeCapability(activePort.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Close capability detail"
                      title="Close"
                      onClick={() => setActiveId(null)}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="flex flex-col gap-2">
                  <FieldLabel>Lifecycle</FieldLabel>
                  <div
                    className="border-border bg-card inline-flex w-fit items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
                    role="group"
                    aria-label="Lifecycle state"
                  >
                    {STATE_OPTIONS.map((option) => (
                      <Button
                        key={option.value}
                        type="button"
                        size="xs"
                        variant={activeCapability.state === option.value ? "default" : "ghost"}
                        aria-pressed={activeCapability.state === option.value}
                        onClick={() => updateCapability(activePort.id, { state: option.value })}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <FieldLabel>Scope</FieldLabel>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Capability scope">
                    {SCOPE_OPTIONS.map((option) => (
                      <Button
                        key={option.value}
                        type="button"
                        size="xs"
                        variant={activeCapability.scope === option.value ? "default" : "outline"}
                        aria-pressed={activeCapability.scope === option.value}
                        onClick={() => updateCapability(activePort.id, { scope: option.value })}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Adapter</FieldLabel>
                  <select
                    value={activeCapability.adapter}
                    onChange={(event) => updateCapability(activePort.id, { adapter: event.target.value })}
                    aria-label={`${activePort.label} adapter`}
                    className="border-border bg-card h-8 w-full rounded-[var(--ui-radius-control)] border px-2 text-xs"
                  >
                    {activePort.adapters.map((adapter) => (
                      <option key={adapter.id} value={adapter.id}>
                        {adapter.label} ({adapter.id})
                      </option>
                    ))}
                  </select>
                  {activeAdapter?.note ? <p className="text-muted-foreground text-[11px] leading-relaxed">{activeAdapter.note}</p> : null}
                </div>

                {activeCapability.state === "staged" ? (
                  <div className="flex flex-col gap-2">
                    <FieldLabel>Staged fallback</FieldLabel>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Staged fallback">
                      {FALLBACK_OPTIONS.map((option) => {
                        const fallbackDef = option.value === "mock" ? activePort.mock : activePort.hidden
                        return (
                          <Button
                            key={option.value}
                            type="button"
                            size="xs"
                            variant={activeCapability.fallback === option.value ? "default" : "outline"}
                            aria-pressed={activeCapability.fallback === option.value}
                            title={fallbackDef?.label}
                            onClick={() => updateCapability(activePort.id, { fallback: option.value })}
                          >
                            {option.label}
                            {fallbackDef?.label ? (
                              <span className={cn("ml-1 text-[10px]", activeCapability.fallback === option.value ? "opacity-75" : "text-muted-foreground")}>
                                {fallbackDef.label}
                              </span>
                            ) : null}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                ) : null}

                <Separator />

                <div className="flex flex-col gap-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Active runtime</span>
                    <span className="font-mono">{activeCapability.activeAdapter}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {activeCapability.packages.length > 0 ? (
                      activeCapability.packages.map((pkg) => (
                        <Badge key={pkg} variant="secondary" className="font-mono text-[10px]">{pkg}</Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">No packages while absent.</span>
                    )}
                  </div>
                  {activeCapability.state !== "absent"
                    ? capabilityEnvRequirements(activePort.id, activeCapability.adapter).map((requirement) => (
                        <div key={requirement.label} className="text-muted-foreground">
                          <span className="text-foreground">{requirement.label}:</span>{" "}
                          <span className="font-mono">{requirement.keys.join(requirement.mode === "any" ? " | " : ", ")}</span>
                        </div>
                      ))
                    : null}
                </div>
              </Card>
            ) : (
              <Card className="gap-3 p-4">
                <CardTitle className="text-sm font-medium">Install summary</CardTitle>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Enabled", value: counts.enabled, tone: "text-primary" },
                    { label: "Staged", value: counts.staged, tone: "text-amber-700 dark:text-amber-400" },
                    { label: "Absent", value: counts.absent, tone: "text-muted-foreground" },
                  ].map((stat) => (
                    <div key={stat.label} className="border-border rounded-[var(--ui-radius-control)] border p-2">
                      <div className={cn("font-heading text-xl font-semibold", stat.tone)}>{stat.value}</div>
                      <div className="text-muted-foreground text-[10px]">{stat.label}</div>
                    </div>
                  ))}
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11px]">
                  <dt className="text-muted-foreground">Apps</dt>
                  <dd className="text-right">{projectApps.length}</dd>
                  <dt className="text-muted-foreground">Installed packages</dt>
                  <dd className="text-right">{packagePlan.reduce((total, entry) => total + entry.packages.length, 0)}</dd>
                  <dt className="text-muted-foreground">Preflight</dt>
                  <dd className="text-right">
                    {errorCount > 0 ? `${errorCount} blocking` : warningCount > 0 ? `${warningCount} to configure` : "Ready"}
                  </dd>
                </dl>
                <Separator />
                <p className="text-muted-foreground text-[11px] leading-relaxed">
                  Select a capability card to edit its lifecycle, scope, adapter and staged fallback.
                </p>
              </Card>
            )}
          </aside>
        </div>
      </section>

      <section className="flex flex-col gap-2" aria-label="Generated output">
        <h3 className="text-sm font-medium">4 · Code &amp; preflight</h3>
        <Card className="gap-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Generated output">
              {CODE_TABS.map((tab) => (
                <Button
                  key={tab.id}
                  type="button"
                  size="xs"
                  role="tab"
                  variant={codeTab === tab.id ? "default" : "ghost"}
                  aria-selected={codeTab === tab.id}
                  onClick={() => setCodeTab(tab.id)}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              size="icon-xs"
              variant="outline"
              aria-label="Copy output"
              title="Copy"
              onClick={() => void copy()}
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            </Button>
          </div>
          <CardDescription className="text-xs">
            {CODE_TABS.find((tab) => tab.id === codeTab)?.description}
          </CardDescription>

          {codeTab === "config" ? (
            <pre
              data-installer-output="config"
              className="border-border bg-muted/40 max-h-[420px] overflow-auto rounded-[var(--ui-radius-control)] border p-3 font-mono text-[11px] leading-relaxed"
            >
              {configSource}
            </pre>
          ) : null}

          {codeTab === "env" ? (
            <pre
              data-installer-output="env"
              className="border-border bg-muted/40 max-h-[420px] overflow-auto rounded-[var(--ui-radius-control)] border p-3 font-mono text-[11px] leading-relaxed"
            >
              {envSource}
            </pre>
          ) : null}

          {codeTab === "packages" ? (
            <div className="flex flex-col gap-3" data-installer-output="packages">
              <pre className="border-border bg-muted/40 overflow-auto rounded-[var(--ui-radius-control)] border p-3 font-mono text-[11px] leading-relaxed">
                {cliCommand}
              </pre>
              <div className="flex flex-col gap-2">
                {packagePlan.map((entry) => (
                  <div key={entry.port} className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground w-32 shrink-0 text-[11px] font-medium">
                      {entry.port === "foundation" || entry.port === "http"
                        ? entry.port
                        : getCapabilityPort(entry.port)?.label ?? entry.port}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {entry.packages.map((pkg) => (
                        <Badge key={pkg} variant="secondary" className="font-mono text-[10px]">{pkg}</Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {codeTab === "preflight" ? (
            <ul className="flex flex-col gap-1.5" data-installer-output="preflight">
              {preflight.length === 0 ? (
                <li className="text-primary text-xs">No preflight issues. This configuration is ready to scaffold.</li>
              ) : (
                preflight.map((item, index) => (
                  <li key={`${item.label}-${index}`} className="flex items-start gap-2 text-xs">
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-0.5 w-16 justify-center text-[10px] uppercase",
                        item.severity === "error"
                          ? "border-destructive/40 text-destructive bg-destructive/10"
                          : item.severity === "warning"
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            : "border-primary/40 bg-primary/10 text-primary",
                      )}
                    >
                      {item.severity}
                    </Badge>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{item.label}</span>{" "}
                      <span className="text-muted-foreground">{item.detail}</span>
                    </span>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </Card>
      </section>
    </div>
  )
}
