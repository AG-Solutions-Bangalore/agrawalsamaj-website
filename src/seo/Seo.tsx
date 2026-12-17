import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { Helmet, HelmetProvider } from 'react-helmet-async'
import type { DataRouter } from 'react-router-dom'
import { useAgenticWebMcp } from './agentic/webmcp/useWebMcp'
import { resolveSeo, type RouteSeoConfig } from './config'
import { buildHeadDescriptors } from './head'
import { normalizeRoutePath } from './routes'

export interface SeoProps extends Partial<RouteSeoConfig> {
  router?: DataRouter
  pathname?: string
}

interface SeoOverrideContextValue {
  overrides: Partial<RouteSeoConfig> | null
  setOverrides: (next: Partial<RouteSeoConfig> | null) => void
}

const SeoOverrideContext = createContext<SeoOverrideContextValue>({
  overrides: null,
  setOverrides: () => {},
})

const emptySubscribe = () => () => {}

let ssgHandedOff = false
const headModeListeners = new Set<() => void>()

function subscribeHeadMode(listener: () => void) {
  headModeListeners.add(listener)
  return () => {
    headModeListeners.delete(listener)
  }
}

function getHeadModeSnapshot() {
  return ssgHandedOff
}

function handOffFromSsg() {
  if (ssgHandedOff) return
  ssgHandedOff = true
  document.querySelectorAll('[data-ssg-seo]').forEach((node) => node.remove())
  headModeListeners.forEach((listener) => listener())
}

export function SeoProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverridesState] = useState<Partial<RouteSeoConfig> | null>(null)
  const setOverrides = useCallback((next: Partial<RouteSeoConfig> | null) => {
    setOverridesState(next)
  }, [])

  const value = useMemo(() => ({ overrides, setOverrides }), [overrides, setOverrides])

  return (
    <HelmetProvider>
      <SeoOverrideContext.Provider value={value}>{children}</SeoOverrideContext.Provider>
    </HelmetProvider>
  )
}

/**
 * Future-ready hook for dynamic API-driven pages (e.g. event or news detail)
 * to override route SEO once async data resolves, without importing `<Seo />`.
 */
export function useSeoOverrides(overrides: Partial<RouteSeoConfig> | null): void {
  const { setOverrides } = useContext(SeoOverrideContext)
  const serialized = overrides ? JSON.stringify(overrides) : ''

  useEffect(() => {
    if (!serialized) {
      setOverrides(null)
      return
    }
    setOverrides(JSON.parse(serialized) as Partial<RouteSeoConfig>)
    return () => {
      setOverrides(null)
    }
  }, [serialized, setOverrides])
}

export function SeoOverrides(props: Partial<RouteSeoConfig>) {
  useSeoOverrides(props)
  return null
}

/**
 * Single-source-of-truth head & JSON-LD manager.
 * Mounted once at the top level in `App.tsx` — pages never import `<Seo />`.
 */
export function Seo({ router, pathname, ...propOverrides }: SeoProps) {
  const { overrides: contextOverrides } = useContext(SeoOverrideContext)

  const subscribeRouter = useCallback(
    (onStoreChange: () => void) => (router ? router.subscribe(onStoreChange) : () => {}),
    [router],
  )
  const getRouterPathname = useCallback(
    () => router?.state.location.pathname ?? '/',
    [router],
  )
  const routerPathname = useSyncExternalStore(
    subscribeRouter,
    getRouterPathname,
    getRouterPathname,
  )

  const handleNavigate = useCallback(
    (path: string) => {
      if (router) {
        void router.navigate(path)
      }
    },
    [router],
  )
  useAgenticWebMcp(handleNavigate)

  const activePathname = pathname ?? routerPathname
  const [initialPathname] = useState(() => activePathname)

  const mergedOverrides = useMemo(() => {
    const hasPropOverrides = Object.values(propOverrides).some((value) => value !== undefined)
    if (!hasPropOverrides && !contextOverrides) return null
    return { ...contextOverrides, ...propOverrides }
  }, [contextOverrides, propOverrides])

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
  const handedOff = useSyncExternalStore(
    subscribeHeadMode,
    getHeadModeSnapshot,
    () => false,
  )

  const shouldManageHead =
    isClient && (handedOff || activePathname !== initialPathname || mergedOverrides !== null)

  const seo = resolveSeo(activePathname, mergedOverrides)
  const head = buildHeadDescriptors(seo)

  useEffect(() => {
    const prerenderedRoute = document
      .querySelector('meta[name="ask-prerender-route"]')
      ?.getAttribute('content')
    const mismatchedSsg =
      Boolean(prerenderedRoute) &&
      prerenderedRoute!.toLowerCase() !== normalizeRoutePath(activePathname).toLowerCase()

    if (
      mismatchedSsg ||
      activePathname !== initialPathname ||
      mergedOverrides !== null ||
      document.querySelector('meta[data-ssg-seo]') === null
    ) {
      handOffFromSsg()
    }
  }, [activePathname, initialPathname, mergedOverrides])

  useEffect(() => {
    if (!shouldManageHead) return

    document.querySelectorAll('[data-seo-ldjson]').forEach((node) => node.remove())

    const nodes = head.scripts.map(({ type, innerHTML }) => {
      const script = document.createElement('script')
      script.type = type
      script.setAttribute('data-seo-ldjson', 'true')
      script.textContent = innerHTML
      document.head.appendChild(script)
      return script
    })

    return () => {
      nodes.forEach((node) => node.remove())
    }
  }, [shouldManageHead, head.scripts])

  // On initial SSG load, <head> already holds exact prerendered metadata; avoid
  // tearing down and re-injecting identical tags until navigation or dynamic overrides.
  if (!shouldManageHead) {
    return null
  }

  return (
    <Helmet
      htmlAttributes={{ lang: head.lang }}
      title={head.title}
      meta={head.meta}
      link={head.links}
    />
  )
}
