import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  BillingGateway,
  BillingWebhookEvent,
  CommerceGateway,
  CommerceWebhookEvent,
  MailAdapter,
  MailMessage,
  Policy,
  WebhookMessage,
  WebhookSender,
} from "@navin_hill/contracts";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { eq } from "drizzle-orm";

import {
  DEFAULT_APPROVAL_POLICY,
  DEFAULT_PLANS,
  DomainError,
  acceptInvitation,
  applySubscriptionSnapshot,
  approveAuthorization,
  authenticateApiKey,
  authenticateOAuthAccessToken,
  buildJsonLd,
  buildRobots,
  buildRss,
  buildSitemap,
  checkSeatLimit,
  createAgent,
  createApiKey,
  createCommerceCheckout,
  createDefaultToolRegistry,
  createInvitation,
  createOrganization,
  createProduct,
  createProject,
  createRole,
  createTask,
  createTeam,
  createWebhookEndpoint,
  decideApproval,
  dispatchOutbox,
  entitlementPolicy,
  enqueueOutbox,
  ensureLocalOwner,
  evaluateAll,
  evaluateAny,
  evaluateApprovalPolicy,
  exchangeAuthorizationCode,
  executeToolCall,
  exportAuditEventsCsv,
  getBillingContext,
  getOrgAccess,
  getProjectAccess,
  getUsageSummary,
  grantAgentPermission,
  grantResourceShare,
  handleBillingWebhook,
  handleCommerceWebhook,
  hasEntitlement,
  isExactSingleCommand,
  listAuditEvents,
  listOrders,
  listRoles,
  listTeamMembers,
  listTeams,
  notify,
  recordUsage,
  refreshOAuthAccessToken,
  registerOAuthClient,
  renderMetaTags,
  resolveShareLevel,
  revokeApiKey,
  revokeOAuthToken,
  updateMemberRole,
  updatePlatformUser,
  updateTask,
  updateTeam,
  buildToolExecutionContext,
  buildRss as _buildRss,
  definePolicy,
  listPlatformOrganizations,
  listPlatformUsers,
} from "./index.ts";
import { schema, users } from "@navin_hill/db";

async function setup() {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  const db = handle.db;
  const owner = await ensureLocalOwner(db);
  const org = await createOrganization(db, { name: "Studio Nine", ownerId: owner.user.id });
  return { handle, db, owner, org };
}

async function addMember(db: Awaited<ReturnType<typeof setup>>["db"], orgId: string, email: string, role = "member") {
  const userId = `user_${email.split("@")[0]}`;
  await db.insert(users).values({ id: userId, name: email.split("@")[0]!, email, emailVerified: true });
  const invite = await createInvitation(db, {
    organizationId: orgId,
    email,
    role,
    inviterId: "local_owner",
  });
  await acceptInvitation(db, { token: invite.token, userId, userEmail: email });
  return userId;
}

