import { useMemo, useState } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Globe,
  KeyRound,
  Plug,
  Plus,
  Rocket,
  Server,
  ShieldCheck,
  Workflow,
} from "lucide-react"
import {
  CAPABILITY_PORTS,
  MODE_PRESETS,
  applyArchetypeDefaults,
  capabilityEnvRequirements,
  installFlowIssues,
  resolveCapabilities,
  setCapability,
  type NavinCapabilityId,
  type NavinCapabilityState,
  type NavinConfig,
  type ResolvedCapability,
} from "@navin_hill/contracts"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ProDataTable, type ProDataTableFeatures } from "@/primitives/data-table/pro-data-table"
import { TerminalSurface } from "@/primitives/ide/terminal-surface"
import { cn } from "@/lib/utils"


const multiFilter = (row: { getValue: (id: string) => unknown }, id: string, val: unknown) =>
  !Array.isArray(val) || val.length === 0 || val.includes(String(row.getValue(id)))

function missionBaseConfig(): NavinConfig {
  const base = applyArchetypeDefaults(MODE_PRESETS.local, "studio", {
    name: "wedding-studio",
    flavor: "multi-client",
  })
  return setCapability(base, "auth", { state: "enabled", adapter: "better-auth", scope: "shared" })
}

const STATE_BADGE: Record<NavinCapabilityState, string> = {
  enabled: "border-primary/40 bg-primary/10 text-primary",
  staged: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  absent: "border-border text-muted-foreground",
}

function doctorLines(config: NavinConfig): { lines: string[]; warnings: number; errors: number } {
  const resolved = resolveCapabilities(config)
  const issues = installFlowIssues(config)
  const active = CAPABILITY_PORTS.filter((port) => resolved[port.id].state !== "absent")
  const enabled = active.filter((port) => resolved[port.id].state === "enabled").length
  const staged = active.length - enabled
  const lines: string[] = [
    `\x1b[1mnavin doctor\x1b[0m - ${config.name ?? "project"}/navinhill.config.ts`,
    `mode=${config.mode} runtime=${config.runtime} database=${resolved.db.activeAdapter} auth=${resolved.auth.adapter} archetype=${config.archetype ?? "apps"}`,
    `capabilities: ${enabled} enabled, ${staged} staged, ${CAPABILITY_PORTS.length - active.length} absent`,
    "  " +
      active
        .map((port) => {
          const cap = resolved[port.id]
          return `${port.id}=${cap.state}(${cap.state === "staged" ? cap.activeAdapter : cap.adapter})`
        })
        .join("  "),
    "",
  ]
  let warnings = 0
  let errors = 0
  for (const issue of issues) {
    if (issue.severity === "error") errors += 1
    else warnings += 1
    const color = issue.severity === "error" ? "\x1b[31m" : "\x1b[33m"
    lines.push(`  ${color}[${issue.severity}]\x1b[0m ${issue.path}: ${issue.message}`)
  }
  for (const port of CAPABILITY_PORTS) {
    const cap = resolved[port.id]
    if (cap.state === "absent") continue
    if (cap.state === "staged") {
      lines.push(`  \x1b[33m[staged]\x1b[0m ${cap.label}: ${cap.adapter} → ${cap.activeAdapter} (navin enable ${port.id})`)
      continue
    }
    for (const requirement of capabilityEnvRequirements(port.id, cap.adapter)) {
      warnings += 1
      const keys = requirement.keys.join(requirement.mode === "any" ? " | " : ", ")
      lines.push(`  \x1b[33m[env]\x1b[0m ${cap.label} (${cap.adapter}): set ${keys} in .env`)
    }
  }
  const ready = resolved.db.activeAdapter === "pglite" ? "  \x1b[32m[ok]\x1b[0m PGlite data directory: ./.data/navin" : ""
  lines.push("")
  if (ready) lines.push(ready)
  lines.push("")
  lines.push(errors > 0 ? `Result: ${errors} blocking issue(s)` : warnings > 0 ? `Result: ready with ${warnings} warning(s)` : "Result: ready")
  return { lines, warnings, errors }
}

