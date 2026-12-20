import { SkeletonBlock } from './SkeletonBlock'

interface CrmHeaderSkeletonProps {
  withActions?: boolean
  withBack?: boolean
}

/** Skeleton mirror of `CrmPageHeader` for full-page loaders. */
export function CrmHeaderSkeleton({
  withActions = true,
  withBack = false,
}: CrmHeaderSkeletonProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0 flex-1">
        {withBack ? <SkeletonBlock className="mb-2 h-3 w-20" /> : null}
        <SkeletonBlock className="h-7 w-44 sm:h-8 sm:w-56" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-md" />
      </div>
      {withActions ? (
        <div className="flex flex-wrap items-center gap-2">
          <SkeletonBlock className="h-9 w-24 rounded-xl" />
          <SkeletonBlock className="h-9 w-28 rounded-xl" />
        </div>
      ) : null}
    </div>
  )
}
