/**
 * Single source of truth for all shared website and CRM content, types,
 * route paths, navigation and seed data.
 *
 * Do not duplicate or hardcode these values inside modules or components.
 */

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

export const DONATE_URL = 'https://easebuzz.in/pay/AGARWALSAMAJKarRegd'

export const ROUTES = {
  home: '/',
  about: '/about',
  eventsSamaj: '/events/samaj',
  eventsMahila: '/events/mahila',
  gallery: '/gallery',
  blogs: '/blogs',
  blogDetail: '/blogs/:slug',
  tradeFair: '/atf-2.0',
  tradeFairAlias: '/atf-2.O',
  members: '/members',
  membersCommittee: '/members/committee',
  membersYuva: '/members/yuva',
  membersMahila: '/members/mahila',
  contact: '/contact',
  membership: '/membership',
  login: '/login',
  donate: '/donate',
  services: '/services',
  matrimony: '/matrimony',
  help: '/help',
  crm: '/crm',
  crmLifeTimeMembers: '/crm/life-time-members',
  crmPatronMembers: '/crm/patron-members',
  crmNewRegistrations: '/crm/new-registrations',
  crmPendingMid: '/crm/pending-mid',
  crmMemberView: '/crm/members/:id',
  crmMemberEdit: '/crm/members/:id/edit',
  crmMemberPrint: '/crm/members/:id/print',
  crmAssignMid: '/crm/members/:id/assign-mid',
  crmFamilyMembers: '/crm/family-members',
  crmFamilyMemberNew: '/crm/family-members/new',
  crmFamilyMemberEdit: '/crm/family-members/:id/edit',
  crmProfile: '/crm/profile',
  crmReports: '/crm/reports',
  crmMahilaEvents: '/crm/events/mahila',
  crmSamajEvents: '/crm/events/samaj',
  crmBookings: '/crm/bookings',
  crmWebsiteBlog: '/crm/website/blog',
  crmWebsiteBlogNew: '/crm/website/blog/new',
  crmWebsiteBlogEdit: '/crm/website/blog/:id/edit',
  crmWebsiteClients: '/crm/website/clients',
  crmWebsiteGallery: '/crm/website/gallery',
  crmWebsiteTestimonials: '/crm/website/testimonials',
  crmWebsiteFaq: '/crm/website/faq',
  crmWebsiteFaqNew: '/crm/website/faq/new',
  crmWebsiteFaqEdit: '/crm/website/faq/:id/edit',
  crmWebsiteCategories: '/crm/website/categories',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]