interface ProfileDeployment {
  id: string
  client: string
  inherits: string
  target: "Cloudflare Workers" | "Cloudflare Pages" | "Vercel" | "Netlify" | "Node"
  region: string
  apps: number
  status: "Healthy" | "Deploying" | "Degraded"
  release: string
  updated: string
}

const DEPLOYMENTS: ProfileDeployment[] = [
  { id: "base", client: "Studio base", inherits: "root", target: "Node", region: "local", apps: 17, status: "Healthy", release: "v0.4.2", updated: "2m ago" },
  { id: "northwind", client: "Northwind Weddings", inherits: "root", target: "Cloudflare Workers", region: "iad1", apps: 17, status: "Healthy", release: "v0.4.2", updated: "2m ago" },
  { id: "aster", client: "Aster & Co.", inherits: "root", target: "Vercel", region: "fra1", apps: 15, status: "Healthy", release: "v0.3.8", updated: "18m ago" },
  { id: "lumen", client: "Lumen Events", inherits: "root", target: "Cloudflare Pages", region: "global", apps: 14, status: "Deploying", release: "v0.4.1", updated: "now" },
  { id: "atlas", client: "Atlas Venues", inherits: "root", target: "Netlify", region: "cdg1", apps: 13, status: "Degraded", release: "v0.4.0", updated: "1h ago" },
]

interface OutboxEvent {
  id: string
  event: string
  profile: string
  attempts: number
  status: "Delivered" | "Retrying" | "Dead-letter"
  latency: string
  at: string
}

const OUTBOX_EVENTS: OutboxEvent[] = [
  { id: "evt_01", event: "mail.invitation", profile: "northwind", attempts: 1, status: "Delivered", latency: "142 ms", at: "12:04:11" },
  { id: "evt_02", event: "billing.webhook", profile: "aster", attempts: 4, status: "Retrying", latency: "2.4 s", at: "12:03:52" },
  { id: "evt_03", event: "audit.export", profile: "base", attempts: 1, status: "Delivered", latency: "88 ms", at: "12:02:40" },
  { id: "evt_04", event: "commerce.order", profile: "lumen", attempts: 2, status: "Dead-letter", latency: "5.1 s", at: "11:58:09" },
  { id: "evt_05", event: "notifications.digest", profile: "atlas", attempts: 1, status: "Delivered", latency: "310 ms", at: "11:55:27" },
]

const TRACE_ISSUES = [
  { id: "MC-1042", source: "Sentry", level: "error", title: "TypeError: Cannot read properties of undefined (reading 'id')", route: "/api/commerce/checkout", events: 14, profile: "aster", age: "6m" },
  { id: "MC-1038", source: "Sentry", level: "warning", title: "PGlite checkpoint took longer than 2s", route: "/api/project/status", events: 3, profile: "base", age: "42m" },
  { id: "MC-1031", source: "PostHog", level: "warning", title: "Checkout funnel drop at payment step", route: "/store/checkout", events: 27, profile: "lumen", age: "2h" },
  { id: "MC-1024", source: "Audit", level: "info", title: "Role escalation approved for partner org", route: "/api/access/roles", events: 1, profile: "northwind", age: "3h" },
]

const TRACE_VOLUME = [42, 58, 51, 74, 68, 96, 88, 71, 63, 102, 84, 57]

const OAUTH_CLIENTS = [
  { id: "studio-admin", name: "Studio Admin", type: "Confidential", grant: "authorization_code + PKCE", scopes: ["studio:read", "studio:write"], sessions: 3 },
  { id: "companion-mobile", name: "Companion Mobile", type: "Public", grant: "PKCE", scopes: ["project:read"], sessions: 1 },
  { id: "partner-portal", name: "Partner Portal", type: "Confidential", grant: "client_credentials", scopes: ["deploy:read"], sessions: 0 },
]

