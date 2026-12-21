# Module: crm-assign-mid

Source: `src/modules/crm/portal/pages/AssignMidPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`fetchCrmMidData`, `assignCrmMid`).

Reference: `src/pages/commonPage/NewMidAssign.jsx`.

Conditions: 8:
1. Loads `fetch-web-member-data/{id}` with loading/error retry.
2. Suggested MID = `parseInt(new_mid.numid || 0) + 1`.
3. Summary shows Full Name, Mobile No, Paid Amount (`formatINR` when valid),
   Member Type.
4. New MID is required (message "New MID is required").
5. New MID input maxLength 4, no digits-only/exact-length restriction
   (aligned to reference).
6. Transaction Details required (trimmed non-empty).
7. Payload `{ user_mid, mtype: member_type, amount_num }` PUT to
   `update-web-mid/{id}`.
8. On success navigates back to origin (`state.from`) or
   `/crm/new-registrations`; errors shown inline.

All code-verified; `fetch-web-member-data` + suggested MID (2399 from
`new_mid.numid=2398`) verified live on 2026-12-21; MID assign/render
unverified. No functional deviations.
