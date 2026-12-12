'use strict';
/* =====================================================================
   Wishes for Keziah - moderation engine (runs ONLY on the server).
   checkText(text) -> { ok: true } | { ok: false, reason }
   It never edits or censors text: a message is either accepted as-is or rejected.

   How it avoids false positives (legit Filipino / English wishes stay allowed):
   - Most words are matched as WHOLE words only ("puta" is blocked, "computation", "putahe",
     "leche flan", "Tita Gina", "ang ina ni Keziah", "class", "assist" are not).
   - Only long, unmistakable roots (e.g. "fuck", "putangina") are matched inside longer words.
   ===================================================================== */

/* ---------- word lists (lowercase, no accents) ---------- */

// Whole-word matches. Filipino linkers (-ng, -g) and plurals (-s) are generated automatically for the Filipino list.
const WEAK_FIL = [
  'puta', 'putang', 'pota', 'potah', 'putcha', 'pucha', 'puchang', 'putragis', 'putres', 'putrages',
  'tangna', 'tangnamo', 'tnginamo', 'tngina', 'tanginamo', 'kinangina', 'kingina', 'putanginamo',
  'gago', 'gaga0', 'tanga', 'bobo', 'ulol', 'engot', 'tonto', 'ungas', 'hunghang', 'siraulo', 'timang', 'inutil',
  'tarantada', 'kupal', 'walanghiya', 'bwisit', 'buwisit', 'bwiset', 'buwiset', 'bwesit', 'peste', 'pesteng',
  'lintik', 'hudas', 'shet', 'pakshet', 'pakshit', 'pakyo', 'pakyu', 'pakyou',
  'puki', 'pukinang', 'pekpek', 'pokpok', 'burat', 'titi', 'etits', 'bayag', 'tamod', 'kantot', 'kantutan',
  'jakol', 'jakolero', 'iyot', 'hindot', 'libog', 'malibog', 'malandi', 'hubad', 'bayaran', 'kaladkarin',
  'punyeta', 'puneta', 'yawa', 'pisti', 'giatay', 'buang', 'bilat', 'bayot'
];
// English / international whole words. Inflections are listed explicitly.
const WEAK_EN = [
  'ass', 'asses', 'arse', 'cock', 'cocks', 'dick', 'dicks', 'cunt', 'cunts', 'twat', 'prick', 'pussy', 'pussies',
  'penis', 'vagina', 'boob', 'boobs', 'tit', 'tits', 'titties', 'sex', 'sexy', 'sexual', 'sexting', 'porn', 'nude', 'nudes',
  'horny', 'masturbate', 'masturbation', 'orgasm', 'erection', 'rape', 'raped', 'rapist', 'molest', 'molester',
  'slut', 'sluts', 'slutty', 'hooker', 'prostitute', 'whore', 'whores', 'skank', 'thot',
  'damn', 'damned', 'damnit', 'goddamn', 'goddamnit', 'crap', 'crappy', 'piss', 'pissed', 'shite', 'bollocks', 'bugger',
  'wank', 'wanker', 'wtf', 'stfu', 'gtfo', 'kys', 'biatch', 'fck', 'fuk', 'fcuk', 'fvck', 'phuck', 'fuc', 'sht', 'btch',
  'idiot', 'idiots', 'stupid', 'dumb', 'moron', 'morons', 'moronic', 'imbecile', 'retard', 'retarded', 'retards',
  'loser', 'losers', 'ugly', 'scum', 'pathetic', 'worthless', 'jerk', 'jerks', 'fatso', 'sucks',
  'fag', 'fags', 'tranny', 'chink', 'gook', 'spic', 'kike', 'wetback', 'niggas', 'nigger', 'niggers'
];
// Long, unmistakable roots: also blocked when glued inside a longer word ("putanginamo", "f.u.c.k.you", "fuuuuck").
const STRONG = [
  'fuck', 'motherfuck', 'bitch', 'bullshit', 'shit', 'asshole', 'arsehole', 'dickhead', 'jackass', 'dumbass', 'dipshit',
  'bastard', 'nigga', 'faggot', 'whore', 'blowjob', 'handjob', 'cumshot', 'porn', 'wanker',
  'putangina', 'tangina', 'punyeta', 'hinayupak', 'tarantado', 'gunggong', 'pakyu', 'pakshet', 'pukinangina', 'kinangina',
  'kantot', 'jakol', 'pekpek', 'pokpok', 'hindot', 'putragis'
];
// Multi-word insults / threats / harassment (matched as consecutive whole words).
const PHRASES = [
  // Filipino
  'tang ina', 'tang ina mo', 'putang ina', 'putang ina mo', 'puta ng ina', 'puta nang ina', 'pota ng ina', 'ta ng ina',
  'hayop ka', 'hayop kayo', 'animal ka', 'animal kayo', 'bwisit ka', 'buwisit ka', 'ulol ka', 'leche ka', 'leche kayo',
  'lintik ka', 'punyeta ka', 'demonyo ka', 'satanas ka', 'walang hiya ka', 'walang hiya kayo', 'walang kwenta', 'walang kuwenta',
  'sira ulo', 'bastos ka', 'baliw ka', 'manahimik ka', 'tumahimik ka', 'pangit ka', 'pangit mo', 'pangit niya', 'pangit nya',
  'pangit ng baby', 'pangit ng bata', 'pangit na baby', 'pangit na bata', 'ang pangit ng baby', 'ang pangit ng bata',
  'mamatay ka', 'sana mamatay', 'magpakamatay ka', 'patay ka', 'patayin kita', 'papatayin kita', 'sasaktan kita',
  'bugbugin kita', 'sampalin kita', 'ayoko sayo', 'kinasusuklaman kita', 'galit ako sayo',
  // English
  'shut up', 'shutup', 'piss off', 'screw you', 'screw u', 'suck my', 'go to hell', 'burn in hell', 'rot in hell',
  'kill yourself', 'kill your self', 'kill you', 'kill u', 'kill her', 'kill keziah', 'kill them', 'hope you die', 'go die', 'drop dead',
  'i hate you', 'hate you', 'hate u', 'hate her', 'hate keziah', 'hate them', 'nobody likes you', 'no one likes you',
  'you suck', 'u suck', 'send nudes', 'send nude', 'i will find you', 'i know where you live', 'ugly baby', 'you are ugly'
];

/* ---------- build lookup tables ---------- */
const collapse = (s) => s.replace(/(.)\1+/gu, '$1');          // fuuuuck -> fuck
const cap2 = (s) => s.replace(/(.)\1{2,}/gu, '$1$1');         // asssss -> ass
const WEAK = new Set();
WEAK_FIL.forEach(w => { [w, w + 'ng', w + 'g', w + 's'].forEach(v => WEAK.add(v)); });
WEAK_EN.forEach(w => WEAK.add(w));
STRONG.forEach(w => { WEAK.add(w); WEAK.add(w + 's'); WEAK.add(w + 'ng'); WEAK.add(w + 'g'); WEAK.add(w + 'ed'); WEAK.add(w + 'er'); WEAK.add(w + 'ers'); WEAK.add(w + 'ing'); WEAK.add(w + 'in'); WEAK.add(w + 'es'); WEAK.add(w + 'y'); });
['shitty', 'shitting', 'shitted', 'bitchy', 'bitches', 'bitching', 'fucking', 'fucked', 'fucker', 'fuckers', 'whores', 'bastards'].forEach(w => WEAK.add(w));
const WEAK_COLLAPSED = new Set();
WEAK.forEach(w => { const c = collapse(w); if (c.length >= 4) WEAK_COLLAPSED.add(c); });
const STRONG_COLLAPSED = STRONG.map(collapse);
const WORDS = Array.from(WEAK);
const PHRASE_TOKENS = PHRASES.map(p => p.split(' '));

/* ---------- normalisation ---------- */
const HOMOGLYPHS = {
  '\u0430': 'a', '\u0435': 'e', '\u043e': 'o', '\u0440': 'p', '\u0441': 'c', '\u0445': 'x', '\u0443': 'y', '\u0456': 'i', '\u0458': 'j', '\u0455': 's',
  '\u03b1': 'a', '\u03bf': 'o', '\u03bd': 'v', '\u03b9': 'i', '\u0131': 'i', '\u0192': 'f', '\u00f8': 'o', '\u0111': 'd', '\u0142': 'l', '\u00df': 'ss'
};
const LEET = { '@': 'a', '4': 'a', '3': 'e', '0': 'o', '$': 's', '5': 's', '7': 't', '+': 't', '8': 'b', '9': 'g', '6': 'g', '\u20ac': 'e', '\u00a3': 'e', '\u00a2': 'c' };
const WILD = '*#_';
const KEEP = '\\p{L}\\p{N}' + '\\*#_';
const EDGE = new RegExp('^[^' + KEEP + ']+|[^' + KEEP + ']+$', 'gu');
const NOT_KEEP = new RegExp('[^' + KEEP + ']+', 'gu');
const NOT_ALNUM = /[^\p{L}\p{N}]+/gu;

function normalizeBase(text) {
  let s = String(text).normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g, '');
  s = s.normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase();
  let out = '';
  for (const ch of s) out += (HOMOGLYPHS[ch] !== undefined ? HOMOGLYPHS[ch] : ch);
  return out;
}
function leetView(base, oneAs) {
  let out = '';
  for (const ch of base) {
    if (ch === '1' || ch === '!' || ch === '|' || ch === '\u00a1') out += oneAs;
    else out += (LEET[ch] !== undefined ? LEET[ch] : ch);
  }
  return out;
}

/* ---------- matching ---------- */
function checkToken(t) {
  if (!t) return false;
  const c1 = collapse(t), c2 = cap2(t);
  if (WEAK.has(t) || WEAK.has(c2)) return true;
  if (c1.length >= 4 && WEAK_COLLAPSED.has(c1)) return true;
  for (let i = 0; i < STRONG.length; i++) {
    if (t.includes(STRONG[i]) || c1.includes(STRONG_COLLAPSED[i])) return true;
  }
  return false;
}
// "f*ck", "sh#t", "p_ta", "a**hole": a wildcard may stand for any single letter
function wildcardHit(t) {
  if (t.length < 3 || !/[*#_]/.test(t)) return false;
  const lit = (s) => { let n = 0; for (const ch of s) if (!WILD.includes(ch)) n++; return n; };
  const fits = (win, w) => { for (let i = 0; i < w.length; i++) { if (!WILD.includes(win[i]) && win[i] !== w[i]) return false; } return true; };
  for (const w of WORDS) {
    if (w.length === t.length && lit(t) >= 2 && fits(t, w)) return true;
  }
  for (const w of STRONG) {
    for (let i = 0; i + w.length <= t.length; i++) {
      const win = t.slice(i, i + w.length);
      if (lit(win) >= 2 && lit(win) >= Math.ceil(w.length / 2) && fits(win, w)) return true;
    }
  }
  return false;
}
// "fxck", "pxta": a lone x standing in for a vowel
function xVowelHit(t) {
  if (t.length < 4 || !t.includes('x')) return false;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== 'x') continue;
    for (const v of 'aeiou') { if (WEAK.has(t.slice(0, i) + v + t.slice(i + 1)) || WEAK_COLLAPSED.has(collapse(t.slice(0, i) + v + t.slice(i + 1)))) return true; }
  }
  return false;
}
const sameWord = (a, b) => a === b || collapse(a) === collapse(b);

function scanView(view) {
  const seq = [];
  for (const chunk of view.split(/\s+/)) {
    if (!chunk) continue;
    const core = chunk.replace(EDGE, '');
    if (!core) continue;
    const joinedKeep = core.replace(NOT_KEEP, '');          // f.u.c.k -> fuck ; f_u_c_k stays with wildcards
    const joinedAll = core.replace(NOT_ALNUM, '').replace(/[*#_]/g, '');   // f*u*c*k -> fuck
    const pieces = core.split(NOT_KEEP).filter(Boolean);
    const cands = new Set([joinedKeep, joinedAll, ...pieces.map(p => p.replace(/[*#_]/g, ''))]);
    for (const c of Array.from(cands)) {                    // gago123 / 69bobo
      const a = c.replace(/\d+$/, ''), b = c.replace(/^\d+/, '');
      if (a) cands.add(a); if (b) cands.add(b);
    }
    for (const c of cands) {
      if (!c) continue;
      if (/[*#_]/.test(c)) { if (wildcardHit(c)) return 'wildcard'; }
      else if (checkToken(c) || xVowelHit(c)) return 'word';
    }
    for (const p of pieces) { const q = p.replace(/[*#_]/g, ''); if (q) seq.push(q); }
  }
  // spaced-out letters: "p u t a", "f . u . c . k"
  for (let i = 0; i < seq.length; i++) {
    if (seq[i].length !== 1) continue;
    let j = i; while (j < seq.length && seq[j].length === 1) j++;
    if (j - i >= 3) {
      for (let a = i; a < j; a++) for (let b = a + 3; b <= j; b++) { if (checkToken(seq.slice(a, b).join(''))) return 'spaced'; }
    }
    i = j;
  }
  // broken-up words made of short fragments: "pu ta", "fu ck", "put ang ina"
  for (let i = 0; i < seq.length; i++) {
    let joined = '';
    for (let j = i; j < Math.min(seq.length, i + 4); j++) {
      if (seq[j].length > 3 || /\d/.test(seq[j])) break;
      joined += seq[j];
      if (j > i && joined.length >= 4 && (WEAK.has(joined) || WEAK.has(cap2(joined)))) return 'fragments';
    }
  }
  // multi-word phrases
  for (const ph of PHRASE_TOKENS) {
    for (let i = 0; i + ph.length <= seq.length; i++) {
      let ok = true;
      for (let k = 0; k < ph.length; k++) { if (!sameWord(seq[i + k], ph[k])) { ok = false; break; } }
      if (ok) return 'phrase';
    }
  }
  return null;
}

function checkText(text) {
  if (typeof text !== 'string') return { ok: false, reason: 'type' };
  const base = normalizeBase(text);
  for (const view of [base, leetView(base, 'i'), leetView(base, 'l')]) {
    const hit = scanView(view);
    if (hit) return { ok: false, reason: hit };
  }
  return { ok: true };
}

module.exports = { checkText, normalizeBase };
