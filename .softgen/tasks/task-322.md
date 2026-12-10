---
title: Super Admin invoice management page
status: todo
priority: high
type: feature
tags: [invoices, super-admin, ui]
created_by: agent
created_at: 2026-12-10T17:28:58Z
position: 322
---
## Notes
Create a standalone Super Admin invoice management page. The approved navigation exception is to place the Invoices entry in the Super Admin top navigation bar because the current Super Admin surface has no existing What's New control.

Scope:
- New standalone page for invoice management.
- Search by invoice number or business.
- Filters for business, status, and date.
- Create and edit invoice details.
- Mark invoices paid.
- Cancel invoices.
- Keep styling aligned with the current Royalty Stamp admin UI.

Constraints:
- Only the approved top-bar entry may be added to existing Super Admin navigation.
- Do not change existing admin workflows, tabs, or management behavior outside the invoice entry.

## Checklist
- [ ] Create standalone Super Admin invoices page
- [ ] Add invoice create/edit form with validation for required fields and external URL
- [ ] Add invoice overview table with search and filters
- [ ] Add paid and cancelled management actions
- [ ] Add the approved Invoices entry to the Super Admin top navigation bar
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can create, edit, mark paid, and cancel invoices from a dedicated page.
The only existing Super Admin UI change is the approved Invoices entry in the top navigation bar.