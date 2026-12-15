import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { isAuthed } from "@/lib/auth"
import { revalidatePublicMedia } from "@/lib/revalidate"
import { galleryMediaForHero, toAdminHeroSlide, type HeroSlideRow } from "@/lib/hero-slides-admin"
import { ensureHeroSchema } from "@/lib/hero-slides"

export const dynamic = "force-dynamic"

const PERCENT_PAIR = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%$/

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const body = await request.json().catch(() => ({}))

  try {
    await ensureHeroSchema()
    const existing = (await sql`
      SELECT id, cloudinary_public_id, image_url, sort_order, object_position, alt_cs, alt_en, is_active, media_type, poster_url
      FROM hero_slides WHERE id = ${id}
    `) as unknown as HeroSlideRow[]
    if (existing.length === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    const current = existing[0]

    const isActive = typeof body.is_active === "boolean" ? body.is_active : current.is_active
    const altCs = typeof body.alt_cs === "string" ? body.alt_cs : current.alt_cs
    const altEn = typeof body.alt_en === "string" ? body.alt_en : current.alt_en
    const replacing = typeof body.public_id === "string" && typeof body.url === "string" && body.public_id && body.url
    let publicId = replacing ? body.public_id : current.cloudinary_public_id
    let imageUrl = replacing ? body.url : current.image_url
    // A fresh upload is always a photo; a gallery pick can be a photo or a video.
    let mediaType = replacing ? "image" : current.media_type || "image"
    let posterUrl = replacing ? null : current.poster_url
    if (typeof body.media_id === "string" && body.media_id) {
      const media = await galleryMediaForHero(body.media_id)
      if (!media) return NextResponse.json({ error: "Gallery item not found" }, { status: 404 })
      publicId = media.publicId
      imageUrl = media.url
      mediaType = media.mediaType
      posterUrl = media.posterUrl
    }

    let objectPosition = current.object_position
    if (body.object_position !== undefined) {
      const match = typeof body.object_position === "string" ? body.object_position.match(PERCENT_PAIR) : null
      if (!match || Number(match[1]) > 100 || Number(match[2]) > 100) {
        return NextResponse.json({ error: "object_position must look like '55% 30%'" }, { status: 400 })
      }
      objectPosition = `${match[1]}% ${match[2]}%`
    }

    const rows = (await sql`
      UPDATE hero_slides
      SET is_active = ${isActive},
          alt_cs = ${altCs},
          alt_en = ${altEn},
          cloudinary_public_id = ${publicId},
          image_url = ${imageUrl},
          media_type = ${mediaType},
          poster_url = ${posterUrl},
          object_position = ${objectPosition}
      WHERE id = ${id}
      RETURNING id, cloudinary_public_id, image_url, sort_order, object_position, alt_cs, alt_en, is_active, media_type, poster_url
    `) as unknown as HeroSlideRow[]

    revalidatePublicMedia()
    revalidatePath("/")
    revalidatePath("/cs")
    return NextResponse.json({ slide: toAdminHeroSlide(rows[0]) })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params

  try {
    await sql`DELETE FROM hero_slides WHERE id = ${id}`
    revalidatePublicMedia()
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
