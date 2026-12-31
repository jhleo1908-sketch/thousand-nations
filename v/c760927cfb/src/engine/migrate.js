// Games that were begun with an older book of the world go on in today's world.
// The books only ever grow at the end: provinces keep their number, new ones are added behind them. Sea zones follow after the provinces,
// so every number of a sea moves up. Province numbers in S (owners' history, goals of war, peace terms, event cards, plagues, capitals) stay valid.
// What holds a node, and may therefore be a sea: corps (at, ord.to), sight (seen), news and chronicle (p).
import { nationName } from './names.js';
import { blank } from './history.js'; import { FORCES } from '../data/forces.js';

export const VERSION = 2;
// the land each new province was cut from; without an entry the nearest neighbour is taken
const FROM = { andorra: 'barcelona', liechtenstein: 'zurich', monaco: 'marseille', sanmarino: 'ancona', antigua: 'martinique', stkitts: 'martinique', dominica_isl: 'martinique', stlucia: 'martinique', stvincent: 'martinique', grenada_isl: 'martinique', nauru: 'gilbert', tuvalu: 'gilbert' };
// nations whose hour of birth the first version already knew: they may still be waiting for it. All others whose hour has passed do not appear in a running game
const KNOWN = 'jinhan buyeo ezo ryukyu jurchen xixia dali nanyue xiongnu donghu yuezhi dzungar uyghur champa siam laos burma srivijaya malaya aceh brunei hawaii maori delhi mughal maratha mysore bengal rajput yadava srilanka nepal bhutan afghan bactria persia seleucid khwarezm turk pergamon pontus armenia georgia israel abbasid saba nabataea oman cuman karakhitai kazakh bukhara macedon byzantium carthage papal venice genoa milan sicily savoy tuscany spain aragon portugal almohad scotland ireland austria prussia swiss netherlands sweden norway iceland lithuania bohemia hungary kiev novgorod bulgar crimea illyria thrace bulgaria serbia funj somalia morocco mauretania algiers tunis garamantes songhai segou mossi kanem hausa oyo benin ashanti sokoto kongo luba buganda swahili zimbabwe zulu merina zapotec chimu muisca iroquois cherokee comanche inuit aymara marajoara noricum tarim bunyoro bosporus tarascan totonac miskito cappadocia bithynia galatia atropatene eldiguz nizari darfur wadai tuareg saka chorasmia kirghiz khiva loango teke matamba kuba maravi sakalava hariphunchai sunda bali arakan palembang banjar maguindanao pandya kerala gujarat orissa kakatiya hoysala assam mdv dahomey jolof takrur ife massalia wales navarre';
const copy = v => v === null || typeof v !== 'object' ? v : JSON.parse(JSON.stringify(v));
const fill = (o, d) => { for (const k in d) if (o[k] === undefined && d[k] !== undefined) o[k] = copy(d[k]); };

