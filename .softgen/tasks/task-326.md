---
title: Announcement data model and APIs
status: in_progress
priority: urgent
type: feature
tags: [announcements, supabase, api, security]
created_by: agent
created_at: 2026-12-20T15:02:30Z
position: 326
---
## Notes
Build the standalone global announcement backend for Super Admin and Business Admin only.

Scope:
- Create one dedicated announcements table.
- Create one dedicated acknowledgement table.
- Reuse existing authentication and Super Admin authorization only for access checks.
- Load published announcements for Business Admin dashboard entry only.
- No Realtime, polling, emails, or changes to existing notification systems.

Constraints:
- Do not modify unrelated tables, auth flows, roles, customer or staff dashboards, payment flows, or billing flows.
- If an existing shared database object outside this scope must be changed, stop and request approval.
- Business Admin accounts on hold must still be able to read and acknowledge announcements.

Current implementation evidence:
- New migration: `supabase/migrations/20261220150328_global_announcements.sql`
- New shared announcement types/validation: `src/lib/announcements.ts`
- New Business Admin access helper: `src/lib/server/announcementAccess.ts`
- New standalone announcement repository: `src/lib/server/announcementRepository.ts`
- New Super Admin announcement API: `src/pages/api/admin/announcements.ts`
- New Business Admin announcement API: `src/pages/api/business/announcements.ts`
- New Business Admin client service: `src/services/announcementService.ts`
- New popup component: `src/components/dashboard/AnnouncementPopup.tsx`
- Dashboard popup wiring added in `src/components/dashboard/DashboardLayout.tsx`
- Super Admin announcement section wiring added in `src/pages/admin/index.tsx`

Bug investigation findings:
- `src/pages/admin/index.tsx` fails in `fetchAnnouncements()` only when `/api/admin/announcements` returns a non-OK response or `success: false`.
- `src/pages/api/admin/announcements.ts` calls `listAnnouncements()`.
- `src/pages/api/business/announcements.ts` calls `listBusinessAnnouncementsForUser(...)`.
- `src/lib/server/announcementRepository.ts` queries `global_announcements` and `global_announcement_acknowledgements`.
- The live Supabase schema did not contain those two tables, so both announcement APIs failed before empty-state handling could run.
- The first attempt to apply the existing migration failed because it referenced `users(id)`, but this project uses Supabase auth identities, so the valid foreign key target is `auth.users(id)`.
- Corrected smallest fix: update the isolated announcement migration to use `auth.users(id)` and apply only the dedicated announcement schema objects to the connected database.

## Checklist
- [x] Inspect live schema and existing business/admin identity relationships
- [x] Create isolated announcement tables and RLS on new objects only
- [x] Add Super Admin announcement CRUD API
- [x] Add Business Admin announcement read and acknowledge API
- [x] Inspect admin fetchAnnouncements failure path and actual server-side cause
- [x] Apply the smallest isolated fix for announcement loading
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can create, publish, unpublish, and delete announcements without affecting existing systems.
Business Admin can only read published announcements and save their own acknowledgements.