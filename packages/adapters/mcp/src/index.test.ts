import assert from "node:assert/strict";
import { test } from "node:test";

import type { Session } from "@navin_hill/contracts";
import {
  type ToolRegistry,
  approveAuthorization,
  createApiKey,
  createDefaultToolRegistry,
  createProject,
  ensureLocalOwner,
  exchangeAuthorizationCode,
  getApproval,
  listProjects,
  registerOAuthClient,
  sha256Base64Url,
} from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";
import { type PgliteHandle, createPgliteDb } from "@navin_hill/db-pglite";

import {
  MCP_PROTOCOL_VERSION,
  createMcpServer,
  type JsonRpcErrorResponse,
  type JsonRpcResponse,
  type JsonRpcSuccessResponse,
  type McpCallToolResult,
  type McpServer,
  type McpServerOptions,
  type McpToolDefinition,
} from "./index.ts";

const RESOURCE_URL = "https://mcp.example.test/mcp";
const METADATA_URL = "https://mcp.example.test/.well-known/oauth-protected-resource";
const READ_SCOPES = ["project:read", "task:read"];
const WRITE_SCOPES = ["project:read", "project:write", "task:read", "task:write"];

interface Stack {
  handle: PgliteHandle;
  db: SystemsDb;
  session: Session;
  registry: ToolRegistry;
  server: McpServer;
  close(): Promise<void>;
}

type StackOptions = Pick<
  McpServerOptions,
  "approvalPolicy" | "headless" | "serverInfo" | "instructions" | "authenticate"
> & { resourceUrl?: string };

async function createStack(options: StackOptions = {}): Promise<Stack> {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  const db = handle.db;
  const session = await ensureLocalOwner(db);
  const registry = createDefaultToolRegistry();
  const { resourceUrl = `${RESOURCE_URL}/`, ...rest } = options;
  const server = createMcpServer({ db, registry, resourceUrl, ...rest });
  return { handle, db, session, registry, server, close: () => handle.close() };
}

function orgIdOf(session: Session): string {
  assert.ok(session.orgId, "expected the seeded owner session to have a personal organization");
  return session.orgId;
}

async function issueKey(db: SystemsDb, session: Session, scopes: string[]): Promise<string> {
  const { secret } = await createApiKey(db, {
    organizationId: orgIdOf(session),
    name: `key-${scopes.join("-")}`,
    scopes,
    createdBy: session.user.id,
  });
  return secret;
}

async function postRpc(
  server: McpServer,
  body: unknown,
  options: { token?: string; path?: string; rawBody?: string } = {},
): Promise<Response> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  };
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  return server.handleRequest(
    new Request(`${RESOURCE_URL}${options.path ?? "/rpc"}`, {
      method: "POST",
      headers,
      body: options.rawBody ?? JSON.stringify(body),
    }),
  );
}

async function readJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

function textOf(result: McpCallToolResult): string {
  const first = result.content[0];
  assert.ok(first, "expected text content");
  return first.text;
}

async function callTool(
  server: McpServer,
  token: string,
  name: string,
  args?: Record<string, unknown>,
): Promise<McpCallToolResult> {
  const response = await postRpc(
    server,
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: args === undefined ? { name } : { name, arguments: args },
    },
    { token },
  );
  assert.equal(response.status, 200);
  const body = await readJson<JsonRpcSuccessResponse>(response);
  assert.ok("result" in body, `expected a result, got ${JSON.stringify(body)}`);
  return body.result as McpCallToolResult;
}

test("missing or invalid bearer token returns 401 with protected-resource metadata", async () => {
  const stack = await createStack();
  try {
    assert.equal(stack.server.resourceUrl, RESOURCE_URL);
    assert.equal(stack.server.protectedResourceMetadataUrl, METADATA_URL);

    const missing = await postRpc(stack.server, { jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
    assert.equal(missing.status, 401);
    assert.equal(missing.headers.get("www-authenticate"), `Bearer resource_metadata="${METADATA_URL}"`);
    assert.equal((await readJson<{ error: string }>(missing)).error, "unauthorized");

    const invalid = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      { token: "nvk_not_a_real_key" },
    );
    assert.equal(invalid.status, 401);
    assert.equal(invalid.headers.get("www-authenticate"), `Bearer resource_metadata="${METADATA_URL}"`);

    const nonBearer = await stack.server.handleRequest(
      new Request(`${RESOURCE_URL}/mcp`, {
        method: "POST",
        headers: { authorization: "Basic dXNlcjpwYXNz", "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" }),
      }),
    );
    assert.equal(nonBearer.status, 401);

    const get = await stack.server.handleRequest(new Request(`${RESOURCE_URL}/mcp`, { method: "GET" }));
    assert.equal(get.status, 405);
    assert.equal(get.headers.get("allow"), "POST");
  } finally {
    await stack.close();
  }
});

