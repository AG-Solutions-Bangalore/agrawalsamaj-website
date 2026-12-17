export {
  DEFAULT_SEO,
  PRERENDER_ROUTES,
  ROUTE_SEO,
  SITE_URL,
  normalizeRoutePath,
  resolveSeo,
  toCanonicalUrl,
  type ResolvedSeo,
  type RouteSeoConfig,
  type SeoSchemaType,
} from './config'
export { buildHeadDescriptors, getPrerenderHead } from './head'
export {
  buildPageSchemas,
  createBreadcrumbSchema,
  createOrganizationSchema,
  createWebPageSchema,
  createWebsiteSchema,
  type JsonLdSchema,
} from './schemas'
export { Seo, SeoOverrides, SeoProvider, useSeoOverrides, type SeoProps } from './Seo'
export { CONTACT_FORM_WEBMCP } from './agentic/webmcp/tools'
