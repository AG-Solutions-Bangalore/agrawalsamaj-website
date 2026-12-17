import type { CommitteeMember, CommitteeWing } from '@/constants'

export interface WingSection {
  wing: CommitteeWing
  officeBearers: CommitteeMember[]
  members: CommitteeMember[]
}

export interface CommitteeMembersData {
  wings: CommitteeWing[]
  activeWing: CommitteeWing | null
  sections: WingSection[]
  totalCount: number
}
