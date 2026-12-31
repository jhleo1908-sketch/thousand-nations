// The air force. A wing stands on an airfield in a land that we (or a friend) hold. It never holds land itself and no army has to fight it there: it joins every battle
// within its reach, fights for the sky and can be sent out to bomb. When its airfield falls it flies to the next one. The wings are kept with their nation:
// S.N[n].air = [{ id, k: 'air', o: nation, at: province, n: name, u: [[unit id, strength 0..1, experience 0..100, hired?], ...], org 0..100, mp: flights left this turn, st: 'bal' | 'rest', auto: 0 | 1, gen: 0, sup: 1 }]
import { clamp, rnd, chance, josa } from '../core/util.js';
import { TI, has, atWar, sameBloc, news, fx, dtOf } from './core.js';
import { enemyCorpsAt } from './geo.js';
import { cityName } from './db.js';
import { nationName } from './names.js';
import { bestUnit, known, successor } from './arms.js';
import { strength, menOf, regMen, edge, corpsPower, recruitCost, corpsLimit, siegeGuess, removeCorps, upgradeCost } from './military.js';
import { warOf } from './diplomacy.js';
import { holdsBack } from './ai.js';
const no = why => ({ ok: false, why });

export const FLIGHTS = 3, SQUADS = 8, HELP = .75; // flights of a wing in one turn, squadrons in a new wing, what a wing is worth to a battle on the ground
const KM = { ship: 700, fighter: 950, attack: 800, bomber: 2400, heli: 420, drone: 1100 }; // how far they fly and come back
const DROP = { bomber: 1.5, attack: 1.15, ship: .8, drone: .95, heli: .7, fighter: .35 }; // how well they hit what stands on the ground
const SLY = { stealthwing: .5, stealthbomber: .4, fighter6: .5, dronewing: .75, aerospace: .3 }; // how much of the fire from below finds them
export const unitKm = u => Math.round((KM[u.job] || 800) * (u.era > 6 ? 1.6 : u.era > 5 ? 1.25 : 1) / 10) * 10;
export const wingsOf = (G, n) => G.S.N[n]?.air || [];
export const wingBy = (G, n, id) => wingsOf(G, n).find(w => w.id === id) || null;
export function wingKm(G, w) { let s = 0, t = 0; for (const [id, hp] of w.u) { s += hp * unitKm(G.DB.unit[id]); t += hp; } return t ? Math.round(s / t / 10) * 10 : 0; }
export const canLand = (G, n, p) => { if (!(p >= 0 && p < G.DB.NP)) return false; const c = G.S.P[p].c; return c === n || c >= 0 && sameBloc(G, n, c) && !atWar(G, n, c); };

// ---------------------------------------------------------------- in battle
// the wings of n that can take part in a battle at a node, the strongest three
export function helpers(G, n, node) {
  const L = G.S.N[n]?.air; if (!L || !L.length) return []; const out = []; for (const w of L) if (w.mp >= 1 && w.org >= 25 && w.st !== 'rest' && canLand(G, n, w.at) && G.DB.dist(w.at, node) <= wingKm(G, w)) out.push(w);
  if (out.length > 1) out.sort((a, b) => b.u.length * strength(b) - a.u.length * strength(a) || a.id - b.id); return out.length > 3 ? out.slice(0, 3) : out;
}
// the wings on the side that is attacked: of everybody who stands there and of the lord of the land
export function guardians(G, n, to, D) { const O = new Set(D.map(c => c.o)); if (to < G.DB.NP && G.S.P[to].c >= 0 && atWar(G, n, G.S.P[to].c)) O.add(G.S.P[to].c); let L = []; for (const o of O) L = L.concat(helpers(G, o, to)); return L.length > 3 ? L.sort((a, b) => b.u.length * strength(b) - a.u.length * strength(a) || a.id - b.id).slice(0, 3) : L; }
// what can bring aircraft down, per regiment that stands against them
export function flak(G, L) { let a = 0, k = 0; for (const c of L) for (const [id, hp] of c.u) { k += hp; a += hp * (G.DB.unit[id].vs?.air || 0); } return [a, k]; }
// what the flights of a battle cost the wings. foes: armies and wings of the other side. Returns the squadrons lost
export function wear(G, L, foes, won) {
  if (!L.length) return 0; const [a, k] = flak(G, foes), f = clamp(.012 + .42 * a / Math.max(4, k), .012, .2); let lost = 0;
  for (const w of L) { w.mp = Math.max(0, w.mp - 1); w.org = clamp(w.org - 7 - 5 * rnd(G.S), 0, 100); for (const u of w.u) { const x = u[1] * Math.min(.6, f * (SLY[u[0]] || 1) * (.6 + .8 * rnd(G.S))); u[1] -= x; lost += x; u[2] = Math.min(100, u[2] + 3 + (won ? 2 : 0)); } thin(G, w); } return lost;
}
function thin(G, w) { w.u = w.u.filter(u => u[1] > .06); if (w.u.length && strength(w) >= .1) return; const q = G.S.N[w.o]; q.air = (q.air || []).filter(x => x !== w); if (w.o === G.S.me) news(G, 'army', `${josa(w.n, '이')} 비행기를 모두 잃었습니다.`, 1, { p: w.at, ic: 'air' }); }

