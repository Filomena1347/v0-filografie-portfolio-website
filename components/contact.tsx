"use client"

import { useState } from "react"
import { useLanguage } from "@/context/language-context"
import { SplitHeading } from "@/components/noir/split-heading"

const field =
  "min-h-[50px] rounded-md border border-border bg-card px-3.5 text-base text-foreground placeholder:text-foreground/40 focus:border-foreground focus:outline-none"

export function Contact() {
  const { t } = useLanguage()
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus("sending")
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error("failed")
      setStatus("success")
      form.reset()
    } catch {
      setStatus("error")
    }
  }

  return (
    <section id="contact" className="scroll-mt-20 py-[clamp(80px,11vw,140px)]">
      <div className="mx-auto grid max-w-[1320px] gap-[clamp(32px,6vw,96px)] px-[max(5vw,20px)] md:grid-cols-[1fr_1.1fr]">
        <div>
          <SplitHeading className="font-serif text-[clamp(40px,5.4vw,76px)] font-light leading-none tracking-[-0.025em] text-foreground">
            {t.contact_title}
          </SplitHeading>
          <p className="mt-6 max-w-[420px] text-muted-foreground">{t.contact_desc}</p>
          <ul className="mt-8 grid gap-2.5 text-[19px]">
            <li>
              <a href="mailto:info@filography.cz" className="underline-offset-4 hover:underline">
                info@filography.cz
              </a>
            </li>
            <li>
              <a href="https://wa.me/420604889980" target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                WhatsApp +420 604 889 980
              </a>
            </li>
            <li>
              <a href="https://www.instagram.com/filografka/" target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                Instagram @filografka
              </a>
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="grid content-start gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium text-[#CFC9C0]">
            {t.contact_name}
            <input name="name" required autoComplete="name" className={field} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-[#CFC9C0]">
            {t.contact_email}
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-[#CFC9C0] sm:col-span-2">
            {t.contact_message}
            <textarea name="message" required rows={5} className={`${field} resize-y py-3`} />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-7 font-medium text-primary-foreground transition-[transform,background-color] hover:-translate-y-px hover:bg-white disabled:opacity-60 sm:w-auto"
            >
              {status === "sending" ? t.contact_sending : t.contact_send}
            </button>
            <p role="status" aria-live="polite" className="mt-3 text-sm">
              {status === "success" && <span className="text-foreground">{t.contact_success}</span>}
              {status === "error" && <span className="text-destructive">{t.contact_error}</span>}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
