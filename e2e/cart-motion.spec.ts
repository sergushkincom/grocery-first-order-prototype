import { expect, test, type Page } from "@playwright/test"

async function startShopping(page: Page) {
  await page.goto("/")
  await page.getByRole("button", { name: "Guthaben sichern & Lieferung prüfen" }).click()
  await page.getByRole("button", { name: "80331 eintragen und prüfen (Liefergebiet)" }).click()
  await page.getByRole("button", { name: "Jetzt einkaufen" }).click()
}

async function addProduct(page: Page, name: string) {
  await page.getByRole("button", { name: `${name} in den Warenkorb legen` }).click()
}

async function openCart(page: Page) {
  await page.getByRole("button", { name: /Warenkorb öffnen/ }).click()
  await page.getByRole("link", { name: /Weiter zum Warenkorb/ }).click()
  await expect(page).toHaveURL(/\/warenkorb$/)
  await expect(page.getByRole("heading", { level: 1, name: "Warenkorb" })).toBeVisible()
}

test("a removed cart row collapses and Rückgängig puts it back", async ({ page }) => {
  test.setTimeout(60_000)
  await startShopping(page)
  await addProduct(page, "Salatgurke")
  await addProduct(page, "Avocado Hass")
  await openCart(page)

  const cart = page.getByRole("region", { name: "Artikel nach Kategorie" })
  await cart.getByRole("button", { name: "Salatgurke: eins mehr" }).click()
  await expect(cart.getByRole("group", { name: "Menge Salatgurke" })).toContainText("2")

  const avocado = cart.locator("[data-product='avocado']")
  await expect(avocado).toBeVisible()
  await cart.getByRole("button", { name: "Avocado Hass entfernen" }).focus()
  await page.keyboard.press("Enter")

  const undo = page.getByRole("button", { name: "Rückgängig" })
  await expect(undo).toBeVisible()
  await expect(undo).toBeFocused()
  await expect(avocado).toBeHidden()
  await expect(page.getByText("Avocado Hass entfernt")).toBeVisible()

  await page.keyboard.press("Enter")
  await expect(avocado).toBeVisible()
  await expect(cart.getByRole("group", { name: "Menge Avocado Hass" })).toContainText("1")
})

test("reduced motion still removes and restores a cart row", async ({ page }) => {
  test.setTimeout(60_000)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await startShopping(page)
  await addProduct(page, "Salatgurke")
  await openCart(page)

  const cart = page.getByRole("region", { name: "Artikel nach Kategorie" })
  const row = cart.locator("[data-product='gurke']")
  await cart.getByRole("button", { name: "Salatgurke entfernen" }).click()
  await expect(row).toBeHidden()
  await page.getByRole("button", { name: "Rückgängig" }).click()
  await expect(row).toBeVisible()
  await expect(cart.getByRole("group", { name: "Menge Salatgurke" })).toContainText("1")
})
