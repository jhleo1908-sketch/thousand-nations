// Little things to discover on the map. The kinds and their stories are in data/finds.js.
// S.fd = [{ id, k: kind, p: node (a province, or a sea zone for things at sea), t: turn it appeared }]
// S.nb = { kind: [turn, node, year] } the notebook of everything ever found · S.fl = { kind: turn it last appeared } · S.fn next turn with a new one · S.fi last id
// Saved games from before have none of these fields: every reader here must live without them.
import { FINDS } from '../data/finds.js';
import { modernSum } from '../data/turns.js';
import { CULTURES } from '../data/canon.js';
import { ERAS } from '../data/rules.js';
import { clamp, rint, chance, pick, pickW, fill } from '../core/util.js';
import { has, addMod, refreshNation, news, sync } from './core.js';
import { apply, effText, words } from './events.js';
import { calc } from './economy.js';
import { eraAt } from './db.js';
const no = why => ({ ok: false, why });
export const FIND = Object.fromEntries(FINDS.map(f => [f.k, f]));
export const FIND_MAX = 3, FIND_STAY = 4, FIND_REST = 60, FIND_HONOUR = 10;

// ---------------------------------------------------------------- places
const mine = (G, n, p) => p < G.DB.NP && S_(G, p).o === n && S_(G, p).c === n; const S_ = (G, p) => G.S.P[p];
const shoreOf = (G, n, z) => G.DB.near[z].find(p => p < G.DB.NP && mine(G, n, p)) ?? -1; /* our first province on this sea */
const besideUs = (G, n, p) => G.DB.near[p].find(q => q < G.DB.NP && mine(G, n, q)) ?? -1;
// the province of ours that feels the consequences; -1 when the find has nothing to do with us any more
const homeOf = (G, n, k, p) => { if (!(p >= 0 && p < G.DB.NN)) return -1; if (p >= G.DB.NP) return k.where.sea ? shoreOf(G, n, p) : -1; if (k.where.sea) return -1; return mine(G, n, p) ? p : k.where.near && S_(G, p).o < 0 ? besideUs(G, n, p) : -1; };
// do the conditions of a kind hold in this place? h = our province beside it, avg = usual population of our provinces
export function fits(G, n, k, p, h = p, avg = 0) {
  const { DB, S } = G, w = k.where, sea = p >= DB.NP, q = DB.node(p); if (!!w.sea !== sea) return false; if (w.cold && Math.abs(q.lat) < 55 || w.hot && Math.abs(q.lat) > 24) return false; if (w.lat && (q.lat < w.lat[0] || q.lat > w.lat[1]) || w.lon && (q.lon < w.lon[0] || q.lon > w.lon[1])) return false; if (w.tech && !has(G, n, w.tech)) return false; if (w.seacu && !w.seacu.includes(S.P[h].cu)) return false; if (sea) return true;
  const x = S.P[p]; if (w.ter && !w.ter.includes(q.ter) || w.r && !w.r.includes(q.r) || w.cu && !w.cu.includes(x.cu) || w.g && !w.g.includes(CULTURES[x.cu]?.group)) return false; if (w.coast && !q.sea.length || w.riv && !(q.riv > .1) || w.mt && !(q.mt > .4) || w.hilly && !(q.mt > .2 || q.hl > .3) || w.dry && !['desert', 'steppe'].includes(q.ter)) return false;
  if (w.big && !(x.pop >= avg || p === S.N[n].cap)) return false; if (w.feat && !DB.feat[p].some(f => w.feat.includes(f.k) && S.year >= f.a && S.year <= f.b)) return false; return true;
}
// everything that could appear now: [[kind, [places]], ...]
export function possible(G, n, all = false) {
  const { DB, S, C } = G, own = C.N[n].provs.filter(p => mine(G, n, p)); if (!own.length) return []; const avg = C.N[n].pop / Math.max(1, C.N[n].provs.length), taken = new Set((S.fd || []).map(f => f.p)), near = new Map(), sea = new Map();
  for (const p of own) for (const q of DB.near[p]) if (q >= DB.NP) { if (!sea.has(q)) sea.set(q, p); } else if (!near.has(q) && S.P[q].o < 0) near.set(q, p);
  const out = []; for (const k of FINDS) { if (S.year < k.y[0] || S.year > k.y[1]) continue; if (!all) { const l = (S.fl || {})[k.k]; if (l !== undefined && S.turn - l < FIND_REST) continue; } const L = []; if (k.where.sea) { for (const [z, p] of sea) if (!taken.has(z) && fits(G, n, k, z, p, avg)) L.push(z); } else { for (const p of own) if (!taken.has(p) && S.P[p].dv < 60 && fits(G, n, k, p, p, avg)) L.push(p); if (k.where.near) for (const [q, p] of near) if (!taken.has(q) && fits(G, n, k, q, p, avg)) L.push(q); } if (L.length) out.push([k, L]); } return out;
}

