# `@navin_hill/mail-smtp`

SMTP mail adapter built on Nodemailer for Node, Bun and self-hosted runtimes.

## Overview

Implements the `MailAdapter` port from `@navin_hill/contracts` using Nodemailer's SMTP transport. Choose it for self-hosted or Node/Bun deployments that send through an SMTP relay, or when you need to supply a pre-built transport (for example a pooled transporter). It depends on Nodemailer and is not aimed at Cloudflare Workers; use `@navin_hill/mail-resend` or `@navin_hill/mail-cloudflare` there.

## Install

```sh
pnpm add @navin_hill/mail-smtp
```

Depends on `@navin_hill/contracts` and `nodemailer` (`^11.3.0`). No environment variables are read; pass connection settings in options. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createSmtpMail } from "@navin_hill/mail-smtp";

const mail = createSmtpMail({
  host: "smtp.example.com",
  port: 587,
  secure: false,
  requireTLS: true,
  auth: { user: "smtp-user", pass: "smtp-pass" },
  from: "no-reply@example.com",
});

const result = await mail.send({
  from: "Navin <no-reply@example.com>",
  to: "ada@example.com",
  subject: "Your invite",
  text: "Join",
  tags: [{ name: "category", value: "invite" }],
  attachments: [{ filename: "invite.txt", content: "hello", contentType: "text/plain" }],
});
// result: { messageId: "<transport id or uuid>", provider: "smtp" }
```

## Options and API

`createSmtpMail(options: SmtpMailOptions): MailAdapter`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `host` | `string` | required | SMTP server host. |
| `port` | `number` | required | SMTP server port. |
| `secure` | `boolean` | `port === 465` | Implicit TLS; when false, STARTTLS is used if the server offers it. |
| `auth` | `{ user: string; pass: string }` | none | SMTP credentials. |
| `requireTLS` | `boolean` | none | Require STARTTLS through Nodemailer. |
| `from` | `string` | none | Default sender used when `message.from` is missing or blank. |
| `transport` | `SmtpTransportLike` | built from connection options | Pre-built transport with `sendMail(message)`, optional `verify()` and `close()`. |

Exports: `createSmtpMail`, `createSmtpTransport(options: SmtpConnectionOptions)` (returns a Nodemailer transporter; no connection is opened until the first `send`/`verify`), plus types `SmtpAuthOptions`, `SmtpConnectionOptions`, `SmtpTransportAttachment`, `SmtpTransportMessage`, `SmtpTransportResult`, `SmtpTransportLike`, `SmtpMailOptions`. The adapter has `kind: "smtp"`.

## Notes

- Sender resolution: `message.from` when non-blank, otherwise `options.from`. If neither is present, `send` throws a permanent `MailDeliveryError` (`provider: "smtp"`) without calling the transport.
- Field mapping: `to`, `subject`, `html`, `text`, `replyTo`, `cc`, `bcc`, `headers` and `attachments` are forwarded to `sendMail`. Attachments map to `{ filename, content, contentType? }` (string content is passed through as-is). `tags` are serialized as a JSON `X-Tags` header, overriding any `X-Tags` in `message.headers`.
- `messageId` uses the transport result's `messageId` when non-empty, otherwise a generated `crypto.randomUUID()`. `provider` is `"smtp"`.
- Errors become `MailDeliveryError` with `provider: "smtp"` and the original error as `cause`. Numeric `responseCode` is classified as permanent for 5xx except 503, transient for 503 and 4xx, and becomes `statusCode`. `permanent === true` is permanent. Nodemailer codes `EENVELOPE`, `EAUTH`, `EINVAL`, `ENOAUTH`, `ECONFIG`, `EMESSAGE`, `EMAXRECIPIENTS`, `EOTP`, `EFILEACCESS`, `EURLACCESS`, `ESENDMAIL` are permanent; `ETIMEDOUT`, `ECONNECTION`, `ESOCKET`, `EDNS`, `ETLS`, `EPROTOCOL`, `EABORT`, `ESTREAM`, `EMAXLIMIT`, `EPROXY`, `EFETCH`, `EOAUTH2` are transient and delegated to `classifyMailError`.
- Without a structured code, 4xx/5xx replies embedded in the message (for example `550 5.1.1 ...`) are extracted; other failures fall back to the shared classifier, which uses `statusCode`/`status` (408/425/429/5xx transient) or defaults to transient.
- `createSmtpTransport` is separate from `createSmtpMail` so a transporter can be reused or built once and passed via `transport`.

## Related packages

- `@navin_hill/mail-resend`
- `@navin_hill/mail-cloudflare`
- `@navin_hill/mail-console`
- `@navin_hill/runtime-node`
- `@navin_hill/contracts`
