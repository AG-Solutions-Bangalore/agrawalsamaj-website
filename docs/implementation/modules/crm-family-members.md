# Module: crm-family-members

Source: `src/modules/crm/portal/pages/FamilyMemberListPage.tsx`,
`src/modules/crm/portal/pages/FamilyMemberFormPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (family endpoints).

Reference: `FamilyMemberList.jsx`, `AddFamilyMember.jsx`,
`EditFamilyMember.jsx`.

Conditions: 12 (F1-F12, see `../07-family-members.md`). All code-verified;
family list and single fetch verified live on 2026-12-21; create/edit/render
unverified.

Rules:
- List columns: SL No, Full Name, Gender, Dob (`DD-MM-YYYY`), Relation,
  Qualification, Occupation, Action (edit only).
- Create: multiple rows; required name/relation/gender/DOB; future DOB
  allowed; payload `{ no_of_family, userfamily_sub_data }`.
- Edit: PUT full fetched record merged with edited row to
  `update-web-family-member/{id}`.
- At least one row required; remove disabled for single row.

Deviations: responsive mobile cards; tolerant response unwrapping.
