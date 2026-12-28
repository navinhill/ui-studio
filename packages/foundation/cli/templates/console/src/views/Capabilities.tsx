import { useMemo, useState } from "react";

import { PROJECT, type GeneratedCapability } from "../generated";
import { Icon } from "../icons";

type Filter = "all" | "enabled" | "staged" | "absent" | "shared";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "enabled", label: "Enabled" },
  { id: "staged", label: "Staged" },
  { id: "absent", label: "Absent" },
  { id: "shared", label: "Shared" },
];

function matches(capability: GeneratedCapability, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "shared") return capability.scope === "shared";
  return capability.state === filter;
}

function StateBadge({ state }: { state: GeneratedCapability["state"] }) {
  return <span className={`badge badge-${state}`}>{state}</span>;
}

function servingLabel(capability: GeneratedCapability): string {
  return capability.state === "staged" ? capability.fallbackLabel : capability.activeLabel;
}

function CapabilityDrawer({ capability, onClose }: { capability: GeneratedCapability; onClose: () => void }) {
  const serving = servingLabel(capability);
  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label={`${capability.label} details`} onClick={onClose}>
      <div className="drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <div className="row" style={{ gap: 8 }}>
            <strong style={{ fontSize: 15 }}>{capability.label}</strong>
            <StateBadge state={capability.state} />
            {capability.scope === "shared" ? <span className="badge badge-shared">shared</span> : null}
          </div>
          <button type="button" className="btn btn-icon btn-ghost" aria-label="Close" title="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer-body">
          <table className="table">
            <tbody>
              <tr><td className="muted">Adapter</td><td>{capability.adapterLabel}</td></tr>
              {serving !== capability.adapterLabel ? (
                <tr><td className="muted">{capability.state === "staged" ? "Fallback" : "Serving"}</td><td>{serving}</td></tr>
              ) : null}
              {capability.requires.length > 0 ? (
                <tr><td className="muted">Requires</td><td className="mono">{capability.requires.join(", ")}</td></tr>
              ) : null}
            </tbody>
          </table>

          {capability.adapters.length > 1 ? (
            <div className="stack-sm">
              {capability.adapters.map((adapter) => (
                <div key={adapter.id} className="card card-pad" style={{ padding: "10px 12px" }}>
                  <div className="row between">
                    <strong className="small">{adapter.label}</strong>
                    {adapter.id === capability.adapter ? <span className="badge badge-primary">configured</span> : null}
                  </div>
                  {!adapter.allowed ? (
                    <div className="small" style={{ marginTop: 6, color: "var(--ui-error, var(--primary))" }}>
                      Unavailable in {PROJECT.mode} / {PROJECT.runtime}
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
          ) : null}

          {capability.packages.length > 0 ? (
            <div className="row wrap">
              {capability.packages.map((pkg) => (
                <span key={pkg} className="kbd">{pkg}</span>
              ))}
            </div>
          ) : null}

          <pre className="code-block">{`navin enable ${capability.id}${capability.adapter !== capability.id ? ` --adapter ${capability.adapter}` : ""}\nnavin stage ${capability.id}\nnavin remove ${capability.id}`}</pre>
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

  return (
    <>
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

      <div className="grid-3">
        {visible.map((capability) => (
          <button key={capability.id} type="button" className="card tile" onClick={() => setSelectedId(capability.id)}>
            <div className="row between">
              <strong>{capability.label}</strong>
              <StateBadge state={capability.state} />
            </div>
            <div className="small muted">
              {capability.adapterLabel}
              {capability.state === "staged" && capability.fallbackLabel !== capability.adapterLabel ? ` → ${capability.fallbackLabel}` : ""}
            </div>
            {capability.scope === "shared" ? <span className="badge badge-shared">shared</span> : null}
          </button>
        ))}
      </div>

      {selected ? <CapabilityDrawer capability={selected} onClose={() => setSelectedId(null)} /> : null}
    </>
  );
}
