import assert from "node:assert/strict";
import { test } from "node:test";

import { MailDeliveryError, type MailMessage } from "@navin_hill/contracts";

import {
  createSmtpMail,
  createSmtpTransport,
  type SmtpTransportLike,
  type SmtpTransportMessage,
  type SmtpTransportResult,
} from "./index.ts";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function fakeTransport(result: SmtpTransportResult): { transport: SmtpTransportLike; sent: SmtpTransportMessage[] } {
  const sent: SmtpTransportMessage[] = [];
  const transport: SmtpTransportLike = {
    async sendMail(message) {
      sent.push(message);
      return result;
    },
  };
  return { transport, sent };
}

function failingTransport(error: unknown): SmtpTransportLike {
  return {
    async sendMail() {
      throw error;
    },
  };
}

test("mail-smtp: maps the message onto the transport and returns the transport message id", async () => {
  const { transport, sent } = fakeTransport({ messageId: "<abc123@navin.test>" });
  const mail = createSmtpMail({
    host: "smtp.navin.test",
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user: "u", pass: "p" },
    transport,
  });
  assert.equal(mail.kind, "smtp");

  const bytes = new Uint8Array([1, 2, 3]);
  const message: MailMessage = {
    from: "Navin <no-reply@navin.test>",
    to: "ada@example.test",
    subject: "Your invite",
    html: "<p>Join</p>",
    text: "Join",
    replyTo: "support@navin.test",
    cc: ["grace@example.test"],
    bcc: "ops@navin.test",
    headers: { "X-Entity-Ref-ID": "invite-1" },
    tags: [
      { name: "category", value: "invite" },
      { name: "org", value: "acme" },
    ],
    attachments: [
      { filename: "invite.txt", content: "hello", contentType: "text/plain" },
      { filename: "logo.png", content: bytes },
    ],
  };
  const result = await mail.send(message);

  assert.deepEqual(result, { messageId: "<abc123@navin.test>", provider: "smtp" });
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0], {
    from: "Navin <no-reply@navin.test>",
    to: "ada@example.test",
    subject: "Your invite",
    html: "<p>Join</p>",
    text: "Join",
    replyTo: "support@navin.test",
    cc: ["grace@example.test"],
    bcc: "ops@navin.test",
    headers: {
      "X-Entity-Ref-ID": "invite-1",
      "X-Tags": JSON.stringify(message.tags),
    },
    attachments: [
      { filename: "invite.txt", content: "hello", contentType: "text/plain" },
      { filename: "logo.png", content: bytes },
    ],
  });
  assert.deepEqual(JSON.parse(sent[0]!.headers!["X-Tags"]!), message.tags);
});

test("mail-smtp: tags become X-Tags JSON even without other headers; absent fields stay absent", async () => {
  const { transport, sent } = fakeTransport({ messageId: "<two@navin.test>" });
  const mail = createSmtpMail({ host: "smtp.navin.test", port: 587, transport });
  const tags = [{ name: "kind", value: "alert" }];
  const result = await mail.send({
    from: "no-reply@navin.test",
    to: ["ada@example.test", "grace@example.test"],
    subject: "Alert",
    text: "Disk almost full",
    tags,
  });

  assert.equal(result.messageId, "<two@navin.test>");
  const first = sent[0]!;
  assert.equal(first.html, undefined);
  assert.equal(first.replyTo, undefined);
  assert.equal(first.cc, undefined);
  assert.equal(first.bcc, undefined);
  assert.equal(first.attachments, undefined);
  assert.deepEqual(first, {
    from: "no-reply@navin.test",
    to: ["ada@example.test", "grace@example.test"],
    subject: "Alert",
    text: "Disk almost full",
    headers: { "X-Tags": JSON.stringify(tags) },
  });
});

test("mail-smtp: falls back to a generated uuid id and the adapter default from", async () => {
  const { transport, sent } = fakeTransport({});
  const mail = createSmtpMail({
    host: "smtp.navin.test",
    port: 465,
    from: "Navin <no-reply@navin.test>",
    transport,
  });
  const result = await mail.send({ from: "", to: "ada@example.test", subject: "Hi", text: "Body" });

  assert.equal(sent[0]!.from, "Navin <no-reply@navin.test>");
  assert.equal(sent[0]!.headers, undefined);
  assert.match(result.messageId, UUID_PATTERN);
  assert.equal(result.provider, "smtp");
});

