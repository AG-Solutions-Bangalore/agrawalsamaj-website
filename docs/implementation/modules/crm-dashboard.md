# Module: crm-dashboard

Source: `src/modules/crm/portal/pages/DashboardPage.tsx`.

Reference: `src/pages/dashboard/Home.jsx`.

Conditions: 8:
1. Greeting + role chip from session role.
2. Update My Profile shown to all roles.
3. Reports & Downloads button gated by admin (2/3).
4. Metric cards (Life Time, Patron, New Registrations) gated by admin (2/3).
5. No numeric counts on cards (reference has none).
6. Family Members card visible to all roles with view/add links.
7. Community Events card gated by admin (2/3) with Mahila/Samaj links.
8. Quick Navigation lists role-filtered non-Overview groups.

All code-verified; render unverified. No deviations beyond card styling and
descriptions.
