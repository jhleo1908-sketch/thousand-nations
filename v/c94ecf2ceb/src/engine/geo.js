// Movement, distance, supply and sight on the graph of provinces (0..NP-1) and sea zones (NP..NN-1).
import { ERAS } from '../data/rules.js';
import { clamp } from '../core/util.js';
import { stepAt } from './db.js';
import { canEnter, atWar, has, sameBloc, treaty, riders, TI } from './core.js';
const GRASS = new Set(['steppe', 'plain', 'desert', 'savanna']); // herds live off this land

export const TERRAIN = { // move cost, defence bonus, habitability (how willingly people settle), Korean name
  plain: { ko: '평원', mv: 1, df: 0, hab: 1 }, steppe: { ko: '초원', mv: 1, df: 0, hab: .8 }, savanna: { ko: '사바나', mv: 1.1, df: 0, hab: .75 }, forest: { ko: '숲', mv: 1.3, df: .12, hab: .85 }, hill: { ko: '구릉', mv: 1.35, df: .2, hab: .85 },
  mountain: { ko: '산악', mv: 2, df: .4, hab: .5 }, desert: { ko: '사막', mv: 1.6, df: .05, hab: .3 }, jungle: { ko: '밀림', mv: 1.8, df: .25, hab: .4 }, taiga: { ko: '침엽수림', mv: 1.6, df: .15, hab: .35 }, tundra: { ko: '툰드라', mv: 1.9, df: .1, hab: .15 }, ice: { ko: '빙하', mv: 3, df: .3, hab: .02 },
};
const SEA_TECH = { c: 'boat', o: 'compass', x: 'caravel' };
export const canalOpen = (G, key) => { if (key === 'suez') return anyWonder(G, 'suez') || G.S.year >= 1869 && G.S.scen !== 'dawn' || G.S.year >= 1950; if (key === 'panama') return anyWonder(G, 'panama') || G.S.year >= 1914 && G.S.scen !== 'dawn' || G.S.year >= 1960; return true; };
const anyWonder = (G, part) => (G.S.wonders || []).some(w => w[0].includes(part));
export const canSail = (G, n, z) => has(G, n, SEA_TECH[G.DB.node(z).kind]);

// cost for nation n to step from a to b. Infinity when impossible. land: true for armies, false for fleets
export function stepCost(G, n, a, b, kind, land) {
  const { DB, S } = G;
  if (b >= DB.NP) { // to sea
    if (!canSail(G, n, b)) return Infinity; if (kind && kind.canal && !canalOpen(G, kind.canal)) return Infinity;
    if (a < DB.NP) { if (land && S.P[a].b[TI.port] < 1 && !has(G, n, 'shipbuilding')) return Infinity; return land ? (n === S.me ? SAIL.off : 1.2) : .5; } // embarking / leaving port. The armies of the player cross a narrow sea in one go; armies that come over the sea against the player are seen one turn before
    return land ? (n === S.me ? SAIL.on : .8) : 1;
  }
  if (!land) return Infinity; // fleets stay at sea; a port is reached from the neighbouring sea zone
  const p = DB.P[b], q = S.P[b], t = TERRAIN[p.ter]; const far = a < DB.NP ? clamp(DB.dist(a, b) / 320, .5, 2.6) : 1;
  let c = t.mv * (.45 + .55 * far); const mine = q.c === n || (q.c >= 0 && sameBloc(G, n, q.c)); const road = Math.min(q.b[TI.road], a < DB.NP ? S.P[a].b[TI.road] : 9);
  if (mine) c /= 1 + .2 * road; else if (q.c >= 0) c *= 1.2 / (1 + .08 * road);
  if (kind === 1 && road < 2) c += .25; if (kind === 2) { if (!has(G, n, 'boat')) return Infinity; c += .8; } if (a >= DB.NP) c = n === S.me ? SAIL.land : Math.max(c, 1.2); // landing
  return Math.max(.12, c);
}
// can a corps of n be in node b at all (ignoring enemies there)?
export const passable = (G, n, b) => b >= G.DB.NP ? canSail(G, n, b) : canEnter(G, n, b);

