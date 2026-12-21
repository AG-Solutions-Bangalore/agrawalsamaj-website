# Module: crm-reports

Source: `src/modules/crm/portal/pages/ReportsPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`downloadCrmReport`).

Reference: `src/pages/download/Download.jsx`.

Conditions: 5:
1. Summary report: authenticated POST `download-summary-report` -> blob
   download as `summary.csv`.
2. Full report: authenticated POST `download-full-report` -> blob download
   as `full_report.csv`.
3. 401 clears session and redirects to `/login`.
4. Loading disables both buttons; inline error/success feedback.
5. Temporary object URL revoked after download.

All code-verified; both report endpoints verified live on 2026-12-21
(200 `text/csv`, 21909 and 38287 bytes); browser download unverified.
