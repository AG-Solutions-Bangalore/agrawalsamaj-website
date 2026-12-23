import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type PillVariant = 'ink' | 'accent' | 'light' | 'outline' | 'glass'

const VARIANT_CLASSES: Record<PillVariant, string> = {
  ink: 'bg-atf-navy text-white hover:bg-atf-navy-soft',
  accent: 'bg-atf-saffron text-white hover:bg-atf-saffron-dark',
  light: 'bg-white text-atf-navy hover:bg-atf-ivory',
  outline: 'text-atf-navy ring-1 ring-inset ring-atf-navy/20 hover:ring-atf-navy/45',
  glass:
    'glass-border liquid-glass bg-atf-navy/85 text-white backdrop-blur-md hover:bg-atf-navy',
}

const CHIP_CLASSES: Record<PillVariant, string> = {
  ink: 'bg-atf-saffron text-white',
  accent: 'bg-white text-atf-saffron-dark',
  light: 'bg-atf-navy text-white',
  outline: 'bg-atf-navy text-white',
  glass:
    'glass-border liquid-glass bg-gradient-to-br from-atf-saffron to-atf-saffron-dark text-white',
}

interface BasePillProps {
  label: string
  icon?: ReactNode
  variant?: PillVariant
  className?: string
}

type ActionPillProps = BasePillProps &
  (
    | { href: string; onClick?: never; external?: boolean }
    | { href?: undefined; onClick: () => void; external?: never }
  )

/**
 * Rounded action pill with a circular arrow chip on the right, used for primary
 * links and buttons across the Trade Fair page.
 */
export function ActionPill({
  label,
  icon,
  variant = 'ink',
  className,
  ...rest
}: ActionPillProps) {
  const classes = cn(
    'atf-rise-sm group inline-flex h-12 items-center gap-2.5 rounded-full pl-5 pr-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2',
    VARIANT_CLASSES[variant],
    className,
  )

  const content = (
    <>
      {icon}
      <span>{label}</span>
      <span
        data-atf-pill-chip
        className={cn(
          'atf-nudge grid size-9 shrink-0 place-items-center rounded-full',
          CHIP_CLASSES[variant],
        )}
        aria-hidden="true"
      >
        <ArrowRight className="size-4" />
      </span>
    </>
  )

  if ('href' in rest && rest.href !== undefined) {
    return (
      <a
        href={rest.href}
        data-atf-magnetic
        {...(rest.external === false ? {} : { target: '_blank', rel: 'noreferrer' })}
        className={classes}
      >
        {content}
      </a>
    )
  }

  return (
    <button type="button" data-atf-magnetic onClick={rest.onClick} className={classes}>
      {content}
    </button>
  )
}
