# Event date - one source of truth

## How it works
The event date and time are stored **once**: the Edit Mode field **Details -> "Petsa at oras ng ceremony"**
(Firestore `siteContent/main` -> `data.cd`, for example `2026-12-20T15:30`). Nothing else stores a date.

`index.html` contains one small block, `<script id="kz-event-core">`, that exposes `window.KZEvent`:

* It always treats the value as **Philippine time (Asia/Manila, UTC+8)**, no matter where the visitor or the editor is.
  The exact moment is built with UTC arithmetic (`Date.UTC(...) - 8h`), never with the device's timezone, so the countdown
  and the calendar buttons are identical in Manila, Los Angeles, London, etc.
* `KZEvent.set(savedValue)` is called whenever saved content loads or you change the field. It
  1. fills every element marked `data-event="date | time | datetime | weekday | full"`
     (cover caption, Event Details date, ceremony time),
  2. fills the video's `aria-label` (`data-event-aria`),
  3. updates the in-page `<meta>` tags,
  4. notifies the countdown, the Google Calendar / .ics buttons and the post-event "thank you" mode.
* `DEFAULT_EVENT` (top of that block) is the **only** built-in date. It is used only when nothing valid is saved.
  A saved Firestore date always wins.
* To show the date anywhere new, add `data-event="date"` (or `time`, `datetime`...) to an empty element.

The fields **Petsa na ipapakita** and **Oras ng ceremony** in Edit Mode are now read-only previews derived from the date above
(their Aa style button still works). Older saves are upgraded automatically on load: a `cd` that carried a timezone is converted
to Manila time, and a save that only had the old display texts (no `cd`) is turned back into a date; the duplicate texts are
dropped the next time you press Save. If an old `cd` and an old `dateText` disagree, `cd` wins.

**RSVP deadline** is a separate text (`rsvpDeadline`). Nothing reads or writes it when the event date changes.
**Reception time** is also its own text (it is not derived from the ceremony date).

## Changing the event date later
1. Open `yoursite/index.html?edit`, log in, tap the paint icon, **Details** tab.
2. Change **Petsa at oras ng ceremony**. Everything on the page updates instantly (live preview).
3. Press **Save changes**. Guests see the new date on their next load.
4. Update the social-media preview (next section) and, if you use it, the video / invitation-card picture (see "Not controllable by code").

## Social media preview (Facebook, Messenger, X/Twitter, WhatsApp...)
Those crawlers read the HTML exactly as your host serves it and do **not** run JavaScript. The in-page script can update the tags
for people already viewing the page, but it **cannot** change what a link preview shows. The preview text and picture therefore have to be
written into the served files at deploy time. `scripts/sync_event_meta.py` does that:

```
pip install pillow                      # only needed for the picture
python3 scripts/sync_event_meta.py      # reads the saved date from Firestore, updates index.html + the og:image file (currently og-image-v2.jpg)
```
It updates the 5 date-bearing tags (description, og:description, og:image:alt, twitter:description, twitter:image:alt), adds a
`?v=<date>` suffix to the og:image / twitter:image URLs (so crawlers fetch the new picture), and redraws `og-image.jpg` from
`og-base.jpg` (the same picture without a date). If Firestore cannot be reached it stops and changes nothing.
Options: `--check` (CI), `--dry-run`, `--date 2026-12-20T15:30`, `--no-image`, `--site-dir`.

Then **deploy the changed files**. Saving in Edit Mode does not redeploy your site by itself, so choose one:
* **Manual** (simplest): after saving a new date, run the script, then upload/push `index.html` and `og-image.jpg`.
* **Automatic with GitHub**: copy `scripts/github-workflow.example.yml` to `.github/workflows/sync-event-meta.yml`; it checks every
  30 minutes and commits only when the date changed (your host redeploys from that commit).
* **Netlify / Vercel / Cloudflare Pages**: set the build command to `pip install pillow && python3 scripts/sync_event_meta.py`
  and press "Trigger deploy" after changing the date (or call a deploy hook).
* A request-time edge function (Cloudflare Worker / Netlify Edge) could rewrite the tags on every request without redeploying; it depends
  on your host, so it is not included. The picture would still need the script.

**Before your first share**, replace every `https://YOUR-SITE-URL` in the `<head>` (canonical, og:url, og:image, twitter:image) with your real
`https://` address - previews cannot work with the placeholder.
**After deploying**, Facebook/Messenger cache previews. Open the Facebook Sharing Debugger (developers.facebook.com/tools/debug), paste your link
and press **Scrape Again**. Messenger and WhatsApp refresh on their own after a while; an old chat message keeps the preview it was sent with.

## Not controllable by code (pixels, not text)
* **`hero-video.mp4` / `hero-poster.jpg`** show "December 27 at 10:00am" *inside the video footage*. If the date changes, re-export the
  video, or upload a **Cover picture** in Edit Mode -> Photos (it replaces the video).
* **Invitation card** picture (Edit Mode -> Invitation Card) and any gallery photos: if they contain a date, upload a new one.
* `og-image.jpg` is handled by the script above.

## What was removed / kept
Removed hardcoded dates: `countdownTarget`, the Phase-4 calendar `start`, `DEF_CD`, the cover caption and Event Details date texts,
the ceremony time text, the video `aria-label`, and the stored `t.dateText` / `t.ceremonyTime` copies. The only remaining literals are
`DEFAULT_EVENT` (new installs) and the static `<meta>` tags, which the script regenerates (crawlers need literal text there).
A "December 20" date was not present anywhere in the files; if you saw it, it was a value saved in Firestore - which now wins and
is shown everywhere.


## Preview image filename (versioned)
The preview picture is now `og-image-v2.jpg` (the old `og-image.jpg` is kept only so old shared messages still load). The sync script follows whatever filename the `og:image` tag uses. To force a brand-new crawler fetch in future, copy the image to `og-image-v3.jpg` and change the 3 image tags.
