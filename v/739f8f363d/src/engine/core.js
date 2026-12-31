// The heart of the engine: game object, caches, effect totals, and the few functions through which ownership,
// relations and people change. Every module works on G = { DB, S, C }:
//   DB static data (never changes), S the saved state (plain JSON), C caches (can always be rebuilt from S).
import { ERAS, POLITY, TRAITS, EFFECTS, TRACK_KEYS, ESTATE_KEYS } from '../data/rules.js';
import { clamp } from '../core/util.js';
import { eraAt, stepAt } from './db.js'; import { today } from './names.js';

export const TI = Object.fromEntries(TRACK_KEYS.map((k, i) => [k, i])); // track key -> index into province.b
export const relKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
const nKey = (a, b) => a < b ? a * 4096 + b : b * 4096 + a; // the same pair as a number, for the fast lookup in C.rel

// ---------------------------------------------------------------- tables made once from the static data
// flat neighbour lists (much faster than lists of lists) and the distances between two nodes, remembered as soon as somebody asked for them
export function tables(DB) {
  if (DB.fast) return DB.fast; const flat = L => { const at = new Int32Array(L.length + 1); let k = 0; L.forEach((l, i) => { at[i] = k; k += l.length; }); at[L.length] = k; const to = new Int32Array(k); k = 0; for (const l of L) for (const e of l) to[k++] = typeof e === 'number' ? e : e[0]; return { at, to }; };
  const back = Array.from({ length: DB.NP }, () => []); DB.P.forEach((p, i) => { for (const [r] of p.adj) back[r].push(i); }); const NN = DB.NN, rad = Math.PI / 180, lat = new Float64Array(NN), lon = new Float64Array(NN), cos = new Float64Array(NN); for (let i = 0; i < NN; i++) { const w = DB.node(i); lat[i] = w.lat; lon[i] = w.lon; cos[i] = Math.cos(w.lat * rad); }
  const far = (a, b) => { const x = Math.sin((lat[b] - lat[a]) * rad / 2) ** 2 + cos[a] * cos[b] * Math.sin((lon[b] - lon[a]) * rad / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(x))); };
  /* the first node gets a row of its own, so ask with the capital first */
  const rows = new Array(NN).fill(null), row = a => rows[a] || (rows[a] = new Float64Array(NN).fill(-1)); DB.dist = (a, b) => { let r = rows[a]; if (r === null) { r = rows[b]; if (r !== null) { const t = a; a = b; b = t; } else r = row(a); } const v = r[b]; return v >= 0 ? v : r[b] = far(a, b); };
  /* values of the year: every nation asks for the same ones */
  const same = f => { let y0 = NaN, v = 0; return y => y === y0 ? v : (v = f(y0 = y)); }, mul = DB.refMul, M = {}; DB.refIncome = same(DB.refIncome); DB.refPop = same(DB.refPop); DB.refMul = (key, y) => (M[key] || (M[key] = same(y => mul(key, y))))(y);
  return DB.fast = { row, adj: flat(DB.P.map(p => p.adj)), back: flat(back) };
}
export function makeGame(DB, S) { const G = { DB, S, C: {}, fx: [] }; rebuild(G); return G; }
// fx: short-lived things for the renderer (battles, moves, captures). Never saved. Always push plain objects {k, ...}.
export const fx = (G, o) => { if (G.fx.length < 4000) G.fx.push(o); return o; };

