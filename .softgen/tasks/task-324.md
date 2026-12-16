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

Investigation:
- Root cause found in `src/pages/admin/index.tsx`: the Customers tab was populated via `.from("customers").select(...).order("created_at", { ascending: false }).limit(100)`, which hard-capped the list to the 100 newest customer records.
- Older records were not hidden by the table UI; they were never fetched from Supabase.
- Delete is wired in the same page through `/api/admin/delete-customer`, so pagination must refresh after delete on the current page.

Implemented approach:
- Replace the fixed customer limit with a dedicated paginated customer loader using Supabase `.range(from, to)` and `count: "exact"`.
- Keep newest-first ordering.
- Add current page, total count, previous/next, and page-number controls inside the existing Customers card only.
- Recompute the active page after delete so the table and totals stay correct.

## Checklist
- [x] Inspect the current Super Admin customers query, ordering, and record limit
- [x] Identify where search and delete are wired into the customers table
- [x] Implement database-backed pagination with page size, total count, and page navigation
- [x] Preserve newest-first ordering and search behavior across pages
- [x] Refresh the current page and total after customer deletion
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can browse all customers across multiple pages from the existing Customers section.
Older customer records remain accessible without breaking current search or delete behavior.
The page shows page navigation and total customer count with no duplicates or skipped records.