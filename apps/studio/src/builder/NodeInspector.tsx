import { Copy, Minus, Plus, Trash2 } from "lucide-react"

import {
  BENTO_TILE_VARIANTS,
  getBlockDefinition,
  type BentoGridNode,
  type BentoTileNode,
  type Breakpoint,
  type NodeId,
  type StudioDocument,
} from "@navin_hill/ui-studio-builder"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"
import { Label } from "@/registry/bases/base/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"
import { Textarea } from "@/registry/bases/base/ui/textarea"

const BREAKPOINT_LABELS: Record<Breakpoint, string> = {
  lg: "Desktop",
  md: "Tablet",
  sm: "Mobile",
}

export function NodeInspector({
  doc,
  selectedId,
  breakpoint,
  parentGrid,
  onResizeTile,
  onChangeTileVariant,
  onUpdateGrid,
  onUpdateProps,
  onDuplicate,
  onDelete,
  onUpdateAppMeta,
}: {
  doc: StudioDocument
  selectedId: NodeId | null
  breakpoint: Breakpoint
  parentGrid: BentoGridNode | null
  onResizeTile: (tileId: NodeId, patch: { colSpan?: number; rowSpan?: number }) => void
  onChangeTileVariant: (tileId: NodeId, variant: BentoTileNode["variant"]) => void
  onUpdateGrid: (gridId: NodeId, patch: Partial<Pick<BentoGridNode, "dense" | "gap" | "rowHeight">>) => void
  onUpdateProps: (nodeId: NodeId, patch: Record<string, unknown>, groupKey?: string) => void
  onDuplicate: (nodeId: NodeId) => void
  onDelete: (nodeId: NodeId) => void
  onUpdateAppMeta: (patch: Partial<StudioDocument["app"]> & { name?: string }, groupKey?: string) => void
}) {
  const selected = selectedId ? doc.nodes[selectedId] : null

  if (!selected) {
    return (
      <div className="flex flex-col gap-5 p-4 text-xs">
        <div>
          <h3 className="font-heading text-sm font-semibold">Canvas &amp; Project</h3>
          <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
            Select any tile or section on the canvas to configure its span, surface, and content.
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
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">Gap px</Label>
                  <Input
                    type="number"
                    min={0}
                    max={48}
                    step={4}
                    value={parentGrid.gap}
                    onChange={(e) => onUpdateGrid(parentGrid.id, { gap: Math.max(0, Math.min(48, Number(e.target.value) || 0)) })}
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
                    value={parentGrid.rowHeight}
                    onChange={(e) => onUpdateGrid(parentGrid.id, { rowHeight: Math.max(80, Math.min(360, Number(e.target.value) || 148)) })}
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
            <Label className="text-xs">Project Name</Label>
            <Input
              value={doc.name}
              onChange={(e) => onUpdateAppMeta({ name: e.target.value, title: e.target.value }, "meta:name")}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">App Slug</Label>
            <Input
              value={doc.app.slug}
              onChange={(e) => onUpdateAppMeta({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") || "app" }, "meta:slug")}
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Base Route</Label>
            <Input
              value={doc.app.baseRoute}
              onChange={(e) => onUpdateAppMeta({ baseRoute: e.target.value.startsWith("/") ? e.target.value : "/" + e.target.value }, "meta:route")}
              className="h-8 font-mono text-xs"
            />
          </div>
        </div>
      </div>
    )
  }

  // Resolve tile + inner content node seamlessly
  const tile = selected.kind === "bento-tile" ? selected : null
  const contentNode = tile ? (tile.children[0] ? doc.nodes[tile.children[0]] : null) : selected
  const blockDef =
    contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing")
      ? getBlockDefinition(contentNode.blockType)
      : undefined
  const maxCols = parentGrid ? parentGrid.cols[breakpoint] : 12
  const currentSpan = tile ? tile.span[breakpoint] : null

  const quickSpans = maxCols === 12
    ? [
        { label: "1/4", cols: 3 },
        { label: "1/3", cols: 4 },
        { label: "1/2", cols: 6 },
        { label: "2/3", cols: 8 },
        { label: "Full", cols: 12 },
      ]
    : Array.from({ length: maxCols }, (_, i) => ({ label: `${i + 1}/${maxCols}`, cols: i + 1 }))

  return (
    <div className="flex flex-col gap-4 p-4 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-heading truncate text-sm font-semibold">
            {selected.label ?? (contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing") && typeof contentNode.props.title === "string" ? contentNode.props.title : undefined) ?? blockDef?.title ?? selected.kind}
          </h3>
          <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">{blockDef?.description ?? selected.id}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button type="button" size="icon" variant="ghost" className="size-7" title="Duplicate" aria-label="Duplicate block" onClick={() => onDuplicate(selected.id)}>
            <Copy className="size-3.5" />
          </Button>
          <Button type="button" size="icon" variant="ghost" className="text-destructive size-7" title="Remove" aria-label="Remove block" onClick={() => onDelete(selected.id)}>
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {tile && currentSpan ? (
        <>
          <Separator />
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="workbench-label text-muted-foreground">Tile Layout</span>
              <span className="text-muted-foreground font-mono text-[11px]">
                {BREAKPOINT_LABELS[breakpoint]} · {currentSpan.colSpan}×{currentSpan.rowSpan}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {quickSpans.map((q) => (
                <Button
                  key={q.label}
                  type="button"
                  size="sm"
                  variant={currentSpan.colSpan === q.cols ? "default" : "outline"}
                  className="h-7 px-2 text-[11px]"
                  onClick={() => onResizeTile(tile.id, { colSpan: q.cols })}
                >
                  {q.label}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <Label className="text-[11px] text-muted-foreground">Columns</Label>
                <div className="flex items-center gap-1">
                  <Button type="button" size="icon" variant="outline" className="size-7" disabled={currentSpan.colSpan <= 1} onClick={() => onResizeTile(tile.id, { colSpan: currentSpan.colSpan - 1 })}>
                    <Minus className="size-3" />
                  </Button>
                  <span className="flex-1 text-center font-mono text-xs">{currentSpan.colSpan}</span>
                  <Button type="button" size="icon" variant="outline" className="size-7" disabled={currentSpan.colSpan >= maxCols} onClick={() => onResizeTile(tile.id, { colSpan: currentSpan.colSpan + 1 })}>
                    <Plus className="size-3" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-[11px] text-muted-foreground">Rows</Label>
                <div className="flex items-center gap-1">
                  <Button type="button" size="icon" variant="outline" className="size-7" disabled={currentSpan.rowSpan <= 1} onClick={() => onResizeTile(tile.id, { rowSpan: currentSpan.rowSpan - 1 })}>
                    <Minus className="size-3" />
                  </Button>
                  <span className="flex-1 text-center font-mono text-xs">{currentSpan.rowSpan}</span>
                  <Button type="button" size="icon" variant="outline" className="size-7" disabled={currentSpan.rowSpan >= 4} onClick={() => onResizeTile(tile.id, { rowSpan: currentSpan.rowSpan + 1 })}>
                    <Plus className="size-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Label className="text-[11px] text-muted-foreground">Tile Surface</Label>
              <Select value={tile.variant} onValueChange={(v) => onChangeTileVariant(tile.id, String(v) as BentoTileNode["variant"])}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue>{tile.variant[0]!.toUpperCase() + tile.variant.slice(1)}</SelectValue>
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
          </div>
        </>
      ) : null}

      {blockDef && contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing") ? (
        <>
          <Separator />
          <div className="flex flex-col gap-3">
            <span className="workbench-label text-muted-foreground">Content &amp; Properties</span>
            {blockDef.inspector.map((field) => {
              const value = contentNode.props[field.key] ?? blockDef.defaultProps[field.key]
              const groupKey = `prop:${contentNode.id}:${field.key}`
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
              if (field.control === "select" && field.options) {
                return (
                  <div key={field.key} className="flex flex-col gap-1">
                    <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                    <Select
                      value={String(value ?? "")}
                      onValueChange={(next) => onUpdateProps(contentNode.id, { [field.key]: String(next ?? "") })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue>
                          {field.options.find((opt) => opt.value === String(value ?? ""))?.label ?? String(value ?? "")}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {field.options.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                      onChange={(e) => onUpdateProps(contentNode.id, { [field.key]: e.target.value }, groupKey)}
                      className="text-xs"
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
                      value={Number(value ?? 0)}
                      onChange={(e) => onUpdateProps(contentNode.id, { [field.key]: Number(e.target.value) }, groupKey)}
                      className="h-8 text-xs"
                    />
                  </div>
                )
              }
              return (
                <div key={field.key} className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                  <Input
                    value={String(value ?? "")}
                    onChange={(e) => onUpdateProps(contentNode.id, { [field.key]: e.target.value }, groupKey)}
                    className="h-8 text-xs"
                  />
                </div>
              )
            })}
          </div>
        </>
      ) : null}
    </div>
  )
}
