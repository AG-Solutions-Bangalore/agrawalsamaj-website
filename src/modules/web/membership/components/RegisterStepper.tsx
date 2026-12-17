import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { REGISTER_STEPS } from '../api/register-steps'

interface RegisterStepperProps {
  current: number
  furthest: number
  onSelect: (index: number) => void
}

export function RegisterStepper({ current, furthest, onSelect }: RegisterStepperProps) {
  const total = REGISTER_STEPS.length
  const progress = Math.round(((current + 1) / total) * 100)

  return (
    <nav
      aria-label="Registration steps"
      className="rounded-2xl border border-brand-900/10 bg-white p-4 shadow-soft sm:p-5"
    >
      {/* Mobile: compact step counter + progress bar */}
      <div className="flex items-center justify-between gap-3 sm:hidden">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
          Step {current + 1} of {total}
        </p>
        <p className="text-sm font-bold text-brand-900">{REGISTER_STEPS[current].shortTitle}</p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-100 sm:hidden">
        <div
          className="h-full rounded-full bg-brand-700 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Desktop: full stepper */}
      <ol className="hidden items-start justify-between gap-2 sm:flex">
        {REGISTER_STEPS.map((step, index) => {
          const done = index < current
          const active = index === current
          const reachable = index <= furthest
          return (
            <li key={step.id} className="relative flex flex-1 flex-col items-center">
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute right-1/2 top-4 -z-0 h-0.5 w-full -translate-y-1/2',
                    index <= current ? 'bg-brand-700' : 'bg-brand-900/10',
                  )}
                />
              ) : null}
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onSelect(index)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Step ${index + 1}: ${step.title}`}
                className={cn(
                  'relative z-10 flex flex-col items-center gap-2 rounded-lg px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/50',
                  reachable ? 'cursor-pointer' : 'cursor-default',
                )}
              >
                <span
                  className={cn(
                    'grid size-8 place-items-center rounded-full border-2 text-xs font-bold transition',
                    active
                      ? 'border-gold-500 bg-brand-800 text-cream-50 shadow-soft'
                      : done
                        ? 'border-brand-700 bg-brand-700 text-cream-50'
                        : 'border-brand-900/15 bg-white text-muted',
                  )}
                >
                  {done ? <Check className="size-4" /> : index + 1}
                </span>
                <span
                  className={cn(
                    'max-w-24 text-[11px] font-semibold leading-tight',
                    active ? 'text-brand-900' : done ? 'text-ink-soft' : 'text-muted',
                  )}
                >
                  {step.shortTitle}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
