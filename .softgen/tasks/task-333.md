---
title: Website Pages About integration
status: done
priority: urgent
type: feature
tags: [super-admin, cms, website-pages]
created_by: agent
created_at: 2027-01-01T19:52:40Z
position: 333
---
## Notes
Extend the existing Super Admin Website Settings and Website Pages management flow to support About Us without creating a second CMS, duplicate settings section, or duplicate navigation. The About page must appear alongside Privacy Policy and Terms of Service, use the same save behavior, and preserve all current website settings functionality.

## Checklist
- [x] Reuse the existing Website Pages table and editing dialog inside the current Super Admin Website Settings area
- [x] Ensure the Website Pages list always includes an About Us entry, even before the database contains one
- [x] Save About content through the existing `website_pages` upsert flow keyed by slug
- [x] Add About-specific editor guidance while preserving the same editor and save action used by other public pages
- [x] Keep existing Privacy Policy and Terms of Service management behavior unchanged
- [x] Preserve Footer About Text, Copyright Text, and Save Website Settings behavior unchanged

## Acceptance
Super Admin can see About Us in the existing Website Pages list and edit it from the current Website Settings section.
Saving About content uses the existing page management flow and updates the public `/about` page.
Existing Website Settings fields and current legal pages continue working unchanged.