import type { Good } from "./types"

/** Цена строки заказа по умолчанию при выборе товара (округление до целого ₸). */
export function defaultSalePriceFromGood(good: Good): string {
  const rec = good.recommended_price
  if (rec != null && !Number.isNaN(rec)) {
    return String(Math.round(rec))
  }
  const pur = good.purchase_price
  if (pur != null && !Number.isNaN(pur)) {
    return String(Math.round(pur * 1.2))
  }
  return ""
}

/** Подсказка +20% от закупки для формы товара (2 знака). */
export function suggestedRecommendedFromPurchase(purchaseStr: string): string {
  const p = Number.parseFloat(purchaseStr.replace(",", "."))
  if (Number.isNaN(p) || p < 0) return ""
  return (Math.round(p * 1.2 * 100) / 100).toFixed(2)
}
