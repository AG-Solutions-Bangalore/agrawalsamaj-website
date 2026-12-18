import { useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Image as ImageIcon, Play } from 'lucide-react'
import { Modal } from '@/components/ui'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface GallerySectionProps {
  content: TradeFairPageData
}

/**
 * Asymmetric bento photo mosaic of authentic 2025 Trade Fair moments with interactive lightbox
 * and Drive Album/Video action buttons, matching Reference Image 2.
 */
export function GallerySection({ content }: GallerySectionProps) {
  const { gallery } = content
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const bentoTiles = gallery.items.slice(1, 7)
  const active = activeIndex !== null ? gallery.items[activeIndex] : null

  function step(delta: number) {
    setActiveIndex((current) => {
      if (current === null) return current
      const total = gallery.items.length
      return (current + delta + total) % total
    })
  }

  return (
    <section id="gallery" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionIntro
          eyebrow={gallery.eyebrow}
          title="Event"
          accentTitle="Gallery"
          description={gallery.subtitle}
        />

        <Reveal>
          <div className="rounded-3xl border border-[#eedfce] bg-[#fffcf8] p-3.5 shadow-[0_18px_45px_-28px_rgba(16,29,63,0.18)] sm:p-4">
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1.06fr_1.44fr]">
              {/* Left Featured Large Tile */}
              <button
                type="button"
                onClick={() => setActiveIndex(0)}
                aria-label={`Open gallery highlights: ${gallery.featured.caption}`}
                className="group relative block min-h-[240px] w-full overflow-hidden rounded-2xl border border-[#f2dfd0] bg-atf-ivory text-left lg:h-full"
              >
                <img
                  src={gallery.featured.image}
                  alt={gallery.featured.alt}
                  width={756}
                  height={372}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-atf-navy/80 via-atf-navy/15 to-transparent"
                  aria-hidden="true"
                />
                <span
                  className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white/85 bg-atf-navy/70 text-white shadow-lg backdrop-blur transition duration-300 group-hover:scale-110 group-hover:bg-atf-saffron"
                  aria-hidden="true"
                >
                  <Play className="ml-0.5 size-6 fill-current" />
                </span>
                <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="font-sans text-base font-extrabold text-white sm:text-lg">
                    {gallery.featured.caption}
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-atf-navy">
                    {gallery.items.length} Photos
                  </span>
                </span>
              </button>

              {/* Right 3x2 Mosaic Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {bentoTiles.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx + 1)}
                    aria-label={`View photo: ${item.caption}`}
                    className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#f2dfd0] bg-atf-ivory text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={756}
                      height={372}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-atf-navy/80 via-transparent to-transparent opacity-80 transition group-hover:opacity-95"
                      aria-hidden="true"
                    />
                    <span className="absolute inset-x-2.5 bottom-2 line-clamp-1 text-[11px] font-semibold text-white">
                      {item.caption}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Action Pills below gallery matching Reference Image 2 */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="atf-shine relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#ea5a13] to-[#f48224] px-6 text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(234,90,19,0.9)] transition hover:-translate-y-0.5"
          >
            <ImageIcon className="size-4" aria-hidden="true" />
            View Photo Gallery
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>

          <a
            href={content.links.galleryDrive}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-atf-saffron/45 bg-white px-6 text-sm font-bold text-atf-navy shadow-sm transition hover:-translate-y-0.5 hover:border-atf-saffron hover:bg-[#fffaf4]"
          >
            <Play className="size-4 text-atf-saffron" aria-hidden="true" />
            Watch Videos & Full Album
            <ArrowRight className="size-4 text-atf-saffron" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Lightbox Modal across all 10 authentic 2025 photos */}
      <Modal
        open={activeIndex !== null}
        onClose={() => setActiveIndex(null)}
        title={active ? active.caption : ''}
        description={
          activeIndex !== null
            ? `${gallery.eyebrow} • Photo ${activeIndex + 1} of ${gallery.items.length}`
            : undefined
        }
        size="lg"
      >
        {active ? (
          <div>
            <img
              src={active.image}
              alt={active.alt}
              width={800}
              height={450}
              className="max-h-[55vh] w-full rounded-2xl bg-atf-ivory object-contain"
            />

            <div className="atf-no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
              {gallery.items.map((thumb, idx) => (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select photo ${idx + 1}: ${thumb.caption}`}
                  className={
                    idx === activeIndex
                      ? 'h-12 w-16 shrink-0 overflow-hidden rounded-lg ring-2 ring-atf-saffron ring-offset-1'
                      : 'h-12 w-16 shrink-0 overflow-hidden rounded-lg opacity-65 transition hover:opacity-100'
                  }
                >
                  <img
                    src={thumb.image}
                    alt=""
                    width={96}
                    height={72}
                    loading="eager"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => step(-1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-atf-line px-4 text-xs font-bold text-atf-navy transition hover:bg-atf-ivory"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </button>
              <a
                href={content.links.galleryDrive}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-atf-saffron hover:underline"
              >
                Open Full 2025 Google Drive Archive →
              </a>
              <button
                type="button"
                onClick={() => step(1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-atf-line px-4 text-xs font-bold text-atf-navy transition hover:bg-atf-ivory"
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}
