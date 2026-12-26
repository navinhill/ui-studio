# `@navin_hill/mail-cloudflare`

Cloudflare Email binding mail adapter for Workers.

## Overview

Implements the `MailAdapter` port from `@navin_hill/contracts` over the Cloudflare Workers `send_email` binding (a structural subset typed as `CloudflareSendEmailBinding` with a single `send(message)` method). Choose it when sending from a Worker through Cloudflare Email Routing / the `send_email` binding; use `@navin_hill/mail-resend` for an HTTP API or `@navin_hill/mail-smtp` on Node/Bun.

## Install

```sh
pnpm add @navin_hill/mail-cloudflare
```

Depends on `@navin_hill/contracts`. Configure a `send_email` binding in your Worker (for example `[[send_email]]` in `wrangler.toml`) and pass the binding object in options; no environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createCloudflareMail, type CloudflareSendEmailBinding } from "@navin_hill/mail-cloudflare";

export default {
  async fetch(_request: Request, env: { EMAIL: CloudflareSendEmailBinding }) {
    const mail = createCloudflareMail({ binding: env.EMAIL });
    const result = await mail.send({
      from: "no-reply@example.com",
      to: ["ada@example.com"],
      subject: "Your invite",
      html: "<p>Join</p>",
      text: "Join",
      replyTo: "support@example.com",
      headers: { "X-Entity-Ref-ID": "invite-1" },
    });
    // result: { messageId: "<uuid>", provider: "cloudflare" }
    return Response.json(result);
  },
};
```

## Options and API

| Export | Kind | Description |
| --- | --- | --- |
| `createCloudflareMail(options)` | function | Returns a `MailAdapter` with `kind: "cloudflare"`. |
| `CloudflareMailOptions` | interface | `{ binding: CloudflareSendEmailBinding }` (required). |
| `CloudflareSendEmailBinding` | interface | `{ send(message: CloudflareEmailMessage): Promise<void> }`. |
| `CloudflareEmailMessage` | interface | Binding payload: `from`, `to`, `subject`, `html?`, `text?`, `replyTo?`, `cc?`, `bcc?`, `headers?`. |

The adapter forwards `from`, `to`, `subject`, `html`, `text`, `replyTo`, `cc`, `bcc` and `headers` onto the binding and returns `{ messageId, provider: "cloudflare" }`.

## Notes

- `tags` and `attachments` from `MailMessage` are not forwarded; the `send_email` binding has no support for them.
- `messageId` is a locally generated UUID (`crypto.randomUUID()`), because `send()` on the binding returns `void` and exposes no provider id.
- The adapter validates before calling the binding: `from` must be a non-empty string, `to` must be a non-empty string or a non-empty array of non-empty strings, and `subject` must be non-empty. Violations throw `MailDeliveryError` with `kind: "permanent"` and `provider: "cloudflare"` without touching the binding.
- A missing or malformed binding throws `MailDeliveryError` with `kind: "transient"` ("Cloudflare SendEmail binding is not available").
- Binding failures are normalized to `MailDeliveryError` (`provider: "cloudflare"`): a numeric `statusCode`/`status` is transient for 408, 425, 429 and 5xx, otherwise permanent; message text matching validation keywords (`invalid`, `malformed`, `unsupported`, `must be`, `required`, `missing`, `not allowed`, `not verified`, `rejected`, etc.) is permanent; other errors (network/transient Worker failures) are transient via `classifyMailError`. `statusCode` and `cause` are preserved when available.

## Related packages

- `@navin_hill/mail-resend`
- `@navin_hill/mail-smtp`
- `@navin_hill/mail-console`
- `@navin_hill/runtime-cloudflare`
- `@navin_hill/contracts`
