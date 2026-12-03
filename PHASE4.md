# Phase 4 notes

**Publish the updated `firestore.rules`** (Firebase Console > Firestore > Rules). RSVP read is now owner-only; the dashboard needs it.

- Personalised link: `yoursite/?g=Lola%20Remy` greets the guest and prefills the RSVP name.
- Owner dashboard: `yoursite/?admin`, sign in with the same owner account as `?edit`.
- Settings (GCash number, bank line, QR file `gcash-qr.jpg`, extra FAQ answers, event length, post-event delay): top of `<script id="p4-script">` in index.html. Empty = hidden.
- Calendar event runs 5 hours from the countdown time (Edit Mode changes are followed).
- After start + 8 hours the RSVP section, calendar buttons and FAQ hide and the countdown shows a thank-you line.