// ---------------------------------------------------------------- caches
export function rebuild(G) {
  const { DB, S } = G; tables(DB); const C = G.C = { N: [], ow: new Int16Array(DB.NP).fill(-1), ct: new Int16Array(DB.NP).fill(-1), rel: relMap(G.S), at: Array.from({ length: DB.NN }, () => []), atU: [], sup: [], tech: [], opin: new Map() };
  S.N.forEach((n, i) => { C.tech[i] = new Set(n.tech); C.N[i] = emptyCache(); });
  index(G);
  for (let i = 0; i < S.N.length; i++) if (S.N[i].alive) refreshNation(G, i);
}
// lists that depend on ownership, control, corps positions, wars and vassalage
export function emptyCache() { return { provs: [], ctrl: [], corps: [], vassals: [], border: new Map(), enemies: new Set(), m: {}, era: 0, lvl: 0, pop: 0, gdp: 0, mil: 0, over: 0, admCap: 1, admUse: 0, coast: 0, nk: 0, acr: null, mA: undefined, mT: undefined, mm: undefined, minor: undefined, learn: undefined, cultL: undefined, urban: undefined, tradeL: undefined, lux: undefined, stra: undefined, pc: undefined, own: undefined, men: undefined, navN: undefined, manCap: undefined, ec: undefined, rp: undefined, cu: undefined, pw: undefined, rank: undefined, con: undefined, conT: undefined, homeT: undefined, home: undefined, homeN: undefined }; } // every field is named here so that all nations have the same shape
// the nations that live round the same waters without sharing a land border: neighbours to anyone with ships
// how far from home (km) the people of each age think of conquest over the sea, and how far a land lies from the nearest one we own
export const REACH = [420, 450, 550, 900, 1400, 2000, 2600, 3200];
export const gapTo = (G, n, p) => { let m = 2e4; for (const q of G.C.N[n].provs) { const d = G.DB.dist(q, p); if (d < m) m = d; } return m; };
export function across(G, n) { const { DB, S, C } = G, c = C.N[n]; if (c.acr) return c.acr; const Z = new Set(), N = new Set(); for (const p of c.provs) for (const [z] of DB.P[p].sea) if (DB.node(z).kind !== 'x') Z.add(z); for (const z of Z) for (const p of DB.node(z).land) { const o = S.P[p].o; if (o >= 0 && o !== n && !c.border.has(o)) N.add(o); } return c.acr = N; }
// all: a change of ownership that sync has not seen yet is done with as well
export function index(G, all = false) { if (all) G.C.dirty = false;
  const { DB, S, C } = G; const N = C.N, P = S.P, NP = DB.NP, { adj, back } = DB.fast, ow = C.ow, ct = C.ct; while (N.length < S.N.length) { const i = N.length; C.tech[i] = new Set(S.N[i].tech); N.push(emptyCache()); }
  /* land: only the nations are counted again whose land, or whose neighbours' land, changed since the last time (ow and ct remember it). Lists are replaced, never changed: somebody may still be walking through the old one */
  let L = null, B = null, T = null; for (let p = 0; p < NP; p++) { const q = P[p], o = q.o, c = q.c, o0 = ow[p], c0 = ct[p]; if (o !== o0) { if (!L) { L = new Set(); B = new Set(); } if (o0 >= 0) L.add(o0); if (o >= 0) L.add(o); for (let e = back.at[p]; e < back.at[p + 1]; e++) { const b = P[back.to[e]].o; if (b >= 0) B.add(b); } ow[p] = o; } if (c !== c0) { if (!T) T = new Set(); if (c0 >= 0) T.add(c0); if (c >= 0) T.add(c); ct[p] = c; } }
  if (L) { for (const n of L) { const c = N[n]; c.provs = []; c.coast = 0; B.add(n); } for (let p = 0; p < NP; p++) { const o = ow[p]; if (o >= 0 && L.has(o)) { N[o].provs.push(p); if (DB.P[p].sea.length) N[o].coast++; } } for (const a of B) { const M = new Map(); for (const p of N[a].provs) for (let e = adj.at[p]; e < adj.at[p + 1]; e++) { const b = ow[adj.to[e]]; if (b >= 0 && b !== a) M.set(b, (M.get(b) || 0) + 1); } N[a].border = M; } }
  if (T) { for (const n of T) N[n].ctrl = []; for (let p = 0; p < NP; p++) { const o = ct[p]; if (o >= 0 && T.has(o)) N[o].ctrl.push(p); } }
  /* armies, dependencies and wars: always */
  for (const c of N) { c.nk = 0; if (c.vassals.length) c.vassals = []; if (c.enemies.size) c.enemies = new Set(); c.acr = null; }
  /* atU: the nodes where an army may stand; whoever pushes to C.at adds the node there. A nation whose armies did not change keeps its list */
  const U = C.atU; for (let i = 0; i < U.length; i++) C.at[U[i]].length = 0; U.length = 0;
  for (const id in S.K) { const k = S.K[id], i = k.id, l = C.at[k.at], c = N[k.o]; if (l.length === 0) U.push(k.at); l.push(i); if (c.corps[c.nk] !== i) c.corps = c.corps.slice(0, c.nk).concat(i); c.nk++; }
  for (const c of N) if (c.corps.length !== c.nk) c.corps = c.corps.slice(0, c.nk);
  for (let i = 0; i < S.N.length; i++) { const n = S.N[i]; if (n.alive && n.vas >= 0) N[n.vas].vassals.push(i); }
  for (const w of S.W) for (const a of w.a) for (const d of w.d) { N[a].enemies.add(d); N[d].enemies.add(a); }
  C.sup = []; C.opin.clear();
}
// effect totals and level of one nation. Call after techs, laws, rulers, wonders or temporary modifiers change.
export function refreshNation(G, n) {
  const { DB, S, C } = G, q = S.N[n], c = C.N[n], T0 = C.tech[n], T = T0 && T0.src === q.tech && T0.size === q.tech.length ? T0 : (C.tech[n] = new Set(q.tech)); T.src = q.tech;
  if (T.lvn !== T.size) { const per = new Array(8).fill(0); for (const id of T) per[DB.tech[id].era]++; T.lvn = T.size; T.lvl = per.reduce((s, v) => s + v / 15, 0); T.era = 0; for (let e = 0; e < 8; e++) if (per[e] >= 7) T.era = e; } c.lvl = T.lvl; c.era = T.era;
  c.m = effectTotals(G, n);
}
// Technologies multiply with each other; everything else adds up, then both are combined.
// herders on the open plains: every grown man owns a horse and a bow
const NOMAD = new Set(['steppe', 'desert', 'tundra', 'taiga', 'savanna']);
export const isNomadic = (G, p) => { const c = G.DB.K.CULTURES[G.S.P[p].cu]; return !!c && (c.style === 'steppe' || c.group === 'steppe' || c.group === 'turk') && NOMAD.has(G.DB.P[p].ter); };
export function riders(G, n) { if (G.C.N[n].era >= 4 || G.DB.K.CULTURES[G.S.N[n].cu]?.style !== 'steppe') return 0; let a = 0, b = 0; for (const p of G.C.N[n].provs) { const v = G.S.P[p].pop; b += v; if (isNomadic(G, p)) a += v; } return b ? Math.min(1, 2.5 * a / b) : 0; }
// The result of a '%' effect is a fraction: use (1 + m.farm). '+' effects are plain sums.
export function effectParts(G, n) { // [[source name, effects], ...] without technologies
  const { DB, S } = G, q = S.N[n], out = [];
  for (const a in POLITY) { const o = POLITY[a].options[q.pol[a]]; if (o) out.push([o.ko, o.eff]); }
  const def = DB.nations[q.k]; if (def && def.trait) out.push([def.trait.n, def.trait.eff]);
  const r = S.H[q.rul]; if (r) { for (const t of r.tr) if (TRAITS[t]) out.push([r.n + ' (' + TRAITS[t].ko + ')', TRAITS[t].eff]); if (r.ab) out.push([r.ab.n, r.ab.eff]); }
  POSTS.forEach((post, i) => { const h = S.H[q.cab[i]]; if (h) { const e = {}; for (const k in post.eff) e[k] = post.eff[k] * h.sk[post.skill]; if (h.ab) for (const k in h.ab.eff) e[k] = (e[k] || 0) + h.ab.eff[k] * (MIL_EFF.has(k) ? .5 : 1); out.push([post.ko + ' ' + h.n, e]); } });
  for (const p of (G.C.N[n].provs)) for (const w of S.P[p].wo || []) { const x = DB.wonder[w]; if (x) out.push([x.n, x.eff]); }
  { const s = Math.round(riders(G, n) * 20) / 20; if (s > .1) out.push(['말 위의 백성', { upkeep: -.5 * s, recruit: -.45 * s, move: .3 * s }]); }
  for (const m of q.mods) out.push([m.n, m.e]);
  for (const m of S.wm || []) out.push([m.n, m.e]);
  return out;
}
export function effectTotals(G, n) {
  const { DB, C } = G; let T = C.tech[n].sum; if (!T || T.n !== C.tech[n].size) { const mul = new Float64Array(EK.length).fill(1), add = new Float64Array(EK.length);
  for (const id of C.tech[n]) { const e = DB.tech[id].eff; for (const k in e) { const i = EI[k]; if (PCT[i]) mul[i] *= 1 + e[k]; else add[i] += e[k]; } }
  T = C.tech[n].sum = { n: C.tech[n].size, mul, add }; } // the technologies are only added up again when a new one is learnt
  const { mul } = T, A = SUM; A.set(T.add); addParts(G, n, A);
  const c = C.N[n], B = c.mA; if (B && c.mT === T && c.mm === c.m) { let i = 0; while (i < A.length && A[i] === B[i]) i++; if (i === A.length) return c.m; } /* nothing changed since the last time */
  const m = { ...ZERO }; for (let i = 0; i < A.length; i++) m[EK[i]] = PCT[i] ? Math.max(.05, mul[i] * Math.max(.1, 1 + A[i])) - 1 : A[i];
  if (B) B.set(A); else c.mA = A.slice(); c.mT = T; c.mm = m; return m;
}
// the same sources in the same order as effectParts, only added up at once
const EK = Object.keys(EFFECTS), EI = Object.fromEntries(EK.map((k, i) => [k, i])), PCT = EK.map(k => EFFECTS[k][1] === '%'), ZERO = Object.fromEntries(EK.map(k => [k, 0])), SUM = new Float64Array(EK.length), flat = e => { const L = Object.keys(e).filter(k => k in EI); return { i: L.map(k => EI[k]), v: L.map(k => e[k]) }; };
let PA = null, TA = null; // the effects of institutions and characters as short lists of numbers
const plus = (A, e) => { for (const k in e) { const i = EI[k]; if (i !== undefined) A[i] += e[k]; } };
const num = (A, f) => { const I = f.i, V = f.v; for (let j = 0; j < I.length; j++) A[I[j]] += V[j]; };
function addParts(G, n, A) {
  const { DB, S } = G, q = S.N[n]; if (!PA) { PA = Object.keys(POLITY).map(a => [a, Object.fromEntries(Object.entries(POLITY[a].options).map(([k, o]) => [k, flat(o.eff)]))]); TA = Object.fromEntries(Object.entries(TRAITS).map(([k, t]) => [k, flat(t.eff)])); } for (let j = 0; j < PA.length; j++) { const o = PA[j][1][q.pol[PA[j][0]]]; if (o) num(A, o); }
  const def = DB.nations[q.k]; if (def && def.trait) plus(A, def.trait.eff); const r = S.H[q.rul]; if (r) { for (const t of r.tr) if (TA[t]) num(A, TA[t]); if (r.ab) plus(A, r.ab.eff); }
  for (let j = 0; j < POSTS.length; j++) { const h = S.H[q.cab[j]]; if (!h) continue; const pe = POSTS[j].eff, sk = h.sk[POSTS[j].skill], ab = h.ab && h.ab.eff; for (const k in pe) { let v = pe[k] * sk; if (ab && k in ab) v = (v || 0) + ab[k] * (MIL_EFF.has(k) ? .5 : 1); A[EI[k]] += v; } if (ab) for (const k in ab) if (!(k in pe) && k in EI) A[EI[k]] += ab[k] * (MIL_EFF.has(k) ? .5 : 1); }
  for (const p of G.C.N[n].provs) { const W = S.P[p].wo; if (W && W.length) for (const w of W) { const x = DB.wonder[w]; if (x) plus(A, x.eff); } }
  const s = Math.round(riders(G, n) * 20) / 20; if (s > .1) { A[EI.upkeep] += -.5 * s; A[EI.recruit] += -.45 * s; A[EI.move] += .3 * s; }
  for (const m of q.mods) plus(A, m.e); for (const m of S.wm || []) plus(A, m.e);
}
// the posts at court; each point of the person's skill gives the listed effect
export const POSTS = [
  { key: 'minister', ko: '재상', skill: 0, eff: { admin: .02, tax: .01, corr: -.4 }, desc: '행정력과 세입을 돌봅니다.' },
  { key: 'marshal',  ko: '대장군', skill: 1, eff: { morale: .01, org: .02, recruit: -.01 }, desc: '군대의 사기와 회복을 돌봅니다.' },
  { key: 'envoy',    ko: '외무대신', skill: 2, eff: { dipl: .8, infl: .02 }, desc: '다른 나라의 호감과 영향력을 돌봅니다.' },
  { key: 'scholar',  ko: '대학사', skill: 3, eff: { res: .015, cult: .01 }, desc: '연구와 문화를 돌봅니다.' },
  { key: 'adviser1', ko: '고문', skill: 0, eff: {}, desc: '인물의 고유 능력만 나라 전체에 적용됩니다.' },
  { key: 'adviser2', ko: '고문', skill: 0, eff: {}, desc: '인물의 고유 능력만 나라 전체에 적용됩니다.' },
];
// at court a person's own ability works for the whole nation; military abilities only at half strength
const MIL_EFF = new Set(['atk', 'dfn', 'inf', 'mob', 'rng', 'eng', 'air', 'msl', 'nav', 'siege', 'morale', 'supply', 'move', 'amph', 'org', 'fort', 'reinf']);

