import { useState } from "react";

import { PROJECT } from "../generated";
import { Icon } from "../icons";
import type { LiveStatus } from "../useLiveStatus";

type Tab = "health" | "profiles" | "traces" | "connections";

const TABS: { id: Tab; label: string }[] = [
  { id: "health", label: "Capabilities & Health" },
  { id: "profiles", label: "Profiles & Deployments" },
  { id: "traces", label: "Logs, Traces & Outbox" },
  { id: "connections", label: "Agents, Keys & MCP" },
];

const POLICIES: { id: "deny" | "allowlist" | "allow"; label: string; detail: string }[] = [
  { id: "deny", label: "deny", detail: "Default: every agent tool call requires an explicit human approval." },
  { id: "allowlist", label: "allowlist", detail: "Read-only tools matching the allowlist run automatically; everything else waits for approval." },
  { id: "allow", label: "allow", detail: "Scoped tools run without interruption; the deny-list always wins." },
];

function nowStamp(): string {
  return new Date().toISOString().slice(11, 19);
}

export function MissionControlApp({ live }: { live: LiveStatus | null }) {
  const [tab, setTab] = useState<Tab>("health");
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [policy, setPolicy] = useState<"deny" | "allowlist" | "allow">("deny");
  const active = PROJECT.capabilities.filter((capability) => capability.state !== "absent");
  const byId = (id: string) => PROJECT.capabilities.find((capability) => capability.id === id);
  const agents = byId("agents");
  const telemetry = byId("telemetry");
  const notifications = byId("notifications");
  const audit = byId("audit");

  const spans = [
    { source: "config", level: "info", message: `resolved archetype=${PROJECT.archetype} mode=${PROJECT.mode} runtime=${PROJECT.runtime}` },
    ...(byId("db")?.state !== "absent" ? [{ source: "db", level: "info", message: `adapter=${byId("db")?.activeLabel} migrations=idempotent` }] : []),
    ...(audit?.state !== "absent" ? [{ source: "audit", level: "info", message: `recording with ${audit?.activeLabel}; export via /api/orgs/:orgId/audit?format=csv` }] : [{ source: "audit", level: "warn", message: "audit capability absent - actions are not recorded" }]),
    ...(notifications?.state !== "absent" ? [{ source: "outbox", level: "info", message: `${notifications?.activeLabel}: 0 pending, 0 dead-lettered` }] : [{ source: "outbox", level: "warn", message: "notifications absent - no outbox worker" }]),
    ...(byId("content")?.state !== "absent" ? [{ source: "content", level: "info", message: `adapter=${byId("content")?.activeLabel} sitemap/robots/feed ready when siteUrl is set` }] : []),
    ...(telemetry?.state === "enabled" ? [{ source: "telemetry", level: "info", message: "Sentry + PostHog active" }] : [{ source: "telemetry", level: "warn", message: `telemetry ${telemetry?.state} (${telemetry?.fallbackLabel}) - local spans only` }]),
  ];

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Mission Control sections">
        {TABS.map((entry) => (
          <button key={entry.id} type="button" role="tab" className="tab" aria-selected={tab === entry.id} onClick={() => setTab(entry.id)}>
            {entry.label}
          </button>
        ))}
      </div>

      {tab === "health" ? (
        <>
          <section className="card" aria-label="Capabilities and health">
            <div className="card-header">
              <span className="card-title">Capabilities &amp; health</span>
              <div className="row">
                {live ? <span className="badge badge-enabled"><span className="dot" /> API live</span> : <span className="badge">snapshot</span>}
                <button type="button" className="btn btn-sm" onClick={() => setCheckedAt(nowStamp())}>
                  <Icon name="check" size={13} /> Run doctor
                </button>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Capability</th><th>State</th><th>Scope</th><th>Installed</th><th>Serving</th><th>Promote</th></tr>
                </thead>
                <tbody>
                  {active.map((capability) => (
                    <tr key={capability.id}>
                      <td>
                        <strong>{capability.label}</strong>
                        <div className="small muted mono">{capability.id}</div>
                      </td>
                      <td><span className={`badge badge-${capability.state}`}>{capability.state}</span></td>
                      <td>
                        {capability.scope === "shared" ? <span className="badge badge-shared">shared</span> : <span className="badge">per-profile</span>}
                      </td>
                      <td>{capability.adapterLabel}</td>
                      <td>{capability.state === "staged" ? <span className="small">{capability.fallbackLabel}</span> : capability.activeLabel}</td>
                      <td>
                        {capability.state === "staged" ? (
                          <span className="kbd">navin enable {capability.id}</span>
                        ) : (
                          <span className="small muted">active</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card" aria-label="Doctor checks">
            <div className="card-header">
              <span className="card-title">Doctor</span>
              <span className={`badge ${PROJECT.doctor.ok ? "badge-enabled" : "badge-staged"}`}>
                {PROJECT.doctor.ok ? "ready" : "needs configuration"}
                {checkedAt ? ` · re-checked ${checkedAt}` : ""}
              </span>
            </div>
            {PROJECT.doctor.checks.length === 0 ? (
              <div className="empty">No environment checks required.</div>
            ) : (
              PROJECT.doctor.checks.map((check, index) => (
                <div key={`${check.name}-${index}`} className="list-row">
                  <Icon name={check.ok ? "check" : "alert"} size={15} />
                  <div className="grow">
                    <div className="small" style={{ fontWeight: 600 }}>{check.name}</div>
                    <div className="small muted">{check.detail}</div>
                  </div>
                  <span className={`badge ${check.ok ? "badge-enabled" : check.severity === "error" ? "badge-staged" : ""}`}>{check.severity}</span>
                </div>
              ))
            )}
          </section>
        </>
      ) : null}

      {tab === "profiles" ? (
        <>
          <section className="card" aria-label="Profiles">
            <div className="card-header">
              <span className="card-title">Profiles &amp; deployments</span>
              <span className="card-sub">{PROJECT.mode} · {PROJECT.runtime} · authoring {PROJECT.authoring}</span>
            </div>
            <table className="table">
              <thead>
                <tr><th>Profile</th><th>Theme</th><th>Summary</th></tr>
              </thead>
              <tbody>
                {PROJECT.profiles.map((profile) => (
                  <tr key={profile.name}>
                    <td className="mono">{profile.name}</td>
                    <td>{profile.theme ?? "inherited"}</td>
                    <td className="small muted">{profile.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <div className="grid-2">
            <section className="card card-pad stack-sm">
              <div className="field-label">Pattern A · extends + profiles</div>
              <p className="small muted">
                Each <span className="mono">profiles/&lt;client&gt;.ts</span> extends <span className="mono">navinhill.config.ts</span> and overrides only
                what differs: theme preset, enabled apps and capability adapters. Deploy with{" "}
                <span className="kbd">navin doctor --profile &lt;name&gt;</span>.
              </p>
            </section>
            <section className="card card-pad stack-sm">
              <div className="field-label">Pattern B · shared control plane</div>
              <div className="row wrap">
                {PROJECT.capabilities.filter((capability) => capability.scope === "shared").map((capability) => (
                  <span key={capability.id} className="badge badge-shared">{capability.id}</span>
                ))}
                {PROJECT.capabilities.every((capability) => capability.scope !== "shared") ? <span className="small muted">No shared-scope capabilities yet.</span> : null}
              </div>
              <p className="small muted">
                Shared-scope ports run one multi-tenant plane (SSO, organizations, RBAC, telemetry) across every workspace while domain data stays
                per-profile.
              </p>
            </section>
          </div>
        </>
      ) : null}

      {tab === "traces" ? (
        <>
          <div className={`notice ${telemetry?.state === "enabled" ? "notice-info" : ""}`}>
            <Icon name="layers" />
            <div>
              {telemetry?.state === "enabled"
                ? "Telemetry enabled: Sentry errors/tracing and PostHog analytics are wired through .env."
                : `Telemetry is ${telemetry?.state ?? "absent"} (fallback: ${telemetry?.fallbackLabel ?? "hidden"}). Spans below stay local and in-memory.`}
            </div>
          </div>
          <section className="card" aria-label="Local spans">
            <div className="card-header">
              <span className="card-title">Local spans</span>
              <span className="card-sub">{spans.length} events</span>
            </div>
            {spans.map((span, index) => (
              <div key={index} className="list-row">
                <span className={`badge ${span.level === "info" ? "badge-enabled" : "badge-staged"}`}>{span.level}</span>
                <span className="mono small muted" style={{ width: 90 }}>{span.source}</span>
                <span className="small grow">{span.message}</span>
              </div>
            ))}
          </section>
          <section className="card" aria-label="Outbox">
            <div className="card-header">
              <span className="card-title">Notifications &amp; outbox</span>
              <span className={`badge badge-${notifications?.state ?? "absent"}`}>{notifications?.state ?? "absent"}</span>
            </div>
            <div className="card-pad small muted">
              {notifications?.state === "absent"
                ? "Install the outbox with: navin add notifications --staged"
                : `Outbox uses ${notifications?.adapterLabel} (serving ${notifications?.activeLabel}). Retries back off automatically and dead-letter after the configured attempts; inspect via GET /api/orgs/:orgId/outbox.`}
            </div>
          </section>
        </>
      ) : null}

      {tab === "connections" ? (
        <>
          <div className={`notice ${agents?.state === "absent" ? "" : "notice-info"}`}>
            <Icon name="shield" />
            <div>
              {agents?.state === "absent" ? (
                <>Agents capability is absent. Install it with <span className="kbd">navin add agents --staged</span>.</>
              ) : (
                <>
                  Agents is <strong>{agents?.state}</strong> ({agents?.fallbackLabel}). OAuth 2.1 and MCP are served from the project API at{" "}
                  <span className="mono">/oauth/*</span> and <span className="mono">/mcp</span>.
                </>
              )}
            </div>
          </div>
          <div className="grid-2">
            <section className="card" aria-label="MCP endpoints">
              <div className="card-header">
                <span className="card-title">MCP &amp; OAuth endpoints</span>
                <span className="badge">{agents?.state ?? "absent"}</span>
              </div>
              <table className="table">
                <tbody>
                  {[
                    ["POST", "/mcp"],
                    ["GET", "/.well-known/oauth-authorization-server"],
                    ["GET", "/.well-known/oauth-protected-resource"],
                    ["POST", "/oauth/register (DCR)"],
                    ["POST", "/oauth/token (PKCE)"],
                  ].map(([method, route]) => (
                    <tr key={route}>
                      <td className="mono small muted" style={{ width: 60 }}>{method}</td>
                      <td className="mono small">{route}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section className="card" aria-label="Approval policy">
              <div className="card-header">
                <span className="card-title">Approval policy</span>
                <span className="badge badge-primary">{policy}</span>
              </div>
              <div className="card-pad stack-sm">
                {POLICIES.map((entry) => (
                  <label key={entry.id} className="row" style={{ alignItems: "flex-start", cursor: "pointer" }}>
                    <input type="radio" name="approval-policy" checked={policy === entry.id} onChange={() => setPolicy(entry.id)} style={{ marginTop: 3 }} />
                    <span>
                      <strong className="small mono">{entry.label}</strong>
                      <div className="small muted">{entry.detail}</div>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </div>
          <section className="card" aria-label="API scopes">
            <div className="card-header">
              <span className="card-title">API keys &amp; scopes</span>
              <span className="card-sub">17-resource permission registry</span>
            </div>
            <div className="card-pad row wrap">
              {["projects:read", "projects:write", "tasks:read", "tasks:write", "audit:read", "content:write", "agents:invoke"].map((scope) => (
                <span key={scope} className="kbd">{scope}</span>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </>
  );
}