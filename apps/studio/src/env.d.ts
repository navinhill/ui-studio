/// <reference types="vite/client" />

declare const __UI_STUDIO_RELEASE__: string

interface ImportMetaEnv {
  readonly VITE_SENTRY_DSN?: string
  readonly VITE_SENTRY_ORG?: string
  readonly VITE_SENTRY_PROJECT_ID?: string
  readonly VITE_SENTRY_ENVIRONMENT?: string
  readonly VITE_POSTHOG_PROJECT_TOKEN?: string
  readonly VITE_POSTHOG_HOST?: string
  readonly VITE_TELEMETRY_DISABLED?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
