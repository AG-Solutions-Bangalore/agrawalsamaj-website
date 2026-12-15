import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ViewAllLinkProps {
  to: string
  children: ReactNode
  tone?: 'dark' | 'light'
  className?: string
}

export function ViewAllLink({ to, children, tone = 'dark', className }: ViewAllLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-1.5 text-sm font-bold transition-colors',
        tone === 'light'
          ? 'text-gold-300 hover:text-gold-200'
          : 'text-brand-700 hover:text-brand-900',
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4" />
    </Link>
  )
}
