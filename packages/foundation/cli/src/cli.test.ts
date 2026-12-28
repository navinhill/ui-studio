import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { loadConfig, MODE_PRESETS, renderConfigFile } from "./config.ts";
import { doctorCommand } from "./doctor.ts";
import { initCommand } from "./init.ts";
import { migrateCommand } from "./migrate.ts";
import { CLI_VERSION, runCli, TEMPLATE_COMPONENTS } from "./index.ts";
import {
  addCapabilityCommand,
  enableCapabilityCommand,
  parseCapabilitySpec,
  profileAddCommand,
  profileListCommand,
  removeCapabilityCommand,
  stageCapabilityCommand,
} from "./capabilities.ts";

function tempDir(): string {
  return mkdtempSync(path.join(os.tmpdir(), "navin-cli-"));
}

test("tool scaffolds keep Node runtime locally and instructions avoid shadowed pnpm commands", async () => {
  const dir = tempDir();
  try {
    const result = await initCommand({ cwd: dir, archetype: "tool", flavor: "api", mode: "cloud", runtime: "cloudflare" });
    const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")) as { scripts: Record<string, string>; dependencies: Record<string, string> };
    assert.ok(pkg.dependencies["@navin_hill/runtime-node"], "local server needs the Node runtime package");
    assert.ok(pkg.dependencies["@navin_hill/auth-none"], "hidden staged auth still needs the authless fallback on the server");
    assert.ok(pkg.dependencies["@navin_hill/mail-console"], "the server falls back to the console mailer locally");
    assert.ok(pkg.dependencies["@navin_hill/runtime-cloudflare"]);
    assert.ok(result.nextSteps.includes("pnpm run doctor"));
    assert.ok(!result.nextSteps.includes("pnpm doctor"));
    assert.ok(result.nextSteps.includes("pnpm cli status"));
    const readme = readFileSync(path.join(dir, "README.md"), "utf8");
    assert.ok(readme.includes("pnpm run doctor"));
    assert.ok(readme.includes("pnpm cli status"));
    assert.ok(!readme.includes("pnpm doctor"));
    const help = execFileSync(process.execPath, [path.join(dir, "src/cli.ts"), "--", "help"], { encoding: "utf8" });
    assert.ok(help.includes("pnpm cli status"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("init writes navinhill.config.ts + runnable scaffold and loadConfig reads it back", async () => {
  const dir = tempDir();
  try {
    const result = await initCommand({ cwd: dir, mode: "browser" });
    assert.equal(result.written, true);
    assert.equal(result.archetype, "apps");
    assert.ok(existsSync(result.path));
    assert.ok(result.packages.includes("@navin_hill/db-pglite"));
    assert.ok(result.packages.includes("@navin_hill/auth-none"));
    assert.ok(result.files.includes("navinhill.config.ts"));
    assert.ok(result.files.includes("package.json"));
    assert.ok(result.files.includes("src/App.tsx"));
    assert.ok(result.files.includes("src/generated.ts"));
    assert.ok(result.files.includes(".env.example"));
    assert.ok(!result.files.includes("server/app.ts"), "browser mode has no API server");
    const text = readFileSync(result.path, "utf8");
    assert.ok(text.includes("defineConfig"));
    const loaded = await loadConfig(dir);
    assert.equal(loaded.config.mode, "browser");
    assert.equal(loaded.config.database, "pglite");
    assert.equal(loaded.config.auth.adapter, "none");
    assert.equal(loaded.config.archetype, "apps");
    assert.deepEqual(loaded.config.apps, ["kanban-tasks", "mission-control"]);
    assert.equal(loaded.config.capabilities?.telemetry?.state, "absent");
    const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")) as { scripts: Record<string, string>; dependencies: Record<string, string> };
    assert.ok((pkg.scripts["dev"] ?? "").includes("vite"));
    assert.ok((pkg.scripts["doctor"] ?? "").includes("navin doctor"));
    assert.ok(pkg.dependencies["@navin_hill/ui-studio-theme"]);
    const generated = readFileSync(path.join(dir, "src/generated.ts"), "utf8");
    assert.ok(generated.includes("Mission Control"));
    assert.ok(generated.includes("export const PROJECT: GeneratedProject"));
    assert.ok(existsSync(path.join(dir, ".env.example")));

    // refusing to overwrite without --force
    await assert.rejects(() => initCommand({ cwd: dir, mode: "browser" }), /already exists/);
    await initCommand({ cwd: dir, mode: "browser", force: true });
    // invalid combinations are rejected
    await assert.rejects(
      () => initCommand({ cwd: dir, mode: "cloud", runtime: "cloudflare", database: "pg", force: true }),
      /Invalid configuration/,
    );
    // config-only mode writes just config + env template
    const cfgDir = tempDir();
    try {
      const cfgOnly = await initCommand({ cwd: cfgDir, mode: "browser", configOnly: true });
      assert.deepEqual(cfgOnly.files, ["navinhill.config.ts", ".env.example"]);
      assert.ok(!existsSync(path.join(cfgDir, "package.json")));
    } finally {
      rmSync(cfgDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("doctor validates adapter combinations, env requirements and staged fallbacks", async () => {
  const dir = tempDir();
  try {
    await initCommand({ cwd: dir, mode: "cloud" });
    const missing = await doctorCommand({ cwd: dir, env: {} });
    assert.equal(missing.ok, false);
    assert.ok(missing.checks.some((check) => !check.ok && check.name.includes("Neon")));
    const fullEnv = {
      DATABASE_URL: "postgres://user:pass@example.test/db",
      BETTER_AUTH_SECRET: "x".repeat(40),
      APP_URL: "https://app.example.test",
      RESEND_API_KEY: "re_test",
      STRIPE_SECRET_KEY: "sk_test",
      STRIPE_WEBHOOK_SECRET: "whsec_test",
      S3_ENDPOINT: "https://r2.example.test",
      S3_BUCKET: "bucket",
      S3_ACCESS_KEY_ID: "key",
      S3_SECRET_ACCESS_KEY: "secret",
    };
    const ready = await doctorCommand({ cwd: dir, env: fullEnv });
    assert.equal(ready.ok, true, JSON.stringify(ready.checks.filter((check) => !check.ok && check.severity === "error")));
    const browser = await doctorCommand({ cwd: dir, config: MODE_PRESETS.browser, env: {} });
    assert.equal(browser.ok, true);
    // static + agents is an error
    const invalid = await doctorCommand({
      cwd: dir,
      config: { ...MODE_PRESETS.static, features: { ...MODE_PRESETS.static.features, agents: true } },
      env: {},
    });
    assert.equal(invalid.ok, false);

    // Staged capabilities never require env keys — they resolve through their fallback.
    const stagedDir = tempDir();
    try {
      await initCommand({
        cwd: stagedDir,
        mode: "cloud",
        capabilities: ["auth=staged:better-auth:mock", "db=staged:neon-http:mock", "mail=staged:resend:mock", "storage=staged:s3:mock"],
      });
      const staged = await doctorCommand({ cwd: stagedDir, env: {} });
      assert.equal(staged.ok, true, JSON.stringify(staged.checks.filter((check) => !check.ok)));
      assert.ok(staged.checks.some((check) => check.name.includes("(staged)") && /fallback|serving|hidden/.test(check.detail)));
      const resolved = staged.capabilities;
      assert.equal(resolved.auth.activeAdapter, "none");
      assert.equal(resolved.db.activeAdapter, "pglite");
      assert.equal(resolved.mail.activeAdapter, "console");
      assert.equal(resolved.storage.activeAdapter, "memory");
    } finally {
      rmSync(stagedDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("migrate runs idempotent SQL on PGlite file and skips static mode", async () => {
  const dir = tempDir();
  try {
    await initCommand({ cwd: dir, mode: "local" });
    const dataDir = path.join(dir, "data");
    const first = await migrateCommand({ cwd: dir, dataDir, env: {} });
    assert.equal(first.database, "pglite");
    assert.ok(first.migrations >= 2);
    assert.ok(first.statements > 40);
    const second = await migrateCommand({ cwd: dir, dataDir, env: {} });
    assert.equal(second.statements, first.statements);
    const { createPgliteDb } = await import("@navin_hill/db-pglite");
    const handle = await createPgliteDb({ dataDir, migrate: false });
    try {
      const result = await handle.client.query("select count(*)::int as count from users");
      assert.equal(Number((result.rows[0] as { count: number }).count), 0);
      const tables = await handle.client.query("select count(*)::int as count from information_schema.tables where table_schema = 'public'");
      assert.ok(Number((tables.rows[0] as { count: number }).count) >= 25);
    } finally {
      await handle.close();
    }
    const staticResult = await migrateCommand({ cwd: dir, config: MODE_PRESETS.static, env: {} });
    assert.equal(staticResult.statements, 0);
    assert.equal(staticResult.database, "none");
    // config round-trips renderConfigFile
    assert.ok(renderConfigFile(MODE_PRESETS.static).includes('"mode": "static"'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("runCli handles version, help, init --json, doctor and unknown commands", async () => {
  const dir = tempDir();
  try {
    const lines: string[] = [];
    const errors: string[] = [];
    assert.equal(await runCli(["--version"], { stdout: (line) => lines.push(line) }), 0);
    assert.equal(lines.pop(), CLI_VERSION);
    assert.equal(await runCli(["help"], { stdout: (line) => lines.push(line) }), 0);
    assert.ok(lines.join("\n").includes("navin init"));
    lines.length = 0;
    assert.equal(await runCli(["init", "--mode", "browser", "--json"], { cwd: dir, stdout: (line) => lines.push(line) }), 0);
    const initPayload = JSON.parse(lines.join("\n")) as { config: { mode: string }; written: boolean };
    assert.equal(initPayload.config.mode, "browser");
    assert.equal(initPayload.written, true);
    lines.length = 0;
    assert.equal(await runCli(["doctor", "--json"], { cwd: dir, env: {}, stdout: (line) => lines.push(line) }), 0);
    assert.equal((JSON.parse(lines.join("\n")) as { ok: boolean }).ok, true);
    lines.length = 0;
    const code = await runCli(["bogus"], { cwd: dir, stdout: (line) => lines.push(line), stderr: (line) => errors.push(line) });
    assert.equal(code, 2);
    assert.ok(errors.join("\n").includes("Unknown command"));
    const missing = await runCli(["doctor"], { cwd: path.join(dir, "missing"), stderr: (line) => errors.push(line) });
    assert.equal(missing, 1);
    assert.ok(errors.join("\n").includes("Config file not found"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("navin init --interactive runs the 3-tier wizard and scaffolds the chosen project", async () => {
  const dir = tempDir();
  const answers = [
    "2", // archetype website
    "3", // flavor portfolio (template morph)
    "", // mode default static
    "", // template default morph
    "", // apps default none
    "", // capabilities keep defaults
    "y", // confirm
  ];
  try {
    const lines: string[] = [];
    const code = await runCli(["init", "portfolio-site", "--interactive"], {
      cwd: dir,
      ask: async () => answers.shift() ?? "",
      stdout: (line) => lines.push(line),
    });
    assert.equal(code, 0, lines.join("\n"));
    assert.ok(lines.join("\n").includes("Tier 3"));
    const projectDir = path.join(dir, "portfolio-site");
    const loaded = await loadConfig(projectDir);
    assert.equal(loaded.config.archetype, "website");
    assert.equal(loaded.config.flavor, "portfolio");
    assert.equal(loaded.config.ui?.template, "morph");
    assert.equal(loaded.config.ui?.theme, "morph");
    assert.ok(existsSync(path.join(projectDir, "src/App.tsx")));
    assert.ok(readFileSync(path.join(projectDir, "src/App.tsx"), "utf8").includes("MorphTemplate"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("studio init scaffolds a domain studio, shared scopes and Pattern A profiles", async () => {
  const dir = tempDir();
  try {
    const result = await initCommand({
      cwd: dir,
      directory: "wedding-studio",
      name: "Wedding Studio",
      archetype: "studio",
      studio: "wedding-planner",
    });
    const projectDir = path.join(dir, "wedding-studio");
    assert.equal(result.archetype, "studio");
    assert.ok(result.files.includes("server/app.ts"));
    assert.ok(result.files.includes("src/generated.ts"));
    const loaded = await loadConfig(projectDir);
    const config = loaded.config;
    assert.equal(config.studio, "wedding-planner");
    assert.equal(config.authoring, "dev-only");
    assert.equal(config.capabilities?.auth?.scope, "shared");
    assert.equal(config.capabilities?.organizations?.scope, "shared");
    assert.equal(config.capabilities?.telemetry?.state, "staged");
    assert.equal(config.capabilities?.telemetry?.fallback, "hidden");
    assert.equal(config.capabilities?.db?.scope, undefined, "db stays per-profile");
    const generated = readFileSync(path.join(projectDir, "src/generated.ts"), "utf8");
    assert.ok(generated.includes("RSVP Tracker"));
    assert.ok(generated.includes("Wedding Planner Studio"));
    assert.ok(generated.includes("Mission Control"));

    const profile = await profileAddCommand({
      cwd: projectDir,
      name: "north",
      theme: "brand-notion",
      apps: ["mail", "mission-control"],
      capabilitySpecs: [parseCapabilitySpec("mail=enabled:resend")],
    });
    assert.equal(profile.written, true);
    const profileSource = readFileSync(profile.path, "utf8");
    assert.ok(profileSource.includes('extends: "../navinhill.config.ts"'));
    assert.ok(profileSource.includes('"theme": "brand-notion"'));
    const resolvedProfile = await loadConfig(projectDir, "profiles/north.ts");
    assert.equal(resolvedProfile.config.name, "north");
    assert.equal(resolvedProfile.config.ui?.theme, "brand-notion");
    assert.equal(resolvedProfile.config.mode, "local");
    assert.equal(resolvedProfile.config.studio, "wedding-planner");
    assert.equal(resolvedProfile.config.capabilities?.auth?.scope, "shared");
    assert.equal(resolvedProfile.config.capabilities?.mail?.state, "enabled");
    assert.equal(resolvedProfile.config.capabilities?.mail?.adapter, "resend");
    assert.equal(resolvedProfile.config.apps?.length, 2);
    const profiles = await profileListCommand(projectDir);
    assert.deepEqual(profiles.map((entry) => entry.name), ["north"]);
    assert.equal(profiles[0]?.theme, "brand-notion");
    // scaffold snapshot refresh picked up the new profile
    assert.ok(readFileSync(path.join(projectDir, "src/generated.ts"), "utf8").includes('"name": "north"'));
    // profile-aware doctor reports the missing Resend key for the enabled mail capability
    const doctor = await doctorCommand({ cwd: projectDir, configFile: "profiles/north.ts", env: {} });
    assert.equal(doctor.ok, false);
    assert.ok(doctor.checks.some((check) => !check.ok && check.name.includes("Resend")));
    const baseDoctor = await doctorCommand({ cwd: projectDir, env: {} });
    assert.equal(baseDoctor.ok, true, JSON.stringify(baseDoctor.checks.filter((check) => !check.ok)));

    // CLI profile list --json through runCli
    const lines: string[] = [];
    assert.equal(await runCli(["profile", "list", "--json"], { cwd: projectDir, stdout: (line) => lines.push(line) }), 0);
    const listed = JSON.parse(lines.join("\n")) as { name: string }[];
    assert.equal(listed[0]?.name, "north");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("capability lifecycle commands add, enable, stage, remove and keep config + snapshot in sync", async () => {
  const dir = tempDir();
  try {
    await initCommand({ cwd: dir, mode: "local" });
    const added = await addCapabilityCommand({ cwd: dir, target: "agents" });
    assert.equal(added.capability.state, "staged");
    assert.equal(added.capability.fallback, "mock");
    assert.equal(added.written, true);
    assert.ok(added.packages.includes("@navin_hill/mcp"));
    let loaded = await loadConfig(dir);
    assert.equal(loaded.config.features?.agents, true);
    assert.match(readFileSync(path.join(dir, "src/generated.ts"), "utf8"), /"id": "agents",\s*"label": "Agents/);

    const enabled = await enableCapabilityCommand({ cwd: dir, target: "@navin_hill/mail-resend" });
    assert.equal(enabled.capability.id, "mail");
    assert.equal(enabled.capability.state, "enabled");
    assert.equal(enabled.capability.adapter, "resend");
    loaded = await loadConfig(dir);
    assert.equal(loaded.config.mail, "resend");

    const staged = await stageCapabilityCommand({ cwd: dir, target: "mail", fallback: "hidden" });
    assert.equal(staged.capability.state, "staged");
    assert.equal(staged.capability.fallback, "hidden");
    assert.equal(staged.capability.activeAdapter, "hidden");

    const telemetry = await addCapabilityCommand({ cwd: dir, target: "telemetry", state: "staged", fallback: "hidden", scope: "shared" });
    assert.equal(telemetry.capability.scope, "shared");
    assert.equal(telemetry.capability.fallback, "hidden");
    assert.ok(telemetry.packages.includes("@sentry/react"));
    assert.equal(telemetry.issues.filter((issue) => issue.severity === "error").length, 0);

    // Removing db while dependents are active fails without --force, succeeds with it.
    await assert.rejects(() => removeCapabilityCommand({ cwd: dir, target: "db" }), /Cannot remove "db"|requires the "db" capability/);
    const removed = await removeCapabilityCommand({ cwd: dir, target: "db", force: true });
    assert.equal(removed.removed, true);
    assert.equal(removed.capability.state, "absent");
    assert.equal(removed.capability.adapter, "pglite", "adapter is remembered for re-enable");
    loaded = await loadConfig(dir);
    assert.equal(loaded.config.database, "none");
    assert.ok(removed.issues.some((issue) => issue.severity === "error" && /requires the "db" capability/.test(issue.message)));
    // Re-enabling uses the remembered adapter.
    const reEnabled = await enableCapabilityCommand({ cwd: dir, target: "db" });
    assert.equal(reEnabled.capability.adapter, "pglite");
    assert.equal(reEnabled.capability.state, "enabled");
    assert.equal(reEnabled.issues.filter((issue) => issue.severity === "error").length, 0);

    // CLI add/enable/stage/remove through runCli
    const lines: string[] = [];
    assert.equal(
      await runCli(["add", "billing", "--state", "enabled", "--adapter", "stripe", "--scope", "shared", "--json"], { cwd: dir, stdout: (line) => lines.push(line) }),
      0,
      lines.join("\n"),
    );
    const payload = JSON.parse(lines.join("\n")) as { capability: { id: string; state: string; adapter: string; scope: string } };
    assert.equal(payload.capability.id, "billing");
    assert.equal(payload.capability.state, "enabled");
    assert.equal(payload.capability.adapter, "stripe");
    assert.equal(payload.capability.scope, "shared");
    lines.length = 0;
    assert.equal(await runCli(["stage", "billing", "--fallback", "hidden"], { cwd: dir, stdout: (line) => lines.push(line) }), 0);
    assert.ok(lines.join("\n").includes("billing: staged"));
    lines.length = 0;
    assert.equal(await runCli(["enable", "billing"], { cwd: dir, stdout: (line) => lines.push(line) }), 0);
    assert.ok(lines.join("\n").includes("billing: enabled"));
    // Removing an enabled capability requires --force.
    await assert.rejects(() => removeCapabilityCommand({ cwd: dir, target: "billing" }), /Cannot remove "billing": it is enabled/);
    const forcedBilling = await removeCapabilityCommand({ cwd: dir, target: "billing", force: true });
    assert.equal(forcedBilling.capability.state, "absent");
    // ambiguous alias is rejected with guidance
    const errors: string[] = [];
    assert.equal(await runCli(["add", "stripe"], { cwd: dir, stderr: (line) => errors.push(line) }), 1);
    assert.ok(errors.join("\n").includes("matches multiple capabilities"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("orthogonal template flow: init --template infers archetype and add template:<slug> attaches template", async () => {
  const dir = tempDir();
  try {
    const inferred = await initCommand({ cwd: dir, template: "morph" });
    assert.equal(inferred.archetype, "website");
    assert.equal(inferred.config.ui?.template, "morph");
    assert.equal(inferred.config.ui?.theme, "morph");
    assert.equal(TEMPLATE_COMPONENTS.morph?.component, "MorphTemplate");

    const lines: string[] = [];
    const code = await runCli(["add", "template:hive", "--json"], { cwd: dir, stdout: (line) => lines.push(line) });
    assert.equal(code, 0, lines.join("\n"));
    const attached = JSON.parse(lines.join("\n")) as { template: { slug: string }; config: { ui?: { template?: string; theme?: string } } };
    assert.equal(attached.template.slug, "hive");
    assert.equal(attached.config.ui?.template, "hive");
    assert.equal(attached.config.ui?.theme, "hive");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});