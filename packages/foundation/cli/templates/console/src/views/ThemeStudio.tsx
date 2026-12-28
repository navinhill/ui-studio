import { presetChoices, presetSwatches } from "../theme";

interface ThemeStudioProps {
  preset: string;
  onPreset: (presetId: string) => void;
}

const SWATCH_TOKENS = ["background", "primary", "highlight", "secondary", "chart-1", "foreground"];
const CHART_SWATCHES = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];

export function ThemeStudio({ preset, onPreset }: ThemeStudioProps) {
  const choices = presetChoices();
  const swatches = presetSwatches(preset);

  return (
    <>
      <section className="preset-grid" aria-label="Presets">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className="card preset-card"
            aria-pressed={preset === choice.id}
            onClick={() => onPreset(choice.id)}
          >
            <strong className="small">{choice.title}</strong>
            <div className="swatch-strip" aria-hidden="true">
              {presetSwatches(choice.id).map((color, index) => (
                <span key={index} className="swatch" style={{ background: color }} />
              ))}
            </div>
          </button>
        ))}
      </section>

      <section className="card card-pad stack" aria-label="Preview">
        <div className="row wrap">
          <button type="button" className="btn btn-primary">Primary</button>
          <button type="button" className="btn">Secondary</button>
          <button type="button" className="btn btn-ghost">Ghost</button>
          <span className="badge badge-enabled"><span className="dot" /> enabled</span>
          <span className="badge badge-staged">staged</span>
          <span className="badge badge-shared">shared</span>
        </div>
        <div className="swatch-grid">
          {swatches.map((color, index) => (
            <div key={index} className="stack-sm">
              <div className="swatch" style={{ width: "100%", height: 44, background: color }} />
              <div className="mono small muted">{SWATCH_TOKENS[index]}</div>
            </div>
          ))}
        </div>
        <div className="row wrap">
          {CHART_SWATCHES.map((token) => (
            <span key={token} className="swatch" style={{ background: `var(${token})`, width: 36, height: 36 }} title={token} />
          ))}
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>Heading</div>
        <div style={{ fontSize: 15 }}>Body</div>
      </section>
    </>
  );
}
