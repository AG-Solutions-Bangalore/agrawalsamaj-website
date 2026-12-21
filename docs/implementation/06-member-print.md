# 06 - Member Print

Reference: `src/pages/commonPage/MemberPrint.jsx`. Target:
`src/modules/crm/portal/pages/MemberPrintPage.tsx`.

## Access and layout

- Super admin only (`isCrmSuperAdmin`); otherwise shows "Only a super admin
  can print member profiles." (matches reference role gate).
- Print/Download PDF actions and Back are hidden in print output
  (`print:hidden`); the printable card follows reference sections:
  - Header image: `/img/lheader.png` when `member_type === 'L'`, else
    `/img/pheader.png`; horizontal rule.
  - Person Information: profile photo (fallback no-image URL then "No Photo"),
    Name (Gotra) (Gender), DOB, Blood Group, Father Name, Qualification, Native
    Place, Wedd. Date (`f_mannidate`), Spouse Name, Spouse DOB, Spouse
    Qualification, Spouse Blood Group.
  - Residence Address (address + landmark, city - pin; `N/A` when all empty).
  - Office Address (address/landmark/city/pin + Contact No + Mailing Add.;
    `N/A` when all empty).
  - Contact Information: Mobile No, Email Id, Mobile No.2 (`whats_app`),
    Mobile No.3 (`f_mintrophone`).
  - Details of Mintro Members: No., Name, Mobile, Address.
  - Footer: Application Received (`priceaga`), MID (`user_mid`, blank when
    missing), Ref. (`amount_num`), each `N/A` where applicable.
  - Secretary signature block using `ORGANIZATION.name` and
    `ORGANIZATION.addressLocality`.
- Print output hides controls via `print:hidden`; `CrmShell` removes its
  outer max-width/padding in print (`print:max-w-none print:p-0`).
- Reference `src/pages/commonPage/style.css` A4 print rules are restored in
  `src/index.css` scoped to `.print-container`: `@page { size: A4; margin: 5mm; }`,
  `10.7px` font size, `120px` max header height, `96x112px` profile photo,
  `personal-info-box` min-height `148px`, compact paddings, `break-inside: avoid`,
  and dashed borders preserved. `MemberPrintPage.tsx` applies the matching
  `print-container`, `header-image`, `personal-info-box`, and `profile-image` classes.
- Invalid/empty/zero dates print `N/A` (`printDate`).
- PDF generation loads `html2canvas-pro` and `jspdf` dynamically, renders
  at scale 2.5 with white background, A4 portrait margins 5 mm, slices across
  pages, and saves `${safeName || 'member'}.pdf` (reference
  `${profile.name || "member"}.pdf`, no MID/id suffix). Filename sanitizes
  Windows-illegal characters.
- PDF errors display an inline alert; generation state disables the button.

## Conditions catalogued (9)

| ID | Condition | Status |
| --- | --- | --- |
| P1 | Only super admin can view print page | Code-verified; render unverified |
| P2 | Header image switches on `member_type === 'L'` | Code-verified |
| P3 | All reference sections/fields present | Code-verified |
| P4 | Empty/invalid/zero date prints `N/A` | Code-verified (smoke: `parseDate`/`formatDate`) |
| P5 | Residence/Office address `N/A` when all parts empty | Code-verified |
| P6 | Footer values `N/A` fallback, MID blank when missing | Code-verified |
| P7 | Print output hides controls via `print:hidden` | Code-verified CSS; print render unverified |
| P8 | PDF filename `${name || 'member'}.pdf` | Code-verified; PDF generation unverified |
| P9 | PDF multi-page A4 sizing | Code-verified; PDF generation unverified |

## Unverified

- No browser print preview or PDF download was performed (no browser
  attached). Visual layout, pagination, header images and CORS behaviour of
  remote photos remain unverified.
