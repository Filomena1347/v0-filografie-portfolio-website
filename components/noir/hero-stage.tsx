"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { AdminLoginDot } from "@/components/admin-login-dialog"
import { SplitHeading } from "@/components/noir/split-heading"
import { cloudinaryImageUrl } from "@/lib/cloudinary-url"
import { useLanguage } from "@/context/language-context"
import type { HeroSlide } from "@/lib/hero-slides"

export type HeroVideo = { id: string; src: string; poster: string | null }

type StageItem =
  | { kind: "image"; id: string; src: string; alt: string; position: string }
  | { kind: "video"; id: string; src: string; poster: string | null; position?: string }

gsap.registerPlugin(ScrollTrigger, useGSAP)

const IMAGE_MS = 5200
const VIDEO_MS = 9000

const COPY = {
  en: {
    title: "Photographer & videographer",
    sub: "Your event, photographed and filmed, edited the same day, ready for your social media before the guests have gone home. Conferences, trade fairs, corporate events and weddings across Europe.",
    book: "Book a date",
    work: "See the work",
    fact: "Now booking 2027 · Available across Europe",
    pause: "Pause slideshow",
    play: "Play slideshow",
    slide: (n: number, total: number) => `Show slide ${n} of ${total}`,
  },
  cs: {
    title: "Fotografka a kameramanka",
    sub: "Vaše akce nafocená a natočená, upravená ještě ten den a připravená na sociální sítě dřív, než se hosté rozejdou. Konference, veletrhy, firemní akce i svatby po celé Evropě.",
    book: "Poptat termín",
    work: "Prohlédnout portfolio",
    fact: "Volné termíny na rok 2027 · Fotím po celé Evropě",
    pause: "Pozastavit střídání",
    play: "Spustit střídání",
    slide: (n: number, total: number) => `Zobrazit záběr ${n} z ${total}`,
  },
} as const

function srcSet(src: string) {
  return [800, 1280, 1920, 2560].map((w) => `${cloudinaryImageUrl(src, w, "auto:best")} ${w}w`).join(", ")
}

/**
 * Full-screen hero whose photos and videos change in turn. Landscape media fill the screen;
 * portrait media stay whole, set over a blurred, enlarged copy of themselves (full width on phones).
 */
const NO_VIDEOS: HeroVideo[] = []

