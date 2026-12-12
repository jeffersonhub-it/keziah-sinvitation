# Edit Mode upgrade — edit EVERYTHING (`?edit`)

Same login, same Firebase, same `firestore.rules` (**no rules change needed**). Open `yoursite/index.html?edit`, tap 🎨, log in.
Every change shows on the page **instantly** (live preview). Press **💾 Save changes** to publish it to all guests. It is stored in Firestore, so it survives refreshes and shows on every device.

| Tab | What you can change |
|---|---|
| 📝 **Details** | Event title, date/countdown, church + reception, attire, addresses + Google Maps links, RSVP deadline, thank-you text, signature (unchanged, now with a per-text **Aa** style button) |
| ✏️ **Texts** | *Every other* title, paragraph, label, button and form placeholder, grouped by section (Gate, Cover, Countdown, Gallery, Event Details, Location, Sponsors, Gifts, RSVP, Guestbook, Thank You). Also the site's own messages: RSVP thank-you / decline / error, Ninong-Ninang thank-you and "Responded" tag, gift button labels, empty-guestbook text, countdown-finished text. Use `{name}` and `{guests}` in messages. |
| 🖼 **Photos** | Cover picture, baby photo, 8 gallery photos (replace, restore, or 🙈 hide a slot) |
| 👪 **Ninong/Ninang** | Names (unchanged) |
| 🎁 **Gifts** | Brands, logos, gift ideas (unchanged) |
| 💬 **Guestbook** | See the latest 50 messages and 🙈 hide / 👁 show any of them. Hidden messages stay in Firestore but no longer appear on the page. |
| 🎨 **Design** | **Fonts** (headings, accent, body, signature; 18 Google fonts) · overall **text size** · **theme colors** (gold, text, cream background, pink/lavender/yellow/blue) · **buttons** (3 button types: color, text color, corner shape) · **card** color and corners · per-**section design**: show/hide the section, background color, title color, text color, alignment, spacing above/below, flowers & stars on/off |
| 🌄 **Backgrounds** | Background picture per section (unchanged) |

**Aa** next to any text = color, size (60–200%), bold, italic for just that text. **↺** puts it back.
**👆 Pick on page** (top of the panel): tap any text, photo, sponsor, gift, guestbook entry or section on the page and the panel jumps to its editor.
**▾** minimizes the panel so you can see the whole page. On phones the panel sits at the bottom so the page stays visible above it.
✕ / blank box = back to the original. A hidden section is shown dimmed (red dashed outline) while you are in `?edit`, and is really hidden for guests (its dot in the side navigation is hidden too).

## Notes
- Where it is stored: `siteContent/main` -> `data` (`t` texts, `s` design, `hideGb`, `hideGal`). Photos and backgrounds are stored the same way as before.
- Texts are matched to the page by section + tag + position. If you later add or remove text blocks directly in `index.html`, the saved edit for a *later* text in that same section and tag could shift; re-check the Texts tab after structural edits.
- A solid background color from 🎨 Design replaces the section's default picture; a picture uploaded in 🌄 Backgrounds always wins.
- Not editable here (still files/code): `hero-video.mp4`, `lullaby-music.mp3`, the Good-to-know (FAQ) block (it is built automatically from your details), and the GCash/payment settings at the top of `<script id="p4-script">`.
- The hide-guestbook feature hides messages on the page; it does not delete them (the Firestore rules intentionally forbid deleting). Delete in the Firebase Console if you need them gone.

---

# Paano mag-edit ng BUONG invitation (`?edit`)

1. Buksan ang site na may `?edit` sa dulo ng link, hal. `https://yoursite.com/index.html?edit`
2. Pindutin ang 🎨 sa kanang-ibaba at mag-login gamit ang email at password ng owner account (tingnan ang One-time setup sa ibaba). Wala nang passcode sa source code.
3. May 5 tabs:

| Tab | Ano ang mae-edit | Save |
|---|---|---|
| 📝 **Details** | Pamagat, **petsa at oras (countdown)**, simbahan + oras, reception + oras, attire, **address at Google Maps link**, RSVP deadline, mga text sa Gallery/Sponsors/Gifts, Thank You, pirma ng pamilya | pindutin ang **💾 I-save** |
| 🖼 **Photos** | **Cover picture ng main page** (papalit sa video), **baby photo**, **8 gallery photos** | auto-save |
| 👪 **Ninong/Ninang** | Listahan ng mga Ninong at Ninang (isang pangalan bawat linya) | pindutin ang **💾 I-save** |
| 🎁 **Gifts** | Brands (add/remove), logo ng bawat brand, gift ideas | pindutin ang **💾 I-save** (logo: auto-save) |
| 🎨 **Backgrounds** | Background ng bawat section (Fill / Fit height / ✕ ibalik sa original) | auto-save |

