import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  TOUR_STEPS,
  actionForKey,
  placeTip,
  progressText,
  spotlightRect,
  spotlightSnaps,
} from "@/lib/shop-tour"

describe("shop tour", () => {
  it("names three steps in order and counts them in German", () => {
    assert.deepEqual(
      TOUR_STEPS.map((step) => step.id),
      ["deals", "meter", "ai-fill"],
    )
    assert.equal(progressText(0, TOUR_STEPS.length), "1 von 3")
    assert.equal(progressText(1, TOUR_STEPS.length), "2 von 3")
    assert.equal(progressText(2, TOUR_STEPS.length), "3 von 3")
  })

  it("moves with the arrow keys and closes on Escape", () => {
    assert.equal(actionForKey("ArrowRight", 0, 3), "next")
    assert.equal(actionForKey("ArrowRight", 2, 3), "none")
    assert.equal(actionForKey("ArrowLeft", 0, 3), "none")
    assert.equal(actionForKey("ArrowLeft", 2, 3), "prev")
    assert.equal(actionForKey("Escape", 1, 3), "close")
    assert.equal(actionForKey("Enter", 0, 3), "none")
  })

  it("pads the spotlight and snaps when there is nothing to glide from", () => {
    assert.deepEqual(spotlightRect({ x: 10, y: 20, width: 100, height: 6 }, { x: 8, y: 12 }), {
      x: 2,
      y: 8,
      width: 116,
      height: 30,
    })
    assert.deepEqual(spotlightRect({ x: 0, y: 0, width: 10, height: 10 }, 4), {
      x: -4,
      y: -4,
      width: 18,
      height: 18,
    })
    assert.equal(spotlightSnaps(false, false), true)
    assert.equal(spotlightSnaps(true, true), true)
    assert.equal(spotlightSnaps(false, true), false)
  })

  it("places the tip below the spotlight, or above when the bottom is full", () => {
    const tip = { width: 320, height: 160 }
    const viewport = { width: 800, height: 700 }
    const below = placeTip({ x: 24, y: 80, width: 400, height: 48 }, tip, viewport)
    assert.equal(below.side, "bottom")
    assert.ok(below.y >= 80 + 48)
    assert.equal(below.x, 24)

    const above = placeTip({ x: 24, y: 560, width: 280, height: 40 }, tip, viewport)
    assert.equal(above.side, "top")
    assert.ok(above.y + tip.height <= 560)

    const clamped = placeTip({ x: 280, y: 40, width: 80, height: 32 }, tip, { width: 360, height: 640 })
    assert.ok(clamped.x >= 12)
    assert.ok(clamped.x + tip.width <= 360 - 12)
    assert.ok(clamped.arrow >= 18)
    assert.ok(clamped.arrow <= tip.width - 22)

    const beside = placeTip({ x: 480, y: 90, width: 440, height: 640 }, tip, { width: 1440, height: 900 })
    assert.equal(beside.side, "right")
    assert.ok(beside.x >= 480 + 440)
    assert.ok(beside.x + tip.width <= 1440 - 12)
  })
})
