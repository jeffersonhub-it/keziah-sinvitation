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
- **Petsa/oras:** kapag binago ang "Petsa at oras ng ceremony", awtomatikong magbabago ang countdown, ang "Petsa na ipapakita" (pati sa ilalim ng cover), at ang "Oras ng ceremony".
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