// ---------------------------------------------------------------- blows from afar: bombs and missiles do the same work
// pw: weight of the blow, ld: how many targets it can cover (1 = a few), o: {bunker: against walls, sg: points of a siege}
export function effect(G, n, p, pw, ld, o = {}) {
  const { S, DB, C } = G, x = S.P[p], D = C.at[p].map(i => S.K[i]).filter(c => c && c.k === 'land' && atWar(G, n, c.o)); let d = 0; for (const c of D) d += corpsPower(G, c, 'd', DB.P[p].ter);
  const f = D.length ? clamp(.3 * pw / (pw + 1.1 * d + 1), .004, .2) : 0, sg = x.sg && (x.sg.by === n || sameBloc(G, x.sg.by, n)) ? Math.min(32, o.sg || 0) : 0;
  return { D, f, men: D.reduce((s, c) => s + menOf(G, c), 0) * f, org: D.length ? 6 + 95 * f : 0, siege: sg, works: clamp(.075 * ld, .03, .7) };
}
export function hitLand(G, n, p, pw, ld, o = {}) {
  const { S } = G, x = S.P[p], e = effect(G, n, p, pw, ld, o), r = { men: 0, corps: 0, fort: 0, work: -1, siege: 0 }, w = warOf(G, n, x.c);
  for (const c of e.D) { const m = menOf(G, c); for (const u of c.u) u[1] = Math.max(0, u[1] * (1 - e.f * (.7 + .6 * rnd(S)))); c.org = clamp(c.org - e.org * (.8 + .4 * rnd(S)), 0, 100); c.ent = Math.max(0, c.ent - 1 - 8 * e.f); c.u = c.u.filter(u => u[1] > .06); const m1 = menOf(G, c); r.men += m - m1; r.corps++; if (w) w.cas[c.o] = (w.cas[c.o] || 0) + m - m1; if (!c.u.length || strength(c) < .08) removeCorps(G, c.id, 'destroyed'); }
  if (e.siege && x.sg) { r.siege = e.siege; x.sg.p = Math.min(99, x.sg.p + e.siege); }
  const k = e.works; if (x.b[TI.fort] > 0 && chance(S, k * .55 * (1 + (o.bunker || 0)))) { x.b[TI.fort]--; r.fort = 1; } if (chance(S, k * .6)) { const L = []; for (let t = 0; t < x.b.length; t++) if (t !== TI.fort && x.b[t] > 0) L.push(t); if (L.length) { const t = L[Math.floor(rnd(S) * L.length)]; x.b[t]--; r.work = t; } }
  x.dv = Math.min(100, x.dv + 3 + 16 * k); x.un = Math.min(100, x.un + 2 * k); x.pop *= 1 - .004 * k; return r;
}
const weight = (G, w) => { let s = 0; for (const [id, hp, xp] of w.u) { const u = G.DB.unit[id]; s += hp * u.fi * (DROP[u.job] || .5) * (1 + xp * .0025); } return s * edge(G, w.o) * (1 + (G.C.N[w.o].m.air || 0)) * (.5 + .5 * w.org / 100); }, load = (G, w) => { let s = 0; for (const [id, hp] of w.u) s += hp * (DROP[G.DB.unit[id].job] || .5); return s; };
// what would a raid on p cost and bring?
export function bombInfo(G, n, id, p) {
  const { S, DB, C } = G, w = wingBy(G, n, id), x = S.P[p]; if (!w) return no('우리 비행단이 아닙니다.'); if (!x) return no('땅을 골라 주세요.'); const km = wingKm(G, w), d = DB.dist(w.at, p), foe = x.c, r = { km, d, foe };
  if (foe < 0 || !atWar(G, n, foe)) return { ...r, ...no('전쟁 중인 적의 땅에만 폭격할 수 있습니다.') }; if (d > km) return { ...r, ...no('너무 멀어 다녀올 수 없습니다.'), far: 1 }; if (w.mp < 1) return { ...r, ...no('이번 턴에는 더 날 수 없습니다.') }; if (w.org < 35) return { ...r, ...no('조종사들이 지쳐 있습니다. 먼저 쉬게 하세요.') };
  const E = guardians(G, n, p, C.at[p].map(i => S.K[i]).filter(c => c && atWar(G, n, c.o))), T = C.at[p].map(i => S.K[i]).filter(c => c && atWar(G, n, c.o)); let sly = 0, t = 0; for (const [u, hp] of w.u) { sly += hp * (SLY[u] || 1); t += hp; } sly /= Math.max(.01, t);
  let [a] = flak(G, T.concat(E)); a += .35 * x.b[TI.fort] + (S.N[foe].cap === p ? .8 : 0) + (has(G, foe, 'precision') ? .5 : 0); const q = a / (a + 1.1 * t + 1.5), loss = clamp(.015 + .34 * q * sly, .015, .34), pw = weight(G, w) * (1 - .5 * q * sly), ld = load(G, w) * (1 - .4 * q);
  const sg = 1.1 * siegeGuess(G, w, p, 1), e = effect(G, n, p, pw, ld, { sg }); return { ...r, ok: true, w, loss, pw, ld, sg, men: e.men, siege: e.siege, works: e.works, troops: e.D.length, meet: E.length };
}
export function bomb(G, n, id, p) {
  const r = bombInfo(G, n, id, p); if (!r.ok) return r; const { S } = G, w = r.w, foe = r.foe, E = guardians(G, n, p, []), h = hitLand(G, n, p, r.pw * (.85 + .3 * rnd(S)), r.ld, { sg: r.sg }); let lost = 0, k = w.u.length;
  w.mp = Math.max(0, w.mp - 2); w.org = clamp(w.org - 12 - 6 * rnd(S), 0, 100); for (const u of w.u) { const y = u[1] * Math.min(.7, r.loss * (.6 + .8 * rnd(S))); u[1] -= y; lost += y; u[2] = Math.min(100, u[2] + 5); } for (const e of E) { e.mp = Math.max(0, e.mp - 1); for (const u of e.u) u[1] *= 1 - r.loss * .35 * rnd(S); thin(G, e); }
  const nm = cityName(G.DB.P[p], S.year), look = w.u.slice().sort((a, b) => (DROP[G.DB.unit[b[0]].job] || 0) - (DROP[G.DB.unit[a[0]].job] || 0))[0]?.[0]; thin(G, w); fx(G, { k: 'bomb', n, foe, w: w.id, from: w.at, p, unit: look, men: h.men, siege: h.siege, fort: h.fort, work: h.work, lost, kn: Math.max(1, Math.min(5, Math.round(k / 2))) });
  if (foe === S.me) news(G, 'battle', `${josa(nationName(G, n), '이')} ${josa(nm, '을')} 폭격했습니다.${h.men >= .05 ? ` 아군 ${men(h.men)}을 잃었습니다.` : ''}`, 1, { p, n, ic: 'air' }); return { ok: true, ...h, lost, name: w.n, p };
}
const men = k => k < 1 ? Math.max(1, Math.round(k * 1000)) + '명' : k < 10 ? Math.round(k * 10) / 10 + '천 명' : Math.round(k) / 10 + '만 명';

