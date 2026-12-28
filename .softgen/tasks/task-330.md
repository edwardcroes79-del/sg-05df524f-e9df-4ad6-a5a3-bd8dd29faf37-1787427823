---
title: New Year 2027 announcement popup styling
status: in_progress
priority: high
type: feature
tags: [announcements, popup, frontend]
created_by: agent
created_at: 2026-12-28T01:08:15Z
position: 330
---
## Notes
Enhance only the frontend presentation of the existing Global Announcements popup for the specific New Year 2027 announcement viewed by Business Admins. Detect the existing announcement using a reliable identifier already present in the frontend payload, show a decorative gold "HAPPY NEW YEAR 2027!" headline with subtle sparkles above the unchanged plain-text message, and preserve the existing popup, close button, acknowledgement, visibility, and storage behavior. All other announcements must keep the current plain-text presentation. Do not modify the creation form, database, migrations, functions, RLS, or stored content.

## Checklist
- [x] Inspect the existing announcement popup component and the announcement data shape used by Business Admin views
- [x] Add reliable frontend detection for the New Year 2027 announcement without changing stored content or backend logic
- [x] Add a responsive gold celebratory header and subtle sparkles above the unchanged message in the existing popup
- [x] Preserve existing close and "Got it" acknowledgement behavior for all announcements
- [x] Validate that non-New-Year announcements still render with the current plain-text presentation
- [x] Tighten detector logic so festive styling stays restricted to the specific New Year 2027 announcement
- [ ] Run project validation and resolve any errors introduced by the change

## Acceptance
Business Admins see a decorative gold "HAPPY NEW YEAR 2027!" header above the unchanged message only for the targeted New Year 2027 announcement.
All other announcements continue using the current plain-text popup presentation.
The existing close and acknowledgement behavior remains unchanged.