---
title: Super Admin announcements section
status: todo
priority: high
type: feature
tags: [announcements, admin, ui]
created_by: agent
created_at: 2026-12-20T15:02:30Z
position: 327
---
## Notes
Add a simple Announcements section inside the existing Super Admin Portal.

Scope:
- Add a new Announcements tab/section in the current Super Admin portal.
- Super Admin can enter a plain-text title and plain-text message.
- Super Admin can publish, unpublish, and delete announcements.
- Keep styling consistent with Royalty Stamp and avoid redesigning the portal.

Constraints:
- Do not modify unrelated admin sections or shared systems.
- No rich text editor, links, images, or attachments.

## Checklist
- [ ] Add the Announcements section to the existing Super Admin portal
- [ ] Build simple create form with title and plain-text message
- [ ] Show announcement list with publish, unpublish, and delete actions
- [ ] Keep the UI isolated and consistent with existing admin styling
- [ ] Validate with check_for_errors

## Acceptance
Super Admin can manage global announcements from the existing portal.
The interface remains simple and does not alter unrelated admin workflows.