import assert from "node:assert/strict";
import { test } from "node:test";

import { createNoneAuth } from "@navin_hill/auth-none";
import {
  createApiKeyAuthAdapter,
  composeAuthAdapters,
  updatePlatformUser,
} from "@navin_hill/core";
import type {
  BillingGateway,
  CommerceGateway,
  ContentAdapter,
  ContentEntry,
  ContentQuery,
  MailMessage,
  RuntimeAdapter,
} from "@navin_hill/contracts";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { createConsoleMail } from "@navin_hill/mail-console";
import { createNodeRuntime } from "@navin_hill/runtime-node";

import { createHttpApp } from "./index.ts";

const BASE = "http://localhost:8787";

function createMemoryContent(): ContentAdapter & { entries: ContentEntry[] } {
  const entries: ContentEntry[] = [];
  return {
    kind: "memory-test",
    entries,
    async get(collection, slug, options = {}) {
      const found = entries.find(
        (entry) =>
          entry.collection === collection &&
          entry.slug === slug &&
          entry.locale === (options.locale ?? "en") &&
          (entry.scope ?? "global") === (options.scope ?? "global"),
      );
      if (!found) return null;
      if (!options.includeDrafts && found.status !== "published") return null;
      return found;
    },
    async list(query: ContentQuery = {}) {
      return entries.filter((entry) => {
        if (query.collection && entry.collection !== query.collection) return false;
        if (query.slug && entry.slug !== query.slug) return false;
        if (query.locale && entry.locale !== query.locale) return false;
        if ((entry.scope ?? "global") !== (query.scope ?? "global")) return false;
        if (query.status ? entry.status !== query.status : entry.status !== "published") return false;
        return true;
      });
    },
    async put(input) {
      const now = new Date().toISOString();
      const entry: ContentEntry = {
        id: crypto.randomUUID(),
        collection: input.collection,
        slug: input.slug,
        locale: input.locale ?? "en",
        status: input.status ?? "draft",
        data: input.data,
        body: input.body ?? null,
        publishedAt: input.publishedAt ?? (input.status === "published" ? now : null),
        updatedAt: now,
        scope: input.scope ?? "global",
      };
      const index = entries.findIndex(
        (item) => item.collection === entry.collection && item.slug === entry.slug && item.locale === entry.locale && (item.scope ?? "global") === entry.scope,
      );
      if (index >= 0) entries[index] = entry;
      else entries.push(entry);
      return entry;
    },
    async remove(collection, slug, options = {}) {
      const index = entries.findIndex(
        (item) => item.collection === collection && item.slug === slug && (item.scope ?? "global") === (options.scope ?? "global"),
      );
      if (index >= 0) entries.splice(index, 1);
    },
  };
}

async function createPlatformStack() {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  const runtime: RuntimeAdapter = createNodeRuntime({ isProduction: false, trustProxy: false });
  const baseAuth = createNoneAuth({ db: handle.db });
  const auth = composeAuthAdapters(baseAuth, createApiKeyAuthAdapter(handle.db));
  const mailSink: MailMessage[] = [];
  const mail = createConsoleMail({ sink: (message) => mailSink.push(message), logger: () => {} });
  const content = createMemoryContent();
  let paidOrderId: string | null = null;
  let webhookEventId = "evt_paid_1";

  const billing: BillingGateway = {
    kind: "stripe",
    async createCheckoutSession(request) {
      return { id: "cs_test_1", url: `https://checkout.stripe.test/${request.planId}`, provider: "stripe", customerId: "cus_test_1" };
    },
    async createPortalSession() {
      return { url: "https://billing.stripe.test/portal", provider: "stripe" };
    },
    async parseWebhook() {
      return {
        id: webhookEventId,
        provider: "stripe",
        event: {
          type: "subscription.updated",
          rawType: "customer.subscription.updated",
          subscription: {
            provider: "stripe",
            customerId: "cus_test_1",
            subscriptionId: "sub_test_1",
            priceId: "price_pro",
            planId: "pro",
            status: "active",
            seats: 10,
            currentPeriodEnd: null,
            cancelAtPeriodEnd: false,
            organizationId: null,
            metadata: {},
          },
        },
      };
    },
  };
  const commerce: CommerceGateway = {
    kind: "stripe",
    async createCheckoutSession() {
      return { id: "cs_order_test", url: "https://checkout.stripe.test/order", provider: "stripe" };
    },
    async parseWebhook() {
      return {
        id: webhookEventId,
        provider: "stripe",
        event: { type: "order.paid", orderId: paidOrderId, providerCheckoutId: "cs_order_test", providerOrderId: "pi_test", rawType: "checkout.session.completed" },
      };
    },
  };
  const app = createHttpApp({
    db: handle.db,
    auth,
    runtime,
    mail,
    mailFrom: "Navin <no-reply@navin.test>",
    mailAppName: "Navin Test",
    renderEmail: ({ payload }) => ({
      subject: String(payload.title ?? "Invitation"),
      html: `<p>${String(payload.organizationName ?? "")}</p>`,
      text: "text",
    }),
    billing,
    allowManualBilling: true,
    commerce,
    content,
    contentCollections: [
      {
        name: "blog",
        routePrefix: "/blog",
        schema: { safeParse: (value: unknown) => ({ success: true as const, data: value as Record<string, unknown> }) } as never,
      },
    ],
    siteUrl: "https://app.example.test",
  });
  return {
    handle,
    app,
    mailSink,
    content,
    setPaidOrderId: (id: string) => { paidOrderId = id; },
    rotateWebhookEventId: (id: string) => { webhookEventId = id; },
  };
}

