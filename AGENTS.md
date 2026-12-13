# Agents

Clickable grocery first-order prototype. Sample products and prices only. Business numbers live in `config.ts`.

Cart quantity, line totals, the cart total and row removal are animated in `lib/cart-motion.ts`. `prefers-reduced-motion` snaps to the final state.

Checks: `pnpm run typecheck`, `pnpm run lint`, `pnpm run test`, `pnpm run build`, `pnpm run test:e2e`.

Hosting is Cloudflare Pages at https://grocery-first-order-prototype.pages.dev. Static export only: build command `pnpm run build`, output directory `out`. The old https://grocery-first-order-prototype.vercel.app deployment stays up for now. No server code.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
