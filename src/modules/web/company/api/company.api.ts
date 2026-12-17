import { apiGet, resolveApiImageUrl, type ApiItemResponse, type ImageUrlEntry } from '@/lib/http-client'
import type { CompanyData } from '../types'

const COMPANY_ENDPOINTS = {
  getCompany: 'getCompany',
} as const

interface ApiCompanyRecord {
  company_name?: string | null
  name?: string | null
  company_email?: string | null
  email?: string | null
  company_mobile_no?: string | null
  mobile?: string | null
  company_landline_no?: string | null
  landline?: string | null
  phone?: string | null
  company_address?: string | null
  address?: string | null
  company_gst?: string | null
  company_pan_no?: string | null
  company_about?: string | null
  about?: string | null
  company_website?: string | null
  website?: string | null
  website_url?: string | null
  company_url?: string | null
  url?: string | null
  company_logo?: string | null
  logo?: string | null
  // Social links / working hours are static constants, not read from this API.
  image_url?: ImageUrlEntry[]
}

function cleanText(value?: string | null): string {
  return value ? value.trim() : ''
}

function cleanWebsite(value?: string | null): string | undefined {
  const href = cleanText(value)
  if (!href) return undefined
  return /^https?:\/\//i.test(href) ? href : `https://${href}`
}

function mapCompanyRecord(raw: ApiCompanyRecord, imageUrls?: ImageUrlEntry[]): CompanyData {
  return {
    name: cleanText(raw.company_name ?? raw.name),
    email: cleanText(raw.company_email ?? raw.email),
    mobile: cleanText(raw.company_mobile_no ?? raw.mobile),
    landline: cleanText(raw.company_landline_no ?? raw.landline ?? raw.phone),
    address: cleanText(raw.company_address ?? raw.address),
    gst: cleanText(raw.company_gst),
    pan: cleanText(raw.company_pan_no),
    about: cleanText(raw.company_about ?? raw.about),
    website: cleanWebsite(
      raw.company_website ?? raw.website_url ?? raw.website ?? raw.company_url ?? raw.url,
    ),
    logo: resolveApiImageUrl(imageUrls ?? raw.image_url, 'Company', raw.company_logo ?? raw.logo),
  }
}

/**
 * Fetches live organization/company details directly from `GET getCompany`.
 * Social links and working hours are static (`@/constants`), not API data.
 */
export async function fetchCompanyData(): Promise<CompanyData | null> {
  if (typeof window === 'undefined') {
    return null
  }

  const response = await apiGet<
    ApiItemResponse<ApiCompanyRecord> | ApiCompanyRecord[] | ApiCompanyRecord
  >(COMPANY_ENDPOINTS.getCompany)

  if (Array.isArray(response)) {
    const first = response[0]
    return first ? mapCompanyRecord(first) : null
  }

  if (response && 'data' in response) {
    const data = Array.isArray(response.data) ? response.data[0] : response.data
    return data ? mapCompanyRecord(data, response.image_url) : null
  }

  return response ? mapCompanyRecord(response as ApiCompanyRecord) : null
}