// Games of 2026 that were begun before the forces of every country were counted (data/forces.js): men in a regiment, compared with the ones they were begun with.
// The soldiers of such a game are now as many as in the real world; what an army is worth in battle and what it costs stays as it was (x, e).
const M26 = { korea: .337, nkorea: 8.83, china: .361, japan: .164, taiwan: .27, mongol: .794, vietnam: .771, siam: .874, java: .733, philippines: .443, malaya: .299, sgp: .197, burma: 1.05, khmer: 3.94, laos: 2.38, brunei: .556, india: .406, pakistan: 1.24, bengal: .431, srilanka: 2.58, nepal: 3.02, bhutan: .595, mdv: .278, afghan: 13.5, kazakh: .223, bukhara: .567, turkmen: 1.11, kyrgyz: .952, tajik: .794, azerbaijan: .516, armenia: 1.43, georgia: 1.32, turk: .484, persia: 1.05, babylon: 1.57, syria: 2.27, israel: .427, palestine: .952, lebanon: 5.56, jordan: 3.97, arabia: .233, saba: 6.35, oman: .738, uae: .329, qat: .241, bhr: .397, kwt: .255, cyp: .688, russia: .269, kiev: .822, belarus: .728, moldova: .516, poland: .306, bohemia: .222, slovakia: .337, hungary: .34, dacia: .373, bulgaria: .463, greece: .686, albania: .595, nmacedonia: .476, kos: .238, serbia: .741, montenegro: .159, bosnia: .794, croatia: .397, slovenia: .238, germany: .179, austria: .146, swiss: .0962, france: .187, belgium: .143, netherlands: .132, lux: .0507, britain: .113, ireland: .19, spain: .199, portugal: .207, rome: .208, mlt: .159, norse: .157, sweden: .144, norway: .17, finland: .28, estonia: .595, latvia: .476, lithuania: .635, usa: .265, canada: .121, mexico: .795, gtm: .299, slv: 1.32, hnd: .794, nic: .952, cuba: 1.59, haiti: .23, dominican: .651, jam: .556, bhs: .166, tto: .397, brazil: .603, argentina: .26, colombia: .921, venezuela: 2.4, ecuador: .599, peru: .668, bolivia: 1.31, chile: .454, paraguay: .595, uruguay: .913, guy: .185, sur: .159, egypt: .829, libya: 1.27, tunis: .926, algiers: .329, morocco: 1.44, mrt: 1.35, sudan: 10.6, mali: 1.98, ner: 3.57, bfa: 1.59, sen: 1.06, gmb: .278, gin: .873, sle: .794, liberia: .159, civ: .498, gha: .281, tgo: 1.19, ben: .873, nigeria: .328, tcd: 2.64, cmr: .806, gnq: .159, gab: .373, cog: .794, kongo: 3.01, ethiopia: 4.2, eritrea: 13.9, somalia: 1.59, ken: .308, uga: 1.19, rwa: 2.62, bdi: 2.38, tza: .374, sds: 14.7, ago: 1.32, zmb: .847, mwi: .849, moz: .952, zimbabwe: 1.59, bwa: .714, nam: .786, safrica: .329, swz: .238, merina: 1.03, australia: .148, nzealand: .132, papua: .286, fji: .317 };
export function countForces(G) {
  const { S, C } = G; if (S.scen !== 'today' || S.N.some(q => q.arm)) return false; const F = FORCES.today;
  for (const n of C.order) { const q = S.N[n], c = C.N[n], f = F[q.k], e = c.ec; q.arm = { m: M26[q.k] || 1, e: 1, x: 1, b: +Math.max(.02, Math.min(.4, e && e.rev > 0 ? e.ex.army / e.rev : .1)).toFixed(4), p: +(f && f[0] ? Math.min(.06, f[0] / Math.max(1, c.pop)) : .001).toFixed(6) }; } return true;
}

// province -> the older province whose fate it shares (always one that the state already knows)
export function parentOf(DB, p, N0) {
  const k = DB.pk[FROM[DB.P[p].k]]; if (k !== undefined && k < N0) return k; let b = 0, bd = Infinity;
  for (const [r] of DB.P[p].adj) if (r < N0) { const d = DB.dist(p, r); if (d < bd) { bd = d; b = r; } }
  if (bd === Infinity) for (let r = 0; r < N0; r++) { const d = DB.dist(p, r); if (d < bd) { bd = d; b = r; } } return b;
}

