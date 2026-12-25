# Visual Builder Drag-and-Drop, Grid & Layout Architecture

> **Root-Cause Audit & End-to-End Implementation Blueprint** for the Visual Builder (`packages/builder` + `apps/studio/src/builder`).

## 1. Root-Cause Audit (Why the Previous Builder Felt Broken)

Tracing every reported defect upstream revealed **six structural root causes**:

### Root Cause 1 — Broken Raw HTML5 Drag-and-Drop (Child-Flicker & Drop Rejections)
- `BuilderWorkspace.tsx` and `ScreenRenderer.tsx` hand-rolled raw HTML5 `draggable` / `onDragOver` / `onDragLeave` handlers even though `@dnd-kit/core` was already installed in `apps/studio`.
- `InteractiveBentoTile`, `DroppableNextGhost`, and `DroppableBlueprintSlot` called `onDragLeave={() => setIsOver(false)}` **without** checking `e.currentTarget.contains(e.relatedTarget)`. Crossing any child element inside a drop target fired `dragleave`, causing violent target flicker and missed drops.
- `section[data-builder-canvas]` only called `e.preventDefault()` for `background | overlay | chrome` roles — dragging a `block`, `element`, or `container` over open canvas space showed the browser's forbidden (`no-drop`) cursor and silently rejected the drop.

### Root Cause 2 — Wrong Section Targeting on Click-to-Add
- `handleAddEntry` fell through to `primaryBentoGrid` (always the *first* bento grid on the screen) whenever the user had another `bento-grid`, a `container` section's child, or a non-primary section highlighted.
- Conversely, selecting a single-widget `bento-tile` caused clicking *another* block in the sidebar to nest it *inside* that tile instead of placing it as a sibling tile in the active grid unless the user explicitly dragged an element inside.

### Root Cause 3 — Flat 1D Array-Only Grid Placement (Ignored `colStart` / `rowStart`)
- `BentoTilePlacement` in `packages/builder/src/schema.ts` already defines `colStart?: number` and `rowStart?: number`, yet `InteractiveBentoTile` and `NodeView` ignored them completely and only emitted `gridColumn: span N` / `gridRow: span M`.
- Users could not place or move a tile into open grid space (for example, columns 7–12 of row 1 beside an existing tile) — drops only appended to the end or swapped index positions in a flat 1D array.
- Cross-grid / cross-section moves in `onDropOnTile` checked `grid.children.indexOf(payload.nodeId)`; when `fromIdx === -1`, the drop was a silent no-op.

### Root Cause 4 — Self-Imposed `4 / 6 / 8` Column Constraint
- `BENTO_COLUMN_PRESETS` forced `4`, `6`, and `8` columns in the Builder header toolbar, while presets and `catalog-parts.ts` were authored for **12 columns** (`span(12, 3, 6)`, `span(6, 2, 6)`, `span(4, 1, 3)`).
- `8` is not divisible by `3` (leaving dead 2-column gaps when placing 3 cards side-by-side). Switching between `4 / 6 / 8` destructively rounded and distorted tile spans.
- **Untard verdict:** Remove the `4 / 6 / 8` toolbar constraint. Default every grid to the industry-standard **12-column responsive grid** (`sm: 1, md: 6, lg: 12` — cleanly divisible by 1, 2, 3, 4, 6, and 12), and expose an unconstrained custom column count input (`1–24`) in the Grid Inspector for power users.

### Root Cause 5 — Tiles & Children Not Filling Their Container Space
- `CatalogPartRenderer` applied `[&>*]:w-full` on charts without height stretch (`[&>*]:h-full`), and inner shadcn `[data-slot="card"]` elements kept their intrinsic content height instead of stretching to the full tile height — leaving empty dead space at the bottom of tiles when neighbors were taller or after resizing `rowSpan`.
- `gridAutoRows: minmax(148px, auto)` allowed a single tall widget to blow out row 1 to 380px while `startCornerResize` still calculated `rowSpan` steps against `148px` AND artificially capped `rowSpan` at `4` (even though `operations.ts` allowed `8`).

### Root Cause 6 — Missing Direct Multi-Edge Resize & Clear Visual Cell Grid
- Tiles only offered a tiny bottom-right corner handle (no dedicated right-edge width handle or bottom-edge height handle), and no subtle cell-grid guide appeared during drag/resize to show exact snap coordinates.

---

## 2. Target Architecture (Durable, Unconstrained, Industry-Standard)

