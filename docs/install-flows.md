# Install Flows, Staged Capabilities, Domain Studios & Mission Control

This document defines the canonical, framework-agnostic architecture for scaffolding new projects, installing capability packages into **Domain Studios** without forced immediate activation, sharing a multi-tenant control plane when desired, and operating everything through **Mission Control** (`#/apps/mission-control`).

It builds directly on the shipped `@navin_hill/*` platform package family (see [platform.md](./platform.md)), the `AppManifest` / `AppContext` capability contract (`@navin_hill/ui-studio-shell`), and `navinhill.config.ts` (`@navin_hill/cli`).

---

## 1. Guiding Principles

1. **Ports & Adapters Everywhere**: Every backend capability (`auth`, `db`, `storage`, `mail`, `billing`, `commerce`, `sharing`, `notifications`, `telemetry`, `agents`) is consumed through pure TypeScript ports in `@navin_hill/contracts` and `@navin_hill/core`. Swapping `PGlite` for `Neon`, `Better Auth` for `OIDC`, or `Resend` for `Cloudflare Email` never touches app or UI code.
2. **Local-First, Zero-Account Start**: Every archetype and Domain Studio boots immediately in `browser` (`PGlite idb://` + authless) or `local` (`PGlite` file) mode with zero external accounts or API keys.
3. **3-State Capability Lifecycle (`absent | staged | enabled`)**: Installing a package into a project or Studio does not force immediate runtime activation. Capabilities can be **staged** cleanly (installed, typed, migrated, UI-ready with deterministic fallback) and promoted to **enabled** per environment or per client profile.
4. **One Schema for CLI and GUI**: `navin init` (interactive CLI) and the Studio GUI Installer read and emit the exact same deterministic `navinhill.config.ts` + `.env.example` + `profiles/*.ts`.
5. **Progressive Non-Disclosure**: Never dump 80 provider inputs on screen. Start with intent and multi-select cards (Tier 1), reveal provider/scope drawers on demand (Tier 2), and expose full deterministic code/env inspection when needed (Tier 3).

---

## 2. Project Archetypes (`New-Project`)

Every new installation begins by choosing one of **6 canonical archetypes**:

| Archetype | Targets / Flavors | Default Runtime Mode | Typical Composition |
| --- | --- | --- | --- |
| **`apps`** | Web App (SPA/SSR), Desktop (Tauri / Electron), PWA / Offline-first workstation | `local` or `cloud` | Structural shell + selected horizontal apps + staged/enabled platform capabilities |
| **`website`** | Marketing site, Blog / Editorial, Portfolio, Documentation / Knowledgebase, Changelog | `static` or `hybrid` | `@navin_hill/content-files` (or `content-db`), SEO/sitemap/OG, optional forms & newsletter |
| **`store`** | Self-hosted storefront (`@navin_hill/commerce` + Stripe/Polar), Headless Shopify / external catalog adapter | `cloud` or `hybrid` | Product catalog, cart/checkout, order webhooks, customer portal, transactional mail |
| **`tool`** | CLI (`@navin_hill/cli`), REST/RPC API (`@navin_hill/http-hono`), MCP server (`@navin_hill/mcp`), Developer SDK | `local` or `cloud` | Headless HTTP/MCP/CLI runtime with zero UI chrome bloat |
| **`ui-studio`** | Self-install / fork for dogfooding, custom design system authoring, white-label Studio, private `/r/` registry | `local` | Full OKLCH Theme Workbench + Visual / Backgrounds / ASCII Builders + open-code registry pipeline |
| **`studio`** | **Domain / Industry Studio** (curated multi-app workstation + pages + theme presets + staged capabilities) | `local` or `hybrid` | Domain app suite + optional horizontal apps + optional Authoring Suite (`Workbench` & Builders) |

---

## 3. The 3-State Capability Lifecycle (`absent | staged | enabled`)

A core requirement for Domain Studios (e.g., an agency or founder starting a **Wedding Planner Studio** to ship multiple distinct client products) is installing packages into the workspace **without enabling them right away** — while also making it one switch to turn on a **shared Auth / Org / Telemetry stack** when desired.

