export interface CompanyData {
  name: string
  email: string
  mobile: string
  landline: string
  address: string
  gst: string
  pan: string
  about: string
  website?: string
  logo?: string
  // Social links and working hours are static (`@/constants`), not API data.
}
