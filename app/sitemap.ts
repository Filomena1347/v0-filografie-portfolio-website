import type { MetadataRoute } from "next"
import { CATEGORY_SLUGS, categoryPath, type FilterKey } from "@/lib/category-routes"
import { HIDDEN_CATEGORIES, type CategoryKey } from "@/lib/media"
import { SITE_URL } from "@/lib/seo"

/** Home page and every public category, in English (root) and Czech (/cs), with hreflang links. */
export default function sitemap(): MetadataRoute.Sitemap {
  const keys: FilterKey[] = [
    "all",
    ...(Object.keys(CATEGORY_SLUGS) as CategoryKey[]).filter((k) => !HIDDEN_CATEGORIES.includes(k)),
  ]
  const now = new Date()
  return keys.flatMap((key) =>
    (["en", "cs"] as const).map((lang) => ({
      url: `${SITE_URL}${categoryPath(key, lang) === "/" ? "" : categoryPath(key, lang)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: key === "all" ? 1 : key === "events" ? 0.9 : 0.7,
      alternates: {
        languages: {
          en: `${SITE_URL}${categoryPath(key, "en") === "/" ? "" : categoryPath(key, "en")}`,
          cs: `${SITE_URL}${categoryPath(key, "cs")}`,
        },
      },
    })),
  )
}
