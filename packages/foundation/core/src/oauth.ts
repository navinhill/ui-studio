import {
  type AgentPrincipal,
  type Session,
  permissionsForScopes,
} from "@navin_hill/contracts";
import {
  type SystemsDb,
  oauthAccessTokens,
  oauthAuthorizationCodes,
  oauthClients,
  oauthRefreshTokens,
  organizations,
  users,
} from "@navin_hill/db";
import { and, eq, isNull } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";
import { parseRoles } from "./permissions.ts";
import { getOrgAccess } from "./session.ts";
import { authenticateApiKey, computeEffectivePermissions } from "./agents.ts";
import { generateToken, sha256Base64Url, sha256Hex, timingSafeEqualString } from "./tokens.ts";

/** Scopes clients may request for MCP / API access (platform admin scopes are never exposed). */
export const OAUTH_SCOPES = [
  "openid",
  "profile",
  "email",
  "offline_access",
  "*",
  "project:read",
  "project:write",
  "projects:read",
  "projects:write",
  "task:read",
  "task:write",
  "tasks:read",
  "tasks:write",
  "audit:read",
  "notification:read",
  "notification:write",
  "content:read",
  "content:write",
  "commerce:read",
  "commerce:write",
  "agent:read",
  "agent:write",
] as const;

const ACCESS_TOKEN_TTL_SECONDS = 3600;
const REFRESH_TOKEN_TTL_SECONDS = 30 * 86_400;
const AUTH_CODE_TTL_SECONDS = 300;

export interface OAuthClientSummary {
  clientId: string;
  clientName: string;
  redirectUris: string[];
  scopes: string[];
}

type OAuthClientRow = typeof oauthClients.$inferSelect;

function parseArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function toClient(row: OAuthClientRow): OAuthClientSummary {
  return {
    clientId: row.clientId,
    clientName: row.clientName,
    redirectUris: parseArray(row.redirectUris),
    scopes: parseArray(row.scopes),
  };
}

function isLoopbackOrHttps(uri: string): boolean {
  try {
    const url = new URL(uri);
    if (url.hash) return false;
    if (url.protocol === "https:") return true;
    if (url.protocol !== "http:") return false;
    return url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]" || url.hostname === "::1";
  } catch {
    return false;
  }
}

export function normalizeRequestedScopes(requested: readonly string[] | undefined, allowed: readonly string[]): string[] {
  const supported = new Set(allowed);
  const asked = (requested && requested.length > 0 ? requested : ["project:read", "task:read"]).filter(Boolean);
  const out: string[] = [];
  for (const scope of asked) {
    if (!supported.has(scope)) throw DomainError.validation(`Unsupported scope "${scope}"`);
    if (!out.includes(scope)) out.push(scope);
  }
  if (out.length === 0) throw DomainError.validation("At least one scope is required");
  return out;
}

export async function registerOAuthClient(
  db: SystemsDb,
  params: { clientName: string; redirectUris: readonly string[]; scopes?: readonly string[] },
): Promise<OAuthClientSummary> {
  const clientName = params.clientName.trim().slice(0, 120);
  if (!clientName) throw DomainError.validation("client_name is required");
  const redirectUris = [...new Set(params.redirectUris.map((uri) => uri.trim()))];
  if (redirectUris.length === 0 || redirectUris.length > 10) {
    throw DomainError.validation("Provide between 1 and 10 redirect URIs");
  }
  for (const uri of redirectUris) {
    if (!isLoopbackOrHttps(uri)) {
      throw DomainError.validation(`Redirect URI must be https (or http on loopback): ${uri}`);
    }
  }
  const scopes = normalizeRequestedScopes(
    params.scopes && params.scopes.length > 0 ? params.scopes : ["project:read", "task:read", "offline_access"],
    OAUTH_SCOPES,
  );
  const clientId = generateToken("nvo_client", 18);
  const [row] = await db
    .insert(oauthClients)
    .values({
      id: newId(),
      clientId,
      clientName,
      redirectUris: JSON.stringify(redirectUris),
      scopes: JSON.stringify(scopes),
    })
    .returning();
  if (!row) throw new Error("Failed to register OAuth client");
  return toClient(row);
}

export async function getOAuthClient(db: SystemsDb, clientId: string): Promise<OAuthClientSummary | null> {
  const [row] = await db.select().from(oauthClients).where(eq(oauthClients.clientId, clientId)).limit(1);
  return row ? toClient(row) : null;
}

export interface AuthorizeInput {
  clientId: string;
  redirectUri: string;
  scopes: readonly string[];
  codeChallenge: string;
  codeChallengeMethod?: string;
  resource?: string | null;
  state?: string | null;
}