/** Converts an absolute ROUTES value into a child route segment for React Router. */
export function toChildPath(route: AppRoute): string {
  return route === ROUTES.home ? '' : route.replace(/^\//, '')
}

/** Converts a CRM ROUTES value into a child segment under the `/crm` parent route. */
export function toCrmChildPath(route: AppRoute): string {
  return route.replace(`${ROUTES.crm}/`, '')
}

/** Replaces a `:param` segment in a ROUTES template with an encoded value. */
export function buildRoutePath(route: AppRoute, params: Record<string, string | number>): string {
  return Object.entries(params).reduce(
    (path, [key, value]) => path.replace(`:${key}`, encodeURIComponent(String(value))),
    route as string,
  )
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

/** Base URL for website images served from the CRM public assets directory. */
export const IMAGE_BASE_URL =
  'https://agrawalsamaj.co/crmapi/public/assets/images/web_images/'

/** Resolves an image filename or nested folder path against the remote image base URL. */
export function imageAsset(path: string): string {
  return `${IMAGE_BASE_URL}${path.replace(/^\/+/, '')}`
}

// ---------------------------------------------------------------------------
// Organization
// ---------------------------------------------------------------------------

export const ORGANIZATION = {
  name: 'Agrawal Samaj (Karnataka) Regd.',
  shortName: 'Agrawal Samaj',
  displayName: 'Agrawal Samaj Karnataka',
  logoLine1: 'AGRAWAL SAMAJ',
  logoLine2: 'Karnataka • Regd.',
  logoTagline: 'Seva • Heritage • Unity',
  logoPath: imageAsset('logo.webp'),
  footerLogoPath: imageAsset('footer_logo.webp'),
  mottoHindi:
    'जातीय विकास, उन्नयन तथा सांस्कृतिक जागरण और सामाजिक ऐक्य की प्रतिनिधि संस्था',
  mottoEnglish:
    'A representative institution for community development, upliftment, cultural awakening, and social unity.',
  address: 'No. 152/1, 1st Floor, K.S. Garden, 4th Cross Lalbagh Road, Bangalore – 560027, Karnataka',
  addressShort: 'K.S. Garden, 4th Cross Lalbagh Road, Bangalore – 560027',
  addressStreet: 'No. 152/1, 1st Floor, K.S. Garden, 4th Cross Lalbagh Road',
  addressLocality: 'Bangalore',
  addressRegion: 'Karnataka',
  postalCode: '560027',
  addressCountry: 'IN',
  mobile: '+91 7892635602',
  mobileHref: 'tel:+917892635602',
  landline: '080-40949528',
  landlineHref: 'tel:08040949528',
  email: 'info@agrawalsamaj.co',
  emailHref: 'mailto:info@agrawalsamaj.co',
  // Static office hours (not from the company API).
  workingHours: [
    { days: 'Mon-Fri', hours: '9:00-19:00' },
    { days: 'Sat', hours: '10:00-17:00' },
  ],
  workingHoursShort: 'Mon-Fri: 9:00-19:00, Sat: 10:00-17:00',
  copyright: '© Copyright 2023. All Rights Reserved.',
  websiteUrl: 'https://www.agrawalsamaj.co',
  websiteLabel: 'agrawalsamaj.co',
  membershipFormPath: 'https://www.agrawalsamaj.co/assets/images/samajmembership_form.pdf',
  sourceUrl: 'https://www.agrawalsamaj.co',
} as const

export const API_CONFIG = {
  baseUrl: 'https://agrawalsamaj.co/crmapi/public/api',
  timeoutMs: 8000,
  // GET responses are cached in-memory for this long (ms) per endpoint so
  // page navigations / StrictMode double-effects don't burn the CRM rate limit.
  cacheTtlMs: 60000,
  // `getEventGalleryById/{id}` returns `events_images1..12` filenames whose
  // files are served from this legacy public directory (the API `image_url`
  // entry points at `crmapi/.../event_images/`, which 404s for these photos).
  eventGalleryImagesUrl: 'https://www.agrawalsamaj.co/public/app_images/multiple_images/',
  // Member photo / ID-proof document directories used by the CRM member screens
  // (matches the `image_url` entries returned by the live CRM member endpoints).
  memberImagesUrl: 'https://agrawalsamaj.co/crmapi/public/assets/images/members_images/',
  documentImagesUrl:
    'https://agrawalsamaj.co/crmapi/public/assets/images/members_document_images/',
  // Event thumbnails returned by the CRM `fetch-web-events` endpoints
  // (matches the `image_url` entries returned by the live CRM event endpoints).
  crmEventImagesUrl: 'https://agrawalsamaj.co/crmapi/public/assets/images/event_images/',
} as const

/** Home page SEO defaults. Mirrored statically in index.html for crawlers. */
export const HOME_SEO = {
  title: 'Agrawal Samaj Karnataka, Bengaluru | Community, Seva & Heritage',
  description:
    'Agrawal Samaj (Karnataka) Regd., Bengaluru — a representative institution for community development, upliftment, cultural awakening and social unity.',
  keywords:
    'Agrawal Samaj Karnataka, Agrawal Samaj Bangalore, Agrawal community Karnataka, Maharaja Agrasen, Agra Seva, community development, cultural awakening, social unity, matrimony, scholarships, Bengaluru',
  ogImage: imageAsset('hero-gathering.webp'),
  ogImageAlt: 'Members celebrating together at an Agrawal Samaj cultural gathering',
  ogImageWidth: 1152,
  ogImageHeight: 864,
  ogImageType: 'image/jpeg',
  locale: 'en_IN',
  themeColor: '#8e1b2e',
} as const

// ---------------------------------------------------------------------------
// Committees
// ---------------------------------------------------------------------------

export type WingId = 'main' | 'yuva' | 'mahila'

export interface CommitteeMember {
  id: string
  name: string
  role: string
  wing: WingId
  isOfficeBearer: boolean
  image?: string
}

export interface CommitteeWing {
  id: WingId
  name: string
  shortName: string
  description: string
  path: string
}

export const COMMITTEE_WINGS: CommitteeWing[] = [
  {
    id: 'main',
    name: 'Main Executive Committee',
    shortName: 'Executive Committee',
    description:
      'Office bearers and executive members who guide the Samaj, its seva initiatives and community governance.',
    path: ROUTES.membersCommittee,
  },
  {
    id: 'yuva',
    name: 'Yuva Committee',
    shortName: 'Yuva Committee',
    description:
      'The youth wing of the Samaj, leading fellowship, career, sports and leadership initiatives.',
    path: ROUTES.membersYuva,
  },
  {
    id: 'mahila',
    name: 'Mahila Committee',
    shortName: 'Mahila Committee',
    description:
      'The women’s wing of the Samaj, organising cultural, devotional and community welfare programmes.',
    path: ROUTES.membersMahila,
  },
]

export function getWing(wingId: WingId): CommitteeWing {
  const wing = COMMITTEE_WINGS.find((item) => item.id === wingId)
  if (!wing) throw new Error(`Unknown committee wing: ${wingId}`)
  return wing
}

export const COMMITTEE_WING_COUNT = COMMITTEE_WINGS.length

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------

export const AGRAWAL_GOTRAS_COUNT = 18

export const ABOUT_VISUAL = {
  image: imageAsset('hero-ceremony.webp'),
  alt: 'Community elders and leaders lighting the ceremonial lamp before the portrait of Maharaja Agrasen',
  caption: 'Lighting the ceremonial lamp before Maharaja Agrasen',
  label: 'Heritage in Every Ritual',
} as const

export const AGRASEN_HERITAGE = {
  eyebrow: 'Our Heritage',
  title: 'Maharaja Agrasen & the Origin of Agrawals',
  summary:
    'Maharaja Agrasen was a legendary Suryavanshi king of Agroha, revered as the founder of the Agrahari and Agrawal communities and remembered for his ideals of nationalism, socialism, equality and non-violence.',
  intro:
    'Maharaja Agrasen was a legendary Suryavanshi (Solar Dynasty) king who ruled over Agroha and is revered as the founder of the Agrahari and Agrawal communities in India. He was famous for his principles of nationalism, socialism, equality and non-violence, and was highly respected and admired by the people of his kingdom.',
  etymology: {
    word: 'AGRAWAL',
    components: [
      { term: 'Agra', meaning: 'Agrasen' },
      { term: 'Wal', meaning: 'Balak (Son)' },
    ],
    meaning: 'Agrawal means “Son of Agrasen”.',
    description:
      'The word “AGRAWAL” combines “Agra” (Agrasen) and “wal” (Balak / son). Members of the Agrawal community therefore carry forward the legacy of Maharaja Agrasen.',
  },
  quickFacts: [
    { id: 'lineage', label: 'Lineage', value: 'Suryavanshi' },
    { id: 'born', label: 'Born', value: '~5,185 years ago' },
    { id: 'kingdom', label: 'Kingdom', value: 'Agroha' },
    { id: 'gotras', label: 'Agrawal Gotras', value: '18' },
  ],
  chapters: [
    {
      id: 'birth',
      title: 'Birth & Suryavanshi Lineage',
      description:
        'A contemporary of Lord Krishna, Maharaja Agrasen was born about 5,185 years ago to King Vallabh of Pratap Nagar. As a Suryavanshi king who ruled over Agroha, he stood firmly for nationalism, socialism, equality and non-violence.',
    },
    {
      id: 'swayamvara',
      title: 'Swayamvara of Princess Madhavi',
      description:
        'Agrasen participated in the swayamvara of Princess Madhavi, daughter of King Nagaraja Kumud of the Naghavansh dynasty. Indra, the god of heaven and lord of storms and rains, also wanted to marry Madhavi, but she chose Agrasen as her husband.',
    },
    {
      id: 'tapasya',
      title: 'Tapasya & Goddess Lakshmi’s Blessing',
      description:
        'Guided by Lord Shiva, Maharaja Agrasen performed tapasya for Goddess Lakshmi. Pleased by his dedication, Goddess Lakshmi appeared and instructed him to begin business for the opulence of his people. From then on, the Agrawal community has followed the tradition of business.',
    },
    {
      id: 'gotras',
      title: '18 Gotras & the Mahabharata',
      description:
        'Maharaja Agrasen married Princess Madhavi and they had 18 children, from whom the 18 Agrawal gotras came into existence. He fought on the side of the Pandavas in the Mahabharata war.',
    },
  ],
  philosophy: {
    eyebrow: 'Pioneer of Socialism',
    title: 'One Brick and One Rupee',
    description:
      'Maharaja Agrasen announced the principle of “one brick and one rupee”. Every new family coming to the city was given one brick and one rupee on behalf of every family already living there — the bricks to build their house, and the money to begin business.',
    pillars: [
      {
        title: 'One Brick',
        description:
          'Every new family received one brick from every settled family of the city, so they could build their house with dignity.',
      },
      {
        title: 'One Rupee',
        description:
          'Every new family received one rupee from every settled family of the city, giving them the capital to start their business.',
      },
    ],
    note: 'In this way, Maharaja Agrasen came to be recognised as the pioneer of socialism — a tradition of shared prosperity that continues to inspire the community.',
  },
} as const

export const ABOUT_PAGE = {
  eyebrow: 'About Us • Heritage & Identity',
  title: 'Maharaja Agrasen & the Agrawal Legacy',
  description: `The story of Maharaja Agrasen, the origin of the Agrawal community, and the timeless values of equality, enterprise and seva that guide ${ORGANIZATION.displayName}.`,
  chaptersHeading: {
    eyebrow: 'The Life of a Legend',
    title: 'Milestones from the Agrasen Tradition',
    description:
      'From his birth in Pratap Nagar to the founding of the 18 gotras, the life of Maharaja Agrasen is a guiding light for generations.',
  },
  idealsHeading: {
    eyebrow: 'His Enduring Vision',
    title: 'Three Ideals of Maharaja Agrasen',
    description:
      'Maharaja Agrasen’s life was guided by three ideals that continue to shape the Agrawal community.',
  },
  honorsHeading: {
    eyebrow: 'Recognition',
    title: 'A Legacy Honoured by the Nation',
    description:
      'From a commemorative postage stamp to a national highway, India has honoured the memory and contribution of Maharaja Agrasen.',
  },
  impactHeading: {
    eyebrow: 'Community Impact',
    title: 'A Legacy of Enterprise & Seva',
    description:
      'Representing roughly 1% of India’s population, the Agrawal community contributes significantly to the nation’s economy and social welfare.',
  },
  profileHeading: {
    eyebrow: 'Our Organization',
    title: 'Serving the Community Today',
    description: `Registered details and office contact for ${ORGANIZATION.displayName}.`,
  },
  cta: {
    eyebrow: 'Join the Family',
    title: 'Be a Part of Our Growing Community',
    description:
      'Become a member, volunteer with Agra Seva, or reach out to the Samaj office. Every hand strengthens our community.',
    primary: { label: 'Become a Member', to: ROUTES.membership },
    secondary: { label: 'Donate to Agra Seva', to: DONATE_URL },
    tertiary: { label: 'Contact Us', to: ROUTES.contact },
  },
} as const

export const CORE_PRINCIPLES = [
  {
    id: 'democratic-governance',
    title: 'Democratic Governance',
    description:
      'Decisions for the community are taken collectively through committees and open participation, with every voice respected.',
  },
  {
    id: 'economic-equality',
    title: 'Economic Equality and Symmetry',
    description:
      'Prosperity is shared across families and no one begins alone, following the One Brick and One Rupee tradition.',
  },
  {
    id: 'social-equality',
    title: 'Social Equality',
    description:
      'Every member of the community is treated with equal dignity, respect and access to support.',
  },
] as const

export const AGRASEN_JAYANTI = {
  eyebrow: 'Festival of Devotion',
  title: 'Agrasen Jayanti',
  description:
    'Observed on Ekam (the 1st day) of Shukla Paksha in the Hindu month of Ashwin, marking the birth anniversary of Maharaja Agrasen.',
  detail:
    'Agrasen Jayanti is a renowned occasion observed with full gaiety and devotion by the Agrahari and Agrawal sects in honour of their revered forefather, Maharaja Agrasen, and to commemorate his birth anniversary.',
  highlight: 'Ekam • Shukla Paksha • Ashwin',
} as const

export const IMPACT_FIGURES = [
  {
    id: 'population',
    value: '~1%',
    label: 'Of India’s population',
    detail: 'The Agrawal community represents roughly 1% of India’s population.',
  },
  {
    id: 'income-tax',
    value: '25%+',
    label: 'Of India’s income tax',
    detail:
      'According to a survey, more than 25% of the country’s total income tax comes from the descendants of Agrasen.',
  },
  {
    id: 'donations',
    value: '82%',
    label: 'Of social & religious donations',
    detail: '82% of the country’s total social and religious donations come from the community.',
  },
  {
    id: 'gaushalas',
    value: '12,000',
    label: 'Of 14,000 Gaushalas across India',
    detail: 'Out of 14,000 gaushalas in India, 12,000 are run by the Agrawanshi Vaishya community.',
  },
] as const

export const NATIONAL_HONORS = [
  {
    id: 'postage-stamp',
    meta: '24 September 1949',
    title: 'Commemorative Postage Stamp',
    description:
      'On 24th September 1949, the Government of India issued a 24-paise postage stamp in the name of Maharaja Agrasen.',
  },
  {
    id: 'merchant-vessel',
    meta: 'Special Oil Carrier',
    title: 'Merchant Vessel “Maharaja Agrasen”',
    description:
      'The Government of India purchased a special oil carrier (ship) from South Korea for ₹360 crores and named it “Maharaja Agrasen”.',
  },
  {
    id: 'national-highway',
    meta: 'National Highway',
    title: 'National Highway 10',
    description: 'National Highway 10 (NH-10) is officially named after Maharaja Agrasen.',
  },
] as const

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export type EventCategory = 'samaj' | 'mahila'

export interface CommunityEvent {
  id: string
  title: string
  category: EventCategory
  date: string
  description: string
  image?: string
  imageAlt?: string
  /** Upcoming highlight shown on the home page and events page. */
  highlight?: boolean
  venue?: string
  time?: string
}

export const EVENT_CATEGORIES: Array<{
  id: EventCategory
  label: string
  description: string
  path: string
}> = [
  {
    id: 'samaj',
    label: 'Samaj Events',
    description: 'Community programmes, seva initiatives and festive gatherings of Agrawal Samaj (Karnataka) Regd.',
    path: ROUTES.eventsSamaj,
  },
  {
    id: 'mahila',
    label: 'Mahila Mandal Events',
    description: 'Cultural, devotional and fellowship programmes organised by the Mahila Committee.',
    path: ROUTES.eventsMahila,
  },
]

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------

export interface GalleryItem {
  id: string
  title: string
  category: EventCategory
  image?: string
  imageAlt?: string
  date: string
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

export type ServiceIconKey = 'counseling' | 'matrimony' | 'support'
export type QuickActionIconKey =
  | 'membership'
  | 'offline'
  | 'login'
  | 'help'
  | 'donate'
  | 'matrimony'

export interface CoreService {
  id: string
  title: string
  description: string
  icon: ServiceIconKey
  cta: string
  to: string
  highlights: string[]
}

export const CORE_SERVICES: CoreService[] = [
  {
    id: 'counseling',
    title: 'Counseling',
    description:
      'Community and family counseling along with environmental initiatives that keep our world green and favourable for all of us.',
    icon: 'counseling',
    cta: 'Talk to the Helpdesk',
    to: ROUTES.help,
    highlights: ['Community & family counseling', 'Tree plantation and green initiatives'],
  },
  {
    id: 'matrimony',
    title: 'Matrimony',
    description:
      '100% manually screened profiles. Search by location, community, profession and more from active profiles.',
    icon: 'matrimony',
    cta: 'Explore Profiles',
    to: ROUTES.matrimony,
    highlights: ['100% manually screened profiles', 'Search by location, community & profession'],
  },
  {
    id: 'support',
    title: '24/7 Support',
    description:
      'Support that is available throughout the day, 7 days a week and 365 days a year for community members.',
    icon: 'support',
    cta: 'Need Help',
    to: ROUTES.help,
    highlights: ['Available 24/7, 365 days a year', 'Immediate assistance for member families'],
  },
]

export interface QuickAction {
  id: string
  title: string
  description: string
  cta: string
  icon: QuickActionIconKey
  to?: string
  href?: string
}

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'online-membership',
    title: 'Online Membership',
    description: 'Apply for Life or Patron membership and join the Samaj directory online.',
    cta: 'Register Online',
    icon: 'membership',
    to: ROUTES.membership,
  },
  {
    id: 'agra-seva',
    title: 'Agra Seva (Donations)',
    description: 'Contribute to noble community welfare, medical relief, and education causes.',
    cta: 'Donate Now',
    icon: 'donate',
    to: DONATE_URL,
  },
  {
    id: 'community-matrimony',
    title: 'Community Matrimony',
    description: 'Find your life partner from verified profiles across the Agrawal community.',
    cta: 'Explore Profiles',
    icon: 'matrimony',
    to: ROUTES.matrimony,
  },
  {
    id: 'welfare-helpdesk',
    title: '24/7 Welfare Helpdesk',
    description: 'Immediate support and counseling for community members and families.',
    cta: 'Get Help',
    icon: 'help',
    to: ROUTES.help,
  },
]

// ---------------------------------------------------------------------------
// Membership
// ---------------------------------------------------------------------------

export type MembershipTierId = 'life' | 'patron'

export interface MembershipTier {
  id: MembershipTierId
  name: string
  entryFee: number
  membershipFee: number
  total: number
  description: string
  benefits: string[]
  featured?: boolean
}

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'life',
    name: 'Life Member',
    entryFee: 100,
    membershipFee: 5000,
    total: 5100,
    description: 'Lifetime membership of Agrawal Samaj (Karnataka) Regd. with full member privileges.',
    benefits: [
      'Lifetime membership of the Samaj',
      'Eligibility to vote and contest committee elections',
      'Access to community events, matrimony and helpdesk',
      'Inclusion in the member and family directory',
    ],
    featured: true,
  },
  {
    id: 'patron',
    name: 'Patron Life Member',
    entryFee: 100,
    membershipFee: 11000,
    total: 11100,
    description: 'For members who wish to contribute more deeply to community development and seva.',
    benefits: [
      'All Life Member privileges',
      'Recognition as a Patron Life Member',
      'Priority support for community seva initiatives',
      'Invitations to patron and office-bearer interactions',
    ],
  },
]

