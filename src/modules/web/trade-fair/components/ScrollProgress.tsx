import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'

/**
 * Hairline reading-progress bar pinned to the top of the Trade Fair 2.0 page.
 * Its scale tracks the page scroll; hidden entirely for reduced-motion users.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const node = ref.current
    if (!node || prefersReducedMotion()) return

    gsap.fromTo(
      node,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#top',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
        },
      },
    )
  }, { scope: ref })

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="atf-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-atf-saffron via-atf-amber to-atf-saffron motion-reduce:hidden"
    />
  )
}
