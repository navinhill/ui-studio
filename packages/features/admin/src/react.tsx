import { useState } from "react";

import type { PlatformOrganizationSummary, PlatformUserSummary } from "@navin_hill/core";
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

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

export interface AdminPanelProps {
  stats: { users: number; organizations: number; projects: number; bannedUsers: number };
  users: PlatformUserSummary[];
  organizations: PlatformOrganizationSummary[];
  canManage: boolean;
  currentUserId?: string;
  onSearchUsers?: (search: string) => Promise<void> | void;
  onUpdateUser?: (
    userId: string,
    patch: { platformRole?: "user" | "admin" | "super_admin"; banned?: boolean; banReason?: string | null },
  ) => Promise<void> | void;
}

/** Platform super-admin surface: stats, user role/ban controls and organization lookup. */
export function AdminPanel({
  stats,
  users,
  organizations,
  canManage,
  currentUserId,
  onSearchUsers,
  onUpdateUser,
}: AdminPanelProps) {
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const cards = [
    { label: "Users", value: stats.users },
    { label: "Organizations", value: stats.organizations },
    { label: "Projects", value: stats.projects },
    { label: "Banned users", value: stats.bannedUsers },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform admin</CardTitle>
        <CardDescription>
          Cross-tenant lookup, platform roles and bans. Organization owners/admins never see this surface.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-2 sm:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="border-border bg-background grid gap-1 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-3">
              <span className="text-muted-foreground text-[11px] tracking-wide uppercase">{card.label}</span>
              <span className="text-foreground text-xl font-semibold">{card.value}</span>
            </div>
          ))}
        </div>
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {onSearchUsers ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void run("search", () => onSearchUsers(search.trim()));
            }}
          >
            <div className="grid min-w-52 flex-1 gap-1.5">
              <Label htmlFor="navin-admin-search">Search users</Label>
              <Input id="navin-admin-search" placeholder="name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <Button type="submit" variant="outline" disabled={busy !== null}>
              Search
            </Button>
          </form>
        ) : null}
        <div className="grid gap-2">
          <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Users</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-border text-muted-foreground border-b">
                  <th className="py-2 pr-3 font-medium">User</th>
                  <th className="py-2 pr-3 font-medium">Platform role</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const self = user.id === currentUserId;
                  return (
                    <tr key={user.id} className="border-border/60 border-b">
                      <td className="py-2 pr-3">
                        <div className="grid gap-0.5">
                          <span className="text-foreground font-medium">{user.name}</span>
                          <span className="text-muted-foreground">{user.email}</span>
                        </div>
                      </td>
                      <td className="py-2 pr-3">
                        {canManage && onUpdateUser && !self ? (
                          <select
                            aria-label={`Platform role for ${user.email}`}
                            className={selectClass}
                            value={user.platformRole}
                            disabled={busy !== null}
                            onChange={(event) =>
                              run(user.id, () =>
                                onUpdateUser(user.id, {
                                  platformRole: event.target.value as "user" | "admin" | "super_admin",
                                }),
                              )
                            }
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                            <option value="super_admin">super_admin</option>
                          </select>
                        ) : (
                          <span className="bg-secondary text-secondary-foreground inline-flex h-6 items-center rounded-[var(--ui-radius-pill,999px)] px-2">
                            {user.platformRole}
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3">
                        {user.banned ? (
                          <span className="text-destructive font-medium">banned</span>
                        ) : (
                          <span className="text-muted-foreground">active</span>
                        )}
                      </td>
                      <td className="py-2">
                        {canManage && onUpdateUser && !self ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={busy !== null}
                            onClick={() => run(user.id, () => onUpdateUser(user.id, { banned: !user.banned, banReason: user.banned ? null : "Policy violation" }))}
                          >
                            {user.banned ? "Unban" : "Ban"}
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid gap-2">
          <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Organizations</h3>
          <ul className="divide-border divide-y">
            {organizations.map((org) => (
              <li key={org.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                <div className="grid gap-0.5">
                  <span className="text-foreground font-medium">
                    {org.name} <span className="text-muted-foreground font-normal">/{org.slug}</span>
                  </span>
                  <span className="text-muted-foreground font-mono text-[11px]">{org.id}</span>
                </div>
                <span className="text-muted-foreground">
                  {org.isPersonal ? "personal" : "team"} · {org.memberCount} {org.memberCount === 1 ? "member" : "members"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {users.length} users · {organizations.length} organizations
      </CardFooter>
    </Card>
  );
}