// ---------------------------------------------------------------- raising wings
export const wingLimit = (G, n) => 1 + Math.ceil(corpsLimit(G, n) / 3);
export const WINGS = { mix: { ko: '고른 비행단', d: '하늘도 지키고 땅도 두드립니다. 처음이라면 이것이 좋습니다.' }, fight: { ko: '전투 비행단', d: '전투기가 하늘을 차지합니다. 적의 폭격을 막는 데 가장 좋습니다.' }, bomb: { ko: '폭격 비행단', d: '폭격기가 멀리 날아가 적의 군대와 요새를 때립니다.' } };
const SHARES = { mix: [.5, .25, .25], fight: [.8, .2, 0], bomb: [.2, .2, .6] }, GROUP = [['fighter'], ['attack', 'heli', 'drone'], ['bomber', 'ship']];
const best = (G, n, jobs) => { let b = null; for (const u of G.DB.units) if (u.cat === 'air' && jobs.includes(u.job) && known(G, n, u) && (!b || u.tier > b.tier)) b = u; return b; };
export const hasAir = (G, n) => !!bestUnit(G, n, 'air');
export function wingMix(G, n, kind, size) {
  const B = GROUP.map(j => best(G, n, j)), main = bestUnit(G, n, 'air'); if (!main) return []; const top = Math.max(...B.map(u => u ? u.tier : -9)), cnt = SHARES[kind].map(s => Math.floor(s * size)); let left = size - cnt.reduce((a, b) => a + b, 0), at = SHARES[kind].indexOf(Math.max(...SHARES[kind])); cnt[at] += left;
  const out = new Map(); cnt.forEach((k, i) => { if (!k) return; let u = B[i]; if (!u || u.tier < top - 1.9 && kind !== 'bomb') u = main; out.set(u.id, (out.get(u.id) || 0) + k); }); return [...out];
}
export function wingInfo(G, n, p, kind = 'mix', size = 6) {
  const { S } = G, q = S.N[n], x = S.P[p], comp = wingMix(G, n, WINGS[kind] ? kind : 'mix', clamp(Math.round(size) || 6, 2, 12)), r = { comp, cost: recruitCost(G, n, comp) }; if (!comp.length) return { ...r, ...no('아직 비행기를 만들 기술이 없습니다.') };
  if (wingsOf(G, n).length >= wingLimit(G, n)) return { ...r, ...no('거느릴 수 있는 비행단이 가득 찼습니다.') }; if (!x || x.o !== n || x.c !== n) return { ...r, ...no('우리가 다스리는 지방에만 둘 수 있습니다.') }; if (x.nr === S.turn) return { ...r, ...no('이 지방은 이번 턴에 이미 부대를 편성했습니다.') };
  if (x.nw !== undefined && S.turn - x.nw < 3) return { ...r, ...no('아직 자리 잡지 않은 땅입니다.') }; if (enemyCorpsAt(G, n, p)) return { ...r, ...no('적군이 이 지방에 있습니다.') }; if (q.gold < r.cost.gold) return { ...r, ...no('돈이 부족합니다.') }; if (q.mat < r.cost.mat) return { ...r, ...no('자재가 부족합니다.') }; if (q.man < r.cost.men) return { ...r, ...no('인력이 부족합니다.') }; return { ...r, ok: true };
}
const nameOf = (G, n) => `제${(G.S.N[n].an = (G.S.N[n].an || 0) + 1)}비행단`;
export function addWing(G, n, p, comp, o = {}) { const { S } = G, q = S.N[n], w = { id: S.nk++, k: 'air', o: n, at: p, n: o.n || nameOf(G, n), u: [], org: o.org ?? 45, mp: o.mp ?? 0, st: 'bal', auto: o.auto ?? 1, gen: 0, sup: 1 }, xp = clamp((G.C.N[n].m.xp || 0) + (o.xp || 0), 0, 60); for (const [u, k] of comp) for (let i = 0; i < k; i++) w.u.push([u, 1, xp]); (q.air ||= []).push(w); return w; }
export function newWing(G, n, p, kind, size, auto) { const r = wingInfo(G, n, p, kind, size); if (!r.ok) return r; const q = G.S.N[n]; q.gold -= r.cost.gold; q.mat -= r.cost.mat; q.man = Math.max(0, q.man - r.cost.men); G.S.P[p].nr = G.S.turn; const camp = G.S.P[p].b[TI.camp], w = addWing(G, n, p, r.comp, { org: 40 + 4 * camp, xp: 3 * camp, auto: auto ?? 1 }); fx(G, { k: 'recruit', p, n, air: 1 }); return { ok: true, id: w.id, n: w.n, cost: r.cost }; }
export function moveWing(G, n, id, p) { const w = wingBy(G, n, id); if (!w) return no('우리 비행단이 아닙니다.'); if (p === w.at) return { ok: true }; if (!canLand(G, n, p)) return no('우리나라나 동맹국이 다스리는 땅에만 내릴 수 있습니다.'); if (enemyCorpsAt(G, n, p)) return no('적군이 있는 곳에는 내릴 수 없습니다.'); if (G.DB.dist(w.at, p) > ferry(G, w)) return no('한 번에 옮기기에는 너무 멉니다.'); const from = w.at; w.at = p; w.mp = Math.min(w.mp, 1); fx(G, { k: 'fly', n, w: id, from, p, unit: w.u[0]?.[0] }); return { ok: true, from }; }
export const ferry = (G, w) => 3 * wingKm(G, w) + 600; // without bombs and without the way back they fly much farther

