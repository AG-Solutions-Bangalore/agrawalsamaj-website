# Module: crm-shell-navigation

Source: `src/modules/crm/portal/components/CrmShell.tsx`,
`src/constants/index.ts` (`CRM_NAV_GROUPS`, `getCrmNavGroupsForRole`),
`src/routes/crm.routes.tsx`.

Reference: `src/components/app-sidebar.jsx`, `src/routes/app-routes.jsx`.

Conditions: 12 (N1-N12, see `../03-dashboard-navigation.md`). All
code-verified; render unverified.

Key rules:
- Nav groups and role filters live only in `CRM_NAV_GROUPS`.
- Member role (1) sees Dashboard, Family Members, My Profile.
- Admin roles (2, 3) additionally see membership lists (incl. Pending MID),
  Reports & Downloads, Mahila/Samaj Events.
- Website group visible only to role 3 (target-only content module).
- Mobile drawer locks scroll, closes on Escape/backdrop/resize; print-hidden.

Deviations: Pending MID kept in nav (reference omits it); website nav
target-only; reference `/developer`, `/settings`, `/maintenance` omitted.