// everybody who belongs to nation n, in the order of S.H. The lists per nation stay valid: newcomers are found by their number, the dead and the departed are filtered out;
// whoever gives a person to another nation (h.nat = ...) has to call natMoved(G)
export const natMoved = G => { G.C.ppl = null; };
export function peopleOf(G, n) {
  const { S, C } = G; let I = C.ppl; if (!I || I.H !== S.H) { I = C.ppl = { H: S.H, nh: 0, by: new Map() }; for (const id in S.H) { const h = S.H[id], L = I.by.get(h.nat); if (L) L.push(h); else I.by.set(h.nat, [h]); } I.nh = S.nh; }
  for (; I.nh < S.nh; I.nh++) { const h = S.H[I.nh]; if (!h) continue; const L = I.by.get(h.nat); if (L) L.push(h); else I.by.set(h.nat, [h]); }
  const L = I.by.get(n); if (!L) return []; let k = 0; for (let i = 0; i < L.length; i++) { const h = L[i]; if (S.H[h.id] === h && h.nat === n) L[k++] = h; } L.length = k; return L.slice();
}

// ---------------------------------------------------------------- questions everybody asks
export const has = (G, n, tech) => !tech || G.C.tech[n].has(tech);
export const dtOf = G => stepAt(G.S.year);
// Wars and treaties are counted in turns, but one turn can hold decades: in the early ages they last fewer turns.
export const span = (G, t) => { const d = dtOf(G); return Math.max(2, Math.round(t * (d >= 30 ? .2 : d >= 12 ? .28 : d >= 4 ? .6 : 1))); };
export const eraOf = G => eraAt(G.S.year);
export const alive = G => G.S.N.map((n, i) => i).filter(i => G.S.N[i].alive);
export const atWar = (G, a, b) => a !== b && G.C.N[a]?.enemies.has(b);
export const isAtWar = (G, n) => G.C.N[n].enemies.size > 0;
export const treaty = (G, a, b, kind) => { const r = G.C.rel.get(nKey(a, b)); if (r === undefined || r.t === undefined) return false; const u = r.t[kind]; return u !== undefined && (u === 1 || u > G.S.turn); };
export function relMap(S) { const M = new Map(); M.by = new Map(); for (const k in S.R) { const i = k.indexOf('-'), a = +k.slice(0, i), b = +k.slice(i + 1); M.set(nKey(a, b), S.R[k]); pair(M, a, b); } return M; }
const pair = (M, a, b) => { for (let i = 0; i < 2; i++) { const L = M.by.get(a); if (L) L.push(b); else M.by.set(a, [b]); const t = a; a = b; b = t; } };
// the nations that n has any history with (in no special order)
export const partners = (G, n) => G.C.rel.by.get(n) || [];
// how many turns of food the granaries hold
export const granary = (G, n) => 1 + .12 * Math.max(0, G.C.N[n].era) + (has(G, n, 'pottery') ? .3 : 0);
export const overlord = (G, n) => G.S.N[n].vas;
export const sameBloc = (G, a, b) => a === b || a >= 0 && b >= 0 && (G.S.N[a].vas === b || G.S.N[b].vas === a || (G.S.N[a].vas >= 0 && G.S.N[a].vas === G.S.N[b].vas) || treaty(G, a, b, 'ally'));
// may a corps of n stand in province p without a war?
export function canEnter(G, n, node) { if (node >= G.DB.NP) return true; const q = G.S.P[node]; if (q.c < 0) return true; return q.c === n || atWar(G, n, q.c) || sameBloc(G, n, q.c) || treaty(G, n, q.c, 'pass'); }
export const maxTier = (G, n, track) => { const t = G.DB.R.TRACKS[track].tiers; let k = 0; for (let i = 0; i < 8; i++) if (G.C.tech[n].has(t[i][1])) k = i + 1; return k; };
export const regime = (G, n) => POLITY.power.options[G.S.N[n].pol.power].reg;
export const provValue = (G, p) => { const q = G.S.P[p]; return 1 + Math.sqrt(q.pop) * .22 * (1 + sum10(q.b) * .03) + (q.wo ? q.wo.length * 4 : 0) + G.DB.P[p].res.length * .8; };
const sum10 = b => { let s = 0; for (const v of b) s += v; return s; };

