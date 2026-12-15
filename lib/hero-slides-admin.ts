import { sql } from "@/lib/db"
import { ensureHeroSchema, videoPosterUrl } from "@/lib/hero-slides"

export type AdminHeroSlide = {
  id: string
  publicId: string
  imageUrl: string
  thumbUrl: string
  sortOrder: number
  objectPosition: string
  altCs: string
  altEn: string
  isActive: boolean
  mediaType: "image" | "video"
  posterUrl: string | null
}

export type HeroSlideRow = {
  id: string
  cloudinary_public_id: string
  image_url: string
  sort_order: number
  object_position: string | null
  alt_cs: string | null
  alt_en: string | null
  is_active: boolean
  media_type: string | null
  poster_url: string | null
}

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME

function thumbUrl(row: HeroSlideRow) {
  if (row.media_type === "video") return videoPosterUrl(row.cloudinary_public_id, row.poster_url) ?? ""
  if (!CLOUD_NAME || !row.cloudinary_public_id) return row.image_url
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,w_480/${row.cloudinary_public_id}`
}

export function toAdminHeroSlide(row: HeroSlideRow): AdminHeroSlide {
  return {
    id: row.id,
    publicId: row.cloudinary_public_id,
    imageUrl: row.image_url,
    thumbUrl: thumbUrl(row),
    sortOrder: row.sort_order,
    objectPosition: row.object_position || "center center",
    altCs: row.alt_cs ?? "",
    altEn: row.alt_en ?? "",
    isActive: row.is_active,
    mediaType: row.media_type === "video" ? "video" : "image",
    posterUrl: row.poster_url,
  }
}

export async function listAdminHeroSlides(): Promise<AdminHeroSlide[]> {
  await ensureHeroSchema()
  const rows = (await sql`
    SELECT id, cloudinary_public_id, image_url, sort_order, object_position, alt_cs, alt_en, is_active, media_type, poster_url
    FROM hero_slides
    ORDER BY sort_order ASC, created_at ASC
  `) as unknown as HeroSlideRow[]
  return rows.map(toAdminHeroSlide)
}

type GalleryMediaRow = {
  id: string
  type: string
  public_id: string
  url: string
  thumbnail_url: string | null
  title: string | null
}

/** Looks up a gallery item so it can be used as a hero slide. */
export async function galleryMediaForHero(mediaId: string) {
  const rows = (await sql`
    SELECT id, type, public_id, url, thumbnail_url, title FROM media_items WHERE id = ${mediaId}
  `) as unknown as GalleryMediaRow[]
  const item = rows[0]
  if (!item) return null
  const isVideo = item.type === "video"
  return {
    mediaId: item.id,
    publicId: item.public_id,
    url: item.url,
    mediaType: isVideo ? "video" : "image",
    posterUrl: isVideo ? videoPosterUrl(item.public_id, item.thumbnail_url) : null,
    title: item.title ?? "",
  }
}
