import { MAX_QTY_PER_ITEM } from "@/config"
import { getProduct } from "@/data/products"
import type { Cart } from "@/lib/pricing"

export const SAVED_SHOP_KEY = "grocery-first-order"

export type SavedShop = { cart: Cart; postcode: string | null }

export const EMPTY_SHOP: SavedShop = { cart: {}, postcode: null }

/** Reads what an earlier visit saved. Unknown products, odd quantities and broken JSON are dropped. */
export function parseSavedShop(raw: string | null): SavedShop {
  if (!raw) return EMPTY_SHOP
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return EMPTY_SHOP
  }
  if (typeof data !== "object" || data === null) return EMPTY_SHOP
  const { cart: savedCart, postcode } = data as Record<string, unknown>
  const cart: Cart = {}
  if (typeof savedCart === "object" && savedCart !== null) {
    for (const [id, qty] of Object.entries(savedCart)) {
      if (!getProduct(id) || typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) continue
      cart[id] = Math.min(qty, MAX_QTY_PER_ITEM)
    }
  }
  return { cart, postcode: typeof postcode === "string" && /^\d{5}$/.test(postcode) ? postcode : null }
}

export function readSavedShop(): SavedShop {
  try {
    return parseSavedShop(window.localStorage.getItem(SAVED_SHOP_KEY))
  } catch {
    // Storage can be blocked. The shop then works as before, without a memory.
    return EMPTY_SHOP
  }
}

export function writeSavedShop(shop: SavedShop) {
  try {
    if (Object.keys(shop.cart).length === 0 && shop.postcode === null) window.localStorage.removeItem(SAVED_SHOP_KEY)
    else window.localStorage.setItem(SAVED_SHOP_KEY, JSON.stringify(shop))
  } catch {
    // See readSavedShop.
  }
}
