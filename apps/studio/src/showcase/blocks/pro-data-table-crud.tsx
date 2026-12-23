import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  INITIAL_INVENTORY_DATA,
  INVENTORY_COLUMNS,
  ProDataTable,
  type InventoryRecord,
} from "@/primitives/data-table/pro-data-table"

/**
 * Full CRUD Pro DataTable block combining TanStack Table v9, @dnd-kit column reorder,
 * column resize, column pinning, faceted filters, CSV export, bulk delete, and create modal.
 */
export function ProDataTableCrudBlock() {
  const [rows, setRows] = useState<InventoryRecord[]>(INITIAL_INVENTORY_DATA)
  const [createOpen, setCreateOpen] = useState(false)
  const [sku, setSku] = useState("")
  const [item, setItem] = useState("")
  const [category, setCategory] = useState<InventoryRecord["category"]>("Electronics")
  const [status, setStatus] = useState<InventoryRecord["status"]>("In Stock")
  const [price, setPrice] = useState("149.00")

  const handleCreate = () => {
    if (!item.trim()) return
    const next: InventoryRecord = {
      id: `prod-${Date.now().toString(36)}`,
      sku: sku.trim() || `NW-${String(rows.length + 1).padStart(3, "0")}`,
      item: item.trim(),
      category,
      status,
      price: Number.isFinite(Number(price)) ? Number(price) : 99,
      channels: ["Online"],
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    setRows((prev) => [next, ...prev])
    setSku("")
    setItem("")
    setPrice("149.00")
    setCreateOpen(false)
  }

  return (
    <div className="border-border bg-card w-full rounded-[var(--ui-radius-panel)] border p-5">
      <ProDataTable
        title="Catalog Inventory Manager"
        description="Complete CRUD table with drag-to-reorder columns, edge resize, header pin/hide menus, faceted filters, bulk actions, and CSV export."
        data={rows}
        columns={INVENTORY_COLUMNS}
        getRowId={(row) => row.id}
        searchPlaceholder="Search SKU, product, category..."
        facetedFilters={[
          {
            columnId: "category",
            label: "Category",
            options: ["Electronics", "Accessories", "Audio", "Apparel", "Footwear"].map((v) => ({
              label: v,
              value: v,
            })),
          },
          {
            columnId: "status",
            label: "Status",
            options: ["In Stock", "Low Stock", "Backorder"].map((v) => ({ label: v, value: v })),
          },
        ]}
        initialPageSize={8}
        csvFileName="catalog-inventory.csv"
        bulkActions={(selected, clear) => (
          <Button
            type="button"
            size="icon-xs"
            variant="destructive"
            aria-label={`Delete ${selected.length} selected`}
            title={`Delete ${selected.length} selected`}
            onClick={() => {
              const ids = new Set(selected.map((s) => s.id))
              setRows((prev) => prev.filter((r) => !ids.has(r.id)))
              clear()
            }}
          >
            <Trash2 className="size-3.5" />
          </Button>
        )}
        toolbarActions={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button type="button" size="icon-sm" aria-label="Add product" title="Add product" />}>
              <Plus className="size-3.5" />
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Inventory Item</DialogTitle>
                <DialogDescription>
                  Adds a new validated row directly into the live Pro DataTable state.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-3 py-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1">
                    <Label htmlFor="crud-sku" className="text-xs">SKU</Label>
                    <Input id="crud-sku" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="UI-013" />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="crud-price" className="text-xs">Price</Label>
                    <Input id="crud-price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="crud-name" className="text-xs">Product name</Label>
                  <Input id="crud-name" value={item} onChange={(e) => setItem(e.target.value)} placeholder="Modular Mechanical Keyboard" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1">
                    <Label className="text-xs">Category</Label>
                    <Select value={category} onValueChange={(v) => v && setCategory(v as InventoryRecord["category"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Electronics", "Accessories", "Audio", "Apparel", "Footwear"].map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-1">
                    <Label className="text-xs">Status</Label>
                    <Select value={status} onValueChange={(v) => v && setStatus(v as InventoryRecord["status"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["In Stock", "Low Stock", "Backorder"].map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                <Button type="button" onClick={handleCreate}>Save record</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
    </div>
  )
}