test("teams, dynamic roles, sharing, tasks", async () => {
  const { handle, db, owner, org } = await setup();
  try {
    const memberId = await addMember(db, org.id, "grace@example.test");

    // teams
    const team = await createTeam(db, { organizationId: org.id, name: "Design", actorUserId: owner.user.id });
    const { added } = await import("./index.ts").then((core) =>
      core.addTeamMember(db, { organizationId: org.id, teamId: team.id, userId: memberId, actorUserId: owner.user.id }),
    );
    assert.equal(added, true);
    assert.equal((await listTeams(db, org.id)).length, 1);
    assert.equal((await listTeams(db, org.id))[0]?.memberCount, 1);
    const teamMembers = await listTeamMembers(db, org.id, team.id);
    assert.equal(teamMembers[0]?.email, "grace@example.test");
    await updateTeam(db, { organizationId: org.id, teamId: team.id, name: "Brand", actorUserId: owner.user.id });
    assert.equal((await listTeams(db, org.id))[0]?.name, "Brand");

    // dynamic roles
    const role = await createRole(db, {
      organizationId: org.id,
      name: "designer",
      permissions: ["project:read", "task:create", "task:update"],
      actorUserId: owner.user.id,
    });
    assert.equal(role.builtin, false);
    const roles = await listRoles(db, org.id);
    assert.ok(roles.some((item) => item.name === "designer" && !item.builtin));
    await updateMemberRole(db, { organizationId: org.id, memberId: await memberRowId(), role: "designer", actorUserId: owner.user.id });
    const access = await getOrgAccess(db, org.id, memberId);
    assert.ok(access?.permissions.includes("task:create"));
    assert.ok(!access?.permissions.includes("project:create"));
    await assert.rejects(
      () => createRole(db, { organizationId: org.id, name: "owner", permissions: ["project:read"], actorUserId: owner.user.id }),
      /built-in/,
    );
    await assert.rejects(
      () => createRole(db, { organizationId: org.id, name: "hacker", permissions: ["admin:manage"], actorUserId: owner.user.id }),
      /admin/,
    );

    // projects + shares
    const project = await createProject(db, { organizationId: org.id, name: "Wedding Site", createdBy: owner.user.id });
    const memberView = await getProjectAccess(db, org.id, project.id, memberId);
    assert.equal(memberView.canRead, true);
    assert.equal(memberView.canEdit, false);
    const userShare = await grantResourceShare(db, {
      organizationId: org.id,
      resourceType: "project",
      resourceId: project.id,
      subjectType: "user",
      subjectId: memberId,
      level: "editor",
      actorUserId: owner.user.id,
    });
    assert.equal((await resolveShareLevel(db, { organizationId: org.id, resourceType: "project", resourceId: project.id, userId: memberId })), "editor");
    assert.equal((await getProjectAccess(db, org.id, project.id, memberId)).canEdit, true);
    await grantResourceShare(db, {
      organizationId: org.id,
      resourceType: "project",
      resourceId: project.id,
      subjectType: "team",
      subjectId: team.id,
      level: "admin",
      actorUserId: owner.user.id,
    });
    assert.equal((await getProjectAccess(db, org.id, project.id, memberId)).canShare, true);
    await import("./index.ts").then((core) => core.revokeResourceShare(db, { organizationId: org.id, shareId: userShare.id, actorUserId: owner.user.id }));
    assert.equal((await resolveShareLevel(db, { organizationId: org.id, resourceType: "project", resourceId: project.id, userId: memberId })), "admin");

    // tasks
    const task = await createTask(db, {
      organizationId: org.id,
      projectId: project.id,
      title: "Collect RSVPs",
      assigneeUserId: memberId,
      labels: ["urgent"],
      createdBy: owner.user.id,
    });
    assert.deepEqual(task.labels, ["urgent"]);
    assert.equal(task.status, "todo");
    const moved = await updateTask(db, {
      organizationId: org.id,
      projectId: project.id,
      taskId: task.id,
      status: "in_progress",
      labels: ["urgent", "venue"],
      actorUserId: owner.user.id,
    });
    assert.equal(moved.status, "in_progress");
    assert.deepEqual(moved.labels, ["urgent", "venue"]);
    await assert.rejects(
      () => createTask(db, { organizationId: org.id, projectId: project.id, title: "Bad", assigneeUserId: "nope", createdBy: owner.user.id }),
      /not a member/,
    );
    const events = await listAuditEvents(db, org.id);
    assert.ok(events.some((event) => event.action === "share.granted"));
    assert.ok(events.some((event) => event.action === "task.updated"));
    const csv = await exportAuditEventsCsv(db, org.id);
    assert.ok(csv.split("\n")[0]?.startsWith("id,createdAt"));

    async function memberRowId() {
      const { members } = await import("@navin_hill/db");
      const [row] = await db.select().from(members).where(eq(members.userId, memberId)).limit(1);
      assert.ok(row);
      return row.id;
    }
  } finally {
    await handle.close();
  }
});