// Changes S in place and returns it. A state of today passes through untouched.
export function migrate(DB, S) {
  const N0 = S.P.length, NP = DB.NP; if (N0 > NP) throw new Error('this record comes from a newer version');
  const D0 = { met: {}, wm: [], wonders: [], first: {}, hv: new Array(8).fill(1), news: [], offers: [], ev: [], flags: {}, pd: {}, risen: {}, R: {}, W: [], hist: {} }; fill(S, D0); fill(S.hist, { own0: S.P.map(x => x.o), own: [], chron: [], rul: [] });
  if (N0 < NP) grow(DB, S, N0, NP); if (!Array.isArray(S.seen)) S.seen = []; while (S.seen.length < DB.NN) S.seen.push(0); if (S.seen.length > DB.NN) S.seen.length = DB.NN;
  const n0 = blank({ rng: 1, seed: 1, year: S.year }, '', { cu: 'kor', tech: [], pol: undefined }); delete n0.rl; for (const q of S.N) fill(q, n0);
  /* games of 2026: who was first in space, and what the world has long behind it */
  if (S.scen === 'today') { if (!S.sf) { const r = S.N.findIndex(q => q.k === 'russia'); S.sf = { 1: [r, 1957], 2: [r, 1961] }; } fill(S.evw || (S.evw = {}), { atom_secret: 1, nations_council: 1 }); } return S;
}

function grow(DB, S, N0, NP) {
  const up = NP - N0, node = i => typeof i === 'number' && i >= N0 ? i + up : i, kids = new Map(); for (let p = N0; p < NP; p++) { const a = parentOf(DB, p, N0); if (!kids.has(a)) kids.set(a, []); kids.get(a).push(p); }
  // everything that stands on, points to or was seen at a node
  for (const id in S.K) { const k = S.K[id]; k.at = node(k.at); if (k.ord && k.ord.to !== undefined) k.ord.to = node(k.ord.to); }
  for (const L of [S.news, S.hist.chron]) for (const x of L) if (x.p !== undefined) x.p = node(x.p);
  const seen = S.seen || []; S.seen = seen.slice(0, N0); for (let p = N0; p < NP; p++) S.seen.push(seen[parentOf(DB, p, N0)] || 0); for (let i = N0; i < seen.length; i++) S.seen.push(seen[i]);
  // the new provinces: the same lord, people, faith, claims and mood as the land they were part of; a share of its people, hardly a house
  const cap = p => Math.max(.01, DB.P[p].cap); /* what the land can feed */
  for (const [a, L] of [...kids].sort((x, y) => x[0] - y[0])) {
    const x = S.P[a], kin = L.reduce((s, p) => s + cap(p), 0), all = Math.max(cap(a) + kin, kin / .45), pop = x.pop, full = (x.kf || 1) * cap(a);
    for (const p of L) { const part = cap(p) / all, c = copy(x); delete c.nr; Object.assign(c, { pop: pop * part, b: x.b.map((v, i) => i === 9 && !DB.P[p].sea.length ? 0 : Math.min(1, v)), q: null, sg: null, co: null, wo: [] }); c.kf = +Math.max(.2, Math.min(8, full * part / cap(p))).toFixed(3); S.P[p] = c; x.pop -= c.pop; }
  }
  // the replay of the borders: the new land has always gone with the old
  S.hist.own0.length = N0; for (let p = N0; p < NP; p++) S.hist.own0.push(S.hist.own0[parentOf(DB, p, N0)]);
  const O = S.hist.own, H = []; for (let i = 0; i < O.length; i += 3) { H.push(O[i], O[i + 1], O[i + 2]); for (const p of kids.get(O[i + 1]) || []) H.push(O[i], p, O[i + 2]); } S.hist.own = H;
  // whoever fights for a land also fights for what was a part of it
  for (const q of S.W) for (const p of (q.goal?.t || []).slice()) for (const r of kids.get(p) || []) if (!q.goal.t.includes(r)) q.goal.t.push(r);
  // nations that only today's books know and whose hour has passed do not all rise at once
  const old = new Set(KNOWN.split(' ')); for (const k of DB.nationKeys) { const r = DB.nations[k].rise; if (r && r <= S.year && !old.has(k)) S.risen[k] = 1; }
  // names that are written differently today are no news
  for (let n = 0; n < S.N.length; n++) { const q = S.N[n]; if (q.alive && q.ln && !q.nm) q.ln = nationName({ DB, S }, n); }
  S.v = VERSION;
}
