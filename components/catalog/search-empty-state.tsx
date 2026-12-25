"use client"

import { SearchX } from "lucide-react"
import { getProduct } from "@/data/products"
import { ProductCard } from "@/components/catalog/product-card"

const POPULAR_IDS = ["bananen", "milch", "eier", "brot"] as const

const popularProducts = POPULAR_IDS.map((id) => getProduct(id)).filter(
  (product): product is NonNullable<typeof product> => product !== undefined,
)

type SearchEmptyStateProps = {
  query: string
  onReset: () => void
}

export function SearchEmptyState({ query, onReset }: SearchEmptyStateProps) {
  const label = query.trim()

  return (
    <div className="rounded-xl bg-card p-5 ring-1 ring-border sm:p-8">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
          <SearchX className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-lg font-bold text-pretty">
          {label ? `Keine Produkte gefunden für „${label}“` : "Keine Produkte gefunden"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground text-pretty">
          Prüf die Schreibweise oder setz die Suche zurück.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-4 h-11 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Suche zurücksetzen
        </button>
      </div>

      {popularProducts.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 text-base font-bold">Beliebt bei Erstbestellern</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {popularProducts.map((product) => (
              <li key={product.id} className="flex">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
