/**
 * Single source of truth for all shared website and CRM content, types,
 * route paths, navigation and seed data.
 *
 * Do not duplicate or hardcode these values inside modules or components.
 */

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

export const ROUTES = {
  home: '/',
  about: '/about',
  eventsSamaj: '/events/samaj',
  eventsMahila: '/events/mahila',
  gallery: '/gallery',
  blogs: '/blogs',
  blogDetail: '/blogs/:slug',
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
  crmMembers: '/crm/members',
  crmCommittees: '/crm/committees',
  crmEvents: '/crm/events',
  crmGallery: '/crm/gallery',
  crmDonations: '/crm/donations',
  crmMessages: '/crm/messages',
  crmMatrimony: '/crm/matrimony',
  crmHelpdesk: '/crm/helpdesk',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]

/** Converts an absolute ROUTES value into a child route segment for React Router. */
export function toChildPath(route: AppRoute): string {
  return route === ROUTES.home ? '' : route.replace(/^\//, '')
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
  logoPath: '/images/logo.png',
  footerLogoPath: '/images/footer_logo.png',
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
  membershipFormPath: '/assets/images/samajmembership_form.pdf',
  sourceUrl: 'https://www.agrawalsamaj.co',
} as const

export const API_CONFIG = {
  baseUrl: 'https://agrawalsamaj.co/crmapi/public/api',
  timeoutMs: 8000,
  // GET responses are cached in-memory for this long (ms) per endpoint so
  // page navigations / StrictMode double-effects don't burn the CRM rate limit.
  cacheTtlMs: 60000,
} as const

/** Home page SEO defaults. Mirrored statically in index.html for crawlers. */
export const HOME_SEO = {
  title: 'Agrawal Samaj Karnataka, Bengaluru | Community, Seva & Heritage',
  description:
    'Agrawal Samaj (Karnataka) Regd., Bengaluru — a representative institution for community development, upliftment, cultural awakening and social unity.',
  keywords:
    'Agrawal Samaj Karnataka, Agrawal Samaj Bangalore, Agrawal community Karnataka, Maharaja Agrasen, Agra Seva, community development, cultural awakening, social unity, matrimony, scholarships, Bengaluru',
  ogImage: '/images/hero-gathering.jpg',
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

export const COMMITTEE_MEMBERS: CommitteeMember[] = [
  // Wing 1: Main Executive Committee (21 Members)
  { id: 'main-01', wing: 'main', name: 'Subhash Bansal', role: 'President', isOfficeBearer: true, image: '/images/home/Subhash_Bansal.png' },
  { id: 'main-02', wing: 'main', name: 'Satish Goyal', role: 'Secretary', isOfficeBearer: true, image: '/images/home/Satish_Goyal.png' },
  { id: 'main-03', wing: 'main', name: 'Sanjay Kumar Jallan', role: 'Vice-President I', isOfficeBearer: true, image: '/images/commitee-member/Sanjay_Kumar_Jallan.jpg' },
  { id: 'main-04', wing: 'main', name: 'Lalith Gupta', role: 'Vice-President II', isOfficeBearer: true, image: '/images/commitee-member/Lalith_Gupta.jpg' },
  { id: 'main-05', wing: 'main', name: 'Vikram Agarwal', role: 'Jt. Secretary', isOfficeBearer: true, image: '/images/commitee-member/Vikram_Agarwal.jpg' },
  { id: 'main-06', wing: 'main', name: 'Ashish Gupta', role: 'Asst. Secretary', isOfficeBearer: true, image: '/images/commitee-member/Ashish_Gupta.jpg' },
  { id: 'main-07', wing: 'main', name: 'Ankit Kumar Modi', role: 'Treasurer', isOfficeBearer: true, image: '/images/commitee-member/Ankit_Kumar_Modi.jpg' },
  { id: 'main-08', wing: 'main', name: 'Ratan Lal Singhal', role: 'Immediate Past President (IPP)', isOfficeBearer: true, image: '/images/commitee-member/Ratan_Lal_Singhal.jpg' },
  { id: 'main-09', wing: 'main', name: 'Ganesh Mittal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Ganesh_Mittal.jpg' },
  { id: 'main-10', wing: 'main', name: 'Gowri Shankar Gupta', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Gowri_Shankar_Gupta.jpg' },
  { id: 'main-11', wing: 'main', name: 'Jai Prakash Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Jai_Prakash_Agarwal.jpg' },
  { id: 'main-12', wing: 'main', name: 'Om Prakash Poddar', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Om_Prakash_Poddar.jpg' },
  { id: 'main-13', wing: 'main', name: 'Pankaj Goel', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Pankaj_Goel.jpg' },
  { id: 'main-14', wing: 'main', name: 'Prashant Goyal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Prashant_Goyal.jpg' },
  { id: 'main-15', wing: 'main', name: 'Sanjay Kumar Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Sanjay_Kumar_Agarwal.jpg' },
  { id: 'main-16', wing: 'main', name: 'Sanjay Kumar Tayal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Sanjay_Kumar_Tayal.jpg' },
  { id: 'main-17', wing: 'main', name: 'Sanjeev Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Sanjeev_Agarwal.jpg' },
  { id: 'main-18', wing: 'main', name: 'Suresh Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Suresh_Agarwal.jpg' },
  { id: 'main-19', wing: 'main', name: 'Naresh Kumar Gupta', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Naresh_Kumar_Gupta.jpg' },
  { id: 'main-20', wing: 'main', name: 'Madan Lal Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Madan_Lal_Agarwal.jpg' },
  { id: 'main-21', wing: 'main', name: 'Manish Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Manish_Agarwal.jpg' },

  // Wing 2: Yuva Committee (21 Members)
  { id: 'yuva-01', wing: 'yuva', name: 'Rohit Kedia', role: 'President', isOfficeBearer: true, image: '/images/home/Rohit_Kedia.png' },
  { id: 'yuva-02', wing: 'yuva', name: 'Ankit Goel', role: 'Secretary', isOfficeBearer: true, image: '/images/commitee-member/Ankit_Goel.jpg' },
  { id: 'yuva-03', wing: 'yuva', name: 'Akash Agarawal', role: 'Treasurer', isOfficeBearer: true, image: '/images/commitee-member/Akash_Agarawal.jpg' },
  { id: 'yuva-04', wing: 'yuva', name: 'Vinod Garg', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Vinod_Garg.jpg' },
  { id: 'yuva-05', wing: 'yuva', name: 'Himanshu Chaharia', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Himanshu_Chaharia.jpg' },
  { id: 'yuva-06', wing: 'yuva', name: 'Kaushal Tulsyan', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Kaushal_Tulsyan.jpg' },
  { id: 'yuva-07', wing: 'yuva', name: 'Pawan Kumar Kejriwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Pawan_Kumar_Kejriwal.jpg' },
  { id: 'yuva-08', wing: 'yuva', name: 'Vivek Goel', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Vivek_Goel.jpg' },
  { id: 'yuva-09', wing: 'yuva', name: 'Roshan Sulthania', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Roshan_Sulthania.jpg' },
  { id: 'yuva-10', wing: 'yuva', name: 'Ganesh Mittal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Ganesh_Mittal.jpg' },
  { id: 'yuva-11', wing: 'yuva', name: 'Ravi Shankar Khiroria', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Ravi_Shankar_Khiroria.jpg' },
  { id: 'yuva-12', wing: 'yuva', name: 'Ashish Fitkariwala', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Ashish_Fitkariwala.jpg' },
  { id: 'yuva-13', wing: 'yuva', name: 'Gaurav Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Gaurav_Agarwal.jpg' },
  { id: 'yuva-14', wing: 'yuva', name: 'Hitesh Poddar', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Hitesh_Poddar.jpg' },
  { id: 'yuva-15', wing: 'yuva', name: 'Vinayak Bajaj', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Vinayak_Bajaj.jpg' },
  { id: 'yuva-16', wing: 'yuva', name: 'Rohit Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Rohit_Agarwal.jpg' },
  { id: 'yuva-17', wing: 'yuva', name: 'Yogesh Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Yogesh_Agarwal.jpg' },
  { id: 'yuva-18', wing: 'yuva', name: 'Pritosh Garg', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Pritosh_Garg.jpg' },
  { id: 'yuva-19', wing: 'yuva', name: 'Sidartha Nopany', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Sidartha_Nopany.jpg' },
  { id: 'yuva-20', wing: 'yuva', name: 'Dr. Rahul Bansal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Dr_Rahul_Bansal.jpg' },
  { id: 'yuva-21', wing: 'yuva', name: 'Ritik Bansal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Ritik_Bansal.jpg' },

  // Wing 3: Mahila Committee (30 Members)
  { id: 'mahila-01', wing: 'mahila', name: 'Neeru Tayal', role: 'President', isOfficeBearer: true, image: '/images/home/Neeru_Tayal.png' },
  { id: 'mahila-02', wing: 'mahila', name: 'Sunithi Agarwal', role: 'Secretary', isOfficeBearer: true, image: '/images/commitee-member/Sunithi_Agarwal.png' },
  { id: 'mahila-03', wing: 'mahila', name: 'Meera Agarwal', role: 'Vice President', isOfficeBearer: true, image: '/images/commitee-member/Meera_Agarwal.jpg' },
  { id: 'mahila-04', wing: 'mahila', name: 'Pooja Jallan', role: 'Vice President II', isOfficeBearer: true, image: '/images/commitee-member/Pooja_Jallan.jpg' },
  { id: 'mahila-05', wing: 'mahila', name: 'Rakhi Goyal', role: 'Jt. Secretary', isOfficeBearer: true, image: '/images/commitee-member/Rakhi_Goyal.jpg' },
  { id: 'mahila-06', wing: 'mahila', name: 'Sunita Gupta', role: 'Asst. Secretary', isOfficeBearer: true, image: '/images/commitee-member/Sunita_Gupta.jpg' },
  { id: 'mahila-07', wing: 'mahila', name: 'Kavita Tayal', role: 'Treasurer', isOfficeBearer: true, image: '/images/commitee-member/Kavita_Tayal.png' },
  { id: 'mahila-08', wing: 'mahila', name: 'Jyoti Modi', role: 'Jt. Treasurer', isOfficeBearer: true, image: '/images/commitee-member/Jyoti_Modi.jpg' },
  { id: 'mahila-09', wing: 'mahila', name: 'Anju Agarwal', role: 'Immediate Past President (IPP)', isOfficeBearer: true, image: '/images/commitee-member/Anju_Agarwal.jpg' },
  { id: 'mahila-10', wing: 'mahila', name: 'Jyoti Choudhary', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Jyoti_Choudhary.jpg' },
  { id: 'mahila-11', wing: 'mahila', name: 'Nidhi Mittal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Nidhi_Mittal.jpg' },
  { id: 'mahila-12', wing: 'mahila', name: 'Nupur Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Nupur_Agarwal.jpg' },
  { id: 'mahila-13', wing: 'mahila', name: 'Reema Singhal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Reema_Singhal.jpg' },
  { id: 'mahila-14', wing: 'mahila', name: 'Anju Jindal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Anju_Jindal.jpg' },
  { id: 'mahila-15', wing: 'mahila', name: 'Sarika Goyal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Sarika_Goyal.jpg' },
  { id: 'mahila-16', wing: 'mahila', name: 'Akansha Tayal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Akansha_Tayal.jpg' },
  { id: 'mahila-17', wing: 'mahila', name: 'Arpita Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Arpita_Agarwal.jpg' },
  { id: 'mahila-18', wing: 'mahila', name: 'Asha Jindal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Asha_Jindal.jpg' },
  { id: 'mahila-19', wing: 'mahila', name: 'Khushboo Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Khushboo_Agarwal.jpg' },
  { id: 'mahila-20', wing: 'mahila', name: 'Mamta Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Mamta_Agarwal.jpg' },
  { id: 'mahila-21', wing: 'mahila', name: 'Meenu Gupta', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Meenu_Gupta.jpg' },
  { id: 'mahila-22', wing: 'mahila', name: 'Milee Dhanuka', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Milee_Dhanuka.jpg' },
  { id: 'mahila-23', wing: 'mahila', name: 'Neha Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Neha_Agarwal.jpg' },
  { id: 'mahila-24', wing: 'mahila', name: 'Niru Mittal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Niru_Mittal.jpg' },
  { id: 'mahila-25', wing: 'mahila', name: 'Pinky Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Pinky_Agarwal.jpg' },
  { id: 'mahila-26', wing: 'mahila', name: 'Reenu Goyal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Reenu_Goyal.jpg' },
  { id: 'mahila-27', wing: 'mahila', name: 'Richa Tainwala', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Richa_Tainwala.jpg' },
  { id: 'mahila-28', wing: 'mahila', name: 'Saakshi Chanani', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Saakshi_Chanani.jpg' },
  { id: 'mahila-29', wing: 'mahila', name: 'Shilpa Agarwal', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Shilpa_Agarwal.jpg' },
  { id: 'mahila-30', wing: 'mahila', name: 'Swati Gupta', role: 'Member', isOfficeBearer: false, image: '/images/commitee-member/Swati_Gupta.jpg' },
]

export function getWing(wingId: WingId): CommitteeWing {
  const wing = COMMITTEE_WINGS.find((item) => item.id === wingId)
  if (!wing) throw new Error(`Unknown committee wing: ${wingId}`)
  return wing
}

export function getMembersByWing(wingId: WingId): CommitteeMember[] {
  return COMMITTEE_MEMBERS.filter((member) => member.wing === wingId)
}

export function getMemberById(memberId: string): CommitteeMember {
  const member = COMMITTEE_MEMBERS.find((item) => item.id === memberId)
  if (!member) throw new Error(`Unknown committee member: ${memberId}`)
  return member
}

export const COMMITTEE_MEMBER_COUNT = COMMITTEE_MEMBERS.length
export const COMMITTEE_WING_COUNT = COMMITTEE_WINGS.length

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------

export const AGRAWAL_GOTRAS_COUNT = 18

export const AGRASEN_HERITAGE = {
  title: 'Maharaja Agrasen & the Origin of Agrawals',
  summary:
    'Maharaja Agrasen was a legendary Suryavanshi (Solar Dynasty) king of Agroha (present-day Haryana) and a contemporary of Lord Krishna.',
  etymology: 'Agrawal means "children of Agrasen" — Agra (Agrasen) + wal (Balak / Son).',
  paragraphs: [
    'Maharaja Agrasen was born approximately 5,185 years ago to King Vallabh of Pratap Nagar. A legendary Suryavanshi (Solar Dynasty) king of Agroha (present-day Haryana), he was a contemporary of Lord Krishna and allied with the Pandavas in the Mahabharata war.',
    'Following Lord Shiva’s guidance, Maharaja Agrasen performed penance (Tapas) to Goddess Lakshmi, who blessed him and his descendants with prosperity in trade and commerce. He married Princess Madhavi, daughter of Nagavanshi King Nagaraja Kumud, and their 18 children established the 18 Agrawal Gotras.',
  ],
  philosophy: {
    title: 'One Brick and One Rupee',
    description:
      'To ensure economic self-reliance without debt, every settled family in Agroha gifted one brick (to build a house) and one rupee (as business capital) to every newly arriving family.',
  },
} as const

export const CORE_PRINCIPLES = [
  {
    id: 'democratic-governance',
    title: 'Democratic Governance',
    description: 'Decisions for the community are taken collectively through elected committees and open participation.',
  },
  {
    id: 'economic-equality',
    title: 'Economic Equality and Symmetry',
    description: 'Opportunity and prosperity are shared across families, following the One Brick and One Rupee tradition.',
  },
  {
    id: 'social-equality',
    title: 'Social Equality',
    description: 'Every member of the community is treated with equal dignity, respect and access to support.',
  },
] as const

export const AGRASEN_JAYANTI = {
  title: 'Agrasen Jayanti',
  description: 'Celebrated annually on Ekam (1st day) of Shukla Paksha in the Hindu month of Ashwin.',
} as const

export const IMPACT_FIGURES = [
  { id: 'population', value: '~1%', label: 'Of India’s population' },
  { id: 'income-tax', value: '25%+', label: 'Of India’s income tax' },
  { id: 'donations', value: '82%', label: 'Of social & religious donations' },
  { id: 'gaushalas', value: '12,000', label: 'Of 14,000 Gaushalas across India' },
] as const

export const NATIONAL_HONORS = [
  {
    id: 'postage-stamp',
    date: '24 September 1949',
    title: 'Commemorative Postage Stamp',
    description: 'The Government of India issued a 24-paise commemorative postage stamp honouring Maharaja Agrasen.',
  },
  {
    id: 'merchant-vessel',
    title: 'Merchant Vessel “Maharaja Agrasen”',
    description: 'An oil carrier ship purchased from South Korea for ₹360 crores was named “Maharaja Agrasen”.',
  },
  {
    id: 'national-highway',
    title: 'National Highway 10',
    description: 'National Highway 10 (NH-10) was officially named after Maharaja Agrasen.',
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

export const EVENTS: CommunityEvent[] = [
  {
    id: 'holi-milan',
    title: 'Holi Milan',
    category: 'samaj',
    date: '2026-03-13',
    description: 'Annual Holi Milan celebration bringing together families across the community in the joy of colours.',
    highlight: true,
    image: '/images/event-holi-milan.jpg',
    imageAlt:
      'Holi Milan celebration at Princess Shrine, Palace Ground, Bengaluru, bringing Agrawal Samaj families together in the joy of colours',
    venue: 'Sunday All-Day Happy Hour — Princess Shrine, Gate No. 9, Palace Ground, Bengaluru',
    time: '11:00 AM – 5:00 PM',
  },
  {
    id: 'hello-zindagi',
    title: 'Hello Zindagi',
    category: 'samaj',
    date: '2020-11-20',
    description: 'Community wellness, positivity, and interactive fellowship session for Samaj members.',
  },
  {
    id: 'covid-care-centre',
    title: 'Covid Care Centre',
    category: 'samaj',
    date: '2020-08-29',
    description: 'Dedicated medical isolation, oxygen support, and healthcare relief facility set up under Agra Seva.',
  },
  {
    id: 'masks-handover',
    title: '1,11,111 Masks Handover to Karnataka CM',
    category: 'samaj',
    date: '2020-04-17',
    description:
      'Philanthropic COVID-19 relief initiative donating 1,11,111 protective masks to the Hon’ble Chief Minister of Karnataka.',
  },
  {
    id: 'deepavali-sneha-milan-2019',
    title: 'Deepavali Sneha Milan',
    category: 'samaj',
    date: '2019-11-03',
    description: 'Annual festive gathering celebrating lights, cultural performances, and family bonding across Bengaluru.',
  },
  {
    id: 'devi-aparadha',
    title: 'Devi Aparadha Kshamapana Stotram',
    category: 'samaj',
    date: '2019-10-07',
    description: 'Spiritual discourse and devotional Navratri chanting evening for community members.',
  },
  {
    id: 'happy-home',
    title: 'Happy Home',
    category: 'samaj',
    date: '2019-05-12',
    description: 'Family-centric social welfare and community bonding program.',
  },
  {
    id: 'womens-day-2022',
    title: 'Women’s Day — Queens on Roll',
    category: 'mahila',
    date: '2022-03-08',
    description: 'Queens on Roll bowling tournament held on 8th March.',
  },
  {
    id: 'dil-se-filmy',
    title: 'Dil Se Filmy',
    category: 'mahila',
    date: '2021-12-24',
    description: 'Cultural & entertainment event organized by Agrawal Mahila Mandal at The Bangalore Cafe.',
  },
  {
    id: 'gopastami',
    title: 'Gopastami',
    category: 'mahila',
    date: '2021-11-12',
    description: 'Traditional Gopastami celebration and Gau Seva held on 12th November.',
  },
  {
    id: 'diwali-sneh-milan-2021',
    title: 'Diwali Sneh Milan',
    category: 'mahila',
    date: '2021-11-08',
    description: 'Joint Diwali Sneh Milan celebrated on 8th November by all 3 committee wings.',
  },
  {
    id: 'surila-sawan',
    title: 'Surila Sawan',
    category: 'mahila',
    date: '2021-08-19',
    description: 'Monsoon musical and cultural celebration organized on 19th August.',
  },
]

/** Local image choices available for new event records in the CRM. */
export const EVENT_IMAGE_CHOICES: string[] = Array.from(
  new Set(EVENTS.map((event) => event.image).filter((image): image is string => Boolean(image))),
)

export const EVENT_VENUE_SPOTLIGHT = {
  title: 'Event Venue Spotlight',
  event: 'Sunday All-Day Happy Hour',
  venue: 'Princess Shrine, Gate No. 9, Palace Ground',
  time: '11:00 AM to 5:00 PM',
} as const

export function getEventsByCategory(category: EventCategory): CommunityEvent[] {
  return EVENTS.filter((event) => event.category === category)
}

export function getHighlightedEvent(): CommunityEvent {
  return EVENTS.find((event) => event.highlight) ?? EVENTS[0]
}

export function getRecentEvents(limit = 3): CommunityEvent[] {
  return EVENTS.filter((event) => !event.highlight)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
}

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

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'holi-milan',
    title: 'Holi Milan',
    category: 'samaj',
    image: '/images/event-holi-milan.jpg',
    imageAlt:
      'Holi Milan celebration at Princess Shrine, Palace Ground, Bengaluru, bringing Agrawal Samaj families together in the joy of colours',
    date: '2026-03-13',
  },
  {
    id: 'deepavali-sneha-milan',
    title: 'Deepavali Sneha Milan',
    category: 'samaj',
    image: '/images/gallery-celebration.jpg',
    imageAlt: 'Deepavali Sneha Milan festive gathering of Agrawal Samaj families celebrating lights and cultural performances',
    date: '2019-11-03',
  },
  {
    id: 'masks-handover',
    title: '1,11,111 Masks Handover to Karnataka CM',
    category: 'samaj',
    image: '/images/gallery-charity.jpg',
    imageAlt: 'Agrawal Samaj volunteers handing over 1,11,111 protective masks to the Hon’ble Chief Minister of Karnataka',
    date: '2020-04-17',
  },
  {
    id: 'covid-care-centre',
    title: 'Covid Care Centre',
    category: 'samaj',
    date: '2020-08-29',
  },
  {
    id: 'hello-zindagi',
    title: 'Hello Zindagi',
    category: 'samaj',
    image: '/images/gallery-youth-sports.jpg',
    imageAlt: 'Hello Zindagi community wellness and fellowship session for Agrawal Samaj members',
    date: '2020-11-20',
  },
  {
    id: 'happy-home',
    title: 'Happy Home',
    category: 'samaj',
    date: '2019-05-12',
  },
  {
    id: 'womens-day',
    title: 'Women’s Day — Queens on Roll',
    category: 'mahila',
    image: '/images/gallery-felicitation.jpg',
    imageAlt: 'Women’s Day Queens on Roll bowling tournament celebration by the Agrawal Mahila Mandal',
    date: '2022-03-08',
  },
  {
    id: 'dil-se-filmy',
    title: 'Dil Se Filmy',
    category: 'mahila',
    date: '2021-12-24',
  },
  {
    id: 'gopastami',
    title: 'Gopastami & Gau Seva',
    category: 'mahila',
    date: '2021-11-12',
  },
  {
    id: 'surila-sawan',
    title: 'Surila Sawan',
    category: 'mahila',
    date: '2021-08-19',
  },
]

/** Local image choices available for new gallery records in the CRM. */
export const GALLERY_IMAGE_CHOICES: string[] = Array.from(
  new Set(GALLERY_ITEMS.map((item) => item.image).filter((image): image is string => Boolean(image))),
)

export function getGalleryItems(category?: EventCategory): GalleryItem[] {
  if (!category) return GALLERY_ITEMS
  return GALLERY_ITEMS.filter((item) => item.category === category)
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
    to: ROUTES.donate,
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
  to: string
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: '/images/hero-ceremony.jpg',
    alt: 'Community elders and leaders lighting the ceremonial lamp before Maharaja Agrasen portrait',
    caption: 'Together for a Better Tomorrow',
  },
  {
    image: '/images/hero-gathering.jpg',
    alt: 'Members celebrating together at an Agrawal Samaj cultural gathering',
    caption: 'Cultural Awakening • Rooted in Heritage',
  },
  {
    image: '/images/hero-seva.jpg',
    alt: 'Volunteers packing relief kits for Agra Seva initiatives',
    caption: 'Community Development • Seva in Action',
  },
]

export const HERO_STATS: HeroStat[] = [
  { id: 'gotras', value: String(AGRAWAL_GOTRAS_COUNT), label: 'Agrawal Gotras', icon: 'gotras' },
  { id: 'members', value: String(COMMITTEE_MEMBER_COUNT), label: 'Committee Members', icon: 'members' },
  { id: 'wings', value: String(COMMITTEE_WING_COUNT), label: 'Committee Wings', icon: 'wings' },
  { id: 'tax', value: '25%+', label: 'Of India’s Income Tax', icon: 'tax' },
]

export const HERO_COPY = {
  backgroundImage: '/images/home/hero-bg.jpg',
  eyebrow: 'Community Development • Upliftment • Cultural Awakening • Social Unity',
  titleLine1: 'Empowering Our Community',
  titleLine2: 'Honoring Our Heritage',
  description:
    'A representative institution for community development, upliftment, cultural awakening, and social unity — serving Agrawal families across Karnataka.',
  primaryCta: 'Register as a Member',
  secondaryCta: 'Donate to Agra Seva',
} as const

function leaderFromMember(memberId: string): HomeLeader {
  const member = getMemberById(memberId)
  const wing = getWing(member.wing)
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    wingName: wing.shortName,
    image: member.image,
    imageAlt: `Portrait of ${member.name}, ${member.role} of the ${wing.shortName}`,
  }
}

export const HOME_LEADERS: HomeLeader[] = [
  leaderFromMember('main-01'),
  leaderFromMember('main-02'),
  leaderFromMember('mahila-01'),
  leaderFromMember('yuva-01'),
]

/** Gallery items featured in the home page preview strip. */
export const HOME_GALLERY_IDS = [
  'deepavali-sneha-milan',
  'masks-handover',
  'hello-zindagi',
  'womens-day',
] as const

/** Archive events shown beside the highlighted upcoming event on the home page. */
export const HOME_SECONDARY_EVENT_IDS = ['deepavali-sneha-milan-2019', 'womens-day-2022'] as const

export const HOME_NEWS: HomeNewsItem[] = [
  {
    id: 'scholarship-2026',
    badge: 'Newsletter',
    tone: 'newsletter',
    title: 'Scholarship Applications Open for 2026-27',
    summary: 'Applications are open for merit and need-based Samaj education scholarships across Karnataka.',
    date: '2026-12-10',
    to: ROUTES.help,
  },
  {
    id: 'directory-update-2026',
    badge: 'Newsletter',
    tone: 'newsletter',
    title: 'Annual Family Directory Update',
    summary: 'Update your family member registration and residential details for the upcoming Samaj directory.',
    date: '2026-12-05',
    to: ROUTES.membership,
  },
  {
    id: 'blood-donation-drive',
    badge: 'Critical',
    tone: 'critical',
    title: 'Community Blood Donation Drive',
    summary: 'Join our upcoming Agra Seva blood donation camp and support emergency hospital reserves.',
    date: '2026-11-28',
    to: ROUTES.donate,
  },
]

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
  {
    label: 'Members',
    children: [
      {
        label: 'All Committee Members',
        to: ROUTES.members,
        description: 'View all 72 members across Executive, Yuva & Mahila wings',
      },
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
  to: ROUTES.donate,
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
  { label: 'Contact Us', to: ROUTES.contact },
]

export const FOOTER_SERVICE_LINKS: NavLinkItem[] = [
  { label: 'Register Online', to: ROUTES.membership },
  { label: 'Member Login', to: ROUTES.login },
  { label: 'Core Services', to: ROUTES.services },
  { label: 'Community Matrimony', to: ROUTES.matrimony },
  { label: 'Donate (Agra Seva)', to: ROUTES.donate },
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

export type CrmNavIconKey =
  | 'dashboard'
  | 'members'
  | 'committees'
  | 'events'
  | 'gallery'
  | 'donations'
  | 'messages'
  | 'matrimony'
  | 'helpdesk'

export interface CrmNavItem {
  label: string
  to: string
  icon: CrmNavIconKey
  end?: boolean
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
    label: 'Community',
    items: [
      { label: 'Members', to: ROUTES.crmMembers, icon: 'members' },
      { label: 'Committees', to: ROUTES.crmCommittees, icon: 'committees' },
      { label: 'Matrimony', to: ROUTES.crmMatrimony, icon: 'matrimony' },
      { label: 'Helpdesk', to: ROUTES.crmHelpdesk, icon: 'helpdesk' },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Events', to: ROUTES.crmEvents, icon: 'events' },
      { label: 'Gallery', to: ROUTES.crmGallery, icon: 'gallery' },
    ],
  },
  {
    label: 'Finance',
    items: [{ label: 'Donations', to: ROUTES.crmDonations, icon: 'donations' }],
  },
  {
    label: 'Inbox',
    items: [{ label: 'Messages', to: ROUTES.crmMessages, icon: 'messages' }],
  },
]
