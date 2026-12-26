import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createOpenFgaSharingAdapter,
  levelToRelation,
  type OpenFgaFetch,
  relationToLevel,
} from "./index.ts";

interface RecordedCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

function mockFetch(responder: (call: RecordedCall) => Response | Promise<Response>) {
  const calls: RecordedCall[] = [];
  const fn: OpenFgaFetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    const call: RecordedCall = {
      url,
      method: init?.method ?? "GET",
      headers,
      body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
    };
    calls.push(call);
    return responder(call);
  };
  return { fn, calls };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const BASE = {
  apiUrl: "https://fga.test",
  storeId: "store_01",
  apiToken: "fga_token_123",
  authorizationModelId: "model_01",
};

const TUPLE = {
  organizationId: "org_1",
  resourceType: "project",
  resourceId: "proj_9",
  subjectType: "user" as const,
  subjectId: "user_7",
};

test("level <-> relation mapping covers viewer/editor/admin and owner -> admin", () => {
  assert.equal(levelToRelation("viewer"), "viewer");
  assert.equal(levelToRelation("editor"), "editor");
  assert.equal(levelToRelation("admin"), "admin");
  assert.equal(relationToLevel("viewer"), "viewer");
  assert.equal(relationToLevel("editor"), "editor");
  assert.equal(relationToLevel("admin"), "admin");
  assert.equal(relationToLevel("owner"), "admin");
  assert.equal(relationToLevel("can_view"), null);
});

test("write posts a single tuple to /stores/{storeId}/write with bearer auth", async () => {
  const fetchMock = mockFetch(() => jsonResponse({}));
  const adapter = createOpenFgaSharingAdapter({ ...BASE, apiUrl: "https://fga.test/", fetch: fetchMock.fn });
  assert.equal(adapter.kind, "openfga");

  await adapter.write({ ...TUPLE, level: "editor" });

  assert.equal(fetchMock.calls.length, 1);
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://fga.test/stores/store_01/write");
  assert.equal(call.method, "POST");
  assert.equal(call.headers.authorization, "Bearer fga_token_123");
  assert.equal(call.headers["content-type"], "application/json");
  assert.deepEqual(call.body, {
    writes: {
      tuple_keys: [{ user: "user:user_7", relation: "editor", object: "project:proj_9" }],
    },
  });
});

test("write omits authorization_model_id and Authorization header when not configured", async () => {
  const fetchMock = mockFetch(() => jsonResponse({}));
  const adapter = createOpenFgaSharingAdapter({
    apiUrl: "https://fga.test",
    storeId: "store_02",
    fetch: fetchMock.fn,
  });

  await adapter.write({ ...TUPLE, subjectType: "team", subjectId: "team_3", level: "admin" });

  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://fga.test/stores/store_02/write");
  assert.equal(call.headers.authorization, undefined);
  assert.deepEqual(call.body, {
    writes: {
      tuple_keys: [{ user: "team:team_3", relation: "admin", object: "project:proj_9" }],
    },
  });
});

test("remove reads the subject's tuples and deletes only the relations that exist", async () => {
  const fetchMock = mockFetch((call) => {
    if (call.url.endsWith("/read")) {
      const body = call.body as { continuation_token?: string };
      if (!body.continuation_token) {
        return jsonResponse({
          tuples: [
            // Different subject -> ignored.
            { key: { user: "user:someone_else", relation: "viewer", object: "project:proj_9" } },
            // Unknown relation -> ignored.
            { key: { user: "user:user_7", relation: "can_share", object: "project:proj_9" } },
            { key: { user: "user:user_7", relation: "editor", object: "project:proj_9" } },
          ],
          continuation_token: "page_2",
        });
      }
      return jsonResponse({
        tuples: [{ key: { user: "user:user_7", relation: "admin", object: "project:proj_9" } }],
      });
    }
    return jsonResponse({});
  });
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });

  const { level: _level, ...withoutLevel } = { ...TUPLE, level: "viewer" as const };
  await adapter.remove(withoutLevel);

  assert.equal(fetchMock.calls.length, 4);
  assert.equal(fetchMock.calls[0]?.url, "https://fga.test/stores/store_01/read");
  assert.deepEqual(fetchMock.calls[0]?.body, { tuple_key: { object: "project:proj_9", user: "user:user_7" } });
  assert.deepEqual(fetchMock.calls[1]?.body, {
    tuple_key: { object: "project:proj_9", user: "user:user_7" },
    continuation_token: "page_2",
  });
  assert.equal(fetchMock.calls[2]?.url, "https://fga.test/stores/store_01/write");
  assert.deepEqual(fetchMock.calls[2]?.body, {
    deletes: { tuple_keys: [{ user: "user:user_7", relation: "editor", object: "project:proj_9" }] },
  });
  assert.deepEqual(fetchMock.calls[3]?.body, {
    deletes: { tuple_keys: [{ user: "user:user_7", relation: "admin", object: "project:proj_9" }] },
  });
});

