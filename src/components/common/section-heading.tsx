import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  title: string
  eyebrow?: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  className?: string
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  icon,
  action,
  align = 'left',
  tone = 'dark',
  className,
}: SectionHeadingProps) {
  const isLight = tone === 'light'
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between',
        centered && 'sm:flex-col sm:items-center sm:text-center lg:flex-col lg:items-center',
        className,
      )}
    >
      <div className={cn('flex items-start gap-3', centered && 'flex-col items-center')}>
        {icon ? (
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-brand-700 text-cream-50 shadow-soft">
            {icon}
          </span>
        ) : null}
        <div>
          {eyebrow ? (
            <p
              className={cn(
                'mb-1 text-[11px] font-bold uppercase tracking-[0.22em]',
                isLight ? 'text-gold-300' : 'text-gold-600',
              )}
            >
              {eyebrow}
            </p>
          ) : null}
          <h2
            className={cn(
              'font-display text-[clamp(1rem,calc(5.9vw_-_4.8px),1.5rem)] font-bold leading-tight sm:text-3xl',
              isLight ? 'text-cream-50' : 'text-brand-900',
            )}
          >
            {title}
          </h2>
          {description ? (
            <p
              className={cn(
                'mt-1.5 max-w-2xl text-sm leading-relaxed',
                isLight ? 'text-cream-200/80' : 'text-muted',
              )}
            >
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
