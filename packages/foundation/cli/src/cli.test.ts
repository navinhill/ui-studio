import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { loadConfig, MODE_PRESETS, renderConfigFile } from "./config.ts";
import { doctorCommand } from "./doctor.ts";
import { initCommand } from "./init.ts";
import { migrateCommand } from "./migrate.ts";
import { runCli } from "./index.ts";

function tempDir(): string {
  return mkdtempSync(path.join(os.tmpdir(), "navin-cli-"));
}

test("init writes navinhill.config.ts and loadConfig reads it back", async () => {
  const dir = tempDir();
  try {
    const result = initCommand({ cwd: dir, mode: "browser" });
    assert.equal(result.written, true);
    assert.ok(existsSync(result.path));
    assert.ok(result.packages.includes("@navin_hill/db-pglite"));
    assert.ok(result.packages.includes("@navin_hill/auth-none"));
    const text = readFileSync(result.path, "utf8");
    assert.ok(text.includes("defineConfig"));
    const loaded = await loadConfig(dir);
    assert.equal(loaded.config.mode, "browser");
    assert.equal(loaded.config.database, "pglite");
    assert.equal(loaded.config.auth.adapter, "none");
    // refusing to overwrite without --force
    assert.throws(() => initCommand({ cwd: dir, mode: "browser" }), /already exists/);
    initCommand({ cwd: dir, mode: "browser", force: true });
    // invalid combinations are rejected
    assert.throws(() => initCommand({ cwd: dir, mode: "cloud", runtime: "cloudflare", database: "pg", force: true }), /Invalid configuration/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("doctor validates adapter combinations and env requirements", async () => {
  const dir = tempDir();
  try {
    initCommand({ cwd: dir, mode: "cloud" });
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
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("migrate runs idempotent SQL on PGlite file and skips static mode", async () => {
  const dir = tempDir();
  try {
    initCommand({ cwd: dir, mode: "local" });
    const dataDir = path.join(dir, "data");
    const first = await migrateCommand({ cwd: dir, dataDir, env: {} });
    assert.equal(first.database, "pglite");
    assert.ok(first.migrations >= 2);
    assert.ok(first.statements > 40);
    const second = await migrateCommand({ cwd: dir, dataDir, env: {} });
    assert.equal(second.statements, first.statements);
    // Verify a real table exists by reading it through PGlite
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
    assert.equal(lines.pop(), "0.1.0");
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
