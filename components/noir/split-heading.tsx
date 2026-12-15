"use client"

import { Children, Fragment, isValidElement, useRef, type ElementType, type ReactNode } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

type SplitHeadingProps = {
  as?: ElementType
  /** Plain text, or a fragment of text and inline elements (e.g. the hidden admin letter). */
  children: ReactNode
  className?: string
  /** "load" plays once when the page opens (hero); "scroll" plays once when the heading enters the viewport. */
  trigger?: "load" | "scroll"
  /** Extra content after the words (e.g. the admin dialog). */
  trailing?: ReactNode
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
}

/** Turns children into words: strings split on spaces, inline elements stick to the text around them. */
function toWords(children: ReactNode): ReactNode[][] {
  const words: ReactNode[][] = [[]]
  const flat = Children.toArray(children).flatMap((c) =>
    isValidElement(c) && c.type === Fragment ? Children.toArray((c.props as { children?: ReactNode }).children) : [c],
  )
  flat.forEach((node) => {
    if (typeof node === "string" || typeof node === "number") {
      String(node)
        .split(/(\s+)/)
        .forEach((part) => {
          if (/^\s+$/.test(part)) words.push([])
          else if (part) words[words.length - 1].push(part)
        })
    } else words[words.length - 1].push(node)
  })
  return words.filter((w) => w.length > 0)
}

/**
 * Heading set word by word in tight masks. The masks crop the descenders of g, y and p
 * (a deliberate look that stays even without animation); the words then rise into place
 * one by one with GSAP when motion is allowed.
 */
export function SplitHeading({ as: Tag = "h2", children, className, trigger = "scroll", trailing, onClick }: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null)
  const words = toWords(children)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".sh-word", {
          yPercent: 110,
          duration: trigger === "load" ? 1 : 0.8,
          ease: "power3.out",
          stagger: trigger === "load" ? 0.09 : 0.06,
          delay: trigger === "load" ? 0.15 : 0,
          scrollTrigger: trigger === "scroll" ? { trigger: ref.current, start: "top 85%", once: true } : undefined,
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} onClick={onClick}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sh-mask">
            <span className="sh-word">{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
      {trailing}
    </Tag>
  )
}
