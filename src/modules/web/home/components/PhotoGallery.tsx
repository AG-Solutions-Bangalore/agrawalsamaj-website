import { Link } from 'react-router-dom'
import { ArrowRight, Camera } from 'lucide-react'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { ROUTES } from '@/constants'
import { cn } from '@/lib/utils'
import type { GalleryPreview } from '../types'

interface PhotoGalleryProps {
  items: GalleryPreview[]
}

export function PhotoGallery({ items }: PhotoGalleryProps) {
  if (items.length === 0) return null

  const leadItems = items.slice(0, 4)
  const backdropImage = leadItems[3]?.image ?? leadItems[0]?.image

  return (
    <section>
      <SectionHeading
        title="Recent Photo Gallery"
        icon={<Camera className="size-4" />}
        action={<ViewAllLink to={ROUTES.gallery} compact>View More Photos</ViewAllLink>}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {leadItems.map((item, index) => (
          <Link
            key={item.id}
            to={item.to}
            className={cn(
              'group relative overflow-hidden rounded-2xl border border-gold-500/20 bg-brand-900 shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2',
              index === 0
                ? 'col-span-2 aspect-[16/10] lg:col-span-1 lg:aspect-[4/3]'
                : 'aspect-[4/3]',
            )}
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.imageAlt ?? item.title}
                title={item.title}
                width={1152}
                height={864}
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-center transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="relative flex size-full items-end overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
                <Camera className="absolute left-3 top-3 size-6 text-gold-300/80" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />
            <span
              className={cn(
                'absolute bottom-3 left-3 right-3 font-display font-semibold leading-tight text-cream-50',
                index === 0 ? 'text-sm sm:text-base lg:text-sm' : 'text-[13px] sm:text-sm',
              )}
            >
              {item.title}
            </span>
          </Link>
        ))}
        <Link
          to={ROUTES.gallery}
          className="group relative flex aspect-[4/3] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border border-gold-500/25 bg-brand-900 p-3.5 text-center text-cream-50 shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
        >
          {backdropImage ? (
            <img
              src={backdropImage}
              alt=""
              width={1152}
              height={864}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full scale-105 object-cover blur-[2px] transition duration-500 group-hover:scale-110"
              aria-hidden="true"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-900/65 to-brand-900/55" />
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-cream-50 text-brand-800 shadow-card transition group-hover:scale-110">
            <ArrowRight className="size-5" />
          </span>
          <span className="relative inline-flex items-center gap-1.5 font-display text-sm font-semibold text-cream-50">
            More Photos <ArrowRight className="hidden size-3.5 lg:inline" />
          </span>
        </Link>
      </div>
    </section>
  )
}
