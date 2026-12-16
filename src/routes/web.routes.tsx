import type { RouteObject } from 'react-router-dom'
import { NotFoundPage } from '@/components/common'
import { WebLayout } from '@/components/layouts'
import { ROUTES, toChildPath } from '@/constants'
import { HomePage } from '@/modules/web/home'
import { CommitteeMembersPage } from '@/modules/web/members'

/** Centralised public website route configuration. */
export const webRoutes: RouteObject = {
  path: ROUTES.home,
  Component: WebLayout,
  children: [
    { index: true, Component: HomePage },
    { path: toChildPath(ROUTES.members), element: <CommitteeMembersPage /> },
    { path: toChildPath(ROUTES.membersCommittee), element: <CommitteeMembersPage wingId="main" /> },
    { path: toChildPath(ROUTES.membersYuva), element: <CommitteeMembersPage wingId="yuva" /> },
    { path: toChildPath(ROUTES.membersMahila), element: <CommitteeMembersPage wingId="mahila" /> },
    { path: '*', Component: NotFoundPage },
  ],
}
