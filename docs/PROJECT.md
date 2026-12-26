# Project

A clickable prototype of a first grocery order. Sample products and sample prices, no real checkout. The deal stays on screen from the first look through payment: the minimum order, the delivery fee, the next slot, and the total.

Numbers live in `config.ts`. Cart math lives in `lib/pricing.ts`. The bottle deposit does not count toward the minimum.

## The offer and the postcode

The shop opens without a window on top of it. `components/welcome-banner.tsx` shows the starting credit in the page; the minimum order and the free first delivery are already in the deal bar, so the banner does not repeat them. It leaves once a postcode has been checked.

The postcode window opens from the banner, from the deal bar, or by itself on the first add from the catalog. That item goes into the cart before the window opens, so confirming, "Später", Escape and an undeliverable postcode all keep it. The window opens by itself at most once per visit, and not at all if the visitor has already opened it. After closing, focus goes to the quantity control of that product.

It used to open on page load, which hid the shop before anyone had seen it.

"Mit KI auffüllen" does not trigger the question, because it already opens the cart.

## Crossing the minimum

The deal bar shows how close the cart is. When the goods value reaches the minimum:

- the bar runs to the end and glows once
- the truck icon morphs into a check
- the add-to-cart note glows on that same add, and not on later ones
- a screen reader hears "Mindestbestellwert erreicht" once (the copy in the cart drawer does not announce it again)

Adding more after that does not replay it. If the cart drops below the minimum, the check morphs back into the truck and the bar shrinks. There is no glow on the way down.

With `prefers-reduced-motion: reduce`, the icon swaps and the bar jumps.

Whether the cart just crossed is `thresholdCrossing` in `lib/minimum-threshold.ts`. The morph uses [morphicons](https://github.com/guillermolg00/morphicons) (MIT). The glow is a short sheen on the bar.

## Cart quantity

Pressing + or − rolls that digit up or down. The line total and the cart total count to the new price. Removing an item collapses the row so the rows under it slide up, and a Rückgängig toast stays for about 3 seconds. With `prefers-reduced-motion: reduce`, the quantity, the prices and the row update immediately.

The roll and the measured collapse follow the number stepper and show-more in [interior](https://github.com/ddoemonn/interior) (MIT).

## Coming back

The cart and the postcode are kept in this browser (`lib/saved-shop.ts`), so a reload or a closed tab does not empty the shop. Placing an order empties the saved cart too. Names, addresses, emails and payment choices are never saved. Products that left the catalog and broken data are dropped on reading, and if the browser blocks storage the shop works without a memory.

A restored cart is simply there: no glow, no rolling digits, and no second postcode question. "Restart demo" in the footer clears everything and goes back to the first visit.

## Adding a product

Adding from the catalog sends a small copy of the thumbnail along a short curve into the cart icon. The cart counter bumps when the copy lands. The curve ends on the cart icon, above the deal bar, so it does not replay or retarget the glow or the truck-to-check. Those still run on their own when the goods value crosses the minimum, including on the same add.

Changing the quantity inside the cart does not fly. With `prefers-reduced-motion: reduce`, the copy stays put and the counter updates without the bump.

The arc is `flightControl` in `lib/fly-to-cart.ts`.

## Confirmation

The check is drawn on as a line, then Lieferung, Adresse, Zahlung and Gesamt fade and rise one after another while the total counts up. With `prefers-reduced-motion: reduce`, the check, the rows and the total are already final. The stroke follows [line-art-animation](https://github.com/JDhruv14/line-art-animation) (MIT).

## Hosting

Cloudflare Pages at https://grocery.sergushkin.dev. Static export only. Build command `pnpm run build`, output directory `out`. No server code.

## Checks

`pnpm run typecheck`, `pnpm run lint`, `pnpm run test`, `pnpm run build`, `pnpm run test:e2e`.
