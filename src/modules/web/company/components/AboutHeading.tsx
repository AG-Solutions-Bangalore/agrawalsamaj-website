import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AboutHeadingProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  light?: boolean
  icon?: ReactNode
  className?: string
}

export function AboutHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  icon,
  className,
}: AboutHeadingProps) {
  const centered = align === 'center'

  return (
    <div className={cn('max-w-2xl', centered && 'mx-auto text-center', className)}>
      <p
        className={cn(
          'flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em]',
          light ? 'text-gold-300' : 'text-gold-600',
          centered && 'justify-center',
        )}
      >
        <span
          className={cn('h-px w-6', light ? 'bg-gold-300/70' : 'bg-gold-500/60')}
          aria-hidden="true"
        />
        {icon ? (
          <span className="shrink-0" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span>{eyebrow}</span>
        {centered ? (
          <span
            className={cn('h-px w-6', light ? 'bg-gold-300/70' : 'bg-gold-500/60')}
            aria-hidden="true"
          />
        ) : null}
      </p>
      <h2
        className={cn(
          'mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl',
          light ? 'text-cream-50' : 'text-brand-900',
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            'mt-3 text-sm leading-relaxed sm:text-base',
            light ? 'text-cream-100/80' : 'text-muted',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
