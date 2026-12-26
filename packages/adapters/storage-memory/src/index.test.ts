import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import { createMemoryStorage } from "./index.ts";

function sha256(data: Uint8Array | string): string {
  return createHash("sha256").update(data).digest("hex");
}

test("storage-memory: put/get roundtrip is binary safe and copies buffers", async () => {
  const storage = createMemoryStorage();
  assert.equal(storage.kind, "memory");

  const bytes = new Uint8Array([0, 1, 2, 127, 128, 254, 255]);
  const put = await storage.put("bin/data.bin", bytes, {
    contentType: "application/octet-stream",
    metadata: { owner: "james" },
    cacheControl: "public, max-age=60",
  });
  assert.equal(put.key, "bin/data.bin");
  assert.equal(put.size, 7);
  assert.equal(put.etag, sha256(bytes));
  assert.match(put.etag, /^[0-9a-f]{64}$/);
  assert.equal(put.contentType, "application/octet-stream");
  assert.deepEqual(put.metadata, { owner: "james" });
  assert.ok(put.lastModified && !Number.isNaN(Date.parse(put.lastModified)));

  // Mutating the input buffer after put must not affect stored bytes.
  bytes[0] = 99;
  const got = await storage.get("bin/data.bin");
  assert.ok(got);
  assert.deepEqual([...got.body], [0, 1, 2, 127, 128, 254, 255]);
  assert.equal(got.etag, put.etag);
  assert.equal(got.size, 7);
  assert.equal(got.contentType, "application/octet-stream");
  assert.deepEqual(got.metadata, { owner: "james" });

  // Mutating the returned copy must not affect stored bytes.
  got.body[1] = 42;
  (got.metadata as Record<string, string>).owner = "someone";
  const again = await storage.get("bin/data.bin");
  assert.ok(again);
  assert.deepEqual([...again.body], [0, 1, 2, 127, 128, 254, 255]);
  assert.equal(again.metadata?.owner, "james");

  const text = await storage.put("docs/readme.txt", "héllo wörld", { contentType: "text/plain" });
  assert.equal(text.size, new TextEncoder().encode("héllo wörld").byteLength);
  assert.equal(text.etag, sha256("héllo wörld"));
  const gotText = await storage.get("docs/readme.txt");
  assert.equal(new TextDecoder().decode(gotText?.body), "héllo wörld");
});

test("storage-memory: put overwrites, head returns null when missing, delete is idempotent", async () => {
  const storage = createMemoryStorage();
  assert.equal(await storage.head("missing"), null);
  assert.equal(await storage.get("missing"), null);

  await storage.put("a.txt", "one", { contentType: "text/plain", metadata: { v: "1" } });
  const first = await storage.head("a.txt");
  assert.ok(first);
  assert.equal(first.size, 3);

  const second = await storage.put("a.txt", "two-two", { contentType: "text/markdown" });
  assert.equal(second.size, 7);
  assert.equal(second.contentType, "text/markdown");
  assert.equal(second.metadata, undefined);
  const head = await storage.head("a.txt");
  assert.ok(head);
  assert.equal(head.etag, sha256("two-two"));
  assert.equal(head.size, 7);
  assert.equal(head.contentType, "text/markdown");

  await storage.delete("a.txt");
  assert.equal(await storage.head("a.txt"), null);
  await storage.delete("a.txt");
  await storage.delete("never-existed");
});

test("storage-memory: list is lexicographic with prefix, limit and opaque base64url cursor", async () => {
  const storage = createMemoryStorage();
  await storage.put("b/2.txt", "b2");
  await storage.put("a/2.txt", "a2");
  await storage.put("a/1.txt", "a1");
  await storage.put("c/1.txt", "c1");
  await storage.put("ab/1.txt", "ab1");

  const all = await storage.list();
  assert.deepEqual(all.objects.map((o) => o.key), ["a/1.txt", "a/2.txt", "ab/1.txt", "b/2.txt", "c/1.txt"]);
  assert.equal(all.nextCursor, undefined);
  assert.equal(all.objects[0]?.etag, sha256("a1"));
  assert.equal(all.objects[0]?.size, 2);

  const page1 = await storage.list({ prefix: "a", limit: 2 });
  assert.deepEqual(page1.objects.map((o) => o.key), ["a/1.txt", "a/2.txt"]);
  assert.ok(page1.nextCursor);
  assert.equal(Buffer.from(page1.nextCursor, "base64url").toString("utf8"), "a/2.txt");
  assert.match(page1.nextCursor, /^[A-Za-z0-9_-]+$/);

  const page2 = await storage.list({ prefix: "a", limit: 2, cursor: page1.nextCursor });
  assert.deepEqual(page2.objects.map((o) => o.key), ["ab/1.txt"]);
  assert.equal(page2.nextCursor, undefined);

  const exact = await storage.list({ prefix: "a", limit: 3 });
  assert.deepEqual(exact.objects.map((o) => o.key), ["a/1.txt", "a/2.txt", "ab/1.txt"]);
  assert.equal(exact.nextCursor, undefined);

  const none = await storage.list({ prefix: "zzz" });
  assert.deepEqual(none.objects, []);
  assert.equal(none.nextCursor, undefined);
});
