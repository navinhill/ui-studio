import { Icon } from "../icons";
import { PRESET_COUNT, PRESET_GROUPS, presetChoices, presetLabel, presetSwatches } from "../theme";

interface ThemeStudioProps {
  preset: string;
  dark: boolean;
  onPreset: (presetId: string) => void;
  onDark: (dark: boolean) => void;
}

const CHART_SWATCHES = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];

export function ThemeStudio({ preset, dark, onPreset, onDark }: ThemeStudioProps) {
  const choices = presetChoices();
  const swatches = presetSwatches(preset);

  return (
    <>
      <section className="card hero" aria-label="Theme engine">
        <span className="hero-eyebrow"><Icon name="theme" size={13} /> @navin_hill/ui-studio-theme</span>
        <h2>{presetLabel(preset)}</h2>
        <p className="lead">
          This project renders through the OKLCH parametric theme engine: {PRESET_COUNT} curated presets across {PRESET_GROUPS.length} groups,
          live light/dark modes and WCAG AA contrast auditing. Picking a preset rewrites the token sheet instantly.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn" onClick={() => onDark(!dark)}>
            <Icon name={dark ? "sun" : "moon"} /> {dark ? "Light mode" : "Dark mode"}
          </button>
          <span className="badge">{preset}</span>
          <span className="badge">{dark ? "dark" : "light"}</span>
        </div>
      </section>

      <section className="stack" aria-label="Presets">
        <div className="row between">
          <h3 style={{ fontSize: 17 }}>Presets</h3>
          <span className="small muted">navin_hill · Templates · Brands + project preset</span>
        </div>
        <div className="preset-grid">
          {choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              className="card preset-card"
              aria-pressed={preset === choice.id}
              onClick={() => onPreset(choice.id)}
            >
              <div className="row between">
                <strong className="small">{choice.title}</strong>
                <span className="badge">{choice.badge ?? "Custom"}</span>
              </div>
              <div className="swatch-strip" aria-hidden="true">
                {presetSwatches(choice.id).map((color, index) => (
                  <span key={index} className="swatch" style={{ background: color }} />
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="card" aria-label="Token sheet">
        <div className="card-header">
          <span className="card-title">Component preview</span>
          <span className="card-sub">Live tokens from {presetLabel(preset)}</span>
        </div>
        <div className="card-pad stack">
          <div className="row wrap">
            <button type="button" className="btn btn-primary">Primary action</button>
            <button type="button" className="btn">Secondary action</button>
            <button type="button" className="btn btn-ghost">Ghost action</button>
            <span className="badge badge-enabled"><span className="dot" /> enabled</span>
            <span className="badge badge-staged">staged</span>
            <span className="badge badge-shared">shared</span>
          </div>
          <div className="row wrap">
            <input className="input" defaultValue="Input control" aria-label="Sample input" />
            <select className="select" defaultValue="local" aria-label="Sample select">
              <option value="local">local</option>
              <option value="cloud">cloud</option>
            </select>
            <span className="kbd">navin doctor</span>
          </div>
          <div className="grid-3">
            {swatches.map((color, index) => (
              <div key={index} className="card card-pad" style={{ padding: 12 }}>
                <div className="swatch" style={{ width: "100%", height: 44, background: color, marginBottom: 8 }} />
                <div className="mono small muted">{["background", "primary", "highlight", "secondary", "chart-1", "foreground"][index]}</div>
              </div>
            ))}
          </div>
          <div className="stack-sm">
            <div className="field-label">Chart palette</div>
            <div className="swatch-strip">
              {CHART_SWATCHES.map((token) => (
                <span key={token} className="swatch" style={{ background: `var(${token})`, width: 36, height: 36 }} title={token} />
              ))}
            </div>
          </div>
          <div className="stack-sm">
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700 }}>Display heading</div>
            <div style={{ fontSize: 15 }}>Body copy uses the UI font role and semantic foreground token.</div>
            <div className="mono small muted">mono / telemetry / v0.1.0</div>
          </div>
        </div>
      </section>
    </>
  );
}