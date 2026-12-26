# `@navin_hill/notifications-webhook`

Outbound webhook sender adapter (generic HMAC-signed, Slack, Discord) behind the `WebhookSender` port.

## Overview

Implements the `WebhookSender` port from `@navin_hill/contracts` for the notifications outbox. `createWebhookSender` POSTs a JSON payload to a per-message URL in one of three modes: a generic `{ event, data, timestamp }` envelope (default), a Slack incoming webhook body, or a Discord webhook body. It uses `fetch` and Web Crypto only (no `node:crypto`), so it runs on Node, Cloudflare Workers and browsers. HTTP responses of any status are returned to the caller rather than thrown, leaving retry and dead-letter policy to the outbox.

## Install

```sh
pnpm add @navin_hill/notifications-webhook
```

Depends only on `@navin_hill/contracts`. No environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createWebhookSender } from "@navin_hill/notifications-webhook";

const sender = createWebhookSender({ mode: "generic", timeoutMs: 10_000 });

const result = await sender.send({
  url: "https://hooks.example.com/navin",
  event: "invitation.created",
  payload: { organizationId: "org_1", email: "ada@example.com" },
  secret: "whsec_...",
  headers: { Authorization: "Bearer endpoint-token" },
});
// result: { status: 200, body: "ok" }
```

## Options and API

`createWebhookSender(options?: WebhookSenderOptions): WebhookSender`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `"generic" \| "slack" \| "discord"` | `"generic"` | Payload format. |
| `timeoutMs` | `number` | `10_000` | Per-request timeout; `<= 0` disables the abort signal. |
| `fetch` | `typeof fetch` | `globalThis.fetch` | Custom fetch (tests, proxies). |
| `now` | `() => number` | `Date.now` | Clock for the envelope timestamp and signature. |

Exports: `createWebhookSender`, `signWebhookPayload(secret, timestamp, body)` (returns `t=<unix>,v1=<hex>` where the hex value is HMAC-SHA256(`secret`, `${timestamp}.${body}`)), and types `WebhookMode`, `WebhookFetch`, `WebhookSenderOptions`, `WebhookEnvelope`. The sender has `kind: "webhook"`.

## Notes

- Envelope: `{ event, data, timestamp }`, where `data` is `payload ?? null` and `timestamp` is the ISO string of `now()` truncated to whole seconds.
- Body formats:
  - `generic`: the envelope serialized as JSON.
  - `slack`: `{ "text": "*<event>*\n<pretty-printed envelope JSON>" }`.
  - `discord`: `{ "content": "**<event>**\n<pretty-printed envelope JSON>" }`.
- Request headers: `content-type: application/json`, `user-agent: navin-webhook/1.0`, `X-Navin-Event: <event>`. Entries from `message.headers` are merged in, except reserved names (`content-type`, `user-agent`, `x-navin-event`, `x-navin-signature`, case-insensitive) which cannot be overridden.
- Signing: when `message.secret` is a non-empty value, `X-Navin-Signature: t=<unix>,v1=<hex>` is added, computed over the exact body bytes sent. This applies in all modes. Without a secret, no signature header is sent.
- Non-2xx HTTP responses are not thrown: `send()` resolves to `{ status, body }` with `body` read as text, so the outbox can decide retries. Only network failures, response-read failures and timeouts throw; they are `MailDeliveryError` with `kind: "transient"` and `provider: "webhook"` (classified through `classifyMailError`, original error as `cause`).
- A missing or blank `url` throws a `MailDeliveryError` with `kind: "permanent"` and `provider: "webhook"` before any request is made.
- Timeouts use `AbortSignal.timeout` where available and fall back to an `AbortController` timer.

## Related packages

- `@navin_hill/notifications`
- `@navin_hill/mail-resend`
- `@navin_hill/mail-console`
- `@navin_hill/contracts`
- `@navin_hill/runtime-cloudflare`
