import assert from "node:assert/strict";
import { test } from "node:test";

import { createBetterAuth, createBetterAuthAuthAdapter } from "@navin_hill/auth-better-auth";
import { createNoneAuth } from "@navin_hill/auth-none";
import type { AuthAdapter } from "@navin_hill/contracts";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { createNodeRuntime } from "@navin_hill/runtime-node";

import { createHttpApp } from "./index.ts";

const BASE = "http://localhost:8787";

interface Stack {
  app: ReturnType<typeof createHttpApp>;
  close(): Promise<void>;
}

async function createStack(mode: "none" | "better-auth"): Promise<Stack> {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  const runtime = createNodeRuntime({ isProduction: false, trustProxy: false });
  let auth: AuthAdapter;
  if (mode === "none") {
    auth = createNoneAuth({ db: handle.db });
  } else {
    const betterAuth = createBetterAuth({
      db: handle.db,
      secret: "test-secret-0123456789-0123456789-abcdef",
      baseURL: BASE,
      runtime,
    });
    auth = createBetterAuthAuthAdapter({ auth: betterAuth, db: handle.db });
  }
  const app = createHttpApp({ db: handle.db, auth, runtime });
  return { app, close: () => handle.close() };
}

async function call(
  app: ReturnType<typeof createHttpApp>,
  method: string,
  path: string,
  options: { body?: unknown; cookie?: string; headers?: Record<string, string> } = {},
) {
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (options.body !== undefined) headers["content-type"] = "application/json";
  if (options.cookie) headers.cookie = options.cookie;
  return app.request(BASE + path, {
    method,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

function cookieFrom(response: Response): string {
  const setCookies = response.headers.getSetCookie();
  const first = setCookies[0];
  assert.ok(first, "expected a Set-Cookie header");
  return first.split(";")[0] ?? "";
}

test("authless stack: session, orgs, projects, invitations, guards", async () => {
  const stack = await createStack("none");
  try {
    const health = await call(stack.app, "GET", "/api/health");
    assert.equal(health.status, 200);
    const healthBody = (await health.json()) as { ok: boolean; auth: string; runtime: string };
    assert.deepEqual(healthBody, { ok: true, auth: "none", runtime: "node", production: false });

    const me = await call(stack.app, "GET", "/api/me");
    assert.equal(me.status, 200);
    const meBody = (await me.json()) as {
      session: { user: { id: string }; orgId: string; permissions: string[]; authMethod: string };
      organizations: Array<{ id: string; isPersonal: boolean }>;
    };
    assert.equal(meBody.session.user.id, "local_owner");
    assert.equal(meBody.session.authMethod, "none");
    assert.equal(meBody.organizations.length, 1);
    assert.equal(meBody.organizations[0]?.isPersonal, true);
    assert.ok(meBody.session.permissions.includes("organization:delete"));

    const created = await call(stack.app, "POST", "/api/orgs", {
      body: { name: "Studio Nine", slug: "studio-nine" },
    });
    assert.equal(created.status, 201);
    const createdBody = (await created.json()) as { organization: { id: string; slug: string } };
    assert.equal(createdBody.organization.slug, "studio-nine");
    const orgId = createdBody.organization.id;

    // Activating an org works through the x-active-org-id header in authless mode.
    const activated = await call(stack.app, "POST", `/api/orgs/${orgId}/activate`);
    assert.equal(activated.status, 200);
    const meActive = await call(stack.app, "GET", "/api/me", {
      headers: { "x-active-org-id": orgId },
    });
    const meActiveBody = (await meActive.json()) as { session: { orgId: string } };
    assert.equal(meActiveBody.session.orgId, orgId);

    const projectRes = await call(stack.app, "POST", `/api/orgs/${orgId}/projects`, {
      body: { name: "Client Portal" },
    });
    assert.equal(projectRes.status, 201);
    const projects = await call(stack.app, "GET", `/api/orgs/${orgId}/projects`);
    const projectsBody = (await projects.json()) as { projects: Array<{ slug: string }> };
    assert.equal(projectsBody.projects[0]?.slug, "client-portal");

    const inviteRes = await call(stack.app, "POST", `/api/orgs/${orgId}/invitations`, {
      body: { email: "new@example.test", role: "member" },
    });
    assert.equal(inviteRes.status, 201);
    const inviteBody = (await inviteRes.json()) as { token: string; invitation: { id: string } };
    assert.ok(inviteBody.token.startsWith("inv_"));

    const invites = await call(stack.app, "GET", `/api/orgs/${orgId}/invitations`);
    const invitesBody = (await invites.json()) as { invitations: Array<{ email: string; status: string }> };
    assert.equal(invitesBody.invitations[0]?.email, "new@example.test");
    assert.equal(invitesBody.invitations[0]?.status, "pending");

    const revoked = await call(stack.app, "DELETE", `/api/orgs/${orgId}/invitations/${inviteBody.invitation.id}`);
    assert.equal(revoked.status, 200);

    const members = await call(stack.app, "GET", `/api/orgs/${orgId}/members`);
    const membersBody = (await members.json()) as { members: Array<{ id: string; role: string }> };
    assert.equal(membersBody.members.length, 1);
    const ownerMemberId = membersBody.members[0]?.id;
    assert.ok(ownerMemberId);

    // Last owner cannot be demoted.
    const demote = await call(stack.app, "PATCH", `/api/orgs/${orgId}/members/${ownerMemberId}`, {
      body: { role: "admin" },
    });
    assert.equal(demote.status, 422);

    // Non-members are refused on foreign org ids.
    const foreign = await call(stack.app, "GET", "/api/orgs/org_does_not_exist/members");
    assert.equal(foreign.status, 403);
    const foreignBody = (await foreign.json()) as { code: string; status: number };
    assert.equal(foreignBody.code, "forbidden");
    assert.equal(foreignBody.status, 403);

    const audit = await call(stack.app, "GET", `/api/orgs/${orgId}/audit`);
    const auditBody = (await audit.json()) as { events: Array<{ action: string }> };
    assert.ok(auditBody.events.some((event) => event.action === "organization.created"));

    const validation = await call(stack.app, "POST", "/api/orgs", { body: { name: "" } });
    assert.equal(validation.status, 422);
    const validationBody = (await validation.json()) as { code: string };
    assert.equal(validationBody.code, "validation");
  } finally {
    await stack.close();
  }
});

test("better-auth stack: sign-up, personal org, org switch, invite, RBAC, sign-in", async () => {
  const stack = await createStack("better-auth");
  try {
    const health = await call(stack.app, "GET", "/api/health");
    const healthBody = (await health.json()) as { auth: string };
    assert.equal(healthBody.auth, "better-auth");

    const unauth = await call(stack.app, "GET", "/api/me");
    assert.equal(unauth.status, 401);

    // Owner signs up through the Better Auth handler.
    const signUp = await call(stack.app, "POST", "/api/auth/sign-up/email", {
      body: { name: "Ada Owner", email: "ada@example.test", password: "correct-horse-1" },
    });
    assert.equal(signUp.status, 200);
    const ownerCookie = cookieFrom(signUp);

    const me = await call(stack.app, "GET", "/api/me", { cookie: ownerCookie });
    assert.equal(me.status, 200);
    const meBody = (await me.json()) as {
      session: { user: { email: string }; orgId: string; org: { isPersonal: boolean }; roles: string[]; authMethod: string };
      organizations: Array<{ id: string; isPersonal: boolean }>;
    };
    assert.equal(meBody.session.user.email, "ada@example.test");
    assert.equal(meBody.session.authMethod, "better-auth");
    assert.deepEqual(meBody.session.roles, ["owner"]);
    assert.equal(meBody.session.org?.isPersonal, true);
    assert.equal(meBody.organizations.length, 1);

    const created = await call(stack.app, "POST", "/api/orgs", {
      cookie: ownerCookie,
      body: { name: "Northwind Agency", slug: "northwind" },
    });
    assert.equal(created.status, 201);
    const orgId = ((await created.json()) as { organization: { id: string } }).organization.id;

    // Activate the new org through Better Auth (persists session.activeOrganizationId).
    const activate = await call(stack.app, "POST", `/api/orgs/${orgId}/activate`, {
      cookie: ownerCookie,
    });
    assert.equal(activate.status, 200);

    const meActive = await call(stack.app, "GET", "/api/me", { cookie: ownerCookie });
    const meActiveBody = (await meActive.json()) as { session: { orgId: string } };
    assert.equal(meActiveBody.session.orgId, orgId);

    // Invite a second user.
    const inviteRes = await call(stack.app, "POST", `/api/orgs/${orgId}/invitations`, {
      cookie: ownerCookie,
      body: { email: "grace@example.test", role: "member" },
    });
    assert.equal(inviteRes.status, 201);
    const { token } = (await inviteRes.json()) as { token: string };

    const signUp2 = await call(stack.app, "POST", "/api/auth/sign-up/email", {
      body: { name: "Grace Member", email: "grace@example.test", password: "correct-horse-2" },
    });
    assert.equal(signUp2.status, 200);
    const memberCookie = cookieFrom(signUp2);

    const preview = await call(stack.app, "GET", `/api/invites/${encodeURIComponent(token)}`, {
      cookie: memberCookie,
    });
    assert.equal(preview.status, 200);
    const previewBody = (await preview.json()) as { invitation: { valid: boolean; organizationName: string } };
    assert.equal(previewBody.invitation.valid, true);
    assert.equal(previewBody.invitation.organizationName, "Northwind Agency");

    const accepted = await call(stack.app, "POST", "/api/invites/accept", {
      cookie: memberCookie,
      body: { token },
    });
    assert.equal(accepted.status, 200);

    const memberOrgs = await call(stack.app, "GET", "/api/orgs", { cookie: memberCookie });
    const memberOrgsBody = (await memberOrgs.json()) as { organizations: Array<{ id: string; role: string }> };
    assert.ok(memberOrgsBody.organizations.some((org) => org.id === orgId && org.role === "member"));

    // Member can read members, cannot create projects.
    const members = await call(stack.app, "GET", `/api/orgs/${orgId}/members`, { cookie: memberCookie });
    assert.equal(members.status, 200);
    const membersBody = (await members.json()) as { members: Array<{ id: string; userId: string; role: string }> };
    assert.equal(membersBody.members.length, 2);
    const graceMember = membersBody.members.find((member) => member.role === "member");
    assert.ok(graceMember);

    const denied = await call(stack.app, "POST", `/api/orgs/${orgId}/projects`, {
      cookie: memberCookie,
      body: { name: "Should Fail" },
    });
    assert.equal(denied.status, 403);

    // Owner promotes Grace to admin; admin can create projects.
    const promoted = await call(stack.app, "PATCH", `/api/orgs/${orgId}/members/${graceMember.id}`, {
      cookie: ownerCookie,
      body: { role: "admin" },
    });
    assert.equal(promoted.status, 200);

    const allowed = await call(stack.app, "POST", `/api/orgs/${orgId}/projects`, {
      cookie: memberCookie,
      body: { name: "Northwind Site" },
    });
    assert.equal(allowed.status, 201);

    // Owner-only powers still refused to admin (organization:delete is owner-only).
    const activateMember = await call(stack.app, "POST", `/api/orgs/${orgId}/activate`, {
      cookie: memberCookie,
    });
    assert.equal(activateMember.status, 200);
    const adminMe = await call(stack.app, "GET", "/api/me", { cookie: memberCookie });
    const adminMeBody = (await adminMe.json()) as { session: { permissions: string[] } };
    assert.ok(adminMeBody.session.permissions.includes("project:create"));
    assert.ok(!adminMeBody.session.permissions.includes("organization:delete"));

    // Password sign-in issues a new working session.
    const signIn = await call(stack.app, "POST", "/api/auth/sign-in/email", {
      body: { email: "ada@example.test", password: "correct-horse-1" },
    });
    assert.equal(signIn.status, 200);
    const freshCookie = cookieFrom(signIn);
    const freshMe = await call(stack.app, "GET", "/api/me", { cookie: freshCookie });
    assert.equal(freshMe.status, 200);

    // Bad password is rejected.
    const badSignIn = await call(stack.app, "POST", "/api/auth/sign-in/email", {
      body: { email: "ada@example.test", password: "wrong-password" },
    });
    assert.equal(badSignIn.status, 401);
  } finally {
    await stack.close();
  }
});

test("telemetry hooks receive request/error spans and never fail responses", async () => {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  try {
    const runtime = createNodeRuntime({ isProduction: false, trustProxy: false });
    const auth = createNoneAuth({ db: handle.db });
    const requests: Array<{ requestId: string; method: string; path: string; status: number; durationMs: number }> = [];
    const errors: Array<{ requestId: string; method: string; path: string; status: number }> = [];
    const app = createHttpApp({
      db: handle.db,
      auth,
      runtime,
      telemetry: {
        onRequest: (event) => {
          requests.push(event);
          if (event.path === "/api/orgs/throw-hook/members") throw new Error("hook boom");
        },
        onError: (event) => {
          errors.push({ requestId: event.requestId, method: event.method, path: event.path, status: event.status });
        },
      },
    });

    const okRes = await call(app, "GET", "/api/health", { headers: { "x-request-id": "req-custom-123" } });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.headers.get("x-request-id"), "req-custom-123");
    assert.equal(requests[0]?.requestId, "req-custom-123");
    assert.equal(requests[0]?.status, 200);
    assert.equal(requests[0]?.path, "/api/health");

    const errRes = await call(app, "GET", "/api/orgs/throw-hook/members");
    assert.equal(errRes.status, 403);
    const generatedId = errRes.headers.get("x-request-id");
    assert.ok(generatedId && generatedId.length > 8);
    assert.equal(errors.length, 1);
    assert.equal(errors[0]?.requestId, generatedId);
    assert.equal(errors[0]?.status, 403);
    assert.equal(requests.length, 2);
  } finally {
    await handle.close();
  }
});
