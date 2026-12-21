# 03 - Dashboard & Navigation

Reference: `src/pages/dashboard/Home.jsx`, `src/components/app-sidebar.jsx`,
`src/routes/app-routes.jsx`. Target: `DashboardPage.tsx`, `CrmShell.tsx`,
`src/constants/index.ts` (`CRM_NAV_GROUPS`, `getCrmNavGroupsForRole`),
`src/routes/crm.routes.tsx`.

## Navigation groups (single source: `CRM_NAV_GROUPS`)

| Group | Item | Route | Roles |
| --- | --- | --- | --- |
| Overview | Dashboard | `/crm` | all |
| Membership | Life Time Members | `/crm/life-time-members` | 2, 3 |
| Membership | Patron Members | `/crm/patron-members` | 2, 3 |
| Membership | New Registrations | `/crm/new-registrations` | 2, 3 |
| Membership | Pending MID | `/crm/pending-mid` | 2, 3 |
| Membership | Family Members | `/crm/family-members` | all |
| Account | My Profile | `/crm/profile` | all |
| Account | Reports & Downloads | `/crm/reports` | 2, 3 |
| Events | Mahila Events | `/crm/events/mahila` | 2, 3 |
| Events | Samaj Events | `/crm/events/samaj` | 2, 3 |
| Website | Blog, Client, Blog Gallery, Testimonial, FAQ, Category | `/crm/website/*` | 3 (target-only) |

Unknown/missing `user_type_id` normalizes to `"1"` (member); groups with no
visible items are hidden.

## Dashboard

- Greeting uses session name ("Welcome back, {name}") with role chip
  (Super Admin / Admin / Member).
- "Update My Profile" shown to all roles.
- "Reports & Downloads" button shown only to admin/super admin.
- Metric cards (Life Time, Patron, New Registrations) shown only when admin;
  no numeric counts (reference has none either; reference shows a static
  "Pending" label, target uses descriptions).
- Family Members card shown to all roles with view/add actions.
- Community Events card shown only to admin roles with Mahila/Samaj links.
- Quick Navigation lists the role-filtered non-Overview nav groups.

## Shell

- Desktop sidebar and mobile drawer share `NavGroups`.
- Sidebar shows organization short name + role, user avatar (image from
  `API_CONFIG.memberImagesUrl` or initials), logout, "Back to website".
- Mobile drawer locks body scroll, closes on Escape/backdrop/resize >= 1024.
- Hidden in print (`print:hidden`).

## Conditions catalogued (12)

| ID | Condition | Status |
| --- | --- | --- |
| N1 | Dashboard route index of `/crm` | Code-verified; render unverified |
| N2 | Membership lists hidden from member role (1) | Code-verified |
| N3 | Family Members visible to every role | Code-verified |
| N4 | Profile visible to every role | Code-verified |
| N5 | Reports + events nav hidden from member role | Code-verified |
| N6 | Website content nav visible only to super admin (3) | Code-verified |
| N7 | Unknown role falls back to member and hides admin-only groups | Code-verified |
| N8 | Empty nav groups removed | Code-verified |
| N9 | Dashboard reports button gated by admin role | Code-verified |
| N10 | Dashboard metric cards gated by admin role | Code-verified |
| N11 | Community Events card gated by admin role | Code-verified |
| N12 | Quick Navigation follows role-filtered nav groups | Code-verified |

## Deviations

- Pending MID kept in nav for roles 2/3 (reference sidebar omits it though the
  route exists) - deliberate usability decision.
- Website content nav group is target-only.
- Reference `/developer`, `/settings`, `/maintenance` static pages are omitted
  as out of scope.

## Render status

Not visually verified: no browser attached to session; no browser tooling
installed. Code/build/lint verified.