const API_KEYS = [
  { id: "nsh_live_…7f3a", name: "GitHub Actions deploy", scopes: ["deploy:write"], lastUsed: "4m ago" },
  { id: "nsh_live_…c21e", name: "CI preview checks", scopes: ["project:read"], lastUsed: "1h ago" },
  { id: "nsh_test_…9b04", name: "Local agent sandbox", scopes: ["agents:invoke"], lastUsed: "never" },
]

const MCP_TOOLS = ["list_templates", "get_template", "search_ascii", "export_artifact", "get_project_status"]

type ApprovalPolicy = "deny" | "allowlist" | "allow"
const POLICY_OPTIONS: readonly { value: ApprovalPolicy; label: string; description: string }[] = [
  { value: "deny", label: "Deny", description: "Agents cannot invoke tools until a human approves each request." },
  { value: "allowlist", label: "Allowlist", description: "Only the MCP tools toggled below are exposed to headless agents." },
  { value: "allow", label: "Allow", description: "Agents may call any registered tool within their API key scopes." },
]

const capCol = createColumnHelper<ProDataTableFeatures, ResolvedCapability>()
const profileCol = createColumnHelper<ProDataTableFeatures, ProfileDeployment>()
const outboxCol = createColumnHelper<ProDataTableFeatures, OutboxEvent>()

const profileColumns = profileCol.columns([
  profileCol.accessor("client", {
    id: "client",
    header: "Client profile",
    size: 190,
    cell: ({ row, getValue }) => (
      <div className="flex flex-col">
        <span className="font-medium">{getValue()}</span>
        <span className="text-muted-foreground font-mono text-[10px]">profiles/{row.original.id}.ts · inherits {row.original.inherits}</span>
      </div>
    ),
  }),
  profileCol.accessor("target", { id: "target", header: "Target", size: 165, filterFn: multiFilter, cell: ({ getValue }) => <Badge variant="outline">{getValue()}</Badge> }),
  profileCol.accessor("region", { id: "region", header: "Region", size: 85, cell: ({ getValue }) => <span className="font-mono text-xs">{getValue()}</span> }),
  profileCol.accessor("apps", { id: "apps", header: "Apps", size: 60 }),
  profileCol.accessor("status", {
    id: "status",
    header: "Status",
    size: 115,
    filterFn: multiFilter,
    cell: ({ getValue }) => {
      const status = getValue()
      return (
        <Badge
          variant="outline"
          className={cn(
            status === "Healthy"
              ? "border-primary/40 bg-primary/10 text-primary"
              : status === "Deploying"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                : "border-destructive/40 bg-destructive/10 text-destructive",
          )}
        >
          {status}
        </Badge>
      )
    },
  }),
  profileCol.accessor("release", {
    id: "release",
    header: "Release",
    size: 110,
    cell: ({ row, getValue }) => (
      <div className="flex flex-col">
        <span className="font-mono text-xs">{getValue()}</span>
        <span className="text-muted-foreground text-[10px]">{row.original.updated}</span>
      </div>
    ),
  }),
])

const outboxColumns = outboxCol.columns([
  outboxCol.accessor("event", { id: "event", header: "Event", size: 190, cell: ({ getValue }) => <span className="font-mono text-xs">{getValue()}</span> }),
  outboxCol.accessor("profile", { id: "profile", header: "Profile", size: 115, filterFn: multiFilter, cell: ({ getValue }) => <span className="text-xs">{getValue()}</span> }),
  outboxCol.accessor("attempts", { id: "attempts", header: "Attempts", size: 85, cell: ({ getValue }) => <span className="font-mono text-xs tabular-nums">{getValue()}</span> }),
  outboxCol.accessor("status", {
    id: "status",
    header: "Status",
    size: 120,
    filterFn: multiFilter,
    cell: ({ getValue }) => {
      const status = getValue()
      return (
        <Badge
          variant="outline"
          className={cn(
            status === "Delivered"
              ? "border-primary/40 bg-primary/10 text-primary"
              : status === "Retrying"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                : "border-destructive/40 bg-destructive/10 text-destructive",
          )}
        >
          {status}
        </Badge>
      )
    },
  }),
  outboxCol.accessor("latency", { id: "latency", header: "Latency", size: 85, cell: ({ getValue }) => <span className="font-mono text-xs">{getValue()}</span> }),
  outboxCol.accessor("at", { id: "at", header: "Time", size: 85, cell: ({ getValue }) => <span className="font-mono text-xs text-muted-foreground">{getValue()}</span> }),
])

