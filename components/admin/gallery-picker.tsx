"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import { Play } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cloudinaryImageUrl } from "@/lib/cloudinary-url"
import { CATEGORY_KEYS, CATEGORY_LABELS, HIDDEN_CATEGORIES, groupGalleries } from "@/lib/media"
import type { CategoryKey, MediaItem } from "@/lib/media"

async function fetchItems(url: string): Promise<MediaItem[]> {
  const res = await fetch(url, { cache: "no-store" })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`)
  return data.items
}

type GalleryPickerProps = {
  open: boolean
  title: string
  onClose: () => void
  onPick: (item: MediaItem) => void | Promise<void>
}

/** Lets the owner choose a photo or video that is already in one of the galleries. */
export function GalleryPicker({ open, title, onClose, onPick }: GalleryPickerProps) {
  const { data, error, isLoading } = useSWR(open ? "/api/admin/media?view=all" : null, fetchItems, {
    revalidateOnFocus: false,
  })
  const [category, setCategory] = useState<"all" | CategoryKey>("all")
  const [busyId, setBusyId] = useState<string | null>(null)

  const groups = useMemo(() => groupGalleries(data ?? []), [data])
  const tabs = CATEGORY_KEYS.filter((k) => !HIDDEN_CATEGORIES.includes(k) && (groups[k]?.length ?? 0) > 0)
  const items = category === "all" ? (data ?? []) : (groups[category] ?? [])

  async function pick(item: MediaItem) {
    setBusyId(item.id)
    try {
      await onPick(item)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[88vh] max-w-4xl overflow-hidden border-border bg-card p-0 sm:rounded-xl">
        <div className="border-b border-border p-5">
          <DialogTitle className="font-serif text-xl font-normal text-foreground">{title}</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-foreground/50">
            Klikněte na fotku nebo video z galerie. Do úvodu se přidá hned, v galerii zůstane beze změny.
          </DialogDescription>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(["all", ...tabs] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                aria-pressed={category === key}
                className={`min-h-9 rounded-full border px-3.5 text-sm transition-colors ${
                  category === key
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-foreground/70 hover:border-foreground/40"
                }`}
              >
                {key === "all" ? "Vše" : CATEGORY_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-5">
          {isLoading ? (
            <p className="py-10 text-center text-foreground/50">Načítám galerii…</p>
          ) : error ? (
            <p role="alert" className="py-10 text-center text-destructive">
              Galerii se nepodařilo načíst: {(error as Error).message}
            </p>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-foreground/50">V této kategorii nic není.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => pick(item)}
                    disabled={busyId !== null}
                    aria-label={`${item.type === "video" ? "Video" : "Fotka"}${item.title ? `: ${item.title}` : ""}`}
                    className="group relative block aspect-[4/5] w-full overflow-hidden rounded-md bg-muted outline-none ring-primary focus-visible:ring-2 disabled:opacity-50"
                  >
                    {item.type === "video" ? (
                      item.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.thumbnail_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <video src={item.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                      )
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cloudinaryImageUrl(item.url, 320)}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    )}
                    {item.type === "video" && (
                      <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-[11px] text-foreground">
                        <Play className="size-3 fill-current" /> Video
                      </span>
                    )}
                    {busyId === item.id && (
                      <span className="absolute inset-0 flex items-center justify-center bg-background/70 text-xs text-foreground">
                        Ukládám…
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
