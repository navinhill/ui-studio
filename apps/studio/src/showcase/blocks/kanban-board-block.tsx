import { useMemo, useState } from "react"
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Plus, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export type KanbanColumnId = "backlog" | "in-progress" | "review" | "done"

export interface KanbanTask {
  id: string
  columnId: KanbanColumnId
  title: string
  tag: string
  priority: "Low" | "Medium" | "High"
  assignee: string
}

const COLUMNS: Array<{ id: KanbanColumnId; title: string; tone: string }> = [
  { id: "backlog", title: "Backlog", tone: "var(--chart-1)" },
  { id: "in-progress", title: "In Progress", tone: "var(--chart-2)" },
  { id: "review", title: "In Review", tone: "var(--chart-3)" },
  { id: "done", title: "Done", tone: "var(--chart-4)" },
]

export const INITIAL_KANBAN_TASKS: KanbanTask[] = [
  { id: "k-1", columnId: "backlog", title: "Export responsive CSS grid tokens", tag: "Theme", priority: "Medium", assignee: "JH" },
  { id: "k-2", columnId: "backlog", title: "Add keyboard shortcuts to Lightbox", tag: "Media", priority: "Low", assignee: "AL" },
  { id: "k-3", columnId: "in-progress", title: "Wire Pro DataTable column pinning", tag: "Table", priority: "High", assignee: "JH" },
  { id: "k-4", columnId: "in-progress", title: "Integrate @xyflow/react workflow nodes", tag: "Canvas", priority: "High", assignee: "MK" },
  { id: "k-5", columnId: "review", title: "Audit Shell Switcher across 7 layouts", tag: "Shells", priority: "Medium", assignee: "SV" },
  { id: "k-6", columnId: "done", title: "Fix Base UI Select downward positioning", tag: "Core", priority: "High", assignee: "JH" },
  { id: "k-7", columnId: "done", title: "Cache live Builder palette previews", tag: "Builder", priority: "Medium", assignee: "AL" },
]

function TaskCardBody({ task, dragging = false }: { task: KanbanTask; dragging?: boolean }) {
  return (
    <div
      className={cn(
        "border-border bg-card flex flex-col gap-2 rounded-[var(--ui-radius-control)] border p-3 text-left shadow-[var(--shadow-xs)]",
        dragging && "border-primary shadow-[var(--shadow-md)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium leading-snug">{task.title}</span>
        <GripVertical className="text-muted-foreground/50 size-3.5 shrink-0" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
            {task.tag}
          </Badge>
          <Badge
            variant={task.priority === "High" ? "destructive" : "outline"}
            className="px-1.5 py-0 text-[10px]"
          >
            {task.priority}
          </Badge>
        </div>
        <span className="bg-muted text-muted-foreground inline-flex size-5 items-center justify-center rounded-full text-[10px] font-semibold">
          {task.assignee}
        </span>
      </div>
    </div>
  )
}

function SortableKanbanCard({ task }: { task: KanbanTask }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "task", task },
  })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("cursor-grab active:cursor-grabbing", isDragging && "opacity-35")}
      {...attributes}
      {...listeners}
    >
      <TaskCardBody task={task} />
    </div>
  )
}

function DroppableKanbanColumn({
  id,
  title,
  tone,
  tasks,
  onAddTask,
}: {
  id: KanbanColumnId
  title: string
  tone: string
  tasks: KanbanTask[]
  onAddTask: (columnId: KanbanColumnId, title: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${id}`, data: { type: "column", columnId: id } })
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState("")

  const submit = () => {
    if (!draft.trim()) return
    onAddTask(id, draft.trim())
    setDraft("")
    setAdding(false)
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "border-border bg-[var(--ui-panel,var(--muted)/35)] flex min-h-[340px] flex-col rounded-[var(--ui-radius-panel)] border p-2.5 transition-colors",
        isOver && "border-primary/60 bg-primary/5",
      )}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ backgroundColor: tone }} />
          <span className="text-xs font-semibold">{title}</span>
          <Badge variant="outline" className="px-1.5 py-0 font-mono text-[10px]">
            {tasks.length}
          </Badge>
        </div>
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label={`Add task to ${title}`}
          onClick={() => setAdding((v) => !v)}
        >
          <Plus className="size-3.5" />
        </Button>
      </div>

      {adding ? (
        <div className="mb-2 flex gap-1.5">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Task title..."
            className="h-7 text-xs"
            autoFocus
          />
          <Button type="button" size="xs" onClick={submit}>
            Add
          </Button>
        </div>
      ) : null}

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2">
          {tasks.map((task) => (
            <SortableKanbanCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}

/**
 * Kanban Board block standardized cleanly on @dnd-kit/core + @dnd-kit/sortable.
 */
export function KanbanBoardBlock({
  initialTasks = INITIAL_KANBAN_TASKS,
  className,
}: {
  initialTasks?: KanbanTask[]
  className?: string
}) {
  const [tasks, setTasks] = useState<KanbanTask[]>(initialTasks)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<"All" | "High" | "Medium" | "Low">("All")

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      if (priorityFilter !== "All" && t.priority !== priorityFilter) return false
      if (q && !t.title.toLowerCase().includes(q) && !t.tag.toLowerCase().includes(q)) return false
      return true
    })
  }, [priorityFilter, search, tasks])

  const activeTask = useMemo(
    () => (activeId ? tasks.find((t) => t.id === activeId) ?? null : null),
    [activeId, tasks],
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return
    const activeTaskId = String(active.id)
    const overId = String(over.id)
    const overColumnId: KanbanColumnId | null = overId.startsWith("col:")
      ? (overId.slice(4) as KanbanColumnId)
      : (tasks.find((t) => t.id === overId)?.columnId ?? null)
    if (!overColumnId) return

    setTasks((prev) => {
      const current = prev.find((t) => t.id === activeTaskId)
      if (!current || current.columnId === overColumnId) return prev
      return prev.map((t) => (t.id === activeTaskId ? { ...t, columnId: overColumnId } : t))
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    if (!over || active.id === over.id) return
    const overId = String(over.id)
    if (overId.startsWith("col:")) return
    setTasks((prev) => {
      const oldIdx = prev.findIndex((t) => t.id === String(active.id))
      const newIdx = prev.findIndex((t) => t.id === overId)
      if (oldIdx < 0 || newIdx < 0) return prev
      return arrayMove(prev, oldIdx, newIdx)
    })
  }

  const addTask = (columnId: KanbanColumnId, title: string) => {
    setTasks((prev) => [
      {
        id: `k-${Date.now().toString(36)}`,
        columnId,
        title,
        tag: "General",
        priority: "Medium",
        assignee: "JH",
      },
      ...prev,
    ])
  }

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[200px] max-w-xs flex-1">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tasks..."
            className="h-8 pl-8 text-xs"
          />
        </div>
        <div className="flex items-center gap-1">
          {(["All", "High", "Medium", "Low"] as const).map((p) => (
            <Button
              key={p}
              type="button"
              size="xs"
              variant={priorityFilter === p ? "secondary" : "ghost"}
              onClick={() => setPriorityFilter(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => (
            <DroppableKanbanColumn
              key={col.id}
              id={col.id}
              title={col.title}
              tone={col.tone}
              tasks={filteredTasks.filter((t) => t.columnId === col.id)}
              onAddTask={addTask}
            />
          ))}
        </div>
        <DragOverlay>{activeTask ? <TaskCardBody task={activeTask} dragging /> : null}</DragOverlay>
      </DndContext>
    </div>
  )
}
