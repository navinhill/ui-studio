import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import {
  createOrganization,
  createRole,
  findUserById,
  getMembership,
} from "@navin_hill/core";
import { type SystemsDb, members, users } from "@navin_hill/db";
import { type PgliteHandle, createPgliteDb } from "@navin_hill/db-pglite";
import { type JWTPayload, SignJWT, exportJWK, exportSPKI, generateKeyPair } from "jose";

import { createOidcAuth } from "./index.ts";

const ISSUER = "https://issuer.test";
const AUDIENCE = "studio";
const LOCAL_SECRET = "local-dev-secret-that-is-long-enough-for-hs256";
const encoder = new TextEncoder();

let handle: PgliteHandle;
let db: SystemsDb;

before(async () => {
  handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  db = handle.db;
});

after(async () => {
  await handle?.close();
});

function bearerRequest(token: string | null, header = "authorization"): Request {
  const headers = new Headers();
  if (token !== null) headers.set(header, token.startsWith("Bearer ") || token.startsWith("bearer ") ? token : `Bearer ${token}`);
  return new Request("http://localhost/api/me", { headers });
}

async function signHs(
  payload: JWTPayload,
  options: {
    sub?: string;
    issuer?: string;
    audience?: string;
    expiresIn?: number | string;
    secret?: string;
    header?: "authorization" | "none";
    alg?: string;
  } = {},
): Promise<string> {
  const jwt = new SignJWT(payload)
    .setProtectedHeader({ alg: options.alg ?? "HS256" })
    .setIssuer(options.issuer ?? ISSUER)
    .setAudience(options.audience ?? AUDIENCE)
    .setIssuedAt();
  if (options.sub !== undefined) jwt.setSubject(options.sub);
  if (options.header !== "none") jwt.setExpirationTime(options.expiresIn ?? "5m");
  return jwt.sign(new Uint8Array(encoder.encode(options.secret ?? LOCAL_SECRET)));
}

async function signWithKey(
  payload: JWTPayload,
  key: CryptoKey,
  alg: string,
  options: { sub?: string; issuer?: string; audience?: string; kid?: string } = {},
): Promise<string> {
  const header: { alg: string; kid?: string; typ: string } = { alg, typ: "JWT" };
  if (options.kid) header.kid = options.kid;
  const jwt = new SignJWT(payload)
    .setProtectedHeader(header)
    .setIssuer(options.issuer ?? ISSUER)
    .setAudience(options.audience ?? AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("5m");
  if (options.sub !== undefined) jwt.setSubject(options.sub);
  return jwt.sign(key);
}

async function seedUser(id: string, email: string, name: string, extra: Partial<typeof users.$inferInsert> = {}) {
  await db
    .insert(users)
    .values({ id, email, name, ...extra })
    .onConflictDoNothing();
}

async function addMemberRow(organizationId: string, userId: string, role: string, id: string) {
  await db.insert(members).values({ id, organizationId, userId, role });
}

/* -------------------------------------------------------------------------- */
/* HS256 local secret                                                          */
/* -------------------------------------------------------------------------- */

test("HS256 local secret: valid token returns a session with a personal organization", async () => {
  const auth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });
  assert.equal(auth.kind, "oidc");
  assert.equal(auth.handler, undefined);

  const token = await signHs(
    { email: "alice@example.com", name: "Alice" },
    { sub: "user-123" },
  );
  const session = await auth.getSession(bearerRequest(token));
  assert.ok(session);
  assert.equal(session.user.id, "oidc_user-123");
  assert.equal(session.user.email, "alice@example.com");
  assert.equal(session.user.name, "Alice");
  assert.equal(session.user.image, null);
  assert.equal(session.orgId, "org_personal_oidc_user-123");
  assert.ok(session.org);
  assert.equal(session.org.isPersonal, true);
  assert.equal(session.org.role, "owner");
  assert.equal(session.authMethod, "oidc");
  assert.equal(session.platformRole, "user");
  assert.deepEqual(session.roles, ["owner"]);
  assert.ok(session.permissions.includes("project:create"));

  // Case-insensitive Bearer scheme.
  const lower = await auth.getSession(bearerRequest(`bearer ${token}`));
  assert.equal(lower?.user.id, "oidc_user-123");

  // Profile updates are written on subsequent requests.
  const renamed = await signHs({ email: "alice+new@example.com", name: "Alice Renamed" }, { sub: "user-123" });
  const updated = await auth.getSession(bearerRequest(renamed));
  assert.equal(updated?.user.email, "alice+new@example.com");
  assert.equal(updated?.user.name, "Alice Renamed");
});

