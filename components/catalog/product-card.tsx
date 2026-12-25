"use client"

import { useRef } from "react"
import Image from "next/image"
import type { Product } from "@/data/products"
import { formatEUR, toCents } from "@/lib/format"
import { flyProductToCart } from "@/components/cart-flight"
import { HighlightedName } from "@/components/catalog/highlighted-name"
import { Price } from "@/components/price"
import { QuantityStepper } from "@/components/quantity-stepper"
import { useShop } from "@/lib/shop-store"
import { cn } from "@/lib/utils"

function DiscountPill({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center whitespace-nowrap rounded-full bg-destructive px-2 text-[0.6875rem] font-bold leading-none text-white sm:text-xs",
        className,
      )}
    >
      {label}
    </span>
  )
}

export function ProductCard({ product, highlightQuery = "" }: { product: Product; highlightQuery?: string }) {
  const { askPostcodeOnce } = useShop()
  const thumbnailRef = useRef<HTMLDivElement>(null)

  return (
    <article className="flex w-full flex-col rounded-xl bg-card p-3 ring-1 ring-border transition-shadow hover:shadow-md">
      <div ref={thumbnailRef} className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-contain p-3 mix-blend-multiply"
        />
        {product.weighed && (
          <span className="absolute left-2 top-2 rounded-md bg-card px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            Wiegeware
          </span>
        )}
        {product.bio && (
          <span className="absolute right-2 top-2 rounded-md bg-success px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">
            BIO
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="text-sm font-medium leading-snug text-pretty">
          <HighlightedName name={product.name} query={highlightQuery} />
          {`, ${product.amount}`}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {product.unitPrice}
          {product.pfand ? ` · zzgl. ${formatEUR(toCents(product.pfand))} Pfand` : ""}
        </p>
        <div className="mt-auto pt-3">
          {product.discountLabel && <DiscountPill label={product.discountLabel} className="mb-1.5 sm:hidden" />}
          <div className="flex items-end justify-between gap-2">
            <div className="flex min-w-0 flex-col items-start gap-1">
              {product.oldPrice && (
                <s className="text-xs text-muted-foreground">
                  <span className="sr-only">Statt </span>
                  {formatEUR(toCents(product.oldPrice))}
                </s>
              )}
              <Price cents={toCents(product.price)} className={product.oldPrice ? "text-destructive" : undefined} />
              {product.discountLabel && <DiscountPill label={product.discountLabel} className="hidden sm:inline-flex" />}
            </div>
            <QuantityStepper
              productId={product.id}
              productName={product.name}
              notifyOnAdd
              onAdded={() => {
                const thumbnail = thumbnailRef.current
                if (thumbnail) flyProductToCart(thumbnail, product.image)
                // The item is already in the cart, so closing the window either way keeps it.
                askPostcodeOnce(thumbnail?.closest("article") ?? null)
              }}
            />
          </div>
        </div>
      </div>
    </article>
  )
}
