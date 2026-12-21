import { COMMITTEE_WINGS, getWing, type CommitteeMember, type WingId } from '@/constants'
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
  position?: string
  image?: string | null
  committee_image?: string | null
  committe_image?: string | null
  member_image?: string | null
  member_images?: string | null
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

function buildWingSection(wingId: WingId, members: CommitteeMember[]): WingSection {
  const wing = getWing(wingId)
  return {
    wing,
    officeBearers: members.filter((member) => member.isOfficeBearer),
    members: members.filter((member) => !member.isOfficeBearer),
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
        item.position ??
        item.role ??
        'Member'
      ).trim() || 'Member'
      const normalizedRole = role.toLowerCase().replace(/\s+/g, ' ')
      const isOfficeBearer = !['member', 'members', 'committee member', 'committee members'].includes(
        normalizedRole,
      )
      const image = resolveApiImageUrl(
        response.image_url,
        'Committee',
        item.image ??
          item.committee_image ??
          item.committe_image ??
          item.member_image ??
          item.member_images,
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

/**
 * Empty structure used for SSR/prerendering. Committee members are rendered
 * only from live `getCommitteByType/{type}` responses — never from static
 * mock data.
 */
export function getCommitteeMembersSnapshot(wingId?: WingId): CommitteeMembersData {
  const targetWings = wingId ? [getWing(wingId)] : COMMITTEE_WINGS
  return clone({
    wings: COMMITTEE_WINGS,
    activeWing: wingId ? getWing(wingId) : null,
    sections: targetWings.map((wing) => buildWingSection(wing.id, [])),
    totalCount: 0,
  })
}

export async function getCommitteeMembersData(wingId?: WingId): Promise<CommitteeMembersData> {
  if (typeof window === 'undefined') {
    return getCommitteeMembersSnapshot(wingId)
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

  const fulfilled = settled.filter(
    (result): result is PromiseFulfilledResult<{ wingId: WingId; members: CommitteeMember[] }> =>
      result.status === 'fulfilled',
  )
  // Only surface an error when every wing request failed; a successful empty
  // response means the CRM has no committee members yet and must show an
  // honest empty state instead of static seed data.
  if (fulfilled.length === 0) {
    throw new Error('Could not load committee members.')
  }

  const membersByWing = new Map<WingId, CommitteeMember[]>(
    fulfilled.map((result) => [result.value.wingId, result.value.members]),
  )
  const sections = targetWings.map((wing) =>
    buildWingSection(wing.id, membersByWing.get(wing.id) ?? []),
  )
  const totalCount = sections.reduce(
    (sum, section) => sum + section.officeBearers.length + section.members.length,
    0,
  )

  return clone({
    wings: COMMITTEE_WINGS,
    activeWing: wingId ? getWing(wingId) : null,
    sections,
    totalCount,
  })
}
