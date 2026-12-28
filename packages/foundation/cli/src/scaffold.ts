import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CAPABILITY_PORTS,
  capabilityEnvRequirements,
  getArchetype,
  getDomainStudio,
  planPackages,
  renderEnvExample,
  resolveCapabilities,
  resolveProjectApps,
  type NavinConfig,
} from "@navin_hill/contracts";

import { CONFIG_FILE, PROFILES_DIR, configPathFor, listProfileFiles, loadConfig, renderConfigFile } from "./config.ts";
import { doctorCommand } from "./doctor.ts";
import { dependencyRange } from "./versions.ts";

const TEMPLATES_DIR = fileURLToPath(new URL("../templates/", import.meta.url));

export const TEMPLATE_COMPONENTS: Record<string, { component: string; manifest: string }> = {
  "padel-club": { component: "PadelClubTemplate", manifest: "PADEL_CLUB_MANIFEST" },
  morrow: { component: "MorrowTemplate", manifest: "MORROW_MANIFEST" },
  hive: { component: "HiveTemplate", manifest: "HIVE_MANIFEST" },
  morph: { component: "MorphTemplate", manifest: "MORPH_MANIFEST" },
  relay: { component: "RelayTemplate", manifest: "RELAY_MANIFEST" },
};

function templateFile(rel: string): string {
  return readFileSync(path.join(TEMPLATES_DIR, rel), "utf8");
}

/** Deterministic local port per project (4400-4459), overridable with PORT. */
export function projectPort(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return 4400 + (hash % 60);
}

export function slugifyName(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "navin-project";
}

function writeFile(targetDir: string, rel: string, content: string, files: string[]): void {
  const filePath = path.join(targetDir, rel);
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
  files.push(rel.replace(/\\/g, "/"));
}

