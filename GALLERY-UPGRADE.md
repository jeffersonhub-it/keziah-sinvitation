# Baby Photo Gallery: stacked photo carousel

**Deploy:** upload the new `index.html`. No Firestore rules change is needed.

- Photos still come from `photo1.jpg` ... `photo8.jpg` next to `index.html`, or from Edit Mode uploads (`?edit` -> Photos tab). Nothing was renamed.
- Slots with no photo are skipped once at least one real photo exists. If no photos exist yet, the 8 placeholder prints show. In `?edit` every slot always shows so you can fill it.
- Edit Mode: the Photos tab works as before (upload, restore, hide/show). New: a "Edit this photo" button appears on the page in `?edit`; it opens the Photos tab at that slot.
- Controls: swipe/drag, arrows (mouse devices), dots + counter, keyboard (arrow keys, Enter for full screen, Esc to close), tap a print behind the top one to bring it forward, tap the top print for full screen (swipe, arrows, optional browser full-screen button on supported browsers).
- The old grid lightbox was removed (replaced by the new viewer). The gallery intro text default was changed (edit it in Texts > Gallery if you saved your own).