export async function validateAuthorizationRequest(
  db: SystemsDb,
  input: AuthorizeInput,
): Promise<{ client: OAuthClientSummary; scopes: string[] }> {
  const client = await getOAuthClient(db, input.clientId);
  if (!client) throw DomainError.validation("Unknown client_id");
  if (!client.redirectUris.includes(input.redirectUri)) {
    throw DomainError.validation("redirect_uri is not registered for this client");
  }
  if ((input.codeChallengeMethod ?? "S256") !== "S256") {
    throw DomainError.validation("PKCE code_challenge_method must be S256");
  }
  if (!input.codeChallenge || input.codeChallenge.length < 43 || input.codeChallenge.length > 128) {
    throw DomainError.validation("A valid PKCE code_challenge is required");
  }
  const scopes = normalizeRequestedScopes(input.scopes, client.scopes);
  return { client, scopes };
}

export function buildAuthorizationRedirect(
  redirectUri: string,
  params: { code?: string; state?: string | null; error?: string; errorDescription?: string },
): string {
  const url = new URL(redirectUri);
  if (params.code) url.searchParams.set("code", params.code);
  if (params.error) {
    url.searchParams.set("error", params.error);
    if (params.errorDescription) url.searchParams.set("error_description", params.errorDescription);
  }
  if (params.state) url.searchParams.set("state", params.state);
  return url.toString();
}

/** Issues a one-time authorization code bound to user, org, client, redirect URI, PKCE and resource. */
export async function approveAuthorization(
  db: SystemsDb,
  params: {
    clientId: string;
    redirectUri: string;
    userId: string;
    organizationId: string;
    scopes: readonly string[];
    codeChallenge: string;
    codeChallengeMethod?: string;
    resource?: string | null;
    state?: string | null;
    agentId?: string | null;
  },
): Promise<{ code: string; redirectUrl: string; expiresAt: string }> {
  const access = await getOrgAccess(db, params.organizationId, params.userId);
  if (!access) throw DomainError.forbidden("You are not a member of this organization");
  const validated = await validateAuthorizationRequest(db, {
    clientId: params.clientId,
    redirectUri: params.redirectUri,
    scopes: params.scopes,
    codeChallenge: params.codeChallenge,
    codeChallengeMethod: params.codeChallengeMethod,
    resource: params.resource,
  });
  if (params.agentId) {
    const effective = await computeEffectivePermissions(db, {
      organizationId: params.organizationId,
      userId: params.userId,
      scopes: validated.scopes,
      agentId: params.agentId,
    });
    if (!effective.agent) throw DomainError.validation("Unknown or disabled agent");
  }
  const code = generateToken("nvo_code");
  const expiresAt = new Date(Date.now() + AUTH_CODE_TTL_SECONDS * 1000);
  await db.insert(oauthAuthorizationCodes).values({
    id: newId(),
    codeHash: await sha256Hex(code),
    clientId: params.clientId,
    userId: params.userId,
    organizationId: params.organizationId,
    agentId: params.agentId ?? null,
    redirectUri: params.redirectUri,
    scopes: JSON.stringify(validated.scopes),
    codeChallenge: params.codeChallenge,
    codeChallengeMethod: "S256",
    resource: params.resource ?? null,
    expiresAt,
  });
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.userId,
    action: "oauth.authorization_granted",
    resourceType: "oauth",
    resourceId: params.clientId,
    metadata: { scopes: validated.scopes, resource: params.resource ?? null, agentId: params.agentId ?? null },
  });
  return {
    code,
    redirectUrl: buildAuthorizationRedirect(params.redirectUri, { code, state: params.state }),
    expiresAt: expiresAt.toISOString(),
  };
}

export interface TokenResponse {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  refresh_token: string;
  scope: string;
}

async function issueTokens(
  db: SystemsDb,
  params: {
    clientId: string;
    userId: string;
    organizationId: string;
    agentId?: string | null;
    scopes: readonly string[];
    resource?: string | null;
    rotatedFrom?: string | null;
  },
): Promise<TokenResponse> {
  const accessToken = generateToken("nvo_at");
  const refreshToken = generateToken("nvo_rt");
  const now = Date.now();
  await db.insert(oauthAccessTokens).values({
    id: newId(),
    tokenHash: await sha256Hex(accessToken),
    clientId: params.clientId,
    userId: params.userId,
    organizationId: params.organizationId,
    agentId: params.agentId ?? null,
    scopes: JSON.stringify(params.scopes),
    resource: params.resource ?? null,
    expiresAt: new Date(now + ACCESS_TOKEN_TTL_SECONDS * 1000),
  });
  await db.insert(oauthRefreshTokens).values({
    id: newId(),
    tokenHash: await sha256Hex(refreshToken),
    clientId: params.clientId,
    userId: params.userId,
    organizationId: params.organizationId,
    agentId: params.agentId ?? null,
    scopes: JSON.stringify(params.scopes),
    resource: params.resource ?? null,
    rotatedFrom: params.rotatedFrom ?? null,
    expiresAt: new Date(now + REFRESH_TOKEN_TTL_SECONDS * 1000),
  });
  return {
    access_token: accessToken,
    token_type: "Bearer",
    expires_in: ACCESS_TOKEN_TTL_SECONDS,
    refresh_token: refreshToken,
    scope: params.scopes.join(" "),
  };
}

