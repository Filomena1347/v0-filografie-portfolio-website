"use client"

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { useLanguage } from "@/context/language-context"

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ROWS = {
  en: [
    ["Events", "Weddings", "Food", "Video", "Portraits"],
    ["Reels", "Conferences", "Trade fairs", "Concerts", "Brands"],
  ],
  cs: [
    ["Eventy", "Svatby", "Gastro", "Video", "Portréty"],
    ["Reels", "Konference", "Veletrhy", "Koncerty", "Značky"],
  ],
} as const

function Row({ words }: { words: readonly string[] }) {
  const all = [...words, ...words]
  return (
    <span className="flex-none">
      {all.map((w, i) => (
        <span key={i}>
          {i % 2 ? <i>{w}</i> : w} ·{" "}
        </span>
      ))}
    </span>
  )
}

/** Two lines of trade words that slide in opposite directions as the page scrolls. */
export function CategoryMarquee() {
  const { lang } = useLanguage()
  const [a, b] = ROWS[lang]
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 }
        gsap.fromTo(".row-a", { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: st })
        gsap.fromTo(".row-b", { xPercent: -28 }, { xPercent: 0, ease: "none", scrollTrigger: { ...st } })
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [lang] },
  )

  const row =
    "flex whitespace-nowrap font-serif text-[clamp(56px,9vw,150px)] font-light leading-[1.05] tracking-[-0.03em] will-change-transform"

  return (
    <section ref={ref} aria-label={a.join(", ")} className="overflow-hidden border-b border-border py-[clamp(48px,7vw,96px)]">
      <div aria-hidden="true" className={`row-a ${row} text-foreground`}>
        <Row words={a} />
      </div>
      <div
        aria-hidden="true"
        className={`row-b ${row} text-transparent [-webkit-text-stroke:1px_rgba(239,235,228,0.55)]`}
      >
        <Row words={b} />
      </div>
    </section>
  )
}
