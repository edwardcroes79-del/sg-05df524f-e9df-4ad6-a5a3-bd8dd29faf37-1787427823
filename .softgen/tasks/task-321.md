---
title: Invoice data model and APIs
status: in_progress
priority: urgent
type: feature
tags: [invoices, supabase, api, security]
created_by: agent
created_at: 2026-12-10T17:28:58Z
position: 321
---
## Notes
Build the standalone Invoice Management backend with zero changes to existing invoice-adjacent features. Only new database objects and new API routes are allowed. Existing tables, columns, functions, triggers, and RLS policies must remain untouched.

Approved scope:
- Create dedicated invoice tables, invoice notification tables, and invoice feature discovery tables.
- Create isolated RLS policies on the new tables only.
- Create standalone Super Admin and Business Admin invoice API routes.
- Reuse existing authentication/session infrastructure only for authorization checks.
- Store invoice metadata and external PDF URLs only. Do not upload or store PDF files.

Constraints:
- Do not modify existing billing, reminders, setup assistance, or notification systems.
- Do not change shared auth or role logic.
- Enforce access both server-side and via RLS.

## Checklist
- [ ] Add a dedicated migration for invoice tables, indexes, helper functions, and RLS on new objects only
- [ ] Create isolated server-side access helpers for invoice APIs
- [ ] Create Super Admin invoice APIs for list, create, edit, cancel, and mark paid
- [ ] Create Business Admin invoice APIs for own-business listing, notification counts, acknowledgement, and feature discovery
- [ ] Validate duplicate invoice numbers per business and safe external PDF URLs
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can manage invoices through isolated invoice APIs without modifying existing billing or notification systems.
Business Admin invoice data and notifications are restricted to the correct business and user through server checks and RLS.