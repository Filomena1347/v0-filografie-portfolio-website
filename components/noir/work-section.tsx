"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"
import { categoryPath, parseCategoryPath } from "@/lib/category-routes"
import { useLanguage } from "@/context/language-context"
import { InlineGallery } from "@/components/inline-gallery"
import { SplitHeading } from "@/components/noir/split-heading"
import { HIDDEN_CATEGORIES, flattenAll, sortForDevice } from "@/lib/media"
import type { CategoryKey, MediaItem, OrderDevice } from "@/lib/media"

type FilterKey = "all" | CategoryKey

const DESKTOP_QUERY = "(min-width: 768px)"

function subscribe(onChange: () => void) {
  const q = window.matchMedia(DESKTOP_QUERY)
  q.addEventListener("change", onChange)
  return () => q.removeEventListener("change", onChange)
}

/** Matches Tailwind's md breakpoint; the server renders the desktop order set in the admin. */
function useOrderDevice(): OrderDevice {
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP_QUERY).matches, () => true)
  return desktop ? "desktop" : "mobile"
}

const TITLE = { en: "Work by category", cs: "Portfolio podle oboru" } as const

/** Hand-drawn arrow pointing at the filters; draws itself once it is on screen (desktop only). */
function FilterArrow() {
  const ref = useRef<HTMLDivElement>(null)
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return setDrawn(true)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true)
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`filter-arrow hidden h-[96px] w-[clamp(150px,16vw,230px)] shrink-0 translate-y-8 text-foreground md:block ${drawn ? "is-drawn" : ""}`}
    >
      <svg viewBox="0 0 230 96" className="h-full w-full overflow-visible">
        {/* A light hand-drawn flourish: an arc, one small loop, then a smooth fall onto the filters. */}
        <path pathLength={1} d="M6 50 C 40 10, 100 6, 120 34 C 132 52, 108 62, 102 48 C 94 30, 140 22, 172 40 C 196 54, 208 70, 212 86" />
        <path className="tip" pathLength={1} d="M203.7 77.4 L 212 86 L 215.3 74.5" />
      </svg>
    </div>
  )
}

export function WorkSection({ galleries }: { galleries: Partial<Record<CategoryKey, MediaItem[]>> }) {
  const { t, lang } = useLanguage()
  const pathname = usePathname()
  // The URL stays the source of truth, so category links, Back/Forward and the language toggle keep working.
  const active: FilterKey = parseCategoryPath(pathname).key
  const device = useOrderDevice()

  const filters = (
    [
      { key: "all", label: t.hero_filter_all },
      { key: "events", label: t.hero_filter_events },
      { key: "gastro", label: t.hero_filter_gastro },
      { key: "weddings", label: t.hero_filter_weddings },
      { key: "video", label: t.hero_filter_video },
      { key: "ugc", label: t.hero_filter_ugc },
      { key: "portraits", label: t.hero_filter_portraits },
      { key: "graphics", label: t.hero_filter_graphics },
      { key: "products", label: t.hero_filter_products },
    ] as { key: FilterKey; label: string }[]
  ).filter(
    (f) =>
      f.key === "all" ||
      (!HIDDEN_CATEGORIES.includes(f.key as CategoryKey) && (galleries[f.key as CategoryKey]?.length ?? 0) > 0),
  )

  const items = useMemo(
    () => (active === "all" ? flattenAll(galleries, device) : sortForDevice(galleries[active] ?? [], device)),
    [active, galleries, device],
  )

  const pick = (key: FilterKey) => {
    const target = categoryPath(key, lang)
    if (target !== pathname) window.history.pushState(null, "", target)
  }

  return (
    <section id="work" className="scroll-mt-20 py-[clamp(80px,11vw,140px)]">
      <div className="page-col">
        <div className="mb-10 flex items-end gap-6">
        <SplitHeading className="shrink-0 font-serif text-[clamp(40px,5.4vw,76px)] font-light leading-none tracking-[-0.025em] text-[#EFEBE4]">
          {TITLE[lang]}
        </SplitHeading>
        <FilterArrow />
        </div>
        <div className="mb-10 flex flex-wrap gap-1.5 md:justify-end" role="group" aria-label={TITLE[lang]}>
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => pick(f.key)}
              aria-pressed={active === f.key}
              aria-controls="work-gallery"
              className={`min-h-11 rounded-full border px-4 text-[15px] transition-colors ${
                active === f.key
                  ? "border-[#EFEBE4] bg-[#EFEBE4] text-[#0A0A0A]"
                  : "border-[#2A2826] text-[#A39E96] hover:border-[#55514C] hover:text-[#EFEBE4]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      <div id="work-gallery" aria-live="polite" className="w-full">
        <InlineGallery
          items={items}
          emptyLabel={t.gallery_empty}
          animationKey={active}
          layout={active === "events" ? "justified" : "masonry"}
        />
      </div>
      </div>
    </section>
  )
}
