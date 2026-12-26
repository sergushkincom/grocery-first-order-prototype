import { expect, test, type Page } from "@playwright/test"

const KEY = "grocery-first-order"
const saved = (page: Page) => page.evaluate((key) => window.localStorage.getItem(key), KEY)

/** Saves a cart the way an earlier visit would have. */
async function returnWith(page: Page, shop: { cart: Record<string, number>; postcode: string | null }) {
  await page.goto("/")
  await page.evaluate(([key, value]) => window.localStorage.setItem(key, value), [KEY, JSON.stringify(shop)] as const)
}

test("the cart and the postcode are still there after a reload", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Bananen in den Warenkorb legen" }).click()
  await page.getByRole("button", { name: "80331 eintragen und prüfen (Liefergebiet)" }).click()
  await page.getByRole("button", { name: "Jetzt einkaufen" }).click()

  await page.reload()
  await expect(page.getByRole("group", { name: "Menge Bananen" })).toContainText("1")
  await expect(page.getByRole("button", { name: "Postleitzahl 80331 ändern" })).toBeVisible()
  await expect(page.locator(".threshold-bar-glow")).toHaveCount(0)

  // The postcode is known, so the next product does not ask again.
  await page.getByRole("button", { name: /in den Warenkorb legen/ }).first().click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("the checkout opens directly with a saved cart and its postcode", async ({ page }) => {
  await returnWith(page, { cart: { haehnchen: 3, orangensaft: 4, spaghetti: 7 }, postcode: "80331" })
  await page.goto("/kasse")
  await expect(page.getByLabel("PLZ")).toHaveValue("80331")
  await expect(page.getByText("Noch nicht bereit für die Kasse")).toHaveCount(0)
})

test("restarting the demo clears the page and the browser", async ({ page }) => {
  await returnWith(page, { cart: { spaghetti: 2 }, postcode: "80331" })
  await page.goto("/warenkorb")
  await expect(page.getByRole("group", { name: /Menge Spaghetti/ }).first()).toBeVisible()

  await page.getByRole("button", { name: "Restart demo" }).click()
  await expect(page).toHaveURL("/")
  await expect(page.getByRole("region", { name: "10 € Startguthaben" })).toBeVisible()
  expect(await saved(page)).toBeNull()

  await page.reload()
  await expect(page.getByRole("region", { name: "10 € Startguthaben" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Lieferadresse prüfen" })).toBeVisible()
})
