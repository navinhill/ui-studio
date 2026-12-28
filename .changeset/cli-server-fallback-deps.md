---
"@navin_hill/cli": patch
---

Always include the local server fallback packages in scaffolds (`@navin_hill/auth-none`, `@navin_hill/mail-console`) alongside `@navin_hill/runtime-node`.

A server-mode project with staged hidden auth (for example `--archetype tool --mode cloud --runtime cloudflare --capability auth=staged:better-auth:hidden`) or an enabled remote mail adapter without local env/bindings crashed on `pnpm start` because the template's deterministic fallbacks were not in `package.json`.