export const PAYMENT_MODES = ['UPI', 'NetBanking', 'Card', 'Cheque', 'Bank Transfer'] as const

export const MEMBERSHIP_FORM_SECTIONS = [
  {
    title: 'Personal Details',
    fields: [
      'Applicant Full Name',
      'Father’s / Husband’s Name',
      'Spouse Name',
      'Educational Qualification',
      'Date of Birth (DOB)',
      'Gender',
      'Gotra',
    ],
  },
  {
    title: 'Address & Contact',
    fields: [
      'Residential Address',
      'Office / Business Address',
      'Preferred Mailing Address (Residence / Office)',
      'City',
      'Pin Code',
      'Mobile Number',
      'Office Phone',
      'Residence Phone',
      'Email Address',
      'Website',
    ],
  },
  {
    title: 'Community Background',
    fields: ['Number of Years Residing in Bangalore', 'Membership in Other Organizations'],
  },
  {
    title: 'Family Details',
    fields: ['Family Member Name', 'Relationship with Applicant', 'Date of Birth / Age'],
  },
  {
    title: 'Documents & Verification',
    fields: [
      'Applicant Photo Upload',
      'Existing Member Introducer Name',
      'Introducer Membership No.',
      'Introducer Address & Phone',
    ],
  },
  {
    title: 'Payment Details',
    fields: ['Membership Tier Selection', 'Payment Mode', 'Transaction / Cheque Reference Number'],
  },
] as const

export function getMembershipTier(tierId: MembershipTierId): MembershipTier {
  const tier = MEMBERSHIP_TIERS.find((item) => item.id === tierId)
  if (!tier) throw new Error(`Unknown membership tier: ${tierId}`)
  return tier
}

/**
 * Option lists mirroring the reference CRM register form (`Register.jsx`).
 * Values are the exact strings the CRM API expects.
 */
export const GENDER_OPTIONS = ['Male', 'Female'] as const
export const BLOOD_GROUP_OPTIONS = [
  'A +',
  'A -',
  'B +',
  'B -',
  'O +',
  'O -',
  'AB +',
  'AB -',
] as const
export const ID_PROOF_OPTIONS = ['Aadhar Card', 'PassPort', 'Pan Card'] as const
export const YES_NO_OPTIONS = ['Yes', 'No'] as const
/** Admin member edit (`MemberEdit.jsx`) offers a third blood-donation choice. */
export const EDIT_DONATE_BLOOD_OPTIONS = ['Yes', 'No', 'In Emergency'] as const
export const MAIL_ADDRESS_OPTIONS = ['Residence', 'Office'] as const
export const MARITAL_OPTIONS = ['Yes', 'No'] as const
export const OTHER_ORG_OPTIONS = ['Yes', 'No'] as const

/** Fee options for the `priceaga` field, derived from MEMBERSHIP_TIERS. */
export const MEMBERSHIP_FEE_OPTIONS = MEMBERSHIP_TIERS.map((tier) => ({
  value: String(tier.total),
  tierId: tier.id,
  label: tier.name,
  breakdown: `Entry Fee: ${tier.entryFee} | Membership: ${tier.membershipFee.toLocaleString('en-IN')}`,
  amount: tier.total,
}))

/** Default membership fee value submitted by the register form. */
export const DEFAULT_MEMBERSHIP_FEE = String(getMembershipTier('life').total)

// ---------------------------------------------------------------------------
// Donate
// ---------------------------------------------------------------------------

export interface DonationCause {
  id: string
  title: string
  description: string
  icon: 'seva' | 'medical' | 'education' | 'welfare'
}

export const DONATION_CAUSES: DonationCause[] = [
  {
    id: 'agra-seva',
    title: 'Agra Seva General Fund',
    description: 'Please donate whole-heartedly for Agra Seva and become an Agra Sewak.',
    icon: 'seva',
  },
  {
    id: 'covid-medical',
    title: 'Covid Care & Medical Relief',
    description: 'Supports medical isolation, oxygen and healthcare relief initiatives like the Covid Care Centre.',
    icon: 'medical',
  },
  {
    id: 'education',
    title: 'Education & Scholarships',
    description: 'Helps meritorious students from member families pursue their education with confidence.',
    icon: 'education',
  },
  {
    id: 'annadanam',
    title: 'Annadanam & Family Welfare',
    description: 'Provides food, family welfare and community bonding support for families in need.',
    icon: 'welfare',
  },
]

export const DONATION_AMOUNT_PRESETS = [1100, 2100, 5100, 11111] as const

export function getDonationCause(causeId: string): DonationCause {
  return DONATION_CAUSES.find((cause) => cause.id === causeId) ?? DONATION_CAUSES[0]
}

// ---------------------------------------------------------------------------
// Help
// ---------------------------------------------------------------------------

export const HELPDESK_CATEGORIES = [
  'Community & Family Counseling',
  'Medical & Health Support',
  'Education & Scholarship',
  'Matrimony Assistance',
  'General Query',
] as const

export type HelpdeskCategory = (typeof HELPDESK_CATEGORIES)[number]

export const HELPDESK_PRIORITIES = ['low', 'medium', 'high'] as const
export type HelpdeskPriority = (typeof HELPDESK_PRIORITIES)[number]

export const HELPDESK_STATUSES = ['open', 'in-progress', 'resolved'] as const
export type HelpdeskStatus = (typeof HELPDESK_STATUSES)[number]

export interface HelpdeskService {
  id: string
  title: string
  description: string
  availability: string
}

export const HELPDESK_SERVICES: HelpdeskService[] = [
  {
    id: 'counseling',
    title: 'Community & Family Counseling',
    description: 'Confidential guidance and support for families and individuals in the community.',
    availability: 'By appointment',
  },
  {
    id: 'medical',
    title: 'Medical & Health Support',
    description: 'Help with hospital guidance, health camps and emergency medical relief requests.',
    availability: '24/7 helpline',
  },
  {
    id: 'education',
    title: 'Education & Scholarship Guidance',
    description: 'Information and assistance for scholarship applications and student support.',
    availability: 'Mon–Sat, office hours',
  },
  {
    id: 'general',
    title: 'General Community Assistance',
    description: 'Any other help or guidance you need from Agrawal Samaj (Karnataka) Regd.',
    availability: 'Mon–Sat, office hours',
  },
]

// ---------------------------------------------------------------------------
// Matrimony
// ---------------------------------------------------------------------------

export type MatrimonyGender = 'Bride' | 'Groom'
export type MatrimonyProfileStatus = 'verified' | 'pending' | 'paused'

export interface MatrimonyProfile {
  id: string
  profileId: string
  displayName: string
  gender: MatrimonyGender
  age: number
  height: string
  city: string
  education: string
  occupation: string
  description: string
  verified: boolean
  status: MatrimonyProfileStatus
}

export const MATRIMONY_PROFILES: MatrimonyProfile[] = [
  {
    id: 'mat-01',
    profileId: 'ASK-F-2081',
    displayName: 'Ananya A.',
    gender: 'Bride',
    age: 26,
    height: '5\'4"',
    city: 'Bengaluru',
    education: 'M.Com',
    occupation: 'Financial Analyst',
    description: 'Belongs to an Agrawal family settled in Bengaluru. Values family traditions and enjoys music and travel.',
    verified: true,
    status: 'verified',
  },
  {
    id: 'mat-02',
    profileId: 'ASK-M-1042',
    displayName: 'Rohit G.',
    gender: 'Groom',
    age: 29,
    height: '5\'10"',
    city: 'Bengaluru',
    education: 'B.Tech, MBA',
    occupation: 'Product Manager',
    description: 'Career-focused and family-oriented. Interested in entrepreneurship and community service.',
    verified: true,
    status: 'verified',
  },
  {
    id: 'mat-03',
    profileId: 'ASK-F-2096',
    displayName: 'Meera T.',
    gender: 'Bride',
    age: 25,
    height: '5\'3"',
    city: 'Mysuru',
    education: 'B.Ed',
    occupation: 'School Teacher',
    description: 'Warm and family-centric, with a keen interest in devotional music and cultural programmes.',
    verified: true,
    status: 'verified',
  },
  {
    id: 'mat-04',
    profileId: 'ASK-M-1058',
    displayName: 'Aditya J.',
    gender: 'Groom',
    age: 30,
    height: '5\'11"',
    city: 'Bengaluru',
    education: 'CA',
    occupation: 'Chartered Accountant',
    description: 'Practising chartered accountant from a business family in Bengaluru. Loves cricket and reading.',
    verified: true,
    status: 'verified',
  },
  {
    id: 'mat-05',
    profileId: 'ASK-F-2107',
    displayName: 'Shreya M.',
    gender: 'Bride',
    age: 27,
    height: '5\'5"',
    city: 'Hubballi',
    education: 'B.Des',
    occupation: 'Interior Designer',
    description: 'Creative professional who values family bonds, food and festive celebrations.',
    verified: false,
    status: 'pending',
  },
  {
    id: 'mat-06',
    profileId: 'ASK-M-1063',
    displayName: 'Karan B.',
    gender: 'Groom',
    age: 28,
    height: '5\'9"',
    city: 'Bengaluru',
    education: 'M.Tech',
    occupation: 'Software Engineer',
    description: 'Simple and ambitious, looking for a life partner who values family and mutual growth.',
    verified: false,
    status: 'paused',
  },
]

export function getVerifiedMatrimonyProfiles(): MatrimonyProfile[] {
  return MATRIMONY_PROFILES.filter((profile) => profile.status === 'verified')
}

// ---------------------------------------------------------------------------
// Crm
// ---------------------------------------------------------------------------

export type MemberStatus = 'active' | 'pending' | 'expired'

export interface MemberRecord {
  id: string
  memberId: string
  name: string
  email: string
  phone: string
  city: string
  tierId: MembershipTierId
  status: MemberStatus
  joinedOn: string
  familyMembers: number
}

