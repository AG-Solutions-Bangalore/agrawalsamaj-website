# Module: crm-member-view

Source: `src/modules/crm/portal/pages/MemberViewPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`fetchCrmMemberView`).

Reference: `src/pages/commonPage/MemberView.jsx`.

Conditions: 12 (V1-V12, see `../05-member-view.md`). All code-verified;
date helpers smoke-tested; live view shape (`data` object + root `familydata`
+ `image_url`) verified on 2026-12-21; render unverified.

Conditional rendering:
- Spouse grid only when `married === 'Yes'`; anniversary from
  `anniversary_date` fallback `f_mannidate`.
- Organisation grid only when `f_motherorga === 'Yes'`.
- Family table only when family array non-empty; 4 fixed columns; DOB
  `DD MMM YYYY` or `-`.
- Missing/zero values show `Not provided`; MID badge shows `Pending`.

Deviations: removed target-only extra document card, generic "Other Details"
dump and extra header actions; only Back remains.
