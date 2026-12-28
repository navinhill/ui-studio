import assert from "node:assert/strict";
import { test } from "node:test";

import { MODE_PRESETS, validateConfig, type NavinConfig } from "./config.ts";
import {
  APP_CATALOG,
  ARCHETYPES,
  CAPABILITY_IDS,
  CAPABILITY_PORTS,
  DOMAIN_STUDIOS,
  SITE_TEMPLATES,
  TEMPLATE_SUGGESTED_PRESETS,
  WEBSITE_TEMPLATES,
  applyArchetypeDefaults,
  getCapabilityAdapter,
  getCapabilityPort,
  getSiteTemplate,
  mergeConfigs,
  planPackages,
  renderEnvExample,
  renderNavinConfigSource,
  resolveCapabilities,
  resolveProjectApps,
  setCapability,
  templatesForArchetype,
} from "./install-flows.ts";

const errorsOf = (config: NavinConfig) => validateConfig(config).filter((issue) => issue.severity === "error");

test("install-flow registries are complete and internally consistent", () => {
  assert.equal(ARCHETYPES.length, 6);
  assert.equal(CAPABILITY_PORTS.length, 16);
  assert.deepEqual(new Set(CAPABILITY_IDS).size, 16);
  assert.deepEqual(ARCHETYPES.map((a) => a.id).sort(), ["apps", "store", "studio", "tool", "ui-studio", "website"]);
  for (const archetype of ARCHETYPES) {
    assert.ok(archetype.flavors.some((flavor) => flavor.id === archetype.defaultFlavor), `${archetype.id} default flavor`);
    assert.deepEqual(Object.keys(archetype.capabilities).sort(), [...CAPABILITY_IDS].sort(), `${archetype.id} covers all 16 ports`);
    for (const appId of archetype.defaultApps) assert.ok(APP_CATALOG.some((app) => app.id === appId), `${archetype.id} app ${appId}`);
    for (const flavor of archetype.flavors) {
      if (archetype.id === "website") assert.ok((WEBSITE_TEMPLATES as readonly string[]).includes(flavor.template ?? ""), `template for ${flavor.id}`);
    }
  }
  for (const port of CAPABILITY_PORTS) {
    assert.ok(port.adapters.length > 0, `${port.id} adapters`);
    assert.ok(getCapabilityAdapter(port, port.defaultAdapter), `${port.id} default adapter`);
    assert.equal(new Set(port.adapters.map((a) => a.id)).size, port.adapters.length, `${port.id} unique adapters`);
    if (port.defaultFallback === "mock") assert.ok(port.mock, `${port.id} mock fallback`);
    assert.ok(port.hidden, `${port.id} hidden fallback`);
  }
  for (const studio of DOMAIN_STUDIOS) {
    for (const appId of studio.apps) {
      const app = APP_CATALOG.find((entry) => entry.id === appId);
      assert.ok(app, `studio app ${appId} exists`);
      assert.equal(app?.kind, "domain");
      assert.equal(app?.studio, studio.id);
    }
  }
  for (const slug of WEBSITE_TEMPLATES) assert.ok(TEMPLATE_SUGGESTED_PRESETS[slug], `preset for ${slug}`);
});

test("resolveCapabilities derives legacy presets and applies staged/enabled overlays", () => {
  const browser = resolveCapabilities(MODE_PRESETS.browser);
  assert.equal(browser.auth.state, "enabled");
  assert.equal(browser.auth.adapter, "none");
  assert.equal(browser.db.adapter, "pglite");
  assert.equal(browser.telemetry.state, "absent");
  assert.equal(browser.offline.state, "absent");

  const staged: NavinConfig = {
    ...structuredClone(MODE_PRESETS.cloud),
    capabilities: {
      auth: { state: "staged", adapter: "better-auth", fallback: "mock" },
      storage: { state: "staged", adapter: "s3", fallback: "mock" },
      mail: { state: "staged", adapter: "resend", fallback: "hidden" },
    },
  };
  const resolved = resolveCapabilities(staged);
  assert.equal(resolved.auth.activeAdapter, "none");
  assert.ok(resolved.auth.packages.includes("@navin_hill/auth-none"));
  assert.ok(resolved.auth.packages.includes("@navin_hill/auth-better-auth"));
  assert.equal(resolved.storage.activeAdapter, "memory");
  assert.ok(resolved.storage.packages.includes("@navin_hill/storage-memory"));
  assert.equal(resolved.mail.activeAdapter, "hidden");
  // hidden fallback keeps the adapter package but adds no mock package
  assert.deepEqual(resolved.mail.packages, ["@navin_hill/mail-resend"]);

  const absent = resolveCapabilities({ ...structuredClone(MODE_PRESETS.browser), capabilities: { db: { state: "absent" } } });
  assert.equal(absent.db.state, "absent");
  assert.equal(absent.db.activeAdapter, "absent");
  assert.deepEqual(absent.db.packages, []);
});

