import type {
  ConfigIssue,
  NavinAuthAdapter,
  NavinConfig,
  NavinDatabase,
  NavinMailAdapter,
  NavinMode,
  NavinRuntime,
  NavinStorageAdapter,
} from "./config.ts";

/* -------------------------------------------------------------------------- */
/* Install-flow types                                                          */
/* -------------------------------------------------------------------------- */

/** The 6 canonical New-Project archetypes from docs/install-flows.md. */
export type NavinArchetype = "apps" | "website" | "store" | "tool" | "ui-studio" | "studio";

/** Authoring Suite inclusion mode for a Studio or ui-studio project. */
export type NavinAuthoring = "bundled" | "dev-only" | "stripped";

/** 3-state capability lifecycle. */
export type NavinCapabilityState = "absent" | "staged" | "enabled";

/** Tenancy scope: per client profile or one shared multi-tenant control plane. */
export type NavinCapabilityScope = "per-profile" | "shared";

/** Deterministic fallback while a capability is staged. */
export type NavinCapabilityFallback = "mock" | "hidden";

export type NavinCapabilityId =
  | "auth"
  | "db"
  | "storage"
  | "organizations"
  | "access"
  | "telemetry"
  | "mail"
  | "notifications"
  | "billing"
  | "commerce"
  | "content"
  | "agents"
  | "audit"
  | "admin"
  | "runtime"
  | "offline";

export interface NavinCapabilityConfig {
  state: NavinCapabilityState;
  scope?: NavinCapabilityScope;
  adapter?: string;
  fallback?: NavinCapabilityFallback;
}

export type NavinCapabilityMap = Partial<Record<NavinCapabilityId, NavinCapabilityConfig>>;

export interface EnvRequirement {
  label: string;
  keys: readonly string[];
  /** "all" requires every key; "any" requires at least one. */
  mode: "all" | "any";
}

export interface CapabilityAdapterDefinition {
  id: string;
  label: string;
  /** Packages installed when this adapter is active. */
  packages: readonly string[];
  /** Environment variables required when the capability is enabled. */
  env?: readonly EnvRequirement[];
  /** Modes where this adapter is invalid. */
  disallowedModes?: readonly NavinMode[];
  /** Runtimes where this adapter is invalid. */
  disallowedRuntimes?: readonly NavinRuntime[];
  /** Free-form caveat surfaced in doctor / Mission Control. */
  note?: string;
}

export interface CapabilityFallbackDefinition {
  label: string;
  packages?: readonly string[];
  /** Concrete adapter that serves staged traffic when fallback === "mock". */
  adapter?: string;
}

export interface CapabilityPortDefinition {
  id: NavinCapabilityId;
  label: string;
  category: "identity" | "data" | "communication" | "commerce" | "intelligence" | "operations" | "platform";
  description: string;
  adapters: readonly CapabilityAdapterDefinition[];
  defaultAdapter: string;
  mock?: CapabilityFallbackDefinition;
  hidden?: CapabilityFallbackDefinition;
  defaultFallback: NavinCapabilityFallback;
  /** Capability ids that must not be absent while this port is staged or enabled. */
  requires?: readonly NavinCapabilityId[];
}

export interface ResolvedCapability {
  id: NavinCapabilityId;
  label: string;
  state: NavinCapabilityState;
  scope: NavinCapabilityScope;
  adapter: string;
  adapterLabel: string;
  fallback: NavinCapabilityFallback;
  /** Adapter that actually serves requests in this state. */
  activeAdapter: string;
  /** True when the capability entry was written explicitly in the config. */
  declared: boolean;
  /** Packages installed for this capability (adapter + mock fallback when staged). */
  packages: string[];
}

export interface PackagePlanEntry {
  port: NavinCapabilityId | "foundation" | "http";
  packages: string[];
}

export interface NavinAppDefinition {
  id: string;
  label: string;
  kind: "horizontal" | "domain";
  group: string;
  description: string;
  /** Optional host capabilities the app reads (data/storage/chat). */
  capabilities?: readonly string[];
  /** Domain studio slug for domain apps. */
  studio?: string;
}

export interface DomainStudioDefinition {
  id: string;
  label: string;
  vertical: string;
  description: string;
  apps: readonly string[];
  defaultApps: readonly string[];
  defaultTheme: string;
  defaultAuthoring: NavinAuthoring;
}

export interface ArchetypeFlavorDefinition {
  id: string;
  label: string;
  description: string;
  /** Website flavor to built-in template mapping. */
  template?: string;
}

export interface ArchetypeDefinition {
  id: NavinArchetype;
  label: string;
  description: string;
  flavors: readonly ArchetypeFlavorDefinition[];
  defaultFlavor: string;
  defaultMode: NavinMode;
  defaultStudio?: string;
  defaultAuthoring: NavinAuthoring;
  defaultApps: readonly string[];
  capabilities: Record<NavinCapabilityId, NavinCapabilityConfig>;
}

/* -------------------------------------------------------------------------- */
/* Capability ports (16)                                                       */
/* -------------------------------------------------------------------------- */

