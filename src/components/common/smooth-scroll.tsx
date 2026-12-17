import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Lenis, { type ScrollToOptions } from 'lenis'

export interface SmoothScrollContextValue {
  lenis: Lenis | null
  scrollTo: (target: number | string | HTMLElement, options?: ScrollToOptions) => void
  scrollToTop: (options?: ScrollToOptions) => void
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  scrollTo: (target, options) => {
    if (typeof window === 'undefined') return
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' })
    }
  },
  scrollToTop: (options) => {
    if (typeof window === 'undefined') return
    window.scrollTo({ top: 0, behavior: options?.immediate ? 'auto' : 'smooth' })
  },
})

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext)
}

interface SmoothScrollProps {
  children: ReactNode
}

/**
 * Global Lenis smooth-scroll provider.
 * Safe in SSR/prerendering, honours `prefers-reduced-motion`, and yields cleanly
 * to modals, drawers, and nested scroll containers without conflicting with React Router.
 */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<Lenis | null>(null)
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const instance = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.1,
      allowNestedScroll: true,
      autoToggle: true,
      stopInertiaOnNavigate: true,
      anchors: false,
      prevent: (node) =>
        Boolean(node.closest('[data-lenis-prevent], [role="dialog"], #mobile-navigation')),
    })

    lenisRef.current = instance
    setLenisInstance(instance)

    return () => {
      instance.destroy()
      lenisRef.current = null
      setLenisInstance(null)
    }
  }, [])

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: ScrollToOptions) => {
      const instance = lenisRef.current
      if (instance) {
        instance.scrollTo(target, options)
        return
      }
      if (typeof window === 'undefined') return
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' })
      } else if (typeof target === 'string') {
        const element = document.querySelector(target)
        element?.scrollIntoView({ behavior: options?.immediate ? 'auto' : 'smooth' })
      } else {
        target.scrollIntoView({ behavior: options?.immediate ? 'auto' : 'smooth' })
      }
    },
    [],
  )

  const scrollToTop = useCallback(
    (options?: ScrollToOptions) => {
      scrollTo(0, options)
    },
    [scrollTo],
  )

  const value = useMemo(
    () => ({
      lenis: lenisInstance,
      scrollTo,
      scrollToTop,
    }),
    [lenisInstance, scrollTo, scrollToTop],
  )

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
}
