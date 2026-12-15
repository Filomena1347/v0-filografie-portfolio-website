import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import { PortfolioHome } from "@/components/portfolio-home"
import { CATEGORY_TITLES, categoryFromSlug, categoryPath } from "@/lib/category-routes"
import { CATEGORY_SEO, OG_IMAGE } from "@/lib/seo"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const key = categoryFromSlug(category, "en")
  if (!key) return {}
  return {
    title: { absolute: CATEGORY_SEO[key]?.en.title ?? `${CATEGORY_TITLES[key]?.en} | Filoména` },
    description: CATEGORY_SEO[key]?.en.description,
    openGraph: { title: CATEGORY_SEO[key]?.en.title, description: CATEGORY_SEO[key]?.en.description, url: categoryPath(key, "en"), images: [OG_IMAGE] },
    alternates: {
      canonical: categoryPath(key, "en"),
      languages: { en: categoryPath(key, "en"), cs: categoryPath(key, "cs"), "x-default": categoryPath(key, "en") },
    },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params
  if (categoryFromSlug(category, "en")) return <PortfolioHome lang="en" />

  // Czech slugs typed without the /cs prefix (e.g. /eventy) go to the Czech page.
  const czechKey = categoryFromSlug(category, "cs")
  if (czechKey) permanentRedirect(categoryPath(czechKey, "cs"))

  notFound()
}