// ---------------------------------------------------------------- the only ways the map changes
// how: 'conquest' | 'treaty' | 'colony' | 'revolt' | 'inherit' | 'setup'
export function setOwner(G, p, n, how = 'treaty') {
  const { DB, S } = G, q = S.P[p], old = q.o; if (old === n && q.c === n) return;
  q.o = n; q.c = n; q.sg = null; q.co = null; if (old !== n) q.q = null;
  if (how !== 'setup' && old !== n && n >= 0) {
    const core = q.core.includes(n); q.ig = core ? 65 : how === 'colony' ? 35 : how === 'inherit' ? 45 : how === 'revolt' ? 60 : 12; q.as = 0; q.rb = 0;
    q.un = clamp(how === 'conquest' || how === 'treaty' ? 45 : 12, 0, 100); if (old >= 0 && !q.core.includes(old) && (G.S.P[p].cu === S.N[old].cu)) q.core.push(old); if (how === 'colony' || how === 'revolt') if (!core) q.core.push(n);
  }
  S.hist.own.push(S.turn, p, n); fx(G, { k: 'own', p, n, old, how });
  if (old >= 0 && old !== n && S.N[old].cap === p) { S.N[old].cap = -1; } // the caller or checkNations finds a new capital
  G.C.dirty = true;
}
export function setCtrl(G, p, n) { const q = G.S.P[p]; if (q.c === n) return; const old = q.c; q.c = n; q.sg = null; if (q.gz) delete q.gz; fx(G, { k: 'ctrl', p, n, old }); G.C.dirty = true; G.C.sup = []; }
// recompute lists if ownership changed since the last call. Cheap when nothing changed.
export function sync(G) { if (G.C.dirty) { G.C.dirty = false; index(G); } }

