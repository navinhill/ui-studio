import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { runDbContractTests } from "@navin_hill/testing";

import { createPgliteDb } from "./index.ts";

runDbContractTests({
  name: "pglite",
  async createDb() {
    const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
    return { db: handle.db, close: () => handle.close() };
  },
});

test("createPgliteDb creates missing parent directories for a filesystem dataDir", async () => {
  const base = mkdtempSync(path.join(tmpdir(), "navin-pglite-"));
  const dataDir = path.join(base, "nested", "deeper", "navin");
  try {
    const handle = await createPgliteDb({ dataDir, migrate: true });
    await handle.close();
    assert.equal(existsSync(path.join(dataDir, "PG_VERSION")), true);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