test("mail-smtp: a message without any sender address is a permanent error and never reaches the transport", async () => {
  const { transport, sent } = fakeTransport({ messageId: "unused" });
  const mail = createSmtpMail({ host: "smtp.navin.test", port: 587, transport });
  await assert.rejects(
    () => mail.send({ from: "   ", to: "ada@example.test", subject: "Hi", text: "Body" }),
    (error: unknown) => {
      assert.ok(error instanceof MailDeliveryError);
      assert.equal(error.kind, "permanent");
      assert.equal(error.provider, "smtp");
      return true;
    },
  );
  assert.equal(sent.length, 0);
});

test("mail-smtp: classifies EENVELOPE/EAUTH/EINVAL/550-style permanent and timeout/connection/4xx/5xx transient", async () => {
  const cases: Array<{ label: string; error: unknown; kind: "permanent" | "transient"; statusCode?: number }> = [
    {
      label: "EENVELOPE 550",
      error: Object.assign(new Error("Mail command failed: 550 5.1.1 <ada@example.test>: Recipient address rejected"), {
        code: "EENVELOPE",
        responseCode: 550,
      }),
      kind: "permanent",
      statusCode: 550,
    },
    {
      label: "EAUTH 535",
      error: Object.assign(new Error("Invalid login: 535 5.7.8 Authentication failed"), {
        code: "EAUTH",
        responseCode: 535,
      }),
      kind: "permanent",
      statusCode: 535,
    },
    {
      label: "EINVAL",
      error: Object.assign(new Error("Invalid recipient address"), { code: "EINVAL" }),
      kind: "permanent",
    },
    {
      label: "550-style message",
      error: new Error("550 5.1.1 <ada@example.test>: mailbox unavailable"),
      kind: "permanent",
      statusCode: 550,
    },
    {
      label: "550-style after failure prefix",
      error: new Error("RCPT TO failed: 550 mailbox unavailable"),
      kind: "permanent",
      statusCode: 550,
    },
    {
      label: "nodemailer permanent flag",
      error: Object.assign(new Error("Message rejected"), { permanent: true }),
      kind: "permanent",
    },
    {
      label: "ETIMEDOUT",
      error: Object.assign(new Error("Connection timeout"), { code: "ETIMEDOUT" }),
      kind: "transient",
    },
    {
      label: "ECONNECTION",
      error: Object.assign(new Error("Connection closed unexpectedly"), { code: "ECONNECTION" }),
      kind: "transient",
    },
    {
      label: "SMTP 450",
      error: Object.assign(new Error("Mail command failed: 450 4.2.0 Greylisted, try again later"), {
        code: "EENVELOPE",
        responseCode: 450,
      }),
      kind: "transient",
      statusCode: 450,
    },
    {
      label: "SMTP 421",
      error: new Error("421 4.7.0 Service temporarily unavailable"),
      kind: "transient",
      statusCode: 421,
    },
    {
      label: "HTTP-style 503 via classifyMailError",
      error: Object.assign(new Error("Upstream unavailable"), { statusCode: 503 }),
      kind: "transient",
      statusCode: 503,
    },
    {
      label: "unknown error",
      error: new Error("something odd happened"),
      kind: "transient",
    },
  ];

  for (const entry of cases) {
    const mail = createSmtpMail({
      host: "smtp.navin.test",
      port: 587,
      transport: failingTransport(entry.error),
    });
    await assert.rejects(
      () => mail.send({ from: "no-reply@navin.test", to: "ada@example.test", subject: "Hi", text: "Body" }),
      (error: unknown) => {
        assert.ok(error instanceof MailDeliveryError, entry.label);
        assert.equal(error.kind, entry.kind, entry.label);
        assert.equal(error.provider, "smtp", entry.label);
        assert.equal(error.statusCode, entry.statusCode, entry.label);
        assert.equal(error.cause, entry.error, entry.label);
        return true;
      },
    );
  }
});

test("mail-smtp: createSmtpTransport builds a reusable nodemailer transporter without connecting", () => {
  const transport = createSmtpTransport({
    host: "smtp.navin.test",
    port: 2525,
    secure: false,
    auth: { user: "u", pass: "p" },
  });
  assert.equal(typeof transport.sendMail, "function");
  assert.equal(typeof transport.verify, "function");
  assert.equal(typeof transport.close, "function");
  transport.close();

  const mail = createSmtpMail({
    host: "smtp.navin.test",
    port: 587,
    secure: false,
    auth: { user: "u", pass: "p" },
  });
  assert.equal(mail.kind, "smtp");
});
