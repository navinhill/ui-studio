import type {
  BentoGridNode,
  BentoTileNode,
  Breakpoint,
  NodeId,
  StudioDocument,
} from "@navin_hill/ui-studio-builder"

export interface GridRect {
  tileId: NodeId
  colStart: number
  colEnd: number // exclusive
  rowStart: number
  rowEnd: number // exclusive
}

export interface GridCellProjection {
  gridId: NodeId
  colStart: number
  rowStart: number
  colSpan: number
  rowSpan: number
  /** Existing tile directly beneath the projected cell, if any. */
  overlappingTileId: NodeId | null
  /** Whether the pointer sits in the second half (right/bottom) of the overlapping tile. */
  insertAfter: boolean
}

function rectsOverlap(
  c1: number,
  c2: number,
  r1: number,
  r2: number,
  other: GridRect,
): boolean {
  return c1 < other.colEnd && c2 > other.colStart && r1 < other.rowEnd && r2 > other.rowStart
}

/**
 * Simulates CSS Grid placement (explicit + auto-flow) for a BentoGrid at `breakpoint`
 * so we know the exact 1-based `(colStart, rowStart, colEnd, rowEnd)` of every sibling tile.
 */
export function computeGridOccupancy(
  grid: BentoGridNode,
  doc: StudioDocument,
  breakpoint: Breakpoint,
  excludeTileId?: NodeId,
): GridRect[] {
  const maxCols = Math.max(1, grid.cols[breakpoint])
  const placed: GridRect[] = []

  const tiles: BentoTileNode[] = []
  for (const childId of grid.children) {
    if (childId === excludeTileId) continue
    const node = doc.nodes[childId]
    if (node?.kind === "bento-tile") tiles.push(node)
  }

  // Pass 1: explicitly positioned tiles (colStart & rowStart)
  const autoTiles: BentoTileNode[] = []
  for (const tile of tiles) {
    const sp = tile.span[breakpoint]
    const colSpan = Math.max(1, Math.min(maxCols, sp.colSpan))
    const rowSpan = Math.max(1, sp.rowSpan)
    if (sp.colStart != null && sp.rowStart != null) {
      const colStart = Math.max(1, Math.min(maxCols - colSpan + 1, sp.colStart))
      const rowStart = Math.max(1, sp.rowStart)
      placed.push({
        tileId: tile.id,
        colStart,
        colEnd: colStart + colSpan,
        rowStart,
        rowEnd: rowStart + rowSpan,
      })
    } else {
      autoTiles.push(tile)
    }
  }

  // Pass 2: auto-placed tiles following CSS Grid row / dense packing
  let cursorRow = 1
  let cursorCol = 1
  for (const tile of autoTiles) {
    const sp = tile.span[breakpoint]
    const colSpan = Math.max(1, Math.min(maxCols, sp.colSpan))
    const rowSpan = Math.max(1, sp.rowSpan)
    const fixedCol = sp.colStart != null ? Math.max(1, Math.min(maxCols - colSpan + 1, sp.colStart)) : null

    let r = grid.dense ? 1 : cursorRow
    let found = false
    while (!found && r <= 200) {
      const startC = fixedCol ?? (grid.dense ? 1 : r === cursorRow ? cursorCol : 1)
      const endC = fixedCol ?? maxCols - colSpan + 1
      for (let c = startC; c <= endC; c++) {
        const collides = placed.some((p) => rectsOverlap(c, c + colSpan, r, r + rowSpan, p))
        if (!collides) {
          placed.push({
            tileId: tile.id,
            colStart: c,
            colEnd: c + colSpan,
            rowStart: r,
            rowEnd: r + rowSpan,
          })
          if (!grid.dense) {
            cursorRow = r
            cursorCol = c + colSpan
            if (cursorCol > maxCols) {
              cursorRow += 1
              cursorCol = 1
            }
          }
          found = true
          break
        }
      }
      if (!found) r += 1
    }
  }

  return placed
}

/**
 * Projects live pointer coordinates `(clientX, clientY)` onto a rendered BentoGrid element,
 * returning the exact 1-based `(colStart, rowStart)` target cell and whether any existing
 * sibling tile occupies that rectangle.
 */
export function projectPointerToGridCell(opts: {
  grid: BentoGridNode
  gridEl: HTMLElement
  doc: StudioDocument
  breakpoint: Breakpoint
  clientX: number
  clientY: number
  colSpan: number
  rowSpan: number
  excludeTileId?: NodeId
}): GridCellProjection {
  const { grid, gridEl, doc, breakpoint, clientX, clientY, excludeTileId } = opts
  const maxCols = Math.max(1, grid.cols[breakpoint])
  const colSpan = Math.max(1, Math.min(maxCols, opts.colSpan))
  const rowSpan = Math.max(1, Math.min(12, opts.rowSpan))
  const gap = Math.max(0, grid.gap)
  const rect = gridEl.getBoundingClientRect()
  const colStep = (rect.width + gap) / maxCols
  const rowStep = Math.max(48, grid.rowHeight + gap)

  const relX = Math.max(0, clientX - rect.left)
  const relY = Math.max(0, clientY - rect.top)

  const rawCol = Math.floor(relX / Math.max(1, colStep)) + 1
  const rawRow = Math.floor(relY / Math.max(1, rowStep)) + 1

  const colStart = Math.max(1, Math.min(maxCols - colSpan + 1, rawCol))
  const rowStart = Math.max(1, Math.min(48, rawRow))

  const occupied = computeGridOccupancy(grid, doc, breakpoint, excludeTileId)
  const hit = occupied.find((o) => rectsOverlap(colStart, colStart + colSpan, rowStart, rowStart + rowSpan, o)) ?? null

  let insertAfter = false
  if (hit) {
    const hitLeft = rect.left + (hit.colStart - 1) * colStep
    const hitWidth = (hit.colEnd - hit.colStart) * colStep - gap
    const hitMidX = hitLeft + hitWidth / 2
    insertAfter = clientX >= hitMidX
  }

  return {
    gridId: grid.id,
    colStart,
    rowStart,
    colSpan,
    rowSpan,
    overlappingTileId: hit?.tileId ?? null,
    insertAfter,
  }
}
