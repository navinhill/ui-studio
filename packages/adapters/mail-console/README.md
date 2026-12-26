# `@navin_hill/mail-console`

Console mail adapter for local development, demos and tests.

## Overview

Implements the `MailAdapter` port from `@navin_hill/contracts` without performing any network I/O. Each `send()` logs one summary line, optionally hands the full `MailMessage` to a sink, and returns a synthetic message id. Use it in local development, tests and demos in place of a real provider; swap in `@navin_hill/mail-resend`, `@navin_hill/mail-smtp` or `@navin_hill/mail-cloudflare` for delivery.

## Install

```sh
pnpm add @navin_hill/mail-console
```

Depends only on `@navin_hill/contracts`. No environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createConsoleMail } from "@navin_hill/mail-console";

const sent: unknown[] = [];
const mail = createConsoleMail({
  sink: (message) => sent.push(message),
  logger: (line) => console.info(line),
});

const result = await mail.send({
  from: "no-reply@example.com",
  to: ["ada@example.com", "grace@example.com"],
  subject: "Your invite",
  text: "Join us",
});
// Logs: [mail:console] no-reply@example.com -> ada@example.com, grace@example.com :: Your invite (console_<uuid>)
// result: { messageId: "console_<uuid>", provider: "console" }
```

## Options and API

`createConsoleMail(options?: ConsoleMailOptions): MailAdapter`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `sink` | `(message: MailMessage) => void` | none | Receives every full `MailMessage` after it is logged. |
| `logger` | `(line: string) => void` | `console.log` | Receives the single-line summary. |

`ConsoleMailOptions` is the only exported type. The returned adapter has `kind: "console"`.

## Notes

- Log line format: `[mail:console] <from> -> <to> :: <subject> (<messageId>)`, where array recipients are joined with `", "`.
- `messageId` is `console_${crypto.randomUUID()}`; `provider` is `"console"`.
- The log line contains only sender, recipients, subject and id. The `sink` receives the original message unchanged, including `html`, `text`, `tags`, `attachments`, `headers`, `cc`, `bcc` and `replyTo`.
- No validation is performed and nothing leaves the process; delivery errors cannot occur.
- When no `logger` is supplied, lines go to `console.log`.

## Related packages

- `@navin_hill/mail-resend`
- `@navin_hill/mail-smtp`
- `@navin_hill/mail-cloudflare`
- `@navin_hill/notifications-webhook`
- `@navin_hill/contracts`
