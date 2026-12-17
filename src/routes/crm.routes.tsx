import type { RouteObject } from 'react-router-dom'
import { ROUTES, toCrmChildPath } from '@/constants'
import {
  AssignMidPage,
  CrmShell,
  DashboardPage,
  EventsPage,
  FamilyMemberFormPage,
  FamilyMemberListPage,
  LoginPage,
  MemberEditPage,
  MemberListPage,
  MemberViewPage,
  ProfilePage,
  ReportsPage,
} from '@/modules/crm/portal'

/** Centralised CRM portal route configuration. */
export const crmRoutes: RouteObject[] = [
  { path: ROUTES.login, Component: LoginPage },
  {
    path: ROUTES.crm,
    Component: CrmShell,
    children: [
      { index: true, Component: DashboardPage },
      {
        path: toCrmChildPath(ROUTES.crmLifeTimeMembers),
        element: <MemberListPage kind="life" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmPatronMembers),
        element: <MemberListPage kind="patron" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmNewRegistrations),
        element: <MemberListPage kind="new" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmPendingMid),
        element: <MemberListPage kind="pending" />,
      },
      { path: toCrmChildPath(ROUTES.crmMemberView), Component: MemberViewPage },
      { path: toCrmChildPath(ROUTES.crmMemberEdit), Component: MemberEditPage },
      { path: toCrmChildPath(ROUTES.crmAssignMid), Component: AssignMidPage },
      { path: toCrmChildPath(ROUTES.crmFamilyMembers), Component: FamilyMemberListPage },
      {
        path: toCrmChildPath(ROUTES.crmFamilyMemberNew),
        element: <FamilyMemberFormPage mode="create" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmFamilyMemberEdit),
        element: <FamilyMemberFormPage mode="edit" />,
      },
      { path: toCrmChildPath(ROUTES.crmProfile), Component: ProfilePage },
      { path: toCrmChildPath(ROUTES.crmReports), Component: ReportsPage },
      {
        path: toCrmChildPath(ROUTES.crmMahilaEvents),
        element: <EventsPage category="mahila" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmSamajEvents),
        element: <EventsPage category="samaj" />,
      },
    ],
  },
]
