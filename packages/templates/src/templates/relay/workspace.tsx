"use client"

import * as React from "react"
import { Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { useTemplate } from "../../react.tsx"
import { slotObject } from "../../slots.ts"
import { RELAY_TONE_CHIP, RELAY_TONE_FILL, RELAY_TONE_SURFACE, cx } from "./chrome.tsx"
import type { RelayMenuIcon, RelayStatus, RelayTone, RelayWorkspace } from "./content.ts"
import { Icon, type RelayIconName } from "./icons.tsx"

type WorkspaceView = "board" | "list" | "timeline"

const VIEWS: WorkspaceView[] = ["board", "list", "timeline"]
const VIEW_ICONS: Record<WorkspaceView, RelayIconName> = { board: "kanban", list: "list", timeline: "calendar" }
const MENU_ICONS: Record<RelayMenuIcon, RelayIconName> = {
  inbox: "inbox",
  calendar: "calendar",
  dashboard: "dashboard",
  users: "users",
}

/** Column dot colours, status pill tones and project-dot colours derived from semantic tokens. */
const STATUS_DOT: Record<RelayStatus, string> = {
  todo: "bg-muted-foreground/60",
  progress: "bg-chart-2",
  done: "bg-highlight",
}
const STATUS_TONE: Record<RelayStatus, RelayTone> = { todo: "soft", progress: "neutral", done: "brand" }
const PROJECT_DOT: Record<RelayTone, string> = {
  brand: "bg-highlight",
  soft: "bg-chart-3",
  neutral: "bg-chart-2",
  blush: "bg-chart-4",
  muted: "bg-muted-foreground",
}

/* ---------------------------------------------------------------- board */

function BoardView({ workspace }: { workspace: RelayWorkspace }) {
  return (
    <div className="grid grid-flow-col auto-cols-[minmax(140px,1fr)] gap-2 overflow-x-auto overscroll-x-contain pb-1 md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:gap-2.5 md:overflow-visible md:pb-0">
      {workspace.columns.map((column) => (
        <div
          key={column.status}
          role="group"
          aria-label={column.label}
          className="flex min-w-0 flex-col gap-2.5 rounded-sm bg-muted p-2.5 text-foreground"
        >
          <div className="flex items-center gap-1.5">
            <span aria-hidden className={cx("size-2 shrink-0 rounded-full", STATUS_DOT[column.status])} />
            <p className="min-w-0 text-xs font-semibold leading-[1.35]">{column.label}</p>
            <span className="ml-auto pl-1 text-xs font-medium leading-[1.35] text-muted-foreground">{column.tasks.length}</span>
            <Icon name="ellipsis" className="size-3.5 shrink-0 text-muted-foreground" />
          </div>
          <ul className="flex flex-col gap-2.5">
            {column.tasks.map((task) => (
              <li
                key={task.title}
                className="flex flex-col gap-2.5 rounded-sm border-2 border-border bg-card p-2.5 text-card-foreground"
              >
                <span
                  className={cx("w-fit rounded-full px-2.5 py-1.5 text-xs font-semibold leading-none", RELAY_TONE_CHIP[task.tagTone])}
                >
                  {task.tag}
                </span>
                <p className="break-words text-sm font-semibold leading-[1.3] tracking-[-0.005em]">{task.title}</p>
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium leading-[1.35] text-muted-foreground">
                    <Icon name="calendar" className="size-3 shrink-0" />
                    {task.due}
                  </span>
                  <span
                    aria-hidden
                    className={cx(
                      "grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold leading-none",
                      RELAY_TONE_CHIP[task.ownerTone],
                    )}
                  >
                    {task.owner}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------- list */

function ListView({ workspace }: { workspace: RelayWorkspace }) {
  const rows = workspace.columns.flatMap((column) => column.tasks.map((task) => ({ task, status: column.status })))
  return (
    <div className="flex flex-col gap-2 rounded-sm bg-muted p-3 text-foreground">
      <div
        aria-hidden
        className="grid grid-cols-[minmax(0,1fr)_86px] items-center gap-2 px-2 pb-2 pt-1 text-xs font-medium leading-[1.35] text-muted-foreground md:grid-cols-[minmax(0,1fr)_116px_78px_52px]"
      >
        <span>{workspace.listHeaders.task}</span>
        <span>{workspace.listHeaders.status}</span>
        <span className="hidden md:block">{workspace.listHeaders.due}</span>
        <span className="hidden md:block">{workspace.listHeaders.owner}</span>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map(({ task, status }) => (
          <li
            key={task.title}
            className="grid grid-cols-[minmax(0,1fr)_86px] items-center gap-2 rounded-sm bg-card px-2.5 py-2 text-card-foreground md:grid-cols-[minmax(0,1fr)_116px_78px_52px]"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <Icon
                name={status === "done" ? "circle-check" : "circle"}
                className={cx("size-[13px] shrink-0", status === "done" ? "text-foreground" : "text-muted-foreground")}
              />
              <span className="truncate text-[13px] font-semibold leading-[1.3]">{task.title}</span>
            </span>
            <span className="justify-self-start">
              <span
                className={cx(
                  "inline-flex whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-semibold leading-none",
                  RELAY_TONE_CHIP[STATUS_TONE[status]],
                )}
              >
                {workspace.statusLabels[status]}
              </span>
            </span>
            <span className="hidden whitespace-nowrap text-xs font-medium leading-[1.35] text-muted-foreground md:block">
              {task.due}
            </span>
            <span className="hidden md:block">
              <span
                aria-hidden
                className={cx(
                  "grid size-[26px] place-items-center rounded-full text-[10px] font-semibold leading-none",
                  RELAY_TONE_CHIP[task.ownerTone],
                )}
              >
                {task.owner}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------- timeline */

function TimelineView({ workspace }: { workspace: RelayWorkspace }) {
  return (
    <div className="flex flex-col gap-3 rounded-sm bg-muted p-3 text-foreground md:p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[15px] font-bold leading-[1.3]">{workspace.timeline.title}</p>
        <span className="rounded-full bg-secondary px-2 py-1.5 text-[11px] font-semibold leading-none text-secondary-foreground dark:bg-highlight dark:text-highlight-foreground">
          {workspace.timeline.range}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-[76px] shrink-0 text-[11px] font-medium leading-[1.35] text-muted-foreground md:w-[116px]">
          {workspace.timeline.taskHeader}
        </span>
        <div aria-hidden className="grid flex-1 grid-cols-6 text-center text-[11px] font-medium leading-[1.35] text-muted-foreground">
          {workspace.timeline.days.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      </div>
      <Stagger className="flex flex-col gap-1" stagger={0.07}>
        {workspace.timeline.rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2 py-1">
            <span className="w-[76px] shrink-0 truncate text-xs font-semibold leading-[1.3] md:w-[116px]">{row.label}</span>
            <div className="relative h-8 flex-1 overflow-hidden rounded-sm bg-card">
              <StaggerItem
                variant="left"
                distance={30}
                className={cx("absolute inset-y-1 rounded-sm", RELAY_TONE_FILL[row.tone])}
                style={{ left: `${row.start}%`, width: `${row.span}%` }}
              />
            </div>
          </div>
        ))}
      </Stagger>
    </div>
  )
}

/* ------------------------------------------------------------ preview */

/**
 * Interactive workspace preview from the hero showcase. Recreates the archive's
 * `Workspace Preview / Interactive` canvas component: a keyboard-operable tablist switches between
 * the Board, List and Timeline views while the sidebar, header and sample-data badge stay fixed.
 */
export function WorkspacePreview() {
  const { content } = useTemplate()
  const workspace = slotObject<RelayWorkspace>(content, "home.showcase.workspace")
  const [view, setView] = React.useState<WorkspaceView>("board")
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  if (!workspace) return null

  const labels: Record<WorkspaceView, string> = {
    board: workspace.tabs.board,
    list: workspace.tabs.list,
    timeline: workspace.tabs.timeline,
  }

  const selectAndFocus = (index: number) => {
    const next = VIEWS[(index + VIEWS.length) % VIEWS.length] ?? "board"
    setView(next)
    tabRefs.current[VIEWS.indexOf(next)]?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault()
      selectAndFocus(index + 1)
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault()
      selectAndFocus(index - 1)
    } else if (event.key === "Home") {
      event.preventDefault()
      selectAndFocus(0)
    } else if (event.key === "End") {
      event.preventDefault()
      selectAndFocus(VIEWS.length - 1)
    }
  }

  return (
    <div className="overflow-hidden rounded-t-sm border-2 border-foreground/15 bg-card text-card-foreground">
      <div className="flex">
        {/* Sidebar — desktop only */}
        <div className="hidden w-[194px] shrink-0 flex-col gap-[22px] border-r border-border bg-muted p-4 text-foreground md:flex">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-[34px] shrink-0 place-items-center rounded-sm bg-primary text-sm font-bold leading-none text-primary-foreground"
            >
              {workspace.workspace.initial}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold">{workspace.workspace.name}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{workspace.workspace.kind}</p>
            </div>
            <Icon name="chevron-down" className="size-3.5 shrink-0 text-muted-foreground" />
          </div>

          <ul className="flex flex-col gap-4">
            {workspace.menu.map((item) => (
              <li
                key={item.label}
                className={cx(
                  "flex items-center gap-2 rounded-sm px-2 py-2 text-[13px] leading-[1.35]",
                  item.active
                    ? "bg-secondary font-semibold text-secondary-foreground dark:bg-highlight dark:text-highlight-foreground"
                    : "font-medium text-foreground",
                )}
              >
                <Icon
                  name={MENU_ICONS[item.icon]}
                  className={cx(
                    "size-4 shrink-0",
                    item.active ? "text-secondary-foreground dark:text-highlight-foreground" : "text-muted-foreground",
                  )}
                />
                {item.label}
              </li>
            ))}
          </ul>

          <div>
            <p className="text-[10px] font-semibold uppercase leading-[1.35] tracking-[0.08em] text-muted-foreground">
              {workspace.projectsLabel}
            </p>
            <ul className="mt-3 flex flex-col gap-4">
              {workspace.projects.map((project) => (
                <li key={project.label} className="flex items-center gap-2 text-[13px] font-medium leading-[1.3]">
                  <span aria-hidden className={cx("size-2.5 shrink-0 rounded-full", PROJECT_DOT[project.tone])} />
                  {project.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Main workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 md:gap-4 md:p-[22px]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <p className="truncate text-[11px] font-medium leading-[1.35] text-muted-foreground">{workspace.breadcrumb}</p>
              <p className="font-heading text-xl font-bold leading-[1.15] tracking-[-0.025em] md:text-2xl">{workspace.title}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {workspace.members.map((member) => (
                <span
                  key={member.initials}
                  aria-hidden
                  className={cx(
                    "grid size-7 place-items-center rounded-full text-[10px] font-bold leading-none",
                    RELAY_TONE_CHIP[member.tone],
                  )}
                >
                  {member.initials}
                </span>
              ))}
              <span className="ml-0.5 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1.5 text-[11px] font-semibold leading-none text-secondary-foreground">
                <Icon name="eye" className="size-3.5" />
                {workspace.sampleBadge}
              </span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Workspace views"
            className="flex flex-wrap gap-1.5 border-b-2 border-border pb-2.5 md:gap-2.5"
          >
            {VIEWS.map((id, index) => {
              const selected = view === id
              return (
                <button
                  key={id}
                  ref={(node) => {
                    tabRefs.current[index] = node
                  }}
                  type="button"
                  role="tab"
                  id={`relay-workspace-tab-${id}`}
                  aria-selected={selected}
                  aria-controls={`relay-workspace-panel-${id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setView(id)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-sm px-2 py-2 text-xs leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-2.5",
                    selected
                      ? "bg-secondary font-bold text-secondary-foreground dark:bg-highlight dark:text-highlight-foreground"
                      : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon name={VIEW_ICONS[id]} className="size-3.5 shrink-0" />
                  {labels[id]}
                </button>
              )
            })}
          </div>

          {VIEWS.map((id) => (
            <div
              key={id}
              role="tabpanel"
              id={`relay-workspace-panel-${id}`}
              aria-labelledby={`relay-workspace-tab-${id}`}
              hidden={view !== id}
              className="min-w-0"
            >
              {view === id ? (
                id === "board" ? (
                  <BoardView workspace={workspace} />
                ) : id === "list" ? (
                  <ListView workspace={workspace} />
                ) : (
                  <TimelineView workspace={workspace} />
                )
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