// binary heap
class Heap {
  constructor() { this.v = new Float64Array(4096); this.k = new Int32Array(4096); this.size = 0; }
  push(c, i) { if (this.size === this.v.length) { const v = new Float64Array(2 * this.size), k = new Int32Array(2 * this.size); v.set(this.v); k.set(this.k); this.v = v; this.k = k; } const v = this.v, k = this.k; let p = this.size++; while (p > 0) { const q = (p - 1) >> 1; if (v[q] <= c) break; v[p] = v[q]; k[p] = k[q]; p = q; } v[p] = c; k[p] = i; }
  pop() { const v = this.v, k = this.k, r = k[0], n = --this.size, c = v[n], i = k[n]; if (n) { let p = 0; for (;;) { let q = 2 * p + 1; if (q >= n) break; if (q + 1 < n && v[q + 1] < v[q]) q++; if (v[q] >= c) break; v[p] = v[q]; k[p] = k[q]; p = q; } v[p] = c; k[p] = i; } return r; }
}
export function enemyCorpsAt(G, n, node) { const L = G.C.at[node]; if (!L.length) return false; const E = G.C.N[n]?.enemies; if (!E || !E.size) return false; const K = G.S.K; for (let i = 0; i < L.length; i++) { const o = K[L[i]].o; if (o !== n && E.has(o)) return true; } return false; }

export const SAIL = { off: .6, on: .3, land: 1.2 }; // what a crossing costs an army of the player: going on board, every further water, landing
// The movement graph as flat lists: at[i]..at[i + 1] are the ways out of node i; to: target, kind: 0 land 1 river 2 strait 3 coast 4 sea, canal: its name, cost: land cost of the step before roads
const ROAD = TI.road, PORT = TI.port, KIND = { c: 0, o: 1, x: 2 }, SEA3 = ['c', 'o', 'x'];
export function ways(DB) {
  if (DB.ways) return DB.ways; const NN = DB.NN, NP = DB.NP, at = new Int32Array(NN + 1); let m = 0; for (let i = 0; i < NN; i++) { at[i] = m; m += DB.nb[i].length; } at[NN] = m; const to = new Int32Array(m), kind = new Int8Array(m), canal = new Array(m).fill(null), cost = new Float64Array(m), mv = new Float64Array(NP), water = new Int8Array(NN).fill(-1), grass = new Uint8Array(NP); m = 0;
  for (let p = 0; p < NP; p++) { mv[p] = TERRAIN[DB.P[p].ter].mv; grass[p] = GRASS.has(DB.P[p].ter) ? 1 : 0; } for (let z = NP; z < NN; z++) water[z] = KIND[DB.node(z).kind];
  for (let i = 0; i < NN; i++) for (const [j, k] of DB.nb[i]) { to[m] = j; if (typeof k === 'object' && k) canal[m] = k.canal; else kind[m] = k || 0; if (j < NP) { const far = i < NP ? clamp(DB.dist(i, j) / 320, .5, 2.6) : 1; cost[m] = mv[j] * (.45 + .55 * far); } m++; }
  return DB.ways = { at, to, kind, canal, cost, mv, water, grass, D: new Float64Array(NN), F: new Int32Array(NN), st: new Int32Array(NN), gen: 0, h: new Heap(), d: new Float32Array(NN), st2: new Int32Array(NN), gen2: 0, h2: new Heap() };
}
const sails = (G, n) => SEA3.map(k => has(G, n, SEA_TECH[k]));
// how nation n may use land held by the others: 0 like its own, 1 it may enter, 2 closed. -1: not looked at yet
const holds = (G, n, cls, o) => cls[o] = sameBloc(G, n, o) ? 0 : atWar(G, n, o) || treaty(G, n, o, 'pass') ? 1 : 2;
// everything that decides about the steps of one nation; the same rules as passable and stepCost
function walker(G, n, land) { const cls = new Int8Array(G.S.N.length).fill(-1); if (n >= 0) cls[n] = 0; return { G, n, land, mine: n >= 0 && n === G.S.me, cls, sail: sails(G, n), ship: has(G, n, 'shipbuilding'), boat: has(G, n, 'boat'), W: ways(G.DB), P: G.S.P, NP: G.DB.NP }; }
function step(w, e, i, j) { // cost of way e from i to j, or Infinity
  const W = w.W, P = w.P, NP = w.NP; if (j >= NP) { if (!w.sail[W.water[j]]) return Infinity; const c = W.canal[e]; if (c !== null && !canalOpen(w.G, c)) return Infinity; if (i < NP) { if (w.land && P[i].b[PORT] < 1 && !w.ship) return Infinity; return w.land ? (w.mine ? SAIL.off : 1.2) : .5; } return w.land ? (w.mine ? SAIL.on : .8) : 1; }
  if (!w.land) return Infinity; const q = P[j], o = q.c; let t = 0; if (o >= 0) { t = w.cls[o]; if (t < 0) t = holds(w.G, w.n, w.cls, o); if (t === 2) return Infinity; }
  const r1 = q.b[ROAD], r2 = i < NP ? P[i].b[ROAD] : 9, road = r1 < r2 ? r1 : r2, k = W.kind[e]; let c = W.cost[e]; if (o >= 0) { if (t === 0) c /= 1 + .2 * road; else c *= 1.2 / (1 + .08 * road); }
  if (k === 1 && road < 2) c += .25; if (k === 2) { if (!w.boat) return Infinity; c += .8; } if (i >= NP) c = w.mine ? SAIL.land : Math.max(c, 1.2); return Math.max(.12, c);
}

