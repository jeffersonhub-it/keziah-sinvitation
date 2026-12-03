# Ninong / Ninang upgrade

**Deploy order:** upload the new `index.html`, then publish the new `firestore.rules` (Firebase Console > Firestore > Rules). Remember the owner email in the rules.

- Guests tap their name -> pop-up with YES/NO for Church Ceremony and Reception -> Submit.
- Each card shows an indicator: green check = attending both, gold = attending one, rose = declined both, plus Church/Reception chips. "Tap to confirm" = not yet answered.
- One reply per name: the Firestore document ID is the name, and the rules only allow CREATE (no update/delete), so replies can't be duplicated or changed from the website.
- Owner view: `yoursite/?admin` (same owner login). Shows totals (Church yes/no, Reception yes/no), every reply with time, who is still awaiting a reply, and a CSV download.
- Instruction text: edit "Text sa Principal Sponsors" in `?edit` (if you saved an older text there, it overrides the new default).
- Replies stay publicly readable (needed for the indicators), like before. Names are matched by their slug, so renaming a sponsor creates a fresh slot.
