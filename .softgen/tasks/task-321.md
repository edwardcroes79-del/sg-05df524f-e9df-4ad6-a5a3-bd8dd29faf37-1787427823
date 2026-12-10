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

Current implementation evidence:
- New migration: `supabase/migrations/20261210172858_invoice_management_module.sql`
- New standalone validation/types helper: `src/lib/invoices.ts`
- New Business Admin access helper: `src/lib/server/businessInvoiceAccess.ts`
- New Super Admin access helper: `src/lib/server/invoiceAdminAccess.ts`
- New isolated invoice repository logic: `src/lib/server/invoiceRepository.ts`
- New Super Admin invoice API: `src/pages/api/admin/invoices.ts`
- New Business Admin invoice API: `src/pages/api/business/invoices.ts`

Bug investigation findings:
- Live schema confirms `businesses` exists with `id` and `business_name`, so the dropdown query target is valid.
- Live schema does not contain `business_invoices`, `business_invoice_notifications`, or `user_invoice_feature_discovery`.
- Because `src/pages/api/admin/invoices.ts` loads invoices and businesses together with `Promise.all(...)`, the missing `business_invoices` table causes the full admin invoice response to fail, which also prevents the business dropdown from loading.
- The invoice loading error is the direct result of querying invoice tables that have not yet been created in the connected Supabase database.

Applied isolated fix:
- Apply the standalone invoice migration objects to the connected database.
- Add normal empty states to the standalone Super Admin and Business Admin invoice pages when no invoices exist.
- No unrelated tables, policies, auth flows, or shared modules are changed.

## Checklist
- [x] Add a dedicated migration for invoice tables, indexes, helper functions, and RLS on new objects only
- [x] Create isolated server-side access helpers for invoice APIs
- [x] Create Super Admin invoice APIs for list, create, edit, cancel, and mark paid
- [x] Create Business Admin invoice APIs for own-business listing, notification counts, acknowledgement, and feature discovery
- [x] Validate duplicate invoice numbers per business and safe external PDF URLs
- [x] Inspect live business schema and identifier usage for dropdown loading
- [x] Inspect live invoice schema, table existence, and RLS for invoice loading
- [x] Apply the smallest isolated fix for the two reported errors
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can manage invoices through isolated invoice APIs without modifying existing billing or notification systems.
Business Admin invoice data and notifications are restricted to the correct business and user through server checks and RLS.
