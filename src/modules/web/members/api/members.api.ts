import {
  COMMITTEE_MEMBERS,
  COMMITTEE_WINGS,
  getMembersByWing,
  getWing,
  type CommitteeMember,
  type WingId,
} from '@/constants'
import { apiGet, resolveApiImageUrl, type ImageUrlEntry } from '@/lib/http-client'
import { clone } from '@/lib/local-store'
import type { CommitteeMembersData, WingSection } from '../types'

const MEMBERS_ENDPOINTS = {
  committeeByType: (type: string) => `getCommitteByType/${encodeURIComponent(type)}`,
} as const

interface ApiCommitteeMember {
  id?: number
  name?: string
  member_name?: string
  committee_member_name?: string
  committe_member_name?: string
  committe_name?: string
  designation?: string
  committee_designation?: string
  committe_designation?: string
  member_designation?: string
  role?: string
  image?: string | null
  committee_image?: string | null
  committe_image?: string | null
  member_image?: string | null
}

interface ApiCommitteeResponse {
  committes1?: ApiCommitteeMember[]
  committes2?: ApiCommitteeMember[]
  committes3?: ApiCommitteeMember[]
  committes4?: ApiCommitteeMember[]
  committes5?: ApiCommitteeMember[]
  committes6?: ApiCommitteeMember[]
  committes7?: ApiCommitteeMember[]
  image_url?: ImageUrlEntry[]
}

// Same lowercase slug convention the CRM uses for `getEventByType/{type}`
// (`samaj` / `mahila`); committee wings use their wing ids.
const WING_API_TYPE: Record<WingId, string> = {
  main: 'main',
  yuva: 'yuva',
  mahila: 'mahila',
}

function buildWingSection(wingId: WingId, overrideMembers?: CommitteeMember[]): WingSection {
  const wing = getWing(wingId)
  const list = overrideMembers && overrideMembers.length > 0 ? overrideMembers : getMembersByWing(wingId)
  return {
    wing,
    officeBearers: list.filter((member) => member.isOfficeBearer),
    members: list.filter((member) => !member.isOfficeBearer),
  }
}

function mapApiCommitteeResponse(
  wingId: WingId,
  response: ApiCommitteeResponse,
): CommitteeMember[] {
  const buckets: Array<ApiCommitteeMember[] | undefined> = [
    response.committes1,
    response.committes2,
    response.committes3,
    response.committes4,
    response.committes5,
    response.committes6,
    response.committes7,
  ]

  return buckets
    .flatMap((group) => group ?? [])
    .map((item, index): CommitteeMember | null => {
      const name = (
        item.name ??
        item.member_name ??
        item.committee_member_name ??
        item.committe_member_name ??
        item.committe_name ??
        ''
      ).trim()
      if (!name) return null
      const role = (
        item.designation ??
        item.committee_designation ??
        item.committe_designation ??
        item.member_designation ??
        item.role ??
        'Member'
      ).trim() || 'Member'
      const isOfficeBearer = role.toLowerCase() !== 'member'
      const image = resolveApiImageUrl(
        response.image_url,
        'Committee',
        item.image ?? item.committee_image ?? item.committe_image ?? item.member_image,
      )
      return {
        id: `${wingId}-crm-${item.id ?? index + 1}`,
        wing: wingId,
        name,
        role,
        isOfficeBearer,
        image,
      }
    })
    .filter((member): member is CommitteeMember => Boolean(member))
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
  const snapshot = getCommitteeMembersSnapshot(wingId)
  if (typeof window === 'undefined') {
    return snapshot
  }

  const targetWings = wingId ? [getWing(wingId)] : COMMITTEE_WINGS
  const settled = await Promise.allSettled(
    targetWings.map(async (wing) => {
      const response = await apiGet<ApiCommitteeResponse>(
        MEMBERS_ENDPOINTS.committeeByType(WING_API_TYPE[wing.id]),
      )
      return { wingId: wing.id, members: mapApiCommitteeResponse(wing.id, response) }
    }),
  )

  const overrides = new Map<WingId, CommitteeMember[]>()
  for (const result of settled) {
    if (result.status === 'fulfilled' && result.value.members.length > 0) {
      overrides.set(result.value.wingId, result.value.members)
    }
  }

  if (overrides.size === 0) {
    return snapshot
  }

  const sections = targetWings.map((wing) =>
    buildWingSection(wing.id, overrides.get(wing.id)),
  )
  const totalCount =
    wingId === undefined
      ? sections.reduce((sum, s) => sum + s.officeBearers.length + s.members.length, 0)
      : snapshot.totalCount

  return clone({
    wings: COMMITTEE_WINGS,
    activeWing: wingId ? getWing(wingId) : null,
    sections,
    totalCount,
  })
}
