/** Number of horizontal grooves (rows). Multiple chips can share one row. */
export const ROW_COUNT = 6
/** @deprecated use ROW_COUNT — kept so older imports keep working */
export const SLOT_COUNT = ROW_COUNT

/**
 * Groove seats (y, z). X is chosen per chip so several can sit on one row.
 * Order: bottom partition → top (row 0 = lowest).
 */
const ROW_SEATS = [
  [0.08, 0.43], // 1 맨 아래
  [0.15, 0.32], // 2
  [0.265, 0.19], // 3
  [0.35, 0.08], // 4
  [0.43, -0.05], // 5
  [0.515, -0.12], // 6 맨 위 — 살짝 앞(+Z)
]

/** 1·3·5층만 미세하게 앞(+Z)으로. */
const ODD_ROW_FORWARD = 0.018

/** Board half-width usable for chip centers (tray ~±0.54). */
export const CHIP_X_RANGE = 0.36
/** Minimum center-to-center gap on the same row. */
export const CHIP_X_GAP = 0.2

export function rowSeat(index) {
  const i = Math.max(0, Math.min(ROW_COUNT - 1, index))
  const [y, z] = ROW_SEATS[i]
  // 1·3·5층 (0-based even indices from bottom)
  const forward = i % 2 === 0 ? ODD_ROW_FORWARD : 0
  return [y, z + forward]
}

/** Pick an X on `row` that stays clear of existing placements when possible. */
export function pickChipX(row, placements = []) {
  const taken = placements
    .filter((item) => item.slot === row)
    .map((item) => item.x ?? 0)

  for (let attempt = 0; attempt < 16; attempt += 1) {
    const x = (Math.random() * 2 - 1) * CHIP_X_RANGE
    if (taken.every((other) => Math.abs(other - x) >= CHIP_X_GAP)) return x
  }

  // Fallback: farthest gap from existing centers
  if (taken.length === 0) return (Math.random() * 2 - 1) * CHIP_X_RANGE
  const sorted = [...taken].sort((a, b) => a - b)
  let bestX = 0
  let bestSpan = -1
  const edges = [-CHIP_X_RANGE, ...sorted, CHIP_X_RANGE]
  for (let i = 0; i < edges.length - 1; i += 1) {
    const span = edges[i + 1] - edges[i]
    if (span > bestSpan) {
      bestSpan = span
      bestX = (edges[i] + edges[i + 1]) / 2
    }
  }
  return bestX
}
