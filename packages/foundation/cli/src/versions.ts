/**
 * Dependency ranges written into generated project package.json files.
 * Platform packages share the 0.2.x line (contracts/cli move to 0.3.x for the
 * install-flow release); the ui-studio engine packages pin their 0.1.x line.
 */
const PLATFORM = "^0.2.1";

export const PACKAGE_RANGES: Record<string, string> = {
  // Ported platform packages (next minor for the install-flows release)
  "@navin_hill/contracts": "^0.3.0",
  "@navin_hill/cli": "^0.3.0",
  // Platform foundation / features / adapters
  "@navin_hill/core": PLATFORM,
  "@navin_hill/db": PLATFORM,
  "@navin_hill/testing": PLATFORM,
  "@navin_hill/access": PLATFORM,
  "@navin_hill/admin": PLATFORM,
  "@navin_hill/agents": PLATFORM,
  "@navin_hill/audit": PLATFORM,
  "@navin_hill/auth": PLATFORM,
  "@navin_hill/billing": PLATFORM,
  "@navin_hill/commerce": PLATFORM,
  "@navin_hill/content": PLATFORM,
  "@navin_hill/notifications": PLATFORM,
  "@navin_hill/organizations": PLATFORM,
  "@navin_hill/projects": PLATFORM,
  "@navin_hill/auth-better-auth": PLATFORM,
  "@navin_hill/auth-none": PLATFORM,
  "@navin_hill/auth-oidc": PLATFORM,
  "@navin_hill/billing-polar": PLATFORM,
  "@navin_hill/billing-stripe": PLATFORM,
  "@navin_hill/content-db": PLATFORM,
  "@navin_hill/content-files": PLATFORM,
  "@navin_hill/db-memory": PLATFORM,
  "@navin_hill/db-neon": PLATFORM,
  "@navin_hill/db-none": PLATFORM,
  "@navin_hill/db-pg": PLATFORM,
  "@navin_hill/db-pglite": PLATFORM,
  "@navin_hill/http-hono": PLATFORM,
  "@navin_hill/mail-cloudflare": PLATFORM,
  "@navin_hill/mail-console": PLATFORM,
  "@navin_hill/mail-resend": PLATFORM,
  "@navin_hill/mail-smtp": PLATFORM,
  "@navin_hill/mcp": PLATFORM,
  "@navin_hill/notifications-webhook": PLATFORM,
  "@navin_hill/runtime-cloudflare": PLATFORM,
  "@navin_hill/runtime-netlify": PLATFORM,
  "@navin_hill/runtime-node": PLATFORM,
  "@navin_hill/runtime-vercel": PLATFORM,
  "@navin_hill/sharing-openfga": "^0.2.2",
  "@navin_hill/storage-local": PLATFORM,
  "@navin_hill/storage-memory": PLATFORM,
  "@navin_hill/storage-s3": PLATFORM,
  // ui-studio engine packages
  "@navin_hill/ui-studio-theme": "^0.1.0",
  "@navin_hill/ui-studio-motion": "^0.1.1",
  "@navin_hill/ui-studio-templates": "^0.1.3",
  // Telemetry SDKs
  "@sentry/react": "^11.29.0",
  "@sentry/node": "^11.29.0",
  "posthog-js": "^1.467.4",
  "posthog-node": "^6.13.3",
  // App toolchain
  react: "^19.2.3",
  "react-dom": "^19.2.3",
  vite: "^8",
  "@vitejs/plugin-react": "^6",
  typescript: "^7.0.2",
  "@types/react": "^19.2.18",
  "@types/react-dom": "^19.2.4",
  "@types/node": "26.2.0",
  tailwindcss: "^4.1.0",
  "@tailwindcss/vite": "^4.1.0",
  motion: "^12.12.1",
  hono: "^5.0.6",
  "@hono/node-server": "^2.2.0",
};

export function dependencyRange(name: string): string {
  return PACKAGE_RANGES[name] ?? "latest";
}