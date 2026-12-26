import { useState, type FormEvent } from "react";

import type { ProjectSummary } from "@navin_hill/contracts";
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
