# Baby Photo Gallery: stacked photo carousel

**Deploy:** upload the new `index.html`. No Firestore rules change is needed.

- Photos still come from `photo1.jpg` ... `photo8.jpg` next to `index.html`, or from Edit Mode uploads (`?edit` -> Photos tab). Nothing was renamed.
- Slots with no photo are skipped once at least one real photo exists. If no photos exist yet, the 8 placeholder prints show. In `?edit` every slot always shows so you can fill it.
- Edit Mode: the Photos tab works as before (upload, restore, hide/show). New: a "Edit this photo" button appears on the page in `?edit`; it opens the Photos tab at that slot.
- Controls: swipe/drag, arrows (mouse devices), dots + counter, keyboard (arrow keys, Enter for full screen, Esc to close), tap a print behind the top one to bring it forward, tap the top print for full screen (swipe, arrows, optional browser full-screen button on supported browsers).
- The old grid lightbox was removed (replaced by the new viewer). The gallery intro text default was changed (edit it in Texts > Gallery if you saved your own).

## Update: single-photo gallery
- The Baby Gallery now shows ONE photo (slot 1, `photo1.jpg` or the Edit Mode upload). Swipe, dots, autoplay and the extra slides were removed; the glow frame, sparkles and shine are unchanged.
- Edit Mode > Photos has a single "Gallery photo" row (Upload / Palitan / ✕ to restore). The per-photo hide button was removed. The on-page "Edit photo" button opens that row.
- Existing uploads in slot 1 are kept. Uploads in slots 2-3 are no longer shown.

## Update: envelope hint (phones)
- "Tap the envelope to open" is slightly smaller and lower on screens up to 600px wide (extra step down at 360px). Font, color, animation and desktop layout are unchanged.

## Update: custom background for the "You are Invited" screen
- Edit Mode (`?edit`) > Photos > "Background — You are Invited screen (2nd page)": Upload / Palitan to set your image, ✕ to remove it and restore the original look.
- Covers the whole second screen (fixed, `cover`, centered, so it fits phones and desktops). The card, Continue button, flowers, petals and animations are unchanged.
- Stored as `siteContent/img_invbg`; the existing Firestore rules already allow it, so no rules change is needed.

## Update: countdown icon + color palette
- Countdown circle placeholder icon is now a simple cross instead of the person icon (shows when no baby photo is loaded; an uploaded photo still replaces it).
- Dress Code palette shows swatches only: HEX codes and visible color names are hidden. Names stay in the page for screen readers and remain editable in Edit Mode.