export const CAPABILITY_PORTS: readonly CapabilityPortDefinition[] = [
  {
    id: "auth",
    label: "Authentication",
    category: "identity",
    description: "Session identity for browser and API callers; staged fallback is the authless local owner.",
    defaultAdapter: "better-auth",
    defaultFallback: "mock",
    adapters: [
      {
        id: "better-auth",
        label: "Better Auth",
        packages: ["@navin_hill/auth-better-auth"],
        env: [{ label: "Better Auth secret", keys: ["BETTER_AUTH_SECRET"], mode: "all" }],
      },
      { id: "none", label: "Authless local owner", packages: ["@navin_hill/auth-none"] },
      {
        id: "oidc",
        label: "OIDC / bearer tokens",
        packages: ["@navin_hill/auth-oidc"],
        env: [{ label: "OIDC issuer + audience", keys: ["OIDC_ISSUER", "OIDC_AUDIENCE"], mode: "all" }],
      },
    ],
    mock: { label: "Authless local owner", packages: ["@navin_hill/auth-none"], adapter: "none" },
    hidden: { label: "Signed-out shell" },
  },
  {
    id: "db",
    label: "Database",
    category: "data",
    description: "Durable relational store. Staged falls back to embedded PGlite or in-memory storage.",
    defaultAdapter: "pglite",
    defaultFallback: "mock",
    adapters: [
      { id: "pglite", label: "PGlite (embedded Postgres)", packages: ["@navin_hill/db-pglite"] },
      {
        id: "neon-http",
        label: "Neon HTTP",
        packages: ["@navin_hill/db-neon"],
        env: [{ label: "Neon connection string", keys: ["DATABASE_URL"], mode: "all" }],
        disallowedModes: ["browser"],
      },
      {
        id: "pg",
        label: "Postgres (node-postgres)",
        packages: ["@navin_hill/db-pg"],
        env: [{ label: "Postgres connection string", keys: ["DATABASE_URL"], mode: "all" }],
        disallowedModes: ["browser"],
        disallowedRuntimes: ["cloudflare"],
      },
      { id: "memory", label: "In-memory", packages: ["@navin_hill/db-memory"] },
      { id: "none", label: "No database", packages: ["@navin_hill/db-none"] },
    ],
    mock: { label: "PGlite / in-memory", packages: ["@navin_hill/db-pglite"], adapter: "pglite" },
    hidden: { label: "No persistence" },
  },
  {
    id: "storage",
    label: "Storage & Media",
    category: "data",
    description: "File and media storage. Staged falls back to in-memory storage.",
    defaultAdapter: "local",
    defaultFallback: "mock",
    adapters: [
      { id: "local", label: "Local filesystem", packages: ["@navin_hill/storage-local"] },
      { id: "memory", label: "In-memory storage", packages: ["@navin_hill/storage-memory"] },
      {
        id: "s3",
        label: "S3 / Cloudflare R2",
        packages: ["@navin_hill/storage-s3"],
        env: [
          { label: "S3-compatible storage", keys: ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"], mode: "all" },
        ],
      },
    ],
    mock: { label: "In-memory storage", packages: ["@navin_hill/storage-memory"], adapter: "memory" },
    hidden: { label: "Uploads hidden" },
  },
  {
    id: "organizations",
    label: "Organizations & Teams",
    category: "identity",
    description: "Organizations above projects with personal orgs and teams.",
    defaultAdapter: "builtin",
    defaultFallback: "mock",
    requires: ["db"],
    adapters: [{ id: "builtin", label: "Built-in organizations", packages: ["@navin_hill/organizations"] }],
    mock: { label: "Single personal org", packages: ["@navin_hill/organizations"], adapter: "builtin" },
    hidden: { label: "Single-workspace mode" },
  },
  {
    id: "access",
    label: "RBAC & Sharing",
    category: "identity",
    description: "Role table, resource sharing and optional OpenFGA fine-grained authorization.",
    defaultAdapter: "builtin",
    defaultFallback: "mock",
    requires: ["db"],
    adapters: [
      { id: "builtin", label: "Role table + tables sharing", packages: ["@navin_hill/access"] },
      {
        id: "openfga",
        label: "OpenFGA fine-grained sharing",
        packages: ["@navin_hill/access", "@navin_hill/sharing-openfga"],
        note: "OpenFGA needs a reachable server (OPENFGA_API_URL / OPENFGA_STORE_ID); enable it once the store exists.",
      },
    ],
    mock: { label: "Built-in role table", packages: ["@navin_hill/access"], adapter: "builtin" },
    hidden: { label: "Owner-only access" },
  },
  {
    id: "telemetry",
    label: "Telemetry & Observability",
    category: "operations",
    description: "Cross-linked Sentry errors/tracing plus PostHog product analytics.",
    defaultAdapter: "sentry-posthog",
    defaultFallback: "hidden",
    adapters: [
      {
        id: "sentry-posthog",
        label: "Sentry + PostHog",
        packages: ["@sentry/react", "@sentry/node", "posthog-js", "posthog-node"],
        env: [
          { label: "Sentry DSN (client)", keys: ["VITE_SENTRY_DSN", "SENTRY_DSN"], mode: "any" },
          { label: "PostHog project token (client)", keys: ["VITE_POSTHOG_PROJECT_TOKEN", "PROJECT_TOKEN"], mode: "any" },
        ],
      },
    ],
    mock: { label: "Local console spans" },
    hidden: { label: "Telemetry hidden" },
  },
  {
    id: "mail",
    label: "Mailers & Invitations",
    category: "communication",
    description: "Transactional mail for invitations and notifications; staged uses the console mailer.",
    defaultAdapter: "console",
    defaultFallback: "mock",
    adapters: [
      { id: "console", label: "Console mailer", packages: ["@navin_hill/mail-console"] },
      {
        id: "resend",
        label: "Resend",
        packages: ["@navin_hill/mail-resend"],
        env: [{ label: "Resend API key", keys: ["RESEND_API_KEY"], mode: "all" }],
      },
      {
        id: "cloudflare",
        label: "Cloudflare Email",
        packages: ["@navin_hill/mail-cloudflare"],
        disallowedRuntimes: ["node", "vercel", "netlify"],
        note: "Bind a send_email binding named EMAIL in wrangler.toml and pass it as createCloudflareMail({ binding }).",
      },
      {
        id: "smtp",
        label: "SMTP",
        packages: ["@navin_hill/mail-smtp"],
        env: [{ label: "SMTP connection", keys: ["SMTP_URL", "SMTP_HOST"], mode: "any" }],
      },
    ],
    mock: { label: "Console mailer", packages: ["@navin_hill/mail-console"], adapter: "console" },
    hidden: { label: "Mail hidden" },
  },
  {
    id: "notifications",
    label: "Notifications & Outbox",
    category: "communication",
    description: "In-app notifications with a persistent outbox and signed webhooks.",
    defaultAdapter: "outbox",
    defaultFallback: "mock",
    requires: ["db"],
    adapters: [
      {
        id: "outbox",
        label: "DB outbox + signed webhooks",
        packages: ["@navin_hill/notifications", "@navin_hill/notifications-webhook"],
      },
    ],
    mock: { label: "Local DB outbox", packages: ["@navin_hill/notifications"], adapter: "outbox" },
    hidden: { label: "Notifications hidden" },
  },
  {
    id: "billing",
    label: "Billing & Subscriptions",
    category: "commerce",
    description: "Plans, entitlements and usage metering; staged hides billing surfaces.",
    defaultAdapter: "stripe",
    defaultFallback: "hidden",
    requires: ["db"],
    adapters: [
      {
        id: "stripe",
        label: "Stripe Billing",
        packages: ["@navin_hill/billing", "@navin_hill/billing-stripe"],
        env: [{ label: "Stripe billing keys", keys: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"], mode: "all" }],
      },
      {
        id: "polar",
        label: "Polar Billing",
        packages: ["@navin_hill/billing", "@navin_hill/billing-polar"],
        env: [{ label: "Polar billing keys", keys: ["POLAR_ACCESS_TOKEN", "POLAR_WEBHOOK_SECRET"], mode: "all" }],
      },
    ],
    mock: { label: "Mock plans" },
    hidden: { label: "Billing hidden" },
  },
  {
    id: "commerce",
    label: "Commerce & Storefront",
    category: "commerce",
    description: "Product catalog, checkout and order fulfillment; staged keeps a local catalog mock.",
    defaultAdapter: "stripe",
    defaultFallback: "mock",
    requires: ["db"],
    adapters: [
      {
        id: "stripe",
        label: "Stripe Checkout",
        packages: ["@navin_hill/commerce", "@navin_hill/billing-stripe"],
        env: [{ label: "Stripe commerce keys", keys: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"], mode: "all" }],
      },
      {
        id: "polar",
        label: "Polar Checkout",
        packages: ["@navin_hill/commerce", "@navin_hill/billing-polar"],
        env: [{ label: "Polar commerce keys", keys: ["POLAR_ACCESS_TOKEN", "POLAR_WEBHOOK_SECRET"], mode: "all" }],
      },
    ],
    mock: { label: "Local catalog mock" },
    hidden: { label: "Storefront hidden" },
  },
  {
    id: "content",
    label: "Content & SEO",
    category: "data",
    description: "Typed collections with sitemap, robots and RSS; files or database backed.",
    defaultAdapter: "files",
    defaultFallback: "mock",
    adapters: [
      { id: "files", label: "Content files (MDX/JSON)", packages: ["@navin_hill/content", "@navin_hill/content-files"] },
      { id: "db", label: "Content database", packages: ["@navin_hill/content", "@navin_hill/content-db"] },
    ],
    mock: { label: "In-memory content", packages: ["@navin_hill/content"], adapter: "files" },
    hidden: { label: "Content hidden" },
  },
  {
    id: "agents",
    label: "Agents, API Keys & MCP",
    category: "intelligence",
    description: "Scoped agents, API keys, OAuth 2.1 and an MCP endpoint; staged denies calls by default.",
    defaultAdapter: "mcp",
    defaultFallback: "mock",
    requires: ["db"],
    adapters: [
      {
        id: "mcp",
        label: "MCP server + approval policy",
        packages: ["@navin_hill/agents", "@navin_hill/mcp"],
        note: "MCP OAuth discovery is served at /.well-known/oauth-authorization-server; approval policy defaults to deny.",
      },
    ],
    mock: { label: "Local MCP / deny default", packages: ["@navin_hill/agents", "@navin_hill/mcp"], adapter: "mcp" },
    hidden: { label: "Agents hidden" },
  },
  {
    id: "audit",
    label: "Audit & Compliance",
    category: "operations",
    description: "Append-only audit trail with filtering and CSV export.",
    defaultAdapter: "tables",
    defaultFallback: "mock",
    requires: ["db"],
    adapters: [{ id: "tables", label: "Audit table + CSV export", packages: ["@navin_hill/audit"] }],
    mock: { label: "Local audit table", packages: ["@navin_hill/audit"], adapter: "tables" },
    hidden: { label: "Audit hidden" },
  },
  {
    id: "admin",
    label: "Admin & Operations",
    category: "operations",
    description: "Platform admin surfaces for users, organizations and audit.",
    defaultAdapter: "builtin",
    defaultFallback: "hidden",
    requires: ["db"],
    adapters: [{ id: "builtin", label: "Platform admin", packages: ["@navin_hill/admin"] }],
    mock: { label: "Admin local mock", packages: ["@navin_hill/admin"], adapter: "builtin" },
    hidden: { label: "Hidden until enabled" },
  },
  {
    id: "runtime",
    label: "Deployment & Runtime",
    category: "platform",
    description: "Host runtime: Node, Cloudflare Workers, Vercel or Netlify.",
    defaultAdapter: "node",
    defaultFallback: "mock",
    adapters: [
      { id: "node", label: "Node server", packages: ["@navin_hill/runtime-node"] },
      { id: "cloudflare", label: "Cloudflare Workers", packages: ["@navin_hill/runtime-cloudflare"] },
      { id: "vercel", label: "Vercel", packages: ["@navin_hill/runtime-vercel"] },
      { id: "netlify", label: "Netlify", packages: ["@navin_hill/runtime-netlify"] },
    ],
    mock: { label: "Node runtime", packages: ["@navin_hill/runtime-node"], adapter: "node" },
    hidden: { label: "No runtime" },
  },
  {
    id: "offline",
    label: "Offline / PWA & Sync",
    category: "platform",
    description: "Service-worker asset cache, PWA install and local sync queue.",
    defaultAdapter: "pwa",
    defaultFallback: "hidden",
    adapters: [{ id: "pwa", label: "PWA + service worker cache", packages: [] }],
    mock: { label: "Browser cache only" },
    hidden: { label: "Online only" },
  },
];

export const CAPABILITY_IDS: readonly NavinCapabilityId[] = CAPABILITY_PORTS.map((port) => port.id);

export function getCapabilityPort(id: string): CapabilityPortDefinition | undefined {
  return CAPABILITY_PORTS.find((port) => port.id === id);
}

export function getCapabilityAdapter(port: CapabilityPortDefinition, adapterId: string): CapabilityAdapterDefinition | undefined {
  return port.adapters.find((adapter) => adapter.id === adapterId);
}

/* -------------------------------------------------------------------------- */
/* Apps & Domain Studios                                                       */
/* -------------------------------------------------------------------------- */

export const HORIZONTAL_APPS: readonly NavinAppDefinition[] = [
  { id: "mail", label: "Mail", kind: "horizontal", group: "Communication", description: "Three-pane inbox, folders, labels and a quick composer.", capabilities: ["data", "storage"] },
  { id: "messages", label: "Messages", kind: "horizontal", group: "Communication", description: "Team channels, direct messages and threads.", capabilities: ["data"] },
  { id: "ide-workbench", label: "IDE & AI Workbench", kind: "horizontal", group: "Work & Engineering", description: "File tree, editor, terminal and AI assistant.", capabilities: ["data", "chat"] },
  { id: "kanban-tasks", label: "Kanban & Tasks", kind: "horizontal", group: "Work & Engineering", description: "Drag-and-drop board with sprint metrics and list view.", capabilities: ["data"] },
  { id: "workflow-graph-studio", label: "Workflow & Graph Studio", kind: "horizontal", group: "Work & Engineering", description: "Automation workflow canvas and network graph views.", capabilities: ["data"] },
  { id: "invoice-builder", label: "Invoice Builder", kind: "horizontal", group: "Business & Operations", description: "Line-item editor with live print preview.", capabilities: ["data"] },
  { id: "analytics-crm", label: "Analytics & CRM", kind: "horizontal", group: "Business & Operations", description: "Executive KPIs, pipeline charts and account table.", capabilities: ["data"] },
  { id: "finance-billing", label: "Finance & Billing", kind: "horizontal", group: "Business & Operations", description: "Treasury balances, cashflow chart and transaction ledger.", capabilities: ["data"] },
  { id: "calendar-scheduling", label: "Calendar & Scheduling", kind: "horizontal", group: "Business & Operations", description: "Shared calendar, availability and bookings.", capabilities: ["data"] },
  { id: "files-media-vault", label: "Files & Media Vault", kind: "horizontal", group: "Business & Operations", description: "Uploads, folders and signed media URLs.", capabilities: ["data", "storage"] },
  { id: "docs-wiki", label: "Docs & Wiki", kind: "horizontal", group: "Business & Operations", description: "Editable knowledge base pages with versions.", capabilities: ["data"] },
  { id: "mission-control", label: "Mission Control", kind: "horizontal", group: "Command Center", description: "Capabilities, health, deployments, traces/outbox and agent/MCP operations.", capabilities: ["data"] },
];

export const DOMAIN_STUDIOS: readonly DomainStudioDefinition[] = [
  {
    id: "wedding-planner",
    label: "Wedding Planner Studio",
    vertical: "Events & Hospitality",
    description: "A curated workstation for planners and venues: planning dashboard, guest RSVP, seating, budget, vendors and day-of run of show.",
    apps: [
      "planning-dashboard",
      "event-calendar",
      "rsvp-tracker",
      "seating-chart",
      "budget-ledger",
      "vendor-crm",
      "day-timeline",
      "moodboard",
      "photo-gallery",
      "ceremony-playlist",
      "invitation-studio",
      "guest-portal-login",
      "gift-registry",
    ],
    defaultApps: ["mail", "messages", "kanban-tasks", "mission-control"],
    defaultTheme: "navin-teal",
    defaultAuthoring: "dev-only",
  },
];

const WEDDING_APPS: readonly NavinAppDefinition[] = [
  { id: "planning-dashboard", label: "Planning Dashboard", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Wedding countdown, budget health, tasks and upcoming schedule.", capabilities: ["data"] },
  { id: "event-calendar", label: "Event Calendar", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Shared event calendar and command center for each wedding.", capabilities: ["data"] },
  { id: "rsvp-tracker", label: "RSVP Tracker", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Household RSVPs, meal choices and attendance totals.", capabilities: ["data"] },
  { id: "seating-chart", label: "Seating Chart", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Table floor plan with unseated guest queue.", capabilities: ["data"] },
  { id: "budget-ledger", label: "Budget Ledger", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Paid-to-date, category budgets and upcoming payments.", capabilities: ["data"] },
  { id: "vendor-crm", label: "Vendor CRM", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Vendor roster, contracts and booking checklists.", capabilities: ["data"] },
  { id: "day-timeline", label: "Day-Of Timeline", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Run of show, up-next cues and key contacts.", capabilities: ["data"] },
  { id: "moodboard", label: "Moodboard", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Palette, typography and pinned inspiration.", capabilities: ["data", "storage"] },
  { id: "photo-gallery", label: "Photo Gallery", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Categorized shots with a focused detail view.", capabilities: ["storage"] },
  { id: "ceremony-playlist", label: "Ceremony Playlist", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Processional, recessional and reception queue.", capabilities: ["data"] },
  { id: "invitation-studio", label: "Invitation Studio", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Paper, font and wording controls with a live proof.", capabilities: ["data"] },
  { id: "guest-portal-login", label: "Guest Portal Login", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Guest-facing sign-in for RSVP and registry.", capabilities: ["data"] },
  { id: "gift-registry", label: "Gift Registry", kind: "domain", group: "Wedding Planning", studio: "wedding-planner", description: "Registry items, reservation state and summary.", capabilities: ["data"] },
];

export const APP_CATALOG: readonly NavinAppDefinition[] = [...HORIZONTAL_APPS, ...WEDDING_APPS];

export function getApp(id: string): NavinAppDefinition | undefined {
  return APP_CATALOG.find((app) => app.id === id);
}

export function getDomainStudio(id: string): DomainStudioDefinition | undefined {
  return DOMAIN_STUDIOS.find((studio) => studio.id === id);
}

export interface SiteTemplateDefinition {
  slug: string;
  name: string;
  component: string;
  manifestExport: string;
  suggestedPreset: string;
  category: string;
  compatibleArchetypes: readonly NavinArchetype[];
  defaultArchetype: NavinArchetype;
  domainStudio?: string;
}

export const SITE_TEMPLATES: readonly SiteTemplateDefinition[] = [
  {
    slug: "padel-club",
    name: "Padel Club",
    component: "PadelClubTemplate",
    manifestExport: "PADEL_CLUB_MANIFEST",
    suggestedPreset: "padel-club",
    category: "community",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "morrow",
    name: "Morrow",
    component: "MorrowTemplate",
    manifestExport: "MORROW_MANIFEST",
    suggestedPreset: "morrow",
    category: "agency",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "hive",
    name: "Hive",
    component: "HiveTemplate",
    manifestExport: "HIVE_MANIFEST",
    suggestedPreset: "hive",
    category: "saas",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "morph",
    name: "Morph",
    component: "MorphTemplate",
    manifestExport: "MORPH_MANIFEST",
    suggestedPreset: "morph",
    category: "portfolio",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "relay",
    name: "Relay",
    component: "RelayTemplate",
    manifestExport: "RELAY_MANIFEST",
    suggestedPreset: "relay-saas",
    category: "saas",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "wedding",
    name: "Wedding",
    component: "WeddingTemplate",
    manifestExport: "WEDDING_MANIFEST",
    suggestedPreset: "wedding",
    category: "editorial",
    compatibleArchetypes: ["website", "studio"],
    defaultArchetype: "website",
    domainStudio: "wedding-planner",
  },
  {
    slug: "fin",
    name: "Fin",
    component: "FinTemplate",
    manifestExport: "FIN_MANIFEST",
    suggestedPreset: "fin",
    category: "marketing",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "mucho",
    name: "Mucho",
    component: "MuchoTemplate",
    manifestExport: "MUCHO_MANIFEST",
    suggestedPreset: "mucho",
    category: "hospitality",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "listening-room",
    name: "Listening Room",
    component: "ListeningRoomTemplate",
    manifestExport: "LISTENING_ROOM_MANIFEST",
    suggestedPreset: "listening-room",
    category: "portfolio",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "terminal",
    name: "Terminal",
    component: "TerminalTemplate",
    manifestExport: "TERMINAL_MANIFEST",
    suggestedPreset: "terminal",
    category: "portfolio",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "forma",
    name: "Forma",
    component: "FormaTemplate",
    manifestExport: "FORMA_MANIFEST",
    suggestedPreset: "forma",
    category: "portfolio",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "amber",
    name: "Amber",
    component: "AmberTemplate",
    manifestExport: "AMBER_MANIFEST",
    suggestedPreset: "amber",
    category: "portfolio",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "stubwork",
    name: "Stubwork",
    component: "StubworkTemplate",
    manifestExport: "STUBWORK_MANIFEST",
    suggestedPreset: "stubwork",
    category: "agency",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "dentao",
    name: "Dentao",
    component: "DentaoTemplate",
    manifestExport: "DENTAO_MANIFEST",
    suggestedPreset: "dentao",
    category: "healthcare",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "alba",
    name: "Alba",
    component: "AlbaTemplate",
    manifestExport: "ALBA_MANIFEST",
    suggestedPreset: "alba",
    category: "editorial",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "sterling",
    name: "Sterling",
    component: "SterlingTemplate",
    manifestExport: "STERLING_MANIFEST",
    suggestedPreset: "sterling",
    category: "agency",
    compatibleArchetypes: ["website"],
    defaultArchetype: "website",
  },
  {
    slug: "kalmo",
    name: "Kalmo",
    component: "KalmoTemplate",
    manifestExport: "KALMO_MANIFEST",
    suggestedPreset: "kalmo",
    category: "commerce",
    compatibleArchetypes: ["store", "website"],
    defaultArchetype: "store",
  },
];

export function getSiteTemplate(slug: string): SiteTemplateDefinition | undefined {
  return SITE_TEMPLATES.find((entry) => entry.slug === slug);
}

export function templatesForArchetype(archetype: NavinArchetype): SiteTemplateDefinition[] {
  return SITE_TEMPLATES.filter((entry) => entry.compatibleArchetypes.includes(archetype));
}

export const WEBSITE_TEMPLATES: readonly string[] = templatesForArchetype("website").map((entry) => entry.slug);

export const TEMPLATE_SUGGESTED_PRESETS: Record<string, string> = Object.fromEntries(
  SITE_TEMPLATES.map((entry) => [entry.slug, entry.suggestedPreset]),
);

/* -------------------------------------------------------------------------- */
/* Archetypes (6)                                                              */
/* -------------------------------------------------------------------------- */

const cap = (
  state: NavinCapabilityState,
  adapter: string,
  extra: Partial<NavinCapabilityConfig> = {},
): NavinCapabilityConfig => ({ state, adapter, ...extra });

const WEBSITE_CAPABILITIES: Record<NavinCapabilityId, NavinCapabilityConfig> = {
  auth: cap("absent", "none"),
  db: cap("absent", "none"),
  storage: cap("absent", "local"),
  organizations: cap("absent", "builtin"),
  access: cap("absent", "builtin"),
  telemetry: cap("absent", "sentry-posthog", { fallback: "hidden" }),
  mail: cap("staged", "console", { fallback: "mock" }),
  notifications: cap("absent", "outbox"),
  billing: cap("absent", "stripe", { fallback: "hidden" }),
  commerce: cap("absent", "stripe", { fallback: "mock" }),
  content: cap("enabled", "files"),
  agents: cap("absent", "mcp"),
  audit: cap("absent", "tables"),
  admin: cap("absent", "builtin", { fallback: "hidden" }),
  runtime: cap("enabled", "node"),
  offline: cap("absent", "pwa", { fallback: "hidden" }),
};

export const ARCHETYPES: readonly ArchetypeDefinition[] = [
  {
    id: "apps",
    label: "Apps",
    description: "Web app, desktop shell or offline-first PWA: structural shell plus selected horizontal apps and platform capabilities.",
    flavors: [
      { id: "web", label: "Web App (SPA/SSR)", description: "Browser and server-rendered product workspace." },
      { id: "desktop", label: "Desktop (Tauri/Electron)", description: "Packaged desktop shell talking to local or cloud APIs." },
      { id: "pwa", label: "PWA / Offline-first", description: "Installable offline-capable workstation." },
    ],
    defaultFlavor: "web",
    defaultMode: "local",
    defaultAuthoring: "stripped",
    defaultApps: ["kanban-tasks", "mission-control"],
    capabilities: {
      auth: cap("enabled", "none"),
      db: cap("enabled", "pglite"),
      storage: cap("enabled", "local"),
      organizations: cap("enabled", "builtin"),
      access: cap("enabled", "builtin"),
      telemetry: cap("absent", "sentry-posthog", { fallback: "hidden" }),
      mail: cap("staged", "console", { fallback: "mock" }),
      notifications: cap("enabled", "outbox"),
      billing: cap("absent", "stripe", { fallback: "hidden" }),
      commerce: cap("absent", "stripe", { fallback: "mock" }),
      content: cap("absent", "files", { fallback: "mock" }),
      agents: cap("absent", "mcp", { fallback: "mock" }),
      audit: cap("enabled", "tables"),
      admin: cap("absent", "builtin", { fallback: "hidden" }),
      runtime: cap("enabled", "node"),
      offline: cap("absent", "pwa", { fallback: "hidden" }),
    },
  },
  {
    id: "website",
    label: "Website",
    description: "Marketing site, blog, portfolio, docs or changelog backed by content files and a built-in ui-studio template.",
    flavors: [
      { id: "marketing", label: "Marketing site", description: "Single-page product landing with pricing and FAQ.", template: "relay" },
      { id: "blog", label: "Blog / Editorial", description: "Editorial practice site with insights and case studies.", template: "morrow" },
      { id: "portfolio", label: "Portfolio", description: "Designer portfolio with case-study chapters.", template: "morph" },
      { id: "docs", label: "Documentation / Knowledgebase", description: "Product docs with pricing, legal and contact pages.", template: "hive" },
      { id: "changelog", label: "Changelog", description: "Community and release site with events and memberships.", template: "padel-club" },
    ],
    defaultFlavor: "marketing",
    defaultMode: "static",
    defaultAuthoring: "stripped",
    defaultApps: [],
    capabilities: WEBSITE_CAPABILITIES,
  },
  {
    id: "store",
    label: "Store",
    description: "Self-hosted storefront or headless shopfront with product catalog, cart, checkout and order webhooks.",
    flavors: [
      { id: "self-hosted", label: "Self-hosted storefront", description: "Catalog, checkout and orders served by this project." },
      { id: "headless", label: "Headless shopfront", description: "Storefront talking to an external catalog adapter." },
    ],
    defaultFlavor: "self-hosted",
    defaultMode: "local",
    defaultAuthoring: "stripped",
    defaultApps: ["mission-control"],
    capabilities: {
      auth: cap("enabled", "none"),
      db: cap("enabled", "pglite"),
      storage: cap("enabled", "local"),
      organizations: cap("enabled", "builtin"),
      access: cap("enabled", "builtin"),
      telemetry: cap("absent", "sentry-posthog", { fallback: "hidden" }),
      mail: cap("staged", "console", { fallback: "mock" }),
      notifications: cap("enabled", "outbox"),
      billing: cap("staged", "stripe", { fallback: "hidden" }),
      commerce: cap("staged", "stripe", { fallback: "mock" }),
      content: cap("enabled", "files"),
      agents: cap("absent", "mcp"),
      audit: cap("enabled", "tables"),
      admin: cap("staged", "builtin", { fallback: "hidden" }),
      runtime: cap("enabled", "node"),
      offline: cap("absent", "pwa", { fallback: "hidden" }),
    },
  },
  {
    id: "tool",
    label: "Tool",
    description: "Headless CLI, REST/RPC API, MCP server or SDK runtime with zero UI chrome bloat.",
    flavors: [
      { id: "api", label: "REST/RPC API", description: "Hono HTTP API with platform routes." },
      { id: "mcp", label: "MCP server", description: "OAuth 2.1 protected MCP endpoint and tool registry." },
      { id: "cli", label: "CLI", description: "Command-line project over the shared config." },
      { id: "sdk", label: "Developer SDK", description: "Typed client wrapper around the API." },
    ],
    defaultFlavor: "api",
    defaultMode: "local",
    defaultAuthoring: "stripped",
    defaultApps: ["mission-control"],
    capabilities: {
      auth: cap("enabled", "none"),
      db: cap("enabled", "pglite"),
      storage: cap("absent", "local"),
      organizations: cap("enabled", "builtin"),
      access: cap("enabled", "builtin"),
      telemetry: cap("absent", "sentry-posthog", { fallback: "hidden" }),
      mail: cap("absent", "console", { fallback: "mock" }),
      notifications: cap("absent", "outbox"),
      billing: cap("absent", "stripe", { fallback: "hidden" }),
      commerce: cap("absent", "stripe", { fallback: "mock" }),
      content: cap("absent", "files", { fallback: "mock" }),
      agents: cap("enabled", "mcp"),
      audit: cap("enabled", "tables"),
      admin: cap("absent", "builtin", { fallback: "hidden" }),
      runtime: cap("enabled", "node"),
      offline: cap("absent", "pwa", { fallback: "hidden" }),
    },
  },
  {
    id: "ui-studio",
    label: "ui-studio (Self-install)",
    description: "Self-install or fork of ui-studio for dogfooding, custom design system authoring, white-label Studio or a private registry.",
    flavors: [
      { id: "self-install", label: "Self-install / fork", description: "Dogfood ui-studio with its default Navin Teal system." },
      { id: "authoring", label: "Design system authoring", description: "Custom OKLCH theme presets, tokens and components." },
      { id: "white-label", label: "White-label Studio", description: "Branded authoring surface for clients." },
      { id: "registry", label: "Private /r/ registry", description: "Private open-code registry pipeline." },
    ],
    defaultFlavor: "self-install",
    defaultMode: "local",
    defaultAuthoring: "bundled",
    defaultApps: ["mission-control"],
    capabilities: {
      auth: cap("enabled", "none"),
      db: cap("enabled", "pglite"),
      storage: cap("enabled", "local"),
      organizations: cap("enabled", "builtin"),
      access: cap("enabled", "builtin"),
      telemetry: cap("absent", "sentry-posthog", { fallback: "hidden" }),
      mail: cap("staged", "console", { fallback: "mock" }),
      notifications: cap("enabled", "outbox"),
      billing: cap("absent", "stripe", { fallback: "hidden" }),
      commerce: cap("absent", "stripe", { fallback: "mock" }),
      content: cap("enabled", "files"),
      agents: cap("absent", "mcp", { fallback: "mock" }),
      audit: cap("enabled", "tables"),
      admin: cap("absent", "builtin", { fallback: "hidden" }),
      runtime: cap("enabled", "node"),
      offline: cap("absent", "pwa", { fallback: "hidden" }),
    },
  },
  {
    id: "studio",
    label: "Studio (Domain Studio)",
    description: "Curated multi-app industry workstation with pages, a suggested theme preset, staged capabilities and optional horizontal apps.",
    flavors: [
      { id: "workstation", label: "Domain workstation", description: "Curated app suite plus shared control plane." },
      { id: "multi-client", label: "Multi-client agency", description: "One base Studio with per-client profiles." },
    ],
    defaultFlavor: "workstation",
    defaultMode: "local",
    defaultStudio: "wedding-planner",
    defaultAuthoring: "dev-only",
    defaultApps: ["mail", "messages", "kanban-tasks", "mission-control"],
    capabilities: {
      auth: cap("enabled", "none", { scope: "shared" }),
      db: cap("enabled", "pglite"),
      storage: cap("enabled", "local"),
      organizations: cap("enabled", "builtin", { scope: "shared" }),
      access: cap("enabled", "builtin", { scope: "shared" }),
      telemetry: cap("staged", "sentry-posthog", { scope: "shared", fallback: "hidden" }),
      mail: cap("staged", "console", { fallback: "mock" }),
      notifications: cap("enabled", "outbox"),
      billing: cap("staged", "stripe", { fallback: "hidden" }),
      commerce: cap("staged", "stripe", { fallback: "mock" }),
      content: cap("enabled", "files"),
      agents: cap("staged", "mcp", { fallback: "mock" }),
      audit: cap("enabled", "tables"),
      admin: cap("enabled", "builtin"),
      runtime: cap("enabled", "node"),
      offline: cap("absent", "pwa", { fallback: "hidden" }),
    },
  },
];

export function getArchetype(id: string): ArchetypeDefinition | undefined {
  return ARCHETYPES.find((archetype) => archetype.id === id);
}

/* -------------------------------------------------------------------------- */
/* Resolution                                                                  */
/* -------------------------------------------------------------------------- */

type LegacyView = {
  state: NavinCapabilityState;
  adapter: string;
  scope?: NavinCapabilityScope;
};

function normalizeDatabase(database: string): string {
  return database === "neon" ? "neon-http" : database;
}

function legacyCapability(config: NavinConfig, id: NavinCapabilityId): LegacyView {
  switch (id) {
    case "auth":
      return { state: "enabled", adapter: config.auth.adapter };
    case "db": {
      const adapter = normalizeDatabase(config.database);
      return { state: adapter === "none" ? "absent" : "enabled", adapter };
    }
    case "storage":
      return { state: config.storage ? "enabled" : "absent", adapter: config.storage ?? "local" };
    case "organizations":
      return { state: config.mode === "static" ? "absent" : "enabled", adapter: "builtin" };
    case "access":
      return {
        state: config.mode === "static" || config.sharing === "none" ? "absent" : "enabled",
        adapter: config.sharing === "openfga" ? "openfga" : "builtin",
      };
    case "telemetry":
      return { state: "absent", adapter: "sentry-posthog" };
    case "mail":
      return { state: config.mail ? "enabled" : "absent", adapter: config.mail ?? "console" };
    case "notifications":
      return { state: config.features?.notifications ? "enabled" : "absent", adapter: "outbox" };
    case "billing":
      return { state: config.features?.billing ? "enabled" : "absent", adapter: config.features?.billing || "stripe" };
    case "commerce":
      return { state: config.features?.commerce ? "enabled" : "absent", adapter: config.features?.billing || "stripe" };
    case "content":
      return { state: config.features?.content ? "enabled" : "absent", adapter: config.features?.content || "files" };
    case "agents":
      return { state: config.features?.agents ? "enabled" : "absent", adapter: "mcp" };
    case "audit":
      return { state: config.features?.audit ? "enabled" : "absent", adapter: "tables" };
    case "admin":
      return { state: config.features?.admin ? "enabled" : "absent", adapter: "builtin" };
    case "runtime":
      return { state: "enabled", adapter: config.runtime };
    case "offline":
      return { state: "absent", adapter: "pwa" };
  }
}

/** Resolve every one of the 16 capability ports into its effective lifecycle view. */
export function resolveCapabilities(config: NavinConfig): Record<NavinCapabilityId, ResolvedCapability> {
  const out = {} as Record<NavinCapabilityId, ResolvedCapability>;
  for (const port of CAPABILITY_PORTS) {
    const declaredEntry = config.capabilities?.[port.id];
    const legacy = legacyCapability(config, port.id);
    const state: NavinCapabilityState = declaredEntry?.state ?? legacy.state;
    const declaredAdapter = declaredEntry?.adapter ?? legacy.adapter;
    const adapterDef = getCapabilityAdapter(port, declaredAdapter) ?? getCapabilityAdapter(port, port.defaultAdapter) ?? port.adapters[0]!;
    const fallback: NavinCapabilityFallback = declaredEntry?.fallback ?? port.defaultFallback;
    const scope: NavinCapabilityScope = declaredEntry?.scope ?? legacy.scope ?? "per-profile";
    const fallbackDef = fallback === "mock" ? port.mock : port.hidden;
    let activeAdapter = state === "absent" ? "absent" : adapterDef.id;
    if (state === "staged") activeAdapter = fallback === "mock" ? (fallbackDef?.adapter ?? "mock") : "hidden";
    const packages: string[] = [];
    if (state !== "absent") {
      packages.push(...adapterDef.packages);
      if (state === "staged" && fallback === "mock" && port.mock?.packages) packages.push(...port.mock.packages);
    }
    out[port.id] = {
      id: port.id,
      label: port.label,
      state,
      scope,
      adapter: adapterDef.id,
      adapterLabel: adapterDef.label,
      fallback,
      activeAdapter,
      declared: Boolean(declaredEntry),
      packages: [...new Set(packages)],
    };
  }
  return out;
}

/** Effective legacy core adapters derived from the capability lifecycle (used by validation & doctor). */
export function effectiveCoreAdapters(config: NavinConfig): {
  database: string;
  auth: string;
  mail?: string;
  storage?: string;
  runtime: string;
} {
  const resolved = resolveCapabilities(config);
  return {
    database: resolved.db.state === "absent" ? "none" : resolved.db.adapter,
    auth: resolved.auth.state === "absent" ? "none" : resolved.auth.adapter,
    mail: resolved.mail.state === "absent" ? undefined : resolved.mail.adapter,
    storage: resolved.storage.state === "absent" ? undefined : resolved.storage.adapter,
    runtime: resolved.runtime.adapter,
  };
}

/** All apps a project includes: domain studio apps first, then explicit apps (deduplicated). */
export function resolveProjectApps(config: NavinConfig): NavinAppDefinition[] {
  const ids: string[] = [];
  if (config.studio) {
    const studio = getDomainStudio(config.studio);
    if (studio) ids.push(...studio.apps);
  }
  for (const id of config.apps ?? []) ids.push(id);
  const seen = new Set<string>();
  const out: NavinAppDefinition[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const app = getApp(id);
    if (app) out.push(app);
  }
  return out;
}

/** Adapter packages for a config, grouped by capability port (plus foundation/http). */
export function planPackages(config: NavinConfig): PackagePlanEntry[] {
  const resolved = resolveCapabilities(config);
  const entries: PackagePlanEntry[] = [
    { port: "foundation", packages: ["@navin_hill/contracts", "@navin_hill/db", "@navin_hill/core"] },
  ];
  for (const port of CAPABILITY_PORTS) {
    const capability = resolved[port.id];
    if (capability.state === "absent") continue;
    if (capability.packages.length === 0) continue;
    entries.push({ port: port.id, packages: capability.packages });
  }
  if (config.mode !== "static") entries.push({ port: "http", packages: ["@navin_hill/http-hono"] });
  return entries;
}

/* -------------------------------------------------------------------------- */
/* Config mutation helpers (used by CLI init/add/enable/stage/remove + GUI)    */
/* -------------------------------------------------------------------------- */

export function cloneConfig(config: NavinConfig): NavinConfig {
  return structuredClone(config) as NavinConfig;
}

function syncLegacy(config: NavinConfig, id: NavinCapabilityId, state: NavinCapabilityState, adapter: string): void {
  const active = state !== "absent";
  config.features ??= {};
  switch (id) {
    case "auth":
      if (active) config.auth = { ...config.auth, adapter: adapter as NavinAuthAdapter };
      break;
    case "db":
      config.database = active ? (adapter as NavinDatabase) : "none";
      break;
    case "storage":
      if (active) config.storage = adapter as NavinStorageAdapter;
      else delete config.storage;
      break;
    case "mail":
      if (active) config.mail = adapter as NavinMailAdapter;
      else delete config.mail;
      break;
    case "runtime":
      if (active) config.runtime = adapter as NavinRuntime;
      break;
    case "billing":
      config.features.billing = active && (adapter === "stripe" || adapter === "polar") ? adapter : false;
      break;
    case "commerce":
      config.features.commerce = active;
      break;
    case "content":
      config.features.content = active ? (adapter === "db" ? "db" : "files") : false;
      break;
    case "agents":
      config.features.agents = active;
      break;
    case "audit":
      config.features.audit = active;
      break;
    case "admin":
      config.features.admin = active;
      break;
    case "notifications":
      config.features.notifications = active;
      break;
    case "access":
      if (active) config.sharing = adapter === "openfga" ? "openfga" : "tables";
      else if (config.mode !== "static") config.sharing = "none";
      break;
    case "organizations":
    case "telemetry":
    case "offline":
      break;
  }
}

/**
 * Write a capability entry and keep the legacy adapter/config fields in sync.
 * Pass null to remove (state: absent). Returns a new config.
 */
export function setCapability(
  input: NavinConfig,
  id: NavinCapabilityId,
  patch: Partial<NavinCapabilityConfig> | null,
): NavinConfig {
  const port = getCapabilityPort(id);
  if (!port) throw new Error(`Unknown capability "${id}". Choose: ${CAPABILITY_IDS.join(", ")}`);
  const config = cloneConfig(input);
  const current = resolveCapabilities(config)[id];
  if (patch === null) {
    const next: NavinCapabilityConfig = { state: "absent", adapter: current.adapter };
    config.capabilities = { ...config.capabilities, [id]: next };
    syncLegacy(config, id, "absent", current.adapter);
    return config;
  }
  const state: NavinCapabilityState = patch.state ?? (current.state === "absent" ? "enabled" : current.state);
  const adapterId =
    patch.adapter ??
    (current.state === "absent" && current.adapter === "none" && port.defaultAdapter !== "none" ? port.defaultAdapter : current.adapter);
  const adapterDef = getCapabilityAdapter(port, adapterId);
  if (!adapterDef) {
    throw new Error(`Unknown adapter "${adapterId}" for capability "${id}". Choose: ${port.adapters.map((adapter) => adapter.id).join(", ")}`);
  }
  const next: NavinCapabilityConfig = { state, adapter: adapterDef.id };
  const scope = patch.scope ?? (current.scope === "shared" ? "shared" : undefined);
  if (scope) next.scope = scope;
  const fallback = patch.fallback ?? (state === "staged" ? current.fallback : undefined);
  if (fallback) next.fallback = fallback;
  config.capabilities = { ...config.capabilities, [id]: next };
  syncLegacy(config, id, state, adapterDef.id);
  return config;
}

/** Deep-merge a profile/child config over a base config (capabilities merge per port). */
export function mergeConfigs(base: NavinConfig, override: Partial<NavinConfig>): NavinConfig {
  const result = deepMerge(cloneConfig(base) as unknown as Record<string, unknown>, override as Record<string, unknown>) as unknown as NavinConfig;
  const mergedCaps: NavinCapabilityMap = { ...(base.capabilities ?? {}) };
  for (const [key, value] of Object.entries(override.capabilities ?? {})) {
    if (!value) continue;
    const id = key as NavinCapabilityId;
    mergedCaps[id] = { ...(mergedCaps[id] ?? {}), ...value };
  }
  if (override.capabilities) result.capabilities = mergedCaps;
  delete result.extends;
  return result;
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined) continue;
    if (key === "capabilities") continue;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const current = target[key];
      const base = current && typeof current === "object" && !Array.isArray(current) ? (current as Record<string, unknown>) : {};
      target[key] = deepMerge({ ...base }, value as Record<string, unknown>);
    } else {
      target[key] = structuredClone(value);
    }
  }
  return target;
}

/* -------------------------------------------------------------------------- */
/* Archetype defaults                                                          */
/* -------------------------------------------------------------------------- */

export interface ArchetypeDefaultOptions {
  name?: string;
  flavor?: string;
  studio?: string;
  apps?: readonly string[];
  authoring?: NavinAuthoring;
  template?: string;
  theme?: string;
}

function adaptCapabilitiesForMode(
  capabilities: Record<NavinCapabilityId, NavinCapabilityConfig>,
  mode: NavinMode,
  baseRuntime: NavinRuntime,
): Record<NavinCapabilityId, NavinCapabilityConfig> {
  const next = structuredClone(capabilities);
  if (next.auth.state !== "absent") {
    if (mode === "static" || mode === "browser") next.auth.adapter = "none";
    else if (mode === "cloud") next.auth.adapter = next.auth.adapter === "oidc" ? "oidc" : "better-auth";
  }
  if (next.db.state !== "absent") {
    if (mode === "static") {
      next.db.state = "absent";
      next.db.adapter = "none";
    } else if (mode === "cloud") next.db.adapter = "neon-http";
    else if (next.db.adapter !== "memory") next.db.adapter = "pglite";
  }
  if (next.storage.state !== "absent") {
    if (mode === "static") next.storage.state = "absent";
    else if (mode === "browser") next.storage.adapter = "memory";
    else if (mode === "cloud") next.storage.adapter = "s3";
  }
  if (next.mail.state !== "absent" && mode === "cloud") next.mail.adapter = "resend";
  if (next.content.state !== "absent" && mode === "cloud") next.content.adapter = "db";
  if (next.runtime.state !== "absent") next.runtime.adapter = mode === "cloud" ? baseRuntime : "node";
  if (mode === "cloud" && next.offline.state !== "absent") next.offline.adapter = "pwa";
  return next;
}

/** Apply archetype defaults onto a mode preset (base) and return a complete config. */
export function applyArchetypeDefaults(
  base: NavinConfig,
  archetypeId: NavinArchetype | string,
  options: ArchetypeDefaultOptions = {},
): NavinConfig {
  const archetype = getArchetype(archetypeId);
  if (!archetype) throw new Error(`Unknown archetype "${archetypeId}". Choose: ${ARCHETYPES.map((a) => a.id).join(", ")}`);
  const flavorId = options.flavor ?? archetype.defaultFlavor;
  const flavor = archetype.flavors.find((entry) => entry.id === flavorId);
  if (!flavor) throw new Error(`Unknown flavor "${flavorId}" for archetype "${archetype.id}". Choose: ${archetype.flavors.map((f) => f.id).join(", ")}`);
  let config = cloneConfig(base);
  config = { ...config, archetype: archetype.id, flavor: flavor.id };
  if (options.name) config.name = options.name;

  let studioId: string | undefined;
  if (archetype.id === "studio") {
    studioId = options.studio ?? archetype.defaultStudio;
    const studio = studioId ? getDomainStudio(studioId) : undefined;
    if (!studio) throw new Error(`Unknown domain studio "${studioId ?? ""}". Choose: ${DOMAIN_STUDIOS.map((s) => s.id).join(", ")}`);
    config.studio = studio.id;
  }

  const caps = adaptCapabilitiesForMode(archetype.capabilities, config.mode, base.runtime);
  for (const port of CAPABILITY_PORTS) {
    const entry = caps[port.id];
    config = setCapability(config, port.id, {
      state: entry.state,
      adapter: entry.adapter,
      ...(entry.scope ? { scope: entry.scope } : {}),
      ...(entry.fallback ? { fallback: entry.fallback } : {}),
    });
  }

  const apps = [...(options.apps ?? archetype.defaultApps)];
  for (const appId of apps) {
    if (!getApp(appId)) throw new Error(`Unknown app "${appId}". Choose: ${APP_CATALOG.map((app) => app.id).join(", ")}`);
  }
  config.apps = apps;
  const studio = studioId ? getDomainStudio(studioId) : undefined;
  config.authoring = options.authoring ?? studio?.defaultAuthoring ?? archetype.defaultAuthoring;

  let template: string | undefined;
  if (archetype.id === "website") {
    template = options.template ?? flavor.template ?? "relay";
    const tpl = getSiteTemplate(template);
    if (!tpl || !tpl.compatibleArchetypes.includes("website")) {
      throw new Error(`Unknown template "${template}". Choose: ${WEBSITE_TEMPLATES.join(", ")}`);
    }
  } else if (options.template) {
    const tpl = getSiteTemplate(options.template);
    if (!tpl) {
      throw new Error(`Unknown template "${options.template}". Choose: ${SITE_TEMPLATES.map((entry) => entry.slug).join(", ")}`);
    }
    if (!tpl.compatibleArchetypes.includes(archetype.id)) {
      throw new Error(
        `Template "${tpl.slug}" is not compatible with archetype "${archetype.id}". Compatible archetypes: ${tpl.compatibleArchetypes.join(", ")}.`,
      );
    }
    template = tpl.slug;
  }
  const theme = options.theme ?? (template ? getSiteTemplate(template)?.suggestedPreset : undefined) ?? studio?.defaultTheme ?? "navin-teal";
  config.ui = { ...config.ui, theme, ...(template ? { template } : {}) };
  return config;
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                  */
/* -------------------------------------------------------------------------- */

/** Install-flow validation: archetype/flavor/apps, capability lifecycle and capability dependencies. */
export function installFlowIssues(config: NavinConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  const archetype = config.archetype ? getArchetype(config.archetype) : undefined;
  if (config.archetype && !archetype) {
    issues.push({ severity: "error", path: "archetype", message: `Unknown archetype "${config.archetype}". Choose: ${ARCHETYPES.map((a) => a.id).join(", ")}.` });
  }
  if (archetype && config.flavor && !archetype.flavors.some((flavor) => flavor.id === config.flavor)) {
    issues.push({ severity: "error", path: "flavor", message: `Unknown flavor "${config.flavor}" for archetype "${archetype.id}".` });
  }
  if (config.studio && !getDomainStudio(config.studio)) {
    issues.push({ severity: "error", path: "studio", message: `Unknown domain studio "${config.studio}". Choose: ${DOMAIN_STUDIOS.map((s) => s.id).join(", ")}.` });
  }
  if (config.archetype === "studio" && !config.studio) {
    issues.push({ severity: "error", path: "studio", message: `Studio projects need a domain studio id (e.g. "${DOMAIN_STUDIOS[0]?.id}").` });
  }
  if (config.authoring && !["bundled", "dev-only", "stripped"].includes(config.authoring)) {
    issues.push({ severity: "error", path: "authoring", message: `Unknown authoring mode "${config.authoring}". Choose: bundled, dev-only, stripped.` });
  }
  for (const appId of config.apps ?? []) {
    if (!getApp(appId)) {
      issues.push({ severity: "error", path: "apps", message: `Unknown app "${appId}". Choose: ${APP_CATALOG.map((app) => app.id).join(", ")}.` });
    }
  }
  if (config.ui?.template) {
    const tpl = getSiteTemplate(config.ui.template);
    if (!tpl) {
      issues.push({
        severity: "error",
        path: "ui.template",
        message: `Unknown template "${config.ui.template}". Choose: ${SITE_TEMPLATES.map((entry) => entry.slug).join(", ")}.`,
      });
    } else if (config.archetype && !tpl.compatibleArchetypes.includes(config.archetype)) {
      issues.push({
        severity: "error",
        path: "ui.template",
        message: `Template "${tpl.slug}" is not compatible with archetype "${config.archetype}". Compatible archetypes: ${tpl.compatibleArchetypes.join(", ")}.`,
      });
    }
  }

  for (const [key, entry] of Object.entries(config.capabilities ?? {})) {
    const port = getCapabilityPort(key);
    if (!port) {
      issues.push({ severity: "error", path: `capabilities.${key}`, message: `Unknown capability "${key}". Choose: ${CAPABILITY_IDS.join(", ")}.` });
      continue;
    }
    if (!entry) continue;
    if (!["absent", "staged", "enabled"].includes(entry.state)) {
      issues.push({ severity: "error", path: `capabilities.${key}.state`, message: `Unknown state "${String(entry.state)}". Choose: absent, staged, enabled.` });
    }
    if (entry.adapter && !getCapabilityAdapter(port, entry.adapter)) {
      issues.push({ severity: "error", path: `capabilities.${key}.adapter`, message: `Unknown adapter "${entry.adapter}" for "${key}". Choose: ${port.adapters.map((a) => a.id).join(", ")}.` });
    }
    if (entry.fallback && entry.fallback !== "mock" && entry.fallback !== "hidden") {
      issues.push({ severity: "error", path: `capabilities.${key}.fallback`, message: `Unknown fallback "${String(entry.fallback)}". Choose: mock or hidden.` });
    }
    if (entry.scope && entry.scope !== "per-profile" && entry.scope !== "shared") {
      issues.push({ severity: "error", path: `capabilities.${key}.scope`, message: `Unknown scope "${String(entry.scope)}". Choose: per-profile or shared.` });
    }
  }

  const resolved = resolveCapabilities(config);
  for (const port of CAPABILITY_PORTS) {
    const capability = resolved[port.id];
    if (capability.state === "absent") continue;
    const adapterDef = getCapabilityAdapter(port, capability.adapter);
    if (!adapterDef) continue;
    if (adapterDef.disallowedModes?.includes(config.mode)) {
      issues.push({
        severity: "error",
        path: `capabilities.${port.id}.adapter`,
        message: `Adapter "${adapterDef.id}" for ${port.label} cannot run in ${config.mode} mode.`,
      });
    }
    if (adapterDef.disallowedRuntimes?.includes(config.runtime)) {
      issues.push({
        severity: "error",
        path: `capabilities.${port.id}.adapter`,
        message: `Adapter "${adapterDef.id}" for ${port.label} cannot run on the ${config.runtime} runtime.`,
      });
    }
    for (const required of port.requires ?? []) {
      if (required === "db" && port.id === "content" && capability.adapter === "files") continue;
      if (required === "db" && port.id === "access" && capability.adapter === "openfga") continue;
      const requiredCap = resolved[required];
      const satisfied = requiredCap.state !== "absent" && requiredCap.adapter !== "none";
      if (!satisfied) {
        issues.push({
          severity: "error",
          path: `capabilities.${port.id}`,
          message: `${port.label} requires the "${required}" capability; it is currently absent.`,
        });
      }
    }
  }
  if (resolved.db.state === "enabled" && resolved.db.adapter === "none") {
    issues.push({ severity: "error", path: "capabilities.db", message: "An enabled database needs a concrete adapter; choose pglite, memory, pg or neon-http." });
  }
  if ((resolved.db.state === "staged") && resolved.db.adapter === "none" && resolved.db.fallback !== "hidden") {
    issues.push({ severity: "error", path: "capabilities.db", message: "A staged database needs a concrete adapter for its mock fallback; choose pglite or memory." });
  }
  return issues;
}

/* -------------------------------------------------------------------------- */
/* Deterministic renderers (shared by CLI + Studio GUI Installer)              */
/* -------------------------------------------------------------------------- */

export interface RenderConfigOptions {
  /** Relative path to the base config for Pattern A profile files. */
  extends?: string;
}

/** Render a deterministic navinhill.config.ts source from a NavinConfig object. */
export function renderNavinConfigSource(config: NavinConfig | Partial<NavinConfig>, options: RenderConfigOptions = {}): string {
  if (!options.extends) {
    return `import { defineConfig } from "@navin_hill/contracts";\n\nexport default defineConfig(${JSON.stringify(config, null, 2)});\n`;
  }
  const { extends: _base, ...rest } = config as Partial<NavinConfig>;
  const restBody = JSON.stringify(rest, null, 2);
  const hasRest = restBody !== "{}";
  const extendsLine = hasRest ? `  extends: ${JSON.stringify(options.extends)},` : `  extends: ${JSON.stringify(options.extends)}`;
  const inner = hasRest ? restBody.slice(2, -2) : "";
  return `import { defineConfig } from "@navin_hill/contracts";\n\nexport default defineConfig({\n${extendsLine}\n${inner ? `${inner}\n` : ""}});\n`;
}

/** Environment requirements for a capability when enabled. */
export function capabilityEnvRequirements(id: NavinCapabilityId, adapter: string): readonly EnvRequirement[] {
  const port = getCapabilityPort(id);
  if (!port) return [];
  return getCapabilityAdapter(port, adapter)?.env ?? [];
}

/** Render a deterministic .env.example for the resolved capabilities. */
export function renderEnvExample(config: NavinConfig): string {
  const resolved = resolveCapabilities(config);
  const lines: string[] = [
    `# ${config.name ?? "navin project"} environment variables`,
    "# Copy to .env and fill in the values for the capabilities you enable. Never commit real secrets.",
    "",
  ];
  const seen = new Set<string>();
  for (const port of CAPABILITY_PORTS) {
    const capability = resolved[port.id];
    if (capability.state === "absent") continue;
    const requirements = capabilityEnvRequirements(port.id, capability.adapter);
    if (requirements.length === 0) continue;
    const isStaged = capability.state === "staged";
    lines.push(
      isStaged
        ? `# ${capability.label} - staged (fallback: ${capability.fallback}); fill these and run "navin enable ${port.id}"`
        : `# ${capability.label} - enabled (${capability.adapterLabel})`,
    );
    for (const requirement of requirements) {
      let wroteRequirementKey = false;
      for (const key of requirement.keys) {
        if (seen.has(key)) continue;
        seen.add(key);
        if (!wroteRequirementKey && !isStaged) {
          lines.push(`# ${requirement.label}${requirement.mode === "any" ? " (set one)" : ""}`);
        }
        wroteRequirementKey = true;
        lines.push(isStaged ? `# ${key}=` : `${key}=`);
      }
    }
    lines.push("");
  }
  if (resolved.auth.state !== "absent" && resolved.auth.adapter === "better-auth" && !seen.has("APP_URL")) {
    lines.push("# Public app URL (auth callbacks and OAuth metadata)");
    lines.push(config.mode === "cloud" ? "APP_URL=https://your-app.example" : "APP_URL=http://localhost:3000");
    lines.push("");
  }
  if (!seen.has("PGLITE_DATA_DIR") && resolved.db.state !== "absent" && resolved.db.activeAdapter === "pglite") {
    lines.push("# Optional: override the embedded PGlite data directory (default ./.data/navin)");
    lines.push("# PGLITE_DATA_DIR=./.data/navin");
    lines.push("");
  }
  return lines.join("\n");
}