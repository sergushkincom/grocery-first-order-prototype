"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search, ShoppingCart } from "lucide-react"
import { SHOP_NAME } from "@/config"
import { formatEUR } from "@/lib/format"
import { TweenedEuro } from "@/components/tweened-euro"
import { useShop } from "@/lib/shop-store"
import { cn } from "@/lib/utils"
import { onCartFlightLanded } from "@/components/cart-flight"
import { DealBar } from "@/components/deal-bar"
import { AiAssistant, LanguageSwitch, LoginButton, MobileMenu } from "@/components/header-actions"
import { MainNav } from "@/components/main-nav"

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null)

  // Publishes the sticky header's height so sticky sub-bars and scroll offsets can sit directly below it.
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-4 sm:gap-4 lg:gap-8 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center rounded-md">
          <span className="text-sm font-medium tracking-tight sm:text-[0.95rem]" aria-hidden="true">
            Grocery Prototype
          </span>
          <span className="sr-only">{SHOP_NAME} – Startseite</span>
        </Link>
        <SearchField className="hidden max-w-2xl flex-1 md:flex" />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <AiAssistant />
          <LanguageSwitch />
          <MobileMenu />
          <LoginButton />
          <CartButton />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchField />
      </div>
      <MainNav />
      <DealBar />
    </header>
  )
}

function SearchField({ className }: { className?: string }) {
  const { search, setSearch } = useShop()
  const pathname = usePathname()
  const router = useRouter()

  return (
    <form
      role="search"
      className={cn("relative flex", className)}
      onSubmit={(e) => {
        e.preventDefault()
        if (pathname !== "/") router.push("/")
      }}
    >
      <label htmlFor="product-search" className="sr-only">
        Produkte suchen
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id="product-search"
        type="search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          if (pathname !== "/") router.push("/")
        }}
        placeholder="Suche nach Bananen, Milch, Brot …"
        className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-foreground focus:ring-2 focus:ring-foreground/10"
      />
    </form>
  )
}

function CartButton({ className }: { className?: string }) {
  const { totals, setCartOpen } = useShop()
  const hasItems = totals.itemCount > 0
  const [bumps, setBumps] = useState(0)

  useEffect(() => onCartFlightLanded(() => setBumps((count) => count + 1)), [])

  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={`Warenkorb öffnen, ${totals.itemCount} Artikel, ${formatEUR(totals.goodsWithPfandCents)}`}
      className={cn(
        "flex h-10 shrink-0 items-center gap-2 rounded-md bg-foreground px-2.5 text-sm font-medium text-background transition-colors hover:bg-foreground/90 sm:px-3.5",
        className,
      )}
    >
      <span className="relative" data-cart-target>
        <ShoppingCart className="size-5" aria-hidden="true" />
        {hasItems && (
          <span
            key={bumps}
            className={cn(
              "absolute -right-2 -top-2 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.65rem] leading-4 text-primary-foreground",
              bumps > 0 && "cart-count-bump",
            )}
          >
            {totals.itemCount}
          </span>
        )}
      </span>
      <span className="tabular-nums" aria-hidden="true">
        {hasItems ? (
          <TweenedEuro cents={totals.goodsWithPfandCents} decorative align="start" />
        ) : (
          <>
            <span className="sm:hidden">{formatEUR(0)}</span>
            <span className="hidden sm:inline">Warenkorb</span>
          </>
        )}
      </span>
    </button>
  )
}