```mermaid
stateDiagram-v2
    [*] --> absent
    absent --> staged: navin add <pkg> --staged
    staged --> enabled: navin enable <pkg> + env/provider
    enabled --> staged: navin stage <pkg> (sandbox / pause)
    staged --> absent: navin remove <pkg>
    enabled --> absent: navin remove <pkg> --force
```

| State | Installed in `package.json`? | Config & Schema Present? | Runtime Behavior |
| --- | --- | --- | --- |
| **`absent`** | No | No | Zero dependencies, zero routes, zero UI surface. |
| **`staged`** | Yes (port + default adapter) | Yes (`navinhill.config.ts` + Drizzle migration manifest) | Resolves via deterministic **`fallback` strategy**: `"mock"` (in-memory / `PGlite` / `mail-console` / `auth-none`) or `"hidden"` (`AppContext` hides capability UI gates until promoted). |
| **`enabled`** | Yes (port + live adapter) | Yes + validated env (`navin doctor`) | Live production adapter active (`Better Auth`, `OIDC`, `Neon`, `S3/R2`, `Resend`, `Stripe`, `OpenFGA`, `Sentry + PostHog`). |

### Example `navinhill.config.ts` Capability Block

```ts
import { defineConfig } from "@navin_hill/contracts"

export default defineConfig({
  archetype: "studio",
  studio: "wedding-planner",
  mode: "local",
  authoring: "dev-only", // "bundled" | "dev-only" | "stripped"
  capabilities: {
    auth: {
      state: "enabled",
      scope: "shared", // shared SSO plane across all studio instances
      adapter: "better-auth",
    },
    db: {
      state: "staged",
      scope: "per-profile",
      adapter: "neon",
      fallback: "mock", // PGlite locally until promoted
    },
    billing: {
      state: "staged",
      scope: "per-profile",
      adapter: "stripe",
      fallback: "hidden", // hides billing screens until client enables Stripe
    },
    mail: {
      state: "staged",
      scope: "per-profile",
      adapter: "resend",
      fallback: "mock", // console mailer in dev/staging
    },
  },
})
```

---

## 4. Multi-Instance Profiles vs. Shared Control Plane

Founders and studios oscillate between two industry-standard tenancy models. Both are first-class in `navinhill.config.ts` without changing application code:

```mermaid
flowchart LR
    Base["studio.config.ts\n(Domain Studio Base:\nApps + Theme + Staged Ports)"]
    Base -->|"Pattern A: extends + profiles"| P1["profiles/eucordia-north.ts\n(Own DB, Stripe, Resend, Brand)"]
    Base -->|"Pattern A: extends + profiles"| P2["profiles/atelier-events.ts\n(Own DB, Auth OIDC, Brand)"]
    Base -->|"Pattern B: scope = shared"| CP["Shared Control Plane\n(1 Auth + Orgs + RBAC + Billing + Telemetry)"]
    CP --> T1["Tenant Workspace A\n(Row-scoped or Per-Profile DB)"]
    CP --> T2["Tenant Workspace B\n(Row-scoped or Per-Profile DB)"]
```

- **Pattern A — Inherited Studio + Per-Client Profiles (`extends` + `profiles/*.ts`)**:
  - The base Studio repo declares the curated apps, blocks, theme presets, and `staged` capabilities.
  - Each client deployment adds a small `profiles/<client>.ts` overriding only its active providers, brand preset (`@navin_hill/ui-studio-theme`), and enabled app subset.
  - Ideal for agencies/consultancies shipping isolated client deployments from one canonical codebase.
- **Pattern B — Shared Multi-Tenant Control Plane (`scope: "shared"`)**:
  - Flip `auth`, `organizations`, `rbac`, `billing`, or `telemetry` to `scope: "shared"` and `state: "enabled"` at the Studio root.
  - Every workspace inherits unified SSO, `@navin_hill/organizations` + `@navin_hill/access` RBAC, and centralized `@navin_hill/audit` logs immediately, while domain tables stay tenant-scoped (`organizationId` / `projectId`) or optionally isolated per profile.

