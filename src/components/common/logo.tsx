import { Link } from 'react-router-dom'
import { ORGANIZATION, ROUTES } from '@/constants'
import { cn } from '@/lib/utils'

interface LogoProps {
  tone?: 'dark' | 'light'
  compact?: boolean
  to?: string
  className?: string
}

export function Logo({ tone = 'dark', compact = false, to = ROUTES.home, className }: LogoProps) {
  const isLight = tone === 'light'
  const src = isLight ? ORGANIZATION.footerLogoPath : ORGANIZATION.logoPath

  return (
    <Link to={to} aria-label={`${ORGANIZATION.name} home`} className={cn('inline-flex shrink-0 items-center', className)}>
      <img
        src={src}
        alt={`${ORGANIZATION.name} logo`}
        title={ORGANIZATION.name}
        width={isLight ? 376 : 232}
        height={isLight ? 104 : 65}
        loading={isLight ? 'lazy' : 'eager'}
        fetchPriority={isLight ? 'low' : 'high'}
        decoding="async"
        className={cn(
          'w-auto object-contain',
          compact ? 'h-9' : isLight ? 'h-16' : 'h-9 sm:h-12',
        )}
      />
    </Link>
  )
}
