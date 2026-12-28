import { PROJECT } from "../generated";
import { Icon } from "../icons";
import type { LiveStatus } from "../useLiveStatus";

interface RuntimeProps {
  live: { status: LiveStatus | null; error: string | null; loading: boolean };
}

export function Runtime({ live }: RuntimeProps) {
  const requiredEnv = PROJECT.envKeys.filter((entry) => entry.required);
  const stagedEnv = PROJECT.envKeys.filter((entry) => !entry.required);

  return (
    <>
      <section className="card" aria-label="API">
        <div className="card-header">
          <span className="card-title">API</span>
          {PROJECT.hasServer ? (
            live.status ? (
              <span className="badge badge-enabled"><span className="dot" /> live</span>
            ) : live.error ? (
              <span className="badge badge-staged">offline</span>
            ) : (
              <span className="badge">checking</span>
            )
          ) : (
            <span className="badge">client</span>
          )}
        </div>
        {PROJECT.hasServer && live.status ? (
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
        ) : PROJECT.hasServer && live.error ? (
          <div className="empty">API offline · {live.error}</div>
        ) : null}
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

      <div className="grid-2">
        <section className="card" aria-label="Environment">
          <div className="card-header">
            <span className="card-title">Environment</span>
          </div>
          <div className="card-pad row wrap">
            {requiredEnv.length === 0 && stagedEnv.length === 0 ? <span className="small muted">None</span> : null}
            {requiredEnv.map((entry) => (
              <span key={entry.key} className="kbd">{entry.key}</span>
            ))}
            {stagedEnv.map((entry) => (
              <span key={entry.key} className="kbd" style={{ opacity: 0.6 }}>{entry.key}</span>
            ))}
          </div>
        </section>

        <section className="card" aria-label="Profiles">
          <div className="card-header">
            <span className="card-title">Profiles</span>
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
                  <td className="small muted">{profile.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card" aria-label="Config">
        <details>
          <summary className="card-header" style={{ cursor: "pointer" }}>
            <span className="card-title">Config</span>
            <span className="card-sub mono">{PROJECT.configPath}</span>
          </summary>
          <div className="card-pad">
            <pre className="code-block">{PROJECT.configJson}</pre>
          </div>
        </details>
      </section>
    </>
  );
}