test("HS256: missing header, malformed tokens, wrong secret/issuer/audience/expiry and missing subject return null", async () => {
  const auth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });

  // No header / wrong scheme / non-JWT.
  assert.equal(await auth.getSession(new Request("http://localhost/api/me")), null);
  assert.equal(
    await auth.getSession(new Request("http://localhost/api/me", { headers: { authorization: "Basic dXNlcjpwYXNz" } })),
    null,
  );
  assert.equal(await auth.getSession(bearerRequest("not-a-jwt")), null);

  // Wrong signing secret.
  const wrongSecret = await signHs({ email: "x@example.com" }, { sub: "wrong-secret", secret: "another-secret-that-is-also-long-enough-32" });
  assert.equal(await auth.getSession(bearerRequest(wrongSecret)), null);

  // Wrong issuer / audience.
  const wrongIssuer = await signHs({ email: "x@example.com" }, { sub: "wrong-iss", issuer: "https://evil.test" });
  assert.equal(await auth.getSession(bearerRequest(wrongIssuer)), null);
  const wrongAudience = await signHs({ email: "x@example.com" }, { sub: "wrong-aud", audience: "other-app" });
  assert.equal(await auth.getSession(bearerRequest(wrongAudience)), null);

  // Expired beyond the 30s clock tolerance.
  const expired = await signHs(
    { email: "x@example.com" },
    { sub: "expired-user", expiresIn: Math.floor(Date.now() / 1000) - 120 },
  );
  assert.equal(await auth.getSession(bearerRequest(expired)), null);

  // Missing subject claim.
  const noSubject = await signHs({ email: "x@example.com" }, { sub: undefined });
  assert.equal(await auth.getSession(bearerRequest(noSubject)), null);

  // None of the rejected tokens created users.
  assert.equal(await findUserById(db, "oidc_wrong-secret"), null);
  assert.equal(await findUserById(db, "oidc_expired-user"), null);
});

test("HS256: missing email/name fall back to sub@oidc.local and sub already prefixed is not double-prefixed", async () => {
  const auth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });

  const plain = await auth.getSession(bearerRequest(await signHs({}, { sub: "noemail" })));
  assert.ok(plain);
  assert.equal(plain.user.id, "oidc_noemail");
  assert.equal(plain.user.email, "noemail@oidc.local");
  assert.equal(plain.user.name, "noemail@oidc.local");

  const prefixed = await auth.getSession(
    bearerRequest(await signHs({ email: "p@example.com", name: "Prefixed" }, { sub: "oidc_already" })),
  );
  assert.equal(prefixed?.user.id, "oidc_already");
  assert.equal(await findUserById(db, "oidc_oidc_already"), null);
});

/* -------------------------------------------------------------------------- */
/* RS256 / ES256 / JWKS                                                        */
/* -------------------------------------------------------------------------- */

test("static publicKey verifies RS256 (JWK and PEM) and ES256 (JWK) tokens", async () => {
  const rsa = await generateKeyPair("RS256", { extractable: true });
  const rsaJwk = await exportJWK(rsa.publicKey);
  const rsaPem = await exportSPKI(rsa.publicKey);

  const jwkAuth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, publicKey: rsaJwk });
  const rsaToken = await signWithKey({ email: "rsa@example.com", name: "RSA User" }, rsa.privateKey, "RS256", { sub: "rsa-1" });
  const rsaSession = await jwkAuth.getSession(bearerRequest(rsaToken));
  assert.equal(rsaSession?.user.id, "oidc_rsa-1");
  assert.equal(rsaSession?.user.email, "rsa@example.com");

  // PEM SPKI public key.
  const pemAuth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, publicKey: rsaPem });
  const pemSession = await pemAuth.getSession(bearerRequest(rsaToken));
  assert.equal(pemSession?.user.id, "oidc_rsa-1");

  // JWK serialized as a JSON string.
  const jsonAuth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, publicKey: JSON.stringify(rsaJwk) });
  assert.equal((await jsonAuth.getSession(bearerRequest(rsaToken)))?.user.id, "oidc_rsa-1");

  // A different RSA key must not verify.
  const otherRsa = await generateKeyPair("RS256", { extractable: true });
  const forged = await signWithKey({ email: "rsa@example.com" }, otherRsa.privateKey, "RS256", { sub: "rsa-1" });
  assert.equal(await jwkAuth.getSession(bearerRequest(forged)), null);

  // ES256 default algorithm.
  const ec = await generateKeyPair("ES256", { extractable: true });
  const ecAuth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, publicKey: await exportJWK(ec.publicKey) });
  const ecToken = await signWithKey({ email: "ec@example.com", name: "EC User" }, ec.privateKey, "ES256", { sub: "ec-1" });
  const ecSession = await ecAuth.getSession(bearerRequest(ecToken));
  assert.equal(ecSession?.user.id, "oidc_ec-1");
  assert.equal(ecSession?.user.email, "ec@example.com");
});