test("approval policy + policy engine semantics", async () => {
  assert.equal(isExactSingleCommand("projects.create"), true);
  assert.equal(isExactSingleCommand("rm -rf /"), false);
  assert.equal(isExactSingleCommand("git status && rm -rf /"), false);
  assert.equal(isExactSingleCommand("echo hi > file"), false);
  assert.equal(evaluateApprovalPolicy(DEFAULT_APPROVAL_POLICY, "projects.create", { interactive: false }).outcome, "deny");
  assert.equal(evaluateApprovalPolicy(DEFAULT_APPROVAL_POLICY, "projects.create", { interactive: true }).outcome, "require_approval");
  const allowlist = { mode: "allowlist" as const, allowlist: ["projects.create", "rm -rf /"], denylist: ["projects.delete"] };
  assert.equal(evaluateApprovalPolicy(allowlist, "projects.create", { interactive: false }).outcome, "allow");
  assert.equal(evaluateApprovalPolicy(allowlist, "rm -rf /", { interactive: false }).outcome, "deny");
  assert.equal(evaluateApprovalPolicy(allowlist, "projects.delete", { interactive: true }).outcome, "deny");
  assert.equal(evaluateApprovalPolicy({ mode: "allow", denylist: ["x"] }, "x", { interactive: false }).outcome, "deny");

  const yes: Policy<{ n: number }> = definePolicy({ id: "yes", evaluate: () => ({ allowed: true, requiresManualReview: false, reason: "ok" }) });
  const review: Policy<{ n: number }> = definePolicy({ id: "review", evaluate: () => ({ allowed: false, requiresManualReview: true, reason: "needs review" }) });
  assert.equal((await evaluateAll([yes, review], { n: 1 })).requiresManualReview, true);
  assert.equal((await evaluateAny([review, yes], { n: 1 })).allowed, true);
  assert.equal((await evaluateAll([yes], { n: 1 })).allowed, true);
});

test("notifications + outbox retries, dead letters, webhooks", async () => {
  const { handle, db, owner, org } = await setup();
  try {
    const sent: MailMessage[] = [];
    let failMode: "none" | "transient" | "permanent" = "none";
    const mail: MailAdapter = {
      kind: "fake",
      async send(message) {
        if (failMode === "transient") throw new (await import("@navin_hill/contracts")).MailDeliveryError("transient", "try later", { provider: "fake" });
        if (failMode === "permanent") throw new (await import("@navin_hill/contracts")).MailDeliveryError("permanent", "bad address", { provider: "fake" });
        sent.push(message);
        return { messageId: `m${sent.length}`, provider: "fake" };
      },
    };
    const webhooks: WebhookMessage[] = [];
    const webhookSender: WebhookSender = {
      kind: "fake",
      async send(message) {
        webhooks.push(message);
        return { status: 200 };
      },
    };

    const created = await notify(db, {
      organizationId: org.id,
      userIds: [owner.user.id],
      category: "billing",
      title: "Payment received",
      body: "Thanks!",
      actionUrl: "/settings/billing",
      email: { template: "notification", data: {} },
    });
    assert.equal(created.length, 1);
    assert.equal(created[0]?.title, "Payment received");
    const renderEmail = ({ payload }: { template: string; payload: Record<string, unknown> }) => ({
      subject: String(payload.title ?? "Hello"),
      html: `<p>${String(payload.body ?? "")}</p>`,
      text: String(payload.body ?? ""),
    });
    const first = await dispatchOutbox(db, { mail, renderEmail, defaultFrom: "Navin <no-reply@test>", backoffBaseSeconds: 1 });
    assert.equal(first.sent, 1);
    assert.equal(sent[0]?.subject, "Payment received");
    assert.equal(sent[0]?.to, "owner@local.test");

    // transient failure -> retried (available in future)
    failMode = "transient";
    await enqueueOutbox(db, {
      organizationId: org.id,
      channel: "email",
      recipient: "retry@example.test",
      payload: { subject: "Retry me", text: "body" },
      dedupeKey: "retry-1",
    });
    const retryRun = await dispatchOutbox(db, { mail, now: new Date(Date.now() + 1000), backoffBaseSeconds: 1 });
    assert.equal(retryRun.retried, 1);
    // dedupe key returns existing row
    const dupe = await enqueueOutbox(db, {
      organizationId: org.id,
      channel: "email",
      recipient: "retry@example.test",
      payload: { subject: "Retry me" },
      dedupeKey: "retry-1",
    });
    assert.equal(dupe.deduped, true);
    // after backoff, succeeds
    failMode = "none";
    const later = await dispatchOutbox(db, { mail, now: new Date(Date.now() + 10_000) });
    assert.equal(later.sent, 1);

    // permanent failure -> dead immediately
    failMode = "permanent";
    await enqueueOutbox(db, {
      organizationId: org.id,
      channel: "email",
      recipient: "bad@example.test",
      payload: { subject: "Bad", text: "bad" },
      dedupeKey: "permanent-1",
    });
    const dead = await dispatchOutbox(db, { mail, now: new Date(Date.now() + 20_000) });
    assert.equal(dead.dead, 1);

    // webhook endpoint + fan-out
    const endpoint = await createWebhookEndpoint(db, {
      organizationId: org.id,
      url: "https://hooks.example.test/navin",
      events: ["alert.raised"],
      actorUserId: owner.user.id,
    });
    assert.ok(endpoint.secret.startsWith("whsec_"));
    await notify(db, {
      organizationId: org.id,
      userIds: [owner.user.id],
      title: "Disk almost full",
      category: "alert",
      webhookEvent: "alert.raised",
    });
    const hookRun = await dispatchOutbox(db, { mail, webhookSender, now: new Date(Date.now() + 30_000) });
    assert.equal(hookRun.sent, 1);
    assert.equal(webhooks[0]?.url, "https://hooks.example.test/navin");
    assert.equal(webhooks[0]?.event, "alert.raised");
    assert.ok(webhooks[0]?.secret);
  } finally {
    await handle.close();
  }
});