function js(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

/* ----------------------------- Snapshot builder --------------------------- */

export function summarizeProfile(config: NavinConfig): string {
  const caps = resolveCapabilities(config);
  const nonDefault = CAPABILITY_PORTS.filter((port) => caps[port.id].state !== "absent").length;
  const bits = [`${config.mode}`, `${nonDefault} active capabilities`];
  if (config.apps?.length) bits.push(`${config.apps.length} apps`);
  return bits.join(" · ");
}

export async function buildSnapshotSource(config: NavinConfig, cwd: string): Promise<string> {
  const archetype = config.archetype ? getArchetype(config.archetype) : undefined;
  const studio = config.studio ? getDomainStudio(config.studio) : undefined;
  const flavor = archetype?.flavors.find((entry) => entry.id === config.flavor);
  const resolved = resolveCapabilities(config);
  const name = slugifyName(config.name ?? path.basename(cwd));
  const port = projectPort(name);
  const hasServer = config.mode !== "browser" && config.mode !== "static" && config.archetype !== "website";
  const doctor = await doctorCommand({ cwd, config, env: {} });
  const allPackages = new Set<string>([
    ...planPackages(config).flatMap((entry) => entry.packages),
    "@navin_hill/ui-studio-theme",
  ]);

  const apps: {
    id: string;
    label: string;
    kind: "horizontal" | "domain" | "featured";
    group: string;
    description: string;
    capabilities: string[];
    studio?: string;
  }[] = resolveProjectApps(config).map((app) => ({
    id: app.id,
    label: app.label,
    kind: app.kind as "horizontal" | "domain",
    group: app.group,
    description: app.description,
    capabilities: [...(app.capabilities ?? [])],
    ...(app.studio ? { studio: app.studio } : {}),
  }));
  if (config.archetype === "store") {
    apps.unshift({
      id: "storefront",
      label: "Storefront",
      kind: "featured",
      group: "Commerce",
      description: "Product catalog, cart and checkout backed by the commerce capability.",
      capabilities: ["data", "storage"],
    });
  }

  const capabilities = CAPABILITY_PORTS.map((portDef) => {
    const capability = resolved[portDef.id];
    const mock = portDef.mock;
    const hidden = portDef.hidden;
    const mockAdapterLabel = mock?.adapter ? portDef.adapters.find((adapter) => adapter.id === mock.adapter)?.label : undefined;
    const fallbackLabel =
      capability.fallback === "hidden" ? (hidden?.label ?? "hidden") : (mock?.label ?? mockAdapterLabel ?? "mock");
    const activeLabel =
      capability.state === "absent"
        ? "not installed"
        : capability.state === "staged"
          ? capability.fallback === "hidden"
            ? `hidden · ${hidden?.label ?? "hidden"}`
            : `mock · ${mock?.label ?? mockAdapterLabel ?? "mock"}`
          : capability.adapterLabel;
    return {
      id: portDef.id,
      label: portDef.label,
      category: portDef.category,
      description: portDef.description,
      state: capability.state,
      scope: capability.scope,
      adapter: capability.adapter,
      adapterLabel: capability.adapterLabel,
      fallback: capability.fallback,
      activeAdapter: capability.activeAdapter,
      activeLabel,
      fallbackLabel,
      packages: capability.packages,
      requires: [...(portDef.requires ?? [])],
      adapters: portDef.adapters.map((adapter) => ({
        id: adapter.id,
        label: adapter.label,
        packages: [...adapter.packages],
        env: (adapter.env ?? []).map((requirement) => ({ label: requirement.label, keys: [...requirement.keys], mode: requirement.mode })),
        ...(adapter.note ? { note: adapter.note } : {}),
        allowed: !(adapter.disallowedModes ?? []).includes(config.mode) && !(adapter.disallowedRuntimes ?? []).includes(config.runtime),
      })),
    };
  });

  const envKeys: { key: string; capability: string; state: "staged" | "enabled"; required: boolean }[] = [];
  const seenEnv = new Set<string>();
  for (const portDef of CAPABILITY_PORTS) {
    const capability = resolved[portDef.id];
    if (capability.state === "absent") continue;
    for (const requirement of capabilityEnvRequirements(portDef.id, capability.adapter)) {
      for (const key of requirement.keys) {
        if (seenEnv.has(key)) continue;
        seenEnv.add(key);
        envKeys.push({ key, capability: portDef.id, state: capability.state, required: capability.state === "enabled" });
      }
    }
  }
  if (resolved.auth.state !== "absent" && resolved.auth.adapter === "better-auth" && !seenEnv.has("APP_URL")) {
    envKeys.push({ key: "APP_URL", capability: "auth", state: resolved.auth.state, required: resolved.auth.state === "enabled" });
  }

  const profiles: { name: string; theme?: string; summary: string }[] = [
    {
      name: "base",
      ...(config.ui?.theme ? { theme: config.ui.theme } : {}),
      summary: `${config.mode} · root config`,
    },
  ];
  for (const profileName of listProfileFiles(cwd)) {
    try {
      const loaded = await loadConfig(cwd, path.join(PROFILES_DIR, `${profileName}.ts`));
      profiles.push({
        name: profileName,
        ...(loaded.config.ui?.theme ? { theme: loaded.config.ui.theme } : {}),
        summary: summarizeProfile(loaded.config),
      });
    } catch {
      profiles.push({ name: profileName, summary: "could not be resolved" });
    }
  }

  const scriptDocs: Record<string, string> = {
    dev: "Start the dev server",
    "dev:api": "Run the API server (serves the built dist/)",
    build: "Build the production bundle",
    start: "Serve the API and built UI",
    preview: "Preview the production build",
    doctor: "Validate config + environment",
    migrate: "Apply idempotent platform migrations",
    cli: "Headless CLI entrypoint",
    typecheck: "TypeScript check",
  };
  const tools = Object.entries(scriptsFor(config, port)).map(([command, script]) => ({
    command: command === "doctor" ? "pnpm run doctor" : `pnpm ${command}`,
    description: scriptDocs[command] ?? script,
  }));
  const featuredIds = new Set(["mission-control", "kanban-tasks", "mail", "storefront", "rsvp-tracker", "budget-ledger"]);
  const project = {
    name,
    title: config.name ?? name,
    description: archetype?.description ?? "navin project",
    archetype: config.archetype ?? "apps",
    archetypeLabel: archetype?.label ?? "Project",
    flavor: config.flavor ?? "",
    flavorLabel: flavor?.label ?? "",
    ...(studio ? { studio: studio.id, studioLabel: studio.label, studioDescription: studio.description } : {}),
    mode: config.mode,
    runtime: config.runtime,
    authoring: config.authoring ?? "stripped",
    theme: config.ui?.theme ?? "navin-teal",
    template: config.ui?.template ?? "",
    hasServer,
    port,
    tools,
    ...(config.archetype === "store" ? { defaultApp: "storefront" } : {}),
    apps: apps.map((app) => ({ ...app, featured: featuredIds.has(app.id) })),
    capabilities,
    doctor: { ok: doctor.ok, checks: doctor.checks },
    packages: [...allPackages].sort(),
    envKeys,
    profiles,
    configPath: CONFIG_FILE,
    configJson: JSON.stringify(config, null, 2),
  };

  return `// Generated by navin scaffold from ${CONFIG_FILE}. Refresh with \`navin scaffold\`.
export interface GeneratedCapabilityAdapter {
  id: string;
  label: string;
  packages: string[];
  env: { label: string; keys: string[]; mode: "all" | "any" }[];
  note?: string;
  allowed: boolean;
}

export interface GeneratedCapability {
  id: string;
  label: string;
  category: string;
  description: string;
  state: "absent" | "staged" | "enabled";
  scope: "per-profile" | "shared";
  adapter: string;
  adapterLabel: string;
  fallback: "mock" | "hidden";
  activeAdapter: string;
  activeLabel: string;
  fallbackLabel: string;
  packages: string[];
  requires: string[];
  adapters: GeneratedCapabilityAdapter[];
}

export interface GeneratedApp {
  id: string;
  label: string;
  kind: "horizontal" | "domain" | "featured";
  group: string;
  description: string;
  capabilities: string[];
  studio?: string;
  featured?: boolean;
}

export interface GeneratedDoctorCheck {
  name: string;
  ok: boolean;
  severity: "error" | "warning";
  detail: string;
}

export interface GeneratedProfile {
  name: string;
  theme?: string;
  summary: string;
}

export interface GeneratedEnvKey {
  key: string;
  capability: string;
  state: "staged" | "enabled";
  required: boolean;
}

export interface GeneratedProject {
  name: string;
  title: string;
  description: string;
  archetype: "apps" | "website" | "store" | "tool" | "ui-studio" | "studio";
  archetypeLabel: string;
  flavor: string;
  flavorLabel: string;
  studio?: string;
  studioLabel?: string;
  studioDescription?: string;
  mode: "browser" | "local" | "cloud" | "static" | "hybrid";
  runtime: string;
  authoring: string;
  theme: string;
  template: string;
  hasServer: boolean;
  port: number;
  tools: { command: string; description: string }[];
  defaultApp?: string;
  apps: GeneratedApp[];
  capabilities: GeneratedCapability[];
  doctor: { ok: boolean; checks: GeneratedDoctorCheck[] };
  packages: string[];
  envKeys: GeneratedEnvKey[];
  profiles: GeneratedProfile[];
  configPath: string;
  configJson: string;
}

export const PROJECT: GeneratedProject = ${js(project)};
`;
}

/* ----------------------------- Package planner ---------------------------- */

function packageVersion(name: string): string {
  return dependencyRange(name);
}

interface DependencyPlan {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
}

function computeDependencyPlan(config: NavinConfig): DependencyPlan {
  const dependencies: Record<string, string> = {};
  const devDependencies: Record<string, string> = {};
  const addDep = (name: string) => {
    dependencies[name] = packageVersion(name);
  };
  const addDev = (name: string) => {
    devDependencies[name] = packageVersion(name);
  };

  for (const entry of planPackages(config)) {
    for (const pkg of entry.packages) addDep(pkg);
  }
  addDep("@navin_hill/ui-studio-theme");
  addDev("@navin_hill/cli");

  const isTool = config.archetype === "tool";
  const isWebsite = config.archetype === "website";
  const hasServer = config.mode !== "browser" && config.mode !== "static" && !isWebsite;

  if (!isTool) {
    for (const pkg of ["react", "react-dom", "vite", "@vitejs/plugin-react", "typescript", "@types/react", "@types/react-dom", "@types/node"]) {
      addDev(pkg);
    }
  } else {
    for (const pkg of ["typescript", "@types/node"]) addDev(pkg);
  }
  if (isWebsite) {
    addDep("@navin_hill/ui-studio-templates");
    addDep("@navin_hill/ui-studio-motion");
    addDep("motion");
    for (const pkg of ["tailwindcss", "@tailwindcss/vite"]) addDev(pkg);
  }
  if (config.archetype === "ui-studio") {
    addDep("@navin_hill/ui-studio-motion");
    addDep("motion");
  }
  if (hasServer) {
    addDep("hono");
    addDep("@hono/node-server");
    // The scaffolded server always runs locally on Node, even when the deployed runtime is cloudflare/vercel/netlify,
    // and falls back to the authless owner + console mailer when auth is staged/hidden or a mail adapter has no local env/bindings.
    addDep("@navin_hill/runtime-node");
    addDep("@navin_hill/auth-none");
    addDep("@navin_hill/mail-console");
  }
  return { dependencies, devDependencies };
}

function scriptsFor(config: NavinConfig, port: number): Record<string, string> {
  const isTool = config.archetype === "tool";
  const isWebsite = config.archetype === "website";
  const hasServer = config.mode !== "browser" && config.mode !== "static" && !isWebsite;
  const hasPlatformDb = resolveCapabilities(config).db.state !== "absent";
  const migrate = hasPlatformDb ? "navin migrate --data-dir ./.data/navin" : "navin migrate";
  if (isTool) {
    return {
      dev: "node --experimental-strip-types server/node.ts",
      start: "node --experimental-strip-types server/node.ts",
      cli: "node --experimental-strip-types src/cli.ts",
      doctor: "navin doctor",
      migrate,
      typecheck: "tsc --noEmit",
    };
  }
  if (isWebsite) {
    return {
      dev: `node scripts/prepare.mjs && vite --port ${port}`,
      build: "node scripts/prepare.mjs && vite build",
      preview: `vite preview --port ${port}`,
      doctor: "navin doctor",
      typecheck: "tsc --noEmit",
    };
  }
  if (hasServer) {
    return {
      dev: `vite --port ${port + 100}`,
      "dev:api": "node --experimental-strip-types server/node.ts",
      build: "vite build",
      start: "node --experimental-strip-types server/node.ts",
      doctor: "navin doctor",
      migrate,
      typecheck: "tsc --noEmit",
    };
  }
  return {
    dev: `vite --port ${port}`,
    build: "vite build",
    preview: `vite preview --port ${port}`,
    doctor: "navin doctor",
    migrate,
    typecheck: "tsc --noEmit",
  };
}

/* ----------------------------- File renderers ----------------------------- */

function viteConfigConsole(config: NavinConfig, port: number): string {
  const hasServer = config.mode !== "browser" && config.mode !== "static";
  const proxy = hasServer
    ? `\n    proxy: { "/api": { target: "http://127.0.0.1:${port}", changeOrigin: true } },`
    : "";
  return `import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
  server: {
    port: ${hasServer ? port + 100 : port},
    strictPort: true,
    host: "127.0.0.1",${proxy}
  },
});
`;
}

function viteConfigWebsite(port: number): string {
  return `import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: ${port}, strictPort: true, host: "127.0.0.1" },
});
`;
}

function tsconfigFor(kind: "console" | "console-server" | "website" | "tool"): string {
  if (kind === "tool") {
    return `${js({
      compilerOptions: {
        target: "ES2022",
        lib: ["esnext"],
        module: "esnext",
        moduleResolution: "bundler",
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        allowImportingTsExtensions: true,
        resolveJsonModule: true,
        isolatedModules: true,
        esModuleInterop: true,
        types: ["node"],
      },
      include: ["src", "server", "navinhill.config.ts"],
    })}\n`;
  }
  const include = kind === "console-server" ? ["src", "server", "vite.config.ts", "navinhill.config.ts"] : kind === "console" ? ["src", "vite.config.ts", "navinhill.config.ts"] : ["src", "vite.config.ts", "navinhill.config.ts"];
  return `${js({
    compilerOptions: {
      target: "ES2022",
      lib: ["dom", "dom.iterable", "esnext"],
      module: "esnext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      esModuleInterop: true,
      types: ["node", "vite/client"],
    },
    include,
  })}\n`;
}

function websiteAppSource(config: NavinConfig): string {
  const slug = config.ui?.template ?? "relay";
  const entry = TEMPLATE_COMPONENTS[slug] ?? TEMPLATE_COMPONENTS.relay!;
  const preset = config.ui?.theme ?? "navin-teal";
  return `// Generated by navin scaffold - ${slug} website template with the ${preset} preset.
import { useEffect } from "react";
import { applyPreset, themeCss } from "@navin_hill/ui-studio-theme";
import { ${entry.component}, ${entry.manifest} } from "@navin_hill/ui-studio-templates/${slug}";

const PRESET = ${JSON.stringify(preset)};

export function App() {
  useEffect(() => {
    document.title = ${entry.manifest}.name;
    let style = document.getElementById("ui-studio-theme") as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = "ui-studio-theme";
      document.head.append(style);
    }
    style.textContent = themeCss(applyPreset(PRESET));
    document.documentElement.dataset.preset = PRESET;
  }, []);
  return <${entry.component} />;
}
`;
}

function readmeFor(config: NavinConfig, snapshot: Awaited<ReturnType<typeof buildReadmeModel>>, port: number): string {
  const lines: string[] = [
    `# ${snapshot.title}`,
    "",
    snapshot.description,
    "",
    `- **Archetype:** \`${snapshot.archetype}\`${snapshot.flavorLabel ? ` · ${snapshot.flavorLabel}` : ""}`,
    ...(snapshot.studioLabel ? [`- **Domain studio:** ${snapshot.studioLabel} (\`${snapshot.studio}\`)`] : []),
    `- **Mode:** \`${config.mode}\` · **Runtime:** \`${config.runtime}\` · **Authoring:** \`${config.authoring ?? "stripped"}\``,
    `- **Theme preset:** \`${config.ui?.theme ?? "navin-teal"}\``,
    ...(config.ui?.template ? [`- **Site template:** \`${config.ui.template}\``] : []),
    `- **Config:** \`navinhill.config.ts\` · **Port:** \`${port}\``,
    "",
    "## Quick start",
    "",
    "```sh",
    "pnpm install",
    ...(config.archetype === "tool"
      ? ["pnpm run doctor", "pnpm start", "pnpm cli status"]
      : config.archetype === "website"
        ? ["pnpm run doctor", "pnpm dev"]
        : config.mode === "browser" || config.mode === "static"
          ? ["pnpm run doctor", "pnpm dev"]
          : ["pnpm run doctor", ...(config.mode === "local" || config.mode === "hybrid" ? ["pnpm migrate"] : []), "pnpm build", "pnpm start"]),
    "```",
    "",
    "## Install flow",
    "",
    "This project was generated by `navin init` from a deterministic `navinhill.config.ts`. Every change goes through the same config file:",
    "",
    "```sh",
    "navin doctor                      # validate config + env for enabled capabilities",
    "navin add <capability> --staged   # install an adapter behind a deterministic fallback",
    "navin enable <capability>         # promote a staged capability to live",
    "navin stage <capability>          # keep the adapter installed but paused",
    "navin remove <capability>         # set the capability to absent",
    "navin profile add <name> --theme <preset>",
    "navin profile list",
    "navin scaffold                    # refresh src/generated.ts + this README",
    "```",
    "",
    "## Capabilities",
    "",
    "| Capability | State | Scope | Adapter | Fallback / serving |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const capability of snapshot.capabilities) {
    if (capability.state === "absent") continue;
    lines.push(
      `| \`${capability.id}\` | ${capability.state} | ${capability.scope} | ${capability.adapterLabel} (\`${capability.adapter}\`) | ${capability.state === "staged" ? `fallback: ${capability.fallbackLabel}` : capability.activeLabel} |`,
    );
  }
  const absent = snapshot.capabilities.filter((capability) => capability.state === "absent").map((capability) => `\`${capability.id}\``);
  if (absent.length > 0) lines.push("", `Absent: ${absent.join(", ")}.`);
  lines.push("", "## Apps", "");
  for (const app of snapshot.apps) {
    lines.push(`- **${app.label}** (\`${app.id}\`, ${app.group}) — ${app.description}`);
  }
  if (snapshot.profiles.length > 0) {
    lines.push("", "## Profiles", "");
    for (const profile of snapshot.profiles) lines.push(`- \`${profile.name}\`${profile.theme ? ` · theme \`${profile.theme}\`` : ""} — ${profile.summary}`);
  }
  if (snapshot.envKeys.length > 0) {
    lines.push("", "## Environment", "", "Copy `.env.example` to `.env`. Enabled capabilities require their keys; staged capabilities keep their keys commented until promoted.", "");
    for (const entry of snapshot.envKeys) {
      lines.push(`- \`${entry.key}\` — ${entry.capability} (${entry.state}${entry.required ? ", required" : ", staged"})`);
    }
  }
  lines.push("", "## Packages", "", snapshot.packages.map((pkg) => `\`${pkg}\``).join(" · "), "");
  return lines.join("\n");
}

