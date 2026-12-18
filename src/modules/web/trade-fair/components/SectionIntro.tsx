import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

interface SectionIntroProps {
  title: string
  accentTitle?: string
  description?: string
  tone?: 'dark' | 'light'
  className?: string
}

/**
 * Section heading: a large left-aligned title with its description set
 * opposite, sitting under a hairline rule.
 */
export function SectionIntro({
  title,
  accentTitle,
  description,
  tone = 'dark',
  className,
}: SectionIntroProps) {
  const isLight = tone === 'light'

  return (
    <Reveal className={cn('mb-7 sm:mb-9', className)} stagger="[data-atf-intro-item]">
      <div
        className="grid gap-4 md:grid-cols-[1.2fr_0.8fr] md:items-end md:gap-10"
      >
        <h2
          data-atf-intro-item
          className={cn(
            'max-w-3xl text-balance font-sans text-[clamp(1.8rem,3.4vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.03em]',
            isLight ? 'text-white' : 'text-atf-navy',
          )}
        >
          {title}
          {accentTitle ? (
            <>
              {' '}
              <span className={isLight ? 'text-atf-amber' : 'text-atf-saffron-dark'}>
                {accentTitle}
              </span>
            </>
          ) : null}
        </h2>

        {description ? (
          <p
            data-atf-intro-item
            className={cn(
              'max-w-md text-[15px] leading-relaxed md:justify-self-end md:text-right',
              isLight ? 'text-white/65' : 'text-atf-slate',
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
    </Reveal>
  )
}
