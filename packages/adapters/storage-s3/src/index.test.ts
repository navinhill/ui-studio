import assert from "node:assert/strict";
import { test } from "node:test";

import { createS3Storage } from "./index.ts";

interface RecordedCall {
  url: string;
  method: string;
  headers: Headers;
  body?: Uint8Array;
}

function mockFetch(handler: (call: RecordedCall) => Response | Promise<Response>) {
  const calls: RecordedCall[] = [];
  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : new Request(input, init);
    const body = request.body ? new Uint8Array(await request.arrayBuffer()) : undefined;
    const call: RecordedCall = { url: request.url, method: request.method, headers: request.headers, ...(body ? { body } : {}) };
    calls.push(call);
    return handler(call);
  };
  return { calls, fetchImpl };
}

const credentials = {
  endpoint: "https://account123.r2.cloudflarestorage.com/",
  bucket: "my-bucket",
  accessKeyId: "AKIAFAKEACCESSKEY",
  secretAccessKey: "fake-secret-key-for-tests",
  region: "auto",
};

const listXml = `<?xml version="1.0" encoding="UTF-8"?>
<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
  <Name>my-bucket</Name>
  <Prefix>docs/</Prefix>
  <KeyCount>2</KeyCount>
  <MaxKeys>2</MaxKeys>
  <IsTruncated>true</IsTruncated>
  <Contents>
    <Key>docs/a&amp;b &lt;1&gt;.txt</Key>
    <LastModified>2024-05-01T10:00:00.000Z</LastModified>
    <ETag>&quot;abc123&quot;</ETag>
    <Size>42</Size>
    <StorageClass>STANDARD</StorageClass>
  </Contents>
  <Contents>
    <Key>docs/caf&#233;.md</Key>
    <LastModified>2024-05-02T11:30:00.000Z</LastModified>
    <ETag>&quot;def456-2&quot;</ETag>
    <Size>7</Size>
  </Contents>
  <NextContinuationToken>tok/en+1=</NextContinuationToken>
</ListBucketResult>`;

test("storage-s3: put sends path-style signed PUT with content headers and metadata", async () => {
  const { calls, fetchImpl } = mockFetch(() => new Response(null, { status: 200, headers: { etag: '"etag-put"' } }));
  const storage = createS3Storage({ ...credentials, fetch: fetchImpl });

  const bytes = new Uint8Array([1, 2, 3, 4]);
  const put = await storage.put("dir/hello world.txt", bytes, {
    contentType: "text/plain",
    cacheControl: "public, max-age=3600",
    metadata: { Author: "james", "x-note": "hi" },
  });

  assert.equal(calls.length, 1);
  const call = calls[0]!;
  assert.equal(call.method, "PUT");
  assert.equal(call.url, "https://account123.r2.cloudflarestorage.com/my-bucket/dir/hello%20world.txt");
  assert.equal(call.headers.get("content-type"), "text/plain");
  assert.equal(call.headers.get("accept-encoding"), "identity");
  assert.equal(call.headers.get("cache-control"), "public, max-age=3600");
  assert.equal(call.headers.get("x-amz-meta-author"), "james");
  assert.equal(call.headers.get("x-amz-meta-x-note"), "hi");
  assert.ok(call.headers.get("x-amz-content-sha256"), "x-amz-content-sha256 header present");
  assert.match(call.headers.get("x-amz-content-sha256") ?? "", /^(UNSIGNED-PAYLOAD|[0-9a-f]{64})$/);
  assert.match(call.headers.get("x-amz-date") ?? "", /^\d{8}T\d{6}Z$/);
  assert.match(call.headers.get("authorization") ?? "", /^AWS4-HMAC-SHA256 Credential=AKIAFAKEACCESSKEY\/\d{8}\/auto\/s3\/aws4_request/);
  assert.deepEqual([...(call.body ?? [])], [1, 2, 3, 4]);

  assert.equal(put.key, "dir/hello world.txt");
  assert.equal(put.etag, "etag-put");
  assert.equal(put.size, 4);
  assert.equal(put.contentType, "text/plain");
  assert.deepEqual(put.metadata, { Author: "james", "x-note": "hi" });
});

