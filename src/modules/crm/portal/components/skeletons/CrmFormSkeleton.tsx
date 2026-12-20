import { CrmHeaderSkeleton } from './CrmHeaderSkeleton'
import { SkeletonBlock } from './SkeletonBlock'

interface CrmFormSkeletonProps {
  withHeader?: boolean
  withActions?: boolean
  withMedia?: boolean
  sections?: number
  fieldsPerSection?: number
  label?: string
}

/** Full-page skeleton for CRM profile, member, family, blog, FAQ and MID forms. */
export function CrmFormSkeleton({
  withHeader = true,
  withActions = true,
  withMedia = false,
  sections = 3,
  fieldsPerSection = 6,
  label = 'Loading form',
}: CrmFormSkeletonProps) {
  const sectionIndexes = Array.from({ length: sections }, (_, index) => index)

  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>

      {withHeader ? <CrmHeaderSkeleton withActions={withActions} /> : null}

      <div className="space-y-6" aria-hidden="true">
        {withMedia ? (
          <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-card sm:p-6">
            <SkeletonBlock className="h-5 w-36" />
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-4 rounded-xl border border-brand-900/10 bg-cream-50/60 p-4"
                >
                  <SkeletonBlock className="size-24 shrink-0 rounded-2xl" />
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <SkeletonBlock className="h-4 w-28" />
                    <SkeletonBlock className="h-3 w-40" />
                    <SkeletonBlock className="h-9 w-32 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {sectionIndexes.map((section) => (
          <div
            key={section}
            className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-card sm:p-6"
          >
            <div className="flex items-center gap-2.5">
              <SkeletonBlock className="size-9 rounded-xl" />
              <SkeletonBlock className="h-5 w-40" />
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {Array.from({ length: fieldsPerSection }).map((_, field) => (
                <div key={field} className="space-y-2">
                  <SkeletonBlock className="h-3 w-24" />
                  <SkeletonBlock className="h-11 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end gap-3">
          <SkeletonBlock className="h-10 w-24 rounded-xl" />
          <SkeletonBlock className="h-10 w-32 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
