import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CountdownParts, CountdownState } from '../types'

interface CountdownTimerProps {
  startIso: string
  endIso: string
  duration: string
  dateRangeShort: string
  className?: string
}

const UNITS: Array<{ key: keyof CountdownParts; label: string; pad: number }> = [
  { key: 'days', label: 'Days', pad: 0 },
  { key: 'hours', label: 'Hours', pad: 2 },
  { key: 'minutes', label: 'Minutes', pad: 2 },
  { key: 'seconds', label: 'Seconds', pad: 2 },
]

function splitRemaining(target: number, now: number): CountdownParts {
  const total = Math.max(0, Math.floor((target - now) / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

/**
 * Full-width navy countdown & event duration bar matching Reference Image 1.
 * Renders neutral placeholders until mounted so SSR and hydration match.
 */
export function CountdownTimer({
  startIso,
  endIso,
  duration,
  dateRangeShort,
  className,
}: CountdownTimerProps) {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => setNow(Date.now()))
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearInterval(id)
    }
  }, [])

  const start = Date.parse(startIso)
  const end = Date.parse(endIso)

  let state: CountdownState = 'upcoming'
  let parts: CountdownParts | null = null
  if (now !== null) {
    if (now >= end) state = 'ended'
    else if (now >= start) state = 'live'
    else parts = splitRemaining(start, now)
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-atf-saffron/35 bg-gradient-to-r from-[#0e1938] via-[#182959] to-[#0e1938] px-4 py-4 text-white shadow-atf sm:rounded-3xl sm:px-7 sm:py-5',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -left-12 -top-12 size-44 rounded-full bg-atf-saffron/15 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-12 -right-12 size-44 rounded-full bg-atf-amber/15 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col items-center justify-between gap-5 lg:flex-row lg:gap-6">
        {/* Left label */}
        <div className="flex items-center gap-3.5 text-left">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-atf-amber/40 bg-atf-saffron/15 text-atf-amber">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-atf-amber">
              Countdown To
            </p>
            <p className="mt-0.5 text-base font-extrabold uppercase tracking-wide text-white sm:text-lg">
              The Grand Event
            </p>
          </div>
        </div>

        {/* Center live timer cards */}
        <div className="flex w-full items-center justify-center lg:w-auto">
          {state === 'live' ? (
            <div
              className="inline-flex items-center gap-2.5 rounded-full border border-emerald-300/35 bg-emerald-400/20 px-5 py-2.5 text-sm font-bold text-emerald-100"
              role="status"
            >
              <span className="atf-live-dot size-2.5 rounded-full bg-emerald-300" aria-hidden="true" />
              Happening Now — Visit Us at Palace Ground
            </div>
          ) : state === 'ended' ? (
            <div
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white"
              role="status"
            >
              This edition has concluded.
            </div>
          ) : (
            <div
              className="grid w-full grid-cols-4 gap-2.5 sm:gap-3.5 lg:w-auto"
              role="timer"
              aria-label="Countdown to Agrawal Trade Fair 2.0"
            >
              {UNITS.map((unit) => {
                const raw = parts ? String(parts[unit.key]) : null
                const formatted = raw
                  ? unit.pad > 1
                    ? raw.padStart(unit.pad, '0')
                    : raw
                  : '––'

                return (
                  <div
                    key={unit.key}
                    className="flex w-full min-w-0 flex-col items-center justify-center rounded-xl bg-white px-2 py-2 text-center shadow-[0_10px_25px_-12px_rgba(0,0,0,0.5)] sm:rounded-2xl sm:px-3 sm:py-2.5 lg:w-[84px]"
                  >
                    <span className="font-sans text-xl font-extrabold leading-none tracking-tight text-atf-saffron tabular-nums sm:text-[1.75rem]">
                      {formatted}
                    </span>
                    <span className="mt-1 text-[10px] font-bold tracking-wide text-atf-navy sm:text-[11px]">
                      {unit.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right event duration */}
        <div className="flex items-center gap-3.5 border-t border-white/15 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-atf-amber/40 bg-atf-saffron/15 text-atf-amber">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="inline-block rounded-full bg-atf-saffron px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white">
              Event Duration
            </span>
            <p className="mt-1 text-base font-extrabold text-white sm:text-lg">{duration}</p>
            <p className="text-xs font-medium text-white/75">{dateRangeShort}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
