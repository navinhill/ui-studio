"use client"

import type { ReactNode } from "react"
import { Check, Palette } from "lucide-react"
import { THEME_PRESETS } from "@navin_hill/ui-studio-theme"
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
  pages: ReadonlyArray<TemplateDemoPage<Id>>
  activePage: Id
  onSelectPage: (page: Id) => void
  /** Detail-page items for the active collection page (slug switcher). */
  detailOptions?: ReadonlyArray<TemplateDemoDetailOption>
  activeDetail?: string
  onSelectDetail?: (value: string) => void
  /** `manifest.suggestedPreset` — the theme preset designed for this template. */
  suggestedPreset?: string
  children: ReactNode
}

function SuggestedPresetChip({ presetId }: { presetId?: string }) {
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
        if (!active) actions.applyPreset(preset.id)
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
 * switcher and a one-click chip that applies the template's suggested theme preset.
 */
export function TemplateDemoChrome<Id extends string>({
  pages,
  activePage,
  onSelectPage,
  detailOptions,
  activeDetail,
  onSelectDetail,
  suggestedPreset,
  children,
}: TemplateDemoChromeProps<Id>) {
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
              onClick={() => onSelectPage(id)}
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
        <SuggestedPresetChip presetId={suggestedPreset} />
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
                onClick={() => onSelectDetail(option.value)}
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
    </div>
  )
}
