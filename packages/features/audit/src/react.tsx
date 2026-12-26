import { useMemo, useState } from "react";

import type { AuditEventSummary } from "@navin_hill/contracts";
import { Button } from "@navin_hill/ui-studio/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";
import { Input } from "@navin_hill/ui-studio/input";
import { Label } from "@navin_hill/ui-studio/label";

const selectClass =
  "border-border bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-8 rounded-[var(--ui-radius-control,var(--radius-md))] border px-2.5 text-sm outline-none focus-visible:ring-3 disabled:opacity-50";

export interface AuditLogPanelProps {
  events: AuditEventSummary[];
  canExport?: boolean;
  onExportCsv?: () => Promise<void> | void;
  onRefresh?: () => Promise<void> | void;
  limit?: number;
}

/** Append-only audit trail viewer with action filter and CSV export. */
export function AuditLogPanel({ events, canExport, onExportCsv, onRefresh, limit = 50 }: AuditLogPanelProps) {
  const [actionFilter, setActionFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const actions = useMemo(() => [...new Set(events.map((event) => event.action))].sort(), [events]);
  const filtered = actionFilter === "all" ? events : events.filter((event) => event.action === actionFilter);

  async function run(task: () => Promise<void> | void) {
    setBusy(true);
    try {
      await task();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <CardTitle>Audit log</CardTitle>
            <CardDescription>Append-only record of membership, role, billing, agent and admin events.</CardDescription>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid gap-1">
              <Label htmlFor="navin-audit-action">Action</Label>
              <select id="navin-audit-action" className={selectClass} value={actionFilter} onChange={(event) => setActionFilter(event.target.value)}>
                <option value="all">All actions</option>
                {actions.map((action) => (
                  <option key={action} value={action}>
                    {action}
                  </option>
                ))}
              </select>
            </div>
            {onRefresh ? (
              <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => run(onRefresh)}>
                Refresh
              </Button>
            ) : null}
            {canExport && onExportCsv ? (
              <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => run(onExportCsv)}>
                Export CSV
              </Button>
            ) : null}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="text-muted-foreground text-xs">No audit events match this filter.</p>
        ) : (
          <ul className="divide-border divide-y">
            {filtered.map((event) => (
              <li key={event.id} className="grid gap-1 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-foreground font-mono text-xs font-medium">{event.action}</span>
                  <time className="text-muted-foreground text-[11px]" dateTime={event.createdAt}>
                    {new Date(event.createdAt).toLocaleString()}
                  </time>
                </div>
                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-[11px]">
                  <span>{event.actorType}</span>
                  {event.actorUserId ? <span className="font-mono">{event.actorUserId}</span> : null}
                  {event.resourceType ? (
                    <span>
                      {event.resourceType}
                      {event.resourceId ? ` · ${event.resourceId}` : ""}
                    </span>
                  ) : null}
                </div>
                {event.metadata ? (
                  <code className="text-muted-foreground bg-muted/60 line-clamp-2 w-fit max-w-full rounded-[var(--ui-radius-control,var(--radius-md))] px-2 py-1 text-[11px] break-all">
                    {JSON.stringify(event.metadata)}
                  </code>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        Showing {filtered.length} of {events.length} events (limit {limit})
      </CardFooter>
    </Card>
  );
}
