# Module: crm-member-print

Source: `src/modules/crm/portal/pages/MemberPrintPage.tsx`.

Reference: `src/pages/commonPage/MemberPrint.jsx`.

Conditions: 9 (P1-P9, see `../06-member-print.md`). All code-verified;
member data shape verified live on 2026-12-21; print/PDF runtime unverified.

Rules:
- Super admin only.
- Header image `lheader.png` for `member_type === 'L'`, else `pheader.png`.
- Sections: Person Information, Residence Address, Office Address, Contact
  Information, Details of Mintro Members, footer (Application Received, MID,
  Ref.), Secretary signature.
- Missing/invalid/zero dates print `N/A`.
- PDF filename `${name || 'member'}.pdf` (sanitized), A4 portrait multipage
  via html2canvas-pro + jsPDF.

Unverified: actual print preview/PDF layout, pagination, CORS images.