// ---------------------------------------------------------------- news and chronicle
// news: what the player reads this turn. sev 0 routine, 1 notable, 2 important (stops automatic turns).
// o: {p: province to show, n: nation concerned, h: person, ic: icon key}
export function news(G, kind, text, sev = 0, o = {}) { if (G.S.news.length < 400) G.S.news.push({ k: kind, x: today(G, text), sev, ...o }); }
// chronicle: kept forever. big = shown in the world history as well
export function chron(G, kind, n, text, o = {}) { const { S } = G; S.hist.chron.push({ t: S.turn, y: S.year, k: kind, n, x: text, ...o }); if (S.hist.chron.length > 6000) S.hist.chron.splice(0, 500); }
export const knows = (G, n) => G.S.me < 0 || n === G.S.me || !!G.S.met[n]; // has the player met this nation?
export function addMod(G, n, key, name, eff, turns) { const q = G.S.N[n]; q.mods = q.mods.filter(m => m.k !== key); q.mods.push({ k: key, n: name, e: eff, t: turns }); refreshNation(G, n); }
export function addOpinion(G, a, b, v) { const r = relation(G, a, b); r.op = clamp((r.op || 0) + v, -200, 200); G.C.opin.clear(); }
export const relOf = (G, a, b) => G.C.rel.get(nKey(a, b)); // the relation if there is one already, without making it
export function relation(G, a, b) { const nk = nKey(a, b); let r = G.C.rel.get(nk); if (!r) { const k = relKey(a, b); r = G.S.R[k] || (G.S.R[k] = { op: 0, t: {} }); G.C.rel.set(nk, r); pair(G.C.rel, a, b); } return r; }
export { eraAt, stepAt, ESTATE_KEYS };