test("remove is a no-op when the subject holds no writable tuple", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ tuples: [] }));
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });

  const { level: _level, ...withoutLevel } = { ...TUPLE, level: "viewer" as const };
  await adapter.remove(withoutLevel);

  assert.equal(fetchMock.calls.length, 1);
  assert.equal(fetchMock.calls[0]?.url, "https://fga.test/stores/store_01/read");
});

test("remove tolerates a tuple that disappeared concurrently and deletes the rest", async () => {
  const fetchMock = mockFetch((call) => {
    if (call.url.endsWith("/read")) {
      return jsonResponse({
        tuples: [
          { key: { user: "user:user_7", relation: "viewer", object: "project:proj_9" } },
          { key: { user: "user:user_7", relation: "admin", object: "project:proj_9" } },
        ],
      });
    }
    const body = call.body as { deletes?: { tuple_keys?: Array<{ relation?: string }> } };
    if (body.deletes?.tuple_keys?.[0]?.relation === "viewer") {
      return jsonResponse(
        {
          code: "write_failed_due_to_invalid_input",
          message: "cannot delete a tuple which does not exist: user: 'user:user_7', relation: 'viewer', object: 'project:proj_9'",
        },
        400,
      );
    }
    return jsonResponse({});
  });
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });

  const { level: _level, ...withoutLevel } = { ...TUPLE, level: "viewer" as const };
  await adapter.remove(withoutLevel);

  assert.equal(fetchMock.calls.length, 3);
  assert.equal(fetchMock.calls[1]?.url, "https://fga.test/stores/store_01/write");
  assert.deepEqual(fetchMock.calls[2]?.body, {
    deletes: { tuple_keys: [{ user: "user:user_7", relation: "admin", object: "project:proj_9" }] },
  });
});

test("remove still surfaces other OpenFGA errors", async () => {
  const fetchMock = mockFetch((call) => {
    if (call.url.endsWith("/read")) {
      return jsonResponse({ tuples: [{ key: { user: "user:user_7", relation: "viewer", object: "project:proj_9" } }] });
    }
    return jsonResponse({ code: "internal_error", message: "store unavailable" }, 500);
  });
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });

  const { level: _level, ...withoutLevel } = { ...TUPLE, level: "viewer" as const };
  await assert.rejects(() => adapter.remove(withoutLevel), /500.*store unavailable/);
});

test("check posts tuple_key with minimumLevel relation and returns allowed", async () => {
  let allowed = true;
  const fetchMock = mockFetch(() => jsonResponse({ allowed }));
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });

  const yes = await adapter.check(TUPLE, "editor");
  assert.equal(yes, true);
  const first = fetchMock.calls[0];
  assert.ok(first);
  assert.equal(first.url, "https://fga.test/stores/store_01/check");
  assert.deepEqual(first.body, {
    tuple_key: { user: "user:user_7", relation: "editor", object: "project:proj_9" },
    authorization_model_id: "model_01",
  });

  allowed = false;
  const no = await adapter.check(TUPLE, "admin");
  assert.equal(no, false);
  const second = fetchMock.calls[1];
  assert.ok(second);
  assert.deepEqual(second.body, {
    tuple_key: { user: "user:user_7", relation: "admin", object: "project:proj_9" },
    authorization_model_id: "model_01",
  });
});

test("typeMap translates platform types to OpenFGA types and back", async () => {
  const fetchMock = mockFetch(() => jsonResponse({}));
  const adapter = createOpenFgaSharingAdapter({
    ...BASE,
    typeMap: {
      project: { resourceType: "document" },
      user: { subjectType: "employee" },
      team: { subjectType: "group" },
    },
    fetch: fetchMock.fn,
  });

  await adapter.write({ ...TUPLE, level: "viewer" });
  assert.deepEqual(fetchMock.calls[0]?.body, {
    writes: {
      tuple_keys: [{ user: "employee:user_7", relation: "viewer", object: "document:proj_9" }],
    },
  });

  await adapter.check({ ...TUPLE, subjectType: "team", subjectId: "team_1" }, "viewer");
  assert.deepEqual(fetchMock.calls[1]?.body, {
    tuple_key: { user: "group:team_1", relation: "viewer", object: "document:proj_9" },
    authorization_model_id: "model_01",
  });
});

