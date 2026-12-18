import { useEffect, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, MapPin, Menu, MessageCircle, X } from 'lucide-react'
import { useSmoothScroll } from '@/components/common'
import { ORGANIZATION, ROUTES } from '@/constants'
import { cn } from '@/lib/utils'
import type { TradeFairPageData } from '../types'

interface TradeFairNavbarProps {
  content: TradeFairPageData
}

/** Dedicated Agrawal Trade Fair 2.0 navbar — replaces the site layout header on this route. */
export function TradeFairNavbar({ content }: TradeFairNavbarProps) {
  const { scrollTo } = useSmoothScroll()
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')

  const sectionLinks = content.footer.links.filter((link) => link.href.startsWith('#'))

  useEffect(() => {
    if (!open) return
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.documentElement.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const targets = sectionLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((node): node is HTMLElement => Boolean(node))
    if (targets.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible?.target.id) setActiveId(visible.target.id)
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    )
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleJump(event: MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault()
    const wasOpen = open
    setOpen(false)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `${window.location.pathname}${href}`)
    }
    if (wasOpen) {
      // Wait for the mobile dropdown to unmount so the measured target and
      // final layout match before scrolling.
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => scrollTo(href))
      })
      return
    }
    scrollTo(href)
  }

  return (
    <header className="sticky top-0 z-50">
      {/* Slim event info bar */}
      <div className="hidden bg-atf-navy text-white sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 text-[11px] font-medium sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-5">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CalendarDays className="size-3.5 text-atf-amber" aria-hidden="true" />
              {content.dates.display}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5 text-white/75">
              <MapPin className="size-3.5 shrink-0 text-atf-amber" aria-hidden="true" />
              <span className="truncate">{content.venue.full}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <span className="font-bold uppercase tracking-[0.14em] text-atf-amber">{content.edition}</span>
            <a
              href={content.links.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-white/80 transition hover:text-white"
            >
              <MessageCircle className="size-3.5" aria-hidden="true" />
              Enquire
            </a>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className="border-b border-atf-line bg-white/95 shadow-[0_8px_28px_-24px_rgba(16,29,63,0.5)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:h-[68px] sm:px-8 lg:px-10">
          <a
            href="#top"
            onClick={(event) => handleJump(event, '#top')}
            className="flex min-w-0 shrink-0 items-center gap-2.5"
            aria-label={`${content.name} home`}
          >
            <img
              src={ORGANIZATION.logoPath}
              alt={`${content.organiser} logo`}
              width={232}
              height={65}
              className="h-8 w-auto object-contain sm:h-10 lg:h-11"
            />

          </a>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Trade Fair sections">
            <Link
              to={ROUTES.home}
              className="rounded-full px-3 py-2 text-[13px] font-semibold text-atf-slate transition-colors hover:bg-atf-ivory hover:text-atf-navy"
            >
              Home
            </Link>
            {sectionLinks.map((link) => {
              const id = link.href.slice(1)
              const isActive = activeId === id
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleJump(event, link.href)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'rounded-full px-3 py-2 text-[13px] font-semibold transition-colors',
                    isActive
                      ? 'bg-atf-saffron/10 text-atf-saffron-dark'
                      : 'text-atf-slate hover:bg-atf-ivory hover:text-atf-navy',
                  )}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={content.links.stallBooking}
              target="_blank"
              rel="noreferrer"
              className="hidden h-10 items-center gap-1.5 rounded-full bg-atf-saffron px-4 text-[13px] font-bold text-white shadow-[0_14px_26px_-16px_rgba(238,106,31,0.9)] transition hover:bg-atf-saffron-dark sm:inline-flex"
            >
              Book a Stall
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Close Trade Fair menu' : 'Open Trade Fair menu'}
              aria-expanded={open}
              aria-controls="trade-fair-mobile-nav"
              className="grid size-10 place-items-center rounded-full border border-atf-line bg-white text-atf-navy transition hover:bg-atf-ivory lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open ? (
        <div
          id="trade-fair-mobile-nav"
          className="ask-fade border-b border-atf-line bg-white shadow-atf lg:hidden"
        >
          <nav className="mx-auto grid max-w-7xl grid-cols-2 gap-1.5 px-5 py-4 sm:px-8 lg:px-10" aria-label="Trade Fair sections">
            {sectionLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleJump(event, link.href)}
                className="rounded-xl border border-atf-line bg-atf-ivory/50 px-4 py-3 text-sm font-semibold text-atf-navy transition hover:border-atf-saffron/40 hover:bg-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mx-auto flex max-w-7xl gap-2 px-5 pb-4 sm:px-8 lg:px-10">
            <a
              href={content.links.stallBooking}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-atf-saffron text-sm font-bold text-white transition hover:bg-atf-saffron-dark"
            >
              Book a Stall
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <Link
              to={ROUTES.home}
              onClick={() => setOpen(false)}
              className="inline-flex h-11 items-center justify-center rounded-full border border-atf-line px-4 text-sm font-bold text-atf-navy transition hover:bg-atf-ivory"
            >
              Agrawal Samaj
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
