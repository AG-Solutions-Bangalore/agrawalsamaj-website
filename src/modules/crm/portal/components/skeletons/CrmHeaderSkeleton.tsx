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
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        {withBack ? <SkeletonBlock className="mb-3 h-6 w-24 rounded-full" /> : null}
        <SkeletonBlock className="h-8 w-44 sm:h-9 sm:w-56" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-md" />
      </div>
      {withActions ? (
        <div className="flex flex-wrap items-center gap-2">
          <SkeletonBlock className="h-10 w-24 rounded-full" />
          <SkeletonBlock className="h-10 w-28 rounded-full" />
        </div>
      ) : null}
    </div>
  )
}
