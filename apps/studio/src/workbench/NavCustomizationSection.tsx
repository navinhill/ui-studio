import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Select } from "@base-ui/react/select"
import { ChevronDown, CircleDashed, Eye, EyeOff, GripVertical } from "lucide-react"

import {
  formatIconLabel,
  NAV_ICON_NAMES,
  NAV_ICONS,
  resolveNavIcon,
  SIDEBAR_TABS,
  type EffectiveStudioGroup,
  type NavPreferences,
} from "./nav-preferences"

const DEFAULT_ICON_SENTINEL = "__default__"

interface SortableGroupRowProps {
  row: EffectiveStudioGroup
  onRename: (title: string) => void
  onIconChange: (icon: string | undefined) => void
  onToggleHidden: () => void
}

function SortableGroupRow({ row, onRename, onIconChange, onToggleHidden }: SortableGroupRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
  })
  const CurrentIcon = resolveNavIcon(row.iconKey ?? row.defaultIconKey) ?? CircleDashed

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={
        "grid grid-cols-[auto_minmax(0,1.25fr)_minmax(0,6.25rem)_auto] items-center gap-1 rounded-[var(--ui-radius-control)] py-0.5 transition-opacity " +
        (isDragging ? "bg-muted/60 z-10 opacity-75" : "") +
        (row.hidden ? " opacity-45" : "")
      }
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${row.title}`}
        className="text-muted-foreground/70 hover:text-foreground cursor-grab rounded p-1 active:cursor-grabbing"
      >
        <GripVertical className="size-3.5" />
      </button>

      <input
        type="text"
        value={row.title}
        onChange={(event) => onRename(event.currentTarget.value)}
        aria-label={`Rename ${row.defaultTitle}`}
        className="border-border bg-[var(--ui-control-bg)] text-foreground focus:border-primary h-8 w-full min-w-0 rounded-[var(--ui-radius-control)] border px-2 text-xs outline-none"
      />

      <Select.Root
        value={row.iconKey ?? DEFAULT_ICON_SENTINEL}
        onValueChange={(next) => onIconChange(next === DEFAULT_ICON_SENTINEL || !next ? undefined : String(next))}
      >
        <Select.Trigger
          aria-label={`Icon for ${row.title}`}
          className="border-border bg-[var(--ui-control-bg)] hover:bg-[var(--ui-control-hover-bg)] flex h-8 w-full min-w-0 items-center justify-between gap-1.5 rounded-[var(--ui-radius-control)] border px-2 text-left text-xs outline-none transition-colors"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <CurrentIcon className="text-muted-foreground size-3.5 shrink-0" />
            <span className="truncate text-[11px]">
              {row.iconKey ? formatIconLabel(row.iconKey) : "Default"}
            </span>
          </span>
          <ChevronDown data-select-chevron="" className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner side="bottom" sideOffset={4} align="end" alignItemWithTrigger={false} collisionPadding={8} className="z-[85]">
            <Select.Popup className="border-border bg-[var(--popover)] text-popover-foreground max-h-60 min-w-44 overflow-y-auto overscroll-contain rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)]">
              <Select.List>
                <Select.Item
                  value={DEFAULT_ICON_SENTINEL}
                  className="data-[highlighted]:bg-[var(--ui-control-hover-bg)] data-[selected]:text-primary flex min-h-8 cursor-default items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs outline-none select-none"
                >
                  <CircleDashed className="text-muted-foreground size-3.5 shrink-0" />
                  <Select.ItemText>Default</Select.ItemText>
                </Select.Item>
                {NAV_ICON_NAMES.map((name) => {
                  const Icon = NAV_ICONS[name]!
                  return (
                    <Select.Item
                      key={name}
                      value={name}
                      className="data-[highlighted]:bg-[var(--ui-control-hover-bg)] data-[selected]:text-primary flex min-h-8 cursor-default items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs outline-none select-none"
                    >
                      <Icon className="text-muted-foreground size-3.5 shrink-0" />
                      <Select.ItemText>{formatIconLabel(name)}</Select.ItemText>
                    </Select.Item>
                  )
                })}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>

      <button
        type="button"
        onClick={onToggleHidden}
        aria-label={row.hidden ? `Show ${row.title}` : `Hide ${row.title}`}
        title={row.hidden ? "Show group" : "Hide group"}
        className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)] transition-colors"
      >
        {row.hidden ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
    </div>
  )
}

interface NavCustomizationSectionProps {
  rows: EffectiveStudioGroup[]
  prefs: NavPreferences
  sidebarTabs: boolean
  onUpdatePrefs: (updater: (current: NavPreferences) => NavPreferences) => void
}

export function NavCustomizationSection({
  rows,
  sidebarTabs,
  onUpdatePrefs,
}: NavCustomizationSectionProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleRename = (id: string, defaultTitle: string, nextTitle: string) => {
    onUpdatePrefs((current) => {
      const trimmed = nextTitle.trim()
      const overrides = { ...current.overrides }
      if (trimmed && trimmed !== defaultTitle) {
        overrides[id] = { ...overrides[id], title: nextTitle }
      } else if (overrides[id]) {
        const rest = { ...overrides[id] }
        delete rest.title
        if (!rest.icon) delete overrides[id]
        else overrides[id] = rest
      }
      return { ...current, overrides }
    })
  }

  const handleIconChange = (id: string, icon: string | undefined) => {
    onUpdatePrefs((current) => {
      const overrides = { ...current.overrides }
      if (icon) {
        overrides[id] = { ...overrides[id], icon }
      } else if (overrides[id]) {
        const rest = { ...overrides[id] }
        delete rest.icon
        if (!rest.title) delete overrides[id]
        else overrides[id] = rest
      }
      return { ...current, overrides }
    })
  }

  const handleToggleHidden = (id: string) => {
    onUpdatePrefs((current) => {
      const hidden = current.hidden.includes(id)
        ? current.hidden.filter((entry) => entry !== id)
        : [...current.hidden, id]
      return { ...current, hidden }
    })
  }

  const reorderWithin = (subset: EffectiveStudioGroup[]) => (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const from = subset.findIndex((r) => r.id === String(active.id))
    const to = subset.findIndex((r) => r.id === String(over.id))
    if (from === -1 || to === -1) return

    const reorderedSubset = arrayMove(subset.map((r) => r.id), from, to)
    onUpdatePrefs((current) => {
      const fullIds = rows.map((r) => r.id)
      const subsetSet = new Set(reorderedSubset)
      let cursor = 0
      const nextOrder = fullIds.map((id) => (subsetSet.has(id) ? reorderedSubset[cursor++]! : id))
      return { ...current, groupOrder: nextOrder }
    })
  }

  if (sidebarTabs) {
    return (
      <div className="flex flex-col gap-3">
        {SIDEBAR_TABS.map((tab) => {
          const tabRows = rows.filter((row) => row.tabKey === tab.key)
          if (!tabRows.length) return null
          return (
            <div key={tab.key} className="flex flex-col gap-1">
              <div className="workbench-label text-muted-foreground px-1 text-[10px]">{tab.label}</div>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={reorderWithin(tabRows)}>
                <SortableContext items={tabRows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
                  <div className="flex flex-col gap-1">
                    {tabRows.map((row) => (
                      <SortableGroupRow
                        key={row.id}
                        row={row}
                        onRename={(title) => handleRename(row.id, row.defaultTitle, title)}
                        onIconChange={(icon) => handleIconChange(row.id, icon)}
                        onToggleHidden={() => handleToggleHidden(row.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={reorderWithin(rows)}>
      <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-1">
          {rows.map((row) => (
            <SortableGroupRow
              key={row.id}
              row={row}
              onRename={(title) => handleRename(row.id, row.defaultTitle, title)}
              onIconChange={(icon) => handleIconChange(row.id, icon)}
              onToggleHidden={() => handleToggleHidden(row.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
