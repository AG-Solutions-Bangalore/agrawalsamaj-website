import { useId, useState } from 'react'
import { ORGANIZATION, type CommitteeMember } from '@/constants'
import { getInitials } from '@/lib/utils'

interface MemberCardProps {
  member: CommitteeMember
  wingLabel?: string
}

function splitName(fullName: string): { primary: string; secondary: string } {
  const parts = fullName.trim().split(/\s+/)
  if (parts.length <= 1) return { primary: fullName, secondary: '' }
  return {
    primary: parts.slice(0, -1).join(' '),
    secondary: parts[parts.length - 1],
  }
}

export function MemberCard({ member, wingLabel }: MemberCardProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const clipId = useId()
  const showPhoto = Boolean(member.image) && !imgFailed
  const { primary, secondary } = splitName(member.name)

  return (
    <article className="group relative mx-auto flex w-full max-w-[310px] flex-col rounded-[24px] border border-gold-500/30 bg-cream-50 p-3 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-gold-400 hover:shadow-card min-[500px]:max-w-none sm:p-3.5">
      {/* Top ID lanyard punch slot */}
      <div className="mb-2.5 flex items-center justify-center" aria-hidden="true">
        <span className="h-2.5 w-11 rounded-full border border-gold-500/35 bg-cream-200/90 shadow-inner" />
      </div>

      {/* 1:1 Portrait frame matching square headshots with top-right brand cutout notch */}
      <div className="relative aspect-square w-full">
        <svg className="pointer-events-none absolute size-0" aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d="M 0.06,0 L 0.42,0 C 0.48,0 0.50,0.03 0.51,0.08 C 0.52,0.13 0.55,0.16 0.61,0.16 L 0.94,0.16 C 0.98,0.16 1,0.18 1,0.22 L 1,0.94 C 1,0.98 0.97,1 0.94,1 L 0.06,1 C 0.03,1 0,0.98 0,0.94 L 0,0.06 C 0,0.02 0.03,0 0.06,0 Z" />
            </clipPath>
          </defs>
        </svg>

        {/* Top-right brand mark sitting inside the cutout notch */}
        <div className="absolute right-0 top-0 z-10 flex h-[15%] w-[48%] items-center justify-end pr-0.5">
          <img
            src={ORGANIZATION.logoPath}
            alt={ORGANIZATION.shortName}
            className="h-6 w-auto max-w-full object-contain object-right"
          />
        </div>

        {/* Clipped photo window */}
        <div
          style={{ clipPath: `url(#${clipId})` }}
          className="relative size-full overflow-hidden bg-gradient-to-br from-brand-100/75 via-cream-200 to-gold-100"
        >
          {showPhoto ? (
            <img
              src={member.image}
              alt={member.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="size-full object-cover object-center transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-brand-700 to-brand-950 font-display text-3xl font-bold text-cream-50">
              {getInitials(member.name)}
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-brand-950/15 to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Member typography & bottom maroon-gold rule */}
      <div className="flex flex-1 flex-col pt-3">
        <h3 className="text-base leading-[1.15] tracking-wide uppercase sm:text-[17px]">
          <span className="block truncate font-bold text-brand-800">{primary}</span>
          {secondary ? <span className="block truncate font-normal text-brand-700">{secondary}</span> : null}
        </h3>
        <p className="mt-1 truncate text-xs font-medium text-ink-soft">{member.role}</p>

        <div className="mt-auto pt-3">
          <div className="h-[2px] w-full rounded-full bg-gradient-to-r from-brand-800 via-gold-500 to-brand-800" />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px]">
            <span className="font-bold uppercase tracking-[0.1em] text-gold-700">
              {member.isOfficeBearer ? 'Office Bearer' : 'Member'}
            </span>
            {wingLabel ? (
              <span className="truncate font-semibold text-brand-800">{wingLabel}</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}
