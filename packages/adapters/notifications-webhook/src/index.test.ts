import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";

import { MailDeliveryError } from "@navin_hill/contracts";

import { createWebhookSender } from "./index.ts";

const FIXED_NOW = 1_700_000_000_000;
const FIXED_ISO = "2023-11-14T22:13:20.000Z";
const FIXED_UNIX = 1_700_000_000;

interface CapturedRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
  signal: AbortSignal | null | undefined;
}

function mockFetch(responder: (request: CapturedRequest) => Response | Promise<Response>): {
  fetch: typeof fetch;
  requests: CapturedRequest[];
} {
  const requests: CapturedRequest[] = [];
  const fetchImpl = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key] = value;
    });
    const captured: CapturedRequest = {
      url: typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url,
      method: init?.method ?? "GET",
      headers,
      body: typeof init?.body === "string" ? init.body : String(init?.body ?? ""),
      signal: init?.signal,
    };
    requests.push(captured);
    return responder(captured);
  };
  return { fetch: fetchImpl as unknown as typeof fetch, requests };
}

test("notifications-webhook: generic mode signs the exact body with timestamped HMAC-SHA256", async () => {
  const { fetch, requests } = mockFetch(() => new Response("ok", { status: 200 }));
  const sender = createWebhookSender({ fetch, now: () => FIXED_NOW });
  assert.equal(sender.kind, "webhook");

  const result = await sender.send({
    url: "https://hooks.example.test/navin",
    event: "invitation.created",
    payload: { organizationId: "org_1", email: "ada@example.test" },
    secret: "whsec_test",
    headers: { Authorization: "Bearer endpoint-token", "X-Custom": "yes" },
  });

  assert.deepEqual(result, { status: 200, body: "ok" });
  assert.equal(requests.length, 1);
  const request = requests[0]!;
  assert.equal(request.url, "https://hooks.example.test/navin");
  assert.equal(request.method, "POST");
  assert.equal(request.headers["content-type"], "application/json");
  assert.ok(request.headers["user-agent"]);
  assert.equal(request.headers["x-navin-event"], "invitation.created");
  assert.equal(request.headers["authorization"], "Bearer endpoint-token");
  assert.equal(request.headers["x-custom"], "yes");
  assert.ok(request.signal instanceof AbortSignal);

  assert.deepEqual(JSON.parse(request.body), {
    event: "invitation.created",
    data: { organizationId: "org_1", email: "ada@example.test" },
    timestamp: FIXED_ISO,
  });

  const signature = request.headers["x-navin-signature"]!;
  assert.match(signature, /^t=1700000000,v1=[0-9a-f]{64}$/);
  const expected = createHmac("sha256", "whsec_test").update(`${FIXED_UNIX}.${request.body}`).digest("hex");
  assert.equal(signature, `t=${FIXED_UNIX},v1=${expected}`);

  // A different secret or body must not verify against the same signature.
  const tampered = createHmac("sha256", "whsec_test").update(`${FIXED_UNIX}.${request.body} `).digest("hex");
  assert.notEqual(expected, tampered);
});

test("notifications-webhook: omits the signature without a secret and ignores reserved header overrides", async () => {
  const { fetch, requests } = mockFetch(() => new Response(null, { status: 204 }));
  const sender = createWebhookSender({ fetch, now: () => FIXED_NOW });
  const result = await sender.send({
    url: "https://hooks.example.test/navin",
    event: "alert.raised",
    payload: { severity: "critical" },
    headers: {
      "X-Navin-Signature": "forged",
      "X-Navin-Event": "spoofed",
      "content-type": "text/plain",
      "X-Trace": "trace-1",
    },
  });

  assert.deepEqual(result, { status: 204, body: "" });
  const request = requests[0]!;
  assert.equal(request.headers["x-navin-signature"], undefined);
  assert.equal(request.headers["x-navin-event"], "alert.raised");
  assert.equal(request.headers["content-type"], "application/json");
  assert.ok(request.headers["user-agent"]);
  assert.equal(request.headers["x-trace"], "trace-1");
  assert.deepEqual(JSON.parse(request.body), {
    event: "alert.raised",
    data: { severity: "critical" },
    timestamp: FIXED_ISO,
  });
});

