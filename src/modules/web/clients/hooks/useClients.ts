import { useLoader } from '@/lib/use-loader'
import { fetchClients } from '../api/clients.api'
import type { ClientItem } from '../types'

export function useClients() {
  return useLoader<ClientItem[]>(fetchClients, 'clients')
}
