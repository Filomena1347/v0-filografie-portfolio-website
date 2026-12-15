import type { Metadata } from 'next'
import { LanguageProvider } from '@/context/language-context'
import { HOME_SEO, OG_IMAGE, SITE_URL } from '@/lib/seo'

const seo = HOME_SEO.cs

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: {
    canonical: '/cs',
    languages: { en: '/', cs: '/cs', 'x-default': '/' },
  },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    alternateLocale: 'en_US',
    title: seo.ogTitle,
    description: seo.description,
    url: `${SITE_URL}/cs`,
    siteName: 'Filografie',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: seo.ogTitle,
    description: seo.description,
    images: [OG_IMAGE.url],
  },
}

export default function CsLayout({ children }: { children: React.ReactNode }) {
  return <LanguageProvider initialLang="cs">{children}</LanguageProvider>
}
