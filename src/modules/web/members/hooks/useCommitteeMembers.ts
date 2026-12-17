import type { WingId } from '@/constants'
import { useLoader } from '@/lib/use-loader'
import { getCommitteeMembersData } from '../api/members.api'

export function useCommitteeMembers(wingId?: WingId) {
  return useLoader(() => getCommitteeMembersData(wingId), wingId ?? 'all')
}
