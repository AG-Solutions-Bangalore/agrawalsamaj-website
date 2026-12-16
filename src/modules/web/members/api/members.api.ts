import {
  COMMITTEE_MEMBERS,
  COMMITTEE_WINGS,
  getMembersByWing,
  getWing,
  type WingId,
} from '@/constants'
import { clone, wait } from '@/lib/local-store'
import type { CommitteeMembersData, WingSection } from '../types'

function buildWingSection(wingId: WingId): WingSection {
  const wing = getWing(wingId)
  const list = getMembersByWing(wingId)
  return {
    wing,
    officeBearers: list.filter((member) => member.isOfficeBearer),
    members: list.filter((member) => !member.isOfficeBearer),
  }
}

export function getCommitteeMembersSnapshot(wingId?: WingId): CommitteeMembersData {
  const targetWings = wingId ? [getWing(wingId)] : COMMITTEE_WINGS
  const sections = targetWings.map((wing) => buildWingSection(wing.id))

  return clone({
    wings: COMMITTEE_WINGS,
    activeWing: wingId ? getWing(wingId) : null,
    sections,
    totalCount: COMMITTEE_MEMBERS.length,
  })
}

export async function getCommitteeMembersData(wingId?: WingId): Promise<CommitteeMembersData> {
  await wait(80)
  return getCommitteeMembersSnapshot(wingId)
}
