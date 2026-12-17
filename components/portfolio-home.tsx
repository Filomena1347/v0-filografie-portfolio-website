import { Navbar } from "@/components/navbar"
import { HeroStage } from "@/components/noir/hero-stage"
import { WorkSection } from "@/components/noir/work-section"
import { Moment } from "@/components/noir/moment"
import { About } from "@/components/about"
import { Contact } from "@/components/contact"
import { LiveRefresh } from "@/components/live-refresh"
import { businessJsonLd } from "@/lib/seo"
import { SmoothScroll } from "@/components/noir/smooth-scroll"
import { CategoryMarquee } from "@/components/noir/category-marquee"
import { sql, ensureSchema } from "@/lib/db"
import { getHeroSlides } from "@/lib/hero-slides"
import { groupGalleries } from "@/lib/media"
import type { MediaItem, MediaSection } from "@/lib/media"

async function getSection(section: MediaSection): Promise<MediaItem[]> {
  try {
    await ensureSchema()
    const rows = await sql`
      SELECT * FROM media_items
      WHERE published = true AND section = ${section}
      ORDER BY sort_order ASC, created_at DESC
    `
    return rows as unknown as MediaItem[]
  } catch (error) {
    console.log("[v0] getSection error:", (error as Error).message)
    return []
  }
}

export async function PortfolioHome({ lang = "en" }: { lang?: "en" | "cs" }) {
  const [photos, videos, content, about, gallery, heroSlides] = await Promise.all([
    getSection("photography"),
    getSection("video"),
    getSection("content"),
    getSection("about"),
    getSection("gallery"),
    getHeroSlides(),
  ])

  const galleries = groupGalleries([...gallery, ...photos, ...videos, ...content])

  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        // Structured data for Google and AI search (business, person, website).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd(lang)).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <HeroStage slides={heroSlides} />
      <WorkSection galleries={galleries} />
      <Moment />
      <CategoryMarquee />
      <About photo={about[0] ?? null} />
      <Contact />
      <LiveRefresh />
      <SmoothScroll />
    </main>
  )
}
