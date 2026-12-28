import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUp, ChevronDown, Clock, Globe, Heart, Mail, MapPin, Menu, Phone, Users, X } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { Logo } from '@/components/common/logo'
import { SocialLinks } from '@/components/common/social-links'
import { useSmoothScroll } from '@/components/common/smooth-scroll'
import { ClientsStrip } from '@/modules/web/clients'
import { useCompany } from '@/modules/web/company'
import { FaqSection } from '@/modules/web/faq'
import { NewsletterForm } from '@/modules/web/newsletter'
import { TestimonialsSection } from '@/modules/web/testimonials'
import {
  FOOTER_QUICK_LINKS,
  FOOTER_SERVICE_LINKS,
  ORGANIZATION,
  ROUTES,
  WEB_NAV,
  WEB_PRIMARY_CTA,
  WEB_SECONDARY_CTA,
} from '@/constants'
import { cn } from '@/lib/utils'
import { LayoutCompanyContext } from './company-context'

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`
}

const COMMITTEE_WING_PATHS = [ROUTES.membersCommittee, ROUTES.membersYuva, ROUTES.membersMahila]

function isCommitteeWingPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  return COMMITTEE_WING_PATHS.some((route) => route === normalized)
}

const WATERFALL_STREAMS = [
  { x: 110, delay: '0s', duration: '4.2s', opacity: 0.22 },
  { x: 245, delay: '-1.4s', duration: '5.1s', opacity: 0.16 },
  { x: 420, delay: '-2.6s', duration: '4.6s', opacity: 0.14 },
  { x: 615, delay: '-0.8s', duration: '5.4s', opacity: 0.18 },
  { x: 830, delay: '-3.1s', duration: '4.4s', opacity: 0.15 },
  { x: 1035, delay: '-1.9s', duration: '5.0s', opacity: 0.17 },
  { x: 1210, delay: '-0.5s', duration: '4.3s', opacity: 0.2 },
  { x: 1345, delay: '-2.2s', duration: '4.9s', opacity: 0.22 },
] as const

const WATERFALL_DROPLETS = [
  { left: '8%', delay: '0s', duration: '3.2s', height: '14px' },
  { left: '19%', delay: '-1.1s', duration: '3.8s', height: '10px' },
  { left: '34%', delay: '-2.3s', duration: '3.5s', height: '12px' },
  { left: '52%', delay: '-0.7s', duration: '4.0s', height: '11px' },
  { left: '68%', delay: '-1.8s', duration: '3.3s', height: '14px' },
  { left: '82%', delay: '-2.8s', duration: '3.7s', height: '10px' },
  { left: '93%', delay: '-0.4s', duration: '3.4s', height: '13px' },
] as const

const WAVE_PATH_BACK =
  'M0,20 C180,20 180,56 360,56 C540,56 540,30 720,30 C900,30 900,62 1080,62 C1260,62 1260,20 1440,20 C1620,20 1620,56 1800,56 C1980,56 1980,30 2160,30 C2340,30 2340,62 2520,62 C2700,62 2700,20 2880,20 L2880,120 L0,120 Z'

const WAVE_PATH_MID =
  'M0,44 C180,44 180,24 360,24 C540,24 540,60 720,60 C900,60 900,32 1080,32 C1260,32 1260,44 1440,44 C1620,44 1620,24 1800,24 C1980,24 1980,60 2160,60 C2340,60 2340,32 2520,32 C2700,32 2700,44 2880,44 L2880,120 L0,120 Z'

const WAVE_PATH_FRONT =
  'M0,68 C180,68 180,48 360,48 C540,48 540,78 720,78 C900,78 900,50 1080,50 C1260,50 1260,68 1440,68 C1620,68 1620,48 1800,48 C1980,48 1980,78 2160,78 C2340,78 2340,50 2520,50 C2700,50 2700,68 2880,68 L2880,120 L0,120 Z'

const WAVE_CREST_STROKE =
  'M0,68 C180,68 180,48 360,48 C540,48 540,78 720,78 C900,78 900,50 1080,50 C1260,50 1260,68 1440,68 C1620,68 1620,48 1800,48 C1980,48 1980,78 2160,78 C2340,78 2340,50 2520,50 C2700,50 2700,68 2880,68'

function FooterWaterfall() {
  const uid = useId()

  return (
    <div
      className="pointer-events-none relative -mb-px h-14 w-full overflow-hidden select-none sm:h-20 lg:h-24"
      aria-hidden="true"
    >
      {/* Back golden cascade ribbon */}
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className="ask-wave-slow absolute inset-y-0 left-0 h-full w-[200%]"
      >
        <defs>
          <linearGradient id={`${uid}-gold-back`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-gold-300)" />
            <stop offset="25%" stopColor="var(--color-gold-500)" />
            <stop offset="50%" stopColor="var(--color-gold-200)" />
            <stop offset="75%" stopColor="var(--color-gold-500)" />
            <stop offset="100%" stopColor="var(--color-gold-300)" />
          </linearGradient>
        </defs>
        <path d={WAVE_PATH_BACK} fill={`url(#${uid}-gold-back)`} />
      </svg>

      {/* Mid counter-flowing luminous amber veil */}
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className="ask-wave-mid absolute inset-y-0 left-0 h-full w-[200%]"
      >
        <defs>
          <linearGradient id={`${uid}-gold-mid`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-gold-100)" stopOpacity="0.82" />
            <stop offset="35%" stopColor="var(--color-gold-400)" stopOpacity="0.68" />
            <stop offset="65%" stopColor="var(--color-gold-200)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--color-gold-500)" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <path d={WAVE_PATH_MID} fill={`url(#${uid}-gold-mid)`} />
      </svg>

      {/* Front heritage maroon crest seamlessly meeting the footer body */}
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className="ask-wave-front absolute inset-y-0 left-0 h-full w-[200%]"
      >
        <defs>
          <linearGradient id={`${uid}-crest`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-gold-200)" stopOpacity="0.45" />
            <stop offset="25%" stopColor="var(--color-gold-400)" stopOpacity="0.85" />
            <stop offset="50%" stopColor="var(--color-gold-100)" stopOpacity="0.5" />
            <stop offset="75%" stopColor="var(--color-gold-400)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--color-gold-200)" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path d={WAVE_PATH_FRONT} fill="var(--color-brand-800)" />
        <path d={WAVE_CREST_STROKE} fill="none" stroke={`url(#${uid}-crest)`} strokeWidth="2" />
      </svg>
    </div>
  )
}

