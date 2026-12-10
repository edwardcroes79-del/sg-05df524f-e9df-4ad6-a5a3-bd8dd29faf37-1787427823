---
title: Business Admin invoice center and navigation
status: todo
priority: high
type: feature
tags: [invoices, dashboard, notifications, navigation]
created_by: agent
created_at: 2026-12-10T17:28:58Z
position: 323
---
## Notes
Create the standalone Business Admin invoice experience and the minimum approved navigation integration in the existing dashboard layout.

Scope:
- New dedicated Business Admin invoices page for own-business invoices only.
- Desktop: add an Invoices entry beside What's New.
- Mobile: add Invoices inside the existing What's New sheet, not as a top-level navigation tab.
- Show independent invoice notification badge counts.
- Show a NEW indicator for first discovery and remove it after the user opens Invoices.
- Allow acknowledgement/dismissal of invoice notifications without changing invoice payment status.

Constraints:
- Do not modify other navigation items, labels, icons, or behavior.
- Preserve existing What's New functionality.
- Staff and customers must not see or access the feature.

## Checklist
- [ ] Create standalone Business Admin invoices page
- [ ] Show invoice list, status, dates, amount, and external PDF actions for the current business only
- [ ] Add desktop Invoices entry beside What's New with notification count badge
- [ ] Add mobile Invoices entry inside the existing What's New sheet with NEW indicator and notification count badge
- [ ] Add in-page invoice notification acknowledgement flow independent from payment status
- [ ] Validate with check_for_errors

## Acceptance
Business Admin can view only their own invoices and open external invoice PDFs from a dedicated page.
Desktop and mobile navigation follow the approved invoice placement without changing other dashboard navigation behavior.