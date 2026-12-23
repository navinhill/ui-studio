import { initStudioObservability, openStudioFeedback, Sentry } from "./observability"

initStudioObservability()

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import App from "./App"
import "./styles/index.css"
import "./styles/studio.css"

function StudioCrashFallback({ error, resetError }: { error: unknown; resetError: () => void }) {
  const message = error instanceof Error ? error.message : "An unexpected error occurred in ui-studio."
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <div className="w-full max-w-md space-y-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 shadow-[var(--shadow-md)]">
        <div className="space-y-1">
          <h1 className="font-heading text-lg font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetError}
            className="rounded-[var(--ui-radius-control)] bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => { void openStudioFeedback() }}
            className="rounded-[var(--ui-radius-control)] border border-border bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground"
          >
            Send report
          </button>
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById("root")!, {
  onUncaughtError: Sentry.reactErrorHandler((error, errorInfo) => {
    console.error("Uncaught React error", error, errorInfo.componentStack)
  }),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <Sentry.ErrorBoundary fallback={({ error, resetError }) => <StudioCrashFallback error={error} resetError={resetError} />}>
      <App />
    </Sentry.ErrorBoundary>
  </StrictMode>,
)
