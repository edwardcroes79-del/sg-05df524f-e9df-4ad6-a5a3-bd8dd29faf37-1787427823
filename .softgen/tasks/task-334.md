---
title: About navigation repair
status: done
priority: high
type: bug
tags: [navigation, footer, links]
created_by: agent
created_at: 2027-01-01T19:52:40Z
position: 334
---
## Notes
Fix the existing non-working About link on the public website by reusing current navigation/footer structures. Do not add duplicate links or extra navigation items. Ensure the public site can reach the new `/about` page from the current About location and by direct URL.

## Checklist
- [x] Trace the existing public footer/navigation configuration that defines the About link
- [x] Resolve the existing About footer link to `/about` without duplicating links or changing unrelated navigation items
- [x] Keep other footer links and public website link behavior unchanged
- [x] Ensure the About page remains reachable directly by URL

## Acceptance
The existing About link now opens the new `/about` page.
Other footer and public website links continue working as before.
No duplicate navigation items or extra footer links were introduced.