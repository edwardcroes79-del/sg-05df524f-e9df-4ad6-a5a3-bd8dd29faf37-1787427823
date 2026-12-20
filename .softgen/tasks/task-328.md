---
title: Business Admin announcement popup
status: todo
priority: high
type: feature
tags: [announcements, dashboard, popup]
created_by: agent
created_at: 2026-12-20T15:02:30Z
position: 328
---
## Notes
Show published unacknowledged announcements to Business Admin users when they open the dashboard.

Scope:
- Check for active published announcements when the Business Admin dashboard opens.
- Show a simple popup for each unacknowledged announcement.
- Include title, message, and a Got it button.
- Save acknowledgement per Business Admin user so the same announcement is not shown again.
- Business Admin accounts on hold must still receive announcements.

Constraints:
- Do not change existing notification systems or other dashboard behaviors.
- Do not show announcements to customers, staff, or Super Admin users.

## Checklist
- [ ] Identify the correct dashboard entry surface for Business Admin popup loading
- [ ] Build the popup UI for unacknowledged announcements
- [ ] Save acknowledgement per Business Admin user
- [ ] Ensure only Business Admin users receive the popup, including on-hold accounts
- [ ] Validate with check_for_errors

## Acceptance
Published announcements appear to Business Admin users on dashboard open until acknowledged.
Acknowledgements are saved individually and prevent repeat display for the same user.