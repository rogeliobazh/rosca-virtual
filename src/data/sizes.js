// Board layouts. Each board is a ring of `pieces` slices laid on a cols x rows
// grid: the top row left to right, the right column downwards, the bottom row
// right to left and the left column upwards. `images` is the slice artwork in
// that same order (c = corner, h = horizontal, v = vertical).
const c = (n) => `corner_00${n}`
const h = (n) => `horizontal_00${n}`
const v = (n) => `vertical_00${n}`
const repeat = (pattern, count) => Array.from({ length: count }, (_, i) => pattern[i % pattern.length])

export const MAX_BABIES = 35

export const SIZES = {
  10: {
    key: 'chica',
    label: 'Chica',
    thumb: 'Chica.png',
    folder: 'small',
    cols: 4,
    rows: 3,
    images: [c(1), h(1), h(2), c(2), v(1), c(4), h(1), h(3), c(3), v(2)],
  },
  20: {
    key: 'mediana',
    label: 'Mediana',
    thumb: 'Mediana.png',
    folder: 'medium',
    cols: 8,
    rows: 4,
    images: [
      c(1), h(1), h(2), h(1), h(3), h(1), h(2), c(2),
      v(1), v(2),
      c(3), h(1), h(2), h(1), h(3), h(1), h(2), c(4),
      v(2), v(3),
    ],
  },
  30: {
    key: 'grande',
    label: 'Grande',
    thumb: 'Grande.png',
    folder: 'large',
    cols: 11,
    rows: 6,
    images: [
      c(1), h(1), h(2), h(1), h(3), h(1), h(2), h(1), h(3), h(1), c(2),
      v(1), v(3), v(1), v(2),
      c(3), h(3), h(1), h(2), h(1), h(3), h(1), h(2), h(1), h(3), c(4),
      v(3), v(1), v(2), v(1),
    ],
  },
  50: {
    key: 'extra',
    label: 'Extra Grande',
    thumb: 'Extragrande.png',
    folder: 'extra',
    cols: 20,
    rows: 7,
    images: [
      c(1), ...repeat([h(1), h(2), h(3), h(4), h(5)], 18), c(2),
      v(1), v(2), v(3), v(4), v(5),
      c(3), ...repeat([h(1), h(2), h(3), h(4), h(5)], 18), c(4),
      v(1), v(2), v(3), v(4), v(5),
    ],
  },
}

export const SIZE_OPTIONS = Object.entries(SIZES).map(([pieces, size]) => ({ pieces: Number(pieces), ...size }))

// Grid placement for slice `index` of a `cols` x `rows` ring.
export function ringPosition(index, cols, rows) {
  const innerRows = rows - 2
  if (index < cols) return { row: 1, col: index + 1, side: 'top' }
  index -= cols
  if (index < innerRows) return { row: index + 2, col: cols, side: 'right' }
  index -= innerRows
  if (index < cols) return { row: rows, col: cols - index, side: 'bottom' }
  index -= cols
  return { row: rows - 1 - index, col: 1, side: 'left' }
}

export function maxBabies(pieces) {
  return Math.min(pieces, MAX_BABIES)
}