// ---------------------------------------------------------------- orders of the player: act new | base | bomb | rest | auto | drop | join | arms
export function wingOrder(G, n, c) {
  const q = G.S.N[n]; if (c.act === 'new') return newWing(G, n, c.p, c.kind, c.size, c.auto); if (c.act === 'raidAll') return raidAll(G, n); if (c.act === 'autoAll') { for (const w of wingsOf(G, n)) w.auto = c.on ? 1 : 0; return { ok: true }; } const w = wingBy(G, n, c.id); if (!w) return no('우리 비행단이 아닙니다.');
  switch (c.act) {
    case 'base': return moveWing(G, n, w.id, c.p); case 'bomb': return bomb(G, n, w.id, c.p); case 'rest': w.st = c.on ? 'rest' : 'bal'; return { ok: true }; case 'auto': w.auto = c.on ? 1 : 0; return { ok: true }; case 'name': { const s = String(c.name || '').trim().slice(0, 12); if (!s) return no('이름을 적어 주세요.'); w.n = s; return { ok: true }; }
    case 'drop': q.man += menOf(G, w) * .8; q.air = q.air.filter(x => x !== w); return { ok: true };
    case 'join': { const b = wingBy(G, n, c.to); if (!b || b === w) return no('합칠 비행단을 골라 주세요.'); if (b.at !== w.at) return no('같은 기지에 있는 비행단만 합칠 수 있습니다.'); if (b.u.length + w.u.length > 12) return no('한 비행단은 열두 편대를 넘을 수 없습니다.'); const x = b.u.length, y = w.u.length; b.org = (b.org * x + w.org * y) / (x + y); b.mp = Math.min(b.mp, w.mp); b.u.push(...w.u); q.air = q.air.filter(z => z !== w); return { ok: true, id: b.id }; }
    case 'arms': return newArms(G, n, w);
  } return no('알 수 없는 명령입니다.');
}
export function newArms(G, n, w) { const r = upgradeCost(G, n, w), q = G.S.N[n]; if (!r) return no('더 좋은 비행기가 없습니다.'); if (!canLand(G, n, w.at)) return no('우리 땅에서만 바꿀 수 있습니다.'); if (q.gold < r.gold) return { ...no('돈이 부족합니다.'), cost: r }; if (q.mat < r.mat) return { ...no('자재가 부족합니다.'), cost: r }; q.gold -= r.gold; q.mat -= r.mat; for (const u of w.u) { const b = successor(G, n, G.DB.unit[u[0]]); if (b) { u[0] = b.id; u[2] = Math.round(u[2] * .7); } } w.org = Math.max(15, w.org - 20); w.mp = 0; return { ok: true, cost: r }; }

