import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { createLocalStorage, normalizeStorageKey } from "./index.ts";

function sha256(data: Uint8Array | string): string {
  return createHash("sha256").update(data).digest("hex");
}

async function withTempDir(run: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "navin-storage-local-"));
  try {
    await run(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("storage-local: roundtrip, overwrite, head, delete and metadata sidecar", async () => {
  await withTempDir(async (dir) => {
    const storage = createLocalStorage({ root: dir });
    assert.equal(storage.kind, "local");
    assert.equal(await storage.get("nope.txt"), null);
    assert.equal(await storage.head("nope.txt"), null);

    const put = await storage.put("docs/hello.txt", "héllo", {
      contentType: "text/plain; charset=utf-8",
      metadata: { author: "james", tag: "a" },
      cacheControl: "max-age=30",
    });
    assert.equal(put.key, "docs/hello.txt");
    assert.equal(put.size, new TextEncoder().encode("héllo").byteLength);
    assert.equal(put.etag, sha256("héllo"));
    assert.equal(put.contentType, "text/plain; charset=utf-8");
    assert.deepEqual(put.metadata, { author: "james", tag: "a" });
    assert.ok(put.lastModified && !Number.isNaN(Date.parse(put.lastModified)));

    const got = await storage.get("docs/hello.txt");
    assert.ok(got);
    assert.equal(new TextDecoder().decode(got.body), "héllo");
    assert.equal(got.etag, put.etag);
    assert.equal(got.contentType, "text/plain; charset=utf-8");
    assert.deepEqual(got.metadata, { author: "james", tag: "a" });

    const head = await storage.head("docs/hello.txt");
    assert.ok(head);
    assert.equal(head.etag, put.etag);
    assert.equal(head.size, put.size);

    // Sidecar lives under .navin-meta and never shows up in list().
    const metaFiles = await readdir(path.join(dir, ".navin-meta"));
    assert.equal(metaFiles.length, 1);
    assert.match(metaFiles[0] ?? "", /^[0-9a-f]{64}\.json$/);

    // Overwrite replaces bytes and metadata.
    const overwritten = await storage.put("docs/hello.txt", "new content", { contentType: "text/markdown" });
    assert.equal(overwritten.size, "new content".length);
    assert.equal(overwritten.etag, sha256("new content"));
    assert.equal(overwritten.contentType, "text/markdown");
    assert.equal(overwritten.metadata, undefined);
    const after = await storage.get("docs/hello.txt");
    assert.equal(new TextDecoder().decode(after?.body), "new content");
    assert.equal(after?.metadata, undefined);

    await storage.delete("docs/hello.txt");
    assert.equal(await storage.get("docs/hello.txt"), null);
    await storage.delete("docs/hello.txt");
    assert.equal((await readdir(path.join(dir, ".navin-meta"))).length, 0);
  });
});

test("storage-local: binary safety and content type inference", async () => {
  await withTempDir(async (dir) => {
    const storage = createLocalStorage({ root: dir });
    const bytes = new Uint8Array(256);
    for (let index = 0; index < 256; index += 1) bytes[index] = index;
    const put = await storage.put("images/blob.bin", bytes);
    assert.equal(put.etag, sha256(bytes));
    assert.equal(put.contentType, "application/octet-stream");
    const got = await storage.get("images/blob.bin");
    assert.ok(got);
    assert.deepEqual([...got.body], [...bytes]);

    // Mutating input after put does not change the stored file.
    bytes[0] = 255;
    const reread = await storage.get("images/blob.bin");
    assert.equal(reread?.body[0], 0);

    const derived = await storage.put("notes/readme.md", "# hi");
    assert.equal(derived.contentType, "text/markdown; charset=utf-8");
    const json = await storage.head("notes/readme.md");
    assert.equal(json?.contentType, "text/markdown; charset=utf-8");
  });
});

test("storage-local: rejects traversal and unsafe keys", async () => {
  await withTempDir(async (dir) => {
    const storage = createLocalStorage({ root: dir });
    const badKeys = ["", "../escape.txt", "a/../../escape.txt", "/absolute.txt", "C:\\Windows\\x.txt", "a\\..\\escape.txt", "a\0b.txt", "a/./b.txt", "a//b.txt", ".navin-meta/x.json"];
    for (const key of badKeys) {
      await assert.rejects(() => storage.put(key, "x"), /Invalid storage key|relative|reserved|NUL|non-empty/, `put(${JSON.stringify(key)})`);
      await assert.rejects(() => storage.get(key), /Invalid storage key|relative|reserved|NUL|non-empty/, `get(${JSON.stringify(key)})`);
    }
    assert.equal(normalizeStorageKey("a\\b\\c.txt"), "a/b/c.txt");
    assert.equal(normalizeStorageKey("plain.txt"), "plain.txt");

    const put = await storage.put("a\\b\\c.txt", "ok");
    assert.equal(put.key, "a/b/c.txt");
    assert.equal((await storage.get("a/b/c.txt"))?.key, "a/b/c.txt");
    // Nothing escaped the root.
    const outside = await readdir(path.dirname(dir));
    assert.ok(!outside.includes("escape.txt"));
  });
});

test("storage-local: list is recursive, sorted, skips sidecars, and paginates with cursor", async () => {
  await withTempDir(async (dir) => {
    const storage = createLocalStorage({ root: dir });
    await storage.put("b/2.txt", "b2");
    await storage.put("a/2.txt", "a2");
    await storage.put("a/1.txt", "a1");
    await storage.put("c/1.txt", "c1");
    await storage.put("ab/1.txt", "ab1");

    const listed = await storage.list();
    assert.deepEqual(listed.objects.map((o) => o.key), ["a/1.txt", "a/2.txt", "ab/1.txt", "b/2.txt", "c/1.txt"]);
    assert.equal(listed.nextCursor, undefined);
    assert.equal(listed.objects[0]?.size, 2);
    assert.equal(listed.objects[0]?.etag, sha256("a1"));

    const page1 = await storage.list({ prefix: "a", limit: 2 });
    assert.deepEqual(page1.objects.map((o) => o.key), ["a/1.txt", "a/2.txt"]);
    assert.ok(page1.nextCursor);
    assert.equal(Buffer.from(page1.nextCursor, "base64url").toString("utf8"), "a/2.txt");

    const page2 = await storage.list({ prefix: "a", limit: 2, cursor: page1.nextCursor });
    assert.deepEqual(page2.objects.map((o) => o.key), ["ab/1.txt"]);
    assert.equal(page2.nextCursor, undefined);

    const nested = await storage.list({ prefix: "b/" });
    assert.deepEqual(nested.objects.map((o) => o.key), ["b/2.txt"]);
  });
});

test("storage-local: getSignedUrl joins baseUrl or returns null", async () => {
  await withTempDir(async (dir) => {
    const withoutBase = createLocalStorage({ root: dir });
    assert.equal(await withoutBase.getSignedUrl?.("a/b c.txt"), null);

    const withBase = createLocalStorage({ root: dir, baseUrl: "https://cdn.example.test/files/" });
    assert.equal(await withBase.getSignedUrl?.("a/b c.txt"), "https://cdn.example.test/files/a/b%20c.txt");
    await assert.rejects(async () => {
      await withBase.getSignedUrl?.("../escape");
    }, /Invalid storage key/);
  });
});