function FooterWaterfallBackdrop() {
  const uid = useId()

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle golden waterfall shimmer veil descending from the crest */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-44 w-full opacity-75"
      >
        <defs>
          <linearGradient id={`${uid}-stream`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--color-gold-200)" stopOpacity="0.95" />
            <stop offset="55%" stopColor="var(--color-gold-400)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-gold-500)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {WATERFALL_STREAMS.map((stream) => (
          <path
            key={stream.x}
            d={`M${stream.x},0 Q${stream.x + 10},80 ${stream.x - 4},185`}
            fill="none"
            stroke={`url(#${uid}-stream)`}
            strokeOpacity={stream.opacity}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="16 24"
            className="ask-waterfall-stream"
            style={{ animationDelay: stream.delay, animationDuration: stream.duration }}
          />
        ))}
      </svg>

      {/* Delicate falling golden mist droplets */}
      <div className="absolute inset-x-0 top-0 h-28">
        {WATERFALL_DROPLETS.map((drop) => (
          <span
            key={drop.left}
            className="ask-waterfall-drop absolute top-0 w-px rounded-full bg-gradient-to-b from-gold-200/80 via-gold-300/40 to-transparent"
            style={{
              left: drop.left,
              height: drop.height,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          />
        ))}
      </div>

      {/* Left & right heritage mandala corner filigree */}
      <svg
        viewBox="0 0 240 240"
        className="absolute -bottom-16 -left-16 size-64 text-gold-300/[0.07]"
        fill="none"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="120" cy="120" r="82" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="54" stroke="currentColor" strokeWidth="1.2" />
        {Array.from({ length: 12 }).map((_, index) => (
          <line
            key={index}
            x1="120"
            y1="120"
            x2={120 + 108 * Math.cos((index * Math.PI) / 6)}
            y2={120 + 108 * Math.sin((index * Math.PI) / 6)}
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </svg>
      <svg
        viewBox="0 0 240 240"
        className="absolute -bottom-16 -right-16 size-64 text-gold-300/[0.07]"
        fill="none"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="120" cy="120" r="82" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="54" stroke="currentColor" strokeWidth="1.2" />
        {Array.from({ length: 12 }).map((_, index) => (
          <line
            key={index}
            x1="120"
            y1="120"
            x2={120 + 108 * Math.cos((index * Math.PI) / 6)}
            y2={120 + 108 * Math.sin((index * Math.PI) / 6)}
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </svg>
      <div className="absolute -left-24 top-10 size-72 rounded-full bg-brand-700/25 blur-3xl" />
    </div>
  )
}

export function WebLayout() {
  const { pathname, hash } = useLocation()
  const { lenis, scrollTo, scrollToTop } = useSmoothScroll()
  const { data: company, error: companyError, reload: reloadCompany } = useCompany()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const layoutRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const desktopNavRef = useRef<HTMLElement>(null)
  const previousPathRef = useRef(pathname)
  const [navTop, setNavTop] = useState(0)

  const resolvedCompany = company ?? null
  const companyContextValue = useMemo(
    () => ({ company: resolvedCompany, error: companyError, reload: reloadCompany }),
    [resolvedCompany, companyError, reloadCompany],
  )
  const pageSlug = pathname === '/' ? 'home' : pathname.replace(/^\/+/, '').replace(/\//g, '-')
  const cleanPath = pathname.toLowerCase().replace(/\/+$/, '')
  const isTradeFairPage = [ROUTES.tradeFair, ROUTES.tradeFairAlias].some(
    (route) => cleanPath === route.toLowerCase(),
  )
  const hasTopContact = Boolean(resolvedCompany?.mobile || resolvedCompany?.email || resolvedCompany?.address)
  const hasFooterContact = Boolean(
    resolvedCompany?.address || resolvedCompany?.mobile || resolvedCompany?.landline || resolvedCompany?.email,
  )

  function measureNavTop() {
    const header = headerRef.current
    if (!header) return 0
    const rect = header.getBoundingClientRect()
    // The header is sticky: at page top it sits below the contact bar, while
    // when scrolled it sticks at y=0. Clamp the top so the menu panel can
    // never be positioned above the viewport (which used to hide the first
    // nav items and made the list unscrollable).
    return Math.max(0, rect.top) + rect.height
  }

  function toggleMobileNav() {
    if (mobileOpen) {
      setMobileOpen(false)
      return
    }
    setNavTop(measureNavTop())
    setMobileOpen(true)
  }

  useEffect(() => {
    const layout = layoutRef.current
    const header = headerRef.current
    if (!layout || !header) return

    function syncHeaderHeight() {
      if (!header || !layout) return
      layout.style.setProperty('--ask-header-height', `${header.getBoundingClientRect().height}px`)
    }

    syncHeaderHeight()
    const observer = new ResizeObserver(syncHeaderHeight)
    observer.observe(header)
    window.addEventListener('resize', syncHeaderHeight)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', syncHeaderHeight)
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setOpenMenu(null)
    const previousPath = previousPathRef.current
    previousPathRef.current = pathname
    if (hash) {
      scrollTo(hash, { offset: -88 })
      return
    }
    // Switching between committee wings keeps the reader's place in the list
    // so the sticky wing tabs and search stay visible instead of jumping to the hero.
    if (previousPath !== pathname && isCommitteeWingPath(previousPath) && isCommitteeWingPath(pathname)) {
      return
    }
    scrollTo(0, { immediate: true })
  }, [pathname, hash, scrollTo])

  useEffect(() => {
    function handleScroll() {
      setShowScrollTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close any open desktop dropdown as soon as the page scrolls (wheel,
  // scrollbar, keyboard or Lenis smooth scroll), so the panel never floats
  // over the content while the pointer rests on the nav item.
  useEffect(() => {
    if (!openMenu) return
    function closeMenu() {
      setOpenMenu(null)
    }
    window.addEventListener('scroll', closeMenu, { passive: true })
    window.addEventListener('wheel', closeMenu, { passive: true })
    window.addEventListener('touchmove', closeMenu, { passive: true })
    return () => {
      window.removeEventListener('scroll', closeMenu)
      window.removeEventListener('wheel', closeMenu)
      window.removeEventListener('touchmove', closeMenu)
    }
  }, [openMenu])

  useEffect(() => {
    if (!openMenu) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    function handlePointerDown(event: PointerEvent) {
      const nav = desktopNavRef.current
      if (nav && !nav.contains(event.target as Node)) setOpenMenu(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [openMenu])

  useEffect(() => {
    if (!mobileOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const previousOverflow = document.documentElement.style.overflow
    const previousPadding = document.body.style.paddingRight
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    // Lock scrolling on <html> instead of <body>. Setting body overflow to
    // hidden turns the body into a scroll container and un-sticks the header
    // on a scrolled page, which made the panel's top offset negative.
    document.documentElement.style.overflow = 'hidden'
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`
    lenis?.stop()
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.documentElement.style.overflow = previousOverflow
      document.body.style.paddingRight = previousPadding
      lenis?.start()
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen, lenis])

  useEffect(() => {
    if (!mobileOpen) return
    const desktopQuery = window.matchMedia('(min-width: 1280px)')
    function handleBreakpointChange(event: MediaQueryListEvent) {
      if (event.matches) setMobileOpen(false)
    }
    desktopQuery.addEventListener('change', handleBreakpointChange)
    return () => desktopQuery.removeEventListener('change', handleBreakpointChange)
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    function syncNavTop() {
      setNavTop(measureNavTop())
    }
    syncNavTop()
    window.addEventListener('resize', syncNavTop)
    window.addEventListener('scroll', syncNavTop, { passive: true })
    window.visualViewport?.addEventListener('resize', syncNavTop)
    return () => {
      window.removeEventListener('resize', syncNavTop)
      window.removeEventListener('scroll', syncNavTop)
      window.visualViewport?.removeEventListener('resize', syncNavTop)
    }
  }, [mobileOpen])

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors',
      isActive ? 'bg-brand-800 text-cream-50 shadow-soft' : 'text-ink-soft hover:bg-cream-100 hover:text-brand-800',
    )

  return (
    <div ref={layoutRef} className={cn('flex min-h-screen flex-col', isTradeFairPage ? 'bg-white' : 'bg-cream-50')}>
      <div className={cn('bg-brand-950 text-cream-100', !hasTopContact && 'hidden md:block')}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1 text-[11px] sm:px-6 sm:py-1.5 md:py-2 md:text-xs">
          {hasTopContact && (
            <div className="flex min-w-0 flex-1 items-center justify-between gap-3 md:flex-initial md:justify-start md:gap-5">
              {resolvedCompany?.mobile && (
                <a
                  href={toTelHref(resolvedCompany.mobile)}
                  className="-my-1.5 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-1.5 transition hover:text-gold-300"
                >
                  <Phone className="size-3 shrink-0 text-gold-300 sm:size-3.5" /> {resolvedCompany.mobile}
                </a>
              )}
              {resolvedCompany?.email && (
                <a
                  href={`mailto:${resolvedCompany.email}`}
                  className="-my-1.5 inline-flex min-w-0 items-center gap-1.5 py-1.5 transition hover:text-gold-300"
                >
                  <Mail className="size-3 shrink-0 text-gold-300 sm:size-3.5" />{' '}
                  <span className="truncate">{resolvedCompany.email}</span>
                </a>
              )}
              {resolvedCompany?.address && (
                <span
                  className="hidden min-w-0 max-w-md items-center gap-1.5 text-cream-100/80 xl:inline-flex"
                  title={resolvedCompany.address}
                >
                  <MapPin className="size-3.5 shrink-0 text-gold-300" />
                  <span className="min-w-0 truncate">{resolvedCompany.address}</span>
                </span>
              )}
            </div>
          )}
          <span
            className={cn(
              'hidden shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold tracking-wide text-gold-200 md:inline-flex',
              !hasTopContact && 'md:ml-auto',
            )}
          >
            <Clock className="size-3.5 shrink-0" /> {ORGANIZATION.workingHoursShort}
          </span>
        </div>
      </div>

      <header ref={headerRef} className="sticky top-0 z-40 border-b border-gold-500/20 bg-cream-50/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1 sm:px-6 sm:py-3">
          <Logo />
          <nav ref={desktopNavRef} className="hidden items-center gap-0.5 xl:flex" aria-label="Primary navigation">
            {WEB_NAV.map((item) => {
              if (item.children) {
                const groupActive = item.children.some((child) => pathname === child.to)
                const menuOpen = openMenu === item.label
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(item.label)}
                    onMouseLeave={() => setOpenMenu((current) => (current === item.label ? null : current))}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setOpenMenu((current) => (current === item.label ? null : current))
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-haspopup="true"
                      aria-expanded={menuOpen}
                      onClick={() => setOpenMenu((current) => (current === item.label ? null : item.label))}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-semibold transition-colors',
                        groupActive ? 'bg-brand-50 text-brand-800' : 'text-ink-soft hover:bg-cream-100 hover:text-brand-800',
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          'size-3.5 transition-transform duration-200',
                          menuOpen && 'rotate-180',
                        )}
                      />
                    </button>
                    <div
                      className={cn(
                        'absolute left-0 top-full z-50 w-72 pt-2 transition-all duration-150',
                        menuOpen
                          ? 'visible translate-y-0 opacity-100'
                          : 'pointer-events-none invisible translate-y-1 opacity-0',
                      )}
                    >
                      <div className="overflow-hidden rounded-2xl border border-gold-500/25 bg-white p-2 shadow-card">
                        {item.children.map((child) => (
                          <NavLink
                            key={child.to}
                            to={child.to}
                            className={({ isActive }) =>
                              cn(
                                'block rounded-xl px-3 py-2.5 transition',
                                isActive ? 'bg-brand-50 text-brand-800' : 'text-ink-soft hover:bg-cream-100',
                              )
                            }
                          >
                            <span className="block text-sm font-semibold">{child.label}</span>
                            {child.description ? (
                              <span className="mt-0.5 block text-[11px] leading-snug text-muted">{child.description}</span>
                            ) : null}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              }
              return (
                <NavLink key={item.to} to={item.to ?? ROUTES.home} end={item.end} className={navClass}>
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
          <div className="hidden items-center gap-2 xl:flex">
            <ButtonLink to={WEB_SECONDARY_CTA.to} variant="outline" size="sm" className="border-gold-500/50">
              <Users className="size-3.5" /> {WEB_SECONDARY_CTA.label}
            </ButtonLink>
            <ButtonLink
              to={WEB_PRIMARY_CTA.to}
              size="sm"
              aria-label={WEB_PRIMARY_CTA.label}
              className="group glass-border liquid-glass"
            >
              <Heart className="size-3.5 shrink-0" aria-hidden="true" />
              <span
                className="relative inline-block h-[1.35em] overflow-hidden leading-[1.35]"
                aria-hidden="true"
              >
                <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                  <span className="block leading-[1.35]">{WEB_PRIMARY_CTA.label}</span>
                  <span className="block leading-[1.35]">{WEB_PRIMARY_CTA.label}</span>
                </span>
              </span>
            </ButtonLink>
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={toggleMobileNav}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-brand-900/10 bg-white text-brand-900 transition hover:bg-cream-100 sm:size-11 xl:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

      </header>

      {mobileOpen ? (
        <div
          id="mobile-navigation"
          data-lenis-prevent
          style={{ top: navTop }}
          className="ask-fade fixed inset-x-0 bottom-0 z-30 flex flex-col border-t border-gold-500/20 bg-cream-50 shadow-card xl:hidden"
        >
          <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain" data-lenis-prevent>
            <nav className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile navigation">
              {WEB_NAV.map((item) => {
                if (item.children) {
                  return (
                    <div key={item.label} className="pt-2">
                      <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-600">
                        {item.label}
                      </p>
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'block rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                              isActive ? 'bg-brand-700 text-cream-50' : 'text-ink-soft hover:bg-cream-100',
                            )
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )
                }
                return (
                  <NavLink
                    key={item.to}
                    to={item.to ?? ROUTES.home}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                        isActive ? 'bg-brand-700 text-cream-50' : 'text-ink-soft hover:bg-cream-100',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>
          </div>

          <div className="shrink-0 border-t border-gold-500/20 bg-cream-50 px-4 pb-3 pt-3 sm:px-6 sm:pb-4">
            <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-2">
              <ButtonLink
                to={WEB_SECONDARY_CTA.to}
                variant="outline"
                size="sm"
                onClick={() => setMobileOpen(false)}
                className="px-3"
              >
                {WEB_SECONDARY_CTA.label}
              </ButtonLink>
              <ButtonLink
                to={WEB_PRIMARY_CTA.to}
                size="sm"
                onClick={() => setMobileOpen(false)}
                aria-label={WEB_PRIMARY_CTA.label}
                className="group glass-border liquid-glass px-3"
              >
                <span
                  className="relative inline-block h-[1.35em] overflow-hidden leading-[1.35]"
                  aria-hidden="true"
                >
                  <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    <span className="block leading-[1.35]">{WEB_PRIMARY_CTA.label}</span>
                    <span className="block leading-[1.35]">{WEB_PRIMARY_CTA.label}</span>
                  </span>
                </span>
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : null}

      <main className="flex-1">
        <LayoutCompanyContext.Provider value={companyContextValue}>
          <Outlet />
        </LayoutCompanyContext.Provider>
        {!isTradeFairPage ? (
          <>
            <ClientsStrip />
            <TestimonialsSection page={pageSlug} />
            <FaqSection slug={pageSlug} />
          </>
        ) : null}
      </main>

      <footer className="relative mt-auto text-cream-100">
        <FooterWaterfall />

        <div className="relative overflow-hidden bg-gradient-to-b from-brand-800 via-brand-900 to-brand-950">
          <FooterWaterfallBackdrop />

          <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8">
            <div
              className={cn(
                'grid gap-8 min-[375px]:grid-cols-2 min-[375px]:gap-x-6 sm:gap-10 lg:grid-cols-4',
                hasFooterContact
                  ? 'xl:grid-cols-[1.5fr_0.85fr_0.95fr_1.25fr_1fr]'
                  : 'xl:grid-cols-[1.6fr_0.95fr_1fr_1.1fr]',
              )}
            >
              <div className="min-[375px]:col-span-2 sm:col-span-2 lg:col-span-4 lg:flex lg:flex-wrap lg:items-center lg:gap-8 xl:col-span-1 xl:block">
                <Logo tone="light" to={ROUTES.home} />
                {resolvedCompany?.about ? (
                  <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-200/80 lg:mt-0 lg:max-w-md xl:mt-4 xl:max-w-xs">
                    {resolvedCompany.about}
                  </p>
                ) : null}
                {resolvedCompany?.website ? (
                  <a
                    href={resolvedCompany.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gold-300 transition hover:text-gold-200 lg:mt-0 lg:shrink-0 xl:mt-4"
                  >
                    <Globe className="size-4" />
                    {resolvedCompany.website.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}
                  </a>
                ) : null}
                <SocialLinks className="mt-4 lg:mt-0 xl:mt-4" />
                <div className="w-full xl:w-auto">
                  <NewsletterForm />
                </div>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-cream-50">Quick Links</h3>
                <ul className="mt-3 space-y-0.5 text-sm text-cream-200/80">
                  {FOOTER_QUICK_LINKS.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="inline-block py-1.5 transition hover:text-gold-300">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-cream-50">Services</h3>
                <ul className="mt-3 space-y-0.5 text-sm text-cream-200/80">
                  {FOOTER_SERVICE_LINKS.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="inline-block py-1.5 transition hover:text-gold-300">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {hasFooterContact && (
                <div className="min-[375px]:col-span-2 sm:col-span-1">
                  <h3 className="font-display text-base font-semibold text-cream-50">Contact Info</h3>
                  <ul className="mt-4 space-y-3 text-sm text-cream-200/80">
                    {resolvedCompany?.address && (
                      <li className="flex gap-2.5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" />
                        <span className="min-w-0 break-words">{resolvedCompany.address}</span>
                      </li>
                    )}
                    {(resolvedCompany?.mobile || resolvedCompany?.landline) && (
                      <li className="flex gap-2.5">
                        <Phone className="mt-0.5 size-4 shrink-0 text-gold-300" />
                        <span className="flex min-w-0 flex-col">
                          {resolvedCompany.mobile && (
                            <a
                              href={toTelHref(resolvedCompany.mobile)}
                              className="inline-block self-start py-1 transition hover:text-gold-300"
                            >
                              {resolvedCompany.mobile}
                            </a>
                          )}
                          {resolvedCompany.landline && (
                            <a
                              href={toTelHref(resolvedCompany.landline)}
                              className="inline-block self-start py-1 transition hover:text-gold-300"
                            >
                              {resolvedCompany.landline}
                            </a>
                          )}
                        </span>
                      </li>
                    )}
                    {resolvedCompany?.email && (
                      <li className="flex gap-2.5">
                        <Mail className="mt-0.5 size-4 shrink-0 text-gold-300" />
                        <a
                          href={`mailto:${resolvedCompany.email}`}
                          className="inline-block min-w-0 self-start break-words py-1 transition hover:text-gold-300"
                        >
                          {resolvedCompany.email}
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="font-display text-base font-semibold text-cream-50">Working Hours</h3>
                <ul className="mt-4 space-y-3 text-sm text-cream-200/80">
                  {ORGANIZATION.workingHours.map((item) => (
                    <li key={item.days}>
                      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-gold-300/90">
                        {item.days}
                      </span>
                      <span>{item.hours}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="relative border-t border-gold-400/20 bg-brand-950/75">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-cream-200/65 sm:flex-row sm:items-start sm:gap-4 sm:px-6 sm:text-left">
              <p className="min-w-0">
                {ORGANIZATION.copyright}
                {resolvedCompany?.name ? ` · ${resolvedCompany.name}` : ''}
              </p>
              <p className="min-w-0 sm:max-w-md sm:text-right">{ORGANIZATION.mottoHindi}</p>
            </div>
          </div>
        </div>
      </footer>

      {showScrollTop && !mobileOpen ? (
        <button
          type="button"
          aria-label="Scroll back to top"
          onClick={() => scrollToTop()}
          className="ask-fade fixed bottom-4 right-4 z-40 grid size-11 place-items-center rounded-full border border-gold-300/60 bg-gold-500 text-white shadow-card transition hover:bg-gold-400 sm:bottom-5 sm:right-5"
        >
          <ArrowUp className="size-5" />
        </button>
      ) : null}
    </div>
  )
}
