import assert from "node:assert/strict";
import { test } from "node:test";

import { contentEntries, organizations } from "@navin_hill/db";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { eq } from "drizzle-orm";

import { createDbContentAdapter } from "./index.ts";

async function withAdapter(run: (context: { adapter: ReturnType<typeof createDbContentAdapter>; db: Awaited<ReturnType<typeof createPgliteDb>>["db"] }) => Promise<void>): Promise<void> {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  try {
    await run({ adapter: createDbContentAdapter(handle.db), db: handle.db });
  } finally {
    await handle.close();
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test("content-db: put draft/published, get hides drafts unless includeDrafts", async () => {
  await withAdapter(async ({ adapter }) => {
    assert.equal(adapter.kind, "db");

    const draft = await adapter.put?.({
      collection: "posts",
      slug: "draft-one",
      status: "draft",
      data: { title: "Draft", nested: { count: 2 }, list: [1, "a"] },
      body: "Draft body",
    });
    assert.ok(draft);
    assert.equal(draft.status, "draft");
    assert.equal(draft.locale, "en");
    assert.equal(draft.scope, "global");
    assert.deepEqual(draft.data, { title: "Draft", nested: { count: 2 }, list: [1, "a"] });
    assert.equal(draft.body, "Draft body");
    assert.equal(draft.publishedAt, null);
    assert.ok(draft.id);
    assert.ok(!Number.isNaN(Date.parse(draft.updatedAt)));

    const published = await adapter.put?.({
      collection: "posts",
      slug: "hello",
      locale: "en",
      status: "published",
      data: { title: "Hello" },
      body: "# Hello",
      publishedAt: "2024-04-05T06:07:08.000Z",
    });
    assert.ok(published);
    assert.equal(published.status, "published");
    assert.equal(published.publishedAt, "2024-04-05T06:07:08.000Z");

    assert.equal(await adapter.get("posts", "draft-one"), null);
    const foundDraft = await adapter.get("posts", "draft-one", { includeDrafts: true });
    assert.ok(foundDraft);
    assert.equal(foundDraft.status, "draft");
    assert.deepEqual(foundDraft.data, { title: "Draft", nested: { count: 2 }, list: [1, "a"] });

    const found = await adapter.get("posts", "hello");
    assert.ok(found);
    assert.equal(found.id, published.id);
    assert.deepEqual(found.data, { title: "Hello" });
    assert.equal(found.body, "# Hello");
    assert.equal(found.publishedAt, "2024-04-05T06:07:08.000Z");
    assert.equal(found.locale, "en");
    assert.equal(found.scope, "global");

    assert.equal(await adapter.get("posts", "missing"), null);
    assert.equal(await adapter.get("posts", "hello", { locale: "fr" }), null);
    assert.equal(await adapter.get("posts", "draft-one", { locale: "fr", includeDrafts: true }), null);
  });
});

test("content-db: list filters by status, collection, locale and paginates newest first", async () => {
  await withAdapter(async ({ adapter }) => {
    await adapter.put?.({ collection: "posts", slug: "a", status: "published", data: { n: 1 }, locale: "en" });
    await delay(10);
    await adapter.put?.({ collection: "posts", slug: "b", status: "published", data: { n: 2 }, locale: "en" });
    await delay(10);
    await adapter.put?.({ collection: "posts", slug: "c", status: "draft", data: { n: 3 }, locale: "en" });
    await delay(10);
    await adapter.put?.({ collection: "posts", slug: "d", status: "published", data: { n: 4 }, locale: "fr" });
    await delay(10);
    await adapter.put?.({ collection: "pages", slug: "home", status: "published", data: { n: 5 }, locale: "en" });

    // Default: published only, newest first.
    const published = await adapter.list();
    assert.deepEqual(published.map((entry) => `${entry.collection}/${entry.slug}`), ["pages/home", "posts/d", "posts/b", "posts/a"]);

    // Drafts listed explicitly.
    const drafts = await adapter.list({ status: "draft" });
    assert.deepEqual(drafts.map((entry) => entry.slug), ["c"]);

    // Collection filter defaults to published status.
    const posts = await adapter.list({ collection: "posts" });
    assert.deepEqual(posts.map((entry) => entry.slug), ["d", "b", "a"]);

    const postsDrafts = await adapter.list({ collection: "posts", status: "draft" });
    assert.deepEqual(postsDrafts.map((entry) => entry.slug), ["c"]);

    const french = await adapter.list({ locale: "fr" });
    assert.deepEqual(french.map((entry) => entry.slug), ["d"]);

    const page1 = await adapter.list({ limit: 2 });
    assert.deepEqual(page1.map((entry) => entry.slug), ["home", "d"]);
    const page2 = await adapter.list({ limit: 2, offset: 2 });
    assert.deepEqual(page2.map((entry) => entry.slug), ["b", "a"]);
    const page3 = await adapter.list({ limit: 2, offset: 4 });
    assert.deepEqual(page3, []);

    const slugs = await adapter.list({ slug: "b" });
    assert.deepEqual(slugs.map((entry) => entry.slug), ["b"]);
  });
});

test("content-db: put upserts on (scope, collection, slug, locale) and remove deletes", async () => {
  await withAdapter(async ({ adapter, db }) => {
    const first = await adapter.put?.({
      collection: "posts",
      slug: "upsert-me",
      status: "draft",
      data: { title: "First" },
      body: "v1",
    });
    assert.ok(first);

    const second = await adapter.put?.({
      collection: "posts",
      slug: "upsert-me",
      status: "published",
      data: { title: "Second", extra: true },
      body: "v2",
      publishedAt: "2024-07-08T09:10:11.000Z",
      locale: "en",
    });
    assert.ok(second);
    assert.equal(second.id, first.id);
    assert.equal(second.status, "published");
    assert.deepEqual(second.data, { title: "Second", extra: true });
    assert.equal(second.body, "v2");
    assert.equal(second.publishedAt, "2024-07-08T09:10:11.000Z");

    const rows = await db.select().from(contentEntries).where(eq(contentEntries.slug, "upsert-me"));
    assert.equal(rows.length, 1);
    const listed = await adapter.list({ collection: "posts" });
    assert.equal(listed.length, 1);
    assert.deepEqual(listed[0]?.data, { title: "Second", extra: true });

    // Localized entry is a separate row.
    await adapter.put?.({ collection: "posts", slug: "upsert-me", locale: "fr", status: "published", data: { title: "Deuxième" } });
    assert.equal((await adapter.list({ collection: "posts" })).length, 2);

    await adapter.remove?.("posts", "upsert-me");
    assert.equal(await adapter.get("posts", "upsert-me"), null);
    assert.equal(await adapter.get("posts", "upsert-me", { includeDrafts: true }), null);
    // Other locale untouched; removing a missing entry is a no-op.
    assert.ok(await adapter.get("posts", "upsert-me", { locale: "fr" }));
    await adapter.remove?.("posts", "upsert-me", { locale: "fr" });
    assert.equal(await adapter.get("posts", "upsert-me", { locale: "fr" }), null);
    await adapter.remove?.("posts", "never-existed");
    assert.deepEqual(await adapter.list({ collection: "posts" }), []);
  });
});

test("content-db: org scope isolates tenants and maps organizationId", async () => {
  await withAdapter(async ({ adapter, db }) => {
    await db.insert(organizations).values({ id: "org_acme", name: "Acme", slug: "acme" });
    await db.insert(organizations).values({ id: "org_globex", name: "Globex", slug: "globex" });

    const globalEntry = await adapter.put?.({
      collection: "posts",
      slug: "welcome",
      status: "published",
      data: { title: "Global welcome" },
    });
    assert.ok(globalEntry);
    assert.equal(globalEntry.scope, "global");

    const acme = await adapter.put?.({
      collection: "posts",
      slug: "welcome",
      status: "published",
      data: { title: "Acme welcome" },
      scope: "org:org_acme",
    });
    assert.ok(acme);
    assert.equal(acme.scope, "org:org_acme");
    assert.notEqual(acme.id, globalEntry.id);

    const globex = await adapter.put?.({
      collection: "posts",
      slug: "welcome",
      status: "published",
      data: { title: "Globex welcome" },
      scope: "org:org_globex",
    });
    assert.ok(globex);

    // Default scope (global) sees only the global entry.
    assert.deepEqual((await adapter.get("posts", "welcome"))?.data, { title: "Global welcome" });
    assert.deepEqual((await adapter.list({ collection: "posts" })).map((entry) => entry.data.title), ["Global welcome"]);

    // Explicit org scope sees only its own entry.
    assert.deepEqual((await adapter.get("posts", "welcome", { scope: "org:org_acme" }))?.data, { title: "Acme welcome" });
    assert.deepEqual((await adapter.list({ collection: "posts", scope: "org:org_acme" })).map((entry) => entry.data.title), ["Acme welcome"]);
    assert.deepEqual((await adapter.list({ collection: "posts", scope: "org:org_globex" })).map((entry) => entry.data.title), ["Globex welcome"]);
    assert.equal(await adapter.get("posts", "welcome", { scope: "org:other" }), null);

    // organizationId column is derived from the scope.
    const rows = await db.select().from(contentEntries).where(eq(contentEntries.slug, "welcome"));
    const byScope = new Map(rows.map((row) => [row.scope, row.organizationId]));
    assert.equal(byScope.get("global"), null);
    assert.equal(byScope.get("org:org_acme"), "org_acme");
    assert.equal(byScope.get("org:org_globex"), "org_globex");

    // Upsert within an org scope keeps tenant isolation.
    const acmeUpdated = await adapter.put?.({
      collection: "posts",
      slug: "welcome",
      status: "published",
      data: { title: "Acme updated" },
      scope: "org:org_acme",
    });
    assert.equal(acmeUpdated?.id, acme.id);
    assert.deepEqual((await adapter.get("posts", "welcome", { scope: "org:org_acme" }))?.data, { title: "Acme updated" });
    assert.deepEqual((await adapter.get("posts", "welcome"))?.data, { title: "Global welcome" });

    // Remove is scope-specific.
    await adapter.remove?.("posts", "welcome", { scope: "org:org_acme" });
    assert.equal(await adapter.get("posts", "welcome", { scope: "org:org_acme", includeDrafts: true }), null);
    assert.ok(await adapter.get("posts", "welcome", { scope: "org:org_globex" }));
    assert.ok(await adapter.get("posts", "welcome"));
  });
});

test("content-db: custom defaultScope overrides global default", async () => {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  try {
    await handle.db.insert(organizations).values({ id: "org_tenant", name: "Tenant", slug: "tenant" });
    const adapter = createDbContentAdapter(handle.db, { defaultScope: "org:org_tenant" });
    const saved = await adapter.put?.({ collection: "posts", slug: "scoped", status: "published", data: { ok: true } });
    assert.equal(saved?.scope, "org:org_tenant");
    assert.ok(await adapter.get("posts", "scoped"));
    assert.equal(await createDbContentAdapter(handle.db).get("posts", "scoped"), null);
  } finally {
    await handle.close();
  }
});

test("content-db: partial updates preserve status, body and publishedAt; publishing without a date stamps now", async () => {
  await withAdapter(async ({ adapter }) => {
    const created = await adapter.put?.({
      collection: "posts",
      slug: "partial",
      status: "published",
      data: { title: "v1" },
      body: "Original body",
      publishedAt: "2024-04-05T06:07:08.000Z",
    });
    assert.ok(created);

    // Updating only the data keeps status, body and the original publishedAt.
    const updated = await adapter.put?.({ collection: "posts", slug: "partial", data: { title: "v2" } });
    assert.ok(updated);
    assert.equal(updated.id, created.id);
    assert.equal(updated.status, "published");
    assert.equal(updated.body, "Original body");
    assert.equal(updated.publishedAt, "2024-04-05T06:07:08.000Z");
    assert.deepEqual(updated.data, { title: "v2" });

    // Explicit null clears the body and publishedAt.
    const cleared = await adapter.put?.({
      collection: "posts",
      slug: "partial",
      data: { title: "v3" },
      body: null,
      publishedAt: null,
    });
    assert.ok(cleared);
    assert.equal(cleared.body, null);
    assert.equal(cleared.publishedAt, null);

    // Publishing a draft without a date stamps publishedAt automatically.
    await adapter.put?.({ collection: "posts", slug: "fresh", status: "draft", data: { title: "Draft" } });
    const live = await adapter.put?.({ collection: "posts", slug: "fresh", status: "published", data: { title: "Live" } });
    assert.ok(live);
    assert.equal(live.status, "published");
    assert.ok(live.publishedAt && !Number.isNaN(Date.parse(live.publishedAt)));
  });
});