---

## 5. Canonical Capability Package Ports (16 Ports)

Every capability maps cleanly to the published `@navin_hill/*` package family:

| # | Capability Port | Owning Packages | Default Staged Fallback |
| --- | --- | --- | --- |
| 1 | **Auth** | `@navin_hill/auth`, `@navin_hill/auth-better-auth`, `@navin_hill/auth-oidc`, `@navin_hill/auth-none` | `auth-none` (local owner) |
| 2 | **Database** | `@navin_hill/db`, `@navin_hill/db-pglite`, `@navin_hill/db-memory`, `@navin_hill/db-pg`, `@navin_hill/db-neon`, `@navin_hill/db-none` | `db-pglite` / `db-memory` |
| 3 | **Storage & Media** | `@navin_hill/storage-memory`, `@navin_hill/storage-local`, `@navin_hill/storage-s3` (S3 / Cloudflare R2) | `storage-local` / `storage-memory` |
| 4 | **Organizations & Teams** | `@navin_hill/organizations` | Single personal org |
| 5 | **RBAC & Fine-Grained Sharing** | `@navin_hill/access`, `@navin_hill/sharing-openfga` | Built-in role table (`owner`/`admin`/`member`) |
| 6 | **Telemetry & Observability** | Cross-linked Sentry (`@sentry/react`, `@sentry/node`) + PostHog (`posthog-js`, `posthog-node`) — see [observability.md](./observability.md) | Disabled / local console spans |
| 7 | **Mailers & Invitations** | `@navin_hill/notifications/email`, `@navin_hill/mail-console`, `@navin_hill/mail-resend`, `@navin_hill/mail-cloudflare`, `@navin_hill/mail-smtp` | `mail-console` |
| 8 | **Notifications & Outbox** | `@navin_hill/notifications`, `@navin_hill/notifications-webhook` | Local DB outbox |
| 9 | **Billing & Subscriptions** | `@navin_hill/billing`, `@navin_hill/billing-stripe`, `@navin_hill/billing-polar` | Hidden / mock plans |
| 10 | **Commerce & Storefront** | `@navin_hill/commerce`, `@navin_hill/commerce-stripe`, `@navin_hill/commerce-polar` (+ future Shopify adapter) | Local catalog mock |
| 11 | **Content & SEO** | `@navin_hill/content`, `@navin_hill/content-files`, `@navin_hill/content-db` | `content-files` |
| 12 | **Agents, API Keys & MCP** | `@navin_hill/agents`, `@navin_hill/mcp` (OAuth 2.1 + PKCE + approval policies) | Local MCP / `deny` default |
| 13 | **Audit & Compliance** | `@navin_hill/audit` | Local audit table |
| 14 | **Admin & Operations** | `@navin_hill/admin` | Hidden until enabled |
| 15 | **Deployment & Runtimes** | `@navin_hill/http-hono`, `@navin_hill/runtime-node`, `@navin_hill/runtime-cloudflare`, `@navin_hill/runtime-vercel`, `@navin_hill/runtime-netlify` | `runtime-node` local dev |
| 16 | **Offline / PWA & Local Sync** | PGlite `idb://` browser mode + Service Worker asset cache + outbox sync queue | Standard online SPA |

---

## 6. Composable Horizontal Apps & Domain Studios

### Horizontal Apps (`AppManifest` + `AppContext`)

Every installable app conforms to the host `AppManifest` / `AppContext` capability contract (see `.agents/skills/app-import/SKILL.md`), declaring which ports are `required` vs `optional` so it degrades cleanly when a capability is `staged`:

- **Communication**: `Mail`, `Messages`
- **Work & Engineering**: `IDE & AI Workbench`, `Kanban & Tasks`, `Workflow & Graph Studio`
- **Business & Operations**: `Invoice Builder`, `Analytics & CRM`, `Finance & Billing`, `Calendar & Scheduling`, `Files & Media Vault`, `Docs & Wiki`
- **Command Center**: **`Mission Control`** (see Section 8)

