import { useMemo, useState } from "react";

import { PROJECT, type GeneratedCapability } from "../generated";
import { Icon } from "../icons";

type Filter = "all" | "enabled" | "staged" | "absent" | "shared";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "enabled", label: "Enabled" },
  { id: "staged", label: "Staged" },
  { id: "absent", label: "Absent" },
  { id: "shared", label: "Shared scope" },
];

function matches(capability: GeneratedCapability, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "shared") return capability.scope === "shared";
  return capability.state === filter;
}

function StateBadge({ state }: { state: GeneratedCapability["state"] }) {
  return <span className={`badge badge-${state}`}>{state}</span>;
}

function CapabilityDrawer({ capability, onClose }: { capability: GeneratedCapability; onClose: () => void }) {
  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label={`${capability.label} details`} onClick={onClose}>
      <div className="drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <div className="row" style={{ gap: 8 }}>
              <strong style={{ fontSize: 15 }}>{capability.label}</strong>
              <StateBadge state={capability.state} />
              {capability.scope === "shared" ? <span className="badge badge-shared">shared</span> : null}
            </div>
            <div className="small muted mono">{capability.id}</div>
          </div>
          <button type="button" className="btn btn-icon btn-ghost" aria-label="Close details" title="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer-body">
          <p className="small" style={{ lineHeight: 1.55 }}>{capability.description}</p>

          <table className="table">
            <tbody>
              <tr><td className="muted">State</td><td>{capability.state}</td></tr>
              <tr><td className="muted">Scope</td><td>{capability.scope}</td></tr>
              <tr><td className="muted">Adapter</td><td>{capability.adapterLabel} <span className="mono muted">({capability.adapter})</span></td></tr>
              <tr><td className="muted">Fallback</td><td>{capability.fallback} · {capability.fallbackLabel}</td></tr>
              <tr><td className="muted">Serving now</td><td>{capability.activeLabel}</td></tr>
              {capability.requires.length > 0 ? (
                <tr><td className="muted">Requires</td><td className="mono">{capability.requires.join(", ")}</td></tr>
              ) : null}
            </tbody>
          </table>

          <div className="stack-sm">
            <div className="field-label">Adapters</div>
            {capability.adapters.map((adapter) => (
              <div key={adapter.id} className="card card-pad" style={{ padding: "10px 12px" }}>
                <div className="row between">
                  <strong className="small">{adapter.label}</strong>
                  <span className={`badge ${adapter.id === capability.adapter ? "badge-primary" : ""}`}>
                    {adapter.id === capability.adapter ? "configured" : "available"}
                  </span>
                </div>
                <div className="small muted mono" style={{ marginTop: 4 }}>{adapter.id}</div>
                {!adapter.allowed ? (
                  <div className="small" style={{ marginTop: 6, color: "var(--ui-error, var(--primary))" }}>
                    Not available in {PROJECT.mode} mode / {PROJECT.runtime} runtime.
                  </div>
                ) : null}
                {adapter.note ? <div className="small muted" style={{ marginTop: 6 }}>{adapter.note}</div> : null}
                {adapter.env.length > 0 ? (
                  <div className="row wrap" style={{ marginTop: 6 }}>
                    {adapter.env.flatMap((requirement) =>
                      requirement.keys.map((key) => (
                        <span key={key} className="kbd">{key}</span>
                      )),
                    )}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="stack-sm">
            <div className="field-label">Packages</div>
            <div className="row wrap">
              {capability.packages.length > 0 ? (
                capability.packages.map((pkg) => (
                  <span key={pkg} className="kbd">{pkg}</span>
                ))
              ) : (
                <span className="small muted">No extra packages in the {capability.state} state.</span>
              )}
            </div>
          </div>

          <div className="stack-sm">
            <div className="field-label">Lifecycle commands</div>
            <pre className="code-block">{`navin enable ${capability.id}${capability.adapter !== capability.id ? ` --adapter ${capability.adapter}` : ""}
navin stage ${capability.id}
navin remove ${capability.id}`}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Capabilities() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visible = useMemo(() => PROJECT.capabilities.filter((capability) => matches(capability, filter)), [filter]);
  const selected = selectedId ? PROJECT.capabilities.find((capability) => capability.id === selectedId) ?? null : null;
  const counts = useMemo(
    () => ({
      enabled: PROJECT.capabilities.filter((capability) => capability.state === "enabled").length,
      staged: PROJECT.capabilities.filter((capability) => capability.state === "staged").length,
      absent: PROJECT.capabilities.filter((capability) => capability.state === "absent").length,
      shared: PROJECT.capabilities.filter((capability) => capability.scope === "shared").length,
    }),
    [],
  );

  return (
    <>
      <div className="row between wrap">
        <div>
          <h2 style={{ fontSize: 20 }}>Capability lifecycle</h2>
          <p className="small muted" style={{ marginTop: 4 }}>
            {counts.enabled} enabled · {counts.staged} staged · {counts.absent} absent · {counts.shared} shared scope
          </p>
        </div>
        <div className="tabs" role="tablist" aria-label="Filter capabilities">
          {FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              className="tab"
              aria-selected={filter === entry.id}
              onClick={() => setFilter(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {visible.map((capability) => (
          <button key={capability.id} type="button" className="card app-card" onClick={() => setSelectedId(capability.id)}>
            <div className="row between">
              <strong style={{ fontSize: 14 }}>{capability.label}</strong>
              <StateBadge state={capability.state} />
            </div>
            <div className="small muted">{capability.adapterLabel}</div>
            {capability.state === "staged" ? (
              <div className="small muted">fallback: {capability.fallbackLabel}</div>
            ) : capability.state === "enabled" ? (
              <div className="small muted">serving: {capability.activeLabel}</div>
            ) : (
              <div className="small muted">not installed</div>
            )}
            <div className="row wrap" style={{ marginTop: "auto" }}>
              {capability.scope === "shared" ? <span className="badge badge-shared">shared</span> : null}
              <span className="badge">{capability.category}</span>
              {capability.packages.length > 0 ? <span className="badge">{capability.packages.length} pkg</span> : null}
            </div>
          </button>
        ))}
      </div>

      {selected ? <CapabilityDrawer capability={selected} onClose={() => setSelectedId(null)} /> : null}
    </>
  );
}