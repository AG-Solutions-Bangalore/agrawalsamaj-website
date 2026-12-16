import type { WingId } from '@/constants'
import { useLoader } from '@/lib/use-loader'
import { getCommitteeMembersData, getCommitteeMembersSnapshot } from '../api/members.api'

export function useCommitteeMembers(wingId?: WingId) {
  return useLoader(
    () => getCommitteeMembersData(wingId),
    wingId ?? 'all',
    () => getCommitteeMembersSnapshot(wingId),
  )
}