### A. Interaction Engine: Pointer-Based `@dnd-kit/core` + Live Geometry Projection
1. Wrap `BuilderWorkspace` in a single `@dnd-kit/core` `<DndContext>` with `PointerSensor` (activation distance `5px`, so clicks select cleanly without accidentally starting a drag) + `KeyboardSensor`, custom `pointerWithin` → `rectIntersection` → `closestCenter` collision detection, and a clean `<DragOverlay>` preview pill/card.
2. **Every palette entry** is a `useDraggable` item (`data: { source: "palette", entry, role }`).
3. **Every canvas node, container, bento-grid, bento-tile, screen, and overlay** uses `useDraggable` / `useDroppable` with zero HTML5 `dragleave` flicker.
4. **Live 2D Cell Projection on Bento Grids:**
   - Each `BentoGrid` acts as a `useDroppable` surface backed by a live DOM `RefObject<HTMLDivElement>`.
   - During drag-over on a `BentoGrid`, pointer coordinates `(clientX, clientY)` are projected directly onto the grid's actual rendered column tracks and row height (`col = 1..cols`, `row = 1..N`), clamping `colStart` so the dragged tile's `colSpan` fits smoothly inside `1..cols`.
   - A crisp **live placement ghost** renders at the exact target `(colStart, rowStart, colSpan, rowSpan)` inside the CSS Grid while dragging, alongside faint track guides so you see *exactly* where the item lands before releasing!
   - When **Auto-Pack (Dense)** is enabled, dropping onto another tile smoothly reorders or inserts before/after based on pointer position while auto-packing; when placing in an open cell (or with free placement), `colStart` and `rowStart` are written cleanly to `tile.span[breakpoint]` (or cleared when user clicks Tidy / Auto-Pack).
5. **Exact Section / Container Targeting on Click-to-Add:**
   - Resolve the target container strictly from the user's current `selection` first:
     1. Selected `overlay` → add to that overlay.
     2. Selected `bento-grid` → add directly to *that* bento grid.
     3. Selected `container` → add directly inside *that* container.
     4. Selected `bento-tile`:
        - If adding an atomic `element` (button, input, badge, text, etc.) → compose inside that tile (or if user holds Shift / selects the grid, adds a new tile).
        - If adding a `block` / chart / card / container → add as a **new sibling tile in that tile's owning `bento-grid` right after the selected tile** (never mangling an existing chart tile!).
     5. Selected child widget/marketing inside a container or tile → walk up to its nearest owning `container` / `bento-grid` (NOT blindly `primaryBentoGrid`!) and insert right after the selected item!
     6. Nothing selected (or screen selected) → if screen has a `bento-grid` and adding a block/element, add to that grid; otherwise append to the active screen.

### B. Container Fill & Row Respect
1. Every `BentoTile` inner wrapper enforces full width & height fill (`flex h-full w-full flex-col`) and a scoped CSS rule `[data-builder-tile] [data-slot="card"]` ensures every embedded card/chart stretches `height: 100%; display: flex; flex-direction: column;` with `[data-slot="card-content"] { flex: 1 1 auto; min-height: 0; }` so charts, KPI cards, tables, and catalog demos naturally fill 100% of their allocated tile area with zero dead space!
2. `BentoGrid` uses clean responsive `grid-template-columns: repeat(cols, minmax(0, 1fr))` and `grid-auto-rows: minmax(var(--row-h), auto)` while measuring the tile's actual rendered height during resize so dragging the bottom edge or corner snaps intuitively and supports `colSpan: 1..cols` and `rowSpan: 1..12` with **Right Edge (width)**, **Bottom Edge (height)**, and **Bottom-Right Corner (both)** resize handles!
3. Removing `4 / 6 / 8` from the Builder header declutters the toolbar and eliminates accidental layout distortion. Every newly created grid defaults to **12 columns** (`{ sm: 1, md: 6, lg: 12 }`), and the Grid Inspector provides a clean free-range `Columns` numeric control (`1–24`) plus `Gap px`, `Row height px`, and `Auto-pack` toggle.

### C. Implications Across Packages & Consumers
| Package / File | Required Changes |
| --- | --- |
| `packages/builder/src/schema.ts` | Keep `BentoTilePlacement.colStart` / `rowStart`; keep `BENTO_COLUMN_PRESETS` exported for backwards compatibility (with 12-col included) so no downstream import breaks, while defaulting new grids to 12 cols. |
| `packages/builder/src/operations.ts` | Raise `rowSpan` upper bound to `12`; support `placeBentoTile` / `moveNode` across different grids/containers; preserve/update `colStart` & `rowStart` cleanly; clear explicit coordinates when `tidyScreen` runs so Tidy resets to balanced flow. |
| `packages/builder/src/presets.ts` | Default Blank Page & new grids to 12 columns (`{ sm: 1, md: 6, lg: 12 }`). |
| `packages/builder/src/export.ts` | Emit `col-start-*` / `row-start-*` (or inline grid placement) whenever explicit `colStart` / `rowStart` are present on a tile so exported code matches the visual canvas 1:1. |
| `apps/studio/src/builder/BuilderWorkspace.tsx` | Replace raw HTML5 drag handlers with `@dnd-kit/core` (`DndContext`, `DragOverlay`, `useDraggable`, `useDroppable`), live 2D cell projection ghost, cross-section move support, accurate selection-aware `handleAddEntry`, 3-edge tile resize handles (right, bottom, corner), and remove `4 / 6 / 8` toolbar buttons. |
| `apps/studio/src/builder/ScreenRenderer.tsx` | Wire `NodeView`, `ScreenSurface`, `OverlaySurface` into `@dnd-kit/core` droppables/draggables and honor `colStart`/`rowStart` + full-height tile stretching. |
| `apps/studio/src/builder/BlockRenderer.tsx` & `studio.css` | Enforce natural 100% container fill on charts, cards, and catalog parts inside builder tiles. |
| `apps/studio/src/builder/NodeInspector.tsx` | Replace forced `4 / 6 / 8` buttons with free numeric `Columns (1–24)` control + explicit `Column Start` / `Row Start` (auto or pinned) controls when inspecting a tile. |
