import type { Metadata } from 'next'
import { Fraunces, Inter_Tight } from 'next/font/google'
import { LanguageProvider } from '@/context/language-context'
import { AnalyticsOnInteraction } from '@/components/analytics-on-interaction'
import { LegalFooter } from '@/components/legal-footer'
import '../globals.css'
import { HOME_SEO, OG_IMAGE, SITE_URL } from '@/lib/seo'

// Variable font: every weight from 100 to 900 plus optical sizing, so the light 300 headings render as designed.
const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-fraunces',
  display: 'swap',
})

const inter = Inter_Tight({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter-tight',
  display: 'swap',
})

const seo = HOME_SEO.en

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: seo.title,
    template: '%s',
  },
  description: seo.description,
  keywords: [
    'event photographer Prague',
    'event photographer Europe',
    'conference photographer',
    'trade fair photographer',
    'corporate event photography',
    'event videographer',
    'wedding photographer Prague',
    'eventový fotograf',
    'Filoména',
    'Filografie',
  ],
  authors: [{ name: 'Filoména Veronika Mrštná' }],
  creator: 'Filoména Veronika Mrštná',
  alternates: {
    canonical: '/',
    languages: { en: '/', cs: '/cs', 'x-default': '/' },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'cs_CZ',
    title: seo.ogTitle,
    description: seo.description,
    url: SITE_URL,
    siteName: 'Filografie',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: seo.ogTitle,
    description: seo.description,
    images: [OG_IMAGE.url],
  },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} bg-background`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <LanguageProvider>{children}</LanguageProvider>
        <LegalFooter />
        <AnalyticsOnInteraction />
      </body>
    </html>
  )
}
