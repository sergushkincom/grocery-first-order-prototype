import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  COLLAPSE_MS,
  PRICE_TWEEN_MS,
  UNDO_MS,
  collapsePx,
  rollingCells,
  tweenCents,
} from "@/lib/cart-motion"

describe("rolling quantity digits", () => {
  it("rolls only the digit that changed, upward when the quantity grows", () => {
    const roll = rollingCells(12, 13)
    assert.equal(roll.direction, 1)
    assert.deepEqual(roll.cells, [
      { from: "1", to: "1", changed: false },
      { from: "2", to: "3", changed: true },
    ])
  })

  it("rolls downward and adds a column when 10 becomes 9", () => {
    const up = rollingCells(9, 10)
    assert.equal(up.direction, 1)
    assert.deepEqual(up.cells, [
      { from: null, to: "1", changed: true },
      { from: "9", to: "0", changed: true },
    ])

    const down = rollingCells(10, 9)
    assert.equal(down.direction, -1)
    assert.deepEqual(down.cells, [
      { from: "1", to: null, changed: true },
      { from: "0", to: "9", changed: true },
    ])
  })
})

describe("price tween", () => {
  it("lands on the exact cent and moves in one direction", () => {
    const cases: Array<[number, number]> = [
      [0, 1598],
      [1598, 0],
      [100, 100],
      [249, 498],
      [1999, 139],
    ]
    for (const [from, to] of cases) {
      assert.equal(tweenCents(from, to, 0), from)
      assert.equal(tweenCents(from, to, PRICE_TWEEN_MS), to)
      assert.equal(tweenCents(from, to, PRICE_TWEEN_MS + 80), to)
      assert.equal(tweenCents(from, to, 40, PRICE_TWEEN_MS, true), to)

      let prev = from
      for (let ms = 0; ms <= PRICE_TWEEN_MS; ms += 16) {
        const next = tweenCents(from, to, ms)
        if (to >= from) assert.ok(next >= prev && next <= to)
        else assert.ok(next <= prev && next >= to)
        prev = next
      }
    }
  })
})

describe("row collapse and undo", () => {
  it("shrinks to zero, and reduced motion is already shut", () => {
    assert.equal(collapsePx(80, 0), 80)
    assert.ok(collapsePx(80, COLLAPSE_MS / 2) < 80)
    assert.ok(collapsePx(80, COLLAPSE_MS / 2) > 0)
    assert.equal(collapsePx(80, COLLAPSE_MS), 0)
    assert.equal(collapsePx(80, 0, COLLAPSE_MS, true), 0)
  })

  it("keeps the undo toast up for about three seconds", () => {
    assert.equal(UNDO_MS, 3000)
  })
})
