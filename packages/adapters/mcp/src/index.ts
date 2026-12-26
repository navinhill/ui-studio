import {
  type AgentPrincipal,
  type ApprovalPolicy,
  type Session,
  type ToolCallReceipt,
  hasPermission,
} from "@navin_hill/contracts";
import {
  type ToolExecutionContext,
  type ToolRegistry,
  authenticateBearerCredential,
  computeEffectivePermissions,
  executeToolCall,
  scopeAllowsTool,
} from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";
import { z } from "zod";

/** MCP protocol revision used when the client does not request a specific one. */
export const MCP_PROTOCOL_VERSION = "2025-06-18";

const DEFAULT_SERVER_NAME = "navin-mcp";
const DEFAULT_SERVER_VERSION = "0.1.0";

/* -------------------------------------------------------------------------- */
/* JSON-RPC 2.0                                                                */
/* -------------------------------------------------------------------------- */

export type JsonRpcId = string | number | null;

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: JsonRpcId;
  method: string;
  params?: unknown;
}

export interface JsonRpcErrorObject {
  code: number;
  message: string;
  data?: unknown;
}

export interface JsonRpcSuccessResponse {
  jsonrpc: "2.0";
  id: JsonRpcId;
  result: unknown;
}

export interface JsonRpcErrorResponse {
  jsonrpc: "2.0";
  id: JsonRpcId;
  error: JsonRpcErrorObject;
}

export type JsonRpcResponse = JsonRpcSuccessResponse | JsonRpcErrorResponse;

/** JSON-RPC 2.0 + MCP error codes returned by the server. */
export const JSON_RPC_ERROR_CODES = {
  parseError: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
  internalError: -32603,
} as const;

/* -------------------------------------------------------------------------- */
/* MCP result shapes                                                           */
/* -------------------------------------------------------------------------- */

export interface McpTextContent {
  type: "text";
  text: string;
}

export interface McpToolAnnotations {
  title?: string;
  readOnlyHint: boolean;
  destructiveHint: boolean;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: McpToolAnnotations;
}

export interface McpCallToolResult {
  content: McpTextContent[];
  structuredContent?: Record<string, unknown>;
  isError: boolean;
}

/* -------------------------------------------------------------------------- */
/* Server factory                                                              */
/* -------------------------------------------------------------------------- */

/** Successful bearer authentication result: a restricted session plus its token scopes. */
export interface McpAuthContext {
  session: Session;
  scopes: string[];
  agent: AgentPrincipal | null;
  apiKeyId?: string;
}

export interface McpServerOptions {
  db: SystemsDb;
  registry: ToolRegistry;
  /** Canonical public URL of this MCP endpoint; binds OAuth tokens (audience) and derives metadata URLs. */
  resourceUrl: string;
  serverInfo?: { name?: string; version?: string };
  instructions?: string;
  /** Override bearer resolution (defaults to API keys + OAuth access tokens via core). */
  authenticate?: (request: Request) => Promise<McpAuthContext | null>;
  approvalPolicy?: ApprovalPolicy;
  /** Headless callers resolve approvals via policy instead of pausing (default true). */
  headless?: boolean;
}

export interface McpServer {
  /** Normalized resource URL (no trailing slash). */
  readonly resourceUrl: string;
  /** RFC 9728 protected-resource metadata URL advertised in WWW-Authenticate. */
  readonly protectedResourceMetadataUrl: string;
  handleRequest(request: Request): Promise<Response>;
  handleRpc(message: unknown, auth: McpAuthContext): Promise<JsonRpcResponse | null>;
}

class RpcError extends Error {
  readonly code: number;
  readonly data?: unknown;