test("jwksUrl resolves keys through createRemoteJWKSet using global fetch", async () => {
  const rsa = await generateKeyPair("RS256", { extractable: true });
  const jwk = { ...(await exportJWK(rsa.publicKey)), kid: "kid-1", alg: "RS256", use: "sig" };
  const originalFetch = globalThis.fetch;
  const fetched: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    fetched.push(url);
    if (url === "https://issuer.test/.well-known/jwks.json") {
      return new Response(JSON.stringify({ keys: [jwk] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return originalFetch(input, init);
  }) as typeof fetch;

  try {
    const auth = createOidcAuth({
      db,
      issuer: ISSUER,
      audience: AUDIENCE,
      jwksUrl: "https://issuer.test/.well-known/jwks.json",
    });
    const token = await signWithKey({ email: "jwks@example.com", name: "JWKS User" }, rsa.privateKey, "RS256", {
      sub: "jwks-1",
      kid: "kid-1",
    });
    const session = await auth.getSession(bearerRequest(token));
    assert.equal(session?.user.id, "oidc_jwks-1");
    assert.equal(session?.user.email, "jwks@example.com");
    assert.deepEqual(fetched, ["https://issuer.test/.well-known/jwks.json"]);

    // Token signed by an unknown key is rejected.
    const other = await generateKeyPair("RS256", { extractable: true });
    const forged = await signWithKey({ email: "jwks@example.com" }, other.privateKey, "RS256", { sub: "jwks-1", kid: "kid-1" });
    assert.equal(await auth.getSession(bearerRequest(forged)), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("createOidcAuth requires jwksUrl, publicKey or localSecret", () => {
  assert.throws(
    () => createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE }),
    /jwksUrl|publicKey|localSecret/,
  );
});

/* -------------------------------------------------------------------------- */
/* Organization claims                                                         */
/* -------------------------------------------------------------------------- */

test("org claim is honoured only for organizations the user is already a member of", async () => {
  const auth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });

  await seedUser("oidc_org-user", "org-user@example.com", "Org User");
  const org = await createOrganization(db, { name: "Acme Corp", slug: "acme-corp", ownerId: "oidc_org-user" });

  // Foreign org where the OIDC user is not a member.
  await seedUser("foreign-owner", "foreign@example.com", "Foreign Owner");
  const foreignOrg = await createOrganization(db, { name: "Foreign", slug: "foreign-org", ownerId: "foreign-owner" });

  const tokenFor = (orgClaim: unknown) =>
    signHs({ email: "org-user@example.com", name: "Org User", org: orgClaim }, { sub: "org-user" });

  // By organization id.
  const byId = await auth.getSession(bearerRequest(await tokenFor(org.id)));
  assert.equal(byId?.orgId, org.id);
  assert.equal(byId?.org?.isPersonal, false);
  assert.equal(byId?.org?.slug, "acme-corp");
  assert.equal(byId?.org?.role, "owner");
  assert.deepEqual(byId?.roles, ["owner"]);

  // By organization slug.
  const bySlug = await auth.getSession(bearerRequest(await tokenFor("acme-corp")));
  assert.equal(bySlug?.orgId, org.id);

  // Object claim with id.
  const byObject = await auth.getSession(bearerRequest(await tokenFor({ id: org.id })));
  assert.equal(byObject?.orgId, org.id);

  // Non-member org claim is ignored: falls back to personal org, and no membership is created.
  const foreign = await auth.getSession(bearerRequest(await tokenFor(foreignOrg.id)));
  assert.equal(foreign?.orgId, "org_personal_oidc_org-user");
  assert.equal(foreign?.org?.isPersonal, true);
  assert.equal(await getMembership(db, foreignOrg.id, "oidc_org-user"), null);

  // Unknown org claim also falls back to personal.
  const unknown = await auth.getSession(bearerRequest(await tokenFor("no-such-org")));
  assert.equal(unknown?.orgId, "org_personal_oidc_org-user");

  // No org claim -> personal org.
  const none = await auth.getSession(bearerRequest(await tokenFor(undefined)));
  assert.equal(none?.orgId, "org_personal_oidc_org-user");
});

/* -------------------------------------------------------------------------- */
/* Role sync                                                                   */
/* -------------------------------------------------------------------------- */

test("syncRoles defaults to false and ignores the role claim", async () => {
  const auth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });

  await seedUser("roles-owner", "roles-owner@example.com", "Roles Owner");
  await seedUser("oidc_role-user", "role-user@example.com", "Role User");
  const org = await createOrganization(db, { name: "Roles Org", slug: "roles-org", ownerId: "roles-owner" });
  await addMemberRow(org.id, "oidc_role-user", "member", "mem_role_user_1");

  const token = await signHs(
    { email: "role-user@example.com", name: "Role User", org: "roles-org", roles: ["admin"] },
    { sub: "role-user" },
  );
  const session = await auth.getSession(bearerRequest(token));
  assert.equal(session?.orgId, org.id);
  assert.equal(session?.org?.role, "member");
  assert.deepEqual(session?.roles, ["member"]);
  assert.equal((await getMembership(db, org.id, "oidc_role-user"))?.role, "member");
});

