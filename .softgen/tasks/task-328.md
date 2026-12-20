---
title: Business Admin announcement popup
status: in_progress
priority: high
type: feature
tags: [announcements, dashboard, popup]
created_by: agent
created_at: 2026-12-20T15:02:30Z
position: 328
---
## Notes
Show published announcements to Business Admin users as a simple popup on dashboard open. Each announcement includes title, plain-text message, and a Got it acknowledgement action saved per Business Admin user.

Constraints:
- No Realtime, polling, or email notifications.
- Do not modify existing notification systems.
- Business Admin accounts on hold must still be able to see announcements.
- Acknowledged announcements must not reappear for the same Business Admin.
- Mobile bugfix scope only: keep the close control visible, keep the popup within the viewport, and allow long announcement text to scroll inside the popup without changing acknowledgement behavior.
- Latest screenshot shows the popup is wider than the mobile viewport, title/header space is collapsing, and content is clipped on the right side.
- Fix the underlying popup container width/overflow behavior, not dashboard logic, APIs, or database objects.

## Checklist
- [x] Load published unacknowledged announcements when Business Admin opens the dashboard
- [x] Show simple popup with title, message, and Got it button
- [x] Save acknowledgement per Business Admin user
- [x] Prevent repeat display after acknowledgement
- [ ] Inspect the actual popup container width and overflow classes against the shared dialog wrapper
- [ ] Constrain the popup to the mobile viewport with safe edge spacing and no horizontal overflow
- [ ] Keep the close control visible and clickable while the message area scrolls
- [ ] Preserve existing desktop appearance and acknowledgement behavior
- [ ] Validate with check_for_errors

## Acceptance
Published announcements appear to all Business Admin accounts until individually acknowledged.
Acknowledgements are saved individually and prevent repeat display for the same user.
On mobile, Business Admin can read, scroll, and close long announcements without the popup extending beyond the screen.