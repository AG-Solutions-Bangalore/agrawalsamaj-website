import { CrmHeaderSkeleton } from './CrmHeaderSkeleton'
import { SkeletonBlock } from './SkeletonBlock'

interface CrmDetailSkeletonProps {
  withHeader?: boolean
  label?: string
}

/** Full-page skeleton for CRM member view and print detail pages. */
export function CrmDetailSkeleton({
  withHeader = true,
  label = 'Loading member details',
}: CrmDetailSkeletonProps) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>

      {withHeader ? <CrmHeaderSkeleton withBack withActions /> : null}

      <div
        className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]"
        aria-hidden="true"
      >
        <aside className="space-y-4">
          <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft">
            <SkeletonBlock className="mx-auto size-28 rounded-2xl" />
            <SkeletonBlock className="mx-auto mt-4 h-5 w-36" />
            <SkeletonBlock className="mx-auto mt-2 h-3.5 w-24" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between gap-3">
                  <SkeletonBlock className="h-3.5 w-20" />
                  <SkeletonBlock className="h-3.5 w-24" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft">
            <SkeletonBlock className="h-4 w-28" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <SkeletonBlock className="aspect-square rounded-xl" />
              <SkeletonBlock className="aspect-square rounded-xl" />
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, section) => (
            <div
              key={section}
              className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft sm:p-6"
            >
              <div className="flex items-center gap-2.5">
                <SkeletonBlock className="size-9 rounded-xl" />
                <SkeletonBlock className="h-5 w-40" />
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, field) => (
                  <div key={field} className="space-y-2">
                    <SkeletonBlock className="h-3 w-20" />
                    <SkeletonBlock className="h-4 w-full max-w-[180px]" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
