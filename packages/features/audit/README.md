# @navin_hill/audit

Audit feature: append-only audit event recording, querying, CSV export and a React audit log viewer.

## Overview

`@navin_hill/audit` exposes the audit services from `@navin_hill/core`. Mutations across the domain (organizations, members, invitations, projects, billing, agents, admin) write rows to `audit_events`; this package records and reads them. The `./react` entry renders a filterable audit log with CSV export on `@navin_hill/ui-studio` primitives.

## Install

```sh
pnpm add @navin_hill/audit
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import tokens once:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  countAuditEvents,
  exportAuditEventsCsv,
  listAuditEvents,
  recordAudit,
} from "@navin_hill/audit";
import type { SystemsDb } from "@navin_hill/db";

export async function auditExport(db: SystemsDb, organizationId: string) {
  await recordAudit(db, {
    organizationId,
    actorUserId: "user_123",
    actorType: "user",
    action: "project.exported",
    resourceType: "project",
    resourceId: "project_123",
    metadata: { format: "csv" },
  });
  const events = await listAuditEvents(db, organizationId, { action: "project.exported", limit: 50 });
  const csv = await exportAuditEventsCsv(db, organizationId, { limit: 500 });
  return { events, total: await countAuditEvents(db, organizationId), csv };
}
```

```tsx
import { AuditLogPanel } from "@navin_hill/audit/react";

<AuditLogPanel events={events} canExport onExportCsv={() => downloadCsv()} onRefresh={() => reload()} limit={50} />
```

## API

- `.` — `recordAudit(db, input)`, `listAuditEvents(db, organizationId | null, limitOrQuery)`, `listAllAuditEvents(db, query)`, `exportAuditEventsCsv(db, organizationId | null, query)`, `countAuditEvents(db, organizationId | null)`; types `AuditQuery`, `AuditEventInput`, `AuditEventSummary`.
- `./react` — `AuditLogPanel` (`events`, `canExport`, `onExportCsv`, `onRefresh`, `limit`) and `AuditLogPanelProps`.

## Notes

- `AuditEventInput` accepts `organizationId`, `actorUserId`, `actorType` (`user | agent | system | api_key`), `action`, `resourceType`, `resourceId`, `metadata` and `ip`. Platform-level events (for example admin actions) use `organizationId: null`.
- `listAuditEvents` accepts either a numeric limit (default 50) or an `AuditQuery` object with action/resource/actor filters; `listAllAuditEvents` queries across organizations. `exportAuditEventsCsv` defaults to 500 rows and escapes CSV cells.
- `AuditLogPanel` builds the action filter from the events it is given and only shows the CSV button when `canExport` and `onExportCsv` are provided. It uses `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/core` — audit implementation and emitters.
- `@navin_hill/contracts` — `AuditEventInput` / `AuditEventSummary` types.
- `@navin_hill/admin` — platform admin events land in the same log.
- `@navin_hill/access` — `audit:read` permission key.
