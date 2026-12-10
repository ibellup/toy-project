export type TreemapItem<T> = { value: number; data: T }
export type TreemapRect<T> = TreemapItem<T> & { x: number; y: number; w: number; h: number }
type Rect = { x: number; y: number; w: number; h: number }

function worst(row: number[], side: number) {
  const sum = row.reduce((a, b) => a + b, 0)
  const max = Math.max(...row)
  const min = Math.min(...row)
  return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min))
}

/** Squarified treemap: areas proportional to `value`, filling `rect`. Items keep their order. */
export function squarify<T>(items: TreemapItem<T>[], rect: Rect): TreemapRect<T>[] {
  const total = items.reduce((a, b) => a + b.value, 0)
  if (total <= 0) return []
  const scale = (rect.w * rect.h) / total
  const areas = items.map((it) => it.value * scale)
  const out: TreemapRect<T>[] = []
  let free = { ...rect }
  let i = 0

  while (i < items.length) {
    const side = Math.min(free.w, free.h)
    let row = [areas[i]]
    let j = i + 1
    while (j < items.length && worst([...row, areas[j]], side) <= worst(row, side)) {
      row = [...row, areas[j]]
      j++
    }
    const sum = row.reduce((a, b) => a + b, 0)
    const horizontal = free.w >= free.h // lay the row along the short (vertical) side
    const thick = sum / side
    let offset = 0
    row.forEach((area, k) => {
      const len = area / thick
      const item = items[i + k]
      out.push(
        horizontal
          ? { ...item, x: free.x, y: free.y + offset, w: thick, h: len }
          : { ...item, x: free.x + offset, y: free.y, w: len, h: thick }
      )
      offset += len
    })
    free = horizontal
      ? { x: free.x + thick, y: free.y, w: free.w - thick, h: free.h }
      : { x: free.x, y: free.y + thick, w: free.w, h: free.h - thick }
    i = j
  }
  return out
}
