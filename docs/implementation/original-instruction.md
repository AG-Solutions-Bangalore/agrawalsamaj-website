# TASK: Complete CRM Reverse Engineering, Functional Restoration & Feature Parity Implementation

## 1. Reference Repository

Reference CRM:
https://github.com/AG-Solutions-Bangalore/ask-new-crm.git

Target: The currently opened / newly generated CRM project in the workspace.

Your responsibility is to thoroughly inspect the reference CRM and implement its existing functionality, business rules, conditions, field mappings, form behaviours, page functionality, and print layouts into the newly generated CRM.

**IMPORTANT: The reference repository is the source of truth for existing business logic and functionality.**

Do not invent new business rules or change existing conditions based on assumptions.

---

## 2. PRIMARY OBJECTIVES (PRIORITY ORDER)

### P0 — Conditions and Business Logic (MOST IMPORTANT)

The current CRM is displaying incorrect data across multiple pages, and several conditions are not working.

This is the highest-priority issue.

You must:

- Identify every existing condition in the reference CRM.
- Inspect all conditional rendering logic.
- Inspect dependent dropdown conditions.
- Inspect field visibility and field enable/disable conditions.
- Inspect required and optional field conditions.
- Inspect status-based conditions.
- Inspect role-based conditions wherever present.
- Inspect calculations and derived values.
- Inspect conditional form sections.
- Inspect data filtering and mapping conditions.
- Inspect edit/update conditions.
- Inspect create and view conditions.
- Inspect all special cases and fallback conditions.

For every condition, understand:
1. What triggers the condition?
2. Which fields are involved?
3. What is the expected output?
4. What happens when the condition is true?
5. What happens when the condition is false?
6. What happens when the source field is empty or null?

Implement the exact existing behaviour in the target CRM.

Do not skip conditions simply because they appear complicated.

### P1 — Samaj Form Restoration

The Samaj form is currently not working correctly.

Completely inspect and restore the Samaj form.

Check:

- Form initialization.
- All input fields.
- Correct field names.
- Field labels.
- Default values.
- Dropdown options.
- Dependent dropdowns.
- Conditional fields.
- Validation rules.
- Required fields.
- Field visibility.
- Add/Create functionality.
- Edit functionality.
- Update functionality.
- Data submission.
- API request payload.
- API response handling.
- Existing record data loading.
- Form reset.
- Error and success messages.

Verify that every field displays the correct data and that submitted values are saved using the correct backend field names.

Do not create dummy fields or mock API responses.

### P2 — Correct Data Display Across Every Page

Inspect every page and module in both projects.

For every page, compare:

- API endpoint.
- Request parameters.
- Response structure.
- Backend field names.
- Frontend field mappings.
- Nested object mappings.
- Array mappings.
- Null and undefined handling.
- Date formatting.
- Number formatting.
- Status labels.
- Conditional data rendering.
- Search and filters.
- Pagination.
- Sorting.
- Detail views.
- Edit views.

Make sure the same record displays consistent and correct information across all relevant pages.

Do not use incorrect fallback values to hide missing or mismatched data.

### P3 — Print and Document Design

Inspect every print-related component and functionality in the reference CRM.

Implement the corresponding print functionality in the target CRM.

Verify:

- Correct data in print.
- Correct field mapping.
- Conditional sections.
- Headers and footers.
- Logos and images.
- Tables and alignment.
- Page margins.
- Page breaks.
- Font sizes.
- Print-only styling.
- A4 layout wherever applicable.
- Multi-page documents.
- Empty field handling.

The printed output should preserve the reference CRM's actual information structure and business rules.

Do not simply make the browser page printable. Reproduce the intended document layout.

### P4 — Every Page and Module Must Work

Inspect every route and page in the reference CRM.

Check all available functionality:

- Create.
- Read.
- Update.
- Delete, wherever supported.
- Search.
- Filtering.
- Sorting.
- Pagination.
- Dropdowns.
- Form validation.
- Modals.
- Tabs.
- Navigation.
- Detail pages.
- Print.
- Export, wherever supported.
- API integration.
- Loading states.
- Error states.
- Empty states.

Every visible action must work as intended.

---

## 3. REVERSE ENGINEERING WORKFLOW

Before modifying the target project, perform a complete reference analysis.

### Step 1: Repository Inspection

Inspect:

- Project structure.
- Routes.
- Pages.
- Components.
- Hooks.
- API services.
- Utilities.
- Forms.
- Validation schemas.
- Conditional logic.
- Print components.
- Shared components.
- Configuration.
- Existing documentation.

Create a complete module inventory.

### Step 2: Build a Feature and Condition Mapping

Create a mapping between the reference CRM and target CRM.

For each module document:

| Item | Reference CRM | Target CRM |
|---|---|---|
| Page/Route | Actual path | Actual path |
| Components | Actual files | Actual files |
| API | Actual endpoint | Actual endpoint |
| Fields | Actual names | Actual names |
| Conditions | Existing logic | Implementation status |
| Print | Existing layout | Implementation status |
| Testing | Expected behaviour | Test result |

Identify missing functionality, mismatched field names, incorrect conditions and incomplete implementations.

### Step 3: Establish the Source of Truth

The reference CRM must be used to understand existing functionality.

The target CRM must retain its own architecture and backend integration.

Do not blindly copy the reference project.

Instead:

- Reuse the existing business logic.
- Adapt it to the target project's architecture.
- Maintain correct API integration.
- Preserve existing target functionality.
- Avoid duplicate components and business logic.
- Keep field mappings consistent.