### Domain Studios (Worked Example: Wedding Planner Studio)

A **Domain Studio** bundles an industry-specific collection of apps, pages, blocks, and theme presets into one installable unit:

- **Included Domain Apps (Eucordia Collection)**: `Planning Dashboard`, `Event Calendar`, `RSVP Tracker`, `Seating Chart`, `Budget Ledger`, `Vendor CRM`, `Day Timeline`, `Moodboard`, `Photo Gallery`, `Ceremony Playlist`, `Invitation Studio`, `Guest Portal Login`, `Gift Registry`.
- **Optional Add-On Horizontal Apps**: Multi-select `Mail`, `Messages`, `Kanban & Tasks`, `Invoice Builder`, `Mission Control`.
- **Optional Capability Packages**: Multi-select any of the 16 ports as **`staged`** (default for multi-client Studios) or **`enabled`** (e.g., shared `Auth` + `Telemetry`).
- **Authoring Suite Toggle (`authoring`)**:
  - `"bundled"` — Ships `Theme Workbench` + `Visual Builder` + `Backgrounds Builder` + `ASCII Studio` inside the deployed app (white-label founder/client authoring).
  - `"dev-only"` — Available in development for the builder/founder, tree-shaken out of production client bundles.
  - `"stripped"` — Lean end-user production build with zero builder/workbench runtime.

---

## 7. 3-Tier Progressive Non-Disclosure UX (CLI ↔ GUI)

Both `navin init` (terminal) and the Studio GUI Installer follow the exact same 3-tier disclosure model:

1. **Tier 1 — Intent & Multi-Select Cards**:
   - Step 1: Choose Archetype (`apps` / `website` / `store` / `tool` / `ui-studio` / `studio`).
   - Step 2: If `studio`, pick Domain Studio (e.g. `Wedding Planner Studio`); multi-select Horizontal Apps (`Mail`, `Messages`, `IDE`, `Kanban`, `Mission Control`, etc.).
   - Step 3: Multi-select Capability Packages (`Auth`, `DB`, `Storage`, `Org/Teams`, `Telemetry`, `Mailers`, `Notifications`, `RBAC`, `Billing`, `Deployment`, `Offline/PWA`) + Authoring Suite mode (`dev-only` default).
2. **Tier 2 — Capability Detail Drawer (On-Demand Breakout)**:
   - Clicking any selected package chip opens its concise drawer:
     - Lifecycle state: **`Staged`** vs **`Enabled`**
     - Scope: **`Per-Profile`** vs **`Shared Control Plane`**
     - Provider adapter (e.g., `Better Auth` / `OIDC`, `Neon` / `Postgres` / `PGlite`, `Resend` / `Cloudflare`, `Stripe` / `Polar`, `R2` / `S3`)
     - Staged fallback: **`Mock`** vs **`Hidden`**
3. **Tier 3 — Deterministic Code & Preflight Inspector**:
   - Live preview of `navinhill.config.ts`, `.env.example`, Drizzle migration list, and `navin doctor` preflight checks before writing a single file.

---

## 8. Mission Control (`#/apps/mission-control`)

**Mission Control** is the first-party operational command center built with `ui-studio` primitives (`Pro Data Table`, `TerminalSurface`, `NodeWorkflowCanvas`, `NetworkGraph`, EvilCharts / TanStack Charts, `@navin_hill/ascii` telemetry widgets, and semantic OKLCH status tokens). It mounts as a composable app inside any project or Domain Studio to centralize operations across all environments and client profiles:

```mermaid
flowchart TB
    MC["Mission Control (#/apps/mission-control)"]
    MC --> S1["Capabilities & Health\n(absent / staged / enabled matrix,\nnavin doctor, 1-click promote)"]
    MC --> S2["Deployments & Profiles\n(Workers / Pages / Vercel / Netlify / Node\nper-client profile status)"]
    MC --> S3["Logs, Traces & Outbox\n(Sentry issues & traces, PostHog events,\n@navin_hill/audit stream, webhook retries)"]
    MC --> S4["Connections, Agents & MCP\n(OAuth 2.1 clients, API keys, MCP scopes,\napproval policy: deny / allowlist / allow)"]
```