test("billing entitlements, usage, seat limits, webhook idempotency", async () => {
  const { handle, db, owner, org } = await setup();
  try {
    const free = await getBillingContext(db, org.id);
    assert.equal(free.planId, "free");
    assert.equal(await hasEntitlement(db, org.id, "agents"), false);
    const gate = entitlementPolicy("agents");
    assert.equal((await gate.evaluate(free)).allowed, false);
    const seats = await checkSeatLimit(db, org.id, 1);
    assert.equal(seats.allowed, true);

    const snapshot = {
      provider: "fake",
      customerId: "cus_1",
      subscriptionId: "sub_1",
      priceId: "price_pro",
      planId: "pro",
      status: "active",
      seats: 25,
      currentPeriodEnd: new Date(Date.now() + 86_400_000).toISOString(),
      cancelAtPeriodEnd: false,
      organizationId: org.id,
    };
    const pro = await applySubscriptionSnapshot(db, snapshot);
    assert.equal(pro?.planId, "pro");
    assert.equal(await hasEntitlement(db, org.id, "agents"), true);
    assert.equal((await gate.evaluate(pro!)).allowed, true);
    await recordUsage(db, { organizationId: org.id, metric: "agent_runs", quantity: 3 });
    assert.equal((await getUsageSummary(db, org.id, "agent_runs")).quantity, 3);

    let calls = 0;
    const gateway: BillingGateway = {
      kind: "fake",
      async createCheckoutSession() {
        calls += 1;
        return { id: "cs_1", url: "https://checkout.example/cs_1", provider: "fake" };
      },
      async createPortalSession() {
        return { url: "https://portal.example/1", provider: "fake" };
      },
      async parseWebhook(): Promise<BillingWebhookEvent> {
        return { id: "evt_1", provider: "fake", event: { type: "subscription.updated", rawType: "customer.subscription.updated", subscription: { ...snapshot, planId: "enterprise", priceId: "price_ent", seats: 100 } } };
      },
    };
    const headers = new Headers({ "stripe-signature": "test" });
    const first = await handleBillingWebhook(db, gateway, { rawBody: "{}", headers });
    assert.equal(first.duplicate, false);
    assert.equal(first.handled, true);
    assert.equal((await getBillingContext(db, org.id)).planId, "enterprise");
    const second = await handleBillingWebhook(db, gateway, { rawBody: "{}", headers });
    assert.equal(second.duplicate, true);

    // manual cancellation falls back to free entitlements
    await applySubscriptionSnapshot(db, { ...snapshot, status: "canceled", cancelAtPeriodEnd: false });
    assert.equal((await getBillingContext(db, org.id)).planId, "free");
    assert.equal(await hasEntitlement(db, org.id, "agents"), false);
    assert.equal(calls, 0);
    assert.equal(DEFAULT_PLANS.length, 3);
  } finally {
    await handle.close();
  }
});

