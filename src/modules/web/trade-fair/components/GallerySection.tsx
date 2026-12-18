import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { Modal } from '@/components/ui'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import type { TradeFairPageData } from '../types'
import { ActionPill } from './ActionPill'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface GallerySectionProps {
  content: TradeFairPageData
}

/** Photo mosaic of 2025 fair moments with an interactive lightbox. */
export function GallerySection({ content }: GallerySectionProps) {
  const { gallery } = content
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const lightboxImageRef = useRef<HTMLImageElement>(null)

  const bentoTiles = gallery.items.slice(1, 7)
  const active = activeIndex !== null ? gallery.items[activeIndex] : null

  // Softly cross-fade the lightbox photo whenever the selection changes.
  useGSAP(() => {
    const node = lightboxImageRef.current
    if (!node || activeIndex === null || prefersReducedMotion()) return
    gsap.fromTo(
      node,
      { autoAlpha: 0, scale: 0.985 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    )
  }, { dependencies: [activeIndex], revertOnUpdate: true })

  function step(delta: number) {
    setActiveIndex((current) => {
      if (current === null) return current
      const total = gallery.items.length
      return (current + delta + total) % total
    })
  }

  return (
    <section
      id="gallery"
      className="scroll-mt-[86px] bg-white py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Event"
          accentTitle="gallery"
          description={gallery.subtitle}
        />

        <Reveal stagger="button">
          <div className="rounded-3xl bg-[#f4efe7] p-2.5 sm:p-3">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.06fr_1.44fr]">
              {/* Left Featured Large Tile */}
              <button
                type="button"
                onClick={() => setActiveIndex(0)}
                aria-label={`Open gallery highlights: ${gallery.featured.caption}`}
                className="group relative block min-h-[240px] w-full overflow-hidden rounded-2xl bg-atf-ivory text-left lg:h-full"
              >
                <img
                  src={gallery.featured.image}
                  alt={gallery.featured.alt}
                  width={756}
                  height={372}
                  loading="lazy"
                  decoding="async"
                  className="atf-zoom size-full object-cover"
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-atf-navy/80 via-atf-navy/10 to-transparent"
                  aria-hidden="true"
                />
                <span
                  className="glass-border atf-pop absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-atf-navy/75 text-white backdrop-blur transition-colors duration-300 group-hover:bg-atf-saffron"
                  aria-hidden="true"
                >
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
                <span className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                  <span className="font-sans text-lg font-medium leading-tight tracking-[-0.02em] text-white">
                    {gallery.featured.caption}
                  </span>
                  <span className="text-[11px] font-medium text-white/80">
                    {gallery.items.length} photos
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
                    className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-atf-ivory text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={756}
                      height={372}
                      loading="lazy"
                      decoding="async"
                      className="atf-zoom size-full object-cover"
                    />
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-atf-navy/80 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute inset-x-2.5 bottom-2 line-clamp-1 text-[11px] font-medium text-white">
                      {item.caption}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Gallery actions */}
        <Reveal delay={120} className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ActionPill
            label="View photo gallery"
            onClick={() => setActiveIndex(0)}
            variant="glass"
          />

          <a
            href={content.links.galleryDrive}
            target="_blank"
            rel="noreferrer"
            className="atf-rise-sm inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-atf-navy ring-1 ring-inset ring-atf-navy/20 transition-colors hover:ring-atf-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2"
          >
            Watch videos &amp; full album
          </a>
        </Reveal>
      </div>

      {/* Lightbox Modal across all photos */}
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
              ref={lightboxImageRef}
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
                      ? 'h-12 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-atf-saffron ring-offset-1'
                      : 'h-12 w-16 shrink-0 overflow-hidden rounded-xl opacity-65 transition-opacity hover:opacity-100'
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

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => step(-1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#f4efe7] px-4 text-xs font-medium text-atf-navy transition-colors hover:bg-atf-navy hover:text-white"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </button>
              <a
                href={content.links.galleryDrive}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-atf-saffron-dark hover:underline"
              >
                Open full 2025 Google Drive archive →
              </a>
              <button
                type="button"
                onClick={() => step(1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#f4efe7] px-4 text-xs font-medium text-atf-navy transition-colors hover:bg-atf-navy hover:text-white"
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
