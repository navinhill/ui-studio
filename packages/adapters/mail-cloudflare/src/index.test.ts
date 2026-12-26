import assert from "node:assert/strict";
import { test } from "node:test";

import { MailDeliveryError, type MailMessage } from "@navin_hill/contracts";

import {
  createCloudflareMail,
  type CloudflareEmailMessage,
  type CloudflareSendEmailBinding,
} from "./index.ts";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function fakeBinding(): { binding: CloudflareSendEmailBinding; sent: CloudflareEmailMessage[] } {
  const sent: CloudflareEmailMessage[] = [];
  const binding: CloudflareSendEmailBinding = {
    async send(message) {
      sent.push(message);
    },
  };
  return { binding, sent };
}

test("mail-cloudflare: validates, maps fields onto the binding and returns a uuid message id", async () => {
  const { binding, sent } = fakeBinding();
  const mail = createCloudflareMail({ binding });
  assert.equal(mail.kind, "cloudflare");

  const message: MailMessage = {
    from: "Navin <no-reply@navin.test>",
    to: ["ada@example.test", "grace@example.test"],
    subject: "Your invite",
    html: "<p>Join</p>",
    text: "Join",
    replyTo: "support@navin.test",
    cc: "ops@example.test",
    bcc: ["audit@example.test"],
    tags: [{ name: "category", value: "invite" }],
    attachments: [{ filename: "invite.ics", content: "ignored" }],
    headers: { "X-Entity-Ref-ID": "invite-1" },
  };
  const result = await mail.send(message);

  assert.deepEqual(sent, [
    {
      from: "Navin <no-reply@navin.test>",
      to: ["ada@example.test", "grace@example.test"],
      subject: "Your invite",
      html: "<p>Join</p>",
      text: "Join",
      replyTo: "support@navin.test",
      cc: "ops@example.test",
      bcc: ["audit@example.test"],
      headers: { "X-Entity-Ref-ID": "invite-1" },
    },
  ]);
  assert.equal(result.provider, "cloudflare");
  assert.match(result.messageId, UUID_PATTERN);

  const second = await mail.send({ from: "no-reply@navin.test", to: "ada@example.test", subject: "Minimal", text: "Hi" });
  assert.match(second.messageId, UUID_PATTERN);
  assert.notEqual(second.messageId, result.messageId);
  assert.deepEqual(sent[1], {
    from: "no-reply@navin.test",
    to: "ada@example.test",
    subject: "Minimal",
    text: "Hi",
  });
});

test("mail-cloudflare: rejects invalid from/to/subject as permanent without calling the binding", async () => {
  const { binding, sent } = fakeBinding();
  const mail = createCloudflareMail({ binding });
  const invalid: Array<[string, MailMessage]> = [
    ["blank from", { from: "   ", to: "ada@example.test", subject: "Hi", text: "Body" }],
    ["empty to", { from: "no-reply@navin.test", to: "", subject: "Hi", text: "Body" }],
    ["empty to list", { from: "no-reply@navin.test", to: [], subject: "Hi", text: "Body" }],
    ["blank recipient", { from: "no-reply@navin.test", to: ["ada@example.test", " "], subject: "Hi", text: "Body" }],
    ["blank subject", { from: "no-reply@navin.test", to: "ada@example.test", subject: "  ", text: "Body" }],
  ];

  for (const [label, message] of invalid) {
    await assert.rejects(
      () => mail.send(message),
      (error: unknown) => {
        assert.ok(error instanceof MailDeliveryError, label);
        assert.equal(error.kind, "permanent", label);
        assert.equal(error.provider, "cloudflare", label);
        return true;
      },
    );
  }
  assert.equal(sent.length, 0);
});

test("mail-cloudflare: binding failures are transient unless the message is clearly invalid", async () => {
  const cases: Array<{ label: string; error: unknown; kind: "permanent" | "transient"; statusCode?: number }> = [
    { label: "network error", error: new Error("network connection lost"), kind: "transient" },
    { label: "generic failure", error: new Error("binding temporarily unavailable"), kind: "transient" },
    { label: "non-Error throw", error: "socket hang up", kind: "transient" },
    { label: "invalid address", error: new Error("Invalid 'to' address: ada"), kind: "permanent" },
    { label: "destination not allowed", error: new Error("Destination address is not allowed"), kind: "permanent" },
    { label: "missing content", error: new Error("One of html or text is required"), kind: "permanent" },
    { label: "unverified destination", error: new Error("Destination address is not verified"), kind: "permanent" },
    { label: "422 status", error: Object.assign(new Error("Unprocessable message"), { statusCode: 422 }), kind: "permanent", statusCode: 422 },
    { label: "503 status", error: Object.assign(new Error("Service unavailable"), { statusCode: 503 }), kind: "transient", statusCode: 503 },
  ];

  for (const entry of cases) {
    const binding: CloudflareSendEmailBinding = {
      async send() {
        throw entry.error;
      },
    };
    const mail = createCloudflareMail({ binding });
    await assert.rejects(
      () => mail.send({ from: "no-reply@navin.test", to: "ada@example.test", subject: "Hi", text: "Body" }),
      (error: unknown) => {
        assert.ok(error instanceof MailDeliveryError, entry.label);
        assert.equal(error.kind, entry.kind, entry.label);
        assert.equal(error.provider, "cloudflare", entry.label);
        assert.equal(error.statusCode, entry.statusCode, entry.label);
        assert.equal(error.cause, entry.error, entry.label);
        return true;
      },
    );
  }
});
