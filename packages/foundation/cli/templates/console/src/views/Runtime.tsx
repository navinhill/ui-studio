import { PROJECT } from "../generated";
import { Icon } from "../icons";
import type { LiveStatus } from "../useLiveStatus";

interface RuntimeProps {
  live: { status: LiveStatus | null; error: string | null; loading: boolean };
}

export function Runtime({ live }: RuntimeProps) {
  const requiredEnv = PROJECT.envKeys.filter((entry) => entry.required);
  const stagedEnv = PROJECT.envKeys.filter((entry) => !entry.required);
  const active = PROJECT.capabilities.filter((capability) => capability.state !== "absent");

  return (
    <>
      <section className="card" aria-label="Live API">
        <div className="card-header">
          <span className="card-title">Live API</span>
          {PROJECT.hasServer ? (
            live.status ? (
              <span className="badge badge-enabled"><span className="dot" /> connected</span>
            ) : live.error ? (
              <span className="badge badge-staged">unreachable</span>
            ) : (
              <span className="badge">checking…</span>
            )
          ) : (
            <span className="badge">client-only</span>
          )}
        </div>
        <div className="card-pad stack-sm">
          {!PROJECT.hasServer ? (
            <div className="notice notice-info">
              <Icon name="cpu" />
              <div>
                <strong>{PROJECT.mode} mode has no API server.</strong> Capabilities resolve from the deterministic snapshot in{" "}
                <span className="mono">src/generated.ts</span> and the project runs entirely client-side.
              </div>
            </div>
          ) : live.status ? (
            <>
              <div className="small muted">
                Connected to <span className="mono">/api/project/status</span> at {live.status.checkedAt} ·{" "}
                {live.status.capabilities.filter((capability) => capability.state !== "absent").length} active capabilities ·{" "}
                {live.status.packages.length} packages
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Capability</th><th>State</th><th>Adapter</th><th>Serving</th></tr>
                  </thead>
                  <tbody>
                    {live.status.capabilities
                      .filter((capability) => capability.state !== "absent")
                      .map((capability) => (
                        <tr key={capability.id}>
                          <td className="mono">{capability.id}</td>
                          <td><span className={`badge badge-${capability.state}`}>{capability.state}</span></td>
                          <td>{capability.adapterLabel}</td>
                          <td className="mono">{capability.activeAdapter}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : live.error ? (
            <div className="notice">
              <Icon name="alert" />
              <div>
                <strong>API not reachable ({live.error}).</strong> Start it with <span className="kbd">pnpm start</span> after{" "}
                <span className="kbd">pnpm build</span>, or run <span className="kbd">pnpm dev:api</span>. The UI keeps working from the
                embedded snapshot.
              </div>
            </div>
          ) : (
            <div className="small muted">Checking /api/project/status…</div>
          )}
        </div>
      </section>

      <div className="grid-2">
        <section className="card" aria-label="Doctor checks">
          <div className="card-header">
            <span className="card-title">Doctor preflight</span>
            <span className={`badge ${PROJECT.doctor.ok ? "badge-enabled" : "badge-staged"}`}>{PROJECT.doctor.ok ? "ready" : "needs env"}</span>
          </div>
          <div>
            {PROJECT.doctor.checks.length === 0 ? (
              <div className="empty">No environment checks required for this configuration.</div>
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
                  <span className="badge">{check.severity}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card" aria-label="Commands">
          <div className="card-header">
            <span className="card-title">Commands</span>
            <span className="card-sub mono">{PROJECT.name}</span>
          </div>
          <table className="table">
            <tbody>
              {PROJECT.tools.map((tool) => (
                <tr key={tool.command}>
                  <td className="mono" style={{ whiteSpace: "nowrap" }}>{tool.command}</td>
                  <td className="muted small">{tool.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="grid-2">
        <section className="card" aria-label="Profiles">
          <div className="card-header">
            <span className="card-title">Deployments &amp; profiles</span>
            <span className="card-sub">{PROJECT.mode} · {PROJECT.runtime}</span>
          </div>
          <table className="table">
            <thead>
              <tr><th>Profile</th><th>Theme</th><th>Summary</th></tr>
            </thead>
            <tbody>
              {PROJECT.profiles.map((profile) => (
                <tr key={profile.name}>
                  <td className="mono">{profile.name}</td>
                  <td>{profile.theme ?? "—"}</td>
                  <td className="muted small">{profile.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="card-pad small muted" style={{ borderTop: "1px solid var(--border)" }}>
            Shared-scope capabilities:{" "}
            {PROJECT.capabilities.filter((cap) => cap.scope === "shared").map((cap) => cap.id).join(", ") || "none"}.
          </div>
        </section>

        <section className="card" aria-label="Environment">
          <div className="card-header">
            <span className="card-title">Environment</span>
            <span className="card-sub mono">.env.example</span>
          </div>
          <div className="card-pad stack-sm">
            {requiredEnv.length > 0 ? (
              <div className="row wrap">
                {requiredEnv.map((entry) => (
                  <span key={entry.key} className="kbd" title={`${entry.capability} (${entry.state})`}>{entry.key}</span>
                ))}
              </div>
            ) : (
              <div className="small muted">No required environment variables — enabled capabilities run locally.</div>
            )}
            {stagedEnv.length > 0 ? (
              <details>
                <summary className="small muted" style={{ cursor: "pointer" }}>
                  {stagedEnv.length} staged keys from .env.example (not required until promoted)
                </summary>
                <div className="row wrap" style={{ marginTop: 8 }}>
                  {stagedEnv.map((entry) => (
                    <span key={entry.key} className="kbd" title={`${entry.capability} (${entry.state})`}>{entry.key}</span>
                  ))}
                </div>
              </details>
            ) : null}
          </div>
        </section>
      </div>

      <section className="card" aria-label="Packages">
        <div className="card-header">
          <span className="card-title">Planned packages</span>
          <span className="card-sub">{PROJECT.packages.length} npm packages</span>
        </div>
        <div className="card-pad row wrap">
          {PROJECT.packages.map((pkg) => (
            <span key={pkg} className="kbd">{pkg}</span>
          ))}
        </div>
      </section>

      <section className="card" aria-label="Config inspector">
        <details>
          <summary className="card-header" style={{ cursor: "pointer" }}>
            <span className="card-title">Config &amp; capability inspector</span>
            <span className="card-sub mono">{PROJECT.configPath}</span>
          </summary>
          <div className="card-pad stack">
            <div className="row wrap">
              {active.map((cap) => (
                <span key={cap.id} className={`badge badge-${cap.state}`}>
                  {cap.id}={cap.state}
                  {cap.adapter ? `:${cap.adapter}` : ""}
                  {cap.scope === "shared" ? "@shared" : ""}
                </span>
              ))}
            </div>
            <pre className="code-block">{PROJECT.configJson}</pre>
          </div>
        </details>
      </section>
    </>
  );
}