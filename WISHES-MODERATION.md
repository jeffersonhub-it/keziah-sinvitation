# Wishes for Keziah — server-side moderation

Wishes are no longer written by the web page. The page calls the Cloud Function `submitWish`
(`functions/index.js`), which validates the name + message **before** saving. Inappropriate
wishes are rejected and never stored; `firestore.rules` no longer lets browsers create guestbook
documents, so the check cannot be bypassed by editing the page's JavaScript.

## Deploy (one time, then after any change in `functions/`)
Cloud Functions need the Firebase **Blaze** (pay-as-you-go) plan; this tiny usage stays inside the free quota.

    npm install -g firebase-tools
    firebase login
    cd functions && npm install && npm test && cd ..
    firebase deploy --only functions,firestore:rules

Deploy the function first / together with the rules. If the rules are published without the function,
visitors cannot post.

## Tuning the word list
Edit `functions/moderation.js` (`WEAK_FIL`, `WEAK_EN`, `STRONG`, `PHRASES`), add a case to
`functions/test-moderation.js` (BAD = must be blocked, GOOD = must be allowed), run `npm test`, redeploy.
Messages are never censored or edited: they are accepted as written or rejected.
