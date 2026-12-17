import {
  ABOUT_PAGE,
  ABOUT_VISUAL,
  AGRASEN_HERITAGE,
  COMMITTEE_WINGS,
  CORE_SERVICES,
  HOME_SEO,
  ORGANIZATION,
  ROUTES,
  TRADE_FAIR,
  imageAsset,
} from '@/constants'
import {
  PRERENDER_ROUTES,
  normalizeRoutePath,
  toCanonicalUrl as buildCanonicalUrl,
} from './routes'

export type SeoSchemaType =
  | 'WebPage'
  | 'AboutPage'
  | 'ContactPage'
  | 'CollectionPage'

export interface RouteSeoConfig {
  title: string
  description: string
  schemaType: SeoSchemaType
  keywords?: string
  ogImage?: string
  ogImageAlt?: string
  noIndex?: boolean
}

export interface ResolvedSeo extends RouteSeoConfig {
  pathname: string
  canonical: string
  formattedTitle: string
  siteName: string
  author: string
  publisher: string
  locale: string
  ogImage: string
  ogImageAlt: string
  ogImageWidth: number
  ogImageHeight: number
  ogImageType: string
  twitterCard: 'summary_large_image'
  keywords: string
}

export const SITE_URL = ORGANIZATION.websiteUrl.replace(/\/+$/, '')

export const DEFAULT_SEO = {
  siteName: ORGANIZATION.displayName,
  titleTemplate: `%s | ${ORGANIZATION.displayName}`,
  defaultTitle: HOME_SEO.title,
  description: HOME_SEO.description,
  author: ORGANIZATION.name,
  publisher: ORGANIZATION.name,
  locale: HOME_SEO.locale,
  themeColor: HOME_SEO.themeColor,
  ogImagePath: HOME_SEO.ogImage,
  ogImageAlt: HOME_SEO.ogImageAlt,
  ogImageWidth: HOME_SEO.ogImageWidth,
  ogImageHeight: HOME_SEO.ogImageHeight,
  ogImageType: HOME_SEO.ogImageType,
  keywords: [
    HOME_SEO.keywords,
    ...COMMITTEE_WINGS.map((wing) => wing.name),
    ...CORE_SERVICES.map((service) => service.title),
  ].join(', '),
} as const

const wingByPath = Object.fromEntries(COMMITTEE_WINGS.map((wing) => [wing.path, wing]))

const TRADE_FAIR_SEO: RouteSeoConfig = {
  title: `${TRADE_FAIR.name} — ${TRADE_FAIR.dates.short}`,
  description: `Join ${TRADE_FAIR.name} (${TRADE_FAIR.edition}) on ${TRADE_FAIR.dates.display} at ${TRADE_FAIR.venue.full}. ${TRADE_FAIR.tagline} with ${TRADE_FAIR.highlights[0]?.value} expected footfalls, ${TRADE_FAIR.highlights[1]?.value} industries, exhibition stalls and sponsorship opportunities.`,
  schemaType: 'WebPage',
  keywords:
    'Agrawal Trade Fair 2.0, Agrawal Trade Fair 2027, ATF 2027, Bengaluru trade fair, B2B expo Bengaluru, B2C expo, Palace Ground exhibition, Princess Shrine Palace Ground, Agrawal Samaj Karnataka, exhibition stall booking, sponsorship opportunities, SATTVA',
  ogImage: TRADE_FAIR.hero.image,
  ogImageAlt: TRADE_FAIR.hero.imageAlt,
}