export const MEMBER_RECORD_SEED: MemberRecord[] = [
  {
    id: 'member-001',
    memberId: 'ASK-2026-001',
    name: 'Rakesh Agrawal',
    email: 'rakesh.agrawal@example.com',
    phone: '+91 9845012301',
    city: 'Bengaluru',
    tierId: 'life',
    status: 'active',
    joinedOn: '2026-01-12',
    familyMembers: 4,
  },
  {
    id: 'member-002',
    memberId: 'ASK-2026-002',
    name: 'Priya Goyal',
    email: 'priya.goyal@example.com',
    phone: '+91 9845012302',
    city: 'Bengaluru',
    tierId: 'patron',
    status: 'active',
    joinedOn: '2026-02-03',
    familyMembers: 3,
  },
  {
    id: 'member-003',
    memberId: 'ASK-2026-003',
    name: 'Manoj Mittal',
    email: 'manoj.mittal@example.com',
    phone: '+91 9845012303',
    city: 'Mysuru',
    tierId: 'life',
    status: 'pending',
    joinedOn: '2026-11-18',
    familyMembers: 5,
  },
  {
    id: 'member-004',
    memberId: 'ASK-2026-004',
    name: 'Sneha Tayal',
    email: 'sneha.tayal@example.com',
    phone: '+91 9845012304',
    city: 'Bengaluru',
    tierId: 'life',
    status: 'active',
    joinedOn: '2026-04-22',
    familyMembers: 2,
  },
  {
    id: 'member-005',
    memberId: 'ASK-2026-005',
    name: 'Deepak Bansal',
    email: 'deepak.bansal@example.com',
    phone: '+91 9845012305',
    city: 'Hubballi',
    tierId: 'patron',
    status: 'active',
    joinedOn: '2026-06-09',
    familyMembers: 6,
  },
  {
    id: 'member-006',
    memberId: 'ASK-2026-006',
    name: 'Kavita Jindal',
    email: 'kavita.jindal@example.com',
    phone: '+91 9845012306',
    city: 'Bengaluru',
    tierId: 'life',
    status: 'expired',
    joinedOn: '2025-09-14',
    familyMembers: 3,
  },
]

export type DonationStatus = 'received' | 'pending'
export type DonationMethod = (typeof PAYMENT_MODES)[number]

export interface DonationRecord {
  id: string
  receiptNo: string
  donorName: string
  email: string
  phone: string
  causeId: string
  amount: number
  method: DonationMethod
  status: DonationStatus
  date: string
  note?: string
}

export const DONATION_RECORD_SEED: DonationRecord[] = [
  {
    id: 'donation-001',
    receiptNo: 'ASK-DN-4001',
    donorName: 'Rakesh Agrawal',
    email: 'rakesh.agrawal@example.com',
    phone: '+91 9845012301',
    causeId: 'agra-seva',
    amount: 11111,
    method: 'UPI',
    status: 'received',
    date: '2026-12-02',
    note: 'For Agra Seva',
  },
  {
    id: 'donation-002',
    receiptNo: 'ASK-DN-4002',
    donorName: 'Priya Goyal',
    email: 'priya.goyal@example.com',
    phone: '+91 9845012302',
    causeId: 'education',
    amount: 5100,
    method: 'NetBanking',
    status: 'received',
    date: '2026-11-24',
    note: 'Scholarship support',
  },
  {
    id: 'donation-003',
    receiptNo: 'ASK-DN-4003',
    donorName: 'Manoj Mittal',
    email: 'manoj.mittal@example.com',
    phone: '+91 9845012303',
    causeId: 'covid-medical',
    amount: 2500,
    method: 'UPI',
    status: 'pending',
    date: '2026-11-19',
    note: 'Medical relief',
  },
  {
    id: 'donation-004',
    receiptNo: 'ASK-DN-4004',
    donorName: 'Sneha Tayal',
    email: 'sneha.tayal@example.com',
    phone: '+91 9845012304',
    causeId: 'annadanam',
    amount: 2100,
    method: 'UPI',
    status: 'received',
    date: '2026-11-05',
  },
  {
    id: 'donation-005',
    receiptNo: 'ASK-DN-4005',
    donorName: 'Deepak Bansal',
    email: 'deepak.bansal@example.com',
    phone: '+91 9845012305',
    causeId: 'agra-seva',
    amount: 11000,
    method: 'Bank Transfer',
    status: 'received',
    date: '2026-10-28',
    note: 'Annual seva contribution',
  },
]

export type MessageStatus = 'new' | 'read' | 'replied'

export interface MessageRecord {
  id: string
  name: string
  email: string
  mobile: string
  subject: string
  message: string
  date: string
  status: MessageStatus
}

export const MESSAGE_RECORD_SEED: MessageRecord[] = [
  {
    id: 'message-001',
    name: 'Amit Agarwal',
    email: 'amit.agarwal@example.com',
    mobile: '+91 9900011122',
    subject: 'Membership enquiry',
    message: 'I would like to know the documents required for Life Membership and the offline form submission process.',
    date: '2026-12-11',
    status: 'new',
  },
  {
    id: 'message-002',
    name: 'Sunita Gupta',
    email: 'sunita.gupta@example.com',
    mobile: '+91 9900011133',
    subject: 'Matrimony registration',
    message: 'Please guide me on how to register a profile with the Agrawal Samaj matrimony desk.',
    date: '2026-12-08',
    status: 'read',
  },
  {
    id: 'message-003',
    name: 'Vikas Goyal',
    email: 'vikas.goyal@example.com',
    mobile: '+91 9900011144',
    subject: 'Agra Seva donation receipt',
    message: 'I made a donation last week. Kindly share the receipt for my records.',
    date: '2026-12-03',
    status: 'replied',
  },
  {
    id: 'message-004',
    name: 'Neha Jindal',
    email: 'neha.jindal@example.com',
    mobile: '+91 9900011155',
    subject: 'Volunteering with Yuva Committee',
    message: 'I am interested in volunteering for upcoming Samaj events. Who should I connect with?',
    date: '2026-11-29',
    status: 'read',
  },
]

export interface HelpdeskTicketRecord {
  id: string
  ticketNo: string
  requesterName: string
  phone: string
  city: string
  category: HelpdeskCategory
  subject: string
  details: string
  priority: HelpdeskPriority
  status: HelpdeskStatus
  createdAt: string
}

export const HELPDESK_TICKET_SEED: HelpdeskTicketRecord[] = [
  {
    id: 'ticket-001',
    ticketNo: 'ASK-HD-5001',
    requesterName: 'Ramesh Chand',
    phone: '+91 9880011101',
    city: 'Bengaluru',
    category: 'Medical & Health Support',
    subject: 'Hospital guidance for an elderly parent',
    details: 'Requesting guidance on empanelled hospitals and emergency medical relief support.',
    priority: 'high',
    status: 'open',
    createdAt: '2026-12-12',
  },
  {
    id: 'ticket-002',
    ticketNo: 'ASK-HD-5002',
    requesterName: 'Anjali Mittal',
    phone: '+91 9880011102',
    city: 'Mysuru',
    category: 'Education & Scholarship',
    subject: 'Scholarship application for daughter',
    details: 'Looking for details about the 2026-27 scholarship application process and required documents.',
    priority: 'medium',
    status: 'in-progress',
    createdAt: '2026-12-09',
  },
  {
    id: 'ticket-003',
    ticketNo: 'ASK-HD-5003',
    requesterName: 'Suresh Agarwal',
    phone: '+91 9880011103',
    city: 'Bengaluru',
    category: 'Community & Family Counseling',
    subject: 'Family counseling appointment',
    details: 'Requesting a confidential counseling session for a family matter.',
    priority: 'medium',
    status: 'resolved',
    createdAt: '2026-12-01',
  },
]

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------

export type HomeStatIcon = 'gotras' | 'members' | 'wings' | 'tax'

export interface HeroSlide {
  image?: string
  alt: string
  caption: string
}

export interface HeroStat {
  id: string
  value: string
  label: string
  icon: HomeStatIcon
}

export interface HomeLeader {
  id: string
  name: string
  role: string
  wingName: string
  image?: string
  imageAlt?: string
}

export interface HomeNewsItem {
  id: string
  badge: string
  tone: 'newsletter' | 'critical'
  title: string
  summary: string
  date: string
  image?: string
  to: string
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: ABOUT_VISUAL.image,
    alt: ABOUT_VISUAL.alt,
    caption: 'Together for a Better Tomorrow',
  },
  {
    image: imageAsset('hero-gathering.webp'),
    alt: 'Members celebrating together at an Agrawal Samaj cultural gathering',
    caption: 'Cultural Awakening • Rooted in Heritage',
  },
  {
    image: imageAsset('hero-seva.webp'),
    alt: 'Volunteers packing relief kits for Agra Seva initiatives',
    caption: 'Community Development • Seva in Action',
  },
]

export const HERO_STATS: HeroStat[] = [
  { id: 'gotras', value: String(AGRAWAL_GOTRAS_COUNT), label: 'Agrawal Gotras', icon: 'gotras' },
  // Live count comes from `getCommitteByType/{type}`; hidden when the CRM has
  // no committee members so the hero never advertises stale static numbers.
  { id: 'members', value: '0', label: 'Committee Members', icon: 'members' },
  { id: 'wings', value: String(COMMITTEE_WING_COUNT), label: 'Committee Wings', icon: 'wings' },
  { id: 'tax', value: '25%+', label: 'Of India’s Income Tax', icon: 'tax' },
]

/**
 * Curated home leadership strip shown when the CRM committee API returns no
 * members, preserving the community leadership showcase with portraits.
 */
export const HOME_LEADERS: HomeLeader[] = [
  {
    id: 'main-01',
    name: 'Subhash Bansal',
    role: 'President',
    wingName: 'Executive Committee',
    image: imageAsset('home/Subhash_Bansal.webp'),
    imageAlt: 'Portrait of Subhash Bansal, President of the Executive Committee',
  },
  {
    id: 'main-02',
    name: 'Satish Goyal',
    role: 'Secretary',
    wingName: 'Executive Committee',
    image: imageAsset('home/Satish_Goyal.webp'),
    imageAlt: 'Portrait of Satish Goyal, Secretary of the Executive Committee',
  },
  {
    id: 'mahila-01',
    name: 'Neeru Tayal',
    role: 'President',
    wingName: 'Mahila Committee',
    image: imageAsset('home/Neeru_Tayal.webp'),
    imageAlt: 'Portrait of Neeru Tayal, President of the Mahila Committee',
  },
  {
    id: 'yuva-01',
    name: 'Rohit Kedia',
    role: 'President',
    wingName: 'Yuva Committee',
    image: imageAsset('home/Rohit_Kedia.webp'),
    imageAlt: 'Portrait of Rohit Kedia, President of the Yuva Committee',
  },
]