  constructor(code: number, message: string, data?: unknown) {
    super(message);
    this.name = "RpcError";
    this.code = code;
    this.data = data;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeId(value: unknown): JsonRpcId | undefined {
  if (value === null || typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return undefined;
}

function normalizeResourceUrl(resourceUrl: string): string {
  return resourceUrl.trim().replace(/\/+$/, "");
}

function buildProtectedResourceMetadataUrl(resourceUrl: string): string {
  try {
    return `${new URL(resourceUrl).origin}/.well-known/oauth-protected-resource`;
  } catch {
    return `${resourceUrl}/.well-known/oauth-protected-resource`;
  }
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer[ \t]+(.+)$/i.exec(header.trim());
  const token = match?.[1]?.trim();
  return token ? token : null;
}

function rpcResult(id: JsonRpcId, result: unknown): JsonRpcSuccessResponse {
  return { jsonrpc: "2.0", id, result };
}

function rpcError(id: JsonRpcId, code: number, message: string, data?: unknown): JsonRpcErrorResponse {
  return { jsonrpc: "2.0", id, error: data === undefined ? { code, message } : { code, message, data } };
}

function jsonResponse(payload: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function toJsonSchema(schema: z.ZodType): Record<string, unknown> {
  try {
    const json = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as Record<string, unknown>;
    delete json.$schema;
    return json;
  } catch {
    return { type: "object" };
  }
}

/** MCP structuredContent must be an object; scalar and array results are wrapped. */
function structuredOutput(output: unknown): Record<string, unknown> | undefined {
  if (output === undefined) return undefined;
  if (isRecord(output)) return output;
  return { result: output };
}

function toCallToolResult(receipt: ToolCallReceipt): McpCallToolResult {
  if (receipt.status === "executed") {
    const output = receipt.output;
    const text = typeof output === "string" ? output : JSON.stringify(output ?? null);
    const structuredContent = structuredOutput(output);
    return {
      content: [{ type: "text", text }],
      ...(structuredContent === undefined ? {} : { structuredContent }),
      isError: false,
    };
  }
  return {
    content: [{ type: "text", text: JSON.stringify(receipt) }],
    structuredContent: receipt as unknown as Record<string, unknown>,
    isError: true,
  };
}

/**
 * Stateless MCP server over Streamable HTTP JSON-RPC 2.0 (Workers + Node compatible).
 * Bearer auth is resolved per request; tools/list and tools/call read the shared registry
 * and run through core executeToolCall (permissions, scopes, approval policy, audit).
 */
export function createMcpServer(options: McpServerOptions): McpServer {
  const { db, registry } = options;
  const resourceUrl = normalizeResourceUrl(options.resourceUrl);
  const metadataUrl = buildProtectedResourceMetadataUrl(resourceUrl);
  const serverName = options.serverInfo?.name ?? DEFAULT_SERVER_NAME;
  const serverVersion = options.serverInfo?.version ?? DEFAULT_SERVER_VERSION;
  const headless = options.headless ?? true;

  const authenticate: (request: Request) => Promise<McpAuthContext | null> =
    options.authenticate ??
    (async (request) => {
      const token = extractBearerToken(request);
      if (!token) return null;
      return authenticateBearerCredential(db, token, { resource: resourceUrl });
    });

  function unauthorizedResponse(): Response {
    return jsonResponse(
      { error: "unauthorized", error_description: "A valid bearer token is required" },
      401,
      { "www-authenticate": `Bearer resource_metadata="${metadataUrl}"` },
    );
  }

  function visibleTools(auth: McpAuthContext): McpToolDefinition[] {
    return registry
      .list({ agentToolOnly: true })
      .filter((tool) => hasPermission(auth.session.permissions, tool.permission) && scopeAllowsTool(auth.scopes, tool))
      .map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: toJsonSchema(tool.inputSchema),
        annotations: {
          title: tool.description,
          readOnlyHint: tool.risk === "read",
          destructiveHint: tool.risk === "destructive",
        },
      }));
  }

  async function callTool(auth: McpAuthContext, params: Record<string, unknown> | undefined): Promise<McpCallToolResult> {
    if (!params) throw new RpcError(JSON_RPC_ERROR_CODES.invalidParams, "Invalid params");
    const { name, arguments: args } = params;
    if (typeof name !== "string" || name.length === 0) {
      throw new RpcError(JSON_RPC_ERROR_CODES.invalidParams, "Invalid params");
    }
    if (args !== undefined && !isRecord(args)) {
      throw new RpcError(JSON_RPC_ERROR_CODES.invalidParams, "Invalid params");
    }
    const tool = registry.get(name);
    if (!tool || !tool.agentTool) {
      throw new RpcError(JSON_RPC_ERROR_CODES.invalidParams, "Unknown tool");
    }
    const organizationId = auth.session.orgId;
    if (!organizationId) {
      throw new RpcError(JSON_RPC_ERROR_CODES.internalError, "Session has no active organization");
    }
    const agentId = auth.session.agent?.id ?? auth.agent?.id ?? null;
    const effective = await computeEffectivePermissions(db, {
      organizationId,
      userId: auth.session.user.id,
      scopes: auth.scopes,
      agentId,
    });
    const ctx: ToolExecutionContext = {
      db,
      organizationId,
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      userName: auth.session.user.name,
      permissions: auth.session.permissions,
      scopes: [...auth.scopes],
      agentId,
      apiKeyId: auth.apiKeyId ?? null,
      constraints: effective.constraints,
    };
    const receipt = await executeToolCall(db, registry, ctx, {
      tool: name,
      input: args ?? {},
      headless,
      approvalPolicy: options.approvalPolicy,
    });
    return toCallToolResult(receipt);
  }

  async function handleRpc(message: unknown, auth: McpAuthContext): Promise<JsonRpcResponse | null> {
    let responseId: JsonRpcId = isRecord(message) && "id" in message ? (normalizeId(message.id) ?? null) : null;
    try {
      if (!isRecord(message)) return rpcError(null, JSON_RPC_ERROR_CODES.invalidRequest, "Invalid Request");
      const hasId = Object.prototype.hasOwnProperty.call(message, "id");
      let id: JsonRpcId = null;
      if (hasId) {
        const normalized = normalizeId(message.id);
        if (normalized === undefined) return rpcError(null, JSON_RPC_ERROR_CODES.invalidRequest, "Invalid Request");
        id = normalized;
      }
      responseId = id;
      const method = message.method;
      if (message.jsonrpc !== "2.0" || typeof method !== "string" || method.length === 0) {
        return rpcError(null, JSON_RPC_ERROR_CODES.invalidRequest, "Invalid Request");
      }
      // Notifications (no id) never receive a response, including unknown notification methods.
      if (!hasId) return null;
      const params = message.params;

      switch (method) {
        case "initialize": {
          if (params !== undefined && !isRecord(params)) {
            throw new RpcError(JSON_RPC_ERROR_CODES.invalidParams, "Invalid params");
          }
          const requestedVersion =
            typeof params?.protocolVersion === "string" && params.protocolVersion.length > 0
              ? params.protocolVersion
              : MCP_PROTOCOL_VERSION;
          return rpcResult(id, {
            protocolVersion: requestedVersion,
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: serverName, version: serverVersion },
            ...(options.instructions !== undefined ? { instructions: options.instructions } : {}),
          });
        }
        case "notifications/initialized":
          return rpcResult(id, {});
        case "ping":
          return rpcResult(id, {});
        case "tools/list":
          if (params !== undefined && !isRecord(params)) {
            throw new RpcError(JSON_RPC_ERROR_CODES.invalidParams, "Invalid params");
          }
          return rpcResult(id, { tools: visibleTools(auth) });
        case "tools/call":
          return rpcResult(id, await callTool(auth, isRecord(params) ? params : undefined));
        default:
          throw new RpcError(JSON_RPC_ERROR_CODES.methodNotFound, "Method not found");
      }
    } catch (error) {
      if (error instanceof RpcError) {
        return rpcError(responseId, error.code, error.message, error.data);
      }
      return rpcError(responseId, JSON_RPC_ERROR_CODES.internalError, "Internal error");
    }
  }

