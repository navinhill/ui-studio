import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ALL_PERMISSIONS,
  flattenStatements,
  hasPermission,
  ROLE_PERMISSIONS,
  splitPermissionKey,
  statements,
  toStatementMap,
} from "./permissions.ts";

test("permission registry flattens every statement", () => {
  const expected = Object.values(statements).reduce((sum, actions) => sum + actions.length, 0);
  assert.equal(ALL_PERMISSIONS.length, expected);
  assert.ok(ALL_PERMISSIONS.includes("project:create"));
  assert.ok(ALL_PERMISSIONS.includes("organization:delete"));
});

test("built-in roles cover owner, admin, member", () => {
  assert.deepEqual(ROLE_PERMISSIONS.owner, ["*"]);
  assert.ok(!ROLE_PERMISSIONS.admin.includes("organization:delete"));
  assert.ok(ROLE_PERMISSIONS.admin.includes("member:update"));
  assert.ok(ROLE_PERMISSIONS.member.includes("project:read"));
  assert.ok(!ROLE_PERMISSIONS.member.includes("project:create"));
});

test("hasPermission understands exact, wildcard and resource wildcards", () => {
  assert.equal(hasPermission(["*"], "billing:manage"), true);
  assert.equal(hasPermission(["project:read"], "project:read"), true);
  assert.equal(hasPermission(["project:*"], "project:delete"), true);
  assert.equal(hasPermission(["project:read"], "project:create"), false);
  assert.equal(hasPermission([], "project:read"), false);
});

test("statement maps round-trip", () => {
  const map = toStatementMap(["project:read", "project:create", "member:read"]);
  assert.deepEqual(map, { project: ["read", "create"], member: ["read"] });
  assert.deepEqual(flattenStatements(map).sort(), ["member:read", "project:create", "project:read"]);
  assert.deepEqual(splitPermissionKey("audit:read"), ["audit", "read"]);
  assert.equal(splitPermissionKey("broken"), null);
});