// Cheapest way for nation n from a to b. o: {land, max (stop beyond this cost), avoidEnemy, avoidSea, through(node) -> extra cost}
// Returns {path: [a, ..., b], cost} or null. Provinces with enemy corps can be the goal but are not walked through.
export function findPath(G, n, a, b, o = {}) {
  const { DB } = G, NP = DB.NP, land = o.land !== false, w = walker(G, n, land), { at, to, D, F, st, h } = w.W, g = w.W.gen += 2; h.size = 0; D[a] = 0; st[a] = g; h.push(0, a); const max = o.max ?? 60; /* st: g = reached, g + 1 = finished */
  while (h.size) { const i = h.pop(); if (st[i] === g + 1) continue; st[i] = g + 1; if (i === b) { const path = [b]; let x = b; while (x !== a) { x = F[x]; path.push(x); } return { path: path.reverse(), cost: D[b] }; }
    const d = D[i]; if (d > max) continue; if (i !== a && i < NP && land && enemyCorpsAt(G, n, i)) continue;
    for (let e = at[i]; e < at[i + 1]; e++) { const j = to[e]; if (st[j] === g + 1) continue; if (o.avoidSea && j >= NP) continue; let c = step(w, e, i, j); if (c === Infinity) continue; if (o.through) c += o.through(j); const nd = d + c; if (st[j] < g || nd < D[j]) { D[j] = nd; st[j] = g; F[j] = i; h.push(nd, j); } } }
  return null;
}
// every node a corps can reach this turn: Map node -> {cost, from}. A node with enemies can be entered (attacked) but not crossed.
export function reach(G, c) {
  const { DB } = G, NP = DB.NP, n = c.o, land = c.k === 'land', w = walker(G, n, land), { at, to, D, F, st, h } = w.W, g = w.W.gen += 2, a = c.at, mp = c.mp, short = mp < fullMove(G, c) - .01, order = []; h.size = 0; D[a] = 0; st[a] = g; h.push(0, a);
  while (h.size) { const i = h.pop(); if (st[i] === g + 1) continue; st[i] = g + 1; const d = D[i]; if (i !== a && ((i >= NP && land ? hostileFleet(G, n, i) : enemyCorpsAt(G, n, i)) || (i < NP && land && G.S.P[i].c >= 0 && atWar(G, n, G.S.P[i].c)))) continue; // entering enemy land ends the march
    if (d >= mp) continue; for (let e = at[i]; e < at[i + 1]; e++) { const j = to[e]; if (st[j] === g + 1) continue; const s = step(w, e, i, j); if (s === Infinity) continue; const nd = d + s; if (d > 0 && nd > mp + 1e-6) continue; /* the first step is always allowed with full movement */ if (d === 0 && nd > mp && short) continue; if (st[j] < g || nd < D[j]) { if (st[j] < g) order.push(j); D[j] = nd; st[j] = g; F[j] = i; h.push(nd, j); } } }
  const R = new Map(); for (const j of order) R.set(j, { cost: D[j], from: F[j] }); return R;
}
export function pathTo(R, at, to) { const p = [to]; let x = to, g = 0; while (R.get(x) && R.get(x).from !== at && g++ < 200) { x = R.get(x).from; p.push(x); } p.push(at); return p.reverse(); }
// movement points of a corps at the start of a turn
export function fullMove(G, c) { const { DB, C } = G; let m = 99; for (const u of c.u) m = Math.min(m, DB.unit[u[0]].mv); if (m === 99) m = 2; return (m + (c.k === 'land' ? C.N[c.o].m.move : C.N[c.o].m.move * .5)) * clamp(.9 + stepAt(G.S.year) / 15, 1, 2.3); } // a long turn holds a longer march

