"use client"

import { useState } from "react"
import { CATEGORIES, PRODUCTS, type CategoryId } from "@/data/products"
import { useShop } from "@/lib/shop-store"
import { CategoryTiles } from "@/components/catalog/category-tiles"
import { ProductCard } from "@/components/catalog/product-card"
import { ShopTourButton } from "@/components/shop-tour"
import { WelcomeBanner } from "@/components/welcome-banner"

export function HomeCatalog() {
  const { search, setSearch } = useShop()
  const [category, setCategory] = useState<CategoryId | null>(null)

  const query = search.trim().toLowerCase()
  const products = PRODUCTS.filter(
    (p) => (category === null || p.category === category) && (query === "" || p.name.toLowerCase().includes(query)),
  )
  const heading = query
    ? `Ergebnisse für „${search.trim()}“`
    : (CATEGORIES.find((c) => c.id === category)?.label ?? "Beliebt bei Erstbestellern")

  return (
    <div className="flex flex-col gap-10">
      <h1 className="sr-only">Lebensmittel online bestellen</h1>
      <div className="flex flex-col gap-4">
        <WelcomeBanner />
        <ShopTourButton />
      </div>
      <section aria-labelledby="categories-title">
        <h2 id="categories-title" className="mb-5 text-2xl font-semibold tracking-tight">
          Kategorien
        </h2>
        <CategoryTiles active={category} onSelect={setCategory} />
      </section>

      <section aria-labelledby="products-title">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="products-title" className="text-2xl font-semibold tracking-tight">
            {heading}
          </h2>
          <span className="flex items-baseline gap-3 text-sm text-muted-foreground">
            {products.length} Produkte
            {category !== null && (
              <button
                type="button"
                onClick={() => setCategory(null)}
                className="font-semibold text-secondary-foreground underline underline-offset-4 hover:text-foreground"
              >
                Alle Produkte
              </button>
            )}
          </span>
        </div>
        {products.length > 0 ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product) => (
              <li key={product.id} className="flex">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-y border-border py-12 text-center">
            <p className="text-lg font-semibold">Keine Produkte gefunden.</p>
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setCategory(null)
              }}
              className="mt-2 text-sm font-semibold text-secondary-foreground underline underline-offset-4"
            >
              Alle Produkte anzeigen
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