test("setCapability syncs legacy fields and validates adapter + dependency rules", () => {
  let config = applyArchetypeDefaults(MODE_PRESETS.local, "apps");
  config = setCapability(config, "auth", { state: "enabled", adapter: "better-auth" });
  assert.equal(config.auth.adapter, "better-auth");
  config = setCapability(config, "mail", { state: "enabled", adapter: "resend" });
  assert.equal(config.mail, "resend");
  config = setCapability(config, "billing", { state: "staged", adapter: "stripe", fallback: "hidden", scope: "shared" });
  assert.equal(config.features?.billing, "stripe");
  assert.equal(config.capabilities?.billing?.scope, "shared");
  config = setCapability(config, "billing", { state: "absent" });
  assert.equal(config.features?.billing, false);
  assert.equal(config.capabilities?.billing?.state, "absent");
  assert.throws(() => setCapability(config, "db", { state: "enabled", adapter: "nope" }), /Unknown adapter/);
  assert.throws(() => setCapability(config, "nope" as never, { state: "enabled" }), /Unknown capability/);

  // Removing the database while dependent capabilities are active is an error.
  const noDb = setCapability(config, "db", null);
  assert.equal(noDb.database, "none");
  assert.ok(errorsOf(noDb).some((issue) => /requires the "db" capability/.test(issue.message)));

  // Content files and static sites do not require a database.
  const website = applyArchetypeDefaults(MODE_PRESETS.static, "website");
  assert.deepEqual(errorsOf(website), []);
  assert.equal(resolveCapabilities(website).db.state, "absent");
});

test("applyArchetypeDefaults builds valid zero-account configs for every archetype and adapts to cloud", () => {
  for (const archetype of ARCHETYPES) {
    const base = MODE_PRESETS[archetype.defaultMode];
    const config = applyArchetypeDefaults(base, archetype.id, { name: `demo-${archetype.id}` });
    assert.equal(config.archetype, archetype.id);
    assert.equal(config.flavor, archetype.defaultFlavor);
    assert.equal(config.authoring, archetype.defaultAuthoring);
    assert.equal(config.name, `demo-${archetype.id}`);
    assert.deepEqual(errorsOf(config), [], `${archetype.id} default config errors: ${JSON.stringify(errorsOf(config))}`);
  }
  const website = applyArchetypeDefaults(MODE_PRESETS.static, "website", { flavor: "portfolio" });
  assert.equal(website.ui?.template, "morph");
  assert.equal(website.ui?.theme, "morph");
  const studio = applyArchetypeDefaults(MODE_PRESETS.local, "studio");
  assert.equal(studio.studio, "wedding-planner");
  const resolvedStudio = resolveCapabilities(studio);
  assert.equal(resolvedStudio.auth.scope, "shared");
  assert.equal(resolvedStudio.organizations.scope, "shared");
  assert.equal(resolvedStudio.telemetry.scope, "shared");
  assert.equal(resolvedStudio.telemetry.state, "staged");
  assert.equal(resolvedStudio.db.scope, "per-profile");
  const studioApps = resolveProjectApps(studio).map((app) => app.id);
  assert.ok(studioApps.includes("seating-chart"));
  assert.ok(studioApps.includes("mission-control"));
  assert.equal(studioApps.filter((id) => id === "mission-control").length, 1);

  const cloud = applyArchetypeDefaults(MODE_PRESETS.cloud, "apps");
  const cloudCaps = resolveCapabilities(cloud);
  assert.equal(cloudCaps.db.adapter, "neon-http");
  assert.equal(cloudCaps.auth.adapter, "better-auth");
  assert.equal(cloudCaps.storage.adapter, "s3");
  assert.equal(cloudCaps.mail.adapter, "resend");
  assert.equal(cloudCaps.runtime.adapter, "cloudflare");
  assert.deepEqual(errorsOf(cloud), []);

  assert.throws(() => applyArchetypeDefaults(MODE_PRESETS.local, "nope"), /Unknown archetype/);
  assert.throws(() => applyArchetypeDefaults(MODE_PRESETS.local, "apps", { flavor: "nope" }), /Unknown flavor/);
  assert.throws(() => applyArchetypeDefaults(MODE_PRESETS.local, "studio", { studio: "nope" }), /Unknown domain studio/);
  assert.throws(() => applyArchetypeDefaults(MODE_PRESETS.local, "apps", { apps: ["nope"] }), /Unknown app/);
  assert.throws(() => applyArchetypeDefaults(MODE_PRESETS.static, "website", { template: "nope" }), /Unknown template/);
});