test("initialize returns protocol version, server info and tools capability", async () => {
  const stack = await createStack();
  try {
    const token = await issueKey(stack.db, stack.session, READ_SCOPES);
    const response = await postRpc(
      stack.server,
      {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: MCP_PROTOCOL_VERSION,
          capabilities: {},
          clientInfo: { name: "mcp-test", version: "1.0.0" },
        },
      },
      { token },
    );
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/);
    const body = await readJson<JsonRpcSuccessResponse>(response);
    assert.equal(body.jsonrpc, "2.0");
    assert.equal(body.id, 1);
    const result = body.result as {
      protocolVersion: string;
      capabilities: unknown;
      serverInfo: unknown;
      instructions?: string;
    };
    assert.equal(result.protocolVersion, "2025-06-18");
    assert.deepEqual(result.capabilities, { tools: { listChanged: false } });
    assert.deepEqual(result.serverInfo, { name: "navin-mcp", version: "0.1.0" });
    assert.equal(result.instructions, undefined);

    // Missing protocolVersion falls back to the default; custom serverInfo + instructions are honored.
    const custom = createMcpServer({
      db: stack.db,
      registry: stack.registry,
      resourceUrl: RESOURCE_URL,
      serverInfo: { name: "custom-mcp", version: "9.9.9" },
      instructions: "Prefer read tools.",
    });
    const defaulted = await postRpc(custom, { jsonrpc: "2.0", id: "init-2", method: "initialize" }, { token });
    const defaultedBody = await readJson<JsonRpcSuccessResponse>(defaulted);
    assert.equal(defaultedBody.id, "init-2");
    assert.deepEqual(defaultedBody.result, {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "custom-mcp", version: "9.9.9" },
      instructions: "Prefer read tools.",
    });

    // notifications/initialized is a notification: 202 with no content.
    const initialized = await postRpc(stack.server, { jsonrpc: "2.0", method: "notifications/initialized" }, { token });
    assert.equal(initialized.status, 202);
    assert.equal(await initialized.text(), "");

    const ping = await postRpc(stack.server, { jsonrpc: "2.0", id: 0, method: "ping" }, { token });
    assert.equal(ping.status, 200);
    assert.deepEqual(await readJson<JsonRpcSuccessResponse>(ping), { jsonrpc: "2.0", id: 0, result: {} });
  } finally {
    await stack.close();
  }
});

test("tools/list exposes only tools allowed by session permissions and token scopes", async () => {
  const stack = await createStack();
  try {
    const readToken = await issueKey(stack.db, stack.session, READ_SCOPES);
    const response = await postRpc(stack.server, { jsonrpc: "2.0", id: 1, method: "tools/list" }, { token: readToken });
    assert.equal(response.status, 200);
    const body = await readJson<JsonRpcSuccessResponse>(response);
    const tools = (body.result as { tools: McpToolDefinition[] }).tools;
    assert.deepEqual(
      tools.map((tool) => tool.name).sort(),
      ["projects.list", "tasks.list"],
    );

    const projectsList = tools.find((tool) => tool.name === "projects.list");
    assert.ok(projectsList);
    assert.equal(projectsList.description, "List projects in the active organization.");
    assert.deepEqual(projectsList.annotations, {
      title: "List projects in the active organization.",
      readOnlyHint: true,
      destructiveHint: false,
    });
    assert.equal(projectsList.inputSchema.$schema, undefined);
    assert.equal(projectsList.inputSchema.type, "object");

    const tasksList = tools.find((tool) => tool.name === "tasks.list");
    assert.ok(tasksList);
    assert.deepEqual(tasksList.inputSchema.required, ["projectId"]);
    assert.deepEqual(Object.keys(tasksList.inputSchema.properties as Record<string, unknown>), ["projectId"]);

    // Write scopes unlock create/update tools, but audit stays hidden without audit:read.
    const writeToken = await issueKey(stack.db, stack.session, WRITE_SCOPES);
    const writeResponse = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 2, method: "tools/list" },
      { token: writeToken },
    );
    const writeBody = await readJson<JsonRpcSuccessResponse>(writeResponse);
    const writeTools = (writeBody.result as { tools: McpToolDefinition[] }).tools;
    assert.deepEqual(
      writeTools.map((tool) => tool.name).sort(),
      ["projects.create", "projects.list", "projects.update", "tasks.create", "tasks.list"],
    );
    const createTool = writeTools.find((tool) => tool.name === "projects.create");
    assert.ok(createTool);
    assert.deepEqual(createTool.annotations, {
      title: "Create a new project in the active organization.",
      readOnlyHint: false,
      destructiveHint: false,
    });
  } finally {
    await stack.close();
  }
});

