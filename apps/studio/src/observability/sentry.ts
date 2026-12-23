import * as Sentry from "@sentry/react"

import { isPostHogReady, posthog } from "./posthog"

let initialized = false

function isTelemetryDisabled() {
  return import.meta.env.VITE_TELEMETRY_DISABLED === "1" || import.meta.env.VITE_TELEMETRY_DISABLED === "true"
}

export function initSentry() {
  if (initialized || isTelemetryDisabled()) return false
  const dsn = import.meta.env.VITE_SENTRY_DSN?.trim()
  if (!dsn) return false

  const org = import.meta.env.VITE_SENTRY_ORG?.trim() || "yrka-io"
  const projectIdRaw = Number(import.meta.env.VITE_SENTRY_PROJECT_ID)
  const projectId = Number.isFinite(projectIdRaw) && projectIdRaw > 0 ? projectIdRaw : 4512651953504256

  const integrations = [
    Sentry.browserTracingIntegration(),
    Sentry.browserProfilingIntegration(),
    Sentry.replayIntegration({
      maskAllText: false,
      blockAllMedia: false,
    }),
    Sentry.consoleLoggingIntegration({
      levels: ["warn", "error"],
    }),
    Sentry.feedbackIntegration({
      colorScheme: "system",
      autoInject: false,
    }),
  ]

  if (isPostHogReady() && typeof posthog.sentryIntegration === "function") {
    integrations.push(
      posthog.sentryIntegration({
        organization: org,
        projectId,
        severityAllowList: ["error", "warning"],
      }) as unknown as (typeof integrations)[number],
    )
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT?.trim() || import.meta.env.MODE,
    release: __UI_STUDIO_RELEASE__,
    integrations,
    tracesSampleRate: 1.0,
    tracePropagationTargets: [/^\//, /^https?:\/\/127\.0\.0\.1/, /^https?:\/\/localhost/],
    profileSessionSampleRate: 1.0,
    profileLifecycle: "trace",
    replaysSessionSampleRate: 0.2,
    replaysOnErrorSampleRate: 1.0,
  })

  Sentry.setTag("app", "ui-studio")
  if (isPostHogReady()) {
    const distinctId = posthog.get_distinct_id?.()
    if (distinctId) Sentry.setTag("posthog_distinct_id", distinctId)
  }

  initialized = true
  return true
}

export function isSentryReady() {
  return initialized
}

export async function openStudioFeedback() {
  if (!initialized) return
  const feedback = Sentry.getFeedback()
  if (!feedback) return
  const form = await feedback.createForm()
  form.appendToDom()
  form.open()
}

export const sentryLogger = Sentry.logger
export const sentryMetrics = Sentry.metrics
export { Sentry }