If the reference and target use different field names, create an explicit mapping instead of silently changing backend contracts.

---

## 4. MODULE-WISE IMPLEMENTATION

Implement one module at a time.

For EACH module, follow this exact sequence:

1. Inspect the complete reference module.
2. Identify every page and component.
3. Extract all fields and field names.
4. Identify every condition and dependency.
5. Inspect API requests and responses.
6. Inspect create, edit, view and update flows.
7. Inspect print functionality.
8. Compare with the target module.
9. Prepare an implementation checklist.
10. Implement missing functionality.
11. Fix existing incorrect functionality.
12. Test every condition.
13. Test all relevant user interactions.
14. Verify data consistency.
15. Update documentation.
16. Mark the module's implementation status.

Do not mark a module complete just because its UI looks correct.

It must be functionally verified.

After completing one module, continue to the next module automatically.

Do not stop after producing an audit report.

---

## 5. DOCUMENTATION — MANDATORY

Maintain all implementation documentation inside:

`/docs/implementation/`

Create the following documentation structure, adapting it to the actual modules discovered:

docs/
└── implementation/
    ├── README.md
    ├── 00-reference-analysis.md
    ├── 01-module-inventory.md
    ├── 02-field-mapping.md
    ├── 03-business-conditions.md
    ├── 04-api-integration.md
    ├── 05-samaj-form.md
    ├── 06-print-system.md
    ├── 07-testing-strategy.md
    ├── 08-known-issues.md
    ├── 09-implementation-progress.md
    └── modules/
        ├── module-name-1.md
        ├── module-name-2.md
        └── ...

### Documentation Requirements

For every implemented condition, document:

- Condition ID.
- Module name.
- Reference file and location.
- Original condition.
- Trigger fields.
- Expected behaviour.
- Target implementation file.
- Implementation details.
- Test cases.
- Verification status.

For every field, document:

- Reference field name.
- Target field name.
- Data type.
- Source API.
- Display location.
- Required/optional status.
- Conditional visibility.
- Mapping or transformation.

For every module, maintain:

- What was already working.
- What was broken.
- What was missing.
- What was implemented.
- Files modified.
- Conditions restored.
- Tests performed.
- Remaining issues.

Update documentation immediately after completing each module. Do not postpone all documentation until the end.

Never document an unverified implementation as completed.

---

## 6. TESTING REQUIREMENTS

Perform comprehensive functional testing.

### Condition Testing

For each condition, test:

- True case.
- False case.
- Empty value.
- Null value.
- Undefined value.
- Valid input.
- Invalid input.
- Dependent field changes.
- Edit existing record.
- Reload existing record.

### Form Testing

Verify:

- All fields render.
- All dropdowns work.
- Dependent fields update correctly.
- Validation works.
- Submission succeeds.
- Correct payload is sent.
- Correct response is displayed.
- Saved data loads correctly in edit mode.
- Existing values are preserved.

### Page Testing

Visit every route and verify that:

- The page loads.
- API calls succeed.
- Data is correct.
- Actions work.
- Conditions work.
- Navigation works.
- No unexpected console errors exist.

### Print Testing

Verify actual print output and compare it with the reference.

### Build and Code Quality

Run the existing project's relevant:

- Lint checks.
- Type checks, if configured.
- Unit tests.
- Integration tests.
- Production build.

Fix errors introduced by your changes.

Do not ignore failed builds or tests.

---

## 7. STRICT DEVELOPMENT RULES

1. Never assume a condition without inspecting the reference code.
2. Never remove an existing business condition.
3. Never change business logic just to make the UI look correct.
4. Never replace real API data with mock data.
5. Never hardcode dynamic field values.
6. Never rename backend fields without verifying the API contract.
7. Never duplicate existing components unnecessarily.
8. Never break unrelated working modules.
9. Never modify authentication or permissions without understanding their dependencies.
10. Never leave buttons or forms partially functional.
11. Never mark untested functionality as completed.
12. Preserve the target CRM's existing architecture wherever practical.
13. Maintain clear, reusable and modular code.
14. If a reference feature cannot be implemented because of missing backend support, document the exact blocker instead of faking functionality.

---

## 8. FINAL ACCEPTANCE CRITERIA

The task is complete only when:

- [ ] Every reference module has been inspected.
- [ ] Every relevant condition has been identified.
- [ ] All applicable conditions have been implemented.
- [ ] Samaj form works correctly.
- [ ] Field names and mappings are verified.
- [ ] Data displays correctly across all pages.
- [ ] Create, edit and update flows work.
- [ ] Print layouts work correctly.
- [ ] Every route has been tested.
- [ ] All important user interactions have been tested.
- [ ] Documentation is updated module by module.
- [ ] Production build succeeds.
- [ ] Remaining blockers are documented.

## 9. FINAL REPORT

At completion, provide a detailed report containing:

1. Total reference modules discovered.
2. Total modules implemented.
3. Total conditions identified.
4. Total conditions implemented.
5. Total conditions verified.
6. Samaj form status.
7. Field mapping issues fixed.
8. Print functionality status.
9. Pages tested.
10. Files created and modified.
11. Documentation paths.
12. Test results.
13. Build results.
14. Remaining issues and blockers.

**FINAL INSTRUCTION:**

Your goal is to make the newly generated CRM functionally consistent with the reference CRM, especially its business conditions, Samaj form, field mappings, data display and print functionality.

Work systematically, module by module, condition by condition, field by field and page by page.

Do not stop at analysis. Actually implement, test, verify and document the work.

Maintain `/docs/implementation/` as the permanent implementation record throughout the entire task.