// ---------------------------------------------------------------- the turn
const local = k => k.where.cu || k.where.g || k.where.r || k.where.seacu ? 1 : 0;
export function findsTurn(G) {
  const { S, DB } = G, n = S.me; if (n < 0 || !S.N[n]?.alive) return; S.fd = (S.fd || []).filter(f => FIND[f.k] && S.turn - f.t < FIND_STAY && homeOf(G, n, FIND[f.k], f.p) >= 0); const m = Math.floor(Object.keys(S.nb || {}).length / FIND_HONOUR); if (m) honour(G, n, m);
  if (S.fd.length >= FIND_MAX || S.turn < (S.fn || 0)) return; const L = possible(G, n); if (!L.length) return;
  const [k, P] = pickW(S, L, ([k]) => (local(k) ? 2.4 : 1) * (k.y[1] - k.y[0] < 1200 ? 1.5 : 1) * ((S.nb || {})[k.k] ? .5 : 1) * (S.fd.some(f => FIND[f.k].art === k.art) ? .4 : 1)); const O = P.filter(p => p >= DB.NP || S.P[p].o === n), p = pick(S, O.length && O.length < P.length && chance(S, .7) ? O : P);
  S.fd.push({ id: S.fi = (S.fi || 0) + 1, k: k.k, p, t: S.turn }); (S.fl = S.fl || {})[k.k] = S.turn; S.fn = S.turn + (S.turn < 16 ? 1 : 2) + rint(S, 3); news(G, 'find', `${DB.node(p).n}에서 들려온 이야기: ${k.ko}`, 0, { p: homeOf(G, n, k, p), n, ic: k.ic });
}
// every ten kinds in the notebook bring a little more culture for good
function honour(G, n, m) { const o = (G.S.N[n].mods || []).find(x => x.k === 'finds'); if (o && o.t > 5000 && Math.round(o.e.cult * 100) === m) return; addMod(G, n, 'finds', '발견의 기록', { cult: m / 100 }, 9999); }

