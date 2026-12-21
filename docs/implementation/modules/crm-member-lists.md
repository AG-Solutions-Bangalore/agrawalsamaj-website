# Module: crm-member-lists

Source: `src/modules/crm/portal/pages/MemberListPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`fetchCrmMemberList`),
`src/routes/crm.routes.tsx`.

Reference: Life/Patron/New Register/Pending MID list pages.

Conditions: 14 (L1-L14, see `../04-members-lists-edit.md`). All
code-verified; all four list endpoints verified live on 2026-12-21
(life 87, patron 2, new 2, pending 0 rows); render unverified.

Gating:
- Assign MID (New list): super admin only.
- Print: super admin on life/patron/new; hidden on pending.
- Edit: hidden on pending.
- Pending actions: View + Assign MID (pencil) for all roles.
- Columns match reference per kind.

Deviations: added mobile filter, refresh, record count, responsive mobile
cards, tolerant response unwrapping.
