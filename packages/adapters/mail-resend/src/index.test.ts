import assert from "node:assert/strict";
import { test } from "node:test";

import { MailDeliveryError, type MailMessage } from "@navin_hill/contracts";

import { createResendMail, encodeResendAttachmentContent, type ResendFetch } from "./index.ts";

interface CapturedRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

function mockFetch(responder: (request: CapturedRequest) => Response | Promise<Response>): {
  fetch: ResendFetch;
  requests: CapturedRequest[];
} {
  const requests: CapturedRequest[] = [];
  const fetch: ResendFetch = async (input, init) => {
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key] = value;
    });
    const captured: CapturedRequest = {
      url: typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url,
      method: init?.method ?? "GET",
      headers,
      body: JSON.parse(String(init?.body ?? "null")) as Record<string, unknown>,
    };
    requests.push(captured);
    return responder(captured);
  };
  return { fetch, requests };
}

const baseMessage: MailMessage = {
  from: "Navin <no-reply@navin.test>",
  to: "ada@example.test",
  subject: "Hi",
  text: "Body",
};

test("mail-resend: posts the full payload with bearer auth and maps the response id", async () => {
  const { fetch, requests } = mockFetch(() => Response.json({ id: "re_123" }));
  const mail = createResendMail({ apiKey: "re_test_key", fetch });
  assert.equal(mail.kind, "resend");

  const bytes = new Uint8Array([0, 1, 2, 250]);
  const message: MailMessage = {
    from: "Navin <no-reply@navin.test>",
    to: "ada@example.test",
    subject: "Your invite",
    html: "<p>Hello</p>",
    text: "Hello",
    replyTo: "support@navin.test",
    cc: ["grace@example.test"],
    bcc: "ops@navin.test",
    tags: [{ name: "category", value: "invite" }],
    attachments: [
      { filename: "invite.txt", content: "hello", contentType: "text/plain" },
      { filename: "data.bin", content: bytes },
    ],
    headers: { "X-Entity-Ref-ID": "invite-1" },
  };
  const result = await mail.send(message);

  assert.deepEqual(result, { messageId: "re_123", provider: "resend" });
  assert.equal(requests.length, 1);
  const request = requests[0]!;
  assert.equal(request.url, "https://api.resend.com/emails");
  assert.equal(request.method, "POST");
  assert.equal(request.headers["authorization"], "Bearer re_test_key");
  assert.equal(request.headers["content-type"], "application/json");
  assert.deepEqual(request.body, {
    from: "Navin <no-reply@navin.test>",
    to: ["ada@example.test"],
    subject: "Your invite",
    html: "<p>Hello</p>",
    text: "Hello",
    reply_to: "support@navin.test",
    cc: ["grace@example.test"],
    bcc: ["ops@navin.test"],
    tags: [{ name: "category", value: "invite" }],
    attachments: [
      { filename: "invite.txt", content: "aGVsbG8=", content_type: "text/plain" },
      { filename: "data.bin", content: Buffer.from(bytes).toString("base64") },
    ],
    headers: { "X-Entity-Ref-ID": "invite-1" },
  });
  assert.equal(encodeResendAttachmentContent("héllo"), Buffer.from("héllo", "utf8").toString("base64"));
});

test("mail-resend: omits absent optional fields, accepts recipient arrays and honours baseUrl", async () => {
  const { fetch, requests } = mockFetch(() => Response.json({ id: "re_min" }, { status: 201 }));
  const mail = createResendMail({ apiKey: "k", baseUrl: "https://eu.resend.example/", fetch });
  const result = await mail.send({
    from: "a@navin.test",
    to: ["b@example.test", "c@example.test"],
    subject: "Hi",
    text: "Body",
  });

  assert.deepEqual(result, { messageId: "re_min", provider: "resend" });
  assert.equal(requests.length, 1);
  assert.equal(requests[0]!.url, "https://eu.resend.example/emails");
  assert.deepEqual(requests[0]!.body, {
    from: "a@navin.test",
    to: ["b@example.test", "c@example.test"],
    subject: "Hi",
    text: "Body",
  });
});

test("mail-resend: 422 is permanent while 408/425/429/5xx are transient, with provider and status", async () => {
  const cases: Array<[number, "permanent" | "transient"]> = [
    [400, "permanent"],
    [401, "permanent"],
    [404, "permanent"],
    [422, "permanent"],
    [408, "transient"],
    [425, "transient"],
    [429, "transient"],
    [500, "transient"],
    [503, "transient"],
  ];
  for (const [status, kind] of cases) {
    const { fetch } = mockFetch(() =>
      Response.json({ statusCode: status, name: "validation_error", message: `failure ${status}` }, { status }),
    );
    const mail = createResendMail({ apiKey: "k", fetch });
    await assert.rejects(
      () => mail.send(baseMessage),
      (error: unknown) => {
        assert.ok(error instanceof MailDeliveryError, `status ${status}`);
        assert.equal(error.kind, kind, `status ${status}`);
        assert.equal(error.statusCode, status);
        assert.equal(error.provider, "resend");
        assert.match(error.message, new RegExp(String(status)));
        assert.match(error.message, new RegExp(`failure ${status}`));
        return true;
      },
    );
  }
});

test("mail-resend: non-JSON error bodies are surfaced and Retry-After becomes retryAfterSeconds", async () => {
  const upstream = mockFetch(() => new Response("upstream unavailable", { status: 502 }));
  const first = createResendMail({ apiKey: "k", fetch: upstream.fetch });
  await assert.rejects(
    () => first.send(baseMessage),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "transient");
      assert.equal(error.statusCode, 502);
      assert.match(error.message, /upstream unavailable/);
      return true;
    },
  );

  const limited = mockFetch(
    () => Response.json({ message: "Too many requests" }, { status: 429, headers: { "Retry-After": "12" } }),
  );
  const second = createResendMail({ apiKey: "k", fetch: limited.fetch });
  await assert.rejects(
    () => second.send(baseMessage),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "transient");
      assert.equal(error.statusCode, 429);
      assert.equal(error.retryAfterSeconds, 12);
      return true;
    },
  );
});

test("mail-resend: network failures are classified as transient", async () => {
  const cause = new TypeError("fetch failed");
  const mail = createResendMail({
    apiKey: "k",
    fetch: async () => {
      throw cause;
    },
  });
  await assert.rejects(
    () => mail.send(baseMessage),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "transient");
      assert.equal(error.provider, "resend");
      assert.equal(error.statusCode, undefined);
      assert.equal(error.cause, cause);
      return true;
    },
  );
});

test("mail-resend: a 2xx without a message id is a transient provider error", async () => {
  const { fetch } = mockFetch(() => Response.json({ ok: true }));
  const mail = createResendMail({ apiKey: "k", fetch });
  await assert.rejects(
    () => mail.send(baseMessage),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "transient");
      assert.equal(error.provider, "resend");
      assert.equal(error.statusCode, 200);
      return true;
    },
  );
});
