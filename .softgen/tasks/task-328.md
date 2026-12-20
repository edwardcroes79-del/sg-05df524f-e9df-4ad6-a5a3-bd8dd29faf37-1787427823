---
title: Business Admin announcement popup
status: done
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

## Checklist
- [x] Load published unacknowledged announcements when Business Admin opens the dashboard
- [x] Show simple popup with title, message, and Got it button
- [x] Save acknowledgement per Business Admin user
- [x] Prevent repeat display after acknowledgement
- [x] Validate with check_for_errors

## Acceptance
Published announcements appear to all Business Admin accounts until individually acknowledged.
Acknowledgements are saved individually and prevent repeat display for the same user.