test("storage-s3: get, head, delete and 404 handling", async () => {
  const { calls, fetchImpl } = mockFetch((call) => {
    if (call.url.endsWith("/missing.bin")) return new Response(null, { status: 404 });
    if (call.method === "GET") {
      return new Response(new Uint8Array([9, 8, 7]), {
        status: 200,
        headers: {
          "content-type": "application/octet-stream",
          "content-length": "3",
          "cache-control": "max-age=10",
          etag: '"get-etag"',
          "last-modified": "Wed, 01 May 2024 10:00:00 GMT",
          "x-amz-meta-owner": "james",
        },
      });
    }
    if (call.method === "HEAD") {
      return new Response(null, {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "1234",
          etag: '"head-etag"',
          "last-modified": "Wed, 01 May 2024 10:00:00 GMT",
          "x-amz-meta-kind": "image",
        },
      });
    }
    if (call.method === "DELETE") return new Response(null, { status: 204 });
    return new Response(null, { status: 500 });
  });
  const storage = createS3Storage({ ...credentials, fetch: fetchImpl });

  const got = await storage.get("folder/file.bin");
  assert.ok(got);
  assert.deepEqual([...(got.body ?? [])], [9, 8, 7]);
  assert.equal(got.size, 3);
  assert.equal(got.etag, "get-etag");
  assert.equal(got.contentType, "application/octet-stream");
  assert.equal(got.lastModified, "Wed, 01 May 2024 10:00:00 GMT");
  assert.deepEqual(got.metadata, { owner: "james" });
  assert.equal(calls[0]?.method, "GET");
  assert.equal(calls[0]?.url, "https://account123.r2.cloudflarestorage.com/my-bucket/folder/file.bin");
  assert.match(calls[0]?.headers.get("authorization") ?? "", /^AWS4-HMAC-SHA256 /);

  const head = await storage.head("folder/image.png");
  assert.ok(head);
  assert.equal(head.size, 1234);
  assert.equal(head.etag, "head-etag");
  assert.equal(head.contentType, "image/png");
  assert.deepEqual(head.metadata, { kind: "image" });

  assert.equal(await storage.get("missing.bin"), null);
  assert.equal(await storage.head("missing.bin"), null);

  await storage.delete("folder/file.bin");
  await storage.delete("missing.bin");
  const deletes = calls.filter((call) => call.method === "DELETE");
  assert.equal(deletes.length, 2);
});

test("storage-s3: list sends ListObjectsV2 query, parses XML entities and paginates", async () => {
  const { calls, fetchImpl } = mockFetch(() => new Response(listXml, { status: 200, headers: { "content-type": "application/xml" } }));
  const storage = createS3Storage({ ...credentials, fetch: fetchImpl });

  const page1 = await storage.list({ prefix: "docs/", limit: 2 });
  assert.equal(calls.length, 1);
  const first = new URL(calls[0]!.url);
  assert.equal(first.origin + first.pathname, "https://account123.r2.cloudflarestorage.com/my-bucket");
  assert.equal(calls[0]!.method, "GET");
  assert.equal(first.searchParams.get("list-type"), "2");
  assert.equal(first.searchParams.get("prefix"), "docs/");
  assert.equal(first.searchParams.get("max-keys"), "2");
  assert.equal(first.searchParams.get("continuation-token"), null);
  assert.match(calls[0]!.headers.get("authorization") ?? "", /^AWS4-HMAC-SHA256 /);

  assert.deepEqual(page1.objects, [
    { key: "docs/a&b <1>.txt", size: 42, etag: "abc123", contentType: null, lastModified: "2024-05-01T10:00:00.000Z" },
    { key: "docs/café.md", size: 7, etag: "def456-2", contentType: null, lastModified: "2024-05-02T11:30:00.000Z" },
  ]);
  assert.equal(page1.nextCursor, "tok/en+1=");

  await storage.list({ prefix: "docs/", limit: 2, cursor: page1.nextCursor });
  const second = new URL(calls[1]!.url);
  assert.equal(second.searchParams.get("continuation-token"), "tok/en+1=");
  assert.equal(second.searchParams.get("list-type"), "2");
});

