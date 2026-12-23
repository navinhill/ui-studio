import { initPostHog, posthog, trackStudioEvent, trackStudioPageview } from "./posthog"
import { initSentry, openStudioFeedback, Sentry, sentryLogger, sentryMetrics } from "./sentry"

export function initStudioObservability() {
  // Initialize PostHog first so Sentry can attach PostHog's native cross-linking integration.
  initPostHog()
  initSentry()
}

export function trackPresetApplied(presetId: string, group?: string) {
  trackStudioEvent("studio_preset_applied", { preset_id: presetId, preset_group: group ?? "custom" })
  Sentry.addBreadcrumb({ category: "theme", message: `Applied preset ${presetId}`, level: "info", data: { presetId, group } })
  sentryMetrics.count("studio.preset.applied", 1, { attributes: { preset_id: presetId, group: group ?? "custom" } })
}

export function trackStyleApplied(styleId: string) {
  trackStudioEvent("studio_style_applied", { style_id: styleId })
  Sentry.addBreadcrumb({ category: "theme", message: `Applied style ${styleId}`, level: "info", data: { styleId } })
  sentryMetrics.count("studio.style.applied", 1, { attributes: { style_id: styleId } })
}

export function trackModeToggled(mode: "light" | "dark") {
  trackStudioEvent("studio_mode_toggled", { mode })
  Sentry.setTag("color_mode", mode)
}

export function trackThemeSaved(name: string) {
  trackStudioEvent("studio_theme_saved", { theme_name: name })
  sentryLogger.info("Studio theme saved", { theme_name: name })
}

export { openStudioFeedback, posthog, Sentry, sentryLogger, sentryMetrics, trackStudioEvent, trackStudioPageview }
