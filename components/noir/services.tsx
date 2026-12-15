"use client"

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { CloudImage } from "@/components/cloud-image"
import { SplitHeading } from "@/components/noir/split-heading"
import { useLanguage } from "@/context/language-context"
import type { CategoryKey } from "@/lib/media"

const COPY = {
  en: {
    title: "Photography, video and content",
    items: [
      { key: "events", title: "Photography", body: "Events, conferences, food and weddings. Reportage from the first guest to the last dance." },
      { key: "video", title: "Video and reels", body: "Short vertical videos for Instagram and TikTok. I shoot, edit and deliver them with captions." },
      { key: "ugc", title: "Social media and UGC", body: "Profile management, graphics and creator content for brands, planned a month ahead." },
    ],
  },
  cs: {
    title: "Fotografie, video a obsah",
    items: [
      { key: "events", title: "Fotografie", body: "Eventy, konference, gastro a svatby. Reportáž od prvního hosta po poslední tanec." },
      { key: "video", title: "Video a reels", body: "Krátká videa na výšku pro Instagram a TikTok. Natočím, sestříhám a dodám s titulky." },
      { key: "ugc", title: "Sociální sítě a UGC", body: "Správa profilů, grafika a obsah od tvůrce pro značky, naplánovaný na měsíc dopředu." },
    ],
  },
} as const

gsap.registerPlugin(ScrollTrigger, useGSAP)

const FALLBACK: Record<string, string> = {
  events: "/images/cover-eventy.png",
  video: "/images/pillar-video.png",
  ugc: "/images/pillar-content.png",
}

/** Uses the category covers set in the admin, with the site's own images as fallback. */
export function Services({ covers }: { covers: Partial<Record<CategoryKey, string>> }) {
  const { lang } = useLanguage()
  const c = COPY[lang]
  const ref = useRef<HTMLElement>(null)

  // Each photo is uncovered from below, then drifts inside its frame while scrolling.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".svc-frame").forEach((frame, i) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0 0 0)" },
            { clipPath: "inset(0% 0 0 0)", duration: 1.1, delay: i * 0.12, ease: "power3.out", scrollTrigger: { trigger: frame, start: "top 88%", once: true } },
          )
          gsap.fromTo(
            frame.querySelector(".svc-inner"),
            { yPercent: 7 },
            { yPercent: -7, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } },
          )
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="services" className="scroll-mt-20 py-[clamp(80px,11vw,140px)]">
      <div className="mx-auto max-w-[1320px] px-[max(5vw,20px)]">
        <SplitHeading className="mb-10 font-serif text-[clamp(40px,5.4vw,76px)] font-light leading-none tracking-[-0.025em] text-[#EFEBE4]">
          {c.title}
        </SplitHeading>
        <div className="grid gap-5 md:grid-cols-3">
          {c.items.map((item) => (
            <article key={item.key} className="group flex flex-col gap-4">
              <div className="svc-frame relative aspect-[3/2] overflow-hidden rounded-[4px] bg-[#141312] md:aspect-[4/5]">
                <div className="svc-inner absolute inset-x-0 -top-[10%] h-[120%]">
                <CloudImage
                  src={covers[item.key as CategoryKey] ?? FALLBACK[item.key]}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                />
                </div>
              </div>
              <h3 className="text-[22px] font-semibold text-[#EFEBE4]">{item.title}</h3>
              <p className="text-[#A39E96]">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
