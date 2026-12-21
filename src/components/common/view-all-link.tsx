import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ViewAllLinkProps {
  to: string
  children: ReactNode
  tone?: 'dark' | 'light'
  compact?: boolean
  className?: string
}

export function ViewAllLink({ to, children, tone = 'dark', compact = false, className }: ViewAllLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        '-my-1 inline-flex items-center gap-1.5 py-1 text-sm font-bold transition-colors',
        compact &&
          'max-lg:grid max-lg:size-9 max-lg:place-items-center max-lg:rounded-full max-lg:border max-lg:shadow-soft',
        compact && (tone === 'light' ? 'max-lg:border-gold-400/30 max-lg:bg-brand-900/50' : 'max-lg:border-brand-800/15 max-lg:bg-white/70'),
        tone === 'light'
          ? 'text-gold-300 hover:text-gold-200'
          : 'text-brand-700 hover:text-brand-900',
        className,
      )}
    >
      <span className={compact ? 'sr-only lg:not-sr-only' : undefined}>{children}</span>
      <ArrowRight className="size-4 shrink-0" />
    </Link>
  )
}