function tokenError(error: string, description: string): DomainError {
  const wrapped = DomainError.badRequest(`${error}: ${description}`);
  (wrapped as DomainError & { oauthError?: string }).oauthError = error;
  return wrapped;
}

export async function exchangeAuthorizationCode(
  db: SystemsDb,
  params: {
    code: string;
    clientId: string;
    redirectUri: string;
    codeVerifier: string;
    resource?: string | null;
  },
): Promise<TokenResponse> {
  if (!params.codeVerifier || params.codeVerifier.length < 43 || params.codeVerifier.length > 128) {
    throw tokenError("invalid_grant", "PKCE code_verifier is required (43-128 characters)");
  }
  const codeHash = await sha256Hex(params.code);
  const [row] = await db
    .select()
    .from(oauthAuthorizationCodes)
    .where(eq(oauthAuthorizationCodes.codeHash, codeHash))
    .limit(1);
  if (!row) throw tokenError("invalid_grant", "Authorization code is invalid");
  if (row.usedAt) throw tokenError("invalid_grant", "Authorization code was already used");
  if (row.expiresAt.getTime() <= Date.now()) throw tokenError("invalid_grant", "Authorization code expired");
  if (row.clientId !== params.clientId) throw tokenError("invalid_grant", "Client mismatch");
  if (row.redirectUri !== params.redirectUri) throw tokenError("invalid_grant", "redirect_uri mismatch");
  if (row.resource && params.resource && row.resource !== params.resource) {
    throw tokenError("invalid_target", "resource does not match the authorization request");
  }
  const expectedChallenge = await sha256Base64Url(params.codeVerifier);
  if (!timingSafeEqualString(expectedChallenge, row.codeChallenge)) {
    throw tokenError("invalid_grant", "PKCE verification failed");
  }
  const claimed = await db
    .update(oauthAuthorizationCodes)
    .set({ usedAt: new Date() })
    .where(and(eq(oauthAuthorizationCodes.id, row.id), isNull(oauthAuthorizationCodes.usedAt)))
    .returning();
  if (claimed.length === 0) throw tokenError("invalid_grant", "Authorization code was already used");
  return issueTokens(db, {
    clientId: row.clientId,
    userId: row.userId,
    organizationId: row.organizationId,
    agentId: row.agentId,
    scopes: parseArray(row.scopes),
    resource: row.resource,
  });
}

export async function refreshOAuthAccessToken(
  db: SystemsDb,
  params: { refreshToken: string; clientId: string; scopes?: readonly string[] },
): Promise<TokenResponse> {
  const tokenHash = await sha256Hex(params.refreshToken);
  const [row] = await db
    .select()
    .from(oauthRefreshTokens)
    .where(eq(oauthRefreshTokens.tokenHash, tokenHash))
    .limit(1);
  if (!row || row.revokedAt) throw tokenError("invalid_grant", "Refresh token is invalid or revoked");
  if (row.expiresAt.getTime() <= Date.now()) throw tokenError("invalid_grant", "Refresh token expired");
  if (row.clientId !== params.clientId) throw tokenError("invalid_grant", "Client mismatch");
  const original = parseArray(row.scopes);
  let scopes = original;
  if (params.scopes && params.scopes.length > 0) {
    const requested = normalizeRequestedScopes(params.scopes, original);
    scopes = requested;
  }
  const rotated = await db
    .update(oauthRefreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(oauthRefreshTokens.id, row.id), isNull(oauthRefreshTokens.revokedAt)))
    .returning();
  if (rotated.length === 0) throw tokenError("invalid_grant", "Refresh token was already rotated");
  return issueTokens(db, {
    clientId: row.clientId,
    userId: row.userId,
    organizationId: row.organizationId,
    agentId: row.agentId,
    scopes,
    resource: row.resource,
    rotatedFrom: row.id,
  });
}