test("tools/call projects.list executes and returns project content", async () => {
  const stack = await createStack();
  try {
    const token = await issueKey(stack.db, stack.session, READ_SCOPES);
    const created = await createProject(stack.db, {
      organizationId: orgIdOf(stack.session),
      name: "Alpha Site",
      description: "First project",
      createdBy: stack.session.user.id,
    });

    const result = await callTool(stack.server, token, "projects.list", {});
    assert.equal(result.isError, false);
    assert.equal(result.content.length, 1);
    assert.equal(result.content[0]?.type, "text");
    const projects = JSON.parse(textOf(result)) as Array<{ id: string; name: string; slug: string }>;
    assert.equal(projects.length, 1);
    assert.equal(projects[0]?.id, created.id);
    assert.equal(projects[0]?.name, "Alpha Site");
    assert.equal(projects[0]?.slug, "alpha-site");
    assert.deepEqual(result.structuredContent, { result: projects });

    // Tool calls without arguments default to {}.
    const withoutArgs = await callTool(stack.server, token, "projects.list");
    assert.equal(withoutArgs.isError, false);
    assert.deepEqual(JSON.parse(textOf(withoutArgs)), projects);
  } finally {
    await stack.close();
  }
});

test("tools/call denies projects.create for a read-only key", async () => {
  const stack = await createStack();
  try {
    const token = await issueKey(stack.db, stack.session, READ_SCOPES);
    const result = await callTool(stack.server, token, "projects.create", { name: "Blocked Project" });
    assert.equal(result.isError, true);
    const receipt = JSON.parse(textOf(result)) as { status: string; error: string; tool: string; permission: string };
    assert.equal(receipt.status, "denied");
    assert.equal(receipt.tool, "projects.create");
    assert.equal(receipt.permission, "project:create");
    assert.match(receipt.error, /Missing permission: project:create/);
    assert.equal(result.structuredContent?.status, "denied");
    assert.equal((await listProjects(stack.db, orgIdOf(stack.session))).length, 0);
  } finally {
    await stack.close();
  }
});

