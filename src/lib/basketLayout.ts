export type DishSlot = {
  left: number
  top: number
  size: number
}

export function dishSlots(count: number, large = false): DishSlot[] {
  if (count <= 0) return []
  const bump = large ? 0.6 : 0

  if (count === 1) return [{ left: 50, top: 39, size: 18 + bump }]
  if (count === 2) {
    return [
      { left: 41, top: 40, size: 16 + bump },
      { left: 59, top: 40, size: 16 + bump },
    ]
  }
  if (count === 3) {
    return [
      { left: 35, top: 41, size: 14.5 + bump },
      { left: 50, top: 38, size: 15.5 + bump },
      { left: 65, top: 41, size: 14.5 + bump },
    ]
  }

  const rows = rowCounts(count)
  const size = (count >= 7 ? 11.1 : 12.6) + bump
  const tops = rows.length === 3 ? [30.2, 37.4, 43.8] : [34.2, 42.4]
  const slots: DishSlot[] = []

  rows.forEach((rowCount, rowIndex) => {
    const inset = rowCount >= 4 ? 30 : rowCount === 3 ? 34 : 40
    for (let index = 0; index < rowCount; index += 1) {
      slots.push({
        left: spread(index, rowCount, inset, 100 - inset),
        top: tops[rowIndex],
        size,
      })
    }
  })

  return slots
}

function rowCounts(count: number): number[] {
  if (count === 4) return [2, 2]
  if (count === 5) return [3, 2]
  if (count === 6) return [3, 3]
  if (count === 7) return [4, 3]
  if (count === 8) return [4, 4]
  return [3, 3, 3]
}

function spread(index: number, count: number, start: number, end: number): number {
  if (count === 1) return 50
  return start + ((end - start) * index) / (count - 1)
}
