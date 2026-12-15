import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUp, ChevronDown, Clock, Globe, Heart, Mail, MapPin, Menu, Phone, Users, X } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { Logo } from '@/components/common/logo'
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

export function WebLayout() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    function handleScroll() {
      setShowScrollTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const desktopQuery = window.matchMedia('(min-width: 1280px)')
    function handleBreakpointChange(event: MediaQueryListEvent) {
      if (event.matches) setMobileOpen(false)
    }
    desktopQuery.addEventListener('change', handleBreakpointChange)
    return () => desktopQuery.removeEventListener('change', handleBreakpointChange)
  }, [mobileOpen])

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative rounded-full px-3 py-2 text-[13px] font-semibold transition-colors',
      isActive ? 'bg-brand-50 text-brand-800' : 'text-ink-soft hover:bg-cream-100 hover:text-brand-800',
    )

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <div className="bg-brand-950 text-cream-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 text-[11px] sm:px-6 sm:text-xs">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5">
            <a href={ORGANIZATION.mobileHref} className="inline-flex shrink-0 items-center gap-1.5 transition hover:text-gold-300">
              <Phone className="size-3.5 text-gold-300" /> {ORGANIZATION.mobile}
            </a>
            <a href={ORGANIZATION.emailHref} className="inline-flex min-w-0 items-center gap-1.5 transition hover:text-gold-300">
              <Mail className="size-3.5 shrink-0 text-gold-300" /> <span className="truncate">{ORGANIZATION.email}</span>
            </a>
            <span className="hidden items-center gap-1.5 text-cream-100/80 xl:inline-flex">
              <MapPin className="size-3.5 shrink-0 text-gold-300" /> {ORGANIZATION.address}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-gold-200">
            <Clock className="size-3.5 shrink-0" /> {ORGANIZATION.workingHoursShort}
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-gold-500/20 bg-cream-50/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary navigation">
            {WEB_NAV.map((item) => {
              if (item.children) {
                const groupActive = item.children.some((child) => pathname === child.to)
                return (
                  <div key={item.label} className="group relative">
                    <button
                      type="button"
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-semibold transition-colors',
                        groupActive ? 'bg-brand-50 text-brand-800' : 'text-ink-soft hover:bg-cream-100 hover:text-brand-800',
                      )}
                    >
                      {item.label}
                      <ChevronDown className="size-3.5 transition-transform duration-200 group-hover:rotate-180" />
                    </button>
                    <div className="invisible absolute left-0 top-full z-50 w-72 translate-y-1 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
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
            <ButtonLink to={WEB_PRIMARY_CTA.to} size="sm">
              <Heart className="size-3.5" /> {WEB_PRIMARY_CTA.label}
            </ButtonLink>
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-brand-900/10 bg-white text-brand-900 transition hover:bg-cream-100 xl:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {mobileOpen ? (
          <div
            id="mobile-navigation"
            className="ask-fade max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain border-t border-gold-500/20 bg-cream-50 shadow-card xl:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile navigation">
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
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-brand-900/10 pt-3">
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
                  className="px-3"
                >
                  {WEB_PRIMARY_CTA.label}
                </ButtonLink>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="relative mt-auto overflow-hidden bg-brand-950 text-cream-100">
        <div className="h-1 w-full bg-gradient-to-r from-gold-600 via-gold-300 to-gold-600" />
        <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-brand-700/30 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 xl:grid-cols-[1.5fr_0.85fr_0.95fr_1.25fr_1fr]">
            <div className="sm:col-span-2 lg:col-span-4 lg:flex lg:items-center lg:gap-8 xl:col-span-1 xl:block">
              <Logo tone="light" to={ROUTES.home} />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-200/75 lg:mt-0 lg:max-w-md xl:mt-4 xl:max-w-xs">
                {ORGANIZATION.mottoEnglish}
              </p>
              <a
                href={ORGANIZATION.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gold-300 transition hover:text-gold-200 lg:mt-0 lg:shrink-0 xl:mt-4"
              >
                <Globe className="size-4" /> {ORGANIZATION.websiteLabel}
              </a>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-cream-50">Quick Links</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-200/75">
                {FOOTER_QUICK_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition hover:text-gold-300">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-cream-50">Services</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-200/75">
                {FOOTER_SERVICE_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition hover:text-gold-300">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-cream-50">Contact Info</h3>
              <ul className="mt-4 space-y-3 text-sm text-cream-200/75">
                <li className="flex gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" />
                  <span className="min-w-0 break-words">{ORGANIZATION.address}</span>
                </li>
                <li className="flex gap-2.5">
                  <Phone className="mt-0.5 size-4 shrink-0 text-gold-300" />
                  <span className="flex min-w-0 flex-col">
                    <a href={ORGANIZATION.mobileHref} className="transition hover:text-gold-300">
                      {ORGANIZATION.mobile}
                    </a>
                    <a href={ORGANIZATION.landlineHref} className="transition hover:text-gold-300">
                      {ORGANIZATION.landline}
                    </a>
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Mail className="mt-0.5 size-4 shrink-0 text-gold-300" />
                  <a href={ORGANIZATION.emailHref} className="min-w-0 break-all transition hover:text-gold-300">
                    {ORGANIZATION.email}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-cream-50">Working Hours</h3>
              <ul className="mt-4 space-y-3 text-sm text-cream-200/75">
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

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-center text-xs text-cream-200/60 sm:flex-row sm:items-start sm:gap-4 sm:text-left">
            <p className="min-w-0">
              {ORGANIZATION.copyright} · {ORGANIZATION.name}
            </p>
            <p className="min-w-0 sm:max-w-md sm:text-right">{ORGANIZATION.mottoHindi}</p>
          </div>
        </div>
      </footer>

      {showScrollTop ? (
        <button
          type="button"
          aria-label="Scroll back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="ask-fade fixed bottom-4 right-4 z-40 grid size-11 place-items-center rounded-full border border-gold-300/60 bg-gold-500 text-brand-950 shadow-card transition hover:bg-gold-400 sm:bottom-5 sm:right-5"
        >
          <ArrowUp className="size-5" />
        </button>
      ) : null}
    </div>
  )
}