test("syncRoles true updates membership to built-in and custom roles, keeping guards", async () => {
  const auth = createOidcAuth({
    db,
    issuer: ISSUER,
    audience: AUDIENCE,
    localSecret: LOCAL_SECRET,
    syncRoles: true,
  });

  await seedUser("sync-owner", "sync-owner@example.com", "Sync Owner");
  await seedUser("oidc_sync-user", "sync-user@example.com", "Sync User");
  const org = await createOrganization(db, { name: "Sync Org", slug: "sync-org", ownerId: "sync-owner" });
  await addMemberRow(org.id, "oidc_sync-user", "member", "mem_sync_user_1");
  await createRole(db, {
    organizationId: org.id,
    name: "billing",
    permissions: ["billing:read", "billing:manage"],
    actorUserId: "sync-owner",
  });

  const tokenFor = (extra: JWTPayload) =>
    signHs({ email: "sync-user@example.com", name: "Sync User", org: "sync-org", ...extra }, { sub: "sync-user" });

  // Built-in role from an array claim.
  const admin = await auth.getSession(bearerRequest(await tokenFor({ roles: ["admin"] })));
  assert.equal(admin?.orgId, org.id);
  assert.equal(admin?.org?.role, "admin");
  assert.deepEqual(admin?.roles, ["admin"]);
  assert.ok(admin?.permissions.includes("member:update"));
  assert.equal((await getMembership(db, org.id, "oidc_sync-user"))?.role, "admin");

  // Comma-separated string claim with an unknown role first: first valid role wins.
  const billing = await auth.getSession(bearerRequest(await tokenFor({ roles: "unknown-role, billing" })));
  assert.equal(billing?.org?.role, "billing");
  assert.deepEqual(billing?.roles, ["billing"]);
  assert.ok(billing?.permissions.includes("billing:manage"));
  assert.equal((await getMembership(db, org.id, "oidc_sync-user"))?.role, "billing");

  // Role claim with only unknown roles leaves the membership unchanged.
  const unknown = await auth.getSession(bearerRequest(await tokenFor({ roles: ["superuser"] })));
  assert.equal(unknown?.orgId, org.id);
  assert.equal(unknown?.org?.role, "billing");
  assert.equal((await getMembership(db, org.id, "oidc_sync-user"))?.role, "billing");

  // A token without a role claim never resets the membership to the default "member".
  const noRoles = await auth.getSession(bearerRequest(await tokenFor({})));
  assert.equal(noRoles?.org?.role, "billing");
  assert.equal((await getMembership(db, org.id, "oidc_sync-user"))?.role, "billing");

  // Back to member.
  const member = await auth.getSession(bearerRequest(await tokenFor({ roles: ["member"] })));
  assert.equal(member?.org?.role, "member");
  assert.equal((await getMembership(db, org.id, "oidc_sync-user"))?.role, "member");
});

/* -------------------------------------------------------------------------- */
/* Platform role claim + bans                                                  */
/* -------------------------------------------------------------------------- */