async function buildReadmeModel(config: NavinConfig, cwd: string) {
  const archetype = config.archetype ? getArchetype(config.archetype) : undefined;
  const studio = config.studio ? getDomainStudio(config.studio) : undefined;
  const flavor = archetype?.flavors.find((entry) => entry.id === config.flavor);
  const resolved = resolveCapabilities(config);
  const name = slugifyName(config.name ?? path.basename(cwd));
  const doctor = await doctorCommand({ cwd, config, env: {} });
  const capabilities = CAPABILITY_PORTS.map((portDef) => {
    const capability = resolved[portDef.id];
    const mock = portDef.mock;
    const hidden = portDef.hidden;
    const mockAdapterLabel = mock?.adapter ? portDef.adapters.find((adapter) => adapter.id === mock.adapter)?.label : undefined;
    const fallbackLabel = capability.fallback === "hidden" ? (hidden?.label ?? "hidden") : (mock?.label ?? mockAdapterLabel ?? "mock");
    const activeLabel =
      capability.state === "absent"
        ? "not installed"
        : capability.state === "staged"
          ? capability.fallback === "hidden"
            ? `hidden · ${hidden?.label ?? "hidden"}`
            : `mock · ${mock?.label ?? mockAdapterLabel ?? "mock"}`
          : capability.adapterLabel;
    return { ...capability, fallbackLabel, activeLabel };
  });
  const envKeys: { key: string; capability: string; state: "staged" | "enabled"; required: boolean }[] = [];
  const seen = new Set<string>();
  for (const portDef of CAPABILITY_PORTS) {
    const capability = resolved[portDef.id];
    if (capability.state === "absent") continue;
    for (const requirement of capabilityEnvRequirements(portDef.id, capability.adapter)) {
      for (const key of requirement.keys) {
        if (seen.has(key)) continue;
        seen.add(key);
        envKeys.push({ key, capability: portDef.id, state: capability.state, required: capability.state === "enabled" });
      }
    }
  }
  if (resolved.auth.state !== "absent" && resolved.auth.adapter === "better-auth" && !seen.has("APP_URL")) {
    envKeys.push({ key: "APP_URL", capability: "auth", state: resolved.auth.state, required: resolved.auth.state === "enabled" });
  }
  const apps: { id: string; label: string; kind: string; group: string; description: string }[] = resolveProjectApps(config).map((app) => ({
    id: app.id,
    label: app.label,
    kind: app.kind,
    group: app.group,
    description: app.description,
  }));
  if (config.archetype === "store") {
    apps.unshift({ id: "storefront", label: "Storefront", kind: "featured", group: "Commerce", description: "Product catalog, cart and checkout." });
  }
  const profiles = [{ name: "base", ...(config.ui?.theme ? { theme: config.ui.theme } : {}), summary: `${config.mode} · root config` }];
  for (const profileName of listProfileFiles(cwd)) {
    try {
      const loaded = await loadConfig(cwd, path.join(PROFILES_DIR, `${profileName}.ts`));
      profiles.push({
        name: profileName,
        ...(loaded.config.ui?.theme ? { theme: loaded.config.ui.theme } : {}),
        summary: summarizeProfile(loaded.config),
      });
    } catch {
      profiles.push({ name: profileName, summary: "could not be resolved" });
    }
  }
  return {
    name,
    title: config.name ?? name,
    description: archetype?.description ?? "navin project",
    archetype: config.archetype ?? "apps",
    archetypeLabel: archetype?.label ?? "Project",
    flavorLabel: flavor?.label ?? "",
    ...(studio ? { studio: studio.id, studioLabel: studio.label } : {}),
    capabilities,
    apps,
    profiles,
    envKeys,
    packages: [...new Set(planPackages(config).flatMap((entry) => entry.packages))].sort(),
    doctorOk: doctor.ok,
  };
}

