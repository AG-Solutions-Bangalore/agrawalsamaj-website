import type {
  BreadcrumbList,
  OfferCatalog,
  Organization,
  PostalAddress,
  WebPage,
  WebSite,
  WithContext,
} from 'schema-dts'
import { CORE_SERVICES, HOME_SEO, ORGANIZATION, ROUTES, SOCIAL_LINKS } from '@/constants'
import { ROUTE_SEO, SITE_URL, toCanonicalUrl, type ResolvedSeo } from './config'

export type JsonLdSchema = WithContext<
  Organization | WebSite | WebPage | BreadcrumbList
>

const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`

const sameAsUrls = SOCIAL_LINKS
  .map((social) => social.href)
  .filter((href) => /^https?:\/\//i.test(href))

const postalAddress: PostalAddress = {
  '@type': 'PostalAddress',
  streetAddress: ORGANIZATION.addressStreet,
  addressLocality: ORGANIZATION.addressLocality,
  addressRegion: ORGANIZATION.addressRegion,
  postalCode: ORGANIZATION.postalCode,
  addressCountry: ORGANIZATION.addressCountry,
}

const offerCatalog: OfferCatalog = {
  '@type': 'OfferCatalog',
  name: `${ORGANIZATION.displayName} Community Services`,
  itemListElement: CORE_SERVICES.map((service) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: service.title,
      description: service.description,
    },
  })),
}

export function createOrganizationSchema(): WithContext<Organization> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: ORGANIZATION.displayName,
    legalName: ORGANIZATION.name,
    alternateName: ORGANIZATION.shortName,
    description: ORGANIZATION.mottoEnglish,
    slogan: ORGANIZATION.logoTagline,
    foundingDate: '1990',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}${ORGANIZATION.logoPath}`,
    image: `${SITE_URL}${HOME_SEO.ogImage}`,
    email: ORGANIZATION.email,
    telephone: ORGANIZATION.mobile,
    address: postalAddress,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: ORGANIZATION.mobile,
        contactType: 'community support',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi', 'Kannada'],
      },
      {
        '@type': 'ContactPoint',
        telephone: ORGANIZATION.landline,
        contactType: 'office',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi'],
      },
    ],
    areaServed: {
      '@type': 'State',
      name: ORGANIZATION.addressRegion,
    },
    ...(sameAsUrls.length > 0 ? { sameAs: sameAsUrls } : {}),
    hasOfferCatalog: offerCatalog,
  }
}

export function createWebsiteSchema(): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: ORGANIZATION.displayName,
    alternateName: ORGANIZATION.name,
    description: HOME_SEO.description,
    inLanguage: 'en-IN',
    publisher: {
      '@id': ORGANIZATION_ID,
    },
  }
}

export function createBreadcrumbSchema(
  seo: ResolvedSeo,
): WithContext<BreadcrumbList> {
  const items: Array<{
    '@type': 'ListItem'
    position: number
    name: string
    item: string
  }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_URL}/`,
    },
  ]

  if (
    seo.pathname.startsWith(`${ROUTES.members}/`) &&
    seo.pathname !== ROUTES.members
  ) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: ROUTE_SEO[ROUTES.members]?.title ?? 'Committee Members',
      item: toCanonicalUrl(ROUTES.members),
    })
  }

  if (seo.pathname !== ROUTES.home) {
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: seo.title,
      item: seo.canonical,
    })
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
}

export function createWebPageSchema(seo: ResolvedSeo): WithContext<WebPage> {
  return {
    '@context': 'https://schema.org',
    '@type': seo.schemaType,
    '@id': `${seo.canonical}#webpage`,
    url: seo.canonical,
    name: seo.formattedTitle,
    description: seo.description,
    inLanguage: 'en-IN',
    isPartOf: {
      '@id': WEBSITE_ID,
    },
    about: {
      '@id': ORGANIZATION_ID,
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: seo.ogImage,
    },
  }
}

export function buildPageSchemas(seo: ResolvedSeo): JsonLdSchema[] {
  if (seo.noIndex) {
    return [createWebPageSchema(seo)]
  }

  return [
    createOrganizationSchema(),
    createWebsiteSchema(),
    createWebPageSchema(seo),
    createBreadcrumbSchema(seo),
  ]
}