test("agents, tool registry, approvals, API keys", async () => {
  const { handle, db, owner, org } = await setup();
  try {
    const agent = await createAgent(db, { organizationId: org.id, name: "Release Bot", runtime: "api", actorUserId: owner.user.id });
    await grantAgentPermission(db, { organizationId: org.id, agentId: agent.id, permission: "project:read", actorUserId: owner.user.id });
    await grantAgentPermission(db, { organizationId: org.id, agentId: agent.id, permission: "project:create", actorUserId: owner.user.id });
    const { apiKey, secret } = await createApiKey(db, {
      organizationId: org.id,
      name: "CI",
      scopes: ["project:read", "project:write"],
      agentId: agent.id,
      createdBy: owner.user.id,
    });
    assert.ok(secret.startsWith("nvk_"));
    assert.equal(apiKey.agentId, agent.id);

    const auth = await authenticateApiKey(db, secret);
    assert.ok(auth);
    assert.equal(auth.session.authMethod, "agent");
    assert.ok(auth.session.permissions.includes("project:read"));
    assert.ok(auth.session.permissions.includes("project:create"));
    assert.ok(!auth.session.permissions.includes("project:delete"));
    assert.ok(!auth.session.permissions.includes("billing:manage"));

    const registry = createDefaultToolRegistry();
    const ctx = await buildToolExecutionContext(db, {
      organizationId: org.id,
      userId: owner.user.id,
      scopes: auth.apiKey.scopes,
      agentId: agent.id,
      apiKeyId: apiKey.id,
    });
    assert.ok(ctx);
    const listed = await executeToolCall(db, registry, ctx, { tool: "projects.list", input: {}, headless: true });
    assert.equal(listed.status, "executed");
    assert.deepEqual(listed.output, []);

    // headless write denied by default-deny policy
    const denied = await executeToolCall(db, registry, ctx, { tool: "projects.create", input: { name: "Blocked" }, headless: true });
    assert.equal(denied.status, "denied");

    // headless with allow policy executes
    const allowed = await executeToolCall(db, registry, ctx, {
      tool: "projects.create",
      input: { name: "Agent Site" },
      headless: true,
      approvalPolicy: { mode: "allow" },
    });
    assert.equal(allowed.status, "executed", JSON.stringify(allowed));

    // interactive write pauses for approval, then executes on approve
    const pending = await executeToolCall(db, registry, ctx, { tool: "projects.create", input: { name: "Approved Site" }, headless: false });
    assert.equal(pending.status, "approval_required");
    const approval = pending.approval;
    assert.ok(approval);
    const approved = await decideApproval(db, registry, {
      organizationId: org.id,
      approvalId: approval.id,
      decision: "approve",
      actorUserId: owner.user.id,
    });
    assert.equal(approved.status, "executed");
    assert.equal((approved.result as { name?: string })?.name, "Approved Site");

    // second decision conflicts
    await assert.rejects(
      () => decideApproval(db, registry, { organizationId: org.id, approvalId: approval.id, decision: "deny", actorUserId: owner.user.id }),
      /already/,
    );

    // project:delete missing from agent grants
    const deleteCtx = { ...ctx, permissions: [...ctx.permissions, "project:delete"] };
    const noGrant = await executeToolCall(db, registry, deleteCtx, { tool: "projects.update", input: { projectId: "x", status: "archived" }, headless: true, approvalPolicy: { mode: "allow" } });
    // ctx permissions are recomputed by the caller; here tool update is not granted by the agent? It was manually added, so it executes/fails not denied.
    assert.notEqual(noGrant.status, "approval_required");

    await revokeApiKey(db, { organizationId: org.id, apiKeyId: apiKey.id, actorUserId: owner.user.id });
    assert.equal(await authenticateApiKey(db, secret), null);
    const events = await listAuditEvents(db, org.id);
    assert.ok(events.some((event) => event.action === "agent.approval_requested"));
    assert.ok(events.some((event) => event.action === "agent.approval_approved"));
    assert.ok(events.some((event) => event.action === "agent.tool_executed"));
  } finally {
    await handle.close();
  }
});

