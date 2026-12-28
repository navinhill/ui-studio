import { useState } from "react";

import { PROJECT, type GeneratedCapability } from "../generated";
import { Icon } from "../icons";

type Tab = "health" | "profiles" | "outbox" | "agents";

const TABS: { id: Tab; label: string }[] = [
  { id: "health", label: "Health" },
  { id: "profiles", label: "Profiles" },
  { id: "outbox", label: "Outbox" },
  { id: "agents", label: "Agents" },
];

function adapterServing(capability: GeneratedCapability): string {
  const serving = capability.state === "staged" ? capability.fallbackLabel : capability.activeLabel;
  return serving && serving !== capability.adapterLabel ? `${capability.adapterLabel} → ${serving}` : capability.adapterLabel;
}

const POLICIES = ["deny", "allowlist", "allow"] as const;
const MCP_ENDPOINTS: [string, string][] = [
  ["POST", "/mcp"],
  ["GET", "/.well-known/oauth-authorization-server"],
  ["GET", "/.well-known/oauth-protected-resource"],
  ["POST", "/oauth/register"],
  ["POST", "/oauth/token"],
];

export function MissionControlApp() {
  const [tab, setTab] = useState<Tab>("health");
  const [policy, setPolicy] = useState<(typeof POLICIES)[number]>("deny");
  const active = PROJECT.capabilities.filter((capability) => capability.state !== "absent");
  const byId = (id: string) => PROJECT.capabilities.find((capability) => capability.id === id);
  const agents = byId("agents");
  const telemetry = byId("telemetry");
  const notifications = byId("notifications");
  const shared = PROJECT.capabilities.filter((capability) => capability.scope === "shared");

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Mission Control">
        {TABS.map((entry) => (
          <button key={entry.id} type="button" role="tab" className="tab" aria-selected={tab === entry.id} onClick={() => setTab(entry.id)}>
            {entry.label}
          </button>
        ))}
      </div>

      {tab === "health" ? (
        <>
          <section className="card" aria-label="Capabilities">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Capability</th><th>State</th><th>Scope</th><th>Adapter</th><th>Promote</th></tr>
                </thead>
                <tbody>
                  {active.map((capability) => (
                    <tr key={capability.id}>
                      <td><strong>{capability.label}</strong></td>
                      <td><span className={`badge badge-${capability.state}`}>{capability.state}</span></td>
                      <td className="small muted">{capability.scope === "shared" ? "shared" : "per-profile"}</td>
                      <td>{adapterServing(capability)}</td>
                      <td>
                        {capability.state === "staged" ? <span className="kbd">navin enable {capability.id}</span> : null}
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
              <span className={`badge ${PROJECT.doctor.ok ? "badge-enabled" : "badge-staged"}`}>{PROJECT.doctor.ok ? "ready" : "needs env"}</span>
            </div>
            {PROJECT.doctor.checks.length === 0 ? (
              <div className="empty">No checks</div>
            ) : (
              PROJECT.doctor.checks.map((check, index) => (
                <div key={`${check.name}-${index}`} className="list-row" style={{ alignItems: "flex-start" }}>
                  <span style={{ color: check.ok ? "var(--ui-success, var(--primary))" : check.severity === "error" ? "var(--ui-error, var(--primary))" : "var(--ui-warning, var(--primary))", marginTop: 2 }}>
                    <Icon name={check.ok ? "check" : "alert"} size={15} />
                  </span>
                  <div className="grow">
                    <div className="small" style={{ fontWeight: 600 }}>{check.name}</div>
                    <div className="small muted">{check.detail}</div>
                  </div>
                </div>
              ))
            )}
          </section>
        </>
      ) : null}

      {tab === "profiles" ? (
        <section className="card" aria-label="Profiles">
          <table className="table">
            <thead>
              <tr><th>Profile</th><th>Theme</th><th>Summary</th></tr>
            </thead>
            <tbody>
              {PROJECT.profiles.map((profile) => (
                <tr key={profile.name}>
                  <td className="mono">{profile.name}</td>
                  <td>{profile.theme ?? "—"}</td>
                  <td className="small muted">{profile.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {shared.length > 0 ? (
            <div className="card-pad row wrap" style={{ borderTop: "1px solid var(--border)" }}>
              {shared.map((capability) => (
                <span key={capability.id} className="badge badge-shared">{capability.id}</span>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {tab === "outbox" ? (
        <div className="grid-2">
          <section className="card" aria-label="Outbox">
            <div className="card-header">
              <span className="card-title">Outbox</span>
              <span className={`badge badge-${notifications?.state ?? "absent"}`}>{notifications?.state ?? "absent"}</span>
            </div>
            {notifications && notifications.state !== "absent" ? (
              <div className="card-pad small">{adapterServing(notifications)}</div>
            ) : null}
          </section>
          <section className="card" aria-label="Telemetry">
            <div className="card-header">
              <span className="card-title">Telemetry</span>
              <span className={`badge badge-${telemetry?.state ?? "absent"}`}>{telemetry?.state ?? "absent"}</span>
            </div>
            {telemetry && telemetry.state !== "absent" ? (
              <div className="card-pad small">{adapterServing(telemetry)}</div>
            ) : null}
          </section>
        </div>
      ) : null}

      {tab === "agents" ? (
        <>
          <section className="card" aria-label="Agents">
            <div className="card-header">
              <span className="card-title">Agents</span>
              <span className={`badge badge-${agents?.state ?? "absent"}`}>{agents?.state ?? "absent"}</span>
            </div>
            {agents && agents.state !== "absent" ? (
              <div className="table-wrap">
                <table className="table">
                  <tbody>
                    {MCP_ENDPOINTS.map(([method, route]) => (
                      <tr key={route}>
                        <td className="mono small muted" style={{ width: 60 }}>{method}</td>
                        <td className="mono small">{route}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>

          <section className="card" aria-label="Approval policy">
            <div className="card-header">
              <span className="card-title">Approval policy</span>
              <span className="badge">{policy}</span>
            </div>
            <div className="card-pad row wrap" style={{ gap: 18 }}>
              {POLICIES.map((entry) => (
                <label key={entry} className="row" style={{ gap: 6, cursor: "pointer" }}>
                  <input type="radio" name="approval-policy" checked={policy === entry} onChange={() => setPolicy(entry)} />
                  <span className="small mono">{entry}</span>
                </label>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </>
  );
}