// ---------------------------------------------------------------- what the wings do by themselves
// what is worth a raid: walls we besiege, enemy armies at our borders
export function targets(G, n) {
  const { S, DB, C } = G, T = new Map(), put = (p, v) => T.set(p, (T.get(p) || 0) + v); for (const p of new Set(C.N[n].corps.map(i => S.K[i]).filter(c => c && c.k === 'land' && c.at < DB.NP).map(c => c.at))) { const x = S.P[p]; if (x.sg && x.c >= 0 && atWar(G, n, x.c)) put(p, 3); }
  for (const e of C.N[n].enemies) { if (e === S.me && holdsBack(G, n)) continue; for (const i of C.N[e].corps) { const c = S.K[i]; if (!c || c.k !== 'land' || c.at >= DB.NP || S.P[c.at].c < 0 || !atWar(G, n, S.P[c.at].c)) continue; let near = 0; for (const [r] of DB.P[c.at].adj) if (r < DB.NP && S.P[r].c === n) { near = 1; break; } if (near) put(c.at, .5 + Math.min(3, .12 * c.u.length)); } }
  return [...T].map(([p, v]) => ({ p, v })).sort((a, b) => b.v - a.v || a.p - b.p).slice(0, 8);
}
// the best airfield near a target: not in the very first line, with a camp and a great town if possible
export function fieldNear(G, n, p, km, from, far) {
  const { S, DB, C } = G; let b = -1, bs = -1e9; for (const r of C.N[n].ctrl) { if (!canLand(G, n, r) || enemyCorpsAt(G, n, r) || S.P[r].sg) continue; const d = DB.dist(p, r); if (d > km * .92 || DB.dist(from, r) > far) continue; let front = 0; for (const [a] of DB.P[r].adj) if (a < DB.NP && S.P[a].c >= 0 && S.P[a].c !== n && atWar(G, n, S.P[a].c)) { front = 1; break; } const s = -d / 900 - 1.6 * front + .25 * S.P[r].b[TI.camp] + .15 * S.P[r].b[TI.fort] + (S.N[n].cap === r ? .5 : 0); if (s > bs) { bs = s; b = r; } } return b;
}
export function airOrders(G, n) {
  const { S, DB, C } = G, L = wingsOf(G, n).filter(w => w.auto); if (!L.length) return; if (!C.N[n].enemies.size) { for (const w of L) w.st = 'bal'; return; } const T = targets(G, n);
  for (const w of L) {
    if (w.org < 30 || strength(w) < .35) { w.st = 'rest'; continue; } if (w.st === 'rest' && w.org > 62) w.st = 'bal'; if (w.st === 'rest' || !T.length) continue; const km = wingKm(G, w), near = T.filter(t => S.P[t.p].c >= 0 && DB.dist(w.at, t.p) <= km);
    if (!near.length) { const p = fieldNear(G, n, T[0].p, km, w.at, ferry(G, w)); if (p >= 0 && p !== w.at) moveWing(G, n, w.id, p); continue; }
    if (w.mp < 2 || w.org < 48) continue; let b = null; for (const t of near.slice(0, 4)) { const r = bombInfo(G, n, w.id, t.p); if (!r.ok || r.loss > .15) continue; const v = t.v * (r.works + 4 * r.men / Math.max(1, regMen(G) * 10) + r.siege / 40) - 3 * r.loss; if (!b || v > b.v) b = { v, p: t.p }; } if (b) bomb(G, n, w.id, b.p);
  }
}
// ---------------------------------------------------------------- one order for the whole air force: every wing flies to where its bombs do most, and two wings share the work instead of breaking the same wall twice
export function raidInfo(G, n) {
  const { S, DB, C } = G, W = wingsOf(G, n); if (!W.length) return no('비행단이 없습니다.'); if (!C.N[n].enemies.size) return no('전쟁 중이 아닙니다.');
  const T = new Map(targets(G, n).map(t => [t.p, t.v])), hit = new Map(), L = []; let men = 0, risky = 0; for (const e of C.N[n].enemies) for (const i of C.N[e].corps) { const c = S.K[i]; if (c?.k === 'land' && c.at < DB.NP && !T.has(c.at) && S.P[c.at].c >= 0 && atWar(G, n, S.P[c.at].c)) T.set(c.at, .3 + Math.min(1.5, .08 * c.u.length)); }
  const all = [...T].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  for (const w of W.filter(w => w.st !== 'rest' && w.mp >= 1 && w.org >= 35).sort((a, b) => strength(b) - strength(a) || a.id - b.id)) {
    const km = wingKm(G, w); let b = null, hot = 0; for (const [p, v] of all.filter(t => DB.dist(w.at, t[0]) <= km).slice(0, 14)) { const r = bombInfo(G, n, w.id, p); if (!r.ok) continue; if (r.loss > .24) { hot = 1; continue; } const x = v * (r.works + 4 * r.men / Math.max(1, regMen(G) * 10) + r.siege / 40) * .7 ** (hit.get(p) || 0) - 3 * r.loss; if (!b || x > b.x) b = { x, p, r }; }
    if (b) { men += b.r.men * .8 ** (hit.get(b.p) || 0); hit.set(b.p, (hit.get(b.p) || 0) + 1); L.push([w.id, b.p]); } else risky += hot; }
  return L.length ? { ok: true, L, wings: L.length, lands: hit.size, men, risky } : { ...no(risky ? '적의 방공망이 두터워 보내기에 위험합니다.' : '지금 때릴 만한 땅에 닿는 비행단이 없습니다.'), none: 1, risky };
}
export function raidAll(G, n) { const r = raidInfo(G, n), P = new Set(); if (!r.ok) return r; let men = 0, lost = 0, k = 0; for (const [id, p] of r.L) { const x = bomb(G, n, id, p); if (!x.ok) continue; k++; men += x.men; lost += x.lost; P.add(p); } return k ? { ok: true, wings: k, lands: P.size, men, lost } : no('지금은 날 수 없습니다.'); }
// wings whose airfield has fallen fly to the next one, or are lost
export function settle(G, n) {
  const { S, DB, C } = G, q = S.N[n]; if (!q.air?.length) return; for (const w of q.air.slice()) { if (canLand(G, n, w.at)) continue; const far = ferry(G, w); let b = -1, bd = far; for (const p of C.N[n].ctrl) { if (enemyCorpsAt(G, n, p)) continue; const d = DB.dist(w.at, p); if (d < bd) { bd = d; b = p; } } if (b < 0) { q.air = q.air.filter(x => x !== w); if (n === S.me) news(G, 'army', `${josa(w.n, '이')} 내릴 곳을 잃고 흩어졌습니다.`, 1, { p: w.at, ic: 'air' }); continue; } fx(G, { k: 'fly', n, w: w.id, from: w.at, p: b, unit: w.u[0]?.[0] }); if (n === S.me) news(G, 'army', `${josa(w.n, '이')} ${josa(cityName(DB.P[b], S.year), '으로')} 기지를 옮겼습니다.`, 0, { p: b, ic: 'air' }); w.at = b; w.mp = 0; w.org = Math.max(5, w.org - 18); }
}
// once a turn, before the sieges go on: orders, then rest and new machines
export function airTurn(G, dt) {
  const { S, C } = G; for (const n of C.order) {
    const q = S.N[n]; if (!q.air) continue; if (!q.alive || !q.air.length) { delete q.air; continue; } settle(G, n); airOrders(G, n); if (!q.air?.length) continue; const m = C.N[n].m, lt = Math.min(2.2, .8 + dt / 12), rm = regMen(G, n), keep = C.N[n].enemies.size ? 0 : .14 * C.N[n].manCap;
    for (const w of q.air) { const rest = w.st === 'rest', camp = S.P[w.at].b[TI.camp]; w.org = clamp(w.org + 22 * clamp(.8 + dt / 8, 1, 3.2) * (1 + (m.org || 0)) * [.6, .85, 1, 1.15, 1.3][q.bud.army] * (rest ? 1.6 : 1) * (w.mp < FLIGHTS ? .75 : 1) * (q.gold < 0 ? .4 : 1), 0, 100); const rate = Math.min(.5, (.1 + .02 * camp) * (1 + (m.reinf || 0)) * (rest ? 1.8 : 1) * lt); for (const u of w.u) { if (u[1] >= .999) continue; const d = Math.min(1 - u[1], rate, Math.max(0, q.man - keep) / rm); if (d <= 0) continue; u[1] += d; q.man = Math.max(0, q.man - d * rm); u[2] *= 1 - d * .8; } w.mp = w.org < 20 ? 0 : FLIGHTS; }
  }
}
// how many aircraft a nation of the computer wants: about one squadron for eight regiments on the ground
export function wingPlan(G, n, war) {
  const { S, DB, C } = G, q = S.N[n], c = C.N[n], e = c.ec; if (!e || !hasAir(G, n)) return; let land = 0, sky = 0; for (const i of c.corps) if (S.K[i]?.k === 'land') land += S.K[i].u.length; const L = wingsOf(G, n); for (const w of L) sky += w.u.length; const want = Math.max(land >= 6 ? 2 : 0, land * (c.rank <= 8 ? .16 : .11));
  if (sky + 1 < want && L.length < wingLimit(G, n) && q.gold > .3 * e.rev && chance(S, war ? .6 : .35)) { const size = clamp(Math.ceil(want - sky), 2, SQUADS), P = c.provs.filter(p => S.P[p].c === n && S.P[p].nr !== S.turn && S.P[p].ig > 20 && !enemyCorpsAt(G, n, p)).sort((a, b) => (b === q.cap) - (a === q.cap) || S.P[b].b[TI.camp] - S.P[a].b[TI.camp] || S.P[b].pop - S.P[a].pop); for (const p of P.slice(0, 2)) for (const s of [size, Math.ceil(size / 2)]) if (newWing(G, n, p, L.length % 3 === 2 ? 'bomb' : 'mix', s, 1).ok) return; }
  if (q.gold > .4 * e.rev && chance(S, .4)) for (const w of L) { const r = upgradeCost(G, n, w); if (r && r.gold < .4 * q.gold && r.mat < q.mat) { newArms(G, n, w); break; } }
}

