import { useState } from "react"
import { CheckCircle2, Clock3, Kanban, ListTodo } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { INITIAL_KANBAN_TASKS, KanbanBoardBlock } from "@/showcase/blocks/kanban-board-block"

export function KanbanTasksApp() {
  const [view, setView] = useState<"board" | "list">("board")

  return (
    <div className="bg-background flex w-full flex-col gap-5 p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">Sprint & Task Board</h2>
          <p className="text-muted-foreground text-xs">
            Drag cards between columns or switch to compact sprint list view.
          </p>
        </div>
        <div className="inline-flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border border-border bg-card p-0.5">
          <Button
            type="button"
            size="xs"
            variant={view === "board" ? "secondary" : "ghost"}
            onClick={() => setView("board")}
            className="gap-1.5"
          >
            <Kanban className="size-3.5" /> Board
          </Button>
          <Button
            type="button"
            size="xs"
            variant={view === "list" ? "secondary" : "ghost"}
            onClick={() => setView("list")}
            className="gap-1.5"
          >
            <ListTodo className="size-3.5" /> List
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">Active Tasks</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="font-heading text-2xl font-semibold">{INITIAL_KANBAN_TASKS.length}</span>
            <Badge variant="secondary">Cycle 14</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">In Progress</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="font-heading text-2xl font-semibold">2</span>
            <Clock3 className="text-muted-foreground size-4" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium">Completed</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="font-heading text-2xl font-semibold">2</span>
            <CheckCircle2 className="text-primary size-4" />
          </CardContent>
        </Card>
      </div>

      {view === "board" ? (
        <KanbanBoardBlock />
      ) : (
        <div className="border-border divide-border divide-y overflow-hidden rounded-[var(--ui-radius-panel)] border bg-card">
          {INITIAL_KANBAN_TASKS.map((task) => (
            <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <Badge variant="outline" className="capitalize text-[10px]">
                  {task.columnId.replace("-", " ")}
                </Badge>
                <span className="font-medium">{task.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-[10px]">{task.tag}</Badge>
                <Badge variant={task.priority === "High" ? "destructive" : "outline"} className="text-[10px]">
                  {task.priority}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
