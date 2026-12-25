import { expect, test, type Page } from "@playwright/test"

async function searchFor(page: Page, query: string) {
  await page.goto("/")
  await page.locator('input[type="search"]:visible').fill(query)
}

test("search highlights the matching part of the product name", async ({ page }) => {
  await searchFor(page, "banan")
  await expect(page.getByRole("heading", { name: "Ergebnisse für „banan“" })).toBeVisible()
  const title = page.getByRole("heading", { level: 3, name: "Bananen, ca. 1 kg" })
  await expect(title).toBeVisible()
  await expect(title.locator("mark")).toHaveText("Banan")
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(1)
})

test("an empty search shows the query, a reset, and four popular products", async ({ page }) => {
  await searchFor(page, "xyzxyz")
  await expect(page.getByText("Keine Produkte gefunden für „xyzxyz“")).toBeVisible()
  await expect(page.getByRole("button", { name: "Suche zurücksetzen" })).toBeVisible()

  const popular = page.getByRole("heading", { name: "Beliebt bei Erstbestellern" }).locator("xpath=following-sibling::ul")
  await expect(popular.getByRole("article")).toHaveCount(4)
  await expect(page.getByRole("button", { name: "Bananen in den Warenkorb legen" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Bio Vollmilch 3,8 % in den Warenkorb legen" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Freilandeier Größe M in den Warenkorb legen" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Bauernbrot in den Warenkorb legen" })).toBeVisible()
})

test("a popular product from the empty state can be added in one click", async ({ page }) => {
  await searchFor(page, "xyzxyz")
  await page.getByRole("button", { name: "Bananen in den Warenkorb legen" }).click()
  await expect(page.getByRole("dialog", { name: "10 € Startguthaben" })).toBeVisible()
  await page.getByRole("button", { name: "Später" }).click()
  await expect(page.getByRole("group", { name: "Menge Bananen" })).toContainText("1")
  await expect(page.getByRole("button", { name: /Warenkorb öffnen, 1 Artikel/ })).toBeVisible()
})

test("resetting search restores the full catalog", async ({ page }) => {
  await searchFor(page, "xyzxyz")
  await page.getByRole("button", { name: "Suche zurücksetzen" }).click()
  await expect(page.locator('input[type="search"]:visible')).toHaveValue("")
  await expect(page.getByRole("heading", { name: "Beliebt bei Erstbestellern" })).toBeVisible()
  await expect(page.getByText("16 Produkte")).toBeVisible()
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(16)
})