test("list reads tuples for the resource, maps relations/types and passes organizationId through", async () => {
  const fetchMock = mockFetch((call) => {
    const body = call.body as { continuation_token?: string };
    if (!body.continuation_token) {
      return jsonResponse({
        tuples: [
          { key: { user: "user:user_1", relation: "viewer", object: "project:proj_9" }, timestamp: "2026-01-01T00:00:00Z" },
          { key: { user: "team:team_2", relation: "owner", object: "project:proj_9" }, timestamp: "2026-01-01T00:00:00Z" },
          // Unknown relation -> skipped.
          { key: { user: "user:user_3", relation: "can_share", object: "project:proj_9" }, timestamp: "2026-01-01T00:00:00Z" },
          // Userset rewrite -> skipped.
          { key: { user: "org:org_1#member", relation: "viewer", object: "project:proj_9" }, timestamp: "2026-01-01T00:00:00Z" },
          // Different resource -> skipped.
          { key: { user: "user:user_4", relation: "viewer", object: "project:other" }, timestamp: "2026-01-01T00:00:00Z" },
        ],
        continuation_token: "page_2",
      });
    }
    return jsonResponse({
      tuples: [
        { key: { user: "org:org_1", relation: "editor", object: "project:proj_9" }, timestamp: "2026-01-01T00:00:00Z" },
      ],
    });
  });
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });

  const shares = await adapter.list("org_1", "project", "proj_9");
  assert.deepEqual(shares, [
    { organizationId: "org_1", resourceType: "project", resourceId: "proj_9", subjectType: "user", subjectId: "user_1", level: "viewer" },
    { organizationId: "org_1", resourceType: "project", resourceId: "proj_9", subjectType: "team", subjectId: "team_2", level: "admin" },
    { organizationId: "org_1", resourceType: "project", resourceId: "proj_9", subjectType: "org", subjectId: "org_1", level: "editor" },
  ]);
  assert.equal(fetchMock.calls.length, 2);
  const first = fetchMock.calls[0];
  assert.ok(first);
  assert.equal(first.url, "https://fga.test/stores/store_01/read");
  assert.equal(first.headers.authorization, "Bearer fga_token_123");
  assert.deepEqual(first.body, { tuple_key: { object: "project:proj_9" } });
  assert.deepEqual(fetchMock.calls[1]?.body, {
    tuple_key: { object: "project:proj_9" },
    continuation_token: "page_2",
  });
});

test("list reverses typeMap translations and tolerates an empty response", async () => {
  const fetchMock = mockFetch(() =>
    jsonResponse({
      tuples: [
        { key: { user: "employee:user_7", relation: "viewer", object: "document:proj_9" } },
        { key: { user: "group:team_3", relation: "editor", object: "document:proj_9" } },
      ],
    }),
  );
  const adapter = createOpenFgaSharingAdapter({
    ...BASE,
    typeMap: {
      project: { resourceType: "document" },
      user: { subjectType: "employee" },
      team: { subjectType: "group" },
    },
    fetch: fetchMock.fn,
  });

  const shares = await adapter.list("org_42", "project", "proj_9");
  assert.deepEqual(shares, [
    { organizationId: "org_42", resourceType: "project", resourceId: "proj_9", subjectType: "user", subjectId: "user_7", level: "viewer" },
    { organizationId: "org_42", resourceType: "project", resourceId: "proj_9", subjectType: "team", subjectId: "team_3", level: "editor" },
  ]);
  assert.deepEqual(fetchMock.calls[0]?.body, { tuple_key: { object: "document:proj_9" } });
});

test("OpenFGA errors surface status and message", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ code: "validation_error", message: "relation 'viewer' not found" }, 400));
  const adapter = createOpenFgaSharingAdapter({ ...BASE, fetch: fetchMock.fn });
  await assert.rejects(() => adapter.write({ ...TUPLE, level: "viewer" }), /400.*relation 'viewer' not found/);
  await assert.rejects(() => adapter.check(TUPLE, "viewer"), /400.*relation 'viewer' not found/);
});