// number of steps (through land and sailable sea) between two nodes, up to max
export function hops(G, a, b, max = 40, n = -1) { if (a === b) return 0; let fr = [a]; const seen = new Set(fr); for (let d = 1; d <= max; d++) { const nx = []; for (const i of fr) for (const j of G.DB.near[i]) { if (seen.has(j)) continue; if (j === b) return d; if (n >= 0 && j >= G.DB.NP && !canSail(G, n, j)) continue; seen.add(j); nx.push(j); } if (!nx.length) break; fr = nx; } return Infinity; }

// ---------------------------------------------------------------- supply
// 0..1 for every node: how well nation n can feed an army there. Sources: the capital, good roads and ports.
// want: only these nodes matter; the search ends when they are done, and the unfinished field is not kept
export function supplyField(G, n, want = null) {
  const { DB, S, C } = G; if (C.sup[n]) return C.sup[n]; let left = -1; if (want) { want = new Set(want); left = want.size; } const NN = DB.NN, NP = DB.NP, F = new Float32Array(NN), q = S.N[n], m = C.N[n].m, W = ways(DB), { at, to, canal, mv, water, grass, d: D, st2: st, h2: h } = W, g = W.gen2 += 2, herd = riders(G, n) > .3, sail = sails(G, n), foes = C.N[n].enemies.size > 0; h.size = 0; // st: g = reached, g + 1 = finished
  const src = (p, c) => { if (st[p] < g || c < D[p]) { D[p] = c; st[p] = g; h.push(c, p); } };
  for (const p of C.N[n].ctrl) { const x = S.P[p]; if (x.o !== n && !sameBloc(G, n, x.o)) continue; if (p === q.cap) src(p, 0); else if (x.b[TI.road] >= 5 || x.b[TI.port] >= 5) src(p, .3); else if (x.b[TI.road] + x.b[TI.camp] + x.b[TI.port] * .5 >= 3) src(p, 1); else if (x.ig > 60 && x.pop > 60) src(p, 2.2); else if (herd && x.ig > 40 && grass[p]) src(p, 1.6); }
  for (const v of C.N[n].vassals) if (S.N[v].cap >= 0) src(S.N[v].cap, 1); const range = 7 * (1 + m.supply), ok = new Int8Array(S.N.length).fill(-1); // ok: cost class of land held by another nation: 0 friendly, 1 enemy, 2 closed
  const cls = o => { let v = ok[o]; if (v < 0) v = ok[o] = (sameBloc(G, n, o) || treaty(G, n, o, 'pass') ? 0 : atWar(G, n, o) ? 1 : 2); return v; }; const st0 = g + 1;
  while (h.size) { const i = h.pop(); if (st[i] === g + 1) continue; st[i] = g + 1; const d = D[i]; F[i] = clamp(1.25 - d / range, 0, 1); if (left > 0 && want.has(i) && --left === 0) return F; if (d > range * 1.25) continue;
    for (let e = at[i]; e < at[i + 1]; e++) { const j = to[e]; if (st[j] === st0) continue; let c; if (j >= NP) { if (!sail[water[j]] || (canal[e] !== null && !canalOpen(G, canal[e]))) continue; if (foes && C.at[j].length && hostileFleet(G, n, j)) continue; c = i < NP ? .8 : .55; } else { const x = S.P[j]; const t = x.c >= 0 && x.c !== n ? cls(x.c) : 0; if (t === 2) continue; c = t === 1 ? (herd ? 3.2 : 4.5) /* one province beyond the front */ : mv[j] * (x.c < 0 ? 2.2 : 1) / (1 + .18 * x.b[ROAD]); } const nd = d + c; if (st[j] < g || nd < D[j]) { D[j] = nd; st[j] = g; h.push(nd, j); } } }
  if (want) return F; return C.sup[n] = F;
}
export const hostileFleet = (G, n, z) => G.C.at[z].some(c => G.S.K[c].k === 'sea' && atWar(G, n, G.S.K[c].o)) && !G.C.at[z].some(c => G.S.K[c].k === 'sea' && G.S.K[c].o === n);

