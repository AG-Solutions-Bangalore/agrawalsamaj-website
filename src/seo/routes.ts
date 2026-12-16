import { ROUTES } from '../constants/index.ts'

/**
 * Active public routes prerendered into static HTML at build time (`vite-prerender-plugin`).
 * Keep in sync with routes mounted in `src/routes/web.routes.tsx`.
 */
export const PRERENDER_ROUTES = [
  ROUTES.home,
  ROUTES.members,
  ROUTES.membersCommittee,
  ROUTES.membersYuva,
  ROUTES.membersMahila,
] as const

export type PrerenderRoute = (typeof PRERENDER_ROUTES)[number]

export function normalizeRoutePath(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0] || '/'
  if (clean === '/') return '/'
  return clean.replace(/\/+$/, '') || '/'
}

export function toCanonicalUrl(siteUrl: string, pathname: string): string {
  const baseUrl = siteUrl.replace(/\/+$/, '')
  const normalized = normalizeRoutePath(pathname)
  return normalized === '/' ? `${baseUrl}/` : `${baseUrl}${normalized}`
}
