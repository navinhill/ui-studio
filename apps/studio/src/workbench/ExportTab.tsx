import { useMemo, useState } from "react"

import { COLOR_FORMATS, formatTone, themeCss, type ColorFormat, type Layer, type Mode, type ThemeParams, type Tone } from "@navin_hill/ui-studio-theme"

import { CodePreview, Section, SelectField, Swatch } from "./controls"
interface ExportTabProps { theme: ThemeParams; mode: Mode; openSections: string[]; toggleSection: (id: string) => void }

export function ExportTab({ theme, mode, openSections, toggleSection }: ExportTabProps) {
  const [format, setFormat] = useState<ColorFormat>("oklch")
  const json = useMemo(() => JSON.stringify(theme, null, 2), [theme])
  const css = useMemo(() => themeCss(theme, format), [theme, format])
  const colors = theme.colors[mode]
  const swatches: { label: string; tone: Tone | Layer }[] = [
    { label: "Accent", tone: colors.accent }, { label: "Secondary", tone: colors.secondary },
    { label: "Ink", tone: colors.ink }, { label: "Background", tone: colors.background },
    { label: "Shell", tone: colors.surfaces.shell }, { label: "Rail", tone: colors.surfaces.rail },
    { label: "Panel", tone: colors.surfaces.panel }, { label: "Surface", tone: colors.surfaces.surface },
    { label: "Divider", tone: colors.dividers.tone }, { label: "Shadow", tone: colors.shadow.tone },
    ...colors.graphs.map((graph, index) => ({ label: "Graph " + (index + 1), tone: graph })),
  ]
  return (
    <>
      <Section title="Token Snapshot" open={openSections.includes("tokens")} onToggle={() => toggleSection("tokens")}>
        <CodePreview value={json} copyLabel="Copy Token Snapshot" />
      </Section>
      <Section title="Resolved Styles" open={openSections.includes("css")} onToggle={() => toggleSection("css")}>
        <SelectField
          label="Color Format"
          value={format}
          options={COLOR_FORMATS.map((value) => ({ value, label: value.toUpperCase() }))}
          onValueChange={(next) => setFormat(next as ColorFormat)}
        />
        <CodePreview value={css} copyLabel="Copy Resolved Styles" />
      </Section>
      <Section title="Palette Swatches" open={openSections.includes("swatches")} onToggle={() => toggleSection("swatches")}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-2">
          {swatches.map((swatch) => <Swatch key={swatch.label} label={swatch.label} value={formatTone(swatch.tone, format)} />)}
        </div>
      </Section>
    </>
  )
}
