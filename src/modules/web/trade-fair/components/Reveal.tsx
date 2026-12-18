import { useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ATF_MOTION, ScrollTrigger, gsap, prefersReducedMotion, useGSAP } from '../lib/motion'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Delay after the reveal triggers, in milliseconds. */
  delay?: number
  /** Optional child selector to animate in a cascade once the wrapper enters view. */
  stagger?: string
  /** Vertical offset in pixels. */
  y?: number
  /** Animation duration in seconds. */
  duration?: number
}

/**
 * Reveals children with a quiet GSAP rise-and-fade once they scroll into view.
 * CSS keeps the wrapper hidden before hydration; GSAP then takes over and
 * `prefers-reduced-motion` skips all motion (CSS shows everything immediately).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  stagger,
  y = ATF_MOTION.y,
  duration = ATF_MOTION.duration,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const node = ref.current
    if (!node || prefersReducedMotion()) return

    const delaySeconds = delay / 1000

    if (stagger) {
      const items = Array.from(node.querySelectorAll<HTMLElement>(stagger))
      if (items.length > 0) {
        // Show the wrapper immediately and hide only the cascading children.
        gsap.set(node, { autoAlpha: 1 })
        gsap.set(items, { autoAlpha: 0, y })

        ScrollTrigger.create({
          trigger: node,
          start: ATF_MOTION.start,
          once: true,
          onEnter: () => {
            gsap.to(items, {
              autoAlpha: 1,
              y: 0,
              duration,
              delay: delaySeconds,
              ease: ATF_MOTION.ease,
              stagger: ATF_MOTION.stagger,
              clearProps: 'transform',
            })
          },
        })
        return
      }
    }

    ScrollTrigger.create({
      trigger: node,
      start: ATF_MOTION.start,
      once: true,
      onEnter: () => {
        gsap.fromTo(
          node,
          { autoAlpha: 0, y },
          {
            autoAlpha: 1,
            y: 0,
            duration,
            delay: delaySeconds,
            ease: ATF_MOTION.ease,
            clearProps: 'transform',
          },
        )
      },
    })
  }, { scope: ref })

  return (
    <div ref={ref} className={cn('atf-reveal', className)}>
      {children}
    </div>
  )
}
