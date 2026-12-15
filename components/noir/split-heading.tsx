"use client"

import { useRef, type ElementType, type ReactNode } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

type SplitHeadingProps = {
  as?: ElementType
  children: ReactNode
  className?: string
  /** "load" plays once when the page opens (hero); "scroll" plays once when the heading enters the viewport. */
  trigger?: "load" | "scroll"
  /** Extra content after the words that must not be split (e.g. the hidden admin dot). */
  trailing?: ReactNode
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
}

/**
 * Heading whose words rise into place one by one (GSAP SplitText + ScrollTrigger).
 * Text is visible without JavaScript and for visitors who prefer reduced motion.
 */
export function SplitHeading({ as: Tag = "h2", children, className, trigger = "scroll", trailing, onClick }: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = textRef.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, {
          type: "words",
          mask: "words",
          // Section headings keep the tight mask that crops descenders (g, y, p) — a deliberate look.
          // The hero headline gets room below so its letters stay whole.
          wordsClass: trigger === "load" ? "split-word" : "split-cut",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 110,
              duration: trigger === "load" ? 1 : 0.8,
              ease: "power3.out",
              stagger: trigger === "load" ? 0.09 : 0.06,
              delay: trigger === "load" ? 0.15 : 0,
              scrollTrigger: trigger === "scroll" ? { trigger: ref.current, start: "top 85%", once: true } : undefined,
            }),
        })
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} onClick={onClick}>
      <span ref={textRef}>{children}</span>
      {trailing}
    </Tag>
  )
}
