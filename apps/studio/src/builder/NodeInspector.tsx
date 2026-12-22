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

export function NodeInspector({
  doc,
  selectedId,
  breakpoint,
  parentGrid,
  onResizeTile,
  onChangeTileVariant,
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
  onUpdateProps: (nodeId: NodeId, patch: Record<string, unknown>) => void
  onDuplicate: (nodeId: NodeId) => void
  onDelete: (nodeId: NodeId) => void
  onUpdateAppMeta: (patch: Partial<StudioDocument["app"]> & { name?: string }) => void
}) {
  const selected = selectedId ? doc.nodes[selectedId] : null

  if (!selected) {
    return (
      <div className="flex flex-col gap-4 p-4 text-xs">
        <div>
          <h3 className="font-heading text-sm font-semibold">Project Settings</h3>
          <p className="text-muted-foreground mt-0.5 text-xs">Click any tile or block on the canvas to edit its layout and properties.</p>
        </div>
        <Separator />
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Project Name</Label>
            <Input
              value={doc.name}
              onChange={(e) => onUpdateAppMeta({ name: e.target.value, title: e.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">App Slug (`AppManifest.appId`)</Label>
            <Input
              value={doc.app.slug}
              onChange={(e) => onUpdateAppMeta({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") || "app" })}
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Base Route</Label>
            <Input
              value={doc.app.baseRoute}
              onChange={(e) => onUpdateAppMeta({ baseRoute: e.target.value.startsWith("/") ? e.target.value : "/" + e.target.value })}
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
        <div>
          <h3 className="font-heading text-sm font-semibold">{blockDef?.title ?? selected.label ?? selected.kind}</h3>
          <p className="text-muted-foreground text-[11px]">{blockDef?.description ?? selected.id}</p>
        </div>
        <div className="flex gap-1">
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
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
                Tile Layout ({breakpoint.toUpperCase()} · {maxCols} cols)
              </span>
              <span className="font-mono text-[11px]">
                {currentSpan.colSpan} × {currentSpan.rowSpan}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {quickSpans.map((q) => (
                <Button
                  key={q.label}
                  type="button"
                  size="sm"
                  variant={currentSpan.colSpan === q.cols ? "default" : "outline"}
                  className="h-6 px-2 text-[11px]"
                  onClick={() => onResizeTile(tile.id, { colSpan: q.cols })}
                >
                  {q.label}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <Label className="text-[11px]">Columns</Label>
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
                <Label className="text-[11px]">Rows</Label>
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
              <Label className="text-[11px]">Tile Surface</Label>
              <Select value={tile.variant} onValueChange={(v) => onChangeTileVariant(tile.id, String(v) as BentoTileNode["variant"])}>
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
          </div>
        </>
      ) : null}

      {blockDef && contentNode && (contentNode.kind === "widget" || contentNode.kind === "marketing") ? (
        <>
          <Separator />
          <div className="flex flex-col gap-3">
            <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Content &amp; Properties
            </span>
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
              if (field.control === "select" && field.options) {
                return (
                  <div key={field.key} className="flex flex-col gap-1">
                    <Label className="text-[11px]">{field.label}</Label>
                    <Select
                      value={String(value ?? "")}
                      onValueChange={(next) => onUpdateProps(contentNode.id, { [field.key]: String(next ?? "") })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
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
                    <Label className="text-[11px]">{field.label}</Label>
                    <Textarea
                      rows={3}
                      value={String(value ?? "")}
                      onChange={(e) => onUpdateProps(contentNode.id, { [field.key]: e.target.value })}
                      className="text-xs"
                    />
                  </div>
                )
              }
              if (field.control === "number") {
                return (
                  <div key={field.key} className="flex flex-col gap-1">
                    <Label className="text-[11px]">{field.label}</Label>
                    <Input
                      type="number"
                      min={field.min}
                      max={field.max}
                      step={field.step ?? 1}
                      value={Number(value ?? 0)}
                      onChange={(e) => onUpdateProps(contentNode.id, { [field.key]: Number(e.target.value) })}
                      className="h-8 text-xs"
                    />
                  </div>
                )
              }
              return (
                <div key={field.key} className="flex flex-col gap-1">
                  <Label className="text-[11px]">{field.label}</Label>
                  <Input
                    value={String(value ?? "")}
                    onChange={(e) => onUpdateProps(contentNode.id, { [field.key]: e.target.value })}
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
