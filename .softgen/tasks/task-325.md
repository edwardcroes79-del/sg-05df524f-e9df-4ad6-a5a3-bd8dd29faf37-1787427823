---
title: Super Admin mobile tab scrolling
status: in_progress
priority: high
type: bug
tags: [admin, mobile, navigation]
created_by: agent
created_at: 2026-12-17T02:34:29Z
position: 325
---
## Notes
Fix the Super Admin Portal tab navigation on mobile so all existing tabs remain accessible by horizontal swipe. Keep the current desktop layout and preserve the existing tab order, labels, behavior, and content. Make the smallest possible change on the existing Super Admin navigation bar only.

Constraints:
- Do not redesign the navigation.
- Do not rename, remove, reorder, or add tabs.
- Do not modify tab functionality or page content.
- Do not change other dashboards or navigation menus.
- Do not modify database structures, authentication, or RLS.

Implementation:
- Keep the existing tab order and triggers unchanged.
- Convert only the Super Admin tab strip container into a horizontal scroll region on smaller screens.
- Preserve active tab styling from the existing `TabsTrigger` state.
- Auto-scroll the selected tab into view when the active tab changes.
- Hide mobile scrollbars without disabling swipe behavior.
- Leave desktop layout and page content unchanged.

## Checklist
- [x] Inspect the current Super Admin tab navigation container and overflow behavior
- [x] Make the mobile tab row horizontally scrollable without compressing labels unnecessarily
- [x] Preserve desktop layout and active-tab highlighting
- [x] Ensure the page does not gain unwanted horizontal scrolling
- [ ] Validate with check_for_errors

## Acceptance
On mobile, Super Admin can swipe horizontally to access every existing tab.
Desktop tab navigation remains unchanged.
The page does not develop unwanted horizontal scrolling.