test("notifications-webhook: slack mode wraps a bold event and the JSON envelope in text", async () => {
  const { fetch, requests } = mockFetch(() => new Response("ok"));
  const sender = createWebhookSender({ fetch, mode: "slack", now: () => FIXED_NOW });
  const result = await sender.send({
    url: "https://hooks.slack.test/services/T00/B00/XXX",
    event: "invoice.paid",
    payload: { amount: 1200 },
  });

  assert.deepEqual(result, { status: 200, body: "ok" });
  const payload = JSON.parse(requests[0]!.body) as { text?: string };
  assert.deepEqual(Object.keys(payload), ["text"]);
  const text = payload.text ?? "";
  assert.ok(text.startsWith("*invoice.paid*\n"));
  assert.deepEqual(JSON.parse(text.slice("*invoice.paid*\n".length)), {
    event: "invoice.paid",
    data: { amount: 1200 },
    timestamp: FIXED_ISO,
  });
  assert.equal(requests[0]!.headers["x-navin-event"], "invoice.paid");
  assert.equal(requests[0]!.headers["content-type"], "application/json");
});

test("notifications-webhook: discord mode wraps a bold event and the JSON envelope in content", async () => {
  const { fetch, requests } = mockFetch(() => new Response("ok"));
  const sender = createWebhookSender({ fetch, mode: "discord", now: () => FIXED_NOW });
  const result = await sender.send({
    url: "https://discord.test/api/webhooks/123/token",
    event: "invoice.paid",
    payload: { amount: 1200 },
  });

  assert.deepEqual(result, { status: 200, body: "ok" });
  const payload = JSON.parse(requests[0]!.body) as { content?: string };
  assert.deepEqual(Object.keys(payload), ["content"]);
  const content = payload.content ?? "";
  assert.ok(content.startsWith("**invoice.paid**\n"));
  assert.deepEqual(JSON.parse(content.slice("**invoice.paid**\n".length)), {
    event: "invoice.paid",
    data: { amount: 1200 },
    timestamp: FIXED_ISO,
  });
});

test("notifications-webhook: non-2xx responses are returned as { status, body } instead of thrown", async () => {
  for (const status of [400, 404, 408, 429, 500, 503]) {
    const { fetch } = mockFetch(() => new Response(`upstream ${status}`, { status }));
    const sender = createWebhookSender({ fetch });
    const result = await sender.send({ url: "https://hooks.example.test/navin", event: "alert.raised", payload: {} });
    assert.deepEqual(result, { status, body: `upstream ${status}` });
  }
});

test("notifications-webhook: network failures throw a transient MailDeliveryError", async () => {
  const cause = new TypeError("fetch failed");
  const fetchImpl = (async () => {
    throw cause;
  }) as unknown as typeof fetch;
  const sender = createWebhookSender({ fetch: fetchImpl });
  await assert.rejects(
    () => sender.send({ url: "https://hooks.example.test/navin", event: "alert.raised", payload: {} }),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "transient");
      assert.equal(error.provider, "webhook");
      assert.equal(error.statusCode, undefined);
      assert.equal(error.cause, cause);
      return true;
    },
  );
});

test("notifications-webhook: timeouts abort the request and classify as transient", async () => {
  let aborted = false;
  const fetchImpl = ((_input: string | URL | Request, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      const signal = init?.signal;
      assert.ok(signal);
      signal.addEventListener("abort", () => {
        aborted = true;
        reject(signal.reason ?? new DOMException("The operation was aborted due to timeout", "TimeoutError"));
      });
    })) as unknown as typeof fetch;
  const sender = createWebhookSender({ fetch: fetchImpl, timeoutMs: 25 });
  await assert.rejects(
    () => sender.send({ url: "https://hooks.example.test/slow", event: "alert.raised", payload: {} }),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "transient");
      assert.equal(error.provider, "webhook");
      return true;
    },
  );
  assert.equal(aborted, true);
});

test("notifications-webhook: missing url is rejected as a permanent error before any request", async () => {
  const { fetch, requests } = mockFetch(() => new Response("unexpected"));
  const sender = createWebhookSender({ fetch });
  await assert.rejects(
    () => sender.send({ url: "  ", event: "alert.raised", payload: {} }),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "permanent");
      assert.equal(error.provider, "webhook");
      return true;
    },
  );
  assert.equal(requests.length, 0);
});
