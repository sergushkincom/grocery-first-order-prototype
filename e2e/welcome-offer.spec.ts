import { expect, test, type Page } from "@playwright/test"

const offer = (page: Page) => page.getByRole("region", { name: "10 € Startguthaben" })
const postcodeWindow = (page: Page) => page.getByRole("dialog", { name: "10 € Startguthaben" })
const add = (page: Page, name: string) => page.getByRole("button", { name: `${name} in den Warenkorb legen` })
const quantity = (page: Page, name: string) => page.getByRole("group", { name: `Menge ${name}` })

test("the offer is in the page and the shop is usable straight away", async ({ page }) => {
  await page.goto("/")
  await expect(offer(page)).toBeVisible()
  await expect(postcodeWindow(page)).toHaveCount(0)

  await offer(page).getByRole("button").click()
  await expect(postcodeWindow(page)).toBeVisible()
  await page.getByRole("button", { name: "80331 eintragen und prüfen (Liefergebiet)" }).click()
  await page.getByRole("button", { name: "Jetzt einkaufen" }).click()
  await expect(offer(page)).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Postleitzahl 80331 ändern" })).toBeFocused()

  await add(page, "Bananen").click()
  await expect(quantity(page, "Bananen")).toContainText("1")
  await expect(postcodeWindow(page)).toHaveCount(0)
})

test("the first add asks for the postcode and the item lands in the cart", async ({ page }) => {
  await page.goto("/")
  await add(page, "Bananen").focus()
  await page.keyboard.press("Enter")
  await expect(postcodeWindow(page)).toBeVisible()

  await page.getByLabel("Deine Postleitzahl").fill("80331")
  await page.keyboard.press("Enter")
  await expect(page.getByText("Super, wir liefern nach 80331 München!")).toBeVisible()
  await page.getByRole("button", { name: "Jetzt einkaufen" }).click()

  await expect(quantity(page, "Bananen")).toContainText("1")
  await expect(page.getByRole("button", { name: /Warenkorb öffnen, 1 Artikel/ })).toBeVisible()
  await expect(page.getByRole("button", { name: "Bananen: eins mehr" })).toBeFocused()
})

test("Später keeps the item and does not ask again", async ({ page }) => {
  await page.goto("/")
  await add(page, "Bananen").click()
  await page.getByRole("button", { name: "Später" }).click()
  await expect(quantity(page, "Bananen")).toContainText("1")

  await add(page, "Salatgurke").click()
  await page.getByRole("button", { name: "Salatgurke: eins mehr" }).click()
  await expect(quantity(page, "Salatgurke")).toContainText("2")
  await expect(postcodeWindow(page)).toHaveCount(0)
  await expect(offer(page)).toBeVisible()
})

test("a postcode outside the delivery area keeps the item and says so", async ({ page }) => {
  await page.goto("/")
  await add(page, "Bananen").click()
  await page.getByRole("button", { name: "10115 eintragen und prüfen (kein Liefergebiet)" }).click()
  await expect(page.getByText("Schade – nach 10115 liefern wir noch nicht.")).toBeVisible()
  await page.getByRole("button", { name: "Trotzdem umsehen" }).click()

  await expect(page.getByText("Noch nicht im Liefergebiet")).toBeVisible()
  await expect(quantity(page, "Bananen")).toContainText("1")
  await add(page, "Salatgurke").click()
  await expect(postcodeWindow(page)).toHaveCount(0)
})
