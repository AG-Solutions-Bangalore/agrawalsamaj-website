import { useState } from 'react'
import { Camera } from 'lucide-react'
import { PageError, PageHero, PageLoading, SectionHeading } from '@/components/common'
import type { EventCategory } from '@/constants'
import { cn } from '@/lib/utils'
import { GalleryCard } from '../components/GalleryCard'
import { useGallery } from '../hooks/useGallery'
import type { GalleryFilter } from '../types'

const FILTER_TABS: Array<{ id: GalleryFilter; label: string }> = [
  { id: 'all', label: 'All Moments' },
  { id: 'samaj', label: 'Samaj Events' },
  { id: 'mahila', label: 'Mahila Mandal' },
]

export function GalleryPage() {
  const [filter, setFilter] = useState<GalleryFilter>('all')
  const category: EventCategory | undefined = filter === 'all' ? undefined : filter
  const { data, error, reload } = useGallery(category)

  if (error && !data) return <PageError message="Could not load photo gallery." onRetry={reload} />
  if (!data) return <PageLoading label="Loading photo gallery…" />

  return (
    <>
      <PageHero
        eyebrow="Community Moments"
        title="Photo Gallery"
        description="Highlights from cultural celebrations, Agra Seva initiatives, youth sports, and community gatherings across Karnataka."
      />

      <div className="ask-page-bg py-10 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter gallery by wing">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-semibold transition',
                  filter === tab.id
                    ? 'border-brand-800 bg-brand-800 text-cream-50 shadow-soft'
                    : 'border-gold-500/30 bg-white text-ink-soft hover:bg-cream-100',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <section>
            <SectionHeading
              title={`Captured Memories (${data.items.length})`}
              icon={<Camera className="size-4" />}
            />
            {data.items.length === 0 ? (
              <div className="rounded-2xl border border-gold-500/20 bg-white px-6 py-14 text-center shadow-soft">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream-100 text-brand-700">
                  <Camera className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-xl font-bold text-brand-900">No gallery photos available</p>
                <p className="mt-1.5 text-sm text-muted">
                  Photos from Samaj and Mahila Mandal events will appear here once added to the CRM.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((item) => (
                  <GalleryCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
