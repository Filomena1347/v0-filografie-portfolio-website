"use client"

import { CloudImage } from "@/components/cloud-image"
import { SplitHeading } from "@/components/noir/split-heading"
import { useLanguage } from "@/context/language-context"
import type { MediaItem } from "@/lib/media"

export function About({ photo }: { photo: MediaItem | null }) {
  const { t } = useLanguage()

  return (
    <section id="about" className="scroll-mt-20 bg-secondary py-[clamp(80px,11vw,140px)]">
      <div className="mx-auto grid max-w-[1320px] items-center gap-[clamp(32px,6vw,96px)] px-[max(5vw,20px)] md:grid-cols-[5fr_6fr]">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-card">
          <CloudImage
            src={photo?.url || "/images/filomena.jpg"}
            alt={photo?.title ?? "Filoména"}
            fill
            sizes="(max-width: 768px) 100vw, 42vw"
            maxWidth={1200}
            className="object-cover"
          />
        </div>

        <div>
          <SplitHeading className="font-serif text-[clamp(36px,4.6vw,64px)] font-light leading-[1.02] tracking-[-0.025em] text-balance text-foreground">
            {t.about_title}
          </SplitHeading>
          <div className="mt-7 flex max-w-xl flex-col gap-4 text-[17px] leading-relaxed text-[#CFC9C0] text-pretty">
            {t.about_bio.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a
            href="#contact"
            className="mt-8 inline-flex min-h-12 items-center rounded-full border border-foreground/50 px-6 font-medium text-foreground transition-[transform,border-color] hover:-translate-y-px hover:border-foreground"
          >
            {t.nav_cta}
          </a>
        </div>
      </div>
    </section>
  )
}
