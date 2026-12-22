import { useEffect, type RefObject } from 'react'
import { createAnimatable, createScope, utils } from 'animejs'

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const MAGNET_STRENGTH = 0.2
const MAGNET_MAX_OFFSET = 5
const TILT_MAX_DEGREES = 4

/**
 * Magnetic drift toward the pointer, tactile press feedback (including touch)
 * and a small spring on the trailing arrow chip. Anime.js drives these local
 * pointer transforms; GSAP remains the only owner of scroll timelines.
 *
 * Call inside an Anime.js scope constructor: the scope reverts the animatables
 * and runs the returned cleanup when media queries change or on unmount.
 */
function bindMagneticPill(node: HTMLElement, finePointer: boolean): () => void {
  const motion = createAnimatable(node, {
    x: { duration: 420, ease: 'outQuart' },
    y: { duration: 420, ease: 'outQuart' },
    scale: { duration: 240, ease: 'outCubic' },
  })

  const chip = node.querySelector<HTMLElement>('[data-atf-pill-chip]')
  const chipMotion = chip
    ? createAnimatable(chip, { scale: { duration: 360, ease: 'outCubic' } })
    : null
  let pressed = false

  const handleMove = (event: PointerEvent) => {
    const rect = node.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    motion.x(utils.clamp(dx * MAGNET_STRENGTH, -MAGNET_MAX_OFFSET, MAGNET_MAX_OFFSET))
    motion.y(utils.clamp(dy * MAGNET_STRENGTH, -MAGNET_MAX_OFFSET, MAGNET_MAX_OFFSET))
  }

  const handleEnter = () => {
    chipMotion?.scale(1.07, 420, 'outBack(1.8)')
  }

  const releasePress = () => {
    if (!pressed) return
    pressed = false
    motion.scale(1, 520, 'outBack(1.4)')
  }

  const resetPointer = () => {
    motion.x(0, 500, 'outCubic')
    motion.y(0, 500, 'outCubic')
    chipMotion?.scale(1, 320, 'outCubic')
    releasePress()
  }

  const handleDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    pressed = true
    motion.scale(0.96, 140, 'outCubic')
  }

  if (finePointer) {
    node.addEventListener('pointerenter', handleEnter)
    node.addEventListener('pointermove', handleMove)
    node.addEventListener('pointerleave', resetPointer)
  }
  node.addEventListener('pointerdown', handleDown)
  node.addEventListener('pointercancel', resetPointer)
  window.addEventListener('pointerup', releasePress)

  return () => {
    if (finePointer) {
      node.removeEventListener('pointerenter', handleEnter)
      node.removeEventListener('pointermove', handleMove)
      node.removeEventListener('pointerleave', resetPointer)
    }
    node.removeEventListener('pointerdown', handleDown)
    node.removeEventListener('pointercancel', resetPointer)
    window.removeEventListener('pointerup', releasePress)
  }
}

/**
 * Springy press feedback for buttons, tiles and thumbnails that are not
 * magnetic pills. Works with touch and mouse and never touches scroll state.
 */
function bindPressFeedback(node: HTMLElement): () => void {
  const motion = createAnimatable(node, {
    scale: { duration: 220, ease: 'outCubic' },
  })
  let pressed = false

  const releasePress = () => {
    if (!pressed) return
    pressed = false
    motion.scale(1, 480, 'outBack(1.5)')
  }

  const cancelPress = () => {
    if (!pressed) return
    pressed = false
    motion.scale(1, 260, 'outCubic')
  }

  const handleDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    pressed = true
    motion.scale(0.95, 140, 'outCubic')
  }

  node.addEventListener('pointerdown', handleDown)
  node.addEventListener('pointercancel', cancelPress)
  window.addEventListener('pointerup', releasePress)

  return () => {
    node.removeEventListener('pointerdown', handleDown)
    node.removeEventListener('pointercancel', cancelPress)
    window.removeEventListener('pointerup', releasePress)
  }
}

/**
 * Subtle 3D tilt that follows the pointer across a card. The card's own
 * transform is independent of the GSAP-driven track transform, so the pinned
 * Objectives rail keeps scrolling smoothly while a hovered card leans in.
 */
function bindCardTilt(node: HTMLElement): () => void {
  const motion = createAnimatable(node, {
    rotateX: { duration: 160, ease: 'outQuart' },
    rotateY: { duration: 160, ease: 'outQuart' },
    scale: { duration: 260, ease: 'outCubic' },
  })
  let tilted = false

  const handleMove = (event: PointerEvent) => {
    const rect = node.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    tilted = true
    motion.rotateX(utils.clamp(-py * TILT_MAX_DEGREES * 2, -TILT_MAX_DEGREES, TILT_MAX_DEGREES))
    motion.rotateY(utils.clamp(px * TILT_MAX_DEGREES * 2, -TILT_MAX_DEGREES, TILT_MAX_DEGREES))
  }

  const handleEnter = () => {
    motion.scale(1.012)
  }

  const resetTilt = () => {
    motion.scale(1)
    if (!tilted) return
    tilted = false
    motion.rotateX(0, 380, 'outCubic')
    motion.rotateY(0, 380, 'outCubic')
  }

  node.addEventListener('pointerenter', handleEnter)
  node.addEventListener('pointermove', handleMove)
  node.addEventListener('pointerleave', resetTilt)
  node.addEventListener('pointercancel', resetTilt)
  window.addEventListener('scroll', resetTilt, { passive: true })

  return () => {
    node.removeEventListener('pointerenter', handleEnter)
    node.removeEventListener('pointermove', handleMove)
    node.removeEventListener('pointerleave', resetTilt)
    node.removeEventListener('pointercancel', resetTilt)
    window.removeEventListener('scroll', resetTilt)
  }
}

/**
 * Wires Anime.js interactions to any Trade Fair markup carrying
 * `data-atf-magnetic` (action pills), `data-atf-press` (tappable controls)
 * or `data-atf-tilt` (cards).
 *
 * A single Anime.js scope owns cleanup and reacts to reduced-motion or
 * pointer-capability changes through its media queries.
 */
export function useAtfAnimeInteractions(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
): void {
  useEffect(() => {
    const root = rootRef.current
    if (!enabled || !root) return

    const scope = createScope({
      root,
      defaults: { duration: 420, ease: 'outQuart' },
      mediaQueries: {
        reducedMotion: REDUCED_MOTION_QUERY,
        finePointer: FINE_POINTER_QUERY,
      },
    })

    scope.add(() => {
      if (scope.matches.reducedMotion) return

      const finePointer = Boolean(scope.matches.finePointer)
      const cleanups: Array<() => void> = []

      root.querySelectorAll<HTMLElement>('[data-atf-magnetic]').forEach((node) => {
        cleanups.push(bindMagneticPill(node, finePointer))
      })

      root.querySelectorAll<HTMLElement>('[data-atf-press]').forEach((node) => {
        cleanups.push(bindPressFeedback(node))
      })

      if (finePointer) {
        root.querySelectorAll<HTMLElement>('[data-atf-tilt]').forEach((node) => {
          cleanups.push(bindCardTilt(node))
        })
      }

      return () => cleanups.forEach((cleanup) => cleanup())
    })

    return () => scope.revert()
  }, [enabled, rootRef])
}