export const ROUTE_SEO: Record<string, RouteSeoConfig> = {
  [ROUTES.home]: {
    title: HOME_SEO.title,
    description: HOME_SEO.description,
    schemaType: 'WebPage',
    keywords: DEFAULT_SEO.keywords,
    ogImage: HOME_SEO.ogImage,
    ogImageAlt: HOME_SEO.ogImageAlt,
  },
  [ROUTES.members]: {
    title: 'Committee Members',
    description: `Directory of committee members across the Main Executive Committee, Yuva Committee, and Mahila Committee of ${ORGANIZATION.displayName}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-ceremony.webp'),
    ogImageAlt: `Leadership and committee members of ${ORGANIZATION.displayName}`,
  },
  [ROUTES.membersCommittee]: {
    title: wingByPath[ROUTES.membersCommittee]?.name ?? 'Main Executive Committee',
    description:
      wingByPath[ROUTES.membersCommittee]?.description ??
      `Office bearers and executive members of ${ORGANIZATION.name}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-ceremony.webp'),
    ogImageAlt: `Main Executive Committee of ${ORGANIZATION.displayName}`,
  },
  [ROUTES.membersYuva]: {
    title: wingByPath[ROUTES.membersYuva]?.name ?? 'Yuva Committee',
    description:
      wingByPath[ROUTES.membersYuva]?.description ??
      `Youth wing leadership and members of ${ORGANIZATION.displayName}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-gathering.webp'),
    ogImageAlt: `Yuva Committee of ${ORGANIZATION.displayName}`,
  },
  [ROUTES.membersMahila]: {
    title: wingByPath[ROUTES.membersMahila]?.name ?? 'Mahila Committee',
    description:
      wingByPath[ROUTES.membersMahila]?.description ??
      `Women's wing leadership and members of ${ORGANIZATION.displayName}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-seva.webp'),
    ogImageAlt: `Mahila Committee of ${ORGANIZATION.displayName}`,
  },
  [ROUTES.about]: {
    title: ABOUT_PAGE.title,
    description: `${AGRASEN_HERITAGE.summary} ${ABOUT_PAGE.description}`,
    schemaType: 'AboutPage',
    ogImage: ABOUT_VISUAL.image,
    ogImageAlt: ABOUT_VISUAL.alt,
  },
  [ROUTES.eventsSamaj]: {
    title: 'Samaj Events & Gatherings',
    description: `Upcoming cultural celebrations, Holi Milan, Deepavali Sneha Milan, and seva gatherings organised by ${ORGANIZATION.displayName}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-gathering.webp'),
  },
  [ROUTES.eventsMahila]: {
    title: 'Mahila Mandal Events',
    description: `Cultural, devotional, and welfare programmes organised by the Mahila Committee of ${ORGANIZATION.displayName}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-seva.webp'),
  },
  [ROUTES.gallery]: {
    title: 'Photo Gallery',
    description: `Moments from cultural festivals, Agra Seva relief drives, youth sports, and community gatherings across Karnataka.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-ceremony.webp'),
  },
  [ROUTES.blogs]: {
    title: 'News & Community Blogs',
    description: `Latest newsletters, scholarship circulars, family directory updates, and community stories from ${ORGANIZATION.displayName}.`,
    schemaType: 'CollectionPage',
    ogImage: imageAsset('hero-gathering.webp'),
  },
  [ROUTES.tradeFair]: TRADE_FAIR_SEO,
  [ROUTES.tradeFairAlias]: TRADE_FAIR_SEO,
  [ROUTES.services]: {
    title: 'Core Community Services',
    description: `Community counseling, manually screened Agrawal matrimony profiles, and 24/7 welfare helpdesk support by ${ORGANIZATION.displayName}.`,
    schemaType: 'WebPage',
    ogImage: imageAsset('hero-seva.webp'),
  },
  [ROUTES.matrimony]: {
    title: 'Community Matrimony',
    description: `100% manually screened Agrawal community matrimony services hosted by ${ORGANIZATION.name}.`,
    schemaType: 'WebPage',
  },
  [ROUTES.membership]: {
    title: 'Become a Member',
    description: `Apply online for Life or Patron membership with ${ORGANIZATION.name} and join our Karnataka family directory.`,
    schemaType: 'WebPage',
  },
  [ROUTES.donate]: {
    title: 'Donate to Agra Seva',
    description: `Support healthcare relief, education scholarships, annadanam, and community welfare initiatives through Agra Seva.`,
    schemaType: 'WebPage',
    ogImage: imageAsset('hero-seva.webp'),
  },
  [ROUTES.help]: {
    title: '24/7 Welfare Helpdesk',
    description: `Request community guidance, medical aid, education scholarship assistance, or family counseling from ${ORGANIZATION.displayName}.`,
    schemaType: 'WebPage',
  },
  [ROUTES.contact]: {
    title: 'Contact Us',
    description: `Reach ${ORGANIZATION.name} at ${ORGANIZATION.address}. Call ${ORGANIZATION.mobile} or ${ORGANIZATION.landline}, or email ${ORGANIZATION.email}.`,
    schemaType: 'ContactPage',
  },
  [ROUTES.login]: {
    title: 'Member Login',
    description: `Sign in to your ${ORGANIZATION.displayName} member account.`,
    schemaType: 'WebPage',
    noIndex: true,
  },
}

const NOT_FOUND_SEO: RouteSeoConfig = {
  title: 'Page Not Found',
  description: `The requested page could not be found on ${ORGANIZATION.displayName}.`,
  schemaType: 'WebPage',
  noIndex: true,
}

export { PRERENDER_ROUTES, normalizeRoutePath }

export function toCanonicalUrl(pathname: string): string {
  return buildCanonicalUrl(SITE_URL, pathname)
}

export function resolveSeo(
  pathname: string,
  overrides?: Partial<RouteSeoConfig> | null,
): ResolvedSeo {
  const normalized = normalizeRoutePath(pathname)
  const isPrivateArea = normalized.startsWith(ROUTES.crm)
  const base = isPrivateArea
    ? {
        title: 'Admin Console',
        description: `Internal management workspace for ${ORGANIZATION.displayName}.`,
        schemaType: 'WebPage' as const,
        noIndex: true,
      }
    : (ROUTE_SEO[normalized] ?? NOT_FOUND_SEO)

  const merged: RouteSeoConfig = overrides ? { ...base, ...overrides } : base
  const isHome = normalized === ROUTES.home && !overrides?.title
  const imagePath = merged.ogImage ?? DEFAULT_SEO.ogImagePath
  const ogImage = /^https?:\/\//i.test(imagePath)
    ? imagePath
    : `${SITE_URL}${imagePath}`

  return {
    ...merged,
    pathname: normalized,
    canonical: toCanonicalUrl(normalized),
    formattedTitle: isHome
      ? merged.title
      : DEFAULT_SEO.titleTemplate.replace('%s', merged.title),
    siteName: DEFAULT_SEO.siteName,
    author: DEFAULT_SEO.author,
    publisher: DEFAULT_SEO.publisher,
    locale: DEFAULT_SEO.locale,
    ogImage,
    ogImageAlt: merged.ogImageAlt ?? DEFAULT_SEO.ogImageAlt,
    ogImageWidth: DEFAULT_SEO.ogImageWidth,
    ogImageHeight: DEFAULT_SEO.ogImageHeight,
    ogImageType: DEFAULT_SEO.ogImageType,
    twitterCard: 'summary_large_image',
    keywords: merged.keywords ?? DEFAULT_SEO.keywords,
  }
}
