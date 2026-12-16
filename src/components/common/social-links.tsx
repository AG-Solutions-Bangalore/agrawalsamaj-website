import { SOCIAL_LINKS, type SocialLink } from '@/constants'
import { cn } from '@/lib/utils'

const badgeStyles: Record<SocialLink['id'], string> = {
  facebook: 'bg-[#1877F2]/80 backdrop-blur-md hover:bg-[#1877F2]',
  x: 'bg-black/60 backdrop-blur-md hover:bg-black',
  youtube: 'bg-[#FF0000]/80 backdrop-blur-md hover:bg-[#FF0000]',
}

function SocialGlyph({ icon }: { icon: SocialLink['id'] }) {
  if (icon === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.52l.38-2.93H13.5V8.7c0-.85.24-1.43 1.45-1.43h1.55V4.65c-.27-.04-1.19-.12-2.26-.12-2.24 0-3.77 1.37-3.77 3.88v2.16H7.93v2.93h2.54V21h3.03z" />
      </svg>
    )
  }
  if (icon === 'x') {
    return (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
        <path d="M17.53 3h3.02l-6.6 7.54L21.75 21h-5.9l-4.62-6.04L5.94 21H2.92l7.06-8.07L2.25 3h6.05l4.18 5.52L17.53 3zm-1.06 16.18h1.67L7.71 4.73H5.92l10.55 14.45z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.26 5 12 5 12 5s-6.26 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.74 19 12 19 12 19s6.26 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
    </svg>
  )
}

interface SocialLinksProps {
  className?: string
}

/**
 * Renders the static social links from `@/constants` (`SOCIAL_LINKS`).
 * These are intentionally NOT sourced from the `getCompany` API.
 */
export function SocialLinks({ className }: SocialLinksProps) {
  return (
    <ul className={cn('flex shrink-0 items-center gap-2', className)} aria-label="Follow us on social media">
      {SOCIAL_LINKS.map((link) => (
        <li key={`${link.id}-${link.href}`}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={link.label}
            title={link.label}
            className={cn(
              'liquid-glass grid size-9 place-items-center rounded-full text-cream-50 transition duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400',
              badgeStyles[link.id],
            )}
          >
            <SocialGlyph icon={link.id} />
          </a>
        </li>
      ))}
    </ul>
  )
}