export function HeroStage({ slides, videos = NO_VIDEOS }: { slides: HeroSlide[]; videos?: HeroVideo[] }) {
  const { lang } = useLanguage()
  const c = COPY[lang]

  const items = useMemo<StageItem[]>(() => {
    // Photos and videos come from the admin's hero list, in its order.
    const list: StageItem[] = slides.map((s) =>
      s.kind === "video"
        ? { kind: "video", id: s.id, src: s.src, poster: s.poster ?? null, position: s.objectPosition }
        : {
            kind: "image",
            id: s.id,
            src: s.src,
            alt: (lang === "en" ? s.altEn || s.altCs : s.altCs || s.altEn) || "",
            position: s.objectPosition,
          },
    )
    // Optional extra videos passed in by the page.
    videos.forEach((v) => list.push({ kind: "video", ...v }))
    return list
  }, [slides, videos, lang])

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)
  const [portrait, setPortrait] = useState<Record<string, boolean>>({})
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})
  const sectionRef = useRef<HTMLElement>(null)
  // Hidden admin entry: on the English page the last "r" of "Photographer" opens the login; on the Czech page the trailing dot does.
  const [adminOpen, setAdminOpen] = useState(false)
  const openAdminFromLetter = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("[data-admin-letter]")) setAdminOpen(true)
  }

  // On scroll the footage lags behind and slowly zooms in while the text drifts up and fades.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = sectionRef.current
        gsap.to(".hero-media", { yPercent: 22, scale: 1.1, ease: "none", scrollTrigger: { trigger, start: "top top", end: "bottom top", scrub: true } })
        gsap.to(".hero-copy", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger, start: "35% top", end: "bottom top", scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )
  const count = items.length

  const markSize = useCallback((id: string, w: number, h: number) => {
    if (!w || !h) return
    setPortrait((prev) => (prev[id] === h > w ? prev : { ...prev, [id]: h > w }))
  }, [])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true)
  }, [])

  // Advances on a timer that the pause button and the slide buttons reset.
  useEffect(() => {
    if (paused || count < 2) return
    const duration = items[index]?.kind === "video" ? VIDEO_MS : IMAGE_MS
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setProgress(p)
      if (p >= 1) setIndex((i) => (i + 1) % count)
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [index, paused, count, items])

  // Only the visible video plays. It restarts from the beginning only when its slide comes in,
  // never on the re-renders that the progress bar causes.
  const lastStarted = useRef<number | null>(null)
  useEffect(() => {
    items.forEach((item, i) => {
      if (item.kind !== "video") return
      const v = videoRefs.current[item.id]
      if (!v) return
      if (i === index && !paused) {
        // Browsers only autoplay muted video; set the property, not just the attribute.
        v.muted = true
        if (lastStarted.current !== index) {
          v.currentTime = 0
          lastStarted.current = index
        }
        if (v.paused) {
          const p = v.play()
          if (p) p.catch(() => v.addEventListener("canplay", () => v.play().catch(() => {}), { once: true }))
        }
      } else if (!v.paused) v.pause()
    })
    if (items[index]?.kind !== "video") lastStarted.current = null
  }, [index, paused, items])

  const go = (i: number) => {
    setProgress(0)
    setIndex(i)
  }

  return (
    <section ref={sectionRef} id="top" aria-label={c.title} className="relative flex min-h-[100svh] items-end overflow-hidden bg-black">
      <div className="hero-media absolute inset-0 will-change-transform" aria-hidden="true">
        {items.map((item, i) => {
          const active = i === index
          const isPortrait = portrait[item.id]
          return (
            <div
              key={item.id}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none ${
                active ? "opacity-100" : "opacity-0"
              }`}
            >
              {item.kind === "image" ? (
                <>
                  {isPortrait && (
                    <img
                      src={cloudinaryImageUrl(item.src, 400)}
                      alt=""
                      className="absolute inset-[-48px] h-[calc(100%+96px)] w-[calc(100%+96px)] object-cover blur-[36px] brightness-[.45]"
                    />
                  )}
                  <img
                    src={cloudinaryImageUrl(item.src, 1920, "auto:best")}
                    srcSet={srcSet(item.src)}
                    sizes={isPortrait ? "(min-width: 768px) 40vw, 100vw" : "100vw"}
                    alt={item.alt}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    loading={i < 2 ? "eager" : "lazy"}
                    onLoad={(e) => markSize(item.id, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                    style={{ objectPosition: item.position }}
                    className={
                      isPortrait
                        ? "absolute inset-y-0 right-0 h-full w-full object-cover md:right-[max(5vw,calc((100%-980px)/2))] md:w-auto md:aspect-[4/5] md:max-w-[50vw]"
                        : "absolute inset-0 h-full w-full object-cover"
                    }
                  />
                </>
              ) : (
                <>
                  {item.poster && (
                    <img
                      src={item.poster}
                      alt=""
                      className="absolute inset-[-48px] h-[calc(100%+96px)] w-[calc(100%+96px)] object-cover blur-[36px] brightness-[.45]"
                    />
                  )}
                  <video
                    ref={(el) => {
                      videoRefs.current[item.id] = el
                    }}
                    src={item.src}
                    poster={item.poster ?? undefined}
                    muted
                    loop
                    playsInline
                    preload={i < 3 ? "auto" : "metadata"}
                    onLoadedMetadata={(e) => markSize(item.id, e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
                    style={{ objectPosition: item.position }}
                    className={
                      isPortrait === false
                        ? "absolute inset-0 h-full w-full object-cover"
                        : "absolute inset-y-0 right-0 h-full w-full object-cover md:right-[max(5vw,calc((100%-980px)/2))] md:w-auto md:aspect-[9/16] md:max-w-[50vw]"
                    }
                  />
                </>
              )}
            </div>
          )
        })}
      </div>
      {/* Shade under the headline so it reads on bright photos: from the bottom everywhere, and from the left on wider screens. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.88)_0%,rgba(0,0,0,.45)_50%,rgba(0,0,0,.45)_100%)] md:bg-[linear-gradient(0deg,rgba(0,0,0,.8)_0%,rgba(0,0,0,.25)_48%,rgba(0,0,0,.4)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block bg-[linear-gradient(90deg,rgba(0,0,0,.72)_0%,rgba(0,0,0,.5)_35%,rgba(0,0,0,.18)_62%,rgba(0,0,0,0)_80%)]"
      />

      <div className="hero-copy page-col relative z-10 flex flex-col items-start gap-6 pb-8 pt-32">
        <SplitHeading
          as="h1"
          trigger="load"
          className="max-w-[12ch] font-serif text-[clamp(46px,7.2vw,112px)] font-light leading-[0.98] tracking-[-0.025em] text-balance text-[#EFEBE4]"
          onClick={lang === "en" ? openAdminFromLetter : undefined}
          trailing={
            lang === "en" ? (
              <AdminLoginDot open={adminOpen} onOpenChange={setAdminOpen} withTrigger={false} />
            ) : (
              <AdminLoginDot />
            )
          }
        >
          {lang === "en" ? (
            <>
              Photographe<span data-admin-letter="">r</span>{" "}&amp; videographer
            </>
          ) : (
            c.title
          )}
        </SplitHeading>
        <p className="max-w-[520px] text-[17px] leading-relaxed text-[#D9D4CC]">{c.sub}</p>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="#contact"
            className="inline-flex min-h-12 items-center rounded-full bg-[#EFEBE4] px-6 font-medium text-[#0A0A0A] transition-[transform,background-color] hover:-translate-y-px hover:bg-white active:translate-y-px"
          >
            {c.book}
          </a>
          <a
            href="#work"
            className="inline-flex min-h-12 items-center rounded-full border border-[#EFEBE4]/50 px-6 font-medium text-[#EFEBE4] transition-[transform,border-color] hover:-translate-y-px hover:border-[#EFEBE4] active:translate-y-px"
          >
            {c.work}
          </a>
        </div>

        <div className="mt-2 flex w-full flex-wrap items-center justify-between gap-4 border-t border-[#EFEBE4]/20 pt-4 text-sm text-[#CFC9C0]">
          <span className="hidden sm:inline">{c.fact}</span>
          {count > 1 && (
            <div className="flex items-center gap-1.5" role="group" aria-label={c.title}>
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={c.slide(i + 1, count)}
                  aria-current={i === index}
                  className="relative h-11 w-8 outline-none focus-visible:ring-1 focus-visible:ring-[#EFEBE4]/70"
                >
                  <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-[#EFEBE4]/30" />
                  <span
                    className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 bg-[#EFEBE4]"
                    style={{ width: i < index ? "100%" : i === index ? `${progress * 100}%` : "0%" }}
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? c.play : c.pause}
                className="ml-2 grid size-11 place-items-center rounded-full border border-[#EFEBE4]/40 outline-none focus-visible:ring-1 focus-visible:ring-[#EFEBE4]/70 text-[#EFEBE4] transition-colors hover:border-[#EFEBE4]"
              >
                {paused ? <Play className="ml-0.5 size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