export const HERO_COPY = {
  backgroundImage: imageAsset('home/hero-bg.webp'),
  eyebrow: 'Community Development • Upliftment • Cultural Awakening • Social Unity',
  titleLine1: 'Empowering Our Community',
  titleLine2: 'Honoring Our Heritage',
  description:
    'A representative institution for community development, upliftment, cultural awakening, and social unity — serving Agrawal families across Karnataka.',
  primaryCta: 'Register as a Member',
  secondaryCta: 'Donate to Agra Seva',
} as const

// ---------------------------------------------------------------------------
// Agrawal Trade Fair 2.0 — 2027
// ---------------------------------------------------------------------------

const ATF_WHATSAPP_BASE = 'https://wa.me/919945689369'

function atfWhatsApp(message: string): string {
  return `${ATF_WHATSAPP_BASE}?text=${encodeURIComponent(message)}`
}

export interface TradeFairHighlight {
  id: string
  value: string
  label: string
  icon: 'footfall' | 'industries' | 'stalls' | 'food'
}

export interface TradeFairPillar {
  id: 'vision' | 'mission' | 'values'
  title: string
  description?: string
  values?: string[]
}

export interface TradeFairLookingCategory {
  id: string
  label: string
  icon: string
}

export interface TradeFairObjective {
  id: string
  number: string
  title: string
  description: string
  icon: 'trophy' | 'handshake' | 'growth' | 'book' | 'community'
}

export interface TradeFairStallVariant {
  size: string
  price: number
}

export interface TradeFairStall {
  id: 'premium' | 'b2b' | 'food'
  name: string
  price: number
  priceSuffix?: string
  size: string
  description: string
  inclusions: string
  image: string
  imageAlt: string
  variants?: TradeFairStallVariant[]
  ctaLabel: string
  whatsappUrl: string
  tone: 'navy' | 'orange' | 'amber'
}

export interface TradeFairBenefit {
  title: string
  description: string
}

export interface TradeFairSponsorTier {
  id: 'title' | 'co-title' | 'powered-by' | 'gold' | 'silver'
  name: string
  price?: number
  priceLabel?: string
  slots: string
  icon: 'crown' | 'handshake' | 'bolt' | 'award' | 'medal'
  confirmed: boolean
  benefits: TradeFairBenefit[]
  benefitsNote?: string
  whatsappUrl: string
}

export interface TradeFairPartner {
  id: string
  name: string
  logo?: string
  wordmark: 'sattva' | 'pride' | 'yokohama' | 'godrej' | 'kvb' | 'au' | 'idfc'
}

export interface TradeFairPartnerGroup {
  id: 'title' | 'co-partner' | 'banking'
  label: string
  partners: TradeFairPartner[]
}

export interface TradeFairImpactStat {
  id: string
  value: string
  label: string
  note?: string
}

export interface TradeFairGalleryItem {
  id: string
  image: string
  alt: string
  caption: string
}

export interface TradeFairPublicityColumn {
  id: string
  title: string
  icon: 'megaphone' | 'monitor' | 'share'
  items: string[]
}

export interface TradeFairCommitteeMember {
  id: string
  role: string
  name: string
}

export interface TradeFairConvenor {
  id: string
  name: string
  phone: string
  phoneHref: string
}

export interface TradeFairExhibitorGroup {
  id: string
  label: string
  subtitle: string
  shortLabel: string
  items: string[]
}

export interface TradeFairFooterLink {
  label: string
  href: string
}

export interface TradeFairContent {
  name: string
  shortName: string
  edition: string
  tagline: string
  quote: string
  organiser: string
  presentedBy: string
  presentedByTagline: string
  dates: {
    isoStart: string
    isoEnd: string
    display: string
    short: string
    duration: string
  }
  timings: string
  venue: {
    name: string
    full: string
    city: string
    mapUrl: string
  }
  links: {
    brochure: string
    galleryDrive: string
    stallBooking: string
    visitorRegistration: string
    whatsapp: string
    email: string
  }
  hero: {
    image: string
    imageAlt: string
    showcaseImage: string
    showcaseAlt: string
    badgeImage: string
    badgeAlt: string
    sideImages: Array<{ image: string; alt: string }>
  }
  highlights: TradeFairHighlight[]
  pillars: TradeFairPillar[]
  pillarsAccentImage: string
  pillarsNote: string
  lookingFor: {
    title: string
    subtitle: string
    closingNote: string
    categories: TradeFairLookingCategory[]
  }
  objectives: {
    title: string
    intro: string
    items: TradeFairObjective[]
  }
  stalls: {
    eyebrow: string
    title: string
    subtitle: string
    items: TradeFairStall[]
    facilitiesTitle: string
    facilities: string[]
    note: string
  }
  sponsorship: {
    eyebrow: string
    title: string
    subtitle: string
    tiers: TradeFairSponsorTier[]
    note: string
  }
  partners: {
    eyebrow: string
    title: string
    subtitle: string
    groups: TradeFairPartnerGroup[]
  }
  impact: {
    eyebrow: string
    title: string
    subtitle: string
    backgroundImage: string
    stats: TradeFairImpactStat[]
  }
  gallery: {
    eyebrow: string
    title: string
    subtitle: string
    featured: TradeFairGalleryItem
    items: TradeFairGalleryItem[]
  }
  publicity: {
    title: string
    intro: string
    columns: TradeFairPublicityColumn[]
    tagline: string
  }
  venueSection: {
    eyebrow: string
    title: string
    subtitle: string
    image: string
    imageAlt: string
    datesLabel: string
    datesValue: string
    timingsLabel: string
    timingsValue: string
    venueLabel: string
    venueValue: string
    mapButtonLabel: string
    mapCaption: string
  }
  committee: {
    eyebrow: string
    title: string
    subtitle: string
    enquiryTitle: string
    members: TradeFairCommitteeMember[]
    convenors: TradeFairConvenor[]
    email: string
    whatsappUrl: string
  }
  footer: {
    tagline: string
    copyright: string
    editionNote: string
    links: TradeFairFooterLink[]
  }
  exhibitorGroups: TradeFairExhibitorGroup[]
  exhibitorDirectoryLabel: string
}