- **Capabilities & Services Matrix**: Inspect every installed port (`staged` vs `enabled`), run `navin doctor` checks, view pending Drizzle migrations, and promote a staged capability to enabled once secrets are configured.
- **Profiles & Deployments**: Track multi-target deployments (`Cloudflare Workers`, `Cloudflare Pages`, `Vercel`, `Netlify`, `Node`) across every client `profile` inheriting from the Studio.
- **Observability & Audit Stream**: Unified cross-linked view of Sentry errors/traces, PostHog product telemetry, `@navin_hill/audit` records, and `@navin_hill/notifications` outbox/webhook dead-letter inspection.
- **Connections, Agents & MCP**: Manage OAuth 2.1 clients, scoped API keys, MCP tool exposure, and headless agent approval policies (`deny` | `allowlist` | `allow`) from one consistent Studio surface.

---

## 9. Implementation Status (2026-12-28)

The full milestone is shipped; this section records the owning sources and the exact behavior both surfaces rely on.

### Contracts (`@navin_hill/contracts`)

- `packages/foundation/contracts/src/install-flows.ts` owns every registry: `ARCHETYPES` (6 archetypes + flavors), `CAPABILITY_PORTS` (16 ports, adapters, env requirements, mock/hidden fallbacks, dependency rules), `HORIZONTAL_APPS` (12 apps), `DOMAIN_STUDIOS` (`wedding-planner` + 13 domain apps), `APP_CATALOG`, `WEBSITE_TEMPLATES` (5 built-in ui-studio templates) and `TEMPLATE_SUGGESTED_PRESETS`.
- Resolvers and mutations: `resolveCapabilities`, `effectiveCoreAdapters`, `resolveProjectApps`, `planPackages`, `setCapability`, `mergeConfigs`, `applyArchetypeDefaults`, `installFlowIssues`.
- Deterministic renderers shared by CLI and GUI: `renderNavinConfigSource` (root config or `extends` profile), `capabilityEnvRequirements` and `renderEnvExample`.
- `NavinConfig` (`src/config.ts`) adds `archetype`, `flavor`, `studio`, `apps`, `authoring`, `capabilities`, `extends` and `ui.template`/`ui.theme`. Legacy `mode/runtime/database/auth/mail/storage/features` stay in sync through `setCapability`; configs without `capabilities` resolve from the legacy fields for backward compatibility. `validateConfig` validates effective adapters and appends `installFlowIssues`.
- Resolution rules: `staged` + `fallback: "mock"` resolves `activeAdapter` to the mock adapter (e.g. `auth-none`, `pglite`, `mail-console`), `staged` + `fallback: "hidden"` resolves `"hidden"`, `absent` resolves `"absent"`. `scope` defaults to `per-profile`; `shared` is recorded in config, config snapshots, doctor output and `/api/project/status`.

### CLI (`@navin_hill/cli`)