test("platform role claim is ignored unless trustPlatformRoleClaim is true", async () => {
  const untrusted = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });
  const tokenFor = (extra: JWTPayload) =>
    signHs({ email: "platform@example.com", name: "Platform User", ...extra }, { sub: "platform-user" });

  const ignored = await untrusted.getSession(bearerRequest(await tokenFor({ platform_role: "super_admin" })));
  assert.equal(ignored?.user.id, "oidc_platform-user");
  assert.equal(ignored?.platformRole, "user");
  assert.equal((await findUserById(db, "oidc_platform-user"))?.role, "user");

  // Org-level "admin" role claims never leak into platformRole.
  const orgAdmin = await untrusted.getSession(bearerRequest(await tokenFor({ roles: ["admin"], platformRole: "admin" })));
  assert.equal(orgAdmin?.platformRole, "user");

  const trusted = createOidcAuth({
    db,
    issuer: ISSUER,
    audience: AUDIENCE,
    localSecret: LOCAL_SECRET,
    trustPlatformRoleClaim: true,
  });

  const admin = await trusted.getSession(bearerRequest(await tokenFor({ platformRole: "admin" })));
  assert.equal(admin?.platformRole, "admin");
  assert.equal((await findUserById(db, "oidc_platform-user"))?.role, "admin");

  const superAdmin = await trusted.getSession(bearerRequest(await tokenFor({ platform_role: "super_admin" })));
  assert.equal(superAdmin?.platformRole, "super_admin");
  assert.equal((await findUserById(db, "oidc_platform-user"))?.role, "super_admin");

  // Missing or weaker claims never demote an existing platform role.
  const noClaim = await trusted.getSession(bearerRequest(await tokenFor({})));
  assert.equal(noClaim?.platformRole, "super_admin");
  const weaker = await trusted.getSession(bearerRequest(await tokenFor({ platform_role: "admin" })));
  assert.equal(weaker?.platformRole, "super_admin");
  const invalid = await trusted.getSession(bearerRequest(await tokenFor({ platform_role: "root" })));
  assert.equal(invalid?.platformRole, "super_admin");
  assert.equal((await findUserById(db, "oidc_platform-user"))?.role, "super_admin");
});

test("banned users get null sessions and the upsert does not clear the ban", async () => {
  const auth = createOidcAuth({ db, issuer: ISSUER, audience: AUDIENCE, localSecret: LOCAL_SECRET });
  await seedUser("oidc_banned-user", "banned@example.com", "Banned", { banned: true, banReason: "abuse" });

  const token = await signHs({ email: "banned+updated@example.com", name: "Banned Renamed" }, { sub: "banned-user" });
  const session = await auth.getSession(bearerRequest(token));
  assert.equal(session, null);

  const row = await findUserById(db, "oidc_banned-user");
  assert.equal(row?.banned, true);
  assert.equal(row?.name, "Banned Renamed");
});

/* -------------------------------------------------------------------------- */
/* Custom claim names and header                                               */
/* -------------------------------------------------------------------------- */

test("custom claim mapping and headerName are applied", async () => {
  const auth = createOidcAuth({
    db,
    issuer: ISSUER,
    audience: AUDIENCE,
    localSecret: LOCAL_SECRET,
    headerName: "x-oidc-token",
    trustPlatformRoleClaim: true,
    claims: {
      subject: "uid",
      email: "mail",
      name: "displayName",
      org: "tenant",
      roles: "groups",
      platformRole: "platform",
    },
  });

  await seedUser("custom-owner", "custom-owner@example.com", "Custom Owner");
  await seedUser("oidc_custom-1", "custom@example.com", "Custom User");
  const org = await createOrganization(db, { name: "Tenant Org", slug: "tenant-org", ownerId: "custom-owner" });
  await addMemberRow(org.id, "oidc_custom-1", "member", "mem_custom_1");

  const token = await signHs(
    {
      uid: "custom-1",
      mail: "custom@example.com",
      displayName: "Custom User",
      tenant: "tenant-org",
      groups: "member, billing",
      platform: "admin",
    },
    { sub: undefined },
  );

  const viaBearer = await auth.getSession(bearerRequest(token, "x-oidc-token"));
  assert.equal(viaBearer?.user.id, "oidc_custom-1");
  assert.equal(viaBearer?.user.email, "custom@example.com");
  assert.equal(viaBearer?.user.name, "Custom User");
  assert.equal(viaBearer?.orgId, org.id);
  assert.equal(viaBearer?.platformRole, "admin");

  // Bare token on the custom header also works.
  const bare = new Request("http://localhost/api/me", { headers: { "x-oidc-token": token } });
  assert.equal((await auth.getSession(bare))?.user.id, "oidc_custom-1");

  // Authorization header is ignored when headerName is customised.
  assert.equal(await auth.getSession(bearerRequest(token, "authorization")), null);

  // Missing mapped subject -> null.
  const noUid = await signHs({ mail: "x@example.com" }, { sub: "ignored-sub" });
  assert.equal(await auth.getSession(bearerRequest(noUid, "x-oidc-token")), null);
});
