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

export function ProductCard({ product }: { product: Product }) {
  const title = `${product.name}, ${product.amount}`
  const { askPostcodeOnce } = useShop()
  const thumbnailRef = useRef<HTMLDivElement>(null)

  return (
    <article className="flex w-full flex-col">
      <div ref={thumbnailRef} className="product-photo relative aspect-square overflow-hidden bg-background">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-contain p-3"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2">
          {product.weighed ? (
            <span className="text-xs text-muted-foreground">Wiegeware</span>
          ) : (
            <span />
          )}
          {product.bio && <span className="text-xs font-medium text-success">BIO</span>}
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col border-t border-border pt-3">
        <h3 className="text-sm font-medium leading-snug text-pretty">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {product.unitPrice}
          {product.pfand ? ` · zzgl. ${formatEUR(toCents(product.pfand))} Pfand` : ""}
        </p>
        <div className="mt-auto pt-3">
          {product.discountLabel && (
            <p className="mb-1 text-xs font-medium text-destructive">{product.discountLabel}</p>
          )}
          <div className="flex items-end justify-between gap-2">
            <div className="flex min-w-0 flex-col items-start gap-1">
              {product.oldPrice && (
                <s className="text-xs text-muted-foreground">
                  <span className="sr-only">Statt </span>
                  {formatEUR(toCents(product.oldPrice))}
                </s>
              )}
              <Price
                cents={toCents(product.price)}
                className={cn(product.oldPrice && "text-destructive")}
              />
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