test("mergeConfigs performs per-port capability inheritance for profiles", () => {
  const base = applyArchetypeDefaults(MODE_PRESETS.local, "studio");
  const profile = mergeConfigs(base, {
    extends: "../navinhill.config.ts",
    name: "north",
    ui: { theme: "brand-notion" },
    apps: ["mail"],
    capabilities: {
      billing: { state: "enabled", adapter: "stripe" },
      mail: { state: "enabled", adapter: "resend" },
    },
  });
  assert.equal(profile.extends, undefined);
  assert.equal(profile.name, "north");
  assert.equal(profile.ui?.theme, "brand-notion");
  assert.deepEqual(profile.apps, ["mail"]);
  assert.equal(profile.capabilities?.billing?.state, "enabled");
  assert.equal(profile.capabilities?.billing?.adapter, "stripe");
  assert.equal(profile.capabilities?.auth?.scope, "shared");
  assert.equal(base.name, undefined, "base config is not mutated");
  const resolved = resolveCapabilities(profile);
  assert.equal(resolved.mail.state, "enabled");
  assert.equal(resolved.mail.adapter, "resend");
  assert.ok(resolved.telemetry.state === "staged", "untouched capabilities inherit from base");
});

test("planPackages, env example and config renderers are deterministic", () => {
  const website = applyArchetypeDefaults(MODE_PRESETS.static, "website");
  const plan = planPackages(website);
  assert.deepEqual(plan[0], { port: "foundation", packages: ["@navin_hill/contracts", "@navin_hill/db", "@navin_hill/core"] });
  assert.ok(plan.some((entry) => entry.port === "content" && entry.packages.includes("@navin_hill/content-files")));
  assert.ok(!plan.some((entry) => entry.port === "http"), "static website needs no http adapter");

  const cloud = applyArchetypeDefaults(MODE_PRESETS.cloud, "studio");
  const cloudPlan = planPackages(cloud);
  assert.ok(cloudPlan.some((entry) => entry.port === "http" && entry.packages.includes("@navin_hill/http-hono")));
  assert.ok(cloudPlan.some((entry) => entry.port === "telemetry" && entry.packages.includes("@sentry/react")));
  assert.ok(cloudPlan.some((entry) => entry.port === "db" && entry.packages.includes("@navin_hill/db-neon")));

  const env = renderEnvExample(cloud);
  assert.match(env, /# Telemetry & Observability - staged/);
  assert.match(env, /\nDATABASE_URL=/);
  assert.match(env, /# RESEND_API_KEY=/);
  assert.match(env, /APP_URL=https:\/\/your-app\.example/);

  const source = renderNavinConfigSource(website);
  assert.match(source, /defineConfig\(\{/);
  assert.match(source, /"archetype": "website"/);
  const profileSource = renderNavinConfigSource({ ui: { theme: "morph" } } as NavinConfig, { extends: "../navinhill.config.ts" });
  assert.match(profileSource, /extends: "\.\.\/navinhill\.config\.ts"/);
  assert.match(profileSource, /"theme": "morph"/);
  assert.ok(getCapabilityPort("db"));
});

test("SITE_TEMPLATES enforces orthogonal archetype compatibility", () => {
  assert.equal(SITE_TEMPLATES.length, 17);
  assert.equal(getSiteTemplate("morph")?.component, "MorphTemplate");
  assert.equal(templatesForArchetype("website").length, 17);
  assert.ok(templatesForArchetype("store").some((entry) => entry.slug === "kalmo"));
  assert.ok(templatesForArchetype("studio").some((entry) => entry.slug === "wedding"));
  assert.equal(getSiteTemplate("kalmo")?.defaultArchetype, "store");
  assert.equal(getSiteTemplate("wedding")?.domainStudio, "wedding-planner");
  assert.equal(templatesForArchetype("tool").length, 0);
  assert.throws(
    () => applyArchetypeDefaults(MODE_PRESETS.local, "tool", { template: "padel-club" }),
    /not compatible with archetype "tool"/,
  );
  const invalidConfig: NavinConfig = {
    ...applyArchetypeDefaults(MODE_PRESETS.local, "tool"),
    ui: { theme: "navin-teal", template: "padel-club" },
  };
  assert.ok(errorsOf(invalidConfig).some((issue) => issue.path === "ui.template" && /not compatible/.test(issue.message)));
});