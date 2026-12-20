---
title: Super Admin announcements section
status: done
priority: high
type: feature
tags: [announcements, admin, portal]
created_by: agent
created_at: 2026-12-20T15:02:30Z
position: 327
---
## Notes
Add a simple Announcements section to the existing Super Admin Portal. Super Admin can create an announcement with a title and plain-text message, then publish, unpublish, or delete it.

Constraints:
- Keep the UI simple and consistent with Royalty Stamp branding.
- Do not introduce rich text, images, links, or attachments.
- Do not change unrelated Super Admin workflows or navigation outside the minimum announcement tab integration.

## Checklist
- [x] Add Announcements section to the existing Super Admin Portal
- [x] Create simple title and plain-text message form
- [x] Show announcement list with published/unpublished state
- [x] Add publish, unpublish, and delete actions
- [x] Validate with check_for_errors

## Acceptance
Super Admin can manage announcement lifecycle from the existing portal.
The interface remains simple and does not alter unrelated admin workflows.