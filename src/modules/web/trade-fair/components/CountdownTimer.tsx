import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate } from 'animejs'
import { cn } from '@/lib/utils'
import { prefersReducedMotion } from '../lib/motion'
import type { CountdownParts, CountdownState } from '../types'

interface CountdownTimerProps {
  startIso: string
  endIso: string
  duration: string
  dateRangeShort: string
  eventName: string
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
 * Deep-navy countdown bar sitting under the hero. Neutral placeholders render
 * until mounted so SSR and hydration match.
 */
export function CountdownTimer({
  startIso,
  endIso,
  duration,
  dateRangeShort,
  eventName,
  className,
}: CountdownTimerProps) {
  const [now, setNow] = useState<number | null>(null)
  const secondsRef = useRef<HTMLSpanElement>(null)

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

  const secondsTick = state === 'upcoming' && parts ? parts.seconds : null

  // Give the ticking seconds a soft spring settle so the bar feels alive without noise.
  useLayoutEffect(() => {
    const node = secondsRef.current
    if (!node || secondsTick === null || prefersReducedMotion()) return
    const animation = animate(node, {
      y: [-7, 0],
      opacity: [0.35, 1],
      scale: [0.94, 1],
      duration: 320,
      ease: 'outBack(1.5)',
    })
    return () => {
      animation.revert()
    }
  }, [secondsTick])

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl bg-atf-navy px-5 py-5 text-white sm:px-8 sm:py-6',
        className,
      )}
    >
      <div className="relative flex flex-col items-center justify-center gap-6 lg:flex-row lg:justify-between lg:gap-0">
        {/* Left label */}
        <div className="text-center lg:shrink-0 lg:pr-8 lg:text-left">
          <p className="text-xs text-white/55">Countdown to</p>
          <p className="mt-1 font-sans text-lg font-medium leading-tight tracking-[-0.01em] text-white">
            The grand event
          </p>
        </div>

        {/* Center live timer */}
        <div className="flex w-full items-center justify-center lg:min-w-0 lg:flex-1">
          {state === 'live' ? (
            <div
              className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium text-white"
              role="status"
            >
              <span className="relative flex size-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              Happening now — visit us at the venue
            </div>
          ) : state === 'ended' ? (
            <div
              className="inline-flex items-center rounded-full bg-white/10 px-5 py-2.5 text-sm text-white/75"
              role="status"
            >
              This edition has concluded.
            </div>
          ) : (
            <div
              className="grid w-full grid-cols-4 gap-2 sm:gap-3 lg:gap-0"
              role="timer"
              aria-label={`Countdown to ${eventName}`}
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
                    className="flex w-full min-w-0 flex-col items-center justify-center border-l border-white/15 px-1 first:border-l-0 sm:px-3 lg:px-0 lg:first:border-l"
                  >
                    <span
                      ref={unit.key === 'seconds' ? secondsRef : undefined}
                      className="font-sans text-[1.65rem] font-medium leading-none tracking-[-0.02em] text-white tabular-nums sm:text-[2rem]"
                    >
                      {formatted}
                    </span>
                    <span className="mt-2 text-[11px] text-white/55">{unit.label}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right event duration */}
        <div className="text-center lg:shrink-0 lg:border-l lg:border-white/15 lg:pl-8 lg:text-left">
          <p className="text-xs text-white/55">Event duration</p>
          <p className="mt-1 font-sans text-lg font-medium tracking-[-0.01em] text-white">
            {duration}
          </p>
          <p className="mt-0.5 text-xs text-white/55">{dateRangeShort}</p>
        </div>
      </div>
    </div>
  )
}
