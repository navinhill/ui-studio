# Observability (Sentry + PostHog)

`ui-studio` ships full-stack observability across both runtimes — the **Studio web app** (`apps/studio`) and the **MCP server** (`packages/mcp`) — configured from a single workspace-root `.env`.

## Coordinates

| Service | Organization / Project | Dashboard / Host |
| --- | --- | --- |
| **Sentry** | `yrka-io` / `ui-studio` (ID `4512651953504256`) | `https://yrka-io.sentry.io` (`us.sentry.io`) |
| **PostHog** | Project `840407` (`apps/studio/posthog.json`) | `https://us.posthog.com` · Ingest `https://us.i.posthog.com` |

## Environment Configuration

Root `.env` is the **single source of truth** (never committed; see [.env.example](../.env.example)).
`apps/studio/vite.config.ts` sets `envDir` to the workspace root, and `packages/mcp/src/observability.ts` loads the same root `.env` when keys are not already present in `process.env`.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `SENTRY_DSN` / `VITE_SENTRY_DSN` | MCP + Studio | Sentry ingest DSN (`yrka-io/ui-studio`) |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_PROJECT_ID` | Build + Studio | Source map upload & Sentry-PostHog cross-links |
| `SENTRY_AUTH_TOKEN` | Optional (CI / release) | Enables `@sentry/vite-plugin` source map upload during `vite build` |
| `SENTRY_RELEASE` / `VITE_SENTRY_ENVIRONMENT` | Build + Runtime | Release and environment tagging |
| `PROJECT_TOKEN` / `VITE_POSTHOG_PROJECT_TOKEN` | MCP + Studio | PostHog public project token (`phc_...`) |
| `POSTHOG_HOST` / `VITE_POSTHOG_HOST` | MCP + Studio | PostHog ingest endpoint (`https://us.i.posthog.com`) |
| `VITE_TELEMETRY_DISABLED=1` / `UI_STUDIO_TELEMETRY=0` | Optional | Opt-out switch (automatically disabled under `node --test`) |

## Enabled Signals

### Studio (`apps/studio/src/observability/`)

Initialized **before React mounts** in `apps/studio/src/main.tsx` (`initStudioObservability()`):

- **Sentry (`@sentry/react` + `@sentry/vite-plugin`):**
  - **Errors:** React 19 `createRoot` `onUncaughtError` / `onCaughtError` / `onRecoverableError` via `Sentry.reactErrorHandler()` plus `<Sentry.ErrorBoundary>` crash UI.
  - **Tracing & Browser Profiling:** `browserTracingIntegration()` (`tracesSampleRate: 1.0`) and `browserProfilingIntegration()` (`profileSessionSampleRate: 1.0`, `profileLifecycle: "trace"`).
  - **Session Replay:** `replayIntegration()` (`replaysSessionSampleRate: 0.2`, `replaysOnErrorSampleRate: 1.0`).
  - **Structured Logs & Metrics:** Enabled by default in Sentry v11 (`consoleLoggingIntegration({ levels: ["warn", "error"] })`, `Sentry.logger`, and `Sentry.metrics`).
  - **User Feedback:** `feedbackIntegration({ autoInject: false })` — clean canvas with no floating button; triggered via `openStudioFeedback()` or the crash fallback UI.
  - **Source Maps:** `build.sourcemap: "hidden"` in `vite.config.ts` + automatic upload via `@sentry/vite-plugin` when `SENTRY_AUTH_TOKEN` is present.
- **PostHog (`posthog-js`):**
  - **Product Analytics & Autocapture:** `autocapture: true`, `person_profiles: "always"`, hash-route `$pageview` + `$pageleave`, and Studio domain events (`studio_preset_applied`, `studio_style_applied`, `studio_mode_toggled`, `studio_theme_saved`).
  - **Session Replay & Heatmaps:** `disable_session_recording: false`, `enable_heatmaps: true`, password inputs masked.
  - **Web Vitals & Exception Autocapture:** `capture_performance: { web_vitals: true }`, `capture_exceptions: true`.
  - **Sentry ↔ PostHog Cross-Link:** Native `posthog.sentryIntegration(...)` attaches PostHog session/person links to Sentry issues and mirrors errors with direct Sentry issue links in PostHog.

### MCP Server (`packages/mcp/src/observability.ts`)

Initialized at startup in `packages/mcp/src/cli.ts`:

- **Sentry (`@sentry/node`):** Errors, tracing (`tracesSampleRate: 1.0`), structured logs, and native MCP server tracing via `Sentry.wrapMcpServerWithSentry(server, { recordInputs: true, recordOutputs: true })`.
- **PostHog (`posthog-node`):** Server startup and tool lifecycle events with graceful flush on `SIGINT` / `SIGTERM`.
- **Test Isolation:** Telemetry is automatically disabled when running under `node --test` (`NODE_TEST_CONTEXT`) or when `UI_STUDIO_TELEMETRY=0`.

### Platform HTTP Adapter (`@navin_hill/http-hono`) & Scaffolded Servers

`createHttpApp` in `packages/adapters/http-hono/src/index.ts` ships vendor-agnostic request and error telemetry hooks with zero third-party SDK lock-in:

- **Correlation Middleware (`x-request-id`):** Every incoming request reads an existing `x-request-id` header or generates a `crypto.randomUUID()`, stores it in a `WeakMap<Request, string>`, echoes `x-request-id` on the response, and passes `requestId` to all telemetry hooks.
- **`HttpTelemetryHooks` (`options.telemetry`):**
  - `onRequest(event: HttpRequestTelemetryEvent)`: receives `{ requestId, method, path, status, durationMs }` after each request completes.
  - `onError(event: HttpErrorTelemetryEvent)`: receives `{ requestId, method, path, status, error }` on domain or unhandled errors.
  - Both hooks are wrapped in defensive error isolation (`try/catch` + `.catch(() => undefined)`) so telemetry sinks can never fail HTTP responses.
- **Scaffolded `server/app.ts` (`packages/foundation/cli/templates/server/app.ts`):** When the project's `telemetry` capability is `enabled` (or `staged` with `fallback: "mock"`), `createProjectServer` wires `options.telemetry` to emit structured JSON spans (`kind: "http.request"` / `kind: "http.error"`) ready for log shippers, Sentry, PostHog, or OpenTelemetry collectors.
