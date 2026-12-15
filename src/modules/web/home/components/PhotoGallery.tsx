import { Link } from 'react-router-dom'
import { ArrowRight, Camera } from 'lucide-react'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { ROUTES } from '@/constants'
import type { GalleryPreview } from '../types'

interface PhotoGalleryProps {
  items: GalleryPreview[]
}

export function PhotoGallery({ items }: PhotoGalleryProps) {
  return (
    <section>
      <SectionHeading
        title="Recent Photo Gallery"
        icon={<Camera className="size-4" />}
        action={<ViewAllLink to={ROUTES.gallery}>View More Photos</ViewAllLink>}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {items.slice(0, 4).map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-900 shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="size-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="relative flex size-full items-end overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
                <span className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full border border-gold-400/25" aria-hidden="true" />
                <span className="pointer-events-none absolute -bottom-8 -left-8 size-28 rounded-full border border-gold-400/20" aria-hidden="true" />
                <Camera className="absolute left-3 top-3 size-6 text-gold-300/80 sm:size-7" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/10 to-transparent" />
            <span className="absolute bottom-3 left-3 right-3 font-display text-[13px] font-semibold leading-tight text-cream-50 sm:text-sm">
              {item.title}
            </span>
          </Link>
        ))}
        <Link
          to={ROUTES.gallery}
          className="group relative col-span-2 flex aspect-[4/1] flex-row items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-center text-cream-50 shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 sm:aspect-[5/1] lg:col-span-1 lg:aspect-[4/3] lg:flex-col lg:gap-0"
        >
          <span className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full border border-gold-400/25" aria-hidden="true" />
          <span className="pointer-events-none absolute -bottom-10 -left-10 size-32 rounded-full border border-gold-400/20" aria-hidden="true" />
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-gold-500 text-brand-950 transition group-hover:scale-110">
            <ArrowRight className="size-5" />
          </span>
          <span className="relative font-display text-base font-semibold sm:text-lg lg:mt-2 lg:text-base">More Photos</span>
        </Link>
      </div>
    </section>
  )
}
