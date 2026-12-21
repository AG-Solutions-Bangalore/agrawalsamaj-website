# 05 - Member View

Reference: `src/pages/commonPage/MemberView.jsx`. Target:
`src/modules/crm/portal/pages/MemberViewPage.tsx`.

Data: `fetch-web-family-member-view/{id}` with tolerant unwrapping (`data`
array/object/`userdata`/`member_data`, root-level `familydata` /
`image_url`, `imageUrls` entries by `image_for`).

## Layout and conditions

- Header card: profile photo (resolved via `imageUrls` or
  `API_CONFIG.memberImagesUrl`; falls back to `no image` URL then "No photo"),
  name, `MID: {user_mid || "Pending"}` badge. Page header has title + Back
  button only.
- **Personal Information** (12 items): Full Name, Gender, Gotra, State,
  Mobile, Email, Date Of Birth (`DD-MM-YYYY`), Blood Group, Qualification,
  Native Place, Document Type, PAN Card.
- **Family Information**:
  - Father's Details: Father Name, Father DOB, Father Mobile.
  - Marital Info sub-card titled `Marital Info - Status : {married || 'Not provided'}`.
    Spouse grid (Anniversary Date, Spouse Name, Spouse Mobile, Spouse
    Qualification, Spouse DOB, Spouse Blood Group) rendered **only when
    `married === "Yes"`**. Anniversary uses `anniversary_date ?? f_mannidate`.
- **Contact Information**:
  - Residential Address: Address, City, Landmark, Pincode.
  - Office Address: Office Address, Office City, Office Landmark, Office
    Phone, Office Pin.
- **Introduction Information**: Introduced By, Membership no, Mobile No,
  Address, Member of Other Organizations. Org grid (Org Name, Org Type, Org
  Products) rendered **only when `f_motherorga === "Yes"`**.
- **Family Members table** rendered **only when family array is non-empty**;
  fixed columns Name, Relation, Gender, DOB (`DD MMM YYYY`, fallback `-`).
- Empty/missing/zero-date values render `Not provided` (info items) or `-`
  (family DOB). MySQL zero date `0000-00-00...` is treated as missing.

## Conditions catalogued (12)

| ID | Condition | Status |
| --- | --- | --- |
| V1 | Header shows photo/fallback, name, MID badge with Pending fallback | Code-verified; render unverified |
| V2 | Page header only Back action | Code-verified |
| V3 | Personal Information 12 fields | Code-verified |
| V4 | Family Information father's 3 fields | Code-verified |
| V5 | Marital status label fallback "Not provided" | Code-verified |
| V6 | Spouse grid only when `married === 'Yes'` | Code-verified |
| V7 | Anniversary uses `anniversary_date` fallback `f_mannidate` | Code-verified |
| V8 | Contact residential 4 + office 5 fields | Code-verified |
| V9 | Intro 5 fields | Code-verified |
| V10 | Org grid only when `f_motherorga === 'Yes'` | Code-verified |
| V11 | Family table only when family non-empty, fixed 4 columns | Code-verified |
| V12 | Empty values `Not provided`; family DOB `DD MMM YYYY` or `-`; zero date null | Code-verified; smoke: `formatDate` / `parseDate('0000-00-00 00:00:00')` |

## Deviations

- Removed target-only generic "Other Details" dump, document card, and extra
  header actions to match reference.
- `hasValue` also hides zero dates (reference renders raw values but zero
  dates are invalid MySQL artefacts).

## Unverified

Browser render/print layout not observed (no browser attached). Live API
shape was validated on 2026-12-21 (`data` object + root `familydata` +
`image_url`).
