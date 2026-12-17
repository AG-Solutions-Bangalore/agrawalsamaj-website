import {
  COMMITTEE_WINGS,
  CORE_SERVICES,
  HOME_SEO,
  ORGANIZATION,
  ROUTES,
  TRADE_FAIR,
} from '../../constants/index.ts'
import { PRERENDER_ROUTES, toCanonicalUrl } from '../routes.ts'

export interface LlmsPageEntry {
  path: string
  title: string
  description: string
}

const DEFAULT_PUBLIC_PAGES: Record<string, { title: string; description: string }> = {
  [ROUTES.home]: {
    title: 'Home',
    description: HOME_SEO.description,
  },
  [ROUTES.about]: {
    title: 'About & Heritage',
    description: `The story of Maharaja Agrasen, the origin of the Agrawal community, and the heritage and seva legacy of ${ORGANIZATION.displayName}.`,
  },
  [ROUTES.membersCommittee]: {
    title: COMMITTEE_WINGS[0]?.name ?? 'Main Executive Committee',
    description: COMMITTEE_WINGS[0]?.description ?? ORGANIZATION.mottoEnglish,
  },
  [ROUTES.membersYuva]: {
    title: COMMITTEE_WINGS[1]?.name ?? 'Yuva Committee',
    description: COMMITTEE_WINGS[1]?.description ?? ORGANIZATION.mottoEnglish,
  },
  [ROUTES.membersMahila]: {
    title: COMMITTEE_WINGS[2]?.name ?? 'Mahila Committee',
    description: COMMITTEE_WINGS[2]?.description ?? ORGANIZATION.mottoEnglish,
  },
  [ROUTES.eventsSamaj]: {
    title: 'Samaj Events & Gatherings',
    description: `Cultural festivals, Holi Milan, and Agra Seva community programmes hosted by ${ORGANIZATION.displayName}.`,
  },
  [ROUTES.eventsMahila]: {
    title: 'Mahila Mandal Events',
    description: `Cultural, devotional, and fellowship events organised by the Mahila Committee.`,
  },
  [ROUTES.gallery]: {
    title: 'Photo Gallery',
    description: `Moments from community celebrations, charity relief drives, and gatherings.`,
  },
  [ROUTES.blogs]: {
    title: 'News & Blogs',
    description: `Announcements, circulars, and stories from ${ORGANIZATION.displayName}.`,
  },
  [ROUTES.tradeFair]: {
    title: TRADE_FAIR.name,
    description: `${TRADE_FAIR.edition} — ${TRADE_FAIR.tagline} on ${TRADE_FAIR.dates.display}, ${TRADE_FAIR.timings} at ${TRADE_FAIR.venue.full}.`,
  },
  [ROUTES.contact]: {
    title: 'Contact Us',
    description: `Office address, phone numbers, email, and community enquiry form for ${ORGANIZATION.name}.`,
  },
}

/**
 * Generates the domain-root `/llms.txt` document directly from `@/constants`
 * and `PRERENDER_ROUTES`. Excludes private CRM/login routes.
 * Note: Sitemaps are managed by the backend and are intentionally omitted here.
 */
export function generateLlmsTxt(
  customPages?: Record<string, { title: string; description: string }>,
): string {
  const siteUrl = ORGANIZATION.websiteUrl.replace(/\/+$/, '')
  const pageMap = customPages ?? DEFAULT_PUBLIC_PAGES

  const pageLines = PRERENDER_ROUTES.map((routePath) => {
    const entry = pageMap[routePath] ?? {
      title: routePath === '/' ? 'Home' : routePath.replace(/^\//, ''),
      description: ORGANIZATION.mottoEnglish,
    }
    const url = toCanonicalUrl(siteUrl, routePath)
    return `- [${entry.title}](${url}): ${entry.description}`
  }).join('\n')

  const wingLines = COMMITTEE_WINGS.map(
    (wing) => `- ${wing.name}: ${wing.description}`,
  ).join('\n')

  const serviceLines = CORE_SERVICES.map(
    (service) => `- ${service.title}: ${service.description}`,
  ).join('\n')

  return [
    `# ${ORGANIZATION.displayName} (${ORGANIZATION.name})`,
    '',
    `> ${ORGANIZATION.mottoEnglish}`,
    '',
    '## Organization Overview',
    '',
    `- Registered Name: ${ORGANIZATION.name}`,
    `- Motto: ${ORGANIZATION.logoTagline}`,
    `- Location: ${ORGANIZATION.addressLocality}, ${ORGANIZATION.addressRegion}, ${ORGANIZATION.addressCountry}`,
    `- Committee Wings: ${COMMITTEE_WINGS.length}`,
    `- Website: ${siteUrl}/`,
    '',
    '## Public Pages',
    '',
    pageLines,
    '',
    '## Committee Wings',
    '',
    wingLines,
    '',
    '## Community Services',
    '',
    serviceLines,
    '',
    '## Contact & Office',
    '',
    `- Mobile: ${ORGANIZATION.mobile}`,
    `- Landline: ${ORGANIZATION.landline}`,
    `- Email: ${ORGANIZATION.email}`,
    `- Address: ${ORGANIZATION.address}`,
    `- Hours: ${ORGANIZATION.workingHoursShort}`,
    '',
  ].join('\n')
}

/**
 * Generates an Agentic Resource Discovery (ARD 1.0 / ai-catalog.json) manifest
 * from the organisation's single source of truth.
 */
export function generateAiCatalogJson(): string {
  const siteUrl = ORGANIZATION.websiteUrl.replace(/\/+$/, '')
  const hostname = siteUrl.replace(/^https?:\/\//i, '')

  const catalog = {
    specVersion: '1.0',
    host: {
      displayName: `${ORGANIZATION.displayName} — ${ORGANIZATION.logoTagline}`,
      identifier: hostname,
      documentationUrl: `${siteUrl}/llms.txt`,
    },
    entries: [
      {
        identifier: `urn:ard:${hostname}:docs:llms`,
        displayName: `${ORGANIZATION.displayName} Machine-Readable Overview`,
        type: 'text/markdown',
        url: `${siteUrl}/llms.txt`,
        description: HOME_SEO.description,
        representativeQueries: [
          `What is ${ORGANIZATION.displayName}?`,
          `Who are the committee members of ${ORGANIZATION.displayName}?`,
          `How can I contact ${ORGANIZATION.displayName} in ${ORGANIZATION.addressLocality}?`,
        ],
      },
      {
        identifier: `urn:ard:${hostname}:web:members`,
        displayName: 'Committee Members Directory',
        type: 'text/html',
        url: toCanonicalUrl(siteUrl, ROUTES.membersCommittee),
        description: `Directory of committee members across Main Executive, Yuva, and Mahila committees.`,
        representativeQueries: [
          `List executive committee members of ${ORGANIZATION.displayName}`,
          `Who is the president of ${ORGANIZATION.displayName}?`,
        ],
      },
    ],
  }

  return `${JSON.stringify(catalog, null, 2)}\n`
}
