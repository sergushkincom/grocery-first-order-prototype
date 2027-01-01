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
      <ul ref={rowRef} className="market-cats">
        {CATEGORIES.map((category) => {
          const selected = active === category.id
          return (
            <li key={category.id} className="market-cat-slot">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(selected ? null : category.id)}
                className="market-cat focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span className="market-cat-photo">
                  <Image src={category.image} alt="" fill sizes="220px" className="object-contain" />
                </span>
                <span className="market-cat-label">{category.label}</span>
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
        "absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-sm bg-paper text-foreground shadow-[1px_2px_0_rgba(26,20,14,0.16)] transition-colors hover:bg-muted md:grid xl:hidden",
        side === "left" ? "-left-3" : "-right-3",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}
