---
title: Quick Issue Stamp QR countdown and refresh fix
status: in_progress
priority: urgent
type: bug
tags: [quick-stamp, qr, timer]
created_by: agent
created_at: 2026-12-21T18:47:13Z
position: 329
---
## Notes
Fix only the Quick Issue Stamp QR countdown and Refresh QR behavior. The countdown must derive from the server-issued expiration timestamp, tick once per second, rotate automatically after expiry, and reset only after a new token is successfully generated. The Refresh QR button must request a new token immediately, show loading, prevent duplicate requests, and surface failures clearly. Preserve all existing security and validation rules.

## Checklist
- [ ] Inspect the dashboard Quick Issue Stamp QR page, related components, and token generation flow
- [ ] Trace how the server-issued expiration timestamp is returned and consumed by the frontend
- [ ] Fix countdown state so it uses the active token expiration time and updates every second without resetting on re-render
- [ ] Fix automatic 60-second token rotation so expired tokens are replaced only after successful generation
- [ ] Fix Refresh QR button behavior to request a new token immediately, prevent duplicate requests, and show loading and errors
- [ ] Verify existing scan and issue flow remains intact and token protections are preserved
- [ ] Run project validation and resolve any errors introduced by the fix

## Acceptance
A generated Quick Issue Stamp QR starts at 01:00, counts down every second, and rotates to a new valid QR after expiry.
Refreshing QR generates a new token immediately, resets the timer only after success, and blocks repeated duplicate requests while loading.
Expired or replaced Quick Issue Stamp QR tokens are no longer usable under the existing server-side validation rules.