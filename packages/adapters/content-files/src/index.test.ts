import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { createFilesContentAdapter } from "./index.ts";

async function withFixtures(run: (root: string) => Promise<void>): Promise<void> {
  const root = await mkdtemp(path.join(os.tmpdir(), "navin-content-files-"));
  try {
    await mkdir(path.join(root, "posts", "fr"), { recursive: true });
    await mkdir(path.join(root, "pages"), { recursive: true });
    await writeFile(
      path.join(root, "posts", "hello.md"),
      `---
title: Hello World
date: 2024-01-02
tags:
  - intro
  - news
---

# Hello\n\nBody text.\n`,
      "utf8",
    );
    await writeFile(
      path.join(root, "posts", "draft-post.mdx"),
      `---
title: Secret Draft
status: draft
publishedAt: 2024-02-03T04:05:06.000Z
updatedAt: 2024-02-04T00:00:00.000Z
---
Draft body\n`,
      "utf8",
    );
    await writeFile(
      path.join(root, "posts", "fr", "bonjour.md"),
      `---
title: Bonjour
locale: fr
status: published
publishedAt: 2024-03-04T05:06:07.000Z
---
Contenu français\n`,
      "utf8",
    );
    await writeFile(path.join(root, "pages", "about.json"), JSON.stringify({ title: "About", order: 2 }), "utf8");
    await writeFile(
      path.join(root, "pages", "legal.json"),
      JSON.stringify({
        data: { title: "Legal" },
        body: "Legal body",
        status: "draft",
        locale: "de",
        publishedAt: "2024-05-06T00:00:00.000Z",
        updatedAt: "2024-06-07T00:00:00.000Z",
      }),
      "utf8",
    );
    await writeFile(path.join(root, "pages", "notes.txt"), "ignored extension", "utf8");
    await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("content-files: get parses markdown frontmatter, body and defaults", async () => {
  await withFixtures(async (root) => {
    const adapter = createFilesContentAdapter({ root });
    assert.equal(adapter.kind, "files");
    assert.equal(adapter.put, undefined);
    assert.equal(adapter.remove, undefined);

    const entry = await adapter.get("posts", "hello");
    assert.ok(entry);
    assert.equal(entry.id, "posts/hello");
    assert.equal(entry.collection, "posts");
    assert.equal(entry.slug, "hello");
    assert.equal(entry.locale, "en");
    assert.equal(entry.status, "published");
    assert.equal(entry.data.title, "Hello World");
    assert.deepEqual(entry.data.tags, ["intro", "news"]);
    assert.equal(entry.publishedAt, "2024-01-02T00:00:00.000Z");
    assert.ok(entry.body?.includes("# Hello"));
    assert.ok(entry.body?.includes("Body text."));
    assert.ok(!entry.body?.includes("---"));
    const info = await stat(path.join(root, "posts", "hello.md"));
    assert.equal(entry.updatedAt, info.mtime.toISOString());

    const mdx = await adapter.get("posts", "draft-post", { includeDrafts: true });
    assert.ok(mdx);
    assert.equal(mdx.status, "draft");
    assert.equal(mdx.publishedAt, "2024-02-03T04:05:06.000Z");
    assert.equal(mdx.updatedAt, "2024-02-04T00:00:00.000Z");
    assert.equal(mdx.body?.trim(), "Draft body");

    assert.equal(await adapter.get("posts", "missing"), null);
    assert.equal(await adapter.get("missing", "hello"), null);
  });
});

test("content-files: drafts are hidden unless includeDrafts is set", async () => {
  await withFixtures(async (root) => {
    const adapter = createFilesContentAdapter({ root });
    assert.equal(await adapter.get("posts", "draft-post"), null);
    assert.equal(await adapter.get("pages", "legal"), null);

    const draft = await adapter.get("posts", "draft-post", { includeDrafts: true });
    assert.ok(draft);
    assert.equal(draft.status, "draft");

    const legal = await adapter.get("pages", "legal", { includeDrafts: true });
    assert.ok(legal);
    assert.equal(legal.status, "draft");
  });
});

test("content-files: json files support raw objects and envelope objects", async () => {
  await withFixtures(async (root) => {
    const adapter = createFilesContentAdapter({ root, extensions: [".md", ".mdx", ".json"] });

    const raw = await adapter.get("pages", "about");
    assert.ok(raw);
    assert.equal(raw.status, "published");
    assert.equal(raw.locale, "en");
    assert.equal(raw.body, null);
    assert.equal(raw.publishedAt, null);
    assert.deepEqual(raw.data, { title: "About", order: 2 });
    const info = await stat(path.join(root, "pages", "about.json"));
    assert.equal(raw.updatedAt, info.mtime.toISOString());

    const envelope = await adapter.get("pages", "legal", { includeDrafts: true });
    assert.ok(envelope);
    assert.equal(envelope.status, "draft");
    assert.equal(envelope.locale, "de");
    assert.equal(envelope.body, "Legal body");
    assert.deepEqual(envelope.data, { title: "Legal" });
    assert.equal(envelope.publishedAt, "2024-05-06T00:00:00.000Z");
    assert.equal(envelope.updatedAt, "2024-06-07T00:00:00.000Z");

    // Custom extension list excludes .json entirely.
    const markdownOnly = createFilesContentAdapter({ root, extensions: [".md"] });
    assert.equal(await markdownOnly.get("pages", "about"), null);
    assert.equal(await markdownOnly.get("pages", "legal", { includeDrafts: true }), null);
  });
});

test("content-files: locale subfolders and locale filtering", async () => {
  await withFixtures(async (root) => {
    const adapter = createFilesContentAdapter({ root });

    const fr = await adapter.get("posts", "bonjour", { locale: "fr" });
    assert.ok(fr);
    assert.equal(fr.locale, "fr");
    assert.equal(fr.slug, "bonjour");
    assert.equal(fr.data.title, "Bonjour");
    assert.ok(fr.body?.includes("Contenu français"));

    assert.equal(await adapter.get("posts", "bonjour", { locale: "en" }), null);
    assert.equal(await adapter.get("posts", "hello", { locale: "en" })?.then((entry) => entry?.slug), "hello");
    assert.equal(await adapter.get("posts", "hello", { locale: "fr" }), null);

    const french = await adapter.list({ locale: "fr" });
    assert.deepEqual(french.map((entry) => `${entry.collection}/${entry.slug}`), ["posts/bonjour"]);
  });
});

test("content-files: list filters by collection, status and locale, and paginates", async () => {
  await withFixtures(async (root) => {
    const adapter = createFilesContentAdapter({ root });

    const all = await adapter.list();
    assert.deepEqual(
      all.map((entry) => `${entry.collection}/${entry.slug}:${entry.status}`),
      ["pages/about:published", "pages/legal:draft", "posts/bonjour:published", "posts/draft-post:draft", "posts/hello:published"],
    );
    assert.ok(!all.some((entry) => entry.slug === "notes"), "non-content extensions are ignored");

    const posts = await adapter.list({ collection: "posts" });
    assert.deepEqual(posts.map((entry) => entry.slug), ["bonjour", "draft-post", "hello"]);

    const publishedPosts = await adapter.list({ collection: "posts", status: "published" });
    assert.deepEqual(publishedPosts.map((entry) => entry.slug), ["bonjour", "hello"]);

    const drafts = await adapter.list({ status: "draft" });
    assert.deepEqual(drafts.map((entry) => `${entry.collection}/${entry.slug}`), ["pages/legal", "posts/draft-post"]);

    const page1 = await adapter.list({ limit: 2 });
    assert.deepEqual(page1.map((entry) => entry.slug), ["about", "legal"]);
    const page2 = await adapter.list({ limit: 2, offset: 2 });
    assert.deepEqual(page2.map((entry) => entry.slug), ["bonjour", "draft-post"]);
    const page3 = await adapter.list({ limit: 2, offset: 4 });
    assert.deepEqual(page3.map((entry) => entry.slug), ["hello"]);

    assert.deepEqual(await adapter.list({ collection: "nope" }), []);
    assert.deepEqual(await adapter.list({ status: "published", collection: "posts", locale: "fr" }).then((r) => r.map((e) => e.slug)), ["bonjour"]);
  });
});

test("content-files: rejects traversal in collection, slug and locale", async () => {
  await withFixtures(async (root) => {
    const adapter = createFilesContentAdapter({ root });
    await assert.rejects(() => adapter.get("../posts", "hello"), /Invalid collection/);
    await assert.rejects(() => adapter.get("posts", "../hello"), /Invalid slug/);
    await assert.rejects(() => adapter.get("posts", "hello", { locale: "../fr" }), /Invalid locale/);
    await assert.rejects(() => adapter.get("posts", "a/b"), /Invalid slug/);
    await assert.rejects(() => adapter.get("posts", "a\\b"), /Invalid slug/);
    await assert.rejects(() => adapter.list({ collection: "../etc" }), /Invalid collection/);
    await assert.rejects(() => adapter.list({ locale: ".." }), /Invalid locale/);
    assert.deepEqual(await adapter.list({ collection: "missing" }), []);
  });
});

test("content-files: missing root yields empty list", async () => {
  const root = path.join(os.tmpdir(), `navin-content-files-missing-${process.pid}-${Date.now()}`);
  const adapter = createFilesContentAdapter({ root });
  assert.deepEqual(await adapter.list(), []);
  assert.equal(await adapter.get("posts", "hello"), null);
});
