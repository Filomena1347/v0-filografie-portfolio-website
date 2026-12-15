import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { isAuthed } from "@/lib/auth"
import { revalidatePublicMedia } from "@/lib/revalidate"
import { galleryMediaForHero, listAdminHeroSlides, toAdminHeroSlide, type HeroSlideRow } from "@/lib/hero-slides-admin"
import { ensureHeroSchema } from "@/lib/hero-slides"

export const dynamic = "force-dynamic"

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    return NextResponse.json({ slides: await listAdminHeroSlides() })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  await ensureHeroSchema()

  // Either a fresh upload (public_id + url) or an existing gallery photo/video (media_id).
  let publicId = typeof body.public_id === "string" ? body.public_id : ""
  let url = typeof body.url === "string" ? body.url : ""
  let mediaType = "image"
  let posterUrl: string | null = null
  let sourceMediaId: string | null = null
  let altCs = typeof body.alt_cs === "string" ? body.alt_cs : ""
  let altEn = typeof body.alt_en === "string" ? body.alt_en : ""
  if (typeof body.media_id === "string" && body.media_id) {
    const media = await galleryMediaForHero(body.media_id)
    if (!media) return NextResponse.json({ error: "Gallery item not found" }, { status: 404 })
    ;({ publicId, url, mediaType, posterUrl } = media)
    sourceMediaId = media.mediaId
    altCs = altCs || media.title
    altEn = altEn || media.title
  }
  if (!publicId || !url) {
    return NextResponse.json({ error: "public_id and url, or media_id, are required" }, { status: 400 })
  }

  try {
    const rows = (await sql`
      INSERT INTO hero_slides (cloudinary_public_id, image_url, sort_order, alt_cs, alt_en, media_type, poster_url, source_media_id)
      VALUES (
        ${publicId},
        ${url},
        (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM hero_slides),
        ${altCs},
        ${altEn},
        ${mediaType},
        ${posterUrl},
        ${sourceMediaId}
      )
      RETURNING id, cloudinary_public_id, image_url, sort_order, object_position, alt_cs, alt_en, is_active, media_type, poster_url
    `) as unknown as HeroSlideRow[]

    revalidatePublicMedia()
    return NextResponse.json({ slide: toAdminHeroSlide(rows[0]) })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