export function MissionControlApp() {
  const [config, setConfig] = useState<NavinConfig>(missionBaseConfig)
  const [policy, setPolicy] = useState<ApprovalPolicy>("allowlist")
  const [exposedTools, setExposedTools] = useState<string[]>(MCP_TOOLS)

  const resolved = useMemo(() => resolveCapabilities(config), [config])
  const doctor = useMemo(() => doctorLines(config), [config])
  const capabilities = useMemo(() => CAPABILITY_PORTS.map((port) => resolved[port.id]), [resolved])
  const counts = useMemo(() => {
    const tally = { enabled: 0, staged: 0, absent: 0 }
    for (const cap of capabilities) tally[cap.state] += 1
    return tally
  }, [capabilities])

  const changeState = (id: NavinCapabilityId, state: NavinCapabilityState) => {
    setConfig((current) => setCapability(current, id, { state }))
  }

  const capabilityColumns = useMemo(
    () =>
      capCol.columns([
        capCol.accessor("label", {
          id: "label",
          header: "Capability",
          size: 132,
          cell: ({ row, getValue }) => (
            <div className="flex flex-col">
              <span className="font-medium">{getValue()}</span>
              <span className="text-muted-foreground font-mono text-[10px]">{row.original.id}</span>
            </div>
          ),
        }),
        capCol.accessor("state", {
          id: "state",
          header: "State",
          size: 82,
          filterFn: multiFilter,
          cell: ({ getValue }) => {
            const state = getValue()
            return (
              <Badge variant="outline" className={cn("capitalize", STATE_BADGE[state])}>
                {state}
              </Badge>
            )
          },
        }),
        capCol.accessor("adapterLabel", {
          id: "adapter",
          header: "Adapter",
          size: 136,
          cell: ({ row, getValue }) => (
            <div className="flex flex-col">
              <span className="text-xs">{getValue()}</span>
              <span className="text-muted-foreground font-mono text-[10px]">{row.original.adapter}</span>
            </div>
          ),
        }),
        capCol.accessor("activeAdapter", {
          id: "activeAdapter",
          header: "Active",
          size: 74,
          cell: ({ row, getValue }) => (
            <span className={cn("font-mono text-xs", row.original.state === "staged" && "text-amber-700 dark:text-amber-400")}>{getValue()}</span>
          ),
        }),
        capCol.accessor("scope", {
          id: "scope",
          header: "Scope",
          size: 92,
          filterFn: multiFilter,
          cell: ({ getValue }) => (
            <Badge variant={getValue() === "shared" ? "secondary" : "outline"} className="text-[10px]">
              {getValue() === "shared" ? "Shared" : "Per-profile"}
            </Badge>
          ),
        }),
        capCol.display({
          id: "actions",
          header: "",
          size: 44,
          cell: ({ row }) => {
            const cap = row.original
            if (cap.state === "absent") {
              return (
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label={`Stage ${cap.label}`}
                  title="Stage capability"
                  onClick={() => changeState(cap.id, "staged")}
                >
                  <Plus className="size-3.5" />
                </Button>
              )
            }
            if (cap.state === "staged") {
              return (
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label={`Promote ${cap.label}`}
                  title="Promote to enabled"
                  onClick={() => changeState(cap.id, "enabled")}
                >
                  <ArrowUp className="size-3.5" />
                </Button>
              )
            }
            return (
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label={`Stage ${cap.label}`}
                title="Stage capability"
                onClick={() => changeState(cap.id, "staged")}
              >
                <ArrowDown className="size-3.5" />
              </Button>
            )
          },
        }),
      ]),
    [],
  )

  const toggleTool = (tool: string) => {
    setExposedTools((current) => (current.includes(tool) ? current.filter((entry) => entry !== tool) : [...current, tool]))
  }

  const healthyProfiles = DEPLOYMENTS.filter((row) => row.status === "Healthy").length
  const maxVolume = Math.max(...TRACE_VOLUME)
  const activePolicy = POLICY_OPTIONS.find((option) => option.value === policy) ?? POLICY_OPTIONS[1]!

  return (
    <div className="bg-background flex w-full flex-col gap-5 p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">Mission Control</h2>
          <p className="text-muted-foreground text-xs">
            Capabilities, deployments, audit outbox and agent access across every client profile.
          </p>
        </div>
        <Badge variant="outline" className="gap-1.5 font-mono text-[10px]">
          <span className="bg-primary size-1.5 rounded-full" />
          {config.mode} · {config.runtime}
        </Badge>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">Capabilities</CardTitle>
            <ShieldCheck className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold">
              {counts.enabled}
              <span className="text-muted-foreground text-base font-normal">/{capabilities.length - counts.absent}</span>
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              <span className="text-amber-700 dark:text-amber-400">{counts.staged} staged</span> · {counts.absent} absent
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">Profiles</CardTitle>
            <Globe className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold">
              {healthyProfiles}
              <span className="text-muted-foreground text-base font-normal">/{DEPLOYMENTS.length}</span>
            </div>
            <p className="text-muted-foreground mt-1 text-xs">healthy across 5 deploy targets</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">Preflight</CardTitle>
            {doctor.errors > 0 ? <AlertTriangle className="text-destructive size-4" /> : <CheckCircle2 className="text-primary size-4" />}
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold">{doctor.warnings}</div>
            <p className="text-muted-foreground mt-1 text-xs">
              {doctor.errors > 0 ? `${doctor.errors} blocking issue(s) · ` : ""}
              {doctor.warnings > 0 ? "env keys to configure" : "ready to deploy"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">Outbox</CardTitle>
            <Workflow className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold">97.8%</div>
            <p className="text-muted-foreground mt-1 text-xs">
              1 retrying · <span className="text-destructive">1 dead-letter</span>
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-3" aria-label="Capabilities and health">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-muted-foreground size-4" />
          <h3 className="text-sm font-medium">Capabilities &amp; Health</h3>
        </div>
        <div className="flex flex-col gap-4">
          <ProDataTable
            title="Capability matrix"
            description="Promote staged ports once their secrets are configured; stage enabled ones to pause live traffic."
            data={capabilities}
            columns={capabilityColumns}
            getRowId={(row) => row.id}
            searchPlaceholder="Search capability or adapter..."
            facetedFilters={[
              { columnId: "state", label: "State", options: ["enabled", "staged", "absent"].map((value) => ({ label: value, value })) },
              { columnId: "scope", label: "Scope", options: ["shared", "per-profile"].map((value) => ({ label: value, value })) },
            ]}
            initialPageSize={8}
            csvFileName="capability-matrix.csv"
          />
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <TerminalSurface
              key={doctor.lines.join("\n")}
              title="navin doctor"
              cwd="~/wedding-studio"
              initialLines={doctor.lines}
              height={250}
              onCommand={(command) => {
                const trimmed = command.trim()
                if (trimmed === "navin doctor" || trimmed === "doctor") return doctor.lines
                if (trimmed === "navin migrate") return ["Migrations applied: 0 (schema current)", "Tables ready: 37"]
                return undefined
              }}
            />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              <Card className="gap-1 p-3">
                <span className="text-muted-foreground text-[11px]">Migrations</span>
                <span className="font-heading text-lg font-semibold">2 applied</span>
                <span className="text-muted-foreground font-mono text-[10px]">97 statements · 37 tables</span>
              </Card>
              <Card className="gap-1 p-3">
                <span className="text-muted-foreground text-[11px]">Control plane</span>
                <span className="font-heading text-lg font-semibold">{capabilities.filter((cap) => cap.scope === "shared" && cap.state !== "absent").length} shared</span>
                <span className="text-muted-foreground font-mono text-[10px]">auth · orgs · access · telemetry</span>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-label="Profiles and deployments">
        <div className="flex items-center gap-2">
          <Rocket className="text-muted-foreground size-4" />
          <h3 className="text-sm font-medium">Profiles &amp; Deployments</h3>
        </div>
        <ProDataTable
          title="Deployment matrix"
          description="Every client profile inherits the Studio base config; each row is one deployment target."
          data={DEPLOYMENTS}
          columns={profileColumns}
          getRowId={(row) => row.id}
          searchPlaceholder="Search client, target or release..."
          facetedFilters={[
            { columnId: "target", label: "Target", options: ["Cloudflare Workers", "Cloudflare Pages", "Vercel", "Netlify", "Node"].map((value) => ({ label: value, value })) },
            { columnId: "status", label: "Status", options: ["Healthy", "Deploying", "Degraded"].map((value) => ({ label: value, value })) },
          ]}
          initialPageSize={5}
          csvFileName="deployments.csv"
        />
      </section>

      <section className="flex flex-col gap-3" aria-label="Observability and outbox">
        <div className="flex items-center gap-2">
          <Activity className="text-muted-foreground size-4" />
          <h3 className="text-sm font-medium">Logs, Traces &amp; Outbox</h3>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="gap-0 p-0">
            <CardHeader className="border-border border-b px-4 py-3">
              <CardTitle className="text-sm font-medium">Open issues &amp; audit signals</CardTitle>
              <CardDescription className="text-xs">Sentry errors, PostHog funnel signals and the audit stream in one inbox.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-border divide-y">
                {TRACE_ISSUES.map((issue) => (
                  <li key={issue.id} className="flex items-start gap-3 px-4 py-2.5">
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-0.5 shrink-0 text-[10px]",
                        issue.level === "error"
                          ? "border-destructive/40 bg-destructive/10 text-destructive"
                          : issue.level === "warning"
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            : "border-border text-muted-foreground",
                      )}
                    >
                      {issue.source}
                    </Badge>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium">{issue.title}</span>
                        <span className="text-muted-foreground shrink-0 text-[10px]">{issue.age}</span>
                      </div>
                      <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px]">
                        <span>{issue.id}</span>
                        <span>{issue.route}</span>
                        <span>profile={issue.profile}</span>
                        <span>{issue.events} events</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="gap-3 p-4">
            <div>
              <CardTitle className="text-sm font-medium">Event volume</CardTitle>
              <CardDescription className="text-xs">Requests per hour, last 12 hours.</CardDescription>
            </div>
            <div
              className="flex h-32 items-end gap-1.5"
              role="img"
              aria-label="Event volume over the last 12 hours, peaking near 102 requests per hour"
            >
              {TRACE_VOLUME.map((value, index) => (
                <div
                  key={index}
                  title={`${value} req/h`}
                  className={cn(
                    "flex-1 rounded-t-[3px] transition-colors",
                    value === maxVolume ? "bg-primary" : "bg-primary/45 hover:bg-primary/70",
                  )}
                  style={{ height: `${Math.round((value / maxVolume) * 100)}%` }}
                />
              ))}
            </div>
            <div className="text-muted-foreground flex justify-between font-mono text-[10px]">
              <span>-11h</span>
              <span>-6h</span>
              <span>now</span>
            </div>
          </Card>
        </div>

        <ProDataTable
          title="Outbox & webhook deliveries"
          description="Notifications outbox and payment/commerce webhook retries with dead-letter inspection."
          data={OUTBOX_EVENTS}
          columns={outboxColumns}
          getRowId={(row) => row.id}
          searchPlaceholder="Search event or profile..."
          facetedFilters={[
            { columnId: "status", label: "Status", options: ["Delivered", "Retrying", "Dead-letter"].map((value) => ({ label: value, value })) },
            { columnId: "profile", label: "Profile", options: ["base", "northwind", "aster", "lumen", "atlas"].map((value) => ({ label: value, value })) },
          ]}
          initialPageSize={5}
          csvFileName="outbox.csv"
        />
      </section>

      <section className="flex flex-col gap-3" aria-label="Connections, agents and MCP">
        <div className="flex items-center gap-2">
          <Plug className="text-muted-foreground size-4" />
          <h3 className="text-sm font-medium">Connections, Agents &amp; MCP</h3>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="gap-0 p-0">
            <CardHeader className="border-border border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-muted-foreground size-4" />
                <CardTitle className="text-sm font-medium">OAuth 2.1 clients</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-border divide-y">
                {OAUTH_CLIENTS.map((client) => (
                  <li key={client.id} className="flex flex-col gap-1 px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">{client.name}</span>
                      <Badge variant={client.type === "Confidential" ? "secondary" : "outline"} className="text-[10px]">{client.type}</Badge>
                    </div>
                    <span className="text-muted-foreground font-mono text-[10px]">{client.id} · {client.grant}</span>
                    <div className="flex flex-wrap items-center gap-1">
                      {client.scopes.map((scope) => (
                        <Badge key={scope} variant="outline" className="font-mono text-[10px]">{scope}</Badge>
                      ))}
                      <span className="text-muted-foreground ml-auto text-[10px]">{client.sessions} session(s)</span>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="gap-0 p-0">
            <CardHeader className="border-border border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <KeyRound className="text-muted-foreground size-4" />
                <CardTitle className="text-sm font-medium">Scoped API keys</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-border divide-y">
                {API_KEYS.map((key) => (
                  <li key={key.id} className="flex flex-col gap-1 px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">{key.name}</span>
                      <span className="text-muted-foreground text-[10px]">used {key.lastUsed}</span>
                    </div>
                    <span className="text-muted-foreground font-mono text-[10px]">{key.id}</span>
                    <div className="flex flex-wrap items-center gap-1">
                      {key.scopes.map((scope) => (
                        <Badge key={scope} variant="outline" className="font-mono text-[10px]">{scope}</Badge>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="gap-3 p-4">
            <div className="flex items-center gap-2">
              <Server className="text-muted-foreground size-4" />
              <CardTitle className="text-sm font-medium">Agents &amp; MCP exposure</CardTitle>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="workbench-label text-muted-foreground text-[10px]">Approval policy</span>
              <div
                className="border-border bg-card inline-flex w-fit items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
                role="group"
                aria-label="Agent approval policy"
              >
                {POLICY_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    size="xs"
                    variant={policy === option.value ? "default" : "ghost"}
                    aria-pressed={policy === option.value}
                    onClick={() => setPolicy(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">{activePolicy.description}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="workbench-label text-muted-foreground text-[10px]">MCP tools</span>
                <span className="text-muted-foreground font-mono text-[10px]">POST /mcp · OAuth 2.1</span>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Exposed MCP tools">
                {MCP_TOOLS.map((tool) => {
                  const enabled = exposedTools.includes(tool)
                  return (
                    <Button
                      key={tool}
                      type="button"
                      size="xs"
                      variant={enabled ? "secondary" : "outline"}
                      aria-pressed={enabled}
                      disabled={policy === "deny"}
                      onClick={() => toggleTool(tool)}
                      className={cn("font-mono text-[10px]", !enabled && "text-muted-foreground line-through")}
                    >
                      {tool}
                    </Button>
                  )
                })}
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  )
}
