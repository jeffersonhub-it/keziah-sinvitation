'use strict';
/* "Wishes for Keziah" - secure server-side submission + moderation.
   The website can no longer write to the "guestbook" collection directly (see firestore.rules).
   Every wish goes through this function: it is validated and moderated FIRST, and only then saved.
   Rejected wishes are never stored anywhere. */
const { onCall } = require('firebase-functions/v2/https');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { checkText } = require('./moderation');

initializeApp();
const CATS = ['Sweet Wishes', 'Prayers & Blessings', 'Messages for Keziah'];
const len = (s) => Array.from(s).length;     // code points, same as the Firestore rules / the page counter

exports.submitWish = onCall({ region: 'asia-southeast1', maxInstances: 10, cors: true }, async (request) => {
  const d = request.data || {};
  if (typeof d.name !== 'string' || typeof d.message !== 'string' || typeof d.category !== 'string') {
    return { ok: false, code: 'invalid' };
  }
  // same whitespace tidy-up the page already did (this is NOT censoring: no words are changed)
  const name = d.name.trim().replace(/\s+/g, ' ');
  const message = d.message.trim().replace(/\n{3,}/g, '\n\n');
  const category = d.category;

  if (!name || len(name) > 60 || len(message) < 2 || len(message) > 500 || !CATS.includes(category)) {
    return { ok: false, code: 'invalid' };
  }
  // moderation happens BEFORE anything is written
  const badName = !checkText(name).ok;
  const badMsg = !checkText(message).ok;
  if (badName || badMsg) {
    logger.info('Wish rejected by moderation', { field: badName ? 'name' : 'message' });   // text is deliberately not logged
    return { ok: false, code: 'inappropriate', field: badName ? 'name' : 'message' };
  }
  const ref = await getFirestore().collection('guestbook').add({
    name, message, category, createdAt: FieldValue.serverTimestamp()
  });
  return { ok: true, id: ref.id };
});
