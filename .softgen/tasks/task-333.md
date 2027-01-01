---
title: Website Pages About integration
status: todo
priority: urgent
type: feature
tags: [super-admin, website-settings, cms]
created_by: agent
created_at: 2027-01-01T19:46:36Z
position: 333
---
## Notes
Extend the existing Super Admin Website Settings and Website Pages management implementation to support the new About Us page. Reuse the current content model, save flow, and published-page behavior. Preserve existing Privacy Policy, Terms of Service, Footer About Text, Copyright Text, and all current Website Settings functionality. Make only the minimum scoped enhancement needed if the current editor needs support for the founder image and layout content.

## Checklist
- [ ] Inspect the existing Website Settings UI, Website Pages list, and associated persistence layer
- [ ] Add About Us to the existing Website Pages management list with title About Us and slug /about
- [ ] Ensure published About page content is sourced through the existing Website Pages management flow
- [ ] Add only the minimum editor enhancement required to support the About page content and founder photograph
- [ ] Preserve current Privacy Policy and Terms of Service behavior and save functionality

## Acceptance
Super Admin manages About Us from the existing Website Pages section without any duplicate CMS or settings area.
Publishing or updating the About page uses the same existing behavior as the other public website pages.
Existing Website Settings fields and current legal pages continue working unchanged.