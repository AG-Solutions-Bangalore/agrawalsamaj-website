import type { RouteObject } from 'react-router-dom'
import { ROUTES, toCrmChildPath } from '@/constants'
import {
  AssignMidPage,
  BlogFormPage,
  BookingsPage,
  CrmShell,
  DashboardPage,
  EventsPage,
  FamilyMemberFormPage,
  FamilyMemberListPage,
  FaqFormPage,
  LoginPage,
  MemberEditPage,
  MemberListPage,
  MemberPrintPage,
  MemberViewPage,
  ProfilePage,
  ReportsPage,
  WebsiteContentPage,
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
      { path: toCrmChildPath(ROUTES.crmMemberPrint), Component: MemberPrintPage },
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
      { path: toCrmChildPath(ROUTES.crmBookings), Component: BookingsPage },
      {
        path: toCrmChildPath(ROUTES.crmWebsiteBlog),
        element: <WebsiteContentPage kind="blog" />,
      },
      { path: toCrmChildPath(ROUTES.crmWebsiteBlogNew), Component: BlogFormPage },
      { path: toCrmChildPath(ROUTES.crmWebsiteBlogEdit), Component: BlogFormPage },
      {
        path: toCrmChildPath(ROUTES.crmWebsiteClients),
        element: <WebsiteContentPage kind="client" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmWebsiteGallery),
        element: <WebsiteContentPage kind="gallery" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmWebsiteTestimonials),
        element: <WebsiteContentPage kind="testimonial" />,
      },
      {
        path: toCrmChildPath(ROUTES.crmWebsiteFaq),
        element: <WebsiteContentPage kind="faq" />,
      },
      { path: toCrmChildPath(ROUTES.crmWebsiteFaqNew), Component: FaqFormPage },
      { path: toCrmChildPath(ROUTES.crmWebsiteFaqEdit), Component: FaqFormPage },
      {
        path: toCrmChildPath(ROUTES.crmWebsiteCategories),
        element: <WebsiteContentPage kind="category" />,
      },
    ],
  },
]
