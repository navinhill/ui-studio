import fs from "node:fs"
import path from "node:path"
import * as Sentry from "@sentry/node"
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { PostHog } from "posthog-node"

let initialized = false
let posthogClient: PostHog | null = null

function isTelemetryDisabled() {
  return (
    process.env.UI_STUDIO_TELEMETRY === "0" ||
    process.env.UI_STUDIO_TELEMETRY === "false" ||
    process.env.NODE_ENV === "test" ||
    Boolean(process.env.NODE_TEST_CONTEXT)
  )
}

/** Loads workspace root `.env` keys into `process.env` when not already provided by the host environment. */
function loadRootEnvIfNeeded() {
  const candidates = [
    path.resolve(import.meta.dirname, "../../../.env"),
    path.resolve(process.cwd(), ".env"),
  ]
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue
    const raw = fs.readFileSync(envPath, "utf8")
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("#")) continue
      const eq = trimmed.indexOf("=")
      if (eq <= 0) continue
      const key = trimmed.slice(0, eq).trim()
      let value = trimmed.slice(eq + 1).trim()
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1)
      }
      if (!(key in process.env)) process.env[key] = value
    }
    break
  }
}

export function initMcpObservability() {
  if (initialized || isTelemetryDisabled()) return
  loadRootEnvIfNeeded()

  const sentryDsn = process.env.SENTRY_DSN?.trim()
  if (sentryDsn) {
    Sentry.init({
      dsn: sentryDsn,
      environment: process.env.SENTRY_ENVIRONMENT?.trim() || process.env.NODE_ENV || "development",
      release: process.env.SENTRY_RELEASE?.trim() || "ui-studio-mcp@0.1.0",
      tracesSampleRate: 1.0,
      integrations: [
        Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] }),
      ],
    })
    Sentry.setTag("service", "ui-studio-mcp")
  }

  const posthogToken = (process.env.PROJECT_TOKEN || process.env.POSTHOG_PROJECT_TOKEN || process.env.VITE_POSTHOG_PROJECT_TOKEN)?.trim()
  if (posthogToken) {
    const host = (process.env.POSTHOG_HOST || process.env.VITE_POSTHOG_HOST || "https://us.i.posthog.com").trim()
    posthogClient = new PostHog(posthogToken, {
      host,
      flushAt: 1,
      flushInterval: 5000,
    })
  }

  initialized = true
}

export function instrumentMcpServer(server: McpServer): McpServer {
  if (!initialized || isTelemetryDisabled()) return server
  return Sentry.wrapMcpServerWithSentry(server, {
    recordInputs: true,
    recordOutputs: true,
  })
}

export function trackMcpEvent(event: string, properties?: Record<string, unknown>) {
  if (!posthogClient) return
  posthogClient.capture({
    distinctId: process.env.UI_STUDIO_DISTINCT_ID || "ui-studio-mcp-local",
    event,
    properties: {
      service: "ui-studio-mcp",
      ...properties,
    },
  })
}

export async function flushMcpObservability() {
  const tasks: Promise<unknown>[] = []
  if (initialized) tasks.push(Sentry.flush(2000))
  if (posthogClient) tasks.push(posthogClient.shutdown())
  await Promise.allSettled(tasks)
}

export { Sentry }
