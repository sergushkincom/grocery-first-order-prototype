"use client"

import { useRef } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { CATEGORIES, type CategoryId } from "@/data/products"
import { cn } from "@/lib/utils"

type CategoryTilesProps = {
  active: CategoryId | null
  onSelect: (id: CategoryId | null) => void
}

export function CategoryTiles({ active, onSelect }: CategoryTilesProps) {
  const rowRef = useRef<HTMLUListElement>(null)
  const scroll = (direction: 1 | -1) =>
    rowRef.current?.scrollBy({ left: direction * rowRef.current.clientWidth * 0.8, behavior: "smooth" })

  return (
    <div className="relative min-w-0 max-w-full">
      <ul
        ref={rowRef}
        className="-mx-4 flex max-w-[calc(100%+2rem)] snap-x gap-6 overflow-x-auto scroll-px-4 px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:px-0 md:px-12"
      >
        {CATEGORIES.map((category) => {
          const selected = active === category.id
          return (
            <li key={category.id} className="snap-start">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(selected ? null : category.id)}
                className={cn(
                  "category-tile flex w-24 flex-col items-center gap-2 border-b-2 pb-2 text-center text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground lg:w-28",
                  selected
                    ? "font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="category-photo relative aspect-square w-full">
                  <Image src={category.image} alt="" fill sizes="112px" className="object-contain" />
                </span>
                <span className="line-clamp-2 min-h-[2lh] leading-tight">{category.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <ScrollButton side="left" onClick={() => scroll(-1)} />
      <ScrollButton side="right" onClick={() => scroll(1)} />
    </div>
  )
}

function ScrollButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Kategorien zurück" : "Weitere Kategorien"}
      className={cn(
        "absolute top-[calc(50%-1.25rem)] hidden size-9 place-items-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted md:grid",
        side === "left" ? "left-0" : "right-0",
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  )
}