/* ------------------------------ Write project ----------------------------- */

export interface ScaffoldResult {
  files: string[];
  port: number;
  name: string;
}

/** Write a complete runnable project (config, env template, app source, README) into targetDir. */
export async function scaffoldProject(config: NavinConfig, targetDir: string, cwd: string = targetDir): Promise<ScaffoldResult> {
  const files: string[] = [];
  const name = slugifyName(config.name ?? path.basename(targetDir));
  const normalized: NavinConfig = { ...config, name };
  const port = projectPort(name);
  const archetype = normalized.archetype ?? "apps";
  const hasServer = normalized.mode !== "browser" && normalized.mode !== "static" && archetype !== "website";
  const isTool = archetype === "tool";
  const isWebsite = archetype === "website";
  const snapshot = await buildReadmeModel(normalized, cwd);

  // Config + env template
  writeFile(targetDir, CONFIG_FILE, renderConfigFile(normalized), files);
  writeFile(targetDir, ".env.example", renderEnvExample(normalized), files);
  writeFile(targetDir, ".gitignore", "node_modules\ndist\n.data\n.env\n*.local\n", files);

  // package.json
  const plan = computeDependencyPlan(normalized);
  const pkg = {
    name,
    version: "0.1.0",
    private: true,
    type: "module",
    description: snapshot.description,
    engines: { node: ">=22.12.0" },
    scripts: scriptsFor(normalized, port),
    dependencies: plan.dependencies,
    devDependencies: plan.devDependencies,
  };
  writeFile(targetDir, "package.json", `${js(pkg)}\n`, files);

  if (isTool) {
    writeFile(targetDir, "tsconfig.json", tsconfigFor("tool"), files);
    writeFile(targetDir, "server/app.ts", templateFile("server/app.ts").replaceAll("__SERVE_STATIC__", "false"), files);
    writeFile(targetDir, "server/node.ts", templateFile("server/node.ts").replaceAll("__DEFAULT_PORT__", String(port)), files);
    writeFile(targetDir, "src/cli.ts", templateFile("tool/cli.ts").replaceAll("__NAME__", name).replaceAll("__DEFAULT_PORT__", String(port)), files);
    writeFile(targetDir, "README.md", readmeFor(normalized, snapshot, port), files);
    return { files, port, name };
  }

  if (isWebsite) {
    writeFile(targetDir, "tsconfig.json", tsconfigFor("website"), files);
    writeFile(targetDir, "index.html", templateFile("console/index.html").replaceAll("__TITLE__", normalized.name ?? name), files);
    writeFile(targetDir, "vite.config.ts", viteConfigWebsite(port), files);
    writeFile(targetDir, "src/main.tsx", templateFile("website/main.tsx"), files);
    writeFile(targetDir, "src/site.css", templateFile("website/site.css"), files);
    writeFile(targetDir, "src/App.tsx", websiteAppSource(normalized), files);
    writeFile(targetDir, "scripts/prepare.mjs", templateFile("website/prepare.mjs").replaceAll("__SLUG__", normalized.ui?.template ?? "relay"), files);
    writeFile(targetDir, "README.md", readmeFor(normalized, snapshot, port), files);
    return { files, port, name };
  }

  // Console archetypes (apps, store, ui-studio, studio)
  const { readdirSync, statSync } = await import("node:fs");
  const consoleRoot = path.join(TEMPLATES_DIR, "console");
  const copyDir = (relDir: string) => {
    const absolute = path.join(consoleRoot, relDir);
    for (const entry of readdirSync(absolute)) {
      const entryAbs = path.join(absolute, entry);
      const entryRel = path.join(relDir, entry).replace(/\\/g, "/");
      if (statSync(entryAbs).isDirectory()) copyDir(entryRel);
      else {
        let content = readFileSync(entryAbs, "utf8");
        if (entryRel === "index.html") content = content.replaceAll("__TITLE__", normalized.name ?? name);
        writeFile(targetDir, entryRel, content, files);
      }
    }
  };
  copyDir("src");
  writeFile(targetDir, "index.html", readFileSync(path.join(consoleRoot, "index.html"), "utf8").replaceAll("__TITLE__", normalized.name ?? name), files);
  writeFile(targetDir, "tsconfig.json", tsconfigFor(hasServer ? "console-server" : "console"), files);
  writeFile(targetDir, "vite.config.ts", viteConfigConsole(normalized, port), files);
  writeFile(targetDir, "src/generated.ts", await buildSnapshotSource(normalized, cwd), files);
  if (hasServer) {
    writeFile(targetDir, "server/app.ts", templateFile("server/app.ts").replaceAll("__SERVE_STATIC__", "true"), files);
    writeFile(targetDir, "server/node.ts", templateFile("server/node.ts").replaceAll("__DEFAULT_PORT__", String(port)), files);
  }
  writeFile(targetDir, "README.md", readmeFor(normalized, snapshot, port), files);
  return { files, port, name };
}