- `navin init [dir]` scaffolds a runnable project for all 6 archetypes and 5 modes, with `--flavor`, `--studio`, `--apps`, `--template`, `--theme`, `--authoring`, repeatable `--capability <port=state[:adapter[:fallback]][@scope]>`, `--scope <port>=shared|per-profile`, `--profile <name>`, `--config-only`, `--force`, `--dry-run`, `--json` and `--interactive` (3-tier wizard: archetype → shape → capability overview). Legacy flags (`--runtime`, `--database`, `--auth`, `--mail`, `--storage`) still work.
- `navin add | enable | stage | remove <capability|package>` mutate `navinhill.config.ts`, refresh the `src/generated.ts` snapshot and keep legacy fields in sync. Specs accept `port[=state[:adapter[:fallback]]][@scope]`; adapter packages and unambiguous adapter aliases resolve to their capability port (ambiguous aliases such as `stripe` are rejected with guidance). `add` defaults to `staged`; the chosen adapter is remembered after `remove`. `remove` requires `--force` when the capability is `enabled` or when removal leaves dependent capabilities invalid.
- `navin profile add <name>` writes a Pattern A profile (`profiles/<name>.ts` extending `../navinhill.config.ts`) with optional `--theme`, `--apps`, `--authoring`, `--capability`; `navin profile list` summarises profiles. `doctor` and `migrate` accept `--profile <name> | --config <file>`.
- `navin scaffold` regenerates the project snapshot and templates from the current config.
- `doctor` is capability-aware: it reports per-port state/scope, staged fallback messages, env requirements for enabled adapters (including profile-enabled adapters), adapter/mode conflicts and capability dependency errors. `migrate` uses the resolved `db` `activeAdapter`.
- Generated projects (templates live in `packages/foundation/cli/templates/`):
  - `apps`, `store`, `ui-studio`, `studio` → React "Project Console" (landing is the selected default app or Capabilities when none, plus Runtime, Theme Studio and apps such as Mission Control, Kanban, Mail, Storefront, RSVP, Budget) on a deterministic port (4400–4459). The console carries zero dev copy or decorative chrome: no Overview page, hero, eyebrows, explainer text or repeated badges; actions are icon-only with `aria-label`+`title`; panels, drawers and code blocks resolve through theme tokens (`--code`/`--code-foreground` map to `--card`/`--card-foreground` so terminals and code surfaces blend with panels). Server modes include a dynamic-adapter Hono server (`server/app.ts`, `server/node.ts`) exposing `/api/project/health` and `/api/project/status` alongside the built UI; `browser`/`static` modes build a client-only bundle. Local server scaffolds always depend on `@navin_hill/runtime-node` even when the deploy runtime is Cloudflare/Vercel/Netlify; README/next steps use `pnpm run doctor` (pnpm v10 reserves `pnpm doctor`) and `pnpm cli status`.
  - `website` → real `@navin_hill/ui-studio-templates` site (Tailwind v4 bridge + `scripts/prepare.mjs` copying the template assets).
  - `tool` → headless Hono API / MCP or CLI entrypoint with no UI chrome; the tool CLI accepts `pnpm cli status` and tolerates a leading `--` passed through by pnpm.

### Studio GUI (`apps/studio`)

- `#/apps/installer` (`src/showcase/apps/installer-app.tsx`, catalog item `installer` under Apps → SaaS & Productivity) implements the 3-tier installer with the same contracts registries and renderers as the CLI: archetype cards, flavor/template/domain-studio/app/authoring/mode selectors, 16 capability cards with an on-demand drawer (lifecycle, scope, adapter, staged fallback), and Tier 3 tabs for `navinhill.config.ts`, `.env.example`, the package plan + equivalent `navin init` command, and preflight results.
- `#/apps/mission-control` (`src/showcase/apps/mission-control-app.tsx`, catalog item `mission-control`) is the operational command center: capability matrix (`ProDataTable`) with one-click stage/promote wired to `setCapability` + live `TerminalSurface` `navin doctor` output, client profiles & deployment targets, open Sentry/PostHog/audit signals and outbox/webhook deliveries, and OAuth 2.1 clients, scoped API keys, MCP tool exposure and agent approval policy.
- `apps/studio` depends on `@navin_hill/contracts` so the GUI and CLI cannot drift: both emit identical config/env/package plans.

### Verification