Mga tip:
- **Petsa/oras:** ang "Petsa at oras ng ceremony" ang TANGING lugar na papalitan. Awtomatikong magbabago ang countdown, cover, Event Details, calendar at ang "Petsa/Oras na ipapakita" (read-only na ang mga ito). Hiwalay ang RSVP deadline. Para sa Facebook/Messenger preview, tingnan ang `EVENT-DATE.md`.
- **Maps:** i-paste ang Google Maps *Share link* sa "Google Maps link". Kung walang link, gagawa ang site ng directions link mula sa address.
- **Cover picture:** kapag may na-upload, ito ang lalabas sa main page imbes na video. Pindutin ang ✕ para ibalik ang video.
- Kapag blanko ang isang text field, ibabalik sa orihinal na text.
- Awtomatikong pinaliliit ang mga image bago i-save (para pasok sa limit ng Firestore).
- Hindi mae-edit dito: ang video (`hero-video.mp4`) at ang lullaby (`lullaby-music.mp3`) — palitan ang mga file na iyon mismo.

## One-time setup (kailangan para gumana ang Edit Mode at ang bagong rules)
Ayos ng pag-deploy: **i-upload muna ang bagong `index.html`, tapos saka i-publish ang rules** (para walang bisitang maapektuhan).

1. Firebase Console -> Authentication -> Get started -> Sign-in method -> i-enable ang **Email/Password**.
2. Authentication -> Users -> **Add user**: ilagay ang sarili mong email at malakas na password. Ito ang gagamitin sa `?edit`.
3. Authentication -> Settings -> User actions: kung may "Enable create (sign-up)", i-disable ito para walang ibang makagawa ng account.
4. Buksan ang **`firestore.rules`** at palitan ang `OWNER_EMAIL@example.com` ng email sa step 2.
5. Kopyahin ang BUONG laman at i-paste sa Firestore Database -> Rules (burahin muna ang luma), tapos **Publish**.
6. Subukan: buksan ang site na may `?edit`, mag-login, mag-save ng text. Subukan din ang RSVP, Guestbook at hearts bilang bisita.

Hanggang hindi napapalitan ang email sa rules, hindi makakapag-save ang Edit Mode (pero gumagana pa rin ang site para sa mga bisita).

## Mga paalala
- Ang pag-save sa Edit Mode ay nangangailangan na ng login, kaya hindi na kayang baguhin ng sinuman ang site gamit lang ang Firestore config.
- Ang RSVP, guestbook at Ninong/Ninang responses ay nababasa pa rin ng publiko (ayon sa napagkasunduan); ang pagsulat lang ang may limitasyon.
- **Ninong/Ninang:** ang "Responded" ng bawat pangalan ay naka-link sa mismong pangalan. Kapag pinalitan ang pangalan, bagong response slot ito (nananatili pa rin sa Firestore ang lumang response).
- Ang lumang `presence` documents ay hindi na binibilang; pwede mo silang burahin sa Console (Firestore -> presence) kung gusto mong linisin.

---

# Dress Code Guide (added section)

Open `?edit`, tap 🎨, then use the **👗 Dress Code** tab:
- **Color palette** – 5 swatches: pick a color or type a hex code; rename each swatch. ✕ = original color.
- **Outfit pictures** – upload a picture for Ladies / Gentlemen / Children (replaces the illustration). ✕ = back to the illustration. Pictures save automatically.
- **Texts** – every text in the section (also listed under ✏️ Texts → "Dress Code Guide").
- Press **💾 Save changes** to publish colors and texts. Show/hide the section, background color and spacing are in 🎨 Design → "Dress Code Guide".

Stored in the existing `siteContent/main` -> `data.t` (`dc_c1`…`dc_c5` + text keys) and `siteContent/img_dress_ladies|gentlemen|children`. No rules change needed. The section has no entry in 🌄 Backgrounds (that collection only accepts the original section names).

## Wishes for Keziah (upgraded Guestbook)
- The Guestbook is now "Wishes for Keziah": optional categories, heart reactions, dates. Existing messages are untouched and still shown.
- **Publish the updated `firestore.rules`** (Firebase Console > Firestore > Rules). Without it, category posts, hearts and owner Delete are rejected.
- Edit Mode > Guestbook tab: 🙈 Hide (page only) or 🗑 Delete (permanent; sign in as owner first).
