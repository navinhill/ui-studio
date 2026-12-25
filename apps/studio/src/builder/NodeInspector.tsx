import { useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  Box,
  Columns2,
  Copy,
  Laptop,
  Minus,
  Palette,
  Plus,
  Rows2,
  Smartphone,
  Tablet,
  Trash2,
  Zap,
} from "lucide-react"

import {
  BENTO_TILE_VARIANTS,
  getBlockDefinition,
  getTriggerSlots,
  PADDING_SCALES,
  SCREEN_DEVICES,
  SCREEN_TRANSITIONS,
  SURFACE_OVERRIDES,
  type ActionBinding,
  type BackdropConfig,
  type BackdropTarget,
  type BentoGridNode,
  type BentoTileNode,
  type Breakpoint,
  type ContainerNode,
  type NavSlotItem,
  type NodeId,
  type OverlayId,
  type OverlayNode,
  type PaddingScale,
  type ScreenDevice,
  type ScreenId,
  type ScreenTransition,
  type StudioDocument,
  type SurfaceOverride,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"
import { Label } from "@/registry/bases/base/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"
import { Textarea } from "@/registry/bases/base/ui/textarea"

import { BACKDROP_PRESETS } from "./backdrops"
import { IconPickerField } from "./icon-map"

export type InspectorSelection =
  | { kind: "node"; nodeId: NodeId }
  | { kind: "screen"; screenId: ScreenId }
  | { kind: "overlay"; overlayId: OverlayId }
  | null

function BackdropPicker({
  value,
  onChange,
}: {
  value?: BackdropConfig
  onChange: (next: BackdropConfig | undefined) => void
}) {
  const activeKey =
    !value || value.kind === "none"
      ? "none"
      : `${value.kind}:${value.variant ?? value.token ?? ""}`
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="workbench-label text-muted-foreground">Backdrop</span>
        {value && value.kind !== "none" ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-muted-foreground hover:text-foreground text-[11px]"
          >
            Clear
          </button>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {BACKDROP_PRESETS.map((preset) => {
          const key = `${preset.config.kind}:${preset.config.variant ?? preset.config.token ?? ""}`
          const active = key === activeKey
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(active ? undefined : preset.config)}
              className={
                "rounded-[var(--ui-radius-control)] border px-2 py-1.5 text-left text-[11px] font-medium transition-colors " +
                (active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card/60 text-foreground/80 hover:border-primary/40")
              }
            >
              {preset.title}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function NavItemsEditor({
  items,
  selectedIndex,
  onChange,
}: {
  items: NavSlotItem[]
  selectedIndex: number
  onChange: (nextItems: NavSlotItem[], nextSelected?: number) => void
}) {
  const updateItem = (idx: number, patch: Partial<NavSlotItem>) => {
    onChange(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)))
  }
  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= items.length) return
    const copy = [...items]
    const [moved] = copy.splice(idx, 1)
    copy.splice(target, 0, moved!)
    onChange(copy, selectedIndex === idx ? target : selectedIndex)
  }
  const removeItem = (idx: number) => {
    if (items.length <= 1) return
    const copy = items.filter((_, i) => i !== idx)
    onChange(copy, Math.min(selectedIndex, copy.length - 1))
  }
  const addItem = () => {
    const n = items.length + 1
    onChange([...items, { id: `item_${Date.now().toString(36)}`, label: `Item ${n}`, icon: "star" }])
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="workbench-label text-muted-foreground">Items</span>
      <div className="flex flex-col gap-1.5">
        {items.map((item, idx) => (
          <div
            key={item.id || idx}
            className="bg-muted/45 flex items-center gap-1.5 rounded-[var(--ui-radius-control)] p-1.5"
          >
            <button
              type="button"
              title="Set active item"
              onClick={() => onChange(items, idx)}
              className={
                "inline-flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors " +
                (selectedIndex === idx ? "border-primary bg-primary/15" : "border-border")
              }
            >
              {selectedIndex === idx ? <span className="bg-primary size-2 rounded-full" /> : null}
            </button>
            <Input
              value={item.label}
              onChange={(e) => updateItem(idx, { label: e.target.value })}
              className="h-7 flex-1 border-transparent bg-transparent px-1.5 text-xs shadow-none focus-visible:bg-background"
            />
            <IconPickerField value={item.icon ?? ""} onChange={(icon) => updateItem(idx, { icon })} compact />
            <div className="flex shrink-0 flex-col">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveItem(idx, -1)}
                className="text-muted-foreground hover:text-foreground disabled:opacity-30"
              >
                <ArrowUp className="size-3" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => moveItem(idx, 1)}
                className="text-muted-foreground hover:text-foreground disabled:opacity-30"
              >
                <ArrowDown className="size-3" />
              </button>
            </div>
            <button
              type="button"
              disabled={items.length <= 1}
              onClick={() => removeItem(idx)}
              className="text-muted-foreground hover:text-destructive inline-flex size-6 shrink-0 items-center justify-center disabled:opacity-30"
            >
              <Trash2 className="size-3" />
            </button>
          </div>
        ))}
      </div>
      <Button type="button" size="icon-sm" variant="outline" aria-label="Add item" title="Add item" onClick={addItem}>
        <Plus className="size-3.5" />
      </Button>
    </div>
  )
}