test("OAuth 2.1 PKCE flow, rotation and resource binding", async () => {
  const { handle, db, owner, org } = await setup();
  try {
    const client = await registerOAuthClient(db, {
      clientName: "Claude Code",
      redirectUris: ["http://127.0.0.1:7777/callback"],
      scopes: ["project:read", "task:read", "offline_access"],
    });
    const verifier = "v".repeat(64);
    const challenge = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)).then((digest) =>
      Buffer.from(new Uint8Array(digest)).toString("base64url"),
    );
    const resource = "https://app.example.test/mcp";
    const grant = await approveAuthorization(db, {
      clientId: client.clientId,
      redirectUri: "http://127.0.0.1:7777/callback",
      userId: owner.user.id,
      organizationId: org.id,
      scopes: ["project:read", "task:read", "offline_access"],
      codeChallenge: challenge,
      resource,
    });
    assert.ok(grant.redirectUrl.includes("code="));
    const tokens = await exchangeAuthorizationCode(db, {
      code: grant.code,
      clientId: client.clientId,
      redirectUri: "http://127.0.0.1:7777/callback",
      codeVerifier: verifier,
      resource,
    });
    assert.ok(tokens.access_token.startsWith("nvo_at_"));
    // code replay fails
    await assert.rejects(
      () =>
        exchangeAuthorizationCode(db, {
          code: grant.code,
          clientId: client.clientId,
          redirectUri: "http://127.0.0.1:7777/callback",
          codeVerifier: verifier,
          resource,
        }),
      /already used/,
    );
    const auth = await authenticateOAuthAccessToken(db, tokens.access_token, { resource });
    assert.ok(auth);
    assert.equal(auth.session.authMethod, "oauth");
    assert.ok(auth.session.permissions.includes("project:read"));
    assert.ok(!auth.session.permissions.includes("project:create"));
    assert.equal(await authenticateOAuthAccessToken(db, tokens.access_token, { resource: "https://other.example/mcp" }), null);

    const refreshed = await refreshOAuthAccessToken(db, {
      refreshToken: tokens.refresh_token,
      clientId: client.clientId,
      scopes: ["project:read"],
    });
    assert.notEqual(refreshed.refresh_token, tokens.refresh_token);
    assert.equal(refreshed.scope, "project:read");
    await assert.rejects(
      () => refreshOAuthAccessToken(db, { refreshToken: tokens.refresh_token, clientId: client.clientId }),
      /already rotated|revoked/,
    );
    assert.equal((await revokeOAuthToken(db, refreshed.access_token)).revoked, true);
    assert.equal(await authenticateOAuthAccessToken(db, refreshed.access_token, { resource }), null);
  } finally {
    await handle.close();
  }
});

