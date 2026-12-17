import { Navigate, type RouteObject } from 'react-router-dom'
import { NotFoundPage } from '@/components/common'
import { WebLayout } from '@/components/layouts'
import { ROUTES, toChildPath } from '@/constants'
import { BlogDetailPage, BlogsPage } from '@/modules/web/blogs'
import { AboutPage } from '@/modules/web/company'
import { ContactPage } from '@/modules/web/contact'
import { EventsPage } from '@/modules/web/events'
import { GalleryPage } from '@/modules/web/gallery'
import { HomePage } from '@/modules/web/home'
import { CommitteeMembersPage } from '@/modules/web/members'
import { MembershipPage } from '@/modules/web/membership'
import { TradeFairPage } from '@/modules/web/trade-fair'

/** Centralised public website route configuration. */
export const webRoutes: RouteObject = {
  path: ROUTES.home,
  Component: WebLayout,
  children: [
    { index: true, Component: HomePage },
    { path: toChildPath(ROUTES.about), Component: AboutPage },
    {
      path: toChildPath(ROUTES.members),
      element: <Navigate to={ROUTES.membersCommittee} replace />,
    },
    { path: toChildPath(ROUTES.membersCommittee), element: <CommitteeMembersPage wingId="main" /> },
    { path: toChildPath(ROUTES.membersYuva), element: <CommitteeMembersPage wingId="yuva" /> },
    { path: toChildPath(ROUTES.membersMahila), element: <CommitteeMembersPage wingId="mahila" /> },
    { path: toChildPath(ROUTES.eventsSamaj), element: <EventsPage category="samaj" /> },
    { path: toChildPath(ROUTES.eventsMahila), element: <EventsPage category="mahila" /> },
    { path: toChildPath(ROUTES.gallery), Component: GalleryPage },
    { path: toChildPath(ROUTES.blogs), Component: BlogsPage },
    { path: toChildPath(ROUTES.blogDetail), Component: BlogDetailPage },
    { path: toChildPath(ROUTES.contact), Component: ContactPage },
    { path: toChildPath(ROUTES.membership), Component: MembershipPage },
    { path: '*', Component: NotFoundPage },
  ],
}

/**
 * Standalone public routes that ship their own navbar and footer instead of
 * the shared `WebLayout` chrome. `TradeFairPage` owns its full page frame.
 */
export const standaloneWebRoutes: RouteObject[] = [
  { path: ROUTES.tradeFair, Component: TradeFairPage },
  { path: ROUTES.tradeFairAlias, Component: TradeFairPage },
]
