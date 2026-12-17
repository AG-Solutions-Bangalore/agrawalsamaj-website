import { ROUTES } from '../constants/index.ts'

/**
 * Active static public routes prerendered into HTML at build time (`vite-prerender-plugin`).
 * Dynamic parameterized routes (e.g. `/blogs/:slug`) are handled client-side and via backend sitemap.
 */
export const PRERENDER_ROUTES = [
  ROUTES.home,
  ROUTES.about,
  ROUTES.members,
  ROUTES.membersCommittee,
  ROUTES.membersYuva,
  ROUTES.membersMahila,
  ROUTES.eventsSamaj,
  ROUTES.eventsMahila,
  ROUTES.gallery,
  ROUTES.blogs,
  ROUTES.tradeFair,
  ROUTES.contact,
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
