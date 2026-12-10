---
title: Business Admin invoice center and navigation
status: in_progress
priority: high
type: feature
tags: [invoices, dashboard, navigation, mobile]
created_by: agent
created_at: 2026-12-10T17:28:58Z
position: 323
---
## Notes
Build the standalone Business Admin invoice center and the minimal approved navigation integration for desktop and mobile.

Constraints:
- Keep the invoice module isolated from existing billing, reminders, setup assistance, and shared notification systems.
- Preserve existing dashboard navigation behavior except for the approved invoice entry points.
- Desktop should keep Invoices beside What's New.
- Mobile should expose Invoices as its own menu item in the existing navigation menu, not inside the What's New section.
- Preserve independent NEW discovery and unread invoice notification counts.

## Checklist
- [x] Build the standalone Business Admin invoice page with invoice history and PDF actions
- [x] Show isolated invoice notifications and acknowledgement actions
- [x] Add desktop Invoices entry beside What's New with unread and NEW indicators
- [x] Move the mobile Invoices entry out of What's New and into the existing mobile navigation menu
- [x] Ensure mobile shows one invoice entry only, with icon, NEW indicator, and unread badge
- [ ] Validate the isolated navigation behavior change

## Acceptance
Business Admin can open the standalone invoice page from desktop and mobile navigation.
Mobile invoice placement uses the existing menu structure without changing unrelated navigation behavior.
Unread invoice counts and NEW discovery remain independent.