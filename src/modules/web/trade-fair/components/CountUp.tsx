import { useRef, useState } from 'react'
import { formatNumber } from '@/lib/utils'
import { ScrollTrigger, gsap, prefersReducedMotion, useGSAP } from '../lib/motion'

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

  useGSAP(() => {
    const node = ref.current
    if (!node || target === null || prefersReducedMotion()) return

    const counter = { value: 0 }
    ScrollTrigger.create({
      trigger: node,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        setDisplay(0)
        gsap.to(counter, {
          value: target,
          duration: 1.5,
          ease: 'power3.out',
          snap: { value: 1 },
          onUpdate: () => setDisplay(Math.round(counter.value)),
          onComplete: () => setDisplay(null),
        })
      },
    })
  }, { scope: ref, dependencies: [target] })

  if (target === null) return <span className={className}>{value}</span>

  return (
    <span ref={ref} className={className}>
      {formatNumber(display ?? target)}
      {suffix}
    </span>
  )
}