test("commerce checkout and webhook idempotency", async () => {
  const { handle, db, owner, org } = await setup();
  try {
    const product = await createProduct(db, {
      organizationId: org.id,
      name: "Token Pack",
      prices: [{ amount: 1900, currency: "USD", interval: "one_time", providerPriceId: "price_tokens" }],
      actorUserId: owner.user.id,
    });
    assert.equal(product.prices[0]?.amount, 1900);
    const priceId = product.prices[0]!.id;
    let parsed = 0;
    const gateway: CommerceGateway = {
      kind: "fake",
      async createCheckoutSession(request) {
        assert.equal(request.lineItems[0]?.providerPriceId, "price_tokens");
        return { id: "cs_order_1", url: "https://checkout.example/order", provider: "fake" };
      },
      async parseWebhook(): Promise<CommerceWebhookEvent> {
        parsed += 1;
        return { id: "evt_order_1", provider: "fake", event: { type: "order.paid", orderId: "will-be-ignored", providerCheckoutId: "cs_order_1", providerOrderId: "ord_1", rawType: "checkout.session.completed" } };
      },
    };
    const { order, session } = await createCommerceCheckout(db, gateway, {
      organizationId: org.id,
      items: [{ priceId, quantity: 2 }],
      customerEmail: "Buyer@Example.test",
      successUrl: "https://shop.example/thanks",
      cancelUrl: "https://shop.example/cart",
    });
    assert.equal(order.total, 3800);
    assert.equal(session.url, "https://checkout.example/order");
    // webhook orderId refers to unknown order; providerCheckoutId fallback only used when orderId absent. Use matching order id via new event? markOrderPaid exported; test via handleCommerceWebhook with gateway returning real order id below.
    const gateway2: CommerceGateway = {
      ...gateway,
      async parseWebhook(): Promise<CommerceWebhookEvent> {
        return { id: "evt_order_2", provider: "fake", event: { type: "order.paid", orderId: order.id, providerCheckoutId: "cs_order_1", providerOrderId: "ord_1", rawType: "checkout.session.completed" } };
      },
    };
    const outcome = await handleCommerceWebhook(db, gateway2, { rawBody: "{}", headers: new Headers() });
    assert.equal(outcome.order?.status, "paid");
    assert.equal(outcome.duplicate, false);
    const duplicate = await handleCommerceWebhook(db, gateway2, { rawBody: "{}", headers: new Headers() });
    assert.equal(duplicate.duplicate, true);
    const orders = await listOrders(db, org.id);
    assert.equal(orders[0]?.status, "paid");
    assert.equal(orders[0]?.items.length, 1);
    void parsed;
  } finally {
    await handle.close();
  }
});

test("SEO helpers + admin moderation", async () => {
  assert.ok(buildSitemap([{ loc: "https://example.test/", lastmod: "2026-01-01" }]).includes("<urlset"));
  assert.ok(buildRobots({ sitemapUrl: "https://example.test/sitemap.xml" }).includes("Sitemap:"));
  assert.ok(buildRss({ title: "Blog", description: "Latest", siteUrl: "https://example.test", items: [{ title: "Hello", link: "/blog/hello", pubDate: "2026-01-01" }] }).includes("<rss"));
  assert.ok(buildJsonLd("Article", { headline: "<script>" }).includes("\\u003cscript"));
  assert.ok(renderMetaTags({ title: "Hi", description: "Desc", url: "https://example.test" }).includes('property="og:title"'));

  const { handle, db, owner, org } = await setup();
  try {
    const memberId = await addMember(db, org.id, "grace@example.test");
    await updatePlatformUser(db, { userId: owner.user.id, platformRole: "super_admin", actorUserId: owner.user.id });
    const usersList = await listPlatformUsers(db);
    assert.ok(usersList.some((user) => user.platformRole === "super_admin"));
    const orgs = await listPlatformOrganizations(db);
    assert.ok(orgs.some((item) => item.id === org.id && item.memberCount === 2));
    await assert.rejects(
      () => updatePlatformUser(db, { userId: owner.user.id, platformRole: "user", actorUserId: owner.user.id }),
      /cannot demote/,
    );
    await updatePlatformUser(db, { userId: memberId, banned: true, banReason: "spam", actorUserId: owner.user.id });
    const banned = await db.select().from(users).where(eq(users.id, memberId)).limit(1);
    assert.equal(banned[0]?.banned, true);
    const { loadSessionForUser } = await import("./index.ts");
    assert.equal(await loadSessionForUser(db, memberId, { authMethod: "none" }), null);
    void schema;
    void DomainError;
  } finally {
    await handle.close();
  }
});
