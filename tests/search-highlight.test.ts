import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { splitHighlight } from "@/lib/search-highlight"

describe("splitHighlight", () => {
  it("marks the matching part of a product name", () => {
    assert.deepEqual(splitHighlight("Bananen", "banan"), [
      { text: "Banan", match: true },
      { text: "en", match: false },
    ])
  })

  it("keeps the original casing of the name", () => {
    assert.deepEqual(splitHighlight("Bio Vollmilch 3,8 %", "MILCH"), [
      { text: "Bio Voll", match: false },
      { text: "milch", match: true },
      { text: " 3,8 %", match: false },
    ])
  })

  it("marks every occurrence", () => {
    assert.deepEqual(splitHighlight("Käsetheke", "e"), [
      { text: "Käs", match: false },
      { text: "e", match: true },
      { text: "th", match: false },
      { text: "e", match: true },
      { text: "k", match: false },
      { text: "e", match: true },
    ])
  })

  it("returns the plain name when the query is empty", () => {
    assert.deepEqual(splitHighlight("Bananen", "  "), [{ text: "Bananen", match: false }])
  })
})