test("tools/call projects.create follows headless approval policy", async () => {
  const stack = await createStack();
  try {
    const token = await issueKey(stack.db, stack.session, WRITE_SCOPES);

    // Headless default-deny policy blocks the write.
    const denied = await callTool(stack.server, token, "projects.create", { name: "Policy Denied" });
    assert.equal(denied.isError, true);
    const deniedReceipt = JSON.parse(textOf(denied)) as { status: string; error: string };
    assert.equal(deniedReceipt.status, "denied");
    assert.match(deniedReceipt.error, /Default-deny policy denies headless calls/);
    assert.equal((await listProjects(stack.db, orgIdOf(stack.session))).length, 0);

    // Explicit allow policy executes and persists the project.
    const allowServer = createMcpServer({
      db: stack.db,
      registry: stack.registry,
      resourceUrl: RESOURCE_URL,
      approvalPolicy: { mode: "allow" },
    });
    const allowed = await callTool(allowServer, token, "projects.create", {
      name: "Policy Allowed",
      description: "Created over MCP",
    });
    assert.equal(allowed.isError, false);
    const project = JSON.parse(textOf(allowed)) as {
      id: string;
      name: string;
      slug: string;
      description: string | null;
      organizationId: string;
    };
    assert.equal(project.name, "Policy Allowed");
    assert.equal(project.slug, "policy-allowed");
    assert.equal(project.description, "Created over MCP");
    assert.equal(project.organizationId, orgIdOf(stack.session));
    assert.equal(allowed.structuredContent?.name, "Policy Allowed");

    const listed = await callTool(stack.server, token, "projects.list", {});
    const projects = JSON.parse(textOf(listed)) as Array<{ name: string }>;
    assert.deepEqual(
      projects.map((item) => item.name),
      ["Policy Allowed"],
    );
    assert.equal((await listProjects(stack.db, orgIdOf(stack.session))).length, 1);

    // Exact allowlist permits projects.create only; other approval-gated tools stay denied.
    const allowlistServer = createMcpServer({
      db: stack.db,
      registry: stack.registry,
      resourceUrl: RESOURCE_URL,
      approvalPolicy: { mode: "allowlist", allowlist: ["projects.create"] },
    });
    const allowlisted = await callTool(allowlistServer, token, "projects.create", { name: "Allowlisted Project" });
    assert.equal(allowlisted.isError, false);
    const updateBlocked = await callTool(allowlistServer, token, "projects.update", {
      projectId: project.id,
      name: "Nope",
    });
    assert.equal(updateBlocked.isError, true);
    assert.match(textOf(updateBlocked), /exact allowlist/);

    // Non-headless callers get a pending approval request instead of a policy denial.
    const interactiveServer = createMcpServer({
      db: stack.db,
      registry: stack.registry,
      resourceUrl: RESOURCE_URL,
      headless: false,
    });
    const pending = await callTool(interactiveServer, token, "projects.create", { name: "Needs Approval" });
    assert.equal(pending.isError, true);
    const pendingReceipt = JSON.parse(textOf(pending)) as {
      status: string;
      approval?: { id: string; status: string; toolName: string };
    };
    assert.equal(pendingReceipt.status, "approval_required");
    assert.ok(pendingReceipt.approval);
    assert.equal(pendingReceipt.approval.status, "pending");
    assert.equal(pendingReceipt.approval.toolName, "projects.create");
    const stored = await getApproval(stack.db, orgIdOf(stack.session), pendingReceipt.approval.id);
    assert.equal(stored.status, "pending");
    assert.equal((await listProjects(stack.db, orgIdOf(stack.session))).length, 2);
  } finally {
    await stack.close();
  }
});

