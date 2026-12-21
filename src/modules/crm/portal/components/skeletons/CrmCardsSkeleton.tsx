import { cn } from '@/lib/utils'
import { SkeletonBlock } from './SkeletonBlock'

type CrmCardsVariant = 'events' | 'content'

interface CrmCardsSkeletonProps {
  count?: number
  variant?: CrmCardsVariant
  label?: string
}

/** Content-area skeleton for CRM event and website-content card grids. */
export function CrmCardsSkeleton({
  count = 6,
  variant = 'content',
  label = 'Loading content',
}: CrmCardsSkeletonProps) {
  const cards = Array.from({ length: count }, (_, index) => index)

  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div
        className={cn(
          'grid',
          variant === 'events' ? 'gap-5 sm:grid-cols-2 xl:grid-cols-3' : 'gap-4 md:grid-cols-2 xl:grid-cols-3',
        )}
        aria-hidden="true"
      >
        {cards.map((card) => (
          <div
            key={card}
            className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-soft"
          >
            <SkeletonBlock
              className={cn(
                'w-full rounded-none',
                variant === 'events' ? 'h-44' : 'aspect-[16/9]',
              )}
            />

            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <SkeletonBlock className="h-5 w-16 rounded-full" />
                {variant === 'content' ? (
                  <SkeletonBlock className="h-5 w-14 rounded-full" />
                ) : null}
              </div>

              <SkeletonBlock className="mt-3 h-5 w-4/5" />
              <SkeletonBlock className="mt-2 h-4 w-full" />
              <SkeletonBlock className="mt-2 h-4 w-2/3" />

              <div className="mt-4 space-y-2">
                <SkeletonBlock className="h-3.5 w-1/2" />
                <SkeletonBlock className="h-3.5 w-2/5" />
              </div>

              {variant === 'content' ? (
                <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-black/[0.04] pt-4">
                  <SkeletonBlock className="h-8 w-16 rounded-lg" />
                  <SkeletonBlock className="h-8 w-20 rounded-lg" />
                  <SkeletonBlock className="h-8 w-16 rounded-lg" />
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
