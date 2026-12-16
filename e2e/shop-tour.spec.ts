import { expect, test, type Locator, type Page } from "@playwright/test"

function covers(spot: { x: number; y: number; width: number; height: number }, target: { x: number; y: number; width: number; height: number }) {
  const cx = target.x + target.width / 2
  const cy = target.y + target.height / 2
  return cx >= spot.x && cx <= spot.x + spot.width && cy >= spot.y && cy <= spot.y + spot.height
}

async function box(locator: Locator) {
  const value = await locator.boundingBox()
  if (!value) throw new Error("missing box")
  return value
}

async function dismissWelcome(page: Page) {
  await page.goto("/")
  await page.getByRole("button", { name: "Später" }).click()
  await expect(page.getByRole("button", { name: "Zeig mir den Shop" })).toBeVisible()
}

test("guided tour spotlights the deal, the meter and the AI fill panel", async ({ page }) => {
  test.setTimeout(60_000)
  await page.goto("/")
  await expect(page.getByRole("button", { name: "Zeig mir den Shop" })).toHaveCount(0)

  await dismissWelcome(page)
  await page.getByRole("button", { name: "Zeig mir den Shop" }).click()

  const tour = page.locator("[data-step]")
  const spot = page.locator("[data-tour-spotlight]")
  await expect(tour).toBeFocused()
  await expect(tour).toContainText("1 von 3")
  await expect(tour).toContainText("Immer im Blick")

  await expect.poll(async () => covers(await box(spot), await box(page.locator("[data-tour='deals']")))).toBe(true)
  const dealsHeight = (await box(spot)).height
  await expect.poll(async () => spot.evaluate((el) => getComputedStyle(el).transitionDuration)).not.toBe("0s")

  await page.keyboard.press("ArrowRight")
  await expect(tour).toContainText("2 von 3")
  await expect(tour).toContainText("Mindestbestellwert")
  const meter = page.locator("[data-tour='meter']")
  await expect.poll(async () => {
    const spotBox = await box(spot)
    const meterBox = await box(meter)
    return Math.abs(spotBox.y + 11 - meterBox.y) < 3 && spotBox.height < dealsHeight - 10
  }).toBe(true)

  await page.getByRole("button", { name: "Weiter", exact: true }).click()
  await expect(tour).toContainText("3 von 3")
  await expect(page.locator("[data-tour='ai-fill']")).toContainText("Vorschläge zum Auffüllen")
  await expect.poll(async () => covers(await box(spot), await box(page.locator("[data-tour='ai-fill']")))).toBe(true)

  await page.keyboard.press("ArrowLeft")
  await expect(tour).toContainText("2 von 3")
  await expect(page.locator("[data-tour='ai-fill']")).toHaveCount(0)

  await page.getByRole("button", { name: "Weiter", exact: true }).click()
  await expect(page.locator("[data-tour='ai-fill']")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.locator("[data-step]")).toHaveCount(0)
  await expect(page.locator("[data-tour='ai-fill']")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Zeig mir den Shop" })).toBeFocused()

  await page.getByRole("button", { name: "Zeig mir den Shop" }).click()
  await page.getByRole("button", { name: "Überspringen" }).click()
  await expect(page.locator("[data-step]")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Zeig mir den Shop" })).toBeFocused()
})

test("reduced motion jumps the spotlight instead of gliding", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await dismissWelcome(page)
  await page.getByRole("button", { name: "Zeig mir den Shop" }).click()

  const spot = page.locator("[data-tour-spotlight]")
  await expect(spot).toHaveAttribute("data-instant", "")
  await expect.poll(async () => spot.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s")

  await page.getByRole("button", { name: "Weiter", exact: true }).click()
  await expect(page.locator("[data-step]")).toContainText("2 von 3")
  await expect(spot).toHaveAttribute("data-instant", "")
  await expect.poll(async () => spot.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s")
})
