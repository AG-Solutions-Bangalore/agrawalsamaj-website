export interface EnquiryFormValues {
  enquiryFullName: string
  enquiryMobile: string
  enquiryEmail: string
  enquiryMessage: string
  utm_medium?: string
  utm_source?: string
  utm_campaign?: string
}

export type EnquiryFieldErrors = Partial<Record<keyof EnquiryFormValues, string>>
