"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const MOCK_SECTIONS = ["Angebote", "Rezepte", "Marken"]

const tabClass =
  "shrink-0 border-b-2 px-1 py-2 font-display text-base tracking-tight transition-colors sm:text-lg"

export function MainNav() {
  const pathname = usePathname()
  const onCatalog = pathname === "/"

  return (
    <nav aria-label="Hauptnavigation" className="max-w-full border-t border-border/70">
      <ul className="mx-auto flex w-full max-w-[min(1440px,100%)] gap-5 overflow-x-auto px-4 [scrollbar-width:none] lg:gap-7 lg:px-8">
        <li>
          <Link
            href="/"
            aria-current={onCatalog ? "page" : undefined}
            className={cn(tabClass, "block", onCatalog ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            Sortiment
          </Link>
        </li>
        {MOCK_SECTIONS.map((label) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => toast(`${label} sind im Prototyp nicht verfügbar.`)}
              className={cn(tabClass, "border-transparent text-muted-foreground hover:text-foreground")}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
