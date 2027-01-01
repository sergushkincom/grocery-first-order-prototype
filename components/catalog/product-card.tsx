"use client"

import { useRef } from "react"
import Image from "next/image"
import type { Product } from "@/data/products"
import { formatEUR, toCents } from "@/lib/format"
import { flyProductToCart } from "@/components/cart-flight"
import { Price } from "@/components/price"
import { QuantityStepper } from "@/components/quantity-stepper"
import { useShop } from "@/lib/shop-store"
import { cn } from "@/lib/utils"

function DiscountMark({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("stamp text-destructive", className)}>
      {label}
    </span>
  )
}

export function ProductCard({ product }: { product: Product }) {
  const title = `${product.name}, ${product.amount}`
  const { askPostcodeOnce } = useShop()
  const thumbnailRef = useRef<HTMLDivElement>(null)

  return (
    <article className="flex w-full flex-col">
      <div ref={thumbnailRef} className="product-photo relative aspect-square overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-contain p-2"
        />
        {product.weighed && (
          <span className="absolute left-0 top-1 font-condensed text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Wiegeware
          </span>
        )}
        {product.bio && <span className="stamp absolute right-0 top-1 text-success">BIO</span>}
        <div className="absolute bottom-1 left-0">
          {product.oldPrice && (
            <s className="mb-1 block pl-1 text-xs text-muted-foreground">
              <span className="sr-only">Statt </span>
              {formatEUR(toCents(product.oldPrice))}
            </s>
          )}
          <div className={cn("price-tag", product.oldPrice && "price-tag-sale")}>
            <Price cents={toCents(product.price)} className={product.oldPrice ? "text-destructive" : undefined} />
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-1 flex-col">
        <h3 className="font-display text-lg leading-snug text-pretty">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {product.unitPrice}
          {product.pfand ? ` · zzgl. ${formatEUR(toCents(product.pfand))} Pfand` : ""}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          {product.discountLabel ? <DiscountMark label={product.discountLabel} /> : <span />}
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
    </article>
  )
}
