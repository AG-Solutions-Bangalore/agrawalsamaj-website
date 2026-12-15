import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export type BadgeTone = 'brand' | 'gold' | 'green' | 'red' | 'neutral' | 'outline'

const tones: Record<BadgeTone, string> = {
  brand: 'bg-brand-100 text-brand-800',
  gold: 'bg-gold-100 text-gold-700',
  green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-red-100 text-red-700',
  neutral: 'bg-cream-200 text-ink-soft',
  outline: 'border border-brand-900/15 bg-white text-ink-soft',
}

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
