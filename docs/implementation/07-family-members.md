# 07 - Family Members

Reference: `FamilyMemberList.jsx`, `AddFamilyMember.jsx`,
`EditFamilyMember.jsx`. Target: `FamilyMemberListPage.tsx`,
`FamilyMemberFormPage.tsx`, `crm.api.ts`.

## List

- Columns: SL No, Full Name, Gender, Dob (`DD-MM-YYYY`), Relation,
  Qualification, Occupation, Action (edit icon only).
- "Add Member" button in header and empty state.
- Search across name, gender, DOB, relation, qualification, occupation.
- Loading skeleton, error retry, empty/no-match states, mobile cards.
- Row edit passes `state.from` for back navigation.

## Create

- Multi-row form ("Member #n") for `{ no_of_family, userfamily_sub_data }`
  payload via `create-web-family-member` (matches reference lines 79-80).
- Fields per row: Member Name (required), Relation (required), Gender
  (required), DOB (required, type=date, future allowed), Qualification,
  Occupation.
- "Add Another Member"; Remove hidden when only one row and blocked with
  "At least one member is required".
- Validation: required-only for name/relation/gender/DOB, matching reference
  HTML validation (no min-length/future-date rules).

## Edit

- Loads `fetch-web-family-member-data/{id}`; single row prefilled.
- Save PUTs `{ ...original, ...row }` to `update-web-family-member/{id}` -
  whole fetched record preserved (reference PUTs the entire fetched
  `familydata` object).
- Requires same 4 fields; no add/remove row.

## Conditions catalogued (12)

| ID | Condition | Status |
| --- | --- | --- |
| F1 | List endpoint + tolerant response unwrapping | Code-verified; live API verified (`data` array, 1 row) |
| F2 | List columns exact and in order | Code-verified; render unverified |
| F3 | Action column has edit icon only | Code-verified |
| F4 | Add Member actions present (header + empty) | Code-verified |
| F5 | Search fields | Code-verified |
| F6 | Create rows add/remove behaviour (min 1) | Code-verified |
| F7 | Required-only validation for name/relation/gender/DOB | Code-verified |
| F8 | Future DOB allowed | Code-verified |
| F9 | Create payload `no_of_family` + `userfamily_sub_data` | Code-verified |
| F10 | Edit loads record + preserves extra fields on PUT | Code-verified; live fetch shape verified; PUT not run |
| F11 | Loading/error states + retry | Code-verified |
| F12 | Mobile card rendering | Code-verified; render unverified |

## Deviations

- Mobile card layout is target-responsive addition.
- Target's required-only validation replaces any stricter earlier rules to
  match reference.

## Unverified

List/single fetch shapes verified live on 2026-12-21; create/edit mutations
and browser rendering not observed.