// ---------------------------------------------------------------- for the map and the screens
const alive = (G, f) => { const k = FIND[f.k]; return k && G.S.turn - f.t < FIND_STAY && homeOf(G, G.S.me, k, f.p) >= 0; };
export function findList(G) { const { S } = G; if (!(S.me >= 0) || !S.N[S.me]?.alive) return []; return (S.fd || []).filter(f => alive(G, f)).map(f => ({ id: f.id, k: f.k, p: f.p, ko: FIND[f.k].ko, ic: FIND[f.k].ic, left: FIND_STAY - (S.turn - f.t) })); }
const BASE = { gold: c => Math.max(12, c.ec?.rev || 0), mat: c => Math.max(5, c.ec?.mat || 0), cult: c => c.cu };
/* a gift is never smaller than one coin, one load or one point of culture */
const atLeast = (G, n, f) => { const b = BASE[f[0]]; if (!b) return f; const v = b(G.C.N[n]); return v > 0 && Math.abs(f[1] * v) < 1 ? [f[0], Math.sign(f[1]) / v] : f; };
/* a village matter is no longer counted in shares of a modern state's income */
const modest = (G, f) => f[0] === 'gold' && G.S.year > 1900 ? ['gold', modernSum(G.S.year, f[1])] : f;
const effOf = (G, n, o) => o.e.map(f => atLeast(G, n, modest(G, f)));
const lack = (G, n, E) => { const q = G.S.N[n], c = G.C.N[n]; for (const [k, a] of E) { if (!(a < 0)) continue; if (k === 'gold' && q.gold < -a * BASE.gold(c)) return '돈이 모자랍니다.'; if (k === 'mat' && q.mat < -a * BASE.mat(c)) return '자재가 모자랍니다.'; if (k === 'food' && q.food < -a) return '비축 식량이 모자랍니다.'; } return ''; };
const dict = (G, n, k, p) => { const h = homeOf(G, n, k, p); return { ...words(G, n, { p: p < G.DB.NP ? p : h }), 바다: G.DB.node(p).n }; };
// f: an entry of findList or of S.fd
export function findText(G, f) {
  const n = G.S.me, k = FIND[f?.k]; if (!k || !(n >= 0) || homeOf(G, n, k, f.p) < 0) return null; const w = dict(G, n, k, f.p), x = { p: homeOf(G, n, k, f.p), nb: -1, rv: -1 };
  return { title: k.ko, ic: k.ic, art: k.art, d: fill(k.d, w), o: k.o.map(o => { const E = effOf(G, n, o), why = lack(G, n, E); return { t: fill(o.t, w), eff: E.map(e => effText(G, n, e, x)).filter(Boolean), ok: !why, ...(why ? { why } : {}) }; }) };
}
export function takeFind(G, n, id, opt = 0) {
  const { S } = G; if (n !== S.me) return no('다른 나라의 이야기입니다.'); const j = (S.fd || []).findIndex(f => f.id === id), f = j < 0 ? null : S.fd[j]; if (!f || !alive(G, f)) return no('이미 지나간 이야기입니다.'); const k = FIND[f.k], o = Number.isInteger(opt) ? k.o[opt] : null; if (!o) return no('대답을 골라 주세요.'); const E = effOf(G, n, o), why = lack(G, n, E); if (why) return no(why);
  const h = homeOf(G, n, k, f.p), x = { p: h, nb: -1, rv: -1 }, eff = E.map(e => effText(G, n, e, x)).filter(Boolean), r = fill(o.r, dict(G, n, k, f.p)); S.fd.splice(j, 1); for (const e of E) apply(G, n, e, x); const nb = S.nb = S.nb || {}, first = !nb[k.k]; let hon = 0; if (first) { nb[k.k] = [S.turn, f.p, S.year]; const c = Object.keys(nb).length; if (c % FIND_HONOUR === 0) { hon = c; honour(G, n, c / FIND_HONOUR); news(G, 'find', `발견의 기록에 이야기 ${c}가지가 모였습니다. 우리 문화가 더 풍성해집니다.`, 1, { n, ic: 'book' }); } }
  sync(G); if (S.N[n].alive) { refreshNation(G, n); calc(G, n); } return { ok: true, r, eff, first, honour: hon };
}

// ---------------------------------------------------------------- the notebook
const HINT = k => { const w = k.where, t = w.ter || []; return w.sea ? '가까운 바다에서' : w.coast ? '바닷가에서' : w.big ? '큰 도시에서' : w.hilly || w.mt ? '산과 고개에서' : w.riv ? '강가에서' : w.dry || t.length && t.every(x => x === 'desert') ? '메마른 땅에서' : t.length && t.every(x => ['forest', 'jungle', 'taiga'].includes(x)) ? '숲에서' : local(k) ? '먼 고을에서' : '어디에서나'; };
// the age under which a kind stands in the notebook; -1 = at home in nearly every age
const ageOf = k => { const a = eraAt(k.y[0]), b = eraAt(k.y[1]); return b - a >= 5 ? -1 : a; };
export function noteBook(G) {
  const { S, DB } = G, nb = S.nb || {}, A = [-1, ...ERAS.map((e, i) => i)].map(era => ({ era, ko: era < 0 ? '여러 시대' : `${ERAS[era].ko} 시대`, list: [] })); let found = 0;
  for (const k of FINDS) { const x = nb[k.k]; if (x) found++; A[clamp(ageOf(k), -1, 7) + 1].list.push(x ? { k: k.k, ko: k.ko, ic: k.ic, art: k.art, found: true, turn: x[0], p: x[1], year: x[2], place: DB.node(x[1])?.n || '' } : { k: k.k, ko: '아직 모르는 이야기', ic: k.ic, found: false, hint: HINT(k) }); }
  const ages = A.filter(a => a.list.length).map(a => ({ ...a, found: a.list.filter(x => x.found).length, total: a.list.length })); return { found, total: FINDS.length, next: FIND_HONOUR - found % FIND_HONOUR, honour: Math.floor(found / FIND_HONOUR), ages };
}
