import posthog from "posthog-js"

let initialized = false

function isTelemetryDisabled() {
  return import.meta.env.VITE_TELEMETRY_DISABLED === "1" || import.meta.env.VITE_TELEMETRY_DISABLED === "true"
}

export function initPostHog() {
  if (initialized || isTelemetryDisabled()) return null
  const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN?.trim()
  if (!token) return null

  const apiHost = import.meta.env.VITE_POSTHOG_HOST?.trim() || "https://us.i.posthog.com"

  posthog.init(token, {
    api_host: apiHost,
    person_profiles: "always",
    autocapture: true,
    capture_pageview: true,
    capture_pageleave: true,
    capture_exceptions: true,
    capture_performance: {
      web_vitals: true,
    },
    enable_heatmaps: true,
    disable_session_recording: false,
    session_recording: {
      maskAllInputs: false,
      maskInputOptions: {
        password: true,
      },
    },
    loaded: (ph) => {
      ph.register({
        app: "ui-studio",
        release: __UI_STUDIO_RELEASE__,
        environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
      })
    },
  })

  initialized = true
  return posthog
}

export function isPostHogReady() {
  return initialized
}

export function trackStudioPageview(group: string, name: string) {
  if (!initialized) return
  const path = group ? `/${group}${name ? `/${name}` : ""}` : "/"
  posthog.capture("$pageview", {
    $current_url: window.location.href,
    studio_route: path,
    studio_group: group || "home",
    studio_item: name || "landing",
  })
}

export function trackStudioEvent(event: string, properties?: Record<string, unknown>) {
  if (!initialized) return
  posthog.capture(event, properties)
}

export { posthog }
