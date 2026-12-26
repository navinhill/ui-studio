# @navin_hill/notifications

Notifications feature: in-app notifications, preferences, a transactional outbox with retries, webhook endpoints and React Email templates.

## Overview

`@navin_hill/notifications` exposes the notification services from `@navin_hill/core`. In-app notifications, email and webhook deliveries fan out from one outbox; per-user, per-category preferences decide which channels are used. The package has three entries: the pure `.` service surface, `./react` screens built on `@navin_hill/ui-studio` primitives and tokens, and `./email` React Email templates rendered with `@react-email/components` / `@react-email/render`. Mail and webhook delivery are ports (`MailAdapter`, `WebhookSender`) implemented by adapters such as `@navin_hill/mail-resend` or `@navin_hill/notifications-webhook`.

## Install

```sh
pnpm add @navin_hill/notifications
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import tokens once:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx, ./email -> ./src/email.ts); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { dispatchOutbox, notify } from "@navin_hill/notifications";
import { renderEmailTemplate } from "@navin_hill/notifications/email";
import type { MailAdapter } from "@navin_hill/contracts";
import type { SystemsDb } from "@navin_hill/db";

export async function announce(db: SystemsDb, organizationId: string, userId: string, mail: MailAdapter) {
  await notify(db, {
    organizationId,
    userIds: [userId],
    category: "projects",
    title: "Project shared with you",
    actionUrl: "https://app.example.test/projects/123",
    email: {
      template: "notification",
      data: { title: "Project shared with you", actionUrl: "https://app.example.test/projects/123" },
    },
    webhookEvent: "project.shared",
    webhookData: { projectId: "proj_123" },
  });
  return dispatchOutbox(db, {
    mail,
    renderEmail: (input) => renderEmailTemplate(input, { appName: "Acme", from: "Acme <no-reply@acme.test>" }),
    defaultFrom: "Acme <no-reply@acme.test>",
    limit: 25,
  });
}
```

## API

- `.` — `createNotification`, `listNotifications`, `updateNotification`, `getNotificationPreference`, `listNotificationPreferences`, `updateNotificationPreference`, `enqueueOutbox`, `listOutbox`, `dispatchOutbox`, `notify`, `notifyOrgAdmins`, `raiseAlert`, `listWebhookEndpoints`, `createWebhookEndpoint`, `deleteWebhookEndpoint`, `enqueueWebhookEvent`; types `NotifyInput`, `DispatchOutboxDeps`, `DispatchOutboxResult`, `EmailRenderInput`, `RenderedEmail`, `WebhookEndpointSummary`, `NotificationSummary`, `NotificationPreferenceSummary`, `OutboxMessageSummary`, `OutboxStatus`, `AlertInput`.
- `./react` — `NotificationCenter` (`notifications`, `onMarkRead`, `onDismiss`, `onRefresh`), `NotificationPreferencesPanel` (`preferences`, `categories`, `onChange`), `WebhooksPanel` (`endpoints`, `canManage`, `onCreate`, `onDelete`); types `NotificationCenterProps`, `NotificationPreferencesPanelProps`, `WebhooksPanelProps`.
- `./email` — `emailTemplateNames`, `renderEmailTemplate(input, { appName?, from?, replyTo?, url?, theme? })`, `emailPayload(template, data)`, `emailTheme`, `EmailLayout`, and components `InvitationEmail`, `VerifyEmail`, `PasswordResetEmail`, `MagicLinkEmail`, `OtpEmail`, `WelcomeEmail`, `NotificationEmail`, `AlertEmail`; types `EmailTheme`, `EmailRenderInput`, `RenderedEmail`, `RenderEmailOptions`, `EmailLayoutProps`.
- Template names: `invitation`, `verify_email`, `password_reset`, `magic_link`, `otp`, `welcome`, `notification`, `alert`.

## Notes

- `notify()` creates in-app rows only when the user's in-app preference is on, queues email through the outbox when an `email` option is given and the email preference is on, and fans out to subscribed webhook endpoints when `webhookEvent` is given. Missing preference rows default to all channels enabled.
- `dispatchOutbox` processes due rows (limit clamped 1..200, default 25), retries transient failures with exponential backoff (`backoffBaseSeconds`, default 30; honours `retryAfterSeconds`) until `maxAttempts`, then dead-letters; permanent failures dead-letter immediately. It requires a `mail` adapter and/or `webhookSender` and a `renderEmail` function (wire `renderEmailTemplate` from `./email`).
- `renderEmailTemplate` returns `{ subject, html, text, from?, replyTo? }`; `options.url` fills `actionUrl` when the payload has none, `theme` overrides `emailTheme` fields, and an unknown template throws. `email.test.ts` renders every registered template with sample payloads.
- `WebhooksPanel` shows the signing secret once after creation; webhook signing (HMAC-SHA256) is done by the `WebhookSender` adapter (`@navin_hill/notifications-webhook`). React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/contracts` — `MailAdapter`, `WebhookSender`, notification types.
- `@navin_hill/core` — notification, outbox and webhook implementations.
- `@navin_hill/auth` — inviter and user context for `invitation` emails.
- `@navin_hill/organizations` — team and admin notifications.
- `@navin_hill/billing` — billing alerts and email events.
