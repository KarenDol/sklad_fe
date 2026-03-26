import type { Good } from "./types"

/** Dropdown options for one line: hide goods already picked on other lines; always keep this line's current good. */
export function goodsAvailableForOrderLine<T extends { id: string; good_id: string }>(
  allGoods: Good[],
  items: T[],
  rowId: string
): Good[] {
  const currentGoodId = items.find((i) => i.id === rowId)?.good_id ?? ""
  const takenElsewhere = new Set(
    items
      .filter((i) => i.id !== rowId && i.good_id)
      .map((i) => i.good_id)
  )
  return allGoods.filter(
    (g) => g.id === currentGoodId || !takenElsewhere.has(g.id)
  )
}
