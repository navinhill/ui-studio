---
"@navin_hill/contracts": patch
"@navin_hill/billing-polar": patch
"@navin_hill/billing-stripe": patch
"@navin_hill/content-files": patch
"@navin_hill/db": patch
"@navin_hill/core": patch
"@navin_hill/auth-better-auth": patch
"@navin_hill/auth-none": patch
"@navin_hill/auth-oidc": patch
"@navin_hill/content": patch
"@navin_hill/content-db": patch
"@navin_hill/db-neon": patch
"@navin_hill/db-none": patch
"@navin_hill/db-pg": patch
"@navin_hill/db-pglite": patch
"@navin_hill/db-memory": patch
"@navin_hill/cli": patch
"@navin_hill/http-hono": patch
"@navin_hill/mail-cloudflare": patch
"@navin_hill/mail-console": patch
"@navin_hill/mail-resend": patch
"@navin_hill/mail-smtp": patch
"@navin_hill/mcp": patch
"@navin_hill/notifications-webhook": patch
"@navin_hill/runtime-cloudflare": patch
"@navin_hill/runtime-node": patch
"@navin_hill/runtime-netlify": patch
"@navin_hill/runtime-vercel": patch
"@navin_hill/sharing-openfga": patch
"@navin_hill/storage-local": patch
"@navin_hill/storage-memory": patch
"@navin_hill/storage-s3": patch
"@navin_hill/testing": patch
"@navin_hill/access": patch
"@navin_hill/admin": patch
"@navin_hill/agents": patch
"@navin_hill/audit": patch
"@navin_hill/auth": patch
"@navin_hill/billing": patch
"@navin_hill/commerce": patch
"@navin_hill/notifications": patch
"@navin_hill/organizations": patch
"@navin_hill/projects": patch
---

Ship compiled ESM + `.d.ts` under `dist/` in every platform tarball so published packages run on plain Node (and bundlers) without native TypeScript stripping; workspace development still resolves `src/`. Also fixes `@navin_hill/db-pglite` creating the PGlite data directory before opening a fresh file database, and `@navin_hill/storage-s3` reading object size from Cloudflare R2 (identity encoding + ranged GET fallback when content-length is missing).
