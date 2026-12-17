import { createContext, useContext } from 'react'
import type { CompanyData } from '@/modules/web/company'

export interface LayoutCompanyContextValue {
  company: CompanyData | null
  error: boolean
  reload: () => void
}

export const LayoutCompanyContext = createContext<LayoutCompanyContextValue>({
  company: null,
  error: false,
  reload: () => {},
})

export function useLayoutCompany(): LayoutCompanyContextValue {
  return useContext(LayoutCompanyContext)
}
