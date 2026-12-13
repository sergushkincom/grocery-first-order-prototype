# Project

A clickable prototype of a first grocery order. Sample products and sample prices, no real checkout. The deal stays on screen from the first window through payment: the minimum order, the delivery fee, the next slot, and the total.

Numbers live in `config.ts`. Cart math lives in `lib/pricing.ts`. The bottle deposit does not count toward the minimum.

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

## Adding a product

Adding from the catalog sends a small copy of the thumbnail along a short curve into the cart icon. The cart counter bumps when the copy lands. The curve ends on the cart icon, above the deal bar, so it does not replay or retarget the glow or the truck-to-check. Those still run on their own when the goods value crosses the minimum, including on the same add.

Changing the quantity inside the cart does not fly. With `prefers-reduced-motion: reduce`, the copy stays put and the counter updates without the bump.

The arc is `flightControl` in `lib/fly-to-cart.ts`.

## Confirmation

The check is drawn on as a line, then Lieferung, Adresse, Zahlung and Gesamt fade and rise one after another while the total counts up. With `prefers-reduced-motion: reduce`, the check, the rows and the total are already final. The stroke follows [line-art-animation](https://github.com/JDhruv14/line-art-animation) (MIT).

## Hosting

Cloudflare Pages at https://grocery-first-order-prototype.pages.dev. Static export only. Build command `pnpm run build`, output directory `out`. The old https://grocery-first-order-prototype.vercel.app URL stays up for now. No server code.

## Checks

`pnpm run typecheck`, `pnpm run lint`, `pnpm run test`, `pnpm run build`, `pnpm run test:e2e`.
