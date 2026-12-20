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

## Checklist
- [ ] Inspect live schema and existing business/admin identity relationships
- [ ] Create isolated announcement tables and RLS on new objects only
- [ ] Add Super Admin announcement CRUD API
- [ ] Add Business Admin announcement read and acknowledge API
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can create, publish, unpublish, and delete announcements without affecting existing systems.
Business Admin can only read published announcements and save their own acknowledgements.