# Module: crm-member-edit

Source: `src/modules/crm/portal/pages/MemberEditPage.tsx`,
`src/modules/crm/portal/components/MemberForm.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`validateMemberEditDraft`,
`updateCrmMember`), `src/constants/index.ts` (`EDIT_DONATE_BLOOD_OPTIONS`).

Reference: `src/pages/profile/MemberEdit.jsx`.

Conditions: 6 (E1-E6, see `../04-members-lists-edit.md`). Validators
smoke-tested; member fetch shape verified live on 2026-12-21; update flow
unverified live (not run against production).

Rules:
- Mobile `/^[0-9]{10}$/` required -> "Invalid mobile number".
- PAN optional; if present `/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/` -> "Invalid PAN
  number".
- `user_mid` read-only.
- `donate_blood` options Yes / No / In Emergency.
- FormData of non-empty scalar fields + `agrawal_image` / `user_proof_doc`
  POSTed to `update-web-register-admin/{id}?_method=PUT`.

Deviations: none functional; MID read-only styling added.
