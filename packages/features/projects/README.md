# @navin_hill/projects

Projects feature: tenant-scoped projects, project members, resource shares, tasks and React project screens.

## Overview

`@navin_hill/projects` exposes the project and task services from `@navin_hill/core`. Projects belong to an organization (the tenant) and their slugs are unique within it. Effective project access combines the user's organization role permissions from the single registry, direct project membership (`viewer`, `editor`, `owner`) and resource shares (user, team or whole organization). The `./react` entry provides project list, task board, member and sharing panels on `@navin_hill/ui-studio` primitives.

## Install

```sh
pnpm add @navin_hill/projects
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
  createProject,
  createTask,
  getProjectAccess,
  listAccessibleProjects,
} from "@navin_hill/projects";
import type { SystemsDb } from "@navin_hill/db";

export async function startProject(db: SystemsDb, organizationId: string, userId: string) {
  const project = await createProject(db, { organizationId, name: "Client portal", createdBy: userId });
  const task = await createTask(db, {
    organizationId,
    projectId: project.id,
    title: "Draft homepage",
    status: "todo",
    assigneeUserId: userId,
    labels: ["design"],
    createdBy: userId,
  });
  const access = await getProjectAccess(db, organizationId, project.id, userId);
  return { project, task, access, visible: await listAccessibleProjects(db, organizationId, userId) };
}
```

```tsx
import { ProjectList, TaskBoard } from "@navin_hill/projects/react";

<ProjectList projects={projects} canCreate onCreate={({ name, description }) => createProject(name, description)} />
<TaskBoard tasks={tasks} members={members} canEdit onCreate={(input) => addTask(input)} onUpdate={(id, patch) => saveTask(id, patch)} />
```

## API

- `.` — `listProjects`, `createProject`, `getProject`, `updateProject`, `deleteProject`, `listProjectMembers`, `addProjectMember`, `removeProjectMember`, `getProjectAccess`, `assertProjectAccess`, `listAccessibleProjects`, `listTasks`, `createTask`, `updateTask`, `deleteTask`; types `ProjectAccess`, `ProjectAccessLevel`, `ProjectSummary`, `ProjectMemberSummary`, `TaskSummary`, `TaskStatus`.
- `./react` — `CreateProjectForm` (`onCreate`, `disabled`), `ProjectList` (`projects`, `canCreate`, `onCreate`, `onOpen`), `TaskBoard` (`tasks`, `members`, `canEdit`, `onCreate`, `onUpdate`, `onDelete`), `ProjectSharingPanel` (`shares`, `organizationMembers`, `teams`, `canManage`, `onShare`, `onRevoke`), `ProjectMembersPanel` (`members`, `organizationMembers`, `canManage`, `onAdd`, `onRemove`); matching `*Props` types.

## Notes

- `getProjectAccess` returns `level`, `orgAccess`, `projectRole`, `shareLevel` and `canRead` / `canEdit` / `canShare` / `canDelete`. It derives access from organization permissions (`project:delete` or `project:share` → owner; `project:update` → editor; `project:read` → viewer), project membership and resource shares, taking the highest level. `assertProjectAccess` throws `forbidden` when the resolved level is below `minimum`.
- `createProject` slugifies the name and appends a short id suffix when the slug is already taken in the organization. `assigneeUserId` on a task must be an organization member. Deleting a project or task records an audit event.
- `TaskBoard` moves tasks only through adjacent statuses (`todo` → `in_progress` → `done`) via `onUpdate`; `ProjectSharingPanel` lists only organization members and teams as share subjects; `ProjectMembersPanel` offers only organization members who are not already project members. React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/contracts` — project/task schemas and summary types.
- `@navin_hill/core` — project, task, access and sharing implementations.
- `@navin_hill/organizations` — parent tenant, members and teams shown in the panels.
- `@navin_hill/access` — permission registry, sharing and role helpers.
- `@navin_hill/agents` — default tool registry exposes project and task tools.
- `@navin_hill/audit` — audit log for project and task changes.
