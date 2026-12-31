---
title: Super Admin total customers counter fix
status: in_progress
priority: urgent
type: bug
tags: [super-admin, dashboard, customers, supabase]
created_by: agent
created_at: 2026-12-31T13:14:10Z
position: 331
---
## Notes
Investigate the Super Admin dashboard Total Customers counter, identify the exact data source and query, compare it against actual eligible customer records in Supabase, determine whether newly registered customers are excluded, and fix only the root cause if the query or refresh logic is wrong. Preserve registration, auth, RLS, and unrelated dashboard metrics. Do not hardcode the number.

## Checklist
- [ ] Inspect the Super Admin dashboard implementation and locate the Total Customers counter query
- [ ] Identify which tables and filters define the metric and whether pagination or limits affect the count
- [ ] Verify the actual eligible customer total in Supabase and check the two recently registered customers
- [ ] Fix the underlying query or refresh logic if the counter is incorrect
- [ ] Validate the updated dashboard count and document the cause and final result