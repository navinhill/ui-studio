"use client"

import type { ReactNode } from "react"
import { Check, Palette } from "lucide-react"
import { THEME_PRESETS } from "@navin_hill/ui-studio-theme"
import type { TemplateProvenance } from "@navin_hill/ui-studio-templates"
import { Sentry, trackStudioEvent } from "../../observability"
import { useStudioThemeActions } from "../../workbench/theme-actions"

export interface TemplateDemoPage<Id extends string = string> {
  id: Id
  label: string
}

export interface TemplateDemoDetailOption {
  value: string
  label: string
}

export interface TemplateDemoChromeProps<Id extends string = string> {
  /** Template slug for telemetry and attribution. */
  slug?: string
  pages: ReadonlyArray<TemplateDemoPage<Id>>
  activePage: Id
  onSelectPage: (page: Id) => void
  /** Detail-page items for the active collection page (slug switcher). */
  detailOptions?: ReadonlyArray<TemplateDemoDetailOption>
  activeDetail?: string
  onSelectDetail?: (value: string) => void
  /** `manifest.suggestedPreset` — the theme preset designed for this template. */
  suggestedPreset?: string
  /** Optional provenance metadata to display original owner credit and notice of changes. */
  provenance?: TemplateProvenance
  children: ReactNode
}

function SuggestedPresetChip({ presetId, slug }: { presetId?: string; slug?: string }) {
  const actions = useStudioThemeActions()
  const preset = presetId ? THEME_PRESETS.find((entry) => entry.id === presetId) : undefined
  if (!actions || !preset) return null
  const active = actions.activePresetId === preset.id
  const label = active ? `${preset.title} theme preset applied` : `Apply the ${preset.title} theme preset`
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={() => {
        if (!active) {
          actions.applyPreset(preset.id)
          trackStudioEvent("studio_template_preset_applied", { template_slug: slug ?? preset.id, preset_id: preset.id })
          Sentry.addBreadcrumb({ category: "templates", message: `Applied template preset ${preset.id}`, level: "info" })
        }
      }}
      className={
        "ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors " +
        (active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
      }
    >
      {active ? <Check className="size-4" aria-hidden="true" /> : <Palette className="size-4" aria-hidden="true" />}
      {preset.title}
    </button>
  )
}

/**
 * Shared showcase chrome for the converted Framer templates: page tabs, detail-item
 * switcher, one-click suggested theme preset chip, observability hooks, and provenance credit.
 */
export function TemplateDemoChrome<Id extends string>({
  slug,
  pages,
  activePage,
  onSelectPage,
  detailOptions,
  activeDetail,
  onSelectDetail,
  suggestedPreset,
  provenance,
  children,
}: TemplateDemoChromeProps<Id>) {
  const handleSelectPage = (page: Id) => {
    onSelectPage(page)
    trackStudioEvent("studio_template_page_switched", { template_slug: slug ?? "unknown", page })
    Sentry.addBreadcrumb({ category: "templates", message: `Switched template ${slug ?? "unknown"} page to ${page}`, level: "info" })
  }

  const handleSelectDetail = (value: string) => {
    onSelectDetail?.(value)
    trackStudioEvent("studio_template_detail_switched", { template_slug: slug ?? "unknown", page: activePage, detail_slug: value })
  }

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {pages.map(({ id, label }) => {
          const active = id === activePage
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectPage(id)}
              className={
                active
                  ? "h-9 rounded-full bg-foreground px-4 text-sm font-medium text-background"
                  : "h-9 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {label}
            </button>
          )
        })}
        <SuggestedPresetChip presetId={suggestedPreset} slug={slug} />
      </div>
      {detailOptions && detailOptions.length > 0 && onSelectDetail ? (
        <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Detail item">
          {detailOptions.map((option) => {
            const active = activeDetail === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectDetail(option.value)}
                className={
                  active
                    ? "h-8 rounded-sm bg-primary px-3 text-xs font-medium text-primary-foreground"
                    : "h-8 rounded-sm border border-border px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {option.label}
              </button>
            )
          })}
        </div>
      ) : null}
      <div className="overflow-clip rounded-[var(--ui-radius-panel)] border border-border bg-background">
        {children}
      </div>
      {provenance?.originalOwner || provenance?.notice ? (
        <p className="mt-2.5 text-xs text-muted-foreground">
          {provenance.originalOwner ? <>Credit: {provenance.originalOwner}. </> : null}
          {provenance.notice ?? null}
        </p>
      ) : null}
    </div>
  )
}