// ---------------------------------------------------------------- the air force becomes an arm of its own: the aircraft that armies on the ground used to carry are gathered on airfields. Nobody loses a machine or a man
export function gather(G, n) {
  const { S, DB, C } = G, q = S.N[n], A = []; for (const i of C.N[n].corps.slice()) { const c = S.K[i]; if (!c || c.k !== 'land' || !c.u.some(u => DB.unit[u[0]]?.cat === 'air')) continue; for (const u of c.u) if (DB.unit[u[0]].cat === 'air') A.push([u, c.org]); c.u = c.u.filter(u => DB.unit[u[0]].cat !== 'air'); if (!c.u.length) removeCorps(G, i); } if (!A.length) return 0;
  const g = u => GROUP.findIndex(j => j.includes(DB.unit[u[0]].job)); A.sort((a, b) => g(a[0]) - g(b[0])); const k = clamp(Math.ceil(A.length / 6), 1, Math.max(1, wingLimit(G, n) - wingsOf(G, n).length)), P = fields(G, n, k), per = Math.ceil(A.length / k); for (let i = 0; i < k; i++) { const L = A.slice(i * per, (i + 1) * per); if (!L.length) break; const w = addWing(G, n, P[i % P.length], [], { org: L.reduce((s, x) => s + x[1], 0) / L.length, mp: FLIGHTS }); w.u = L.map(x => x[0]); } return A.length;
}
// good airfields: the capital, camps, great towns, near the enemy but not in the first line, and not all in one place
function fields(G, n, k) {
  const { S, DB, C } = G, q = S.N[n], L = C.N[n].ctrl.filter(p => S.P[p].c === n), pool = L.length ? L : C.N[n].provs, foe = [...C.N[n].enemies].flatMap(e => C.N[e].ctrl), sc = new Map(pool.map(p => { let f = 0; for (const [r] of DB.P[p].adj) if (r < DB.NP && S.P[r].c >= 0 && S.P[r].c !== n) f = Math.max(f, atWar(G, n, S.P[r].c) ? 2 : .6); let near = 1e9; if (foe.length) for (const r of foe) near = Math.min(near, DB.dist(p, r)); return [p, (p === q.cap ? 1.6 : 0) + .3 * S.P[p].b[TI.camp] + Math.sqrt(S.P[p].pop) / 70 + (f === 2 ? -2 : f ? .5 : 0) + (near < 1e9 ? Math.max(0, 1.5 - near / 900) : 0)]; })), out = [];
  for (let i = 0; i < k && out.length < pool.length; i++) { let b = -1, bs = -1e9; for (const p of pool) { if (out.includes(p)) continue; let s = sc.get(p); for (const r of out) s -= Math.max(0, 1.2 - DB.dist(p, r) / 700); if (s > bs) { bs = s; b = p; } } if (b < 0) break; out.push(b); } return out.length ? out : [q.cap >= 0 ? q.cap : C.N[n].provs[0]];
}
