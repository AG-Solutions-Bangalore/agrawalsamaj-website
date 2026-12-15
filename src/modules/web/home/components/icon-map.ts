import {
  FileText,
  HandHeart,
  Heart,
  HeartHandshake,
  IdCard,
  Landmark,
  LifeBuoy,
  LogIn,
  PhoneCall,
  Sparkles,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { HomeStatIcon, QuickActionIconKey, ServiceIconKey } from '@/constants'

export const statIconMap: Record<HomeStatIcon, LucideIcon> = {
  gotras: Landmark,
  members: Users,
  wings: Sparkles,
  tax: TrendingUp,
}

export const actionIconMap: Record<QuickActionIconKey, LucideIcon> = {
  membership: IdCard,
  offline: FileText,
  login: LogIn,
  help: LifeBuoy,
  donate: HandHeart,
  matrimony: Heart,
}

export const serviceIconMap: Record<ServiceIconKey, LucideIcon> = {
  counseling: HeartHandshake,
  matrimony: Heart,
  support: PhoneCall,
}
