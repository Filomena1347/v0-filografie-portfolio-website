import { sql } from "@/lib/db"

export type HeroSlide = {
  id: string
  src: string
  objectPosition: string
  altCs: string
  altEn: string
  /** "video" slides play a muted loop; older rows default to "image". */
  kind?: "image" | "video"
  poster?: string | null
}

type HeroSlideRow = {
  id: string
  cloudinary_public_id: string
  image_url: string
  object_position: string | null
  alt_cs: string | null
  alt_en: string | null
  media_type: string | null
  poster_url: string | null
}

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME

let heroSchemaReady: Promise<void> | null = null

/** Adds the columns that let a hero slide be a video picked from the galleries (safe to run repeatedly). */
export function ensureHeroSchema() {
  if (!heroSchemaReady) {
    heroSchemaReady = (async () => {
      await sql`ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS media_type text NOT NULL DEFAULT 'image'`
      await sql`ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS poster_url text`
      await sql`ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS source_media_id uuid`
    })().catch((err) => {
      heroSchemaReady = null
      throw err
    })
  }
  return heroSchemaReady
}

export function heroSlideSrc(publicId: string, imageUrl: string, kind: string | null = "image") {
  if (kind === "video") return heroVideoSrc(publicId, imageUrl)
  if (!CLOUD_NAME || !publicId) return imageUrl
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,w_800/${publicId}`
}

/**
 * Hero videos are re-encoded by Cloudinary to H.264 MP4, 1080 px wide. The originals are often
 * iPhone .mov files (HEVC), which Chrome, Firefox and most Android phones cannot play.
 */
export function heroVideoSrc(publicId: string, originalUrl: string) {
  const t = "f_mp4,vc_h264,q_auto,w_1080"
  if (CLOUD_NAME && publicId) return `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/${t}/${publicId}.mp4`
  const m = originalUrl.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(?:v\d+\/)?(.+?)(\.[a-z0-9]+)?$/i)
  return m ? `${m[1]}${t}/${m[2]}.mp4` : originalUrl
}

/** A still frame for a Cloudinary video, used when the gallery item has no stored thumbnail. */
export function videoPosterUrl(publicId: string, fallback: string | null = null) {
  if (fallback) return fallback
  if (!CLOUD_NAME || !publicId) return null
  return `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/so_1,w_800,f_jpg/${publicId}.jpg`
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    await ensureHeroSchema()
    const rows = (await sql`
      SELECT id, cloudinary_public_id, image_url, object_position, alt_cs, alt_en, media_type, poster_url
      FROM hero_slides
      WHERE is_active = true
      ORDER BY sort_order ASC, created_at ASC
    `) as unknown as HeroSlideRow[]

    return rows.map((row) => {
      const kind = row.media_type === "video" ? "video" : "image"
      return {
        id: row.id,
        src: heroSlideSrc(row.cloudinary_public_id, row.image_url, kind),
        objectPosition: row.object_position || "center center",
        altCs: row.alt_cs ?? "",
        altEn: row.alt_en ?? "",
        kind,
        poster: kind === "video" ? videoPosterUrl(row.cloudinary_public_id, row.poster_url) : null,
      }
    })
  } catch (error) {
    console.log("[v0] getHeroSlides error:", (error as Error).message)
    return []
  }
}
