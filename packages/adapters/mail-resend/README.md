# `@navin_hill/mail-resend`

Resend mail adapter over the HTTP API, compatible with Workers and Node, with normalized error classification.

## Overview

Implements the `MailAdapter` port from `@navin_hill/contracts` by POSTing JSON to Resend's `/emails` endpoint. It relies only on `fetch`, `TextEncoder` and `btoa`/`atob`, so it runs unchanged on Node, Cloudflare Workers, Vercel and Netlify. Choose it for hosted transactional email through a Resend API key; use `@navin_hill/mail-smtp` for SMTP relays or `@navin_hill/mail-cloudflare` for the Workers `send_email` binding.

## Install

```sh
pnpm add @navin_hill/mail-resend
```

Depends only on `@navin_hill/contracts`. No environment variables are read; pass `apiKey` in options. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createResendMail } from "@navin_hill/mail-resend";

const mail = createResendMail({ apiKey: "re_..." });

const result = await mail.send({
  from: "Navin <no-reply@example.com>",
  to: ["ada@example.com"],
  subject: "Your invite",
  html: "<p>Join</p>",
  text: "Join",
  replyTo: "support@example.com",
  cc: ["grace@example.com"],
  tags: [{ name: "category", value: "invite" }],
  attachments: [
    { filename: "invite.txt", content: "hello", contentType: "text/plain" },
    { filename: "data.bin", content: new Uint8Array([0, 1, 2, 250]) },
  ],
  headers: { "X-Entity-Ref-ID": "invite-1" },
});
// result: { messageId: "re_...", provider: "resend" }
```

## Options and API

`createResendMail(options: ResendMailOptions): MailAdapter`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `apiKey` | `string` | required | Resend API key, sent as `Authorization: Bearer`. |
| `baseUrl` | `string` | `https://api.resend.com` | API base URL; requests go to `${baseUrl}/emails`. |
| `fetch` | `ResendFetch` | `globalThis.fetch` | Custom fetch (tests, proxies). |

Exports: `createResendMail`, `encodeResendAttachmentContent(content: string | Uint8Array): string`, and types `ResendMailOptions`, `ResendFetch`. The returned adapter has `kind: "resend"`.

## Notes

- Payload mapping: `to`, `cc` and `bcc` are normalized to string arrays; `replyTo` becomes `reply_to`; `tags` map to `{ name, value }`; `headers` pass through; absent optional fields are omitted, and empty `tags`, `attachments` or `headers` are omitted.
- Attachments always travel base64-encoded: a string `content` is UTF-8 encoded and then base64-encoded (`encodeResendAttachmentContent`), and a `Uint8Array` is base64-encoded directly. `contentType` maps to `content_type`, and `filename` is preserved.
- Success returns `{ messageId, provider: "resend" }` using the `id` from the JSON response. A 2xx response with a missing or empty `id` throws a transient `MailDeliveryError` with `statusCode` set to the response status.
- Non-2xx responses throw `MailDeliveryError` (`provider: "resend"`, `statusCode`): 408, 425, 429 and 5xx are `transient`; other statuses (400, 401, 404, 422, ...) are `permanent`. The message includes the status and a detail taken from the response JSON `message` or `error`, or the raw body, truncated to 300 characters.
- `Retry-After` is parsed as seconds or an HTTP date and, when positive, exposed as `retryAfterSeconds` on the error.
- Fetch/network failures and response-body failures are classified through `classifyMailError` as transient errors with `provider: "resend"` and the original `cause`.
- The adapter does not pre-validate messages; Resend's API errors surface as permanent errors.

## Related packages

- `@navin_hill/mail-smtp`
- `@navin_hill/mail-cloudflare`
- `@navin_hill/mail-console`
- `@navin_hill/notifications-webhook`
- `@navin_hill/contracts`