test("protocol errors, notifications and batch handling", async () => {
  const stack = await createStack();
  try {
    const token = await issueKey(stack.db, stack.session, READ_SCOPES);
    const auth = { session: stack.session, scopes: READ_SCOPES, agent: null };

    // Unknown method -> -32601.
    const unknownMethod = await postRpc(stack.server, { jsonrpc: "2.0", id: 7, method: "resources/list" }, { token });
    assert.equal(unknownMethod.status, 200);
    assert.deepEqual(await readJson<JsonRpcErrorResponse>(unknownMethod), {
      jsonrpc: "2.0",
      id: 7,
      error: { code: -32601, message: "Method not found" },
    });

    // Malformed JSON -> -32700.
    const malformed = await postRpc(stack.server, undefined, {
      token,
      rawBody: '{"jsonrpc": "2.0", ',
    });
    assert.equal(malformed.status, 200);
    const malformedBody = await readJson<JsonRpcErrorResponse>(malformed);
    assert.equal(malformedBody.id, null);
    assert.equal(malformedBody.error.code, -32700);
    assert.equal(malformedBody.error.message, "Parse error");

    // Invalid request envelopes -> -32600.
    for (const invalid of [
      { jsonrpc: "1.0", id: 1, method: "ping" },
      { id: 1, method: "ping" },
      { jsonrpc: "2.0", id: 1 },
    ]) {
      const response = await postRpc(stack.server, invalid, { token });
      const body = await readJson<JsonRpcErrorResponse>(response);
      assert.equal(body.id, null);
      assert.equal(body.error.code, -32600);
      assert.equal(body.error.message, "Invalid Request");
    }
    const emptyBatch = await postRpc(stack.server, [], { token });
    const emptyBody = await readJson<JsonRpcErrorResponse>(emptyBatch);
    assert.equal(Array.isArray(emptyBody), false);
    assert.equal(emptyBody.error.code, -32600);

    // Unknown tool and invalid params -> -32602.
    const unknownTool = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "does.not.exist" } },
      { token },
    );
    const unknownToolBody = await readJson<JsonRpcErrorResponse>(unknownTool);
    assert.equal(unknownToolBody.id, 8);
    assert.deepEqual(unknownToolBody.error, { code: -32602, message: "Unknown tool" });

    const badName = await postRpc(stack.server, { jsonrpc: "2.0", id: 9, method: "tools/call", params: {} }, { token });
    assert.equal((await readJson<JsonRpcErrorResponse>(badName)).error.code, -32602);
    const badArgs = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 10, method: "tools/call", params: { name: "projects.list", arguments: "nope" } },
      { token },
    );
    assert.equal((await readJson<JsonRpcErrorResponse>(badArgs)).error.code, -32602);
    const positionalParams = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 11, method: "tools/call", params: ["projects.list"] },
      { token },
    );
    assert.equal((await readJson<JsonRpcErrorResponse>(positionalParams)).error.code, -32602);

    // Batch: requests get responses in order, notifications are omitted.
    const batch = await postRpc(
      stack.server,
      [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: MCP_PROTOCOL_VERSION } },
        { jsonrpc: "2.0", method: "notifications/initialized" },
        { jsonrpc: "2.0", id: "two", method: "ping" },
        { jsonrpc: "2.0", id: 3, method: "tools/list" },
        { jsonrpc: "2.0", id: 4, method: "unknown/method" },
      ],
      { token },
    );
    assert.equal(batch.status, 200);
    const batchBody = await readJson<JsonRpcResponse[]>(batch);
    assert.equal(Array.isArray(batchBody), true);
    assert.equal(batchBody.length, 4);
    assert.deepEqual(
      batchBody.map((item) => item.id),
      [1, "two", 3, 4],
    );
    assert.ok("result" in batchBody[0]!);
    assert.deepEqual((batchBody[1] as JsonRpcSuccessResponse).result, {});
    assert.ok("result" in batchBody[2]!);
    assert.equal((batchBody[3] as JsonRpcErrorResponse).error.code, -32601);

    // Batch with invalid members still returns per-member errors.
    const mixedInvalid = await postRpc(
      stack.server,
      [1, { jsonrpc: "2.0", method: "notifications/initialized" }],
      { token },
    );
    const mixedBody = await readJson<JsonRpcErrorResponse[]>(mixedInvalid);
    assert.equal(mixedBody.length, 1);
    assert.equal(mixedBody[0]?.error.code, -32600);

    // Notifications only -> 202 with no body (single and batch).
    const singleNotification = await postRpc(
      stack.server,
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { token },
    );
    assert.equal(singleNotification.status, 202);
    assert.equal(await singleNotification.text(), "");
    const notificationBatch = await postRpc(
      stack.server,
      [
        { jsonrpc: "2.0", method: "notifications/initialized" },
        { jsonrpc: "2.0", method: "notifications/cancelled", params: { requestId: 1 } },
      ],
      { token },
    );
    assert.equal(notificationBatch.status, 202);
    assert.equal(await notificationBatch.text(), "");
    const positionalNotification = await postRpc(
      stack.server,
      { jsonrpc: "2.0", method: "notifications/cancelled", params: [1] },
      { token },
    );
    assert.equal(positionalNotification.status, 202);
    assert.equal(await positionalNotification.text(), "");

    // handleRpc helper: requests resolve, notifications return null, missing org -> -32603.
    assert.deepEqual(await stack.server.handleRpc({ jsonrpc: "2.0", id: 99, method: "ping" }, auth), {
      jsonrpc: "2.0",
      id: 99,
      result: {},
    });
    assert.equal(await stack.server.handleRpc({ jsonrpc: "2.0", method: "ping" }, auth), null);
    const notAnObject = await stack.server.handleRpc(42, auth);
    assert.ok(notAnObject && "error" in notAnObject);
    assert.equal(notAnObject.error.code, -32600);
    const noOrg = await stack.server.handleRpc(
      { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "projects.list" } },
      { ...auth, session: { ...stack.session, orgId: null } },
    );
    assert.ok(noOrg && "error" in noOrg);
    assert.equal(noOrg.error.code, -32603);
  } finally {
    await stack.close();
  }
});

