import { useEffect, useRef, useState } from 'react'
import { formatNumber } from '@/lib/utils'

interface CountUpProps {
  value: string
  className?: string
}

const NUMERIC_PREFIX = /^(\d[\d,]*)(.*)$/

/**
 * Animates the numeric part of a stat (e.g. "20,000+") from zero when it
 * scrolls into view. Non-numeric values and reduced-motion users see the
 * final value immediately, which is also what gets prerendered.
 */
export function CountUp({ value, className }: CountUpProps) {
  const match = NUMERIC_PREFIX.exec(value)
  const target = match ? Number(match[1].replace(/,/g, '')) : null
  const suffix = match ? match[2] : ''
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState<number | null>(null)

  useEffect(() => {
    if (target === null) return
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let started = false
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || started) continue
          started = true
          observer.disconnect()
          const duration = 1500
          const startTime = performance.now()
          const tick = (time: number) => {
            const progress = Math.min(1, (time - startTime) / duration)
            const eased = 1 - Math.pow(1 - progress, 3)
            setDisplay(Math.round(target * eased))
            if (progress < 1) {
              frame = requestAnimationFrame(tick)
            } else {
              setDisplay(null)
            }
          }
          frame = requestAnimationFrame(tick)
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [target])

  if (target === null) return <span className={className}>{value}</span>

  return (
    <span ref={ref} className={className}>
      {formatNumber(display ?? target)}
      {suffix}
    </span>
  )
}
