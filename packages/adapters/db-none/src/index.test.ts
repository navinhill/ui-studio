import assert from "node:assert/strict";
import { test } from "node:test";

import { createNoneDb, createNoneHandle, isNoneDb, NONE_DB_KIND } from "./index.ts";

test("db-none: marker identifies the static placeholder database", () => {
  const db = createNoneDb();
  assert.equal(NONE_DB_KIND, "none");
  assert.equal(isNoneDb(db), true);
  assert.equal(isNoneDb(createNoneHandle().db), true);
  assert.equal(isNoneDb({}), false);
  assert.equal(isNoneDb(null), false);
  assert.equal(isNoneDb(undefined), false);
  assert.equal(isNoneDb("none"), false);
  assert.equal(isNoneDb(() => undefined), false);
});

test("db-none: property access, calls and queries throw a clear static-mode error", () => {
  const db = createNoneDb();
  assert.throws(() => (db as unknown as { select: unknown }).select, /Database is not available in static mode/);
  assert.throws(() => {
    void (db as unknown as { query: { users: unknown } }).query.users;
  }, /Database is not available in static mode/);
  assert.throws(() => (db as unknown as () => unknown)(), /Database is not available in static mode/);
  assert.throws(() => (db as unknown as { transaction: (fn: () => void) => void }).transaction(() => undefined), /Database is not available in static mode/);
});

test("db-none: handle exposes kind none, failing migrate and no-op close", async () => {
  const handle = createNoneHandle();
  assert.equal(handle.kind, "none");
  assert.equal(isNoneDb(handle.db), true);
  await assert.rejects(() => handle.migrate(), /Database is not available in static mode/);
  await handle.close();
  await handle.close();
});
