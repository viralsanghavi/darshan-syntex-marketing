import type { Metadata } from 'next'
import { Inter, Fraunces } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://darshangroup.example'),
  title: 'Darshan Group — Premium Twisted & Fancy Yarns from Surat',
  description:
    'Four decades of textile excellence. Darshan Group manufactures premium twisted and fancy yarns in polyester, nylon, and viscose — engineered in Surat and supplied to every major textile hub in India.',
  keywords: [
    'yarn manufacturer Surat',
    'twisted yarn',
    'fancy yarn',
    'polyester yarn',
    'nylon yarn',
    'viscose yarn',
    'Darshan Syntex',
  ],
  openGraph: {
    title: 'Darshan Group — Premium Twisted & Fancy Yarns from Surat',
    description:
      'Four decades of textile excellence. Twisted and fancy yarns in polyester, nylon, and viscose, engineered in Surat.',
    type: 'website',
    locale: 'en_IN',
  },
  icons: {
    icon: [{ url: '/logo.svg', type: 'image/svg+xml' }],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