  async function handleRequest(request: Request): Promise<Response> {
    try {
      if (request.method !== "POST") {
        return jsonResponse(
          { jsonrpc: "2.0", id: null, error: { code: JSON_RPC_ERROR_CODES.invalidRequest, message: "Method not allowed" } },
          405,
          { allow: "POST" },
        );
      }

      let auth: McpAuthContext | null = null;
      try {
        auth = await authenticate(request);
      } catch {
        auth = null;
      }
      if (!auth) return unauthorizedResponse();

      let raw: string;
      try {
        raw = await request.text();
      } catch {
        return jsonResponse(rpcError(null, JSON_RPC_ERROR_CODES.parseError, "Parse error"));
      }
      let payload: unknown;
      try {
        payload = JSON.parse(raw);
      } catch {
        return jsonResponse(rpcError(null, JSON_RPC_ERROR_CODES.parseError, "Parse error"));
      }

      if (Array.isArray(payload)) {
        if (payload.length === 0) {
          return jsonResponse(rpcError(null, JSON_RPC_ERROR_CODES.invalidRequest, "Invalid Request"));
        }
        const responses: JsonRpcResponse[] = [];
        for (const message of payload) {
          const response = await handleRpc(message, auth);
          if (response) responses.push(response);
        }
        if (responses.length === 0) return new Response(null, { status: 202 });
        return jsonResponse(responses);
      }

      const response = await handleRpc(payload, auth);
      if (!response) return new Response(null, { status: 202 });
      return jsonResponse(response);
    } catch {
      return jsonResponse(rpcError(null, JSON_RPC_ERROR_CODES.internalError, "Internal error"));
    }
  }

  return { resourceUrl, protectedResourceMetadataUrl: metadataUrl, handleRequest, handleRpc };
}