// ---------------------------------------------------------------- sight of the player's nation
// S.seen[node]: 0 unknown, 1 known (terrain and last owner), 2 in sight this turn
export function updateSight(G) {
  const { DB, S, C } = G, me = S.me; if (me < 0 || !S.N[me]?.alive) { if (me < 0) S.seen.fill(2); return; }
  for (let i = 0; i < DB.NN; i++) if (S.seen[i] === 2) S.seen[i] = 1; const v = C.N[me].m.vision; const r = 2 + Math.floor(v); if (v >= 90) { S.seen.fill(2); } else {
    const mark = (st, r) => { let fr = st; const vis = new Set(st); for (const i of st) S.seen[i] = 2; for (let d = 0; d < r; d++) { const nx = []; for (const i of fr) for (const j of DB.near[i]) if (!vis.has(j)) { vis.add(j); S.seen[j] = 2; if (d + 1 < r && (j < DB.NP || canSail(G, me, j))) nx.push(j); } fr = nx; } };
    mark(C.N[me].provs, r); mark(C.N[me].corps.map(c => S.K[c].at), 1 + (v > 3 ? 1 : 0)); for (const x of C.N[me].vassals) mark(C.N[x].provs, 1); S.N.forEach((o, i) => { if (o.alive && i !== me && treaty(G, me, i, 'ally')) mark(C.N[i].provs, 1); }); }
  for (let i = 0; i < DB.NP; i++) if (S.seen[i]) { const o = S.P[i].o; if (o >= 0 && o !== me && !S.met[o] && S.N[o].alive) { S.met[o] = S.turn || 1; G.fx.push({ k: 'met', n: o, p: i }); } }
}
// do two nations know each other? (close enough to trade, talk and fight)
export function contact(G, a, b) {
  if (a === b) return true; const { C, S, DB } = G; if (C.N[a].border.has(b)) return true;
  if (C.contactTurn !== S.turn || S.N.length > C.contactN) contactFresh(G);
  let v = C.contact[a * C.contactN + b]; if (v) return v > 1;
  const A = S.N[a].cap, B = S.N[b].cap; if (A < 0 || B < 0) v = false; else {
    const la = C.N[a].lvl, lb = C.N[b].lvl, l = Math.max(la, lb) * .7 + Math.min(la, lb) * .3; v = DB.dist(A, B) - .7 * (radius(G, a) + radius(G, b)) < KNOW[Math.min(8, Math.floor(l))]; }
  C.contact[a * C.contactN + b] = C.contact[b * C.contactN + a] = v ? 2 : 1; return v;
}
export const KNOW = [700, 1100, 2200, 3600, 7000, 12000, 25000, 25000, 25000]; // how far a people of this level hears of others (km)
// the table of all pairs: 0 nobody asked yet, 1 no contact, 2 contact. It is filled when somebody asks and lives until the turn is over
export function contactFresh(G) { const { C, S } = G; if (C.contactTurn === S.turn && S.N.length <= C.contactN) return; const w = S.N.length + 24; if (C.contact && C.contactN === w) C.contact.fill(0); else C.contact = new Int8Array(w * w); C.contactN = w; C.radius = []; C.contactTurn = S.turn; }
// every living nation that n is in contact with
export function contactList(G, n) { contactFresh(G); const { C, S } = G, M = C.contact, at = n * C.contactN, bd = C.N[n].border, L = []; for (let i = 0; i < S.N.length; i++) { const v = M[at + i]; if (v === 1 && !bd.has(i) || i === n || !S.N[i].alive) continue; if (v === 2 || (v === 1 ? bd.has(i) : contact(G, n, i))) L.push(i); } return L; }
// how far a nation reaches from its capital (km): the distance that four fifths of its provinces do not exceed
export function radius(G, n) { const R = G.C.radius; if (R[n] !== undefined) return R[n]; const c = G.S.N[n].cap, D = G.C.N[n].provs.map(p => G.DB.dist(c, p)).sort((x, y) => x - y); return R[n] = D.length ? D[Math.floor((D.length - 1) * .8)] : 0; }
