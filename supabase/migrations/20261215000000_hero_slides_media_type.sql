-- Hero slides can be photos or videos picked from the galleries.
-- The app also runs these statements on demand (lib/hero-slides.ts, ensureHeroSchema).
ALTER TABLE public.hero_slides ADD COLUMN IF NOT EXISTS media_type text NOT NULL DEFAULT 'image';
ALTER TABLE public.hero_slides ADD COLUMN IF NOT EXISTS poster_url text;
ALTER TABLE public.hero_slides ADD COLUMN IF NOT EXISTS source_media_id uuid;
