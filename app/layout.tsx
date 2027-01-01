import type { Metadata, Viewport } from 'next'
import { Barlow_Condensed, Fraunces, Source_Sans_3 } from 'next/font/google'
import { Toaster } from 'sonner'
import { ShopProvider } from '@/lib/shop-store'
import { SiteHeader } from '@/components/site-header'
import { PromoStrip } from '@/components/promo-strip'
import { SiteFooter } from '@/components/site-footer'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { WelcomeModal } from '@/components/welcome-modal'
import { AiFillPanel } from '@/components/ai-fill-panel'
import { ShopTourProvider } from '@/components/shop-tour'
import './globals.css'

const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-source' })
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' })
const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-barlow',
})

const siteUrl = 'https://grocery.sergushkin.dev'

const title = 'Grocery first-order prototype – show the deal before the cart'
const description =
  'A clickable prototype of a first order in an online grocery shop in Germany: minimum order, delivery fee, next slot and final price are shown before the cart and stay visible until checkout. Mock data only.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
  },
  title,
  description,
  generator: 'v0.app',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Grocery first-order prototype',
    title,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#1c2820',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de" className={`${sourceSans.variable} ${fraunces.variable} ${barlow.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <ShopProvider>
          <ShopTourProvider>
            <PromoStrip />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <CartDrawer />
            <WelcomeModal />
            <AiFillPanel />
          </ShopTourProvider>
        </ShopProvider>
        <Toaster position="bottom-center" style={{ fontFamily: 'inherit' }} />
      </body>
    </html>
  )
}
