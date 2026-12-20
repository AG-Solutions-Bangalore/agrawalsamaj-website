import { SkeletonBlock } from './SkeletonBlock'

interface CrmTableSkeletonProps {
  rows?: number
  columns?: number
  showSearch?: boolean
  label?: string
}

/** Content-area skeleton for CRM member/family list tables. */
export function CrmTableSkeleton({
  rows = 8,
  columns = 7,
  showSearch = true,
  label = 'Loading records',
}: CrmTableSkeletonProps) {
  const columnIndexes = Array.from({ length: columns }, (_, index) => index)
  const rowIndexes = Array.from({ length: rows }, (_, index) => index)

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="rounded-2xl border border-brand-900/10 bg-white p-4 shadow-soft sm:p-5"
    >
      <span className="sr-only">{label}</span>

      {showSearch ? (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SkeletonBlock className="h-10 w-full rounded-xl sm:max-w-sm" />
          <SkeletonBlock className="h-4 w-20" />
        </div>
      ) : null}

      <div className="hidden overflow-hidden md:block">
        <table className="w-full min-w-[760px] text-left" aria-hidden="true">
          <thead>
            <tr className="border-b border-brand-900/10">
              {columnIndexes.map((index) => (
                <th key={index} className="px-3 py-3">
                  <SkeletonBlock className="h-2.5 w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowIndexes.map((row) => (
              <tr key={row} className="border-b border-brand-900/5 last:border-0">
                {columnIndexes.map((column) => (
                  <td key={column} className="px-3 py-3.5">
                    <SkeletonBlock
                      className={
                        column === 0
                          ? 'h-4 w-8'
                          : column === columns - 1
                            ? 'h-8 w-16 rounded-lg'
                            : 'h-4 w-full max-w-[140px]'
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:hidden" aria-hidden="true">
        {rowIndexes.slice(0, 5).map((row) => (
          <div
            key={row}
            className="rounded-xl border border-brand-900/10 bg-cream-50/60 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <SkeletonBlock className="h-4 w-32" />
              <SkeletonBlock className="h-7 w-16 rounded-lg" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-3/4" />
              <SkeletonBlock className="h-3.5 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