export async function revokeOAuthToken(db: SystemsDb, token: string): Promise<{ revoked: boolean }> {
  const hash = await sha256Hex(token);
  const now = new Date();
  const access = await db
    .update(oauthAccessTokens)
    .set({ revokedAt: now })
    .where(and(eq(oauthAccessTokens.tokenHash, hash), isNull(oauthAccessTokens.revokedAt)))
    .returning();
  if (access.length > 0) return { revoked: true };
  const refresh = await db
    .update(oauthRefreshTokens)
    .set({ revokedAt: now })
    .where(and(eq(oauthRefreshTokens.tokenHash, hash), isNull(oauthRefreshTokens.revokedAt)))
    .returning();
  return { revoked: refresh.length > 0 };
}

export interface OAuthAuthResult {
  tokenId: string;
  clientId: string;
  scopes: string[];
  resource: string | null;
  session: Session;
  agent: AgentPrincipal | null;
}

/** Resolves a bearer access token into a restricted session bound to resource/audience. */
export async function authenticateOAuthAccessToken(
  db: SystemsDb,
  rawToken: string,
  options: { resource?: string | null } = {},
): Promise<OAuthAuthResult | null> {
  const trimmed = rawToken.trim();
  if (!trimmed.startsWith("nvo_at_")) return null;
  const hash = await sha256Hex(trimmed);
  const [row] = await db
    .select()
    .from(oauthAccessTokens)
    .where(eq(oauthAccessTokens.tokenHash, hash))
    .limit(1);
  if (!row || row.revokedAt) return null;
  if (row.expiresAt.getTime() <= Date.now()) return null;
  if (options.resource && row.resource && row.resource !== options.resource) return null;
  const [user] = await db.select().from(users).where(eq(users.id, row.userId)).limit(1);
  if (!user || user.banned) return null;
  const [org] = await db.select().from(organizations).where(eq(organizations.id, row.organizationId)).limit(1);
  if (!org) return null;
  const access = await getOrgAccess(db, row.organizationId, row.userId);
  if (!access) return null;
  const scopes = parseArray(row.scopes);
  const effective = await computeEffectivePermissions(db, {
    organizationId: row.organizationId,
    userId: row.userId,
    scopes,
    agentId: row.agentId,
  });
  if (row.agentId && !effective.agent) return null;
  await db.update(oauthAccessTokens).set({ lastUsedAt: new Date() }).where(eq(oauthAccessTokens.id, row.id));
  const session: Session = {
    user: { id: user.id, email: user.email, name: user.name, image: user.image },
    orgId: org.id,
    org: {
      id: org.id,
      name: org.name,
      slug: org.slug,
      isPersonal: org.id.startsWith("org_personal_"),
      role: access.membership.role,
    },
    roles: parseRoles(access.membership.role),
    permissions: effective.permissions,
    authMethod: "oauth",
    scopes,
    agent: effective.agent ?? undefined,
    platformRole: user.role ?? "user",
  };
  return { tokenId: row.id, clientId: row.clientId, scopes, resource: row.resource, session, agent: effective.agent };
}

/** Convenience: resolve either an OAuth access token or an API key from a bearer header. */
export async function authenticateBearerCredential(
  db: SystemsDb,
  rawToken: string,
  options: { resource?: string | null } = {},
): Promise<{ session: Session; scopes: string[]; agent: AgentPrincipal | null; apiKeyId?: string } | null> {
  if (rawToken.startsWith("nvo_at_")) {
    const result = await authenticateOAuthAccessToken(db, rawToken, options);
    if (!result) return null;
    return { session: result.session, scopes: result.scopes, agent: result.agent };
  }
  if (rawToken.startsWith("nvk_")) {
    const result = await authenticateApiKey(db, rawToken);
    if (!result) return null;
    return {
      session: result.session,
      scopes: result.apiKey.scopes,
      agent: result.agent,
      apiKeyId: result.apiKey.id,
    };
  }
  return null;
}

export function authorizationServerMetadata(issuer: string, scopesSupported: readonly string[] = OAUTH_SCOPES) {
  const cleanIssuer = issuer.replace(/\/$/, "");
  return {
    issuer: cleanIssuer,
    authorization_endpoint: `${cleanIssuer}/oauth/authorize`,
    token_endpoint: `${cleanIssuer}/oauth/token`,
    registration_endpoint: `${cleanIssuer}/oauth/register`,
    revocation_endpoint: `${cleanIssuer}/oauth/revoke`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: [...scopesSupported],
  };
}

export function protectedResourceMetadata(resource: string, authorizationServers: readonly string[], scopesSupported: readonly string[] = OAUTH_SCOPES) {
  return {
    resource,
    authorization_servers: [...authorizationServers],
    bearer_methods_supported: ["header"],
    scopes_supported: [...scopesSupported],
  };
}
