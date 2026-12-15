"use client"

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"
import { useLanguage } from "@/context/language-context"

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const COPY = {
  en: {
    lead: "Edited photos from your event,",
    em: "the same evening.",
    side: "My camera and laptop come with me. I send a selection of edited photos during the event or right after, ready for Instagram.",
  },
  cs: {
    lead: "Fotky z akce máte",
    em: "ještě týž večer.",
    side: "Foťák i notebook mám s sebou. Výběr upravených fotek posílám během akce nebo hned po ní, připravený rovnou na Instagram.",
  },
} as const

/** The page's one moment: the sentence lights up word by word as it scrolls through the screen. */
export function Moment() {
  const { lang } = useLanguage()
  const c = COPY[lang]
  const ref = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, { type: "words" })
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } },
        )
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { dependencies: [lang] },
  )

  return (
    <section aria-label={c.em} className="border-y border-[#2A2826] py-[clamp(100px,16vw,220px)]">
      <div className="mx-auto max-w-[1320px] px-[max(5vw,20px)]">
        <p
          ref={ref}
          key={lang}
          className="max-w-[15ch] font-serif text-[clamp(44px,7.6vw,120px)] font-light leading-none tracking-[-0.03em] text-[#EFEBE4]"
        >
          {c.lead} <em>{c.em}</em>
        </p>
        <p className="ml-auto mt-8 max-w-[340px] text-[#A39E96]">{c.side}</p>
      </div>
    </section>
  )
}