function TriggerSlotEditor({
  doc,
  slotLabel,
  action,
  onChange,
}: {
  doc: StudioDocument
  slotLabel: string
  action?: ActionBinding
  onChange: (next: ActionBinding | undefined) => void
}) {
  const kind = action?.kind ?? "none"

  const setKind = (nextKind: string) => {
    if (nextKind === "none") {
      onChange(undefined)
    } else if (nextKind === "navigate") {
      const target = doc.screens[0]?.id
      if (target) onChange({ kind: "navigate", screenId: target, transition: "slide" })
    } else if (nextKind === "back") {
      onChange({ kind: "back", transition: "slide" })
    } else if (nextKind === "open-overlay") {
      const target = doc.overlays[0]?.id
      if (target) onChange({ kind: "open-overlay", overlayId: target, transition: "expand" })
    } else if (nextKind === "close-overlay") {
      onChange({ kind: "close-overlay" })
    } else if (nextKind === "toggle-state") {
      onChange({ kind: "toggle-state", key: "active", label: "Active", icon: "check" })
    } else if (nextKind === "external-link") {
      onChange({ kind: "external-link", href: "https://example.com" })
    }
  }

  return (
    <div className="border-border bg-muted/25 flex flex-col gap-2.5 rounded-[var(--ui-radius-panel)] border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium">{slotLabel}</span>
        {action ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-muted-foreground hover:text-destructive text-[11px]"
          >
            Clear
          </button>
        ) : null}
      </div>

      <Select value={kind} onValueChange={(v) => setKind(String(v))}>
        <SelectTrigger className="h-8 !w-full text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">No trigger</SelectItem>
          <SelectItem value="navigate">Navigate to Screen</SelectItem>
          <SelectItem value="back">Go Back</SelectItem>
          <SelectItem value="open-overlay" disabled={doc.overlays.length === 0}>
            Open Overlay {doc.overlays.length === 0 ? "— add an overlay first" : ""}
          </SelectItem>
          <SelectItem value="close-overlay">Close Overlay</SelectItem>
          <SelectItem value="toggle-state">Toggle Visual State</SelectItem>
          <SelectItem value="external-link">Open External URL</SelectItem>
        </SelectContent>
      </Select>

      {action?.kind === "navigate" ? (
        <div className="grid grid-cols-1 gap-2">
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground text-[11px]">Target Screen</Label>
            <Select
              value={action.screenId}
              onValueChange={(v) => onChange({ ...action, screenId: String(v) })}
            >
              <SelectTrigger className="h-8 !w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {doc.screens.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground text-[11px]">Transition</Label>
            <div className="grid grid-cols-4 gap-1">
              {SCREEN_TRANSITIONS.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => onChange({ ...action, transition: tr as ScreenTransition })}
                  className={
                    "rounded-[var(--ui-radius-control)] border py-1 text-[11px] font-medium capitalize transition-colors " +
                    ((action.transition ?? "slide") === tr
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground")
                  }
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {action?.kind === "back" ? (
        <div className="flex flex-col gap-1">
          <Label className="text-muted-foreground text-[11px]">Reverse Transition</Label>
          <div className="grid grid-cols-4 gap-1">
            {SCREEN_TRANSITIONS.map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => onChange({ ...action, transition: tr as ScreenTransition })}
                className={
                  "rounded-[var(--ui-radius-control)] border py-1 text-[11px] font-medium capitalize transition-colors " +
                  ((action.transition ?? "slide") === tr
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground")
                }
              >
                {tr}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {action?.kind === "open-overlay" ? (
        <div className="grid grid-cols-1 gap-2">
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground text-[11px]">Target Overlay</Label>
            <Select
              value={action.overlayId}
              onValueChange={(v) => onChange({ ...action, overlayId: String(v) })}
            >
              <SelectTrigger className="h-8 !w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {doc.overlays.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground text-[11px]">Transition</Label>
            <div className="grid grid-cols-4 gap-1">
              {SCREEN_TRANSITIONS.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => onChange({ ...action, transition: tr as ScreenTransition })}
                  className={
                    "rounded-[var(--ui-radius-control)] border py-1 text-[11px] font-medium capitalize transition-colors " +
                    ((action.transition ?? "expand") === tr
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground")
                  }
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {action?.kind === "toggle-state" ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground text-[11px]">Toggled Label</Label>
            <Input
              value={action.label ?? ""}
              onChange={(e) => onChange({ ...action, label: e.target.value })}
              placeholder="Favorited"
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground text-[11px]">Toggled Icon</Label>
            <IconPickerField value={action.icon ?? ""} onChange={(icon) => onChange({ ...action, icon })} />
          </div>
        </div>
      ) : null}

      {action?.kind === "external-link" ? (
        <div className="flex flex-col gap-1">
          <Label className="text-muted-foreground text-[11px]">URL</Label>
          <Input
            value={action.href}
            onChange={(e) => onChange({ ...action, href: e.target.value })}
            placeholder="https://..."
            className="h-8 font-mono text-xs"
          />
        </div>
      ) : null}
    </div>
  )
}

export function NodeInspector({
  doc,
  selection,
  breakpoint,
  parentGrid = null,
  onUpdateScreen,
  onDeleteScreen,
  onUpdateOverlay,
  onDeleteOverlay,
  onUpdateContainer,
  onUpdateGrid,
  onSetGridColumns,
  onResizeTile,
  onChangeTileVariant,
  onUpdateProps,
  onSetAction,
  onSetBackdrop,
  onAddBeside,
  onWrapInCard,
  onDuplicate,
  onDelete,
  onUpdateAppMeta,
}: {
  doc: StudioDocument
  selection: InspectorSelection
  breakpoint: Breakpoint
  parentGrid?: BentoGridNode | null
  onUpdateScreen: (screenId: ScreenId, patch: Partial<StudioDocument["screens"][number]>) => void
  onDeleteScreen: (screenId: ScreenId) => void
  onUpdateOverlay: (overlayId: OverlayId, patch: Partial<OverlayNode>) => void
  onDeleteOverlay: (overlayId: OverlayId) => void
  onUpdateContainer: (nodeId: NodeId, updater: (node: ContainerNode) => ContainerNode) => void
  onUpdateGrid: (gridId: NodeId, patch: Partial<Pick<BentoGridNode, "dense" | "gap" | "rowHeight">>) => void
  onSetGridColumns: (gridId: NodeId, cols: Record<Breakpoint, number>) => void
  onResizeTile: (tileId: NodeId, patch: { colSpan?: number; rowSpan?: number; colStart?: number; rowStart?: number }) => void
  onChangeTileVariant: (tileId: NodeId, variant: BentoTileNode["variant"]) => void
  onUpdateProps: (nodeId: NodeId, patch: Record<string, unknown>, groupKey?: string) => void
  onSetAction: (nodeId: NodeId, slot: string, action: ActionBinding | undefined) => void
  onSetBackdrop: (target: BackdropTarget, backdrop: BackdropConfig | undefined) => void
  onAddBeside: (nodeId: NodeId, side: "left" | "right") => void
  onWrapInCard: (nodeId: NodeId) => void
  onDuplicate: (nodeId: NodeId) => void
  onDelete: (nodeId: NodeId) => void
  onUpdateAppMeta: (patch: Partial<StudioDocument["app"]> & { name?: string }, groupKey?: string) => void
}) {
  const [tab, setTab] = useState<"design" | "trigger">("design")

  // 1. Nothing selected -> Canvas, Grid & Project Overview
  if (!selection) {
    return (
      <div className="flex flex-col gap-5 p-4 text-xs">
        <div>
          <h3 className="text-body-2-semibold text-foreground">Canvas &amp; Project</h3>
          <p className="text-muted-foreground mt-1 text-caption-1-regular">
            Select any tile, section, control, rail, or flow curve on the canvas to configure its Design and Trigger.
          </p>
        </div>

        {parentGrid ? (
          <>
            <Separator />
            <div className="flex flex-col gap-3">
              <span className="workbench-label text-muted-foreground">Grid Layout</span>
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs font-normal">Dense auto-pack</Label>
                <Switch
                  checked={parentGrid.dense}
                  onCheckedChange={(checked) => onUpdateGrid(parentGrid.id, { dense: Boolean(checked) })}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Columns</Label>
                  <Input
                    type="number"
                    min={1}
                    max={24}
                    step={1}
                    value={parentGrid.cols.lg}
                    onChange={(e) => {
                      const lg = Math.max(1, Math.min(24, Number(e.target.value) || 12))
                      onSetGridColumns(parentGrid.id, {
                        sm: parentGrid.cols.sm,
                        md: Math.max(1, Math.min(lg, Math.round(lg / 2))),
                        lg,
                      })
                    }}
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Gap px</Label>
                  <Input
                    type="number"
                    min={0}
                    max={48}
                    step={4}
                    value={parentGrid.gap}
                    onChange={(e) =>
                      onUpdateGrid(parentGrid.id, { gap: Math.max(0, Math.min(48, Number(e.target.value) || 0)) })
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Row height</Label>
                  <Input
                    type="number"
                    min={80}
                    max={360}
                    step={12}
                    value={parentGrid.rowHeight}
                    onChange={(e) =>
                      onUpdateGrid(parentGrid.id, { rowHeight: Math.max(80, Math.min(360, Number(e.target.value) || 148)) })
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>
          </>
        ) : null}

        <Separator />
        <div className="flex flex-col gap-3">
          <span className="workbench-label text-muted-foreground">Project Settings</span>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Project Name</Label>
            <Input
              value={doc.name}
              onChange={(e) => onUpdateAppMeta({ name: e.target.value, title: e.target.value }, "meta:name")}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">App Slug</Label>
            <Input
              value={doc.app.slug}
              onChange={(e) =>
                onUpdateAppMeta({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") || "app" }, "meta:slug")
              }
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Base Route</Label>
            <Input
              value={doc.app.baseRoute}
              onChange={(e) =>
                onUpdateAppMeta(
                  { baseRoute: e.target.value.startsWith("/") ? e.target.value : "/" + e.target.value },
                  "meta:route",
                )
              }
              className="h-8 font-mono text-xs"
            />
          </div>
        </div>
      </div>
    )
  }

  // 2. Screen Selected
  if (selection.kind === "screen") {
    const screen = doc.screens.find((s) => s.id === selection.screenId)
    if (!screen) return null
    const device: ScreenDevice = screen.device ?? "tablet"
    return (
      <div className="flex flex-col gap-4 p-4 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-body-2-semibold text-foreground">{screen.title}</h3>
            <p className="text-muted-foreground font-mono text-[11px]">{screen.route}</p>
          </div>
          {doc.screens.length > 1 ? (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="text-destructive size-7"
              title="Delete screen"
              onClick={() => onDeleteScreen(screen.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          ) : null}
        </div>

        <Separator />
        <div className="flex flex-col gap-2">
          <span className="workbench-label text-muted-foreground">Device Frame</span>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: "phone", label: "Phone", icon: Smartphone },
                { id: "tablet", label: "Tablet", icon: Tablet },
                { id: "desktop", label: "Desktop", icon: Laptop },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateScreen(screen.id, { device: id })}
                className={
                  "flex items-center justify-center gap-1.5 rounded-[var(--ui-radius-control)] border py-1.5 text-[11px] font-medium transition-colors " +
                  (device === id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground")
                }
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Screen Name</Label>
            <Input
              value={screen.title}
              onChange={(e) => onUpdateScreen(screen.id, { title: e.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Route</Label>
            <Input
              value={screen.route}
              onChange={(e) =>
                onUpdateScreen(screen.id, { route: e.target.value.startsWith("/") ? e.target.value : "/" + e.target.value })
              }
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Body Padding</Label>
            <div className="grid grid-cols-4 gap-1">
              {PADDING_SCALES.map((pad) => (
                <button
                  key={pad}
                  type="button"
                  onClick={() => onUpdateScreen(screen.id, { layout: { ...screen.layout, padding: pad } })}
                  className={
                    "rounded-[var(--ui-radius-control)] border py-1 text-[11px] font-medium uppercase " +
                    ((screen.layout?.padding ?? "md") === pad
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground")
                  }
                >
                  {pad}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Separator />
        <BackdropPicker
          value={screen.backdrop}
          onChange={(backdrop) => onSetBackdrop({ kind: "screen", screenId: screen.id }, backdrop)}
        />
      </div>
    )
  }

  // 3. Overlay Selected
  if (selection.kind === "overlay") {
    const overlay = doc.overlays.find((o) => o.id === selection.overlayId)
    if (!overlay) return null
    return (
      <div className="flex flex-col gap-4 p-4 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-body-2-semibold text-foreground">{overlay.title}</h3>
            <p className="text-muted-foreground text-[11px] capitalize">{overlay.kind} overlay</p>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="text-destructive size-7"
            title="Delete overlay"
            onClick={() => onDeleteOverlay(overlay.id)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>

        <Separator />
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Title</Label>
            <Input
              value={overlay.title}
              onChange={(e) => onUpdateOverlay(overlay.id, { title: e.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Description</Label>
            <Input
              value={overlay.description ?? ""}
              onChange={(e) => onUpdateOverlay(overlay.id, { description: e.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Overlay Kind</Label>
            <div className="grid grid-cols-3 gap-1">
              {(["dialog", "sheet", "drawer"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    onUpdateOverlay(overlay.id, {
                      kind: k,
                      side: k === "sheet" ? "right" : k === "drawer" ? "bottom" : undefined,
                    })
                  }
                  className={
                    "rounded-[var(--ui-radius-control)] border py-1 text-[11px] font-medium capitalize " +
                    (overlay.kind === k
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground")
                  }
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Separator />
        <BackdropPicker
          value={overlay.backdrop}
          onChange={(backdrop) => onSetBackdrop({ kind: "overlay", overlayId: overlay.id }, backdrop)}
        />
      </div>
    )
  }

  // 4. Node Selected
  const selected = doc.nodes[selection.nodeId]
  if (!selected) return null

  const tile = selected.kind === "bento-tile" ? selected : null
  const contentNode = tile && tile.children.length === 1 ? doc.nodes[tile.children[0]!] ?? null : selected
  const isWidgetOrMarketing = Boolean(contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing"))
  const blockDef =
    contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing")
      ? getBlockDefinition(contentNode.blockType)
      : undefined

  const triggerSlots = isWidgetOrMarketing && contentNode ? getTriggerSlots(contentNode) : []
  const triggerCount =
    isWidgetOrMarketing && contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing")
      ? Object.keys(contentNode.actions ?? {}).length
      : 0

  const isMultiItemPart =
    contentNode?.kind === "widget" &&
    (contentNode.blockType === "nav-rail" ||
      contentNode.blockType === "bottom-nav" ||
      contentNode.blockType === "floating-toolbar" ||
      contentNode.blockType === "ui-tabs")

  return (
    <div className="flex flex-col gap-3 p-4 text-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-body-2-semibold text-foreground truncate">
            {selected.label ?? blockDef?.title ?? selected.kind}
          </h3>
          <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
            {blockDef?.description ?? (selected.kind === "container" ? "Composable flex or card container" : selected.kind)}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            title="Duplicate"
            onClick={() => onDuplicate(selected.id)}
          >
            <Copy className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="text-destructive size-7"
            title="Delete"
            onClick={() => onDelete(selected.id)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Design | Trigger segmented tabs (Studio tokens) */}
      {isWidgetOrMarketing ? (
        <div className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] grid grid-cols-2 gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5">
          <button
            type="button"
            onClick={() => setTab("design")}
            className={
              "flex h-7 items-center justify-center gap-1.5 rounded-[calc(var(--ui-radius-control)-2px)] text-xs font-medium transition-colors " +
              (tab === "design"
                ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
            }
          >
            <Palette className="size-3.5" />
            Design
          </button>
          <button
            type="button"
            onClick={() => setTab("trigger")}
            className={
              "flex h-7 items-center justify-center gap-1.5 rounded-[calc(var(--ui-radius-control)-2px)] text-xs font-medium transition-colors " +
              (tab === "trigger"
                ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
            }
          >
            <Zap className="size-3.5" />
            Trigger
            {triggerCount > 0 ? (
              <span className="bg-primary/20 text-primary inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[10px]">
                {triggerCount}
              </span>
            ) : null}
          </button>
        </div>
      ) : (
        <Separator />
      )}

      {/* TRIGGER TAB */}
      {tab === "trigger" && isWidgetOrMarketing && contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing") ? (
        <div className="flex flex-col gap-3 pt-1">
          <p className="text-muted-foreground text-[11px] leading-relaxed">
            Wire taps to navigate between screens or open overlays. Linked screens automatically draw Bezier flow arrows on the canvas.
          </p>
          {triggerSlots.map((slot) => (
            <TriggerSlotEditor
              key={slot.slot}
              doc={doc}
              slotLabel={slot.label}
              action={contentNode.actions?.[slot.slot]}
              onChange={(next) => onSetAction(contentNode.id, slot.slot, next)}
            />
          ))}
        </div>
      ) : null}

      {/* DESIGN TAB */}
      {(!isWidgetOrMarketing || tab === "design") ? (
        <div className="flex flex-col gap-4 pt-1">
          {/* Quick x-axis composition shortcuts for elements */}
          {selected.kind === "widget" && blockDef?.role === "element" ? (
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 gap-1 px-2 text-[11px]"
                onClick={() => onAddBeside(selected.id, "right")}
                title="Add another element beside this one in a horizontal row"
              >
                <Columns2 className="size-3" />
                Pair beside (x)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 gap-1 px-2 text-[11px]"
                onClick={() => onWrapInCard(selected.id)}
                title="Wrap this element inside a composable Card"
              >
                <Box className="size-3" />
                Wrap in Card
              </Button>
            </div>
          ) : null}

          {/* Container Controls */}
          {selected.kind === "container" && selected.layout.type === "stack" ? (
            <>
              <div className="flex flex-col gap-2">
                <span className="workbench-label text-muted-foreground">Stack Layout</span>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      { id: "vertical", label: "Vertical (y)", icon: Rows2 },
                      { id: "horizontal", label: "Horizontal (x)", icon: Columns2 },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const active = selected.layout.type === "stack" && selected.layout.direction === id
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onUpdateContainer(selected.id, (n) =>
                            n.layout.type === "stack" ? { ...n, layout: { ...n.layout, direction: id } } : n,
                          )
                        }
                        className={
                          "flex items-center justify-center gap-1.5 rounded-[var(--ui-radius-control)] border py-1.5 text-[11px] font-medium " +
                          (active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-muted-foreground hover:text-foreground")
                        }
                      >
                        <Icon className="size-3.5" />
                        {label}
                      </button>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Label className="text-xs font-normal">Connected group corners</Label>
                  <Switch
                    checked={Boolean(selected.layout.connected)}
                    onCheckedChange={(checked) =>
                      onUpdateContainer(selected.id, (n) =>
                        n.layout.type === "stack"
                          ? { ...n, layout: { ...n.layout, connected: Boolean(checked), gap: checked ? 3 : 10 } }
                          : n,
                      )
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <Label className="text-[11px] text-muted-foreground">Gap px</Label>
                    <Input
                      type="number"
                      min={0}
                      max={64}
                      step={2}
                      value={selected.layout.gap}
                      onChange={(e) =>
                        onUpdateContainer(selected.id, (n) =>
                          n.layout.type === "stack"
                            ? { ...n, layout: { ...n.layout, gap: Math.max(0, Math.min(64, Number(e.target.value) || 0)) } }
                            : n,
                        )
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-[11px] text-muted-foreground">Padding</Label>
                    <Select
                      value={selected.layout.padding ?? "none"}
                      onValueChange={(v) =>
                        onUpdateContainer(selected.id, (n) =>
                          n.layout.type === "stack"
                            ? { ...n, layout: { ...n.layout, padding: String(v) as PaddingScale } }
                            : n,
                        )
                      }
                    >
                      <SelectTrigger className="h-8 !w-full text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PADDING_SCALES.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Surface</Label>
                  <Select
                    value={selected.surface ?? "transparent"}
                    onValueChange={(v) =>
                      onUpdateContainer(selected.id, (n) => ({ ...n, surface: String(v) as SurfaceOverride }))
                    }
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SURFACE_OVERRIDES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s[0]!.toUpperCase() + s.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator />
              <BackdropPicker
                value={selected.backdrop}
                onChange={(backdrop) => onSetBackdrop({ kind: "node", nodeId: selected.id }, backdrop)}
              />
            </>
          ) : null}

          {/* Bento Grid Controls */}
          {selected.kind === "bento-grid" ? (
            <div className="flex flex-col gap-3">
              <span className="workbench-label text-muted-foreground">Bento Grid</span>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Desktop cols</Label>
                  <Input
                    type="number"
                    min={1}
                    max={24}
                    step={1}
                    value={selected.cols.lg}
                    onChange={(e) => {
                      const lg = Math.max(1, Math.min(24, Number(e.target.value) || 12))
                      onSetGridColumns(selected.id, {
                        sm: selected.cols.sm,
                        md: Math.max(1, Math.min(lg, Math.round(lg / 2))),
                        lg,
                      })
                    }}
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Tablet cols</Label>
                  <Input
                    type="number"
                    min={1}
                    max={24}
                    step={1}
                    value={selected.cols.md}
                    onChange={(e) => {
                      const md = Math.max(1, Math.min(24, Number(e.target.value) || 6))
                      onSetGridColumns(selected.id, { ...selected.cols, md })
                    }}
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Mobile cols</Label>
                  <Input
                    type="number"
                    min={1}
                    max={12}
                    step={1}
                    value={selected.cols.sm}
                    onChange={(e) => {
                      const sm = Math.max(1, Math.min(12, Number(e.target.value) || 1))
                      onSetGridColumns(selected.id, { ...selected.cols, sm })
                    }}
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs font-normal">Dense auto-pack</Label>
                <Switch
                  checked={selected.dense}
                  onCheckedChange={(checked) => onUpdateGrid(selected.id, { dense: Boolean(checked) })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Gap px</Label>
                  <Input
                    type="number"
                    min={0}
                    max={48}
                    step={4}
                    value={selected.gap}
                    onChange={(e) => onUpdateGrid(selected.id, { gap: Math.max(0, Math.min(48, Number(e.target.value) || 0)) })}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Row height px</Label>
                  <Input
                    type="number"
                    min={80}
                    max={360}
                    step={12}
                    value={selected.rowHeight}
                    onChange={(e) => onUpdateGrid(selected.id, { rowHeight: Math.max(80, Math.min(360, Number(e.target.value) || 148)) })}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Bento Tile Controls */}
          {tile ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="workbench-label text-muted-foreground">Tile Placement &amp; Size</span>
                {tile.span[breakpoint].colStart != null || tile.span[breakpoint].rowStart != null ? (
                  <button
                    type="button"
                    onClick={() => onResizeTile(tile.id, { colStart: undefined, rowStart: undefined })}
                    className="text-muted-foreground hover:text-foreground text-[11px] underline-offset-2 hover:underline"
                  >
                    Auto-flow
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Col Span</Label>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-7"
                      disabled={tile.span[breakpoint].colSpan <= 1}
                      onClick={() => onResizeTile(tile.id, { colSpan: tile.span[breakpoint].colSpan - 1 })}
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="flex-1 text-center font-mono text-xs">{tile.span[breakpoint].colSpan}</span>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-7"
                      disabled={parentGrid ? tile.span[breakpoint].colSpan >= parentGrid.cols[breakpoint] : false}
                      onClick={() => onResizeTile(tile.id, { colSpan: tile.span[breakpoint].colSpan + 1 })}
                    >
                      <Plus className="size-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Row Span</Label>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-7"
                      disabled={tile.span[breakpoint].rowSpan <= 1}
                      onClick={() => onResizeTile(tile.id, { rowSpan: tile.span[breakpoint].rowSpan - 1 })}
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="flex-1 text-center font-mono text-xs">{tile.span[breakpoint].rowSpan}</span>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-7"
                      disabled={tile.span[breakpoint].rowSpan >= 12}
                      onClick={() => onResizeTile(tile.id, { rowSpan: tile.span[breakpoint].rowSpan + 1 })}
                    >
                      <Plus className="size-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Col Start</Label>
                  <Input
                    type="number"
                    min={1}
                    max={parentGrid ? parentGrid.cols[breakpoint] : 24}
                    placeholder="Auto"
                    value={tile.span[breakpoint].colStart ?? ""}
                    onChange={(e) =>
                      onResizeTile(tile.id, {
                        colStart: e.target.value === "" ? undefined : Number(e.target.value),
                      })
                    }
                    className="h-7 font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Row Start</Label>
                  <Input
                    type="number"
                    min={1}
                    max={48}
                    placeholder="Auto"
                    value={tile.span[breakpoint].rowStart ?? ""}
                    onChange={(e) =>
                      onResizeTile(tile.id, {
                        rowStart: e.target.value === "" ? undefined : Number(e.target.value),
                      })
                    }
                    className="h-7 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-[11px] text-muted-foreground">Tile Surface</Label>
                <Select
                  value={tile.variant}
                  onValueChange={(v) => onChangeTileVariant(tile.id, String(v) as BentoTileNode["variant"])}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BENTO_TILE_VARIANTS.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v[0]!.toUpperCase() + v.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <BackdropPicker
                value={tile.backdrop}
                onChange={(backdrop) => onSetBackdrop({ kind: "node", nodeId: tile.id }, backdrop)}
              />
            </div>
          ) : null}

          {/* Multi-item Nav Rail / Bottom Nav / Tabs / Toolbar Editor */}
          {isMultiItemPart && contentNode?.kind === "widget" ? (
            <NavItemsEditor
              items={Array.isArray(contentNode.props.items) ? (contentNode.props.items as NavSlotItem[]) : []}
              selectedIndex={typeof contentNode.props.selectedIndex === "number" ? contentNode.props.selectedIndex : 0}
              onChange={(items, nextSelected) =>
                onUpdateProps(contentNode.id, {
                  items,
                  ...(nextSelected !== undefined ? { selectedIndex: nextSelected } : {}),
                })
              }
            />
          ) : null}

          {/* Standard Block Inspector Fields */}
          {blockDef && contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing") && blockDef.inspector.length > 0 ? (
            <div className="flex flex-col gap-3">
              <span className="workbench-label text-muted-foreground">Properties</span>
              {blockDef.inspector.map((field) => {
                const value = contentNode.props[field.key] ?? blockDef.defaultProps[field.key]
                if (field.control === "boolean") {
                  return (
                    <div key={field.key} className="flex items-center justify-between gap-2">
                      <Label className="text-xs font-normal">{field.label}</Label>
                      <Switch
                        checked={Boolean(value)}
                        onCheckedChange={(checked) => onUpdateProps(contentNode.id, { [field.key]: Boolean(checked) })}
                      />
                    </div>
                  )
                }
                if (field.control === "select") {
                  return (
                    <div key={field.key} className="flex flex-col gap-1">
                      <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                      <Select
                        value={String(value ?? "")}
                        onValueChange={(next) => onUpdateProps(contentNode.id, { [field.key]: String(next) })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(field.options ?? []).map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )
                }
                if (field.control === "icon") {
                  return (
                    <div key={field.key} className="flex flex-col gap-1">
                      <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                      <IconPickerField
                        value={String(value ?? "")}
                        onChange={(icon) => onUpdateProps(contentNode.id, { [field.key]: icon })}
                      />
                    </div>
                  )
                }
                if (field.control === "number") {
                  return (
                    <div key={field.key} className="flex flex-col gap-1">
                      <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                      <Input
                        type="number"
                        min={field.min}
                        max={field.max}
                        step={field.step ?? 1}
                        value={typeof value === "number" ? value : 0}
                        onChange={(e) =>
                          onUpdateProps(contentNode.id, { [field.key]: Number(e.target.value) || 0 }, `prop:${contentNode.id}:${field.key}`)
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                  )
                }
                if (field.control === "textarea") {
                  return (
                    <div key={field.key} className="flex flex-col gap-1">
                      <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                      <Textarea
                        rows={3}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          onUpdateProps(contentNode.id, { [field.key]: e.target.value }, `prop:${contentNode.id}:${field.key}`)
                        }
                        className="text-xs"
                      />
                    </div>
                  )
                }
                return (
                  <div key={field.key} className="flex flex-col gap-1">
                    <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                    <Input
                      value={String(value ?? "")}
                      onChange={(e) =>
                        onUpdateProps(contentNode.id, { [field.key]: e.target.value }, `prop:${contentNode.id}:${field.key}`)
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
