import { useLoader } from '@/lib/use-loader'
import { fetchCompanyData } from '../api/company.api'
import type { CompanyData } from '../types'

export function useCompany() {
  return useLoader<CompanyData | null>(fetchCompanyData, 'company')
}
