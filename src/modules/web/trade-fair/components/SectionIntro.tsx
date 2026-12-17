import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

interface SectionIntroProps {
  eyebrow?: string
  title: string
  accentTitle?: string
  description?: string
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  flanked?: boolean
  badgeRight?: string
  className?: string
}

/** Consistent two-tone section heading matching the Trade Fair 2.0 visual system. */
export function SectionIntro({
  eyebrow,
  title,
  accentTitle,
  description,
  align = 'center',
  tone = 'dark',
  flanked = true,
  badgeRight,
  className,
}: SectionIntroProps) {
  const isLight = tone === 'light'
  const centered = align === 'center'

  return (
    <Reveal
      className={cn(
        'mb-8 sm:mb-11',
        centered ? 'mx-auto max-w-4xl text-center' : 'max-w-3xl',
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            'text-[11px] font-extrabold uppercase tracking-[0.22em]',
            isLight ? 'text-atf-amber' : 'text-atf-saffron-dark',
          )}
        >
          {eyebrow}
        </p>
      ) : null}

      <div
        className={cn(
          'mt-1.5 flex items-center gap-3 sm:gap-5',
          centered ? 'justify-center' : 'justify-start',
        )}
      >
        {centered && flanked ? (
          <span
            className={cn(
              'hidden h-[1.5px] flex-1 max-w-20 rounded-full sm:block',
              isLight
                ? 'bg-gradient-to-r from-transparent to-atf-amber/80'
                : 'bg-gradient-to-r from-transparent to-atf-saffron/60',
            )}
            aria-hidden="true"
          />
        ) : null}

        <h2
          className={cn(
            'font-sans text-[clamp(1.65rem,3.6vw,2.45rem)] font-extrabold leading-[1.15] tracking-tight text-balance',
            isLight ? 'text-white' : 'text-atf-navy',
          )}
        >
          {title}
          {accentTitle ? (
            <>
              {' '}
              <span className={isLight ? 'text-atf-amber' : 'text-atf-saffron'}>
                {accentTitle}
              </span>
            </>
          ) : null}
        </h2>

        {centered && flanked ? (
          <span
            className={cn(
              'hidden h-[1.5px] flex-1 max-w-20 rounded-full sm:block',
              isLight
                ? 'bg-gradient-to-l from-transparent to-atf-amber/80'
                : 'bg-gradient-to-l from-transparent to-atf-saffron/60',
            )}
            aria-hidden="true"
          />
        ) : null}
      </div>

      {description || badgeRight ? (
        <div
          className={cn(
            'mt-2.5 flex flex-wrap items-center gap-2.5',
            centered ? 'justify-center' : 'justify-start',
          )}
        >
          {description ? (
            <p
              className={cn(
                'max-w-2xl text-sm leading-relaxed sm:text-[15px]',
                isLight ? 'text-white/80' : 'text-atf-slate',
              )}
            >
              {description}
            </p>
          ) : null}
          {badgeRight ? (
            <span className="inline-flex items-center rounded-full bg-atf-saffron px-3 py-0.5 text-xs font-bold text-white shadow-sm">
              {badgeRight}
            </span>
          ) : null}
        </div>
      ) : null}
    </Reveal>
  )
}
