import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { MAX_QTY_PER_ITEM } from "@/config"
import { EMPTY_SHOP, parseSavedShop } from "@/lib/saved-shop"

const parse = (value: unknown) => parseSavedShop(JSON.stringify(value))

describe("saved shop", () => {
  it("reads back a cart and a postcode", () => {
    const shop = { cart: { brot: 1, spaghetti: 7 }, postcode: "80331" }
    assert.deepEqual(parse(shop), shop)
  })

  it("starts empty without a usable save", () => {
    for (const raw of [null, "", "{broken", "null", "[]", "3"]) assert.deepEqual(parseSavedShop(raw), EMPTY_SHOP)
  })

  it("drops products that left the catalog and odd quantities", () => {
    const cart = { brot: 2, "gibt-es-nicht": 1, spaghetti: 0, orangensaft: 1.5, haehnchen: "3" }
    assert.deepEqual(parse({ cart, postcode: null }).cart, { brot: 2 })
  })

  it("keeps the limit per item", () => {
    assert.deepEqual(parse({ cart: { brot: 999 } }).cart, { brot: MAX_QTY_PER_ITEM })
  })

  it("ignores a postcode that is not five digits", () => {
    for (const postcode of ["8033", "803310", "abcde", 80331, null]) assert.equal(parse({ cart: {}, postcode }).postcode, null)
  })
})