export const TRADE_FAIR: TradeFairContent = {
  name: 'Agrawal Trade Fair 2.0',
  shortName: 'ATF 2.0',
  edition: '2nd Edition • 2027',
  tagline: 'Bengaluru • Mega B2B & B2C Business Expo',
  quote: 'Where 20,000+ Opportunities & Leading Brands Unite Under One Roof',
  organiser: 'Agrawal Samaj Karnataka (Regd.)',
  presentedBy: 'SATTVA',
  presentedByTagline: "TRUST, IT'S WHAT WE BUILD.",
  dates: {
    isoStart: '2027-01-23T09:00:00+05:30',
    isoEnd: '2027-01-24T18:00:00+05:30',
    display: '23rd & 24th January, 2027',
    short: '23rd & 24th Jan, 2027',
    duration: '2 Days',
  },
  timings: '09:00 AM – 06:00 PM',
  venue: {
    name: 'Princess Shrine, Palace Ground',
    full: 'Princess Shrine, Palace Ground, Gate No. 9, Bengaluru',
    city: 'Bengaluru',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Princess+Shrine%2C+Palace+Ground%2C+Gate+No.+9%2C+Bengaluru',
  },
  links: {
    brochure: imageAsset('trade-fair/Agrawal-Trade-Fair-2027-Brochure.pdf'),
    galleryDrive: 'https://drive.google.com/drive/folders/1Hdh3EOtwYpFjivGgYHcANn6_XipWlLvI',
    stallBooking: atfWhatsApp(
      'Hello, I am interested in booking a stall at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the availability and details.',
    ),
    visitorRegistration: atfWhatsApp(
      'Hello, I would like to register as a visitor for Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the registration details.',
    ),
    whatsapp: atfWhatsApp(
      'Hello, I have an enquiry about Agrawal Trade Fair 2.0 (23-24 January 2027).',
    ),
    email: 'info@agrawalsamaj.co',
  },
  hero: {
    image: imageAsset('trade-fair/hero-banner-bg.webp'),
    imageAlt: 'Agrawal Trade Fair 2.0 exhibition banner backdrop with Bengaluru Palace heritage skyline and indoor trade booths',
    showcaseImage: imageAsset('trade-fair/hero-expo-hall.webp'),
    showcaseAlt: 'Bustling indoor B2B and B2C exhibition hall corridor at Agrawal Trade Fair 2.0 in Bengaluru',
    badgeImage: imageAsset('trade-fair/edition-seal-2027.webp'),
    badgeAlt: '2nd Edition 2027 official emblem',
    sideImages: [
      {
        image: imageAsset('trade-fair/hero-side-1.webp'),
        alt: 'Visitors walking through a bustling indoor exhibition aisle at Agrawal Trade Fair 2025',
      },
      {
        image: imageAsset('trade-fair/hero-side-2.webp'),
        alt: 'Exhibitors and buyers interacting at a stall during Agrawal Trade Fair 2025',
      },
    ],
  },
  highlights: [
    { id: 'footfalls', value: '20,000+', label: 'Expected Footfalls', icon: 'footfall' },
    { id: 'industries', value: '20+', label: 'Industries', icon: 'industries' },
    { id: 'stalls', value: 'Premium & B2B', label: 'Exhibition Stalls', icon: 'stalls' },
    { id: 'food', value: 'Curated', label: 'Food Zone', icon: 'food' },
  ],
  pillars: [
    {
      id: 'vision',
      title: 'Our Vision',
      description:
        'To increase bonding and togetherness within our community to strengthen our people — building a community where everyone, regardless of experience or background, can explore their creativity and connect with others.',
    },
    {
      id: 'mission',
      title: 'Our Mission',
      description:
        'To promote and support strategic giving, fostering impactful philanthropy that addresses systemic challenges, empowers communities, and advances social equality for a more inclusive and equitable society.',
    },
    {
      id: 'values',
      title: 'Our Values',
      values: [
        'Trust',
        'Flexibility',
        'Support',
        'Dedication',
        'Collaboration',
        'Resilience',
        'Innovation',
      ],
    },
  ],
  pillarsAccentImage: imageAsset('trade-fair/pillar-sunrise.webp'),
  pillarsNote:
    "Rooted in Maharaja Agrasen's Ideals — Building a Stronger, Connected Community",
  lookingFor: {
    title: 'WWho Can Participate?',
    subtitle:
      'Showcase your business, connect with potential customers and discover new opportunities across diverse industries.',
    closingNote: 'Many More Dynamic Ventures Are Welcomed',
    categories: [
      { id: 'real-estate', label: 'Real Estate', icon: 'building' },
      { id: 'stationery', label: 'Stationery', icon: 'pencil' },
      { id: 'interior-design', label: 'Interior Design', icon: 'armchair' },
      { id: 'chemicals', label: 'Chemicals', icon: 'flask' },
      { id: 'education', label: 'Education', icon: 'graduation' },
      { id: 'holiday-tours', label: 'Holiday Tours & Travels', icon: 'plane' },
      { id: 'start-ups', label: 'Start-Ups', icon: 'rocket' },
      { id: 'textile-industry', label: 'Textile Industry', icon: 'layers' },
      { id: 'banking-insurance', label: 'Banking & Insurance', icon: 'landmark' },
      { id: 'household', label: 'Household (Grih Udyog, Aachar, Papad)', icon: 'home' },
      { id: 'steel-industry', label: 'Steel Industry', icon: 'factory' },
      { id: 'organic-food', label: 'Organic Food', icon: 'leaf' },
      { id: 'ceramics', label: 'Ceramics', icon: 'boxes' },
      { id: 'logistics', label: 'Logistics', icon: 'truck' },
      { id: 'boutique-fashion', label: 'Boutique & Fashion', icon: 'shirt' },
      { id: 'plastic-industries', label: 'Plastic Industries', icon: 'package' },
      { id: 'automobile', label: 'Automobile', icon: 'car' },
      { id: 'e-commerce', label: 'E-Commerce', icon: 'cart' },
      { id: 'electric-vehicles', label: 'Electric Vehicles', icon: 'zap' },
      { id: 'pharma', label: 'Pharma', icon: 'pill' },
      { id: 'builders-developers', label: 'Builders & Developers', icon: 'hardhat' },
      { id: 'toys', label: 'Toys', icon: 'toy' },
    ],
  },
  objectives: {
    title: 'Objectives of the Trade Fair',
    intro:
      'Organizing an open trade fair in its 2nd Edition to showcase and promote Agrawal community products, services, and industries across B2B and B2C sectors.',
    items: [
      {
        id: 'showcase',
        number: '01',
        title: 'Showcase Excellence',
        description: 'Highlight the quality, innovation, and diversity of Agrawal businesses.',
        icon: 'trophy',
      },
      {
        id: 'networking',
        number: '02',
        title: 'Facilitate Networking',
        description:
          'Create high-value opportunities for businesses, entrepreneurs, and consumers to connect.',
        icon: 'handshake',
      },
      {
        id: 'growth',
        number: '03',
        title: 'Boost Growth',
        description:
          'Drive market expansion and sales by connecting businesses with potential clients.',
        icon: 'growth',
      },
      {
        id: 'knowledge',
        number: '04',
        title: 'Knowledge Sharing',
        description:
          'Conduct workshops and discussions on industry trends and business strategies.',
        icon: 'book',
      },
      {
        id: 'community',
        number: '05',
        title: 'Community Engagement',
        description:
          'Strengthen the Agrawal business identity and engage a wider audience.',
        icon: 'community',
      },
    ],
  },
  stalls: {
    eyebrow: 'Exhibition Participation',
    title: 'Exhibition Stalls & Booking',
    subtitle:
      'Choose the right stall for your business and showcase your products to 20,000+ visitors.',
    items: [
      {
        id: 'premium',
        name: 'Premium Stall',
        price: 150000,
        priceSuffix: 'Onwards',
        size: '6 m × 3 m Onwards',
        description: 'Ideal for leading brands with high visibility.',
        inclusions: 'Custom Food Coupons, Tables, Chairs, Plug Point for Laptop & TV',
        image: imageAsset('trade-fair/stall-premium-card.webp'),
        imageAlt: 'Premium 6 m × 3 m custom-built exhibition pavilion for Agrawal Trade Fair 2.0',
        variants: [
          { size: '6 m × 3 m', price: 150000 },
          { size: '6 m × 4 m', price: 200000 },
          { size: '6 m × 6 m', price: 300000 },
        ],
        ctaLabel: 'Book Premium Stall',
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in booking a Premium Stall at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the availability and details.',
        ),
        tone: 'navy',
      },
      {
        id: 'b2b',
        name: 'B2B Stall',
        price: 50000,
        size: '10 ft × 10 ft',
        description: 'Perfect for business networking and lead generation.',
        inclusions: '2 Food Coupons, 3 Tables, 2 Chairs, Plug Point for Laptop & TV',
        image: imageAsset('trade-fair/stall-b2b-card.webp'),
        imageAlt: 'Modular 10 ft × 10 ft B2B exhibition stall inside the Agrawal Trade Fair 2.0 hall',
        ctaLabel: 'Book B2B Stall',
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in booking a B2B Stall at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the availability and details.',
        ),
        tone: 'orange',
      },
      {
        id: 'food',
        name: 'Food Stall',
        price: 31000,
        size: '20 ft × 20 ft',
        description: 'Be part of the curated Food Zone.',
        inclusions: 'Tables, Chairs, Plug Point & Food Counter Setup',
        image: imageAsset('trade-fair/stall-food-card.webp'),
        imageAlt: 'Curated 20 ft × 20 ft Food Zone canopy pavilion at Agrawal Trade Fair 2.0',
        ctaLabel: 'Book Food Stall',
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in booking a Food Stall at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the availability and details.',
        ),
        tone: 'amber',
      },
    ],
    facilitiesTitle: 'Stall Facilities',
    facilities: [
      'Stall Setup & Basic Branding',
      'Power Supply',
      'Lighting',
      'Security & Event Support',
      'Common Amenities',
      'High Visitor Footfall',
    ],
    note: 'GST applicable • T&C apply*',
  },
  sponsorship: {
    eyebrow: 'Be a Key Partner',
    title: 'Sponsorship Opportunities',
    subtitle:
      'Gain high brand visibility, strong market presence and direct engagement with a large business audience.',
    tiers: [
      {
        id: 'title',
        name: 'Title Sponsor',
        slots: 'Exclusive',
        icon: 'crown',
        confirmed: true,
        whatsappUrl: atfWhatsApp(
          'Hello, I would like to connect regarding sponsorship opportunities at Agrawal Trade Fair 2.0 (23-24 January 2027).',
        ),
        benefits: [
          {
            title: 'Maximum Brand Visibility',
            description:
              'Exclusive naming rights and prominent logo placement across all event materials.',
          },
          {
            title: 'Media Coverage',
            description:
              'Featured in press releases, interviews, and extensive promotional campaigns.',
          },
          {
            title: 'Targeted Audience Engagement',
            description:
              "Direct access to the event's high-intent business and consumer audience.",
          },
          {
            title: 'On-Site Promotion',
            description:
              'Opportunities to showcase products, services, or set up interactive booths.',
          },
          {
            title: 'Digital Presence',
            description:
              'Featured in social media campaigns, hashtags, and online promotions.',
          },
          {
            title: 'Credibility Boost',
            description:
              'Association with a flagship 2nd-edition community trade fair enhances brand trust.',
          },
          {
            title: 'Networking Opportunities',
            description:
              'Direct access to industry leaders, influencers, and key stakeholders.',
          },
          {
            title: 'Tailored Marketing',
            description:
              'Custom branding opportunities including contests, product placement, and VIP perks.',
          },
          {
            title: 'Strong ROI',
            description:
              'Increased business leads, partnerships, and long-term customer loyalty.',
          },
        ],
      },
      {
        id: 'co-title',
        name: 'Co-Title Sponsor',
        price: 1100000,
        slots: '4 Slots',
        icon: 'handshake',
        confirmed: false,
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in the Co-Title Sponsorship (₹11,00,000) at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the details.',
        ),
        benefits: [
          {
            title: 'Shared Branding',
            description:
              'Prominent visibility alongside the Title Sponsor, with branding across event materials and promotions.',
          },
          {
            title: 'Cost Efficiency',
            description:
              'Achieves high-impact exposure at a lower investment than the flagship Title Sponsorship.',
          },
          {
            title: 'Media Exposure',
            description:
              'Featured in event advertisements, press releases, and media coverage alongside the Title Sponsor.',
          },
          {
            title: 'Marketing Flexibility',
            description:
              'Opportunities to showcase products, services, or set up interactive exhibition booths.',
          },
          {
            title: 'Digital Recognition',
            description:
              'Featured across social media campaigns, hashtags, and online event promotions.',
          },
          {
            title: 'Credibility Boost',
            description:
              'Strengthens brand trust and market stature through official association with a flagship 2nd-edition expo across event websites and communications.',
          },
        ],
      },
      {
        id: 'powered-by',
        name: 'Powered By Sponsor',
        price: 551000,
        slots: '8 Slots',
        icon: 'bolt',
        confirmed: false,
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in the Powered By Sponsorship (₹5,51,000) at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the benefit entitlements.',
        ),
        benefits: [],
        benefitsNote:
          'Detailed benefit entitlements for the Powered By Sponsor tier (8 Slots • ₹5,51,000 + GST) are shared directly by the organising team on request.',
      },
      {
        id: 'gold',
        name: 'Gold Sponsor',
        price: 200000,
        slots: '12 Slots',
        icon: 'award',
        confirmed: false,
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in the Gold Sponsorship (₹2,00,000) at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the benefit entitlements.',
        ),
        benefits: [],
        benefitsNote:
          'Detailed benefit entitlements for the Gold Sponsor tier (12 Slots • ₹2,00,000 + GST) are shared directly by the organising team on request.',
      },
      {
        id: 'silver',
        name: 'Silver Sponsor',
        price: 100000,
        slots: '25 Slots',
        icon: 'medal',
        confirmed: false,
        whatsappUrl: atfWhatsApp(
          'Hello, I am interested in the Silver Sponsorship (₹1,00,000) at Agrawal Trade Fair 2.0 (23-24 January 2027). Please share the benefit entitlements.',
        ),
        benefits: [],
        benefitsNote:
          'Detailed benefit entitlements for the Silver Sponsor tier (25 Slots • ₹1,00,000 + GST) are shared directly by the organising team on request.',
      },
    ],
    note: 'GST applicable • T&C apply*',
  },
  partners: {
    eyebrow: 'Our Supporters',
    title: 'Our Sponsors & Partners',
    subtitle:
      'Our valued partners who make Agrawal Trade Fair 2.0 a grand platform.',
    groups: [
      {
        id: 'title',
        label: 'Title Sponsor',
        partners: [
          {
            id: 'sattva',
            name: 'SATTVA',
            logo: '/assets/Sattva_Logo.png',
            wordmark: 'sattva',
          },
        ],
      },
      {
        id: 'co-partner',
        label: 'Co-Partners',
        partners: [
          {
            id: 'pride-group',
            name: 'Pride Group',
            logo: '/assets/Pride_Group_Logo.png',
            wordmark: 'pride',
          },
          {
            id: 'yokohama',
            name: 'Yokohama',
            logo: '/assets/Yokohama_Logo.png',
            wordmark: 'yokohama',
          },
          {
            id: 'godrej-properties',
            name: 'Godrej Properties',
            logo: '/assets/Godrej_Properties_Logo.svg',
            wordmark: 'godrej',
          },
        ],
      },
      {
        id: 'banking',
        label: 'Banking Partners',
        partners: [
          {
            id: 'karur-vysya-bank',
            name: 'Karur Vysya Bank',
            logo: '/assets/Karur_Vysya_Bank_Logo.svg',
            wordmark: 'kvb',
          },
          {
            id: 'au-small-finance-bank',
            name: 'AU Small Finance Bank',
            logo: '/assets/AU_Small_Finance_Bank_Logo.svg',
            wordmark: 'au',
          },
          {
            id: 'idfc-first-bank',
            name: 'IDFC FIRST Bank',
            logo: '/assets/IDFC_First_Bank_Logo.svg',
            wordmark: 'idfc',
          },
        ],
      },
    ],
  },
  impact: {
    eyebrow: 'Previous Edition (2025)',
    title: 'Event Impact & Highlights',
    subtitle:
      'A grand success that created valuable business opportunities and lasting partnerships.',
    backgroundImage: imageAsset('trade-fair/impact-banner-bg.webp'),
    stats: [
      {
        id: 'footfalls',
        value: '20,000+',
        label: 'Expected Footfalls',
        note: 'ATF 2.0 projection',
      },
      {
        id: 'brands',
        value: '156+',
        label: 'Exhibitors (2025)',
        note: 'Participating Brands',
      },
      { id: 'industries', value: '20+', label: 'Industries' },
      { id: 'visibility', value: 'High', label: 'Brand Visibility' },
      { id: 'leads', value: 'Multiple', label: 'Business Leads' },
      { id: 'partnerships', value: 'Strong', label: 'Partnerships' },
    ],
  },
  gallery: {
    eyebrow: 'Previous Edition (2025)',
    title: 'Event Gallery',
    subtitle:
      'Glimpses from our last Trade Fair – stalls, visitors, business interactions and memorable moments.',
    featured: {
      id: 'featured',
      image: imageAsset('trade-fair/gallery-01.webp'),
      alt: 'Visitors and exhibitors at the indoor exhibition aisles of Agrawal Trade Fair 2025',
      caption: 'Event Highlights – 2025',
    },
    items: [
      {
        id: 'aisles',
        image: imageAsset('trade-fair/gallery-01.webp'),
        alt: 'Bustling indoor exhibition aisles at Agrawal Trade Fair 2025',
        caption: 'Bustling indoor exhibition aisles',
      },
      {
        id: 'buyers',
        image: imageAsset('trade-fair/gallery-02.webp'),
        alt: 'Exhibitors and buyers interacting at Agrawal Trade Fair 2025',
        caption: 'Direct exhibitor & buyer interactions',
      },
      {
        id: 'ribbon',
        image: imageAsset('trade-fair/gallery-03.webp'),
        alt: 'Inaugural ribbon-cutting ceremony at Agrawal Trade Fair 2025',
        caption: 'Inaugural ribbon-cutting ceremony',
      },
      {
        id: 'pavilions',
        image: imageAsset('trade-fair/gallery-04.webp'),
        alt: 'Custom-built corporate brand pavilions at Agrawal Trade Fair 2025',
        caption: 'Custom-built corporate pavilions',
      },
      {
        id: 'food',
        image: imageAsset('trade-fair/gallery-05.webp'),
        alt: 'Outdoor food court and community lawn at Agrawal Trade Fair 2025',
        caption: 'Outdoor food court & community lawn',
      },
      {
        id: 'twilight',
        image: imageAsset('trade-fair/gallery-06.webp'),
        alt: 'Illuminated twilight panorama of the Agrawal Trade Fair 2025 grounds',
        caption: 'Illuminated twilight expo panorama',
      },
      {
        id: 'lamp',
        image: imageAsset('trade-fair/gallery-07.webp'),
        alt: 'Dignitaries lighting the ceremonial lamp at the Agrawal Trade Fair 2025 opening',
        caption: 'Opening ceremony — lighting of the lamp',
      },
      {
        id: 'gate',
        image: imageAsset('trade-fair/gallery-08.webp'),
        alt: 'Royal entrance gate of Palace Ground, Bengaluru, dressed for Agrawal Trade Fair 2025',
        caption: 'Palace Ground royal entrance gate',
      },
      {
        id: 'outdoor',
        image: imageAsset('trade-fair/gallery-09.webp'),
        alt: 'Vibrant outdoor exhibition stalls plaza at Agrawal Trade Fair 2025',
        caption: 'Vibrant outdoor exhibition stalls plaza',
      },
      {
        id: 'stage',
        image: imageAsset('trade-fair/gallery-10.webp'),
        alt: 'Organising committee and volunteers at the Agrawal Trade Fair 2025 stage finale',
        caption: 'Organising committee & stage finale',
      },
    ],
  },
  publicity: {
    title: 'Marketing & Publicity Plan',
    intro:
      'A comprehensive multi-channel campaign to ensure maximum visibility, brand reach and footfall.',
    columns: [
      {
        id: 'statewide',
        title: 'Statewide Publicity',
        icon: 'megaphone',
        items: [
          'Print media & newspaper ads (English, Kannada & Hindi)',
          'FM radio promotions across Bengaluru & Karnataka',
          'Posters & voluntary car branding statewide',
          'Invitations to trade bodies, associations & Samaj chapters',
          'Special event souvenir & commemorative magazine',
        ],
      },
      {
        id: 'digital',
        title: 'Digital Outreach',
        icon: 'monitor',
        items: [
          'WhatsApp outreach across 200+ community & business groups',
          'Direct invitations to industrialists, traders & entrepreneurs',
          'Online event promotions & registration links',
          'Digital and print event brochure distribution',
          'Exhibitor spotlight and sponsor promotion',
        ],
      },
      {
        id: 'social',
        title: 'Social Media Marketing',
        icon: 'share',
        items: [
          'Instagram Reels, Stories & geo-targeted ads',
          'Facebook event page & B2B/B2C ad campaigns',
          'YouTube promo trailers, Shorts & aftermovies',
          'Bengaluru & Karnataka influencer collaborations',
          'Exhibitor features, countdowns & live coverage',
        ],
      },
    ],
    tagline: 'Targeted. Multi-Channel. High Visibility. Maximum Footfall.',
  },
  venueSection: {
    eyebrow: 'Event Details',
    title: 'Event Venue & Timings',
    subtitle:
      'Join us at the prime venue in Bengaluru for two days of business, networking and opportunities.',
    image: imageAsset('trade-fair/venue-palace.webp'),
    imageAlt: 'Bengaluru Palace at Palace Ground, the landmark near the Agrawal Trade Fair 2.0 venue',
    datesLabel: 'Event Dates',
    datesValue: '23rd & 24th January, 2027',
    timingsLabel: 'Event Timings',
    timingsValue: '09:00 AM – 06:00 PM',
    venueLabel: 'Venue',
    venueValue: 'Princess Shrine, Palace Ground, Gate No. 9, Bengaluru',
    mapButtonLabel: 'View on Google Maps',
    mapCaption: 'Princess Shrine · Palace Ground · Gate No. 9',
  },
  committee: {
    eyebrow: 'Event Team',
    title: 'Organizing Committee & Contact',
    subtitle: 'The team behind Agrawal Trade Fair 2.0',
    enquiryTitle: 'For Enquiry & Participation',
    members: [
      { id: 'president', role: 'President', name: 'Subhash Bansal' },
      { id: 'vp-1', role: 'Vice President', name: 'Sanjay Jallan' },
      { id: 'vp-2', role: 'Vice President', name: 'Lalit Gupta' },
      { id: 'secretary', role: 'Secretary', name: 'Satish Goyal' },
      { id: 'treasurer', role: 'Treasurer', name: 'Ankit Modi' },
    ],
    convenors: [
      { id: 'vikram', name: 'Vikram Agarwal', phone: '99456 89369', phoneHref: 'tel:+919945689369' },
      { id: 'rohit', name: 'Rohit Kedia', phone: '99729 25515', phoneHref: 'tel:+919972925515' },
      { id: 'ashok', name: 'Ashok Agarwal', phone: '93417 12541', phoneHref: 'tel:+919341712541' },
      { id: 'vinod', name: 'Vinod Garg', phone: '81239 08037', phoneHref: 'tel:+918123908037' },
      { id: 'manish', name: 'Manish Agarwal', phone: '90198 88088', phoneHref: 'tel:+919019888088' },
    ],
    email: 'info@agrawalsamaj.co',
    whatsappUrl: atfWhatsApp(
      'Hello, I would like to know more about Agrawal Trade Fair 2.0 (23-24 January 2027).',
    ),
  },
  footer: {
    tagline: 'Bengaluru • Mega B2B & B2C Business Expo',
    copyright: '© 2027 Agrawal Samaj Karnataka (Regd.). All Rights Reserved.',
    editionNote: 'Agrawal Trade Fair 2.0 — 2nd Edition',
    links: [
      { label: 'Home', href: ROUTES.home },
      { label: 'About Event', href: '#about' },
      { label: 'Stalls', href: '#stalls' },
      { label: 'Sponsorship', href: '#sponsorship' },
      { label: 'Exhibitors', href: '#exhibitors' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Venue', href: '#venue' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  exhibitorDirectoryLabel: '156+ Participating Brands & Businesses',
  exhibitorGroups: [
    {
      id: 'premium',
      label: 'Premium Stall',
      shortLabel: 'Premium Stall',
      subtitle: 'Flagship Brands & Pavilions',
      items: [
        'Pride Group',
        'Prince System Pvt. Ltd.',
        'Watertec India Pvt. Ltd.',
        'Aspire Properties and Ventures',
        'VRKP Group',
        'Sudarshan Pipes and Fittings',
        'Jyothi Gas',
        'Yokohama Tyres',
        'Shyam Lawns',
        'Bhawani Enterprises',
        'Tippers And Trailers',
        'Sharanya Developers',
        'Keya Homes',
        'Vaibhav Homes',
        'Dhitya Techsol India Private Limited',
        'UPCITI EV',
        'S D P STONES',
        'Suntrop Solar',
        'A-One Plast',
        'Guru Punvaanii Properties',
        'Varashree Jewellery',
        'Buzzer Gadgets',
        'Kaveri Generator',
      ],
    },
    {
      id: 'b2b',
      label: 'B2B',
      shortLabel: 'B2B',
      subtitle: 'Business-to-Business Exhibitors',
      items: [
        'Prestige Marketing',
        'Indradhanush Masterbatch Private Limited',
        'M. Hanumantha Rao',
        'Silver Gallery',
        'AirTB.in',
        'SNB Home Solution / EBCO',
        'Ratnakar Impex Luciya Toys Shop',
        'Bajaj Allianz Life Insurance',
        'Farm Masters',
        'Hindware - Calcutta Tube Centre',
        'Maskum',
        'Somany Sanitary',
        'COSMO FLOOR',
        'Karur Vysya Bank',
        'Dhatri Estates',
        'Fawn24 X Rukinder Kumar',
        'Sri Bhagyalakshmi',
        'Amsan Technologies Tally Partner',
        'Laxmi Yamaha',
        'Magic Time Pass',
        'FIBROTECH (Rawalwasia Trading Company)',
        'AU Bank',
        'Melange Exports Pvt Ltd',
        'Karnataka Metal Company',
        'Yami Marketing',
        'Dravina Prime Well',
        'SNB Home Solution / CERA',
        'Videotronics',
        'Insuright - Insurance Broking',
        'Propara Developers Private Limited',
        'Saffron Decor',
        'Ultra Marketing Corporation',
        'SNBN LIFESTYLE',
        'Vastava Vastu',
        'Designkar / Jade Digital Technology',
        'Premium Décor',
        'CFO ANGLE',
        'Haryana Sewa Trust',
        'NXT GEN MKT Private Limited',
        'Quick Homeloanz',
        'Sigma & Sankalp',
        'Edelweiss Financial',
        'Usha Power Tech',
        'Godrej Properties',
        'Divine Uniforms',
        'PrintField Digital Solutions',
        'Hello Kids',
        'Shri Shyam Roofing Solutions',
        'Selecto Interior (THE RARE)',
        'CA Sarika Singrodia & Co',
        'BKB Financial Services - LIC Agent',
        'Frame Interiors and Construction',
        'Onex Solutions',
        'INCREATION 9',
        'Buloke Realty Ventures',
        'Kamdhenu Steel',
        'Business Booster Club',
        'R Square Interiors',
        'MHSV Consulting Private Limited',
        'Messa Clothing',
      ],
    },
    {
      id: 'b2c',
      label: 'B2C',
      shortLabel: 'B2C',
      subtitle: 'Consumer, Lifestyle & Retail Brands',
      items: [
        'House of Brands',
        'Vistar Concepts Inc',
        'Lilly by Isha Shenoy',
        'M.R. Electrical Enterprises',
        'Desi Diva',
        'Vivekanda University',
        'Hind Sagar News Paper',
        'Magnanimous',
        'Halesnax',
        'Shweta Bhatt',
        'Tax Filing CA',
        'Vachi Jewels Chennai',
        'Mess No Moree',
        'Suti',
        'Bhumika Investment Care',
        'Merahi - The Silver Fern',
        'Shruthi Enterprises',
        'Ivara - The Label',
        'HMG Capital Services Pvt Ltd',
        'Station Mart',
        'DnL Advisory',
        'Darshana Creations',
        'AEV India',
        'Jewel Essense',
        'Gorakhpur Geeta Press',
        'Dr Av Srinivasan',
        'Apex Health & Wealth',
        'BAFNA INSURANCE & INVESTMENT',
        'Kolors International',
        'Indoriseth',
        'Tanishi By Anshu',
        'Bumble Dry',
        'The Bee Story',
        'Vaibbhav Collection',
        'Anokhi Bags By Asha Doshi',
        'Investor Club',
        'eNJay Jewels',
        'Abstract Soul and Sparrows',
        'Rare Ever',
        'Sonyeoki',
        'Prasanth Goyal',
        'Roshni Boutique',
        'The Planters Cabinet',
        'Glera',
        'POPSTOP.IN',
        'IndusInd Bank Ltd',
      ],
    },
    {
      id: 'food',
      label: 'Food Stalls',
      shortLabel: 'Food Stalls',
      subtitle: 'Curated Food Zone',
      items: [
        'Sharma Chole Kulcha',
        'Jagannath Food Stalls',
        'Tea Counter',
        'Anantha - South / North Indian',
        'Sikori Foods',
        '7/11 Kitchen',
        'Delhi Chaat Chatori',
        'Heera Caterers',
        'Sri Shyam Catters',
        'Mahendra Fatepuria Golawala',
        'Chutney',
        'Golden Fresh Fruit',
        'SPICE BITE',
        'Milk Stall',
        'Vishal Natural Food Products LLP',
      ],
    },
    {
      id: 'kiosk',
      label: 'Kiosk',
      shortLabel: 'Kiosk',
      subtitle: 'Specialty Services & Experience Kiosks',
      items: [
        'Ruloans',
        'Iskcon Temple',
        'IDFC Bank',
        'Prashant Goel',
        'V3 Care / Deep Cleaning and Pest Control',
        'Treats Kulfi Co',
        'ThaladharaT',
        'Urban Desi',
        'Surya Insurance Advisor',
        'The Marash',
        'Planet Money Financial Consultant',
        'Beauty Desire',
      ],
    },
  ],
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

export interface NavLinkItem {
  label: string
  to: string
  description?: string
}

export interface NavItem {
  label: string
  to?: string
  end?: boolean
  children?: NavLinkItem[]
}

export const WEB_NAV: NavItem[] = [
  { label: 'Home', to: ROUTES.home, end: true },
  { label: 'About', to: ROUTES.about },
  {
    label: 'Events',
    children: [
      {
        label: 'Samaj Events',
        to: ROUTES.eventsSamaj,
        description: 'Community programmes, seva initiatives and festive gatherings',
      },
      {
        label: 'Mahila Mandal Events',
        to: ROUTES.eventsMahila,
        description: 'Programmes organised by the Mahila Committee',
      },
    ],
  },
  { label: 'Gallery', to: ROUTES.gallery },
  { label: 'Trade Fair 2.0', to: ROUTES.tradeFair },
  {
    label: 'Members',
    children: [
      {
        label: 'Committee Members',
        to: ROUTES.membersCommittee,
        description: 'Main Executive Committee office bearers and members',
      },
      {
        label: 'Yuva Committee',
        to: ROUTES.membersYuva,
        description: 'Office bearers and members of the Yuva Committee',
      },
      {
        label: 'Mahila Committee',
        to: ROUTES.membersMahila,
        description: 'Office bearers and members of the Mahila Committee',
      },
    ],
  },
  { label: 'Contact Us', to: ROUTES.contact },
]

export const WEB_PRIMARY_CTA = {
  label: 'Donate us now!',
  to: DONATE_URL,
} as const

export const WEB_SECONDARY_CTA = {
  label: 'Become a Member',
  to: ROUTES.membership,
} as const

export const FOOTER_QUICK_LINKS: NavLinkItem[] = [
  { label: 'Home', to: ROUTES.home },
  { label: 'About', to: ROUTES.about },
  { label: 'Samaj Events', to: ROUTES.eventsSamaj },
  { label: 'Mahila Mandal Events', to: ROUTES.eventsMahila },
  { label: 'Gallery', to: ROUTES.gallery },
  { label: 'Agrawal Trade Fair 2.0', to: ROUTES.tradeFair },
  { label: 'News & Blogs', to: ROUTES.blogs },
  { label: 'Contact Us', to: ROUTES.contact },
]

export const FOOTER_SERVICE_LINKS: NavLinkItem[] = [
  { label: 'Register Online', to: ROUTES.membership },
  { label: 'Member Login', to: ROUTES.login },
  { label: 'Core Services', to: ROUTES.services },
  { label: 'Community Matrimony', to: ROUTES.matrimony },
  { label: 'Donate (Agra Seva)', to: DONATE_URL },
  { label: 'Need Help', to: ROUTES.help },
]

// Static social media links (not from the company API).
export type SocialIconKey = 'facebook' | 'x' | 'youtube'

export interface SocialLink {
  id: SocialIconKey
  label: string
  href: string
}

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/agrawalsamajk/' },
  { id: 'x', label: 'X (Twitter)', href: 'https://x.com/Samaj_Agrawal' },
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://www.youtube.com/channel/UCcC4O7RaY18Cw8XLeKAr5Sg',
  },
]

export type CrmUserTypeId = '1' | '2' | '3'

export type CrmNavIconKey =
  | 'dashboard'
  | 'lifetime'
  | 'patron'
  | 'newRegistrations'
  | 'pendingMid'
  | 'family'
  | 'profile'
  | 'reports'
  | 'mahila'
  | 'samaj'
  | 'bookings'
  | 'blog'
  | 'client'
  | 'gallery'
  | 'testimonial'
  | 'faq'
  | 'category'

export interface CrmNavItem {
  label: string
  to: string
  icon: CrmNavIconKey
  end?: boolean
  /** User types allowed to see this item. Omit to allow every role. */
  roles?: CrmUserTypeId[]
}

export interface CrmNavGroup {
  label: string
  items: CrmNavItem[]
}

export const CRM_NAV_GROUPS: CrmNavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', to: ROUTES.crm, icon: 'dashboard', end: true }],
  },
  {
    label: 'Membership',
    items: [
      {
        label: 'Life Time Members',
        to: ROUTES.crmLifeTimeMembers,
        icon: 'lifetime',
        roles: ['2', '3'],
      },
      {
        label: 'Patron Members',
        to: ROUTES.crmPatronMembers,
        icon: 'patron',
        roles: ['2', '3'],
      },
      {
        label: 'New Registrations',
        to: ROUTES.crmNewRegistrations,
        icon: 'newRegistrations',
        roles: ['2', '3'],
      },
      {
        label: 'Pending MID',
        to: ROUTES.crmPendingMid,
        icon: 'pendingMid',
        roles: ['2', '3'],
      },
    ],
  },
  {
    label: 'Trade Fair',
    items: [
      {
        label: 'Booking',
        to: ROUTES.crmBookings,
        icon: 'bookings',
        roles: ['2', '3'],
      },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'My Profile', to: ROUTES.crmProfile, icon: 'profile' },
      { label: 'Family Members', to: ROUTES.crmFamilyMembers, icon: 'family' },
      {
        label: 'Reports & Downloads',
        to: ROUTES.crmReports,
        icon: 'reports',
        roles: ['2', '3'],
      },
    ],
  },
  {
    label: 'Events',
    items: [
      {
        label: 'Mahila Events',
        to: ROUTES.crmMahilaEvents,
        icon: 'mahila',
        roles: ['3'],
      },
      {
        label: 'Samaj Events',
        to: ROUTES.crmSamajEvents,
        icon: 'samaj',
        roles: ['2', '3'],
      },
    ],
  },
  {
    label: 'Website',
    items: [
      { label: 'Blog', to: ROUTES.crmWebsiteBlog, icon: 'blog', roles: ['3'] },
      { label: 'Client', to: ROUTES.crmWebsiteClients, icon: 'client', roles: ['3'] },
      { label: 'Blog Gallery', to: ROUTES.crmWebsiteGallery, icon: 'gallery', roles: ['3'] },
      {
        label: 'Testimonial',
        to: ROUTES.crmWebsiteTestimonials,
        icon: 'testimonial',
        roles: ['3'],
      },
      { label: 'FAQ', to: ROUTES.crmWebsiteFaq, icon: 'faq', roles: ['3'] },
      { label: 'Category', to: ROUTES.crmWebsiteCategories, icon: 'category', roles: ['3'] },
    ],
  },
]

function normalizeCrmUserType(userTypeId: string | undefined): CrmUserTypeId {
  if (userTypeId === '3') return '3'
  if (userTypeId === '2') return '2'
  return '1'
}

/** Returns the nav groups visible to a CRM user type (1 = member, 2 = admin, 3 = super admin). */
export function getCrmNavGroupsForRole(userTypeId: string | undefined): CrmNavGroup[] {
  const role = normalizeCrmUserType(userTypeId)
  return CRM_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0)
}