test("OAuth access tokens with PKCE are accepted and bound to the MCP resource", async () => {
  const stack = await createStack({ resourceUrl: `${RESOURCE_URL}/` });
  try {
    const orgId = orgIdOf(stack.session);
    const redirectUri = "http://localhost:4321/callback";
    const client = await registerOAuthClient(stack.db, {
      clientName: "MCP Test Client",
      redirectUris: [redirectUri],
      scopes: READ_SCOPES,
    });
    const codeVerifier = `pkce-verifier-${"x".repeat(48)}`;
    const codeChallenge = await sha256Base64Url(codeVerifier);

    const approved = await approveAuthorization(stack.db, {
      clientId: client.clientId,
      redirectUri,
      userId: stack.session.user.id,
      organizationId: orgId,
      scopes: READ_SCOPES,
      codeChallenge,
      codeChallengeMethod: "S256",
      resource: RESOURCE_URL,
      state: "state-123",
    });
    const approvedUrl = new URL(approved.redirectUrl);
    assert.equal(approvedUrl.searchParams.get("code"), approved.code);
    assert.equal(approvedUrl.searchParams.get("state"), "state-123");

    const tokens = await exchangeAuthorizationCode(stack.db, {
      code: approved.code,
      clientId: client.clientId,
      redirectUri,
      codeVerifier,
      resource: RESOURCE_URL,
    });
    assert.equal(tokens.token_type, "Bearer");
    assert.equal(tokens.scope, "project:read task:read");

    const listResponse = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      { token: tokens.access_token },
    );
    assert.equal(listResponse.status, 200);
    const listBody = await readJson<JsonRpcSuccessResponse>(listResponse);
    const toolNames = (listBody.result as { tools: McpToolDefinition[] }).tools.map((tool) => tool.name).sort();
    assert.deepEqual(toolNames, ["projects.list", "tasks.list"]);

    await createProject(stack.db, { organizationId: orgId, name: "OAuth Project", createdBy: stack.session.user.id });
    const callResult = await callTool(stack.server, tokens.access_token, "projects.list", {});
    assert.equal(callResult.isError, false);
    const projects = JSON.parse(textOf(callResult)) as Array<{ name: string }>;
    assert.deepEqual(
      projects.map((projectItem) => projectItem.name),
      ["OAuth Project"],
    );

    // A token minted for another resource is rejected by the MCP endpoint.
    const otherResource = "https://other.example/mcp";
    const otherApproved = await approveAuthorization(stack.db, {
      clientId: client.clientId,
      redirectUri,
      userId: stack.session.user.id,
      organizationId: orgId,
      scopes: READ_SCOPES,
      codeChallenge,
      codeChallengeMethod: "S256",
      resource: otherResource,
    });
    const otherTokens = await exchangeAuthorizationCode(stack.db, {
      code: otherApproved.code,
      clientId: client.clientId,
      redirectUri,
      codeVerifier,
      resource: otherResource,
    });
    const rejected = await postRpc(
      stack.server,
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      { token: otherTokens.access_token },
    );
    assert.equal(rejected.status, 401);
    assert.equal(rejected.headers.get("www-authenticate"), `Bearer resource_metadata="${METADATA_URL}"`);
  } finally {
    await stack.close();
  }
});

test("custom authenticate hook resolves the session and rejection returns 401", async () => {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  try {
    const session = await ensureLocalOwner(handle.db);
    const server = createMcpServer({
      db: handle.db,
      registry: createDefaultToolRegistry(),
      resourceUrl: RESOURCE_URL,
      authenticate: async (request) => {
        if (request.headers.get("x-custom-auth") !== "owner") return null;
        const scopes = (request.headers.get("x-custom-scope") ?? "project:read").split(" ").filter(Boolean);
        return {
          session: { ...session, permissions: [...READ_SCOPES] },
          scopes,
          agent: null,
        };
      },
    });
    const headers = { "content-type": "application/json" };
    const denied = await server.handleRequest(
      new Request(`${RESOURCE_URL}/mcp`, {
        method: "POST",
        headers,
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" }),
      }),
    );
    assert.equal(denied.status, 401);

    const ok = await server.handleRequest(
      new Request(`${RESOURCE_URL}/mcp`, {
        method: "POST",
        headers: { ...headers, "x-custom-auth": "owner", "x-custom-scope": "project:read" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      }),
    );
    assert.equal(ok.status, 200);
    const body = await readJson<JsonRpcSuccessResponse>(ok);
    const names = (body.result as { tools: McpToolDefinition[] }).tools.map((tool) => tool.name);
    assert.deepEqual(names, ["projects.list"]);
  } finally {
    await handle.close();
  }
});
