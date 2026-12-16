import { PageHero } from '@/components/common'
import { ClientsStrip } from '../components/ClientsStrip'

export function ClientsPage() {
  return (
    <>
      <PageHero eyebrow="Our Network" title="Partners & Institutions" />
      <ClientsStrip />
    </>
  )
}