async function call(
  app: ReturnType<typeof createHttpApp>,
  method: string,
  path: string,
  options: { body?: unknown; headers?: Record<string, string>; rawBody?: string } = {},
) {
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  let body: string | undefined;
  if (options.rawBody !== undefined) {
    body = options.rawBody;
    headers["content-type"] ??= "application/json";
  } else if (options.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  return app.request(BASE + path, { method, headers, body });
}

test("route guard coverage: every org route enforces membership before body validation", async () => {
  const stack = await createPlatformStack();
  try {
    const app = stack.app;
    const orgRoutes = app.routes
      .filter((route) => route.path.startsWith("/api/orgs/:orgId"))
      .map((route) => `${route.method} ${route.path}`);
    const manifest = new Set(app.guardedRoutes.map((route) => `${route.method} ${route.path}`));
    assert.ok(orgRoutes.length > 25, `expected many org routes, got ${orgRoutes.length}`);
    for (const route of orgRoutes) {
      assert.ok(manifest.has(route), `org route is missing a permission guard: ${route}`);
    }
    for (const guarded of app.guardedRoutes) {
      if (!guarded.path.startsWith("/api/orgs/:orgId")) continue;
      const path = guarded.path.replace(":orgId", "org_foreign").replace(/:([A-Za-z0-9_]+)/g, "x");
      const response = await call(app, guarded.method, path, guarded.method === "GET" || guarded.method === "HEAD" ? {} : { body: {} });
      const allowed = guarded.path.includes(":projectId") ? [403, 404] : [403];
      assert.ok(allowed.includes(response.status), `expected 403 (or 404 for project routes) for foreign org on ${guarded.method} ${guarded.path}, got ${response.status}`);
    }
  } finally {
    await stack.handle.close();
  }
});

test("platform HTTP surface: teams, roles, projects/tasks/shares, notifications, billing, agents, content, commerce, admin, oauth", async () => {
  const stack = await createPlatformStack();
  try {
    const { app } = stack;
    const createdOrg = await call(app, "POST", "/api/orgs", { body: { name: "Northwind", slug: "northwind" } });
    assert.equal(createdOrg.status, 201);
    const orgId = ((await createdOrg.json()) as { organization: { id: string } }).organization.id;

    // teams
    const teamRes = await call(app, "POST", `/api/orgs/${orgId}/teams`, { body: { name: "Design" } });
    assert.equal(teamRes.status, 201);
    const teamId = ((await teamRes.json()) as { team: { id: string } }).team.id;
    const teams = await call(app, "GET", `/api/orgs/${orgId}/teams`);
    assert.equal(((await teams.json()) as { teams: unknown[] }).teams.length, 1);

    // roles
    const roleRes = await call(app, "POST", `/api/orgs/${orgId}/roles`, {
      body: { name: "reviewer", permissions: ["project:read", "task:read"] },
    });
    assert.equal(roleRes.status, 201);
    const roles = await call(app, "GET", `/api/orgs/${orgId}/roles`);
    assert.ok(((await roles.json()) as { roles: Array<{ name: string }> }).roles.some((role) => role.name === "reviewer"));
    const patchRole = await call(app, "PATCH", `/api/orgs/${orgId}/roles/reviewer`, {
      body: { permissions: ["project:read", "task:read", "task:update"] },
    });
    assert.equal(patchRole.status, 200);
    const deleteRole = await call(app, "DELETE", `/api/orgs/${orgId}/roles/reviewer`);
    assert.equal(deleteRole.status, 200);

    // projects, tasks, shares
    const projectRes = await call(app, "POST", `/api/orgs/${orgId}/projects`, { body: { name: "Launch Site", description: "v1" } });
    assert.equal(projectRes.status, 201);
    const projectId = ((await projectRes.json()) as { project: { id: string } }).project.id;
    const projectGet = await call(app, "GET", `/api/orgs/${orgId}/projects/${projectId}`);
    assert.equal(projectGet.status, 200);
    const projectPatch = await call(app, "PATCH", `/api/orgs/${orgId}/projects/${projectId}`, { body: { status: "archived" } });
    assert.equal(projectPatch.status, 200);

    const taskRes = await call(app, "POST", `/api/orgs/${orgId}/projects/${projectId}/tasks`, {
      body: { title: "Ship it", labels: ["launch"] },
    });
    assert.equal(taskRes.status, 201);
    const taskId = ((await taskRes.json()) as { task: { id: string } }).task.id;
    const taskPatch = await call(app, "PATCH", `/api/orgs/${orgId}/projects/${projectId}/tasks/${taskId}`, {
      body: { status: "done" },
    });
    assert.equal(taskPatch.status, 200);
    const tasks = await call(app, "GET", `/api/orgs/${orgId}/projects/${projectId}/tasks?status=done`);
    assert.equal(((await tasks.json()) as { tasks: unknown[] }).tasks.length, 1);

    const shareRes = await call(app, "POST", `/api/orgs/${orgId}/projects/${projectId}/shares`, {
      body: { resourceType: "project", resourceId: projectId, subjectType: "team", subjectId: teamId, level: "editor" },
    });
    assert.equal(shareRes.status, 201);
    const shareId = ((await shareRes.json()) as { share: { id: string } }).share.id;
    const shares = await call(app, "GET", `/api/orgs/${orgId}/projects/${projectId}/shares`);
    assert.equal(((await shares.json()) as { shares: unknown[] }).shares.length, 1);
    const revokeShare = await call(app, "DELETE", `/api/orgs/${orgId}/projects/${projectId}/shares/${shareId}`);
    assert.equal(revokeShare.status, 200);

    // invitation email delivery through outbox
    const inviteRes = await call(app, "POST", `/api/orgs/${orgId}/invitations`, {
      body: { email: "newperson@example.test", role: "member" },
    });
    assert.equal(inviteRes.status, 201);
    assert.equal(stack.mailSink.length, 1);
    assert.equal(stack.mailSink[0]?.to, "newperson@example.test");

    // notifications + preferences + webhooks + outbox
    const me = (await (await call(app, "GET", "/api/me")).json()) as { session: { user: { id: string } } };
    const notifRes = await call(app, "POST", `/api/orgs/${orgId}/notifications`, {
      body: { userId: me.session.user.id, title: "Welcome", body: "Hello" },
    });
    assert.equal(notifRes.status, 201);
    const notifId = ((await notifRes.json()) as { notification: { id: string } }).notification.id;
    const notifPatch = await call(app, "PATCH", `/api/orgs/${orgId}/notifications/${notifId}`, { body: { read: true } });
    assert.equal(notifPatch.status, 200);
    const prefsPut = await call(app, "PUT", `/api/orgs/${orgId}/notification-preferences`, {
      body: { category: "billing", inApp: true, email: false, webhook: true },
    });
    assert.equal(prefsPut.status, 200);
    const prefs = await call(app, "GET", `/api/orgs/${orgId}/notification-preferences`);
    assert.ok(((await prefs.json()) as { preferences: Array<{ category: string; email: boolean }> }).preferences.some((item) => item.category === "billing" && item.email === false));
    const webhookRes = await call(app, "POST", `/api/orgs/${orgId}/webhooks`, {
      body: { url: "https://hooks.example.test/x", events: ["alert.raised"] },
    });
    assert.equal(webhookRes.status, 201);
    const webhookId = ((await webhookRes.json()) as { webhook: { id: string; secret: string } }).webhook.id;
    assert.ok(((await (await call(app, "GET", `/api/orgs/${orgId}/webhooks`)).json()) as { webhooks: unknown[] }).webhooks.length === 1);
    await call(app, "DELETE", `/api/orgs/${orgId}/webhooks/${webhookId}`);
    const outbox = await call(app, "GET", `/api/orgs/${orgId}/outbox`);
    assert.equal(outbox.status, 200);

    // billing: manual subscription, checkout and signed webhook endpoint
    const billingGet = await call(app, "GET", `/api/orgs/${orgId}/billing`);
    const billingBody = (await billingGet.json()) as { plans: unknown[]; context: { planId: string } };
    assert.equal(billingBody.context.planId, "free");
    const checkout = await call(app, "POST", `/api/orgs/${orgId}/billing/checkout`, {
      body: { planId: "pro", interval: "month", successUrl: "https://app.example.test/ok", cancelUrl: "https://app.example.test/cancel" },
    });
    // Default plans have no provider price ids configured -> validation error is expected, not 500.
    assert.equal(checkout.status, 422);
    const manual = await call(app, "POST", `/api/orgs/${orgId}/billing/subscription`, { body: { planId: "pro", status: "active", seats: 12 } });
    assert.equal(manual.status, 200);
    assert.equal(((await manual.json()) as { context: { planId: string } }).context.planId, "pro");
    const usage = await call(app, "POST", `/api/orgs/${orgId}/billing/usage`, { body: { metric: "agent_runs", quantity: 5 } });
    assert.equal(usage.status, 201);
    // webhook event with org metadata links subscription to org via existing customer id? manual sub uses manual customer; first apply a webhook with organizationId metadata.
    stack.rotateWebhookEventId("evt_billing_1");
    const billingWebhook = await call(app, "POST", "/api/webhooks/billing/stripe", { rawBody: "{}" });
    assert.equal(billingWebhook.status, 200);
    const billingWebhookBody = (await billingWebhook.json()) as { received: boolean; duplicate: boolean };
    assert.equal(billingWebhookBody.received, true);

    // agents + approvals + api keys
    const agentRes = await call(app, "POST", `/api/orgs/${orgId}/agents`, { body: { name: "Release Bot", runtime: "api" } });
    assert.equal(agentRes.status, 201);
    const agentId = ((await agentRes.json()) as { agent: { id: string } }).agent.id;
    const grant1 = await call(app, "POST", `/api/orgs/${orgId}/agents/${agentId}/grants`, { body: { permission: "project:read" } });
    assert.equal(grant1.status, 201);
    const grant2 = await call(app, "POST", `/api/orgs/${orgId}/agents/${agentId}/grants`, { body: { permission: "project:create" } });
    assert.equal(grant2.status, 201);
    const keyRes = await call(app, "POST", `/api/orgs/${orgId}/api-keys`, {
      body: { name: "CI key", scopes: ["project:read", "project:write"], agentId },
    });
    assert.equal(keyRes.status, 201);
    const keyBody = (await keyRes.json()) as { secret: string; apiKey: { id: string } };
    assert.ok(keyBody.secret.startsWith("nvk_"));
    const tools = await call(app, "GET", "/api/tools");
    assert.ok(((await tools.json()) as { tools: Array<{ name: string }> }).tools.some((tool) => tool.name === "projects.create"));

    // interactive owner tool call pauses, then approval executes it
    const callWrite = await call(app, "POST", `/api/orgs/${orgId}/tools/call`, { body: { tool: "projects.create", input: { name: "Approved By Human" } } });
    assert.equal(callWrite.status, 200);
    const receipt = ((await callWrite.json()) as { receipt: { status: string; approval?: { id: string } } }).receipt;
    assert.equal(receipt.status, "approval_required");
    assert.ok(receipt.approval?.id);
    const approve = await call(app, "POST", `/api/orgs/${orgId}/approvals/${receipt.approval!.id}/decide`, { body: { decision: "approve" } });
    assert.equal(approve.status, 200);
    assert.equal(((await approve.json()) as { approval: { status: string } }).approval.status, "executed");

    // API key call with bearer credential: read executes, headless write is denied by default policy
    const keyHeaders = { authorization: `Bearer ${keyBody.secret}` };
    const keyRead = await call(app, "POST", `/api/orgs/${orgId}/tools/call`, { headers: keyHeaders, body: { tool: "projects.list", input: {} } });
    assert.equal(keyRead.status, 200);
    assert.equal(((await keyRead.json()) as { receipt: { status: string } }).receipt.status, "executed");
    const keyWrite = await call(app, "POST", `/api/orgs/${orgId}/tools/call`, { headers: keyHeaders, body: { tool: "projects.create", input: { name: "Blocked Headless" } } });
    assert.equal(((await keyWrite.json()) as { receipt: { status: string } }).receipt.status, "denied");
    const keyList = await call(app, "GET", `/api/orgs/${orgId}/api-keys`);
    assert.equal(((await keyList.json()) as { apiKeys: unknown[] }).apiKeys.length, 1);
    const revokeKey = await call(app, "DELETE", `/api/orgs/${orgId}/api-keys/${keyBody.apiKey.id}`);
    assert.equal(revokeKey.status, 200);

    // audit + CSV
    const audit = await call(app, "GET", `/api/orgs/${orgId}/audit?limit=100`);
    const auditBody = (await audit.json()) as { events: Array<{ action: string }> };
    assert.ok(auditBody.events.some((event) => event.action === "agent.approval_approved"));
    const csv = await call(app, "GET", `/api/orgs/${orgId}/audit?format=csv`);
    assert.ok((await csv.text()).startsWith("id,createdAt"));

    // content + public delivery + SEO
    const contentCreate = await call(app, "POST", `/api/orgs/${orgId}/content`, {
      body: { collection: "blog", slug: "hello-world", status: "draft", data: { title: "Hello" }, body: "# Hi" },
    });
    assert.equal(contentCreate.status, 201);
    const publicMissing = await call(app, "GET", "/api/content/blog/hello-world");
    assert.equal(publicMissing.status, 404);
    const publish = await call(app, "PUT", `/api/orgs/${orgId}/content/blog/hello-world`, {
      body: { collection: "blog", slug: "hello-world", status: "published", data: { title: "Hello", description: "First" } },
    });
    assert.equal(publish.status, 200);
    // Org-scoped content stays private to the tenant; public delivery reads the global scope.
    assert.equal((await call(app, "GET", "/api/content/blog/hello-world")).status, 404);
    await stack.content.put!({ collection: "blog", slug: "hello-world", status: "published", data: { title: "Hello", description: "First" }, body: "Public body", scope: "global" });
    const publicGet = await call(app, "GET", "/api/content/blog/hello-world");
    assert.equal(publicGet.status, 200);
    const orgContentList = await call(app, "GET", `/api/orgs/${orgId}/content?collection=blog`);
    assert.equal(((await orgContentList.json()) as { entries: unknown[] }).entries.length, 1);
    // global content for public routes
    await stack.content.put!({ collection: "blog", slug: "launch", status: "published", data: { title: "Launch", description: "Launch post" }, body: "Body", scope: "global" });
    const publicList = await call(app, "GET", "/api/content/blog");
    assert.equal(((await publicList.json()) as { entries: unknown[] }).entries.length, 2);
    const feed = await call(app, "GET", "/api/content/blog/feed.xml");
    assert.equal(feed.status, 200);
    assert.ok((await feed.text()).includes("<rss"));
    const sitemap = await call(app, "GET", "/sitemap.xml");
    assert.equal(sitemap.status, 200);
    assert.ok((await sitemap.text()).includes("https://app.example.test/blog/launch"));
    const robots = await call(app, "GET", "/robots.txt");
    assert.ok((await robots.text()).includes("Sitemap: https://app.example.test/sitemap.xml"));

    // commerce
    const productRes = await call(app, "POST", `/api/orgs/${orgId}/commerce/products`, {
      body: { name: "Tokens Pack", prices: [{ amount: 1900, currency: "usd", interval: "one_time" }] },
    });
    assert.equal(productRes.status, 201);
    const product = (await productRes.json()) as { product: { id: string; prices: Array<{ id: string }> } };
    const publicProducts = await call(app, "GET", `/api/commerce/products?orgId=${orgId}`);
    assert.equal(((await publicProducts.json()) as { products: unknown[] }).products.length, 1);
    const commerceCheckout = await call(app, "POST", "/api/commerce/checkout", {
      body: {
        organizationId: orgId,
        items: [{ priceId: product.product.prices[0]!.id, quantity: 1 }],
        customerEmail: "buyer@example.test",
        successUrl: "https://shop.example.test/ok",
        cancelUrl: "https://shop.example.test/cancel",
      },
    });
    assert.equal(commerceCheckout.status, 201);
    const order = ((await commerceCheckout.json()) as { order: { id: string; total: number } }).order;
    assert.equal(order.total, 1900);
    stack.setPaidOrderId(order.id);
    stack.rotateWebhookEventId("evt_order_1");
    const commerceWebhook = await call(app, "POST", "/api/webhooks/commerce", { rawBody: "{}" });
    assert.equal(commerceWebhook.status, 200);
    const orders = await call(app, "GET", `/api/orgs/${orgId}/commerce/orders`);
    assert.equal(((await orders.json()) as { orders: Array<{ status: string }> }).orders[0]?.status, "paid");

    // platform admin
    const adminBefore = await call(app, "GET", "/api/admin/stats");
    assert.equal(adminBefore.status, 403);
    await updatePlatformUser(stack.handle.db, { userId: "local_owner", platformRole: "super_admin", actorUserId: "local_owner" });
    const adminStats = await call(app, "GET", "/api/admin/stats");
    assert.equal(adminStats.status, 200);
    assert.ok(((await adminStats.json()) as { stats: { organizations: number } }).stats.organizations >= 1);
    const adminUsers = await call(app, "GET", "/api/admin/users");
    assert.ok(((await adminUsers.json()) as { users: unknown[] }).users.length >= 1);
    const adminOrgs = await call(app, "GET", "/api/admin/organizations");
    assert.ok(((await adminOrgs.json()) as { organizations: unknown[] }).organizations.length >= 1);

    // OAuth 2.1 endpoints
    const metadata = await call(app, "GET", "/.well-known/oauth-authorization-server");
    assert.equal(((await metadata.json()) as { issuer: string }).issuer, BASE);
    const resourceMeta = await call(app, "GET", "/.well-known/oauth-protected-resource");
    assert.equal(((await resourceMeta.json()) as { resource: string }).resource, `${BASE}/mcp`);
    const register = await call(app, "POST", "/oauth/register", {
      body: { client_name: "Test MCP Client", redirect_uris: ["http://127.0.0.1:9999/cb"], scope: "project:read task:read offline_access" },
    });
    assert.equal(register.status, 201);
    const client = (await register.json()) as { client_id: string; redirect_uris: string[] };
    const verifier = "a".repeat(64);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    const challenge = Buffer.from(new Uint8Array(digest)).toString("base64url");
    const authorizeGet = await call(
      app,
      "GET",
      `/oauth/authorize?response_type=code&client_id=${client.client_id}&redirect_uri=${encodeURIComponent("http://127.0.0.1:9999/cb")}&scope=${encodeURIComponent("project:read task:read offline_access")}&state=xyz&code_challenge=${challenge}&code_challenge_method=S256`,
    );
    assert.equal(authorizeGet.status, 200);
    assert.ok((await authorizeGet.text()).includes("Authorize"));
    const authorizePost = await call(app, "POST", "/oauth/authorize", {
      body: {
        client_id: client.client_id,
        redirect_uri: "http://127.0.0.1:9999/cb",
        scope: "project:read task:read offline_access",
        state: "xyz",
        code_challenge: challenge,
        code_challenge_method: "S256",
        decision: "approve",
        organization_id: orgId,
      },
    });
    assert.equal(authorizePost.status, 302);
    const redirect = authorizePost.headers.get("location");
    assert.ok(redirect?.includes("code="));
    const code = new URL(redirect!).searchParams.get("code")!;
    const tokenRes = await app.request(BASE + "/oauth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: client.client_id,
        redirect_uri: "http://127.0.0.1:9999/cb",
        code_verifier: verifier,
      }),
    });
    assert.equal(tokenRes.status, 200);
    const tokens = (await tokenRes.json()) as { access_token: string; refresh_token: string; token_type: string; expires_in: number };
    assert.equal(tokens.token_type, "Bearer");
    assert.ok(tokens.access_token.startsWith("nvo_at_"));
    const refreshRes = await call(app, "POST", "/oauth/token", {
      body: { grant_type: "refresh_token", refresh_token: tokens.refresh_token, client_id: client.client_id, scope: "project:read" },
    });
    assert.equal(refreshRes.status, 200);
    const revokeRes = await call(app, "POST", "/oauth/revoke", { body: { token: tokens.access_token } });
    assert.equal(revokeRes.status, 200);
  } finally {
    await stack.handle.close();
  }
});
