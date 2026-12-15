import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PortfolioHome } from "@/components/portfolio-home"
import { CATEGORY_TITLES, categoryFromSlug, categoryPath } from "@/lib/category-routes"
import { CATEGORY_SEO, OG_IMAGE } from "@/lib/seo"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const key = categoryFromSlug(category, "cs")
  if (!key) return {}
  return {
    title: { absolute: CATEGORY_SEO[key]?.cs.title ?? `${CATEGORY_TITLES[key]?.cs} | Filoména` },
    description: CATEGORY_SEO[key]?.cs.description,
    openGraph: { title: CATEGORY_SEO[key]?.cs.title, description: CATEGORY_SEO[key]?.cs.description, url: categoryPath(key, "cs"), images: [OG_IMAGE] },
    alternates: {
      canonical: categoryPath(key, "cs"),
      languages: { en: categoryPath(key, "en"), cs: categoryPath(key, "cs"), "x-default": categoryPath(key, "en") },
    },
  }
}

export default async function CzechCategoryPage({ params }: Props) {
  const { category } = await params
  if (!categoryFromSlug(category, "cs")) notFound()
  return <PortfolioHome lang="cs" />
}
