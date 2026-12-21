import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface CrmPageHeaderProps {
  title: string
  description?: string
  backTo?: string
  backLabel?: string
  actions?: ReactNode
}

export function CrmPageHeader({
  title,
  description,
  backTo,
  backLabel = 'Back',
  actions,
}: CrmPageHeaderProps) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {backTo ? (
          <Link
            to={backTo}
            className="mb-2.5 inline-flex items-center gap-1 rounded-full border border-black/[0.07] bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-600 shadow-sm transition hover:border-stone-300 hover:text-stone-900"
          >
            <ChevronLeft className="size-3.5" /> {backLabel}
          </Link>
        ) : null}
        <h1 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] text-stone-900 sm:text-[32px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-500">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 max-sm:w-full max-sm:[&>*]:grow">
          {actions}
        </div>
      ) : null}
    </div>
  )
}

export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6',
        className,
      )}
    >
      <div className="mb-5">
        <h2 className="font-display text-[17px] font-semibold text-stone-900">{title}</h2>
        {description ? (
          <p className="mt-1 text-[13px] leading-relaxed text-stone-500">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  )
}