- Focused tests: `@navin_hill/contracts` 11/11 (`install-flows.test.ts` 6 + permissions 5), `@navin_hill/cli` 8/8 (init/doctor/migrate/runCli/wizard/studio profiles/capability lifecycle/tool scaffold runtime + fallback deps and unshadowed pnpm commands), `@navin_hill/ui-studio-theme` 26/26 (incl. `--code` → `--card`). Studio `typecheck`, `test:library` (catalog 25 apps) and production build pass; `#/apps/installer` and `#/apps/mission-control` verified in Playwright with zero console/page errors (including capability promotion updating doctor output). Studio terminals verified with xterm: computed `--background`/`--foreground` converted to sRGB via a 1×1 canvas and re-synced on preset change (light `rgb(239,238,232)` = `--card`, dark `rgb(24,30,30)`, live Navin Rose re-sync `rgb(217,203,203)`, zero console errors).
- Published release: `@navin_hill/contracts@0.3.0`, `@navin_hill/cli@0.3.3` (0.3.0 install flows → 0.3.1 slop-free console + scaffold fixes → 0.3.2 server fallback deps → 0.3.3 deduped adapter labels), `@navin_hill/ui-studio-theme@0.1.1`, `@navin_hill/ui-studio-builder@0.1.2`, `@navin_hill/ui-studio-mcp@0.1.2`; platform packages 0.2.1–0.2.2; `@navin_hill/ui-studio` / `ui-studio-shell` untouched at 0.1.6. Changesets bot commit + Release workflow green on every step.
- Kinks found during published self-installs and fixed at the owning source:
  1. `pnpm doctor` is shadowed by pnpm v10's built-in doctor → scaffolds, README and next steps use `pnpm run doctor`.
  2. `pnpm cli -- status` passes a literal `--` through in pnpm v10 → the tool CLI tolerates a leading `--` and docs/help use `pnpm cli status`.
  3. Server scaffolds crashed locally when the deploy runtime was Cloudflare (`@navin_hill/runtime-node` missing) → always added for server scaffolds.
  4. Server scaffolds with staged hidden auth (and enabled remote mail without local env) crashed on start because the deterministic fallbacks `@navin_hill/auth-none` / `@navin_hill/mail-console` were not in `package.json` → always added for server scaffolds.
- Published self-installs: 17 projects under `C:\Users\james\projects\software\ui-studio-installs`, generated from the published `@navin_hill/cli@0.3.3` and installed from npm (see that folder's `README.md` for the coverage matrix, ports and run commands). Coverage: all 6 archetypes, 5 modes (`browser`, `local`, `cloud`, `static`, `hybrid`), all 5 website templates + presets (relay, morrow, morph, hive, padel-club), self-hosted + headless stores, 4 tool flavors (MCP / API / CLI / SDK), ui-studio white-label, a multi-client `wedding-planner` Domain Studio with Pattern A profiles (`north`, `atelier`) and a config-only `lifecycle-lab`.
  - Build pass: `pnpm run doctor`, `typecheck`, `migrate` and `build` pass for all 16 runnable projects (scripts that exist); `studio-everafter` `doctor --profile north` exits 1 for missing `RESEND_API_KEY` (expected), `doctor --profile atelier` is `ready`.
  - Runtime pass (Playwright, one server at a time: start → verify → stop, 0 console/page errors on all 16 runnable projects): console landing is the default app (Storefront for stores) or Capabilities; every sidebar route renders; the capabilities drawer is opaque and its background equals the page background; `.code-block` background equals `.card` background (`--code` → `--card`); websites render the expected titles/h1s/presets; tool servers answer `/api/project/health` + `/api/project/status`; `pnpm run cli health`, `pnpm run cli status` and `pnpm cli -- health` succeed; `tool-atlas-api-cloudflare` starts locally with staged hidden auth/mail and serves the API.
  - `lifecycle-lab` mutations with the published CLI: `add @navin_hill/storage-s3 --state staged --fallback mock` (wrapper alias → `storage`), `add agents --staged --fallback hidden`, ambiguous `add stripe` rejected with both ports named, `enable mail --adapter console` → doctor exit 0, `stage mail --fallback hidden`, `enable billing --adapter stripe` → doctor exit 1 (missing Stripe env), `remove billing` → error ("it is enabled … pass --force"), `remove billing --force`, `add billing` remembers `stripe` (staged, hidden), `add db` then `remove db` lists the 6 dependent capabilities and requires `--force`, `remove db --force`, `enable db --adapter pglite` → doctor `Result: ready`.
- Local pre-publish smoke (packed tarballs, generated → install → typecheck → build → doctor → run → Playwright → stop across all archetypes and modes) passed before publishing, and the published CLI was re-verified in the regenerate-then-run loop above on every patch release.
