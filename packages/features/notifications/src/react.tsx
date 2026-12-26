import { useState } from "react";

import type {
  NotificationPreferenceSummary,
  NotificationSummary,
} from "@navin_hill/contracts";
import type { WebhookEndpointSummary } from "@navin_hill/core";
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

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

export interface NotificationCenterProps {
  notifications: NotificationSummary[];
  onMarkRead?: (id: string) => Promise<void> | void;
  onDismiss?: (id: string) => Promise<void> | void;
  onRefresh?: () => Promise<void> | void;
}

/** In-app notification center: unread state, dismiss and refresh. */
export function NotificationCenter({ notifications, onMarkRead, onDismiss, onRefresh }: NotificationCenterProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const unread = notifications.filter((item) => !item.readAt).length;

  async function run(key: string, action: () => Promise<void> | void) {
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="grid gap-1">
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              {unread > 0 ? `${unread} unread` : "You're all caught up"} · in-app, email and webhook fan-out share one outbox.
            </CardDescription>
          </div>
          {onRefresh ? (
            <Button type="button" variant="outline" size="sm" disabled={busy !== null} onClick={() => run("refresh", onRefresh)}>
              Refresh
            </Button>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="grid gap-3">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {notifications.length === 0 ? (
          <p className="text-muted-foreground text-xs">No notifications yet.</p>
        ) : (
          <ul className="divide-border divide-y">
            {notifications.map((item) => {
              const unreadItem = !item.readAt;
              return (
                <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${unreadItem ? "bg-primary" : "bg-border"}`}
                    />
                    <div className="grid min-w-0 gap-0.5">
                      <span className={`text-sm ${unreadItem ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                        {item.title}
                      </span>
                      {item.body ? <span className="text-muted-foreground text-xs">{item.body}</span> : null}
                      <span className="text-muted-foreground text-[11px]">
                        {item.category} · {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {item.actionUrl ? (
                      <a
                        href={item.actionUrl}
                        className="text-foreground border-border hover:bg-muted inline-flex h-7 items-center rounded-[var(--ui-radius-control,var(--radius-md))] border px-2.5 text-xs font-medium"
                      >
                        Open
                      </a>
                    ) : null}
                    {unreadItem && onMarkRead ? (
                      <Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => run(item.id, () => onMarkRead(item.id))}>
                        Mark read
                      </Button>
                    ) : null}
                    {onDismiss ? (
                      <Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => run(`dismiss-${item.id}`, () => onDismiss(item.id))}>
                        Dismiss
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {notifications.length} {notifications.length === 1 ? "notification" : "notifications"}
      </CardFooter>
    </Card>
  );
}

export interface NotificationPreferencesPanelProps {
  preferences: NotificationPreferenceSummary[];
  categories: readonly string[];
  onChange?: (input: NotificationPreferenceSummary) => Promise<void> | void;
}

/** Per-category channel preferences (in-app, email, webhook). */
export function NotificationPreferencesPanel({ preferences, categories, onChange }: NotificationPreferencesPanelProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const merged = categories.map(
    (category) =>
      preferences.find((preference) => preference.category === category) ?? {
        category,
        inApp: true,
        email: true,
        webhook: true,
      },
  );
  const extra = preferences.filter((preference) => !categories.includes(preference.category));

  async function toggle(current: NotificationPreferenceSummary, channel: "inApp" | "email" | "webhook") {
    if (!onChange) return;
    setBusy(current.category);
    setError(null);
    try {
      await onChange({ ...current, [channel]: !current[channel] });
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification preferences</CardTitle>
        <CardDescription>Choose how each category reaches you. Missing rows default to all channels on.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-border text-muted-foreground border-b">
                <th className="py-2 pr-3 font-medium">Category</th>
                <th className="py-2 pr-3 font-medium">In-app</th>
                <th className="py-2 pr-3 font-medium">Email</th>
                <th className="py-2 font-medium">Webhook</th>
              </tr>
            </thead>
            <tbody>
              {[...merged, ...extra].map((preference) => (
                <tr key={preference.category} className="border-border/60 border-b">
                  <td className="text-foreground py-2 pr-3 font-medium">{preference.category}</td>
                  {(["inApp", "email", "webhook"] as const).map((channel) => (
                    <td key={channel} className="py-2 pr-3">
                      <input
                        type="checkbox"
                        aria-label={`${preference.category} ${channel}`}
                        className="accent-primary size-3.5"
                        checked={preference[channel]}
                        disabled={!onChange || busy !== null}
                        onChange={() => void toggle(preference, channel)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export interface WebhooksPanelProps {
  endpoints: WebhookEndpointSummary[];
  canManage: boolean;
  onCreate?: (input: { url: string; events: string[] }) => Promise<string | void> | string | void;
  onDelete?: (id: string) => Promise<void> | void;
}

/** Organization webhook endpoints (Slack/Discord/generic URLs). */
export function WebhooksPanel({ endpoints, canManage, onCreate, onDelete }: WebhooksPanelProps) {
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState("*");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);

  async function run(action: () => Promise<void> | void) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Webhooks</CardTitle>
        <CardDescription>Outbound notifications for subscribed events, signed with HMAC-SHA256 when a secret is set.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {endpoints.length === 0 ? (
          <p className="text-muted-foreground text-xs">No webhook endpoints configured.</p>
        ) : (
          <ul className="divide-border divide-y">
            {endpoints.map((endpoint) => (
              <li key={endpoint.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="grid min-w-0 gap-0.5">
                  <span className="text-foreground truncate text-xs font-medium">{endpoint.url}</span>
                  <span className="text-muted-foreground text-[11px]">
                    {endpoint.events.join(", ")} · {endpoint.active ? "active" : "disabled"}
                  </span>
                </div>
                {canManage && onDelete ? (
                  <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onDelete(endpoint.id))}>
                    Delete
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {secret ? (
          <p className="text-muted-foreground bg-muted/60 rounded-[var(--ui-radius-control,var(--radius-md))] px-2.5 py-2 text-xs break-all">
            Signing secret (shown once): <code className="text-foreground">{secret}</code>
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {canManage && onCreate ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!url.trim()) return;
              void run(async () => {
                const createdSecret = await onCreate({
                  url: url.trim(),
                  events: events.split(",").map((item) => item.trim()).filter(Boolean),
                });
                setUrl("");
                setSecret(typeof createdSecret === "string" ? createdSecret : null);
              });
            }}
          >
            <div className="grid min-w-56 flex-[2] gap-1.5">
              <Label htmlFor="navin-webhook-url">Endpoint URL</Label>
              <Input id="navin-webhook-url" type="url" placeholder="https://hooks.example.com/navin" value={url} onChange={(event) => setUrl(event.target.value)} disabled={busy} />
            </div>
            <div className="grid min-w-40 flex-1 gap-1.5">
              <Label htmlFor="navin-webhook-events">Events</Label>
              <Input id="navin-webhook-events" placeholder="* or alert.raised" value={events} onChange={(event) => setEvents(event.target.value)} disabled={busy} />
            </div>
            <Button type="submit" variant="outline" disabled={busy || !url.trim()}>
              Add webhook
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