/** Refresh src/generated.ts + README.md for an existing console scaffold after config/profile changes. */
export async function refreshScaffold(cwd: string, configFile?: string): Promise<string[]> {
  const generatedPath = path.join(cwd, "src", "generated.ts");
  const configPath = configPathFor(cwd, CONFIG_FILE);
  if (!existsSync(generatedPath) || !existsSync(configPath)) return [];
  const loaded = await loadConfig(cwd, configFile ?? CONFIG_FILE);
  const updated: string[] = [];
  writeFileSync(generatedPath, await buildSnapshotSource(loaded.config, cwd), "utf8");
  updated.push("src/generated.ts");
  const readmePath = path.join(cwd, "README.md");
  if (existsSync(readmePath)) {
    const snapshot = await buildReadmeModel(loaded.config, cwd);
    writeFileSync(readmePath, readmeFor(loaded.config, snapshot, projectPort(slugifyName(loaded.config.name ?? path.basename(cwd)))), "utf8");
    updated.push("README.md");
  }
  return updated;
}

/** Update the `src/generated.ts` snapshot only (used by the Studio GUI Installer parity preview). */
export async function scaffoldSnapshotPreview(config: NavinConfig, cwd: string): Promise<Record<string, unknown>> {
  const doctor = await doctorCommand({ cwd, config, env: {} });
  return {
    name: slugifyName(config.name ?? "project"),
    port: projectPort(config.name ?? "project"),
    files: [
      CONFIG_FILE,
      ".env.example",
      "package.json",
      "tsconfig.json",
      ...(config.archetype === "tool" ? ["server/app.ts", "server/node.ts", "src/cli.ts"] : config.archetype === "website" ? ["index.html", "vite.config.ts", "src/main.tsx", "src/App.tsx", "src/site.css", "scripts/prepare.mjs"] : ["index.html", "vite.config.ts", "src/main.tsx", "src/App.tsx", "src/generated.ts", ...(config.mode !== "browser" && config.mode !== "static" ? ["server/app.ts", "server/node.ts"] : [])]),
      "README.md",
    ],
    packages: [...new Set(planPackages(config).flatMap((entry) => entry.packages))],
    doctorOk: doctor.ok,
    doctorChecks: doctor.checks,
  };
}