test("storage-s3: virtual-host style, session token, errors and non-list prefixes", async () => {
  const { calls, fetchImpl } = mockFetch(() => new Response("boom", { status: 500 }));
  const virtual = createS3Storage({
    endpoint: "https://s3.us-east-1.amazonaws.com",
    bucket: "assets",
    region: "us-east-1",
    accessKeyId: "AKIAFAKEACCESSKEY",
    secretAccessKey: "fake-secret-key-for-tests",
    sessionToken: "session-token-123",
    forcePathStyle: false,
    fetch: fetchImpl,
  });
  await assert.rejects(() => virtual.put("a/b.txt", "x"), /S3 PUT a\/b\.txt failed with status 500.*boom/);
  assert.equal(calls[0]?.url, "https://assets.s3.us-east-1.amazonaws.com/a/b.txt");
  assert.equal(calls[0]?.headers.get("x-amz-security-token"), "session-token-123");
  assert.match(calls[0]?.headers.get("authorization") ?? "", /Credential=AKIAFAKEACCESSKEY\/\d{8}\/us-east-1\/s3\/aws4_request/);

  const emptyList = mockFetch(() => new Response("<ListBucketResult><KeyCount>0</KeyCount></ListBucketResult>", { status: 200 }));
  const listing = createS3Storage({ ...credentials, fetch: emptyList.fetchImpl });
  const result = await listing.list();
  assert.deepEqual(result, { objects: [] });
  assert.equal(new URL(emptyList.calls[0]!.url).searchParams.get("max-keys"), "1000");
});

test("storage-s3: getSignedUrl returns presigned URL with signature and expiry", async () => {
  const { fetchImpl } = mockFetch(() => new Response(null, { status: 500 }));
  const storage = createS3Storage({ ...credentials, fetch: fetchImpl });
  const signed = await storage.getSignedUrl?.("docs/my file.pdf", { expiresInSeconds: 900 });
  assert.ok(signed);
  const url = new URL(signed);
  assert.equal(url.origin + url.pathname, "https://account123.r2.cloudflarestorage.com/my-bucket/docs/my%20file.pdf");
  assert.equal(url.searchParams.get("X-Amz-Algorithm"), "AWS4-HMAC-SHA256");
  assert.equal(url.searchParams.get("X-Amz-Expires"), "900");
  assert.match(url.searchParams.get("X-Amz-Credential") ?? "", /^AKIAFAKEACCESSKEY\/\d{8}\/auto\/s3\/aws4_request$/);
  assert.ok(url.searchParams.get("X-Amz-Date"));
  assert.ok(url.searchParams.get("X-Amz-SignedHeaders"));
  assert.match(url.searchParams.get("X-Amz-Signature") ?? "", /^[0-9a-f]{64}$/);

  const putUrl = new URL((await storage.getSignedUrl?.("x.txt", { method: "PUT", expiresInSeconds: 60 })) ?? "");
  assert.equal(putUrl.searchParams.get("X-Amz-Expires"), "60");
  assert.ok(putUrl.searchParams.get("X-Amz-Signature"));

  const defaultExpiry = new URL((await storage.getSignedUrl?.("x.txt")) ?? "");
  assert.equal(defaultExpiry.searchParams.get("X-Amz-Expires"), "3600");
});

test("storage-s3: rejects empty and relative key segments instead of silently re-targeting", async () => {
  const calls: string[] = [];
  const storage = createS3Storage({
    bucket: "assets",
    endpoint: "https://s3.example.test",
    region: "us-east-1",
    accessKeyId: "AKIAEXAMPLE",
    secretAccessKey: "secret-example",
    fetch: async (input) => {
      calls.push(input.toString());
      return new Response(null, { status: 200 });
    },
  });
  for (const key of ["a/../b", "a/./b", "/leading", "a//b", "trailing/", ""]) {
    await assert.rejects(() => storage.put(key, new TextEncoder().encode("x")), /Invalid storage key/);
  }
  assert.equal(calls.length, 0);
});

test("storage-s3: head falls back to a ranged GET when content-length is missing (CDN-compressed R2 responses)", async () => {
  const { calls, fetchImpl } = mockFetch((call) => {
    if (call.method === "HEAD") {
      return new Response(null, { status: 200, headers: { "content-type": "text/plain", etag: 'W/"weak-etag"' } });
    }
    if (call.method === "GET" && call.headers.get("range") === "bytes=0-0") {
      return new Response(new Uint8Array([104]), {
        status: 206,
        headers: { "content-length": "1", "content-range": "bytes 0-0/78", "content-type": "text/plain" },
      });
    }
    return new Response(null, { status: 500 });
  });
  const storage = createS3Storage({ ...credentials, fetch: fetchImpl });
  const head = await storage.head("docs/hello.txt");
  assert.ok(head);
  assert.equal(head.size, 78);
  assert.equal(calls.length, 2);
  assert.equal(calls[0]?.method, "HEAD");
  assert.equal(calls[1]?.method, "GET");
  assert.equal(calls[1]?.headers.get("range"), "bytes=0-0");
  assert.equal(calls[1]?.headers.get("accept-encoding"), "identity");
});
