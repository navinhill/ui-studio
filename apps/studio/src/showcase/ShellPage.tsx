import { Suspense, useState, type CSSProperties } from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

import type { CatalogItem } from "../catalog/types"
import { getShell } from "./shells"
import {
  SHELL_DEFINITIONS, ShellConfigProvider, defaultShellConfig, loadAllShellConfigs, persistShellConfigs,
  type ShellConfig,
} from "./shells/shell-config"

const HEADER_OPTIONS = [
  { value: "full", label: "Full" }, { value: "minimal", label: "Minimal" }, { value: "hidden", label: "Hidden" },
] as const
const NAV_OPTIONS = [
  { value: "full", label: "Full" }, { value: "compact", label: "Compact" }, { value: "hidden", label: "Hidden" },
] as const
const SURFACE_OPTIONS = [
  { value: "flat", label: "Flat" }, { value: "elevated", label: "Elevated" },
] as const
const DENSITY_OPTIONS = [
  { value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" },
] as const

function Dial<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="workbench-label text-[10px] text-muted-foreground">{label}</span>
      <div className="inline-flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] p-0.5" role="group" aria-label={label}>
        {options.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="xs"
            variant={value === option.value ? "default" : "ghost"}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className="rounded-[calc(var(--ui-radius-control)-2px)]"
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/** Renders one curated app template with its live configuration controls. */
export function ShellPage({ item, breadcrumb }: { item: CatalogItem; breadcrumb?: string[] }) {
  const Shell = getShell(item.name)
  const demo = item.demos[0]
  const definition = SHELL_DEFINITIONS[item.name]
  const [configs, setConfigs] = useState(loadAllShellConfigs)
  const config: ShellConfig = configs[item.name] ?? defaultShellConfig(item.name)

  const update = (patch: Partial<ShellConfig>) => setConfigs((current) => {
    const next = { ...current, [item.name]: { ...config, ...patch } }
    persistShellConfigs(next)
    return next
  })
  const toggleSection = (id: string) => update({ sections: { ...config.sections, [id]: config.sections[id] === false } })
  const reset = () => setConfigs((current) => {
    const next = { ...current, [item.name]: defaultShellConfig(item.name) }
    persistShellConfigs(next)
    return next
  })

  // Compact density tightens Tailwind's spacing scale inside the preview only.
  const previewStyle: CSSProperties | undefined = config.density === "compact"
    ? ({ "--spacing": "calc(0.25rem * var(--ui-density) * 0.8)" } as CSSProperties)
    : undefined

  return (
    <article className="studio-content mx-auto flex flex-col gap-8 px-8 py-10">
      <header className="flex flex-col gap-2">
        {breadcrumb?.length ? (
          <p className="workbench-label text-muted-foreground">{breadcrumb.join(" · ")}</p>
        ) : null}
        <h1 className="studio-page-title font-heading font-semibold">{item.title}</h1>
        {item.description ? (
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">{item.description}</p>
        ) : null}
      </header>
      {Shell && demo ? (
        <>
          <Card className="gap-0 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-4 text-sm ring-0" data-shell-configurator="">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="workbench-label text-muted-foreground">App configuration</span>
              <Button type="button" size="icon-xs" variant="ghost" aria-label="Reset configuration" title="Reset configuration" onClick={reset}>
                <RotateCcw className="size-3.5" />
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
              {definition?.hasHeader ? <Dial label="Header" value={config.header} options={HEADER_OPTIONS} onChange={(header) => update({ header })} /> : null}
              {definition?.hasNav ? <Dial label="Navigation" value={config.nav} options={NAV_OPTIONS} onChange={(nav) => update({ nav })} /> : null}
              <Dial label="Surface" value={config.surface} options={SURFACE_OPTIONS} onChange={(surface) => update({ surface })} />
              <Dial label="Density" value={config.density} options={DENSITY_OPTIONS} onChange={(density) => update({ density })} />
            </div>
            {definition?.sections.length ? (
              <>
                <Separator className="my-3" />
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sections">
                  {definition.sections.map((section) => {
                    const enabled = config.sections[section.id] !== false
                    return (
                      <Button
                        key={section.id}
                        type="button"
                        size="xs"
                        variant="outline"
                        aria-pressed={enabled}
                        onClick={() => toggleSection(section.id)}
                        className={"rounded-full " + (enabled ? "border-primary/40 bg-[var(--ui-control-active-bg)] text-primary" : "text-muted-foreground line-through")}
                      >
                        {section.label}
                      </Button>
                    )
                  })}
                </div>
              </>
            ) : null}
          </Card>
          <section className="flex flex-col gap-3" data-demo={demo.id} data-state="ready">
            <div
              className="@container overflow-hidden rounded-[var(--ui-radius-shell)] border border-border bg-background shadow-[var(--shadow-sm)]"
              data-preview=""
              data-shell-preview=""
              data-shell-surface={config.surface}
              data-shell-density={config.density}
              style={previewStyle}
            >
              <ShellConfigProvider config={config}>
                <Suspense fallback={<div className="bg-muted/30 min-h-[420px] w-full animate-pulse" />}>
                  <Shell />
                </Suspense>
              </ShellConfigProvider>
            </div>
          </section>
        </>
      ) : null}
    </article>
  )
}
