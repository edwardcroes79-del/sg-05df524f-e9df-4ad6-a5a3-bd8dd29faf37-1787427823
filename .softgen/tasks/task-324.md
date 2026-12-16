---
title: Super Admin customers pagination
status: in_progress
priority: high
type: feature
tags: [admin, customers, pagination]
created_by: agent
created_at: 2026-12-16T21:03:57Z
position: 324
---
## Notes
Add pagination to the existing Customers section inside the Super Admin Portal so older customer records remain accessible. Keep newest customers first by default, preserve existing search and delete behavior, and refresh pagination correctly after deletion. Only modify the Super Admin customers surface and the minimum supporting code required for database-level pagination.

Constraints:
- Inspect the current customers query and record limit before changing behavior.
- Use database-level pagination rather than frontend-only slicing.
- Do not modify registration, auth, other admin sections, dashboard totals, unrelated tables, or RLS.
- Do not add migrations or new tables.

## Checklist
- [ ] Inspect the current Super Admin customers query, ordering, and record limit
- [ ] Identify where search and delete are wired into the customers table
- [ ] Implement database-backed pagination with page size, total count, and page navigation
- [ ] Preserve newest-first ordering and search behavior across pages
- [ ] Refresh the current page and total after customer deletion
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can browse all customers across multiple pages from the existing Customers section.
Older customer records remain accessible without breaking current search or delete behavior.
The page shows page navigation and total customer count with no duplicates or skipped records.