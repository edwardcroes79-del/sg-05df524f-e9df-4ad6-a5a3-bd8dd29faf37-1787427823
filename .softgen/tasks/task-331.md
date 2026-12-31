---
title: Super Admin total customers counter fix
status: in_progress
priority: urgent
type: bug
tags: [admin, customers, dashboard, supabase]
created_by: agent
created_at: 2026-12-31T13:18:00Z
position: 331
---
## Notes
Investigate the Super Admin Total Customers counter end-to-end. Verify which database table powers the metric, confirm whether newly registered customers are present in Supabase, distinguish customer accounts from admins and staff, and fix only the root cause of any stale or incorrect count. Preserve registration, auth, RLS, and unrelated dashboard statistics.

## Checklist
- [x] Inspect the Super Admin dashboard implementation to find the exact Total Customers query
- [x] Inspect the customer registration path to confirm where eligible customer records are created
- [x] Verify recent customer registrations exist in the `customers` table
- [x] Identify the root cause of the stale counter behavior
- [x] Fix the dashboard counter to stay synced with the exact eligible customer count query
- [ ] Verify the actual live count in Supabase and confirm whether the two recent customers are included
- [ ] Run project validation and document the final verified count and changed files

## Acceptance
The Super Admin Total Customers card reflects the exact number of eligible rows in `public.customers`.
Newly registered customers are included without double counting, pagination side effects, or manual number overrides.
The fix does not alter registration workflows, RLS, or unrelated dashboard statistics.