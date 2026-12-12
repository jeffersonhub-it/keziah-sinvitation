const { checkText } = require('./moderation');
const BAD = [
  'putangina mo', 'P u t a n g i n a', 'p.u.t.a', 'p*ta ka', 'PuTaNgInA', 'tang ina mo', 'T4ng1n4 mo', 'tanginamo ka', 'tngina',
  'gago ka', 'gagooo', 'g@g0', 'g a g o', 'bobo mo', 'b0b0', 'bobong bata', 'tanga ka', 'ulol', 'tarantado ka', 'hayop ka',
  'ang pangit ng baby', 'pangit mo', 'mamatay ka na', 'bwisit', 'buwisit ka', 'kupal', 'punyeta', 'puñeta', 'pakyu', 'pak yu ka',
  'shit', 'sh!t', 'sh*t', 'f*ck', 'fuuuuuck you', 'f u c k', 'fuck-you', 'fxck', 'fvck', 'b!tch', 'biatch', 'bitches', 'a$$hole', 'asshole',
  'stupid baby', 'you are an idiot', 'what a loser', 'ugly', 'shut up', 'shut-up', 'I hate you', 'kill yourself', 'go die', 'sexy baby', 'send nudes',
  'dick', 'D!CK', 'pussy', 'porn', 'p0rn', 'whoree', 'fu\u0441k', 'f\u200bu\u200bck', 'jakol ka', 'kantot', 'libog', 'pokpok', 'pu ta', 'put ang ina', 'cunt', 'dumbass', 'motherfucker', 'gago123', 'bobo69'
];
const GOOD = [
  'Happy baptism, Keziah! God bless you always, sweet princess.', 'Mahal ka namin Keziah, sana lumaki kang mabait at mapagmahal sa Diyos.',
  'Congratulations to Tita Gina and Tan Gina family!', 'Sana masarap ang leche flan at puto bumbong!', 'Ang ina ni Keziah ay napakabait.',
  'Pagpalain ka ng Panginoon, aking binyagan.', 'Jesus loves you, little angel. Amen.', 'Computation, reputation, class, assist, assume, Scunthorpe, Dickinson Hancock',
  'Thank you for the putahe and the pasta!', 'Susmaryosep ang cute ni baby!', 'Naku, ang ganda ng damit mo, Keziah!', 'May the Lord keep you safe.',
  'I was hit by how beautiful the party is; it was a hit!', 'Hello world. Love, Ninang Pam & Ninong Bong', 'So proud of you 💖🎀', 'Sana laging masaya ka, anak. Mahal ka ni Lord.',
  'Kasama ang buong pamilya, para kay Keziah Hope', 'Ate Tanya, Kuya Gabo, Lola Titay', 'Glory to God for this assistant pastor', 'Sweet 1st blessing :)',
  'Basta mahal ka namin, Mama and Papa', 'Pass the pasta, please. A bass guitar for the party', 'Bobby and Gigi', 'Tita Tonette, Tito Dante, Mimi',
  'Grabe ang ganda ng simbahan, ang sarap ng handa!', 'Happy Birthday... err, Baptism! 100% love', 'I a m so ha ppy for you'
];
let fail = 0;
for (const t of BAD) { if (checkText(t).ok) { fail++; console.log('MISSED  :', t); } }
for (const t of GOOD) { const r = checkText(t); if (!r.ok) { fail++; console.log('FALSE+  :', t, r.reason); } }
console.log(fail ? fail + ' failures' : 'All ' + (BAD.length + GOOD.length) + ' checks passed');
process.exit(fail ? 1 : 0);
