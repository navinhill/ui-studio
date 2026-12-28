import { PROJECT } from "../generated";
import { Icon, appIcon } from "../icons";
import { presetLabel } from "../theme";
import type { LiveStatus } from "../useLiveStatus";

interface OverviewProps {
  openApp: (appId: string) => void;
  openView: (view: "capabilities" | "runtime" | "theme") => void;
  live: LiveStatus | null;
}

export function Overview({ openApp, openView, live }: OverviewProps) {
  const enabled = PROJECT.capabilities.filter((cap) => cap.state === "enabled");
  const staged = PROJECT.capabilities.filter((cap) => cap.state === "staged");
  const facts: [string, string][] = [
    ["Archetype", `${PROJECT.archetypeLabel}${PROJECT.flavorLabel ? ` · ${PROJECT.flavorLabel}` : ""}`],
    ...(PROJECT.studioLabel ? ([["Domain studio", `${PROJECT.studioLabel}`]] as [string, string][]) : []),
    ["Mode", PROJECT.mode],
    ["Runtime", PROJECT.runtime],
    ["Authoring", PROJECT.authoring],
    ["Theme preset", presetLabel(PROJECT.theme)],
    ...(PROJECT.template ? ([["Template", PROJECT.template]] as [string, string][]) : []),
  ];

  return (
    <>
      <section className="card hero" aria-label="Project summary">
        <span className="hero-eyebrow">
          <Icon name="spark" size={13} /> {PROJECT.archetypeLabel}
          {PROJECT.flavorLabel ? ` · ${PROJECT.flavorLabel}` : ""}
        </span>
        <h2>{PROJECT.title}</h2>
        <p className="lead">{PROJECT.description}</p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={() => openView("capabilities")}>
            <Icon name="capabilities" /> Explore capabilities
          </button>
          {PROJECT.apps.some((app) => app.id === "mission-control") ? (
            <button type="button" className="btn" onClick={() => openApp("mission-control")}>
              <Icon name="mission" /> Open Mission Control
            </button>
          ) : null}
          <button type="button" className="btn" onClick={() => openView("theme")}>
            <Icon name="theme" /> Theme Studio
          </button>
        </div>
      </section>

      <section className="stat-grid" aria-label="Key numbers">
        <div className="card stat">
          <div className="stat-label">Apps</div>
          <div className="stat-value">{PROJECT.apps.length}</div>
          <div className="stat-sub">{new Set(PROJECT.apps.map((app) => app.group)).size} groups</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Capabilities</div>
          <div className="stat-value">
            {enabled.length}
            <span className="muted" style={{ fontSize: 14, fontWeight: 500 }}> enabled</span>
          </div>
          <div className="stat-sub">{staged.length} staged · {PROJECT.capabilities.length - enabled.length - staged.length} absent</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Profiles</div>
          <div className="stat-value">{PROJECT.profiles.length}</div>
          <div className="stat-sub">{PROJECT.profiles.length > 1 ? PROJECT.profiles.map((p) => p.name).join(", ") : "root config only"}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">{PROJECT.hasServer ? "API" : "Runtime"}</div>
          <div className="stat-value">{PROJECT.hasServer ? (live ? "Live" : "Local") : "Client"}</div>
          <div className="stat-sub">
            {PROJECT.hasServer ? (live ? `checked ${live.checkedAt.slice(11, 19)}Z` : "embedded snapshot") : `${PROJECT.mode} mode`}
          </div>
        </div>
      </section>

      {staged.length > 0 ? (
        <section className="notice" aria-label="Staged capabilities">
          <Icon name="layers" />
          <div>
            <strong>{staged.length} staged {staged.length === 1 ? "capability" : "capabilities"}</strong>{" "}
            <span className="muted">installed and typed, resolving through their deterministic fallback until promoted:</span>{" "}
            {staged.map((cap) => (
              <span key={cap.id} className="badge badge-staged" style={{ marginRight: 6 }}>
                {cap.id} → {cap.fallbackLabel}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <section className="stack" aria-label="Apps">
        <div className="row between">
          <h3 style={{ fontSize: 17 }}>Included apps</h3>
          <span className="small muted">{PROJECT.apps.length} installed in this project</span>
        </div>
        <div className="grid-3">
          {PROJECT.apps.map((app) => (
            <button key={app.id} type="button" className="card app-card" onClick={() => openApp(app.id)}>
              <div className="row between">
                <span className="row" style={{ gap: 8 }}>
                  <Icon name={appIcon(app.id, app.group)} />
                  <h3>{app.label}</h3>
                </span>
                <span className="badge">{app.kind === "domain" ? "Domain" : app.kind === "featured" ? "Featured" : "Horizontal"}</span>
              </div>
              <p>{app.description}</p>
              <div className="row wrap small muted" style={{ marginTop: "auto" }}>
                <span>{app.group}</span>
                {(app.capabilities ?? []).map((cap) => (
                  <span key={cap} className="badge">{cap}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="card" aria-label="Install flow facts">
        <div className="card-header">
          <span className="card-title">Install flow</span>
          <span className="card-sub mono">{PROJECT.configPath}</span>
        </div>
        <div className="card-pad">
          <table className="table">
            <tbody>
              {facts.map(([label, value]) => (
                <tr key={label}>
                  <td className="muted" style={{ width: 160 }}>{label}</td>
                  <td style={{ fontWeight: 550 }}>{value}</td>
                </tr>
              ))}
              <tr>
                <td className="muted">Profiles</td>
                <td>
                  <div className="row wrap">
                    {PROJECT.profiles.map((profile) => (
                      <span key={profile.name} className="badge" title={profile.summary}>{profile.name}</span>
                    ))}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}