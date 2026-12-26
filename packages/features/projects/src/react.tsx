import { useState, type FormEvent } from "react";

import type {
  MemberSummary,
  ProjectMemberSummary,
  ProjectSummary,
  ResourceShareSummary,
  ShareLevel,
  ShareSubjectType,
  TaskStatus,
  TaskSummary,
} from "@navin_hill/contracts";
import type { TeamSummary } from "@navin_hill/contracts";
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

export interface CreateProjectFormProps {
  onCreate: (input: { name: string; description?: string }) => Promise<void> | void;
  disabled?: boolean;
}

export function CreateProjectForm({ onCreate, disabled }: CreateProjectFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await onCreate({ name: name.trim(), description: description.trim() || undefined });
      setName("");
      setDescription("");
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
      <div className="grid min-w-44 flex-1 gap-1.5">
        <Label htmlFor="navin-project-name">Project name</Label>
        <Input
          id="navin-project-name"
          placeholder="Client portal"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={disabled || busy}
        />
      </div>
      <div className="grid min-w-52 flex-[2] gap-1.5">
        <Label htmlFor="navin-project-description">Description (optional)</Label>
        <Input
          id="navin-project-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={disabled || busy}
        />
      </div>
      <Button type="submit" disabled={disabled || busy || !name.trim()}>
        {busy ? "Creating…" : "Create project"}
      </Button>
      {error ? (
        <p role="alert" className="text-destructive w-full text-xs">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export interface ProjectListProps {
  projects: ProjectSummary[];
  canCreate?: boolean;
  onCreate?: (input: { name: string; description?: string }) => Promise<void> | void;
  onOpen?: (project: ProjectSummary) => void;
}

export function ProjectList({ projects, canCreate, onCreate, onOpen }: ProjectListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Projects</CardTitle>
        <CardDescription>Tenant-scoped work owned by this organization.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {canCreate && onCreate ? <CreateProjectForm onCreate={onCreate} /> : null}
        {projects.length === 0 ? (
          <p className="text-muted-foreground text-xs">
            No projects yet. {canCreate ? "Create the first one above." : "Ask an admin to create one."}
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => onOpen?.(project)}
                  disabled={!onOpen}
                  className="border-border bg-background hover:bg-muted/50 flex w-full flex-col items-start gap-1 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-3 text-left transition-colors disabled:cursor-default disabled:hover:bg-transparent"
                >
                  <span className="text-foreground text-sm font-medium">{project.name}</span>
                  <span className="text-muted-foreground text-xs">/{project.slug}</span>
                  {project.description ? (
                    <span className="text-muted-foreground line-clamp-2 text-xs">
                      {project.description}
                    </span>
                  ) : null}
                  <span className="bg-secondary text-secondary-foreground mt-1 inline-flex h-5 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-[11px]">
                    {project.status}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {projects.length} {projects.length === 1 ? "project" : "projects"}
      </CardFooter>
    </Card>
  );
}


const TASK_COLUMNS: Array<{ status: TaskStatus; label: string }> = [
  { status: "todo", label: "To do" },
  { status: "in_progress", label: "In progress" },
  { status: "done", label: "Done" },
];

export interface TaskBoardProps {
  tasks: TaskSummary[];
  members?: MemberSummary[];
  canEdit: boolean;
  onCreate?: (input: {
    title: string;
    status?: TaskStatus;
    assigneeUserId?: string | null;
    labels?: string[];
  }) => Promise<void> | void;
  onUpdate?: (taskId: string, patch: { status?: TaskStatus; title?: string; assigneeUserId?: string | null }) => Promise<void> | void;
  onDelete?: (taskId: string) => Promise<void> | void;
}

/** Kanban-style task list for a project (todo / in progress / done). */
export function TaskBoard({ tasks, members = [], canEdit, onCreate, onUpdate, onDelete }: TaskBoardProps) {
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  function move(task: TaskSummary, direction: -1 | 1) {
    const index = TASK_COLUMNS.findIndex((column) => column.status === task.status);
    const next = TASK_COLUMNS[index + direction];
    if (!next) return;
    void run(() => onUpdate?.(task.id, { status: next.status }) ?? undefined);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks</CardTitle>
        <CardDescription>Minimal project board: status, assignee, labels and audit history.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {canEdit && onCreate ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!title.trim()) return;
              void run(async () => {
                await onCreate({ title: title.trim(), assigneeUserId: assignee || null });
                setTitle("");
                setAssignee("");
              });
            }}
          >
            <div className="grid min-w-48 flex-1 gap-1.5">
              <Label htmlFor="navin-task-title">New task</Label>
              <Input id="navin-task-title" placeholder="Draft launch checklist" value={title} onChange={(event) => setTitle(event.target.value)} disabled={busy} />
            </div>
            {members.length > 0 ? (
              <div className="grid gap-1.5">
                <Label htmlFor="navin-task-assignee">Assignee</Label>
                <select id="navin-task-assignee" className={selectClass} value={assignee} onChange={(event) => setAssignee(event.target.value)} disabled={busy}>
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member.userId} value={member.userId}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <Button type="submit" variant="outline" disabled={busy || !title.trim()}>
              {busy ? "Adding…" : "Add task"}
            </Button>
          </form>
        ) : null}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        <div className="grid gap-3 md:grid-cols-3">
          {TASK_COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) => task.status === column.status);
            return (
              <section key={column.status} className="border-border grid content-start gap-2 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-3">
                <header className="flex items-center justify-between gap-2">
                  <h3 className="text-foreground text-sm font-medium">{column.label}</h3>
                  <span className="text-muted-foreground text-xs">{columnTasks.length}</span>
                </header>
                {columnTasks.length === 0 ? (
                  <p className="text-muted-foreground text-xs">Nothing here.</p>
                ) : (
                  <ul className="grid gap-2">
                    {columnTasks.map((task) => {
                      const assigneeMember = members.find((member) => member.userId === task.assigneeUserId);
                      return (
                        <li key={task.id} className="bg-secondary/50 grid gap-1.5 rounded-[var(--ui-radius-control,var(--radius-md))] p-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-foreground text-xs font-medium">{task.title}</span>
                            {task.labels.length > 0 ? (
                              <span className="text-muted-foreground shrink-0 text-[10px]">{task.labels.join(" · ")}</span>
                            ) : null}
                          </div>
                          {assigneeMember ? <span className="text-muted-foreground text-[11px]">{assigneeMember.name}</span> : null}
                          {canEdit ? (
                            <div className="flex items-center gap-1">
                              <Button type="button" variant="ghost" size="sm" disabled={busy || column.status === "todo"} onClick={() => move(task, -1)} aria-label={`Move ${task.title} left`}>
                                ←
                              </Button>
                              <Button type="button" variant="ghost" size="sm" disabled={busy || column.status === "done"} onClick={() => move(task, 1)} aria-label={`Move ${task.title} right`}>
                                →
                              </Button>
                              {onDelete ? (
                                <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onDelete(task.id))} aria-label={`Delete ${task.title}`}>
                                  ×
                                </Button>
                              ) : null}
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
      </CardFooter>
    </Card>
  );
}

export interface ProjectSharingPanelProps {
  shares: ResourceShareSummary[];
  organizationMembers?: MemberSummary[];
  teams?: TeamSummary[];
  canManage: boolean;
  onShare?: (input: { subjectType: ShareSubjectType; subjectId: string; level: ShareLevel }) => Promise<void> | void;
  onRevoke?: (shareId: string) => Promise<void> | void;
}

/** Resource-level shares for a project (direct user, team, or whole organization). */
export function ProjectSharingPanel({
  shares,
  organizationMembers = [],
  teams = [],
  canManage,
  onShare,
  onRevoke,
}: ProjectSharingPanelProps) {
  const [subjectType, setSubjectType] = useState<ShareSubjectType>("user");
  const [subjectId, setSubjectId] = useState("");
  const [level, setLevel] = useState<ShareLevel>("viewer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const options =
    subjectType === "user"
      ? organizationMembers.map((member) => ({ id: member.userId, label: `${member.name} (${member.email})` }))
      : subjectType === "team"
        ? teams.map((team) => ({ id: team.id, label: team.name }))
        : [];

  function subjectLabel(share: ResourceShareSummary): string {
    if (share.subjectType === "user") {
      const member = organizationMembers.find((item) => item.userId === share.subjectId);
      return member ? `${member.name} (${member.email})` : share.subjectId;
    }
    if (share.subjectType === "team") {
      return teams.find((item) => item.id === share.subjectId)?.name ?? share.subjectId;
    }
    return "Entire organization";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sharing</CardTitle>
        <CardDescription>
          Grant viewer, editor or admin access to this project beyond organization roles.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {shares.length === 0 ? (
          <p className="text-muted-foreground text-xs">No explicit shares. Organization roles and project members still apply.</p>
        ) : (
          <ul className="divide-border divide-y">
            {shares.map((share) => (
              <li key={share.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="grid gap-0.5">
                  <span className="text-foreground text-sm">{subjectLabel(share)}</span>
                  <span className="text-muted-foreground text-xs">
                    {share.subjectType} · {share.level}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-secondary text-secondary-foreground inline-flex h-6 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-xs">
                    {share.level}
                  </span>
                  {canManage && onRevoke ? (
                    <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onRevoke(share.id))}>
                      Revoke
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {canManage && onShare ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const targetId = subjectType === "org" ? "org" : subjectId;
              if (!targetId) return;
              void run(async () => {
                await onShare({ subjectType, subjectId: targetId, level });
                setSubjectId("");
              });
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="navin-share-type">Subject</Label>
              <select
                id="navin-share-type"
                className={selectClass}
                value={subjectType}
                onChange={(event) => {
                  setSubjectType(event.target.value as ShareSubjectType);
                  setSubjectId("");
                }}
                disabled={busy}
              >
                <option value="user">User</option>
                <option value="team">Team</option>
                <option value="org">Organization</option>
              </select>
            </div>
            {subjectType !== "org" ? (
              <div className="grid min-w-44 flex-1 gap-1.5">
                <Label htmlFor="navin-share-subject">{subjectType === "user" ? "Member" : "Team"}</Label>
                <select id="navin-share-subject" className={selectClass} value={subjectId} onChange={(event) => setSubjectId(event.target.value)} disabled={busy}>
                  <option value="">Select…</option>
                  {options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="grid gap-1.5">
              <Label htmlFor="navin-share-level">Level</Label>
              <select id="navin-share-level" className={selectClass} value={level} onChange={(event) => setLevel(event.target.value as ShareLevel)} disabled={busy}>
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <Button type="submit" variant="outline" disabled={busy || (subjectType !== "org" && !subjectId)}>
              Share
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}

export interface ProjectMembersPanelProps {
  members: ProjectMemberSummary[];
  organizationMembers: MemberSummary[];
  canManage: boolean;
  onAdd?: (userId: string, role: "viewer" | "editor" | "owner") => Promise<void> | void;
  onRemove?: (userId: string) => Promise<void> | void;
}

/** Direct project membership (adds/complements organization + share access). */
export function ProjectMembersPanel({ members, organizationMembers, canManage, onAdd, onRemove }: ProjectMembersPanelProps) {
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<"viewer" | "editor" | "owner">("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const existing = new Set(members.map((member) => member.userId));
  const candidates = organizationMembers.filter((member) => !existing.has(member.userId));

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
        <CardTitle>Project members</CardTitle>
        <CardDescription>Explicit project roles: viewer, editor or owner.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {members.length === 0 ? (
          <p className="text-muted-foreground text-xs">No project members.</p>
        ) : (
          <ul className="divide-border divide-y">
            {members.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="grid gap-0.5">
                  <span className="text-foreground text-sm">{member.name}</span>
                  <span className="text-muted-foreground text-xs">{member.email}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-secondary text-secondary-foreground inline-flex h-6 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-xs">
                    {member.role}
                  </span>
                  {canManage && onRemove ? (
                    <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onRemove(member.userId))}>
                      Remove
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {canManage && onAdd && candidates.length > 0 ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!userId) return;
              void run(async () => {
                await onAdd(userId, role);
                setUserId("");
              });
            }}
          >
            <div className="grid min-w-44 flex-1 gap-1.5">
              <Label htmlFor="navin-project-member">Add member</Label>
              <select id="navin-project-member" className={selectClass} value={userId} onChange={(event) => setUserId(event.target.value)} disabled={busy}>
                <option value="">Select…</option>
                {candidates.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="navin-project-member-role">Role</Label>
              <select id="navin-project-member-role" className={selectClass} value={role} onChange={(event) => setRole(event.target.value as "viewer" | "editor" | "owner")} disabled={busy}>
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <Button type="submit" variant="outline" disabled={busy || !userId}>
              Add
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
