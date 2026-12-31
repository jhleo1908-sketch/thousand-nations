// Launch bases. Missiles are not carried around by armies: they are built, stored and fired from bases that stand on our own land, and what they can do is developed step by step.
// S.N[n].ms = { b: [{ p: province, lv: 1..3, t: turn it was built, f: turn of the last launch, c: launches in that turn }], st: { kind: how many }, up: { ability: level }, run: { k: ability, t: turns left, m: turns in all }, mk: turn of the last order, mn: made in that turn }
import { clamp, rnd, chance, josa } from '../core/util.js';
import { TI, has, atWar, sameBloc, news, chron, fx } from './core.js';
import { enemyCorpsAt } from './geo.js';
import { cityName } from './db.js';
import { nationName } from './names.js';
import { bestUnit, known } from './arms.js';
import { edge, unitCost, siegeGuess } from './military.js';
import { effect, hitLand, wingKm, wingsOf, targets } from './air.js';
import { holdsBack } from './ai.js';
const no = why => ({ ok: false, why });

// u: the weapon that must be known, tech: or the knowledge it needs, km: reach, sly: how hard it is to stop, hit: weight, px: price, nk: can carry a nuclear warhead
export const KINDS = {
  ballistic: { ko: '탄도 미사일', u: 'ballistic', tech: 'missile', km: 4000, sly: .15, hit: 1, px: .5, nk: 1, d: '하늘 높이 솟았다가 빠르게 내리꽂힙니다.' },
  cruise: { ko: '순항 미사일', u: 'cruise', tech: 'satellite', km: 2600, sly: .32, hit: 1.1, px: .5, nk: 1, d: '낮게 날아 땅의 굴곡을 따라가며 목표를 찾습니다.' },
  icbm: { ko: '대륙간 탄도 미사일', u: 'ballistic', tech: 'satellite', km: 16000, sly: .36, hit: 1.5, px: 1.7, nk: 1, d: '우주 끝까지 올라갔다가 다른 대륙에 떨어집니다.' },
  hypersonic: { ko: '극초음속 미사일', u: 'hypersonic', tech: 'precision', km: 3600, sly: .64, hit: 1.5, px: .75, nk: 1, d: '소리보다 다섯 배 넘게 빠르고, 방향을 바꾸며 날아 막기 어렵습니다.' },
  orbstrike: { ko: '궤도 타격체', u: 'orbstrike', tech: 'orbitalarm', km: 21000, sly: .82, hit: 2.4, px: 1.4, nk: 0, d: '궤도에서 무거운 막대를 떨어뜨립니다. 거의 막을 수 없습니다.' },
};
export const UPS = {
  range: { ko: '사거리 연장', max: 3, d: '추진체를 키워 더 멀리 날아갑니다.', e: L => `사거리 +${25 * L}%`, t: 2 },
  aim: { ko: '정밀 유도', max: 3, d: '목표를 더 정확히 맞힙니다.', e: L => `피해 +${18 * L}%`, t: 2 },
  sly: { ko: '요격 회피', max: 3, d: '내려오며 방향을 바꾸고 가짜 탄두를 함께 뿌립니다.', e: L => `요격당할 확률 -${20 * L}%`, t: 3 },
  split: { ko: '여러 갈래 탄두', max: 2, tech: 'computer', d: '탄두가 여러 갈래로 나뉘어 이웃한 적까지 때립니다. 탄도 미사일에만 답니다.', e: L => `이웃한 땅 ${L}곳까지`, t: 4 },
  fuel: { ko: '고체 연료', max: 2, d: '연료를 미리 채워 두어 바로 쏠 수 있습니다.', e: L => `기지마다 한 턴에 +${L}발`, t: 2 },
  bunker: { ko: '벙커 관통', max: 2, d: '땅속 깊이 파고들어 요새와 시설을 부숩니다.', e: L => `요새를 부술 확률 +${50 * L}%`, t: 3 },
  silo: { ko: '단단한 저장고', max: 2, d: '기지가 폭격과 핵 공격을 견딥니다.', e: L => `공격받아도 무사할 확률 ${40 * L}%`, t: 2 },
  move: { ko: '이동식 발사대', max: 1, tech: 'computer', d: '기지를 빼앗겨도 미사일을 싣고 다른 기지로 옮깁니다. 기지를 다른 곳으로 옮길 수도 있습니다.', e: () => '미사일을 잃지 않음', t: 3 },
};
const CAP = [0, 8, 14, 22], SHOTS = [0, 2, 3, 4], MAKE = [0, 2, 4, 6], MASS = 3;
const blank = () => ({ b: [], st: {}, up: {} });
export const force = (G, n) => G.S.N[n]?.ms || null;
const own = (G, n) => G.S.N[n].ms ||= blank();
export const baseAt = (G, n, p) => force(G, n)?.b.find(b => b.p === p) || null;
export const canBase = (G, n) => has(G, n, 'missile');
export const canKind = (G, n, k) => { const K = KINDS[k]; return !!K && has(G, n, K.tech) && known(G, n, G.DB.unit[K.u]); };
export const kindsOf = (G, n) => Object.keys(KINDS).filter(k => canKind(G, n, k));
export const stockOf = (G, n, k) => force(G, n)?.st[k] || 0;
export const allStock = (G, n) => Object.values(force(G, n)?.st || {}).reduce((a, b) => a + b, 0);
export const roomOf = (G, n) => (force(G, n)?.b || []).reduce((s, b) => s + CAP[b.lv], 0);
export const upOf = (G, n, k) => force(G, n)?.up[k] || 0;
export const kmOf = (G, n, k) => Math.min(21000, Math.round(KINDS[k].km * (1 + .25 * upOf(G, n, 'range')) / 10) * 10);
export const shotsOf = (G, n, b) => Math.max(0, SHOTS[b.lv] + upOf(G, n, 'fuel') - (b.f === G.S.turn ? b.c || 0 : 0));
export const baseLimit = (G, n) => clamp(2 + Math.floor(G.C.N[n].provs.length / 8), 1, 10);
const unit = (G, n) => unitCost(G, n, G.DB.unit.ballistic);

// ---------------------------------------------------------------- bases
export function baseInfo(G, n, p) {
  const { S } = G, q = S.N[n], x = S.P[p], b = baseAt(G, n, p), L = force(G, n)?.b || [], g = Math.round(unit(G, n) * (b ? 3 + 2 * b.lv : 4 + 2.5 * L.length)), r = { cost: { gold: g, mat: Math.round(g * .7) }, b, lv: b ? b.lv + 1 : 1 };
  if (!canBase(G, n)) return { ...r, ...no(`'${G.DB.tech.missile.ko}' 기술이 필요합니다.`), tech: 1 }; if (!x || x.o !== n || x.c !== n) return { ...r, ...no('우리가 다스리는 땅에만 지을 수 있습니다.') }; if (b && b.lv >= 3) return { ...r, ...no('더 키울 수 없습니다.'), full: 1 }; if (b && b.t === S.turn) return { ...r, ...no('이번 턴에 이미 지었습니다.') };
  if (!b && L.length >= baseLimit(G, n)) return { ...r, ...no('기지를 더 늘리려면 땅이 더 필요합니다.'), full: 1 }; if (x.nw !== undefined && S.turn - x.nw < 3) return { ...r, ...no('아직 자리 잡지 않은 땅입니다.') }; if (enemyCorpsAt(G, n, p)) return { ...r, ...no('적군이 이 지방에 있습니다.') }; if (q.gold < r.cost.gold) return { ...r, ...no('돈이 부족합니다.') }; if (q.mat < r.cost.mat) return { ...r, ...no('자재가 부족합니다.') }; return { ...r, ok: true };
}
export function buildBase(G, n, p) {
  const r = baseInfo(G, n, p); if (!r.ok) return r; const { S } = G, q = S.N[n], m = own(G, n); q.gold -= r.cost.gold; q.mat -= r.cost.mat; if (r.b) { r.b.lv++; r.b.t = S.turn; } else m.b.push({ p, lv: 1, t: S.turn }); fx(G, { k: 'base', n, p, lv: r.lv });
  if (r.lv === 1 && m.b.length === 1) { const f = !(S.msF); S.msF = 1; chron(G, 'army', n, f ? '세계에서 처음으로 미사일 발사 기지를 세웠다.' : '미사일 발사 기지를 세웠다.', { p, big: f ? 1 : 0 }); } return { ok: true, lv: r.lv, cost: r.cost };
}
export function makeInfo(G, n, k, num = 1) {
  const { S } = G, q = S.N[n], m = force(G, n), K = KINDS[k], c = K ? Math.round(unit(G, n) * K.px) : 0, room = roomOf(G, n) - allStock(G, n), cap = (m?.b || []).reduce((s, b) => s + MAKE[b.lv], 0) - (m?.mk === S.turn ? m.mn || 0 : 0), most = Math.max(0, Math.min(room, cap, c ? Math.floor(q.gold / c) : 0, c ? Math.floor(q.mat / (c * .6)) : 0)); num = clamp(Math.round(num) || 1, 1, 99); const r = { one: { gold: c, mat: Math.round(c * .6) }, cost: { gold: c * num, mat: Math.round(c * .6 * num) }, most, room, cap, num };
  if (!K) return { ...r, ...no('알 수 없는 미사일입니다.') }; if (!canKind(G, n, k)) return { ...r, ...no(has(G, n, K.tech) ? `먼저 '${G.DB.unit[K.u].ko}' 무기를 개발해야 합니다.` : `'${G.DB.tech[K.tech].ko}' 기술이 필요합니다.`), lock: 1 }; if (!m?.b.length) return { ...r, ...no('먼저 발사 기지를 지어야 합니다.') }; if (room < num) return { ...r, ...no(room > 0 ? `저장고에 ${room}발만 더 들어갑니다.` : '저장고가 가득 찼습니다.') }; if (cap < num) return { ...r, ...no(cap > 0 ? `이번 턴에는 ${cap}발까지 더 만들 수 있습니다.` : '이번 턴에는 더 만들 수 없습니다.') }; if (q.gold < r.cost.gold) return { ...r, ...no('돈이 부족합니다.') }; if (q.mat < r.cost.mat) return { ...r, ...no('자재가 부족합니다.') }; return { ...r, ok: true };
}
export function make(G, n, k, num) { const r = makeInfo(G, n, k, num); if (!r.ok) return r; const q = G.S.N[n], m = own(G, n); q.gold -= r.cost.gold; q.mat -= r.cost.mat; m.st[k] = (m.st[k] || 0) + r.num; m.mn = (m.mk === G.S.turn ? m.mn || 0 : 0) + r.num; m.mk = G.S.turn; return { ok: true, num: r.num, cost: r.cost }; }

// ---------------------------------------------------------------- new abilities, one at a time
export function learnInfo(G, n, k) {
  const { S } = G, q = S.N[n], m = force(G, n), U = UPS[k], L = upOf(G, n, k); if (!U) return no('알 수 없는 개량입니다.'); const g = Math.round(unit(G, n) * (2.2 + 1.8 * L) * (U.max === 1 ? 1.4 : 1)), r = { lv: L, max: U.max, turns: U.t + L, cost: { gold: g, mat: Math.round(g * .4) } };
  if (L >= U.max) return { ...r, ...no('끝까지 개량했습니다.'), full: 1 }; if (!m?.b.length) return { ...r, ...no('먼저 발사 기지를 지어야 합니다.') }; if (U.tech && !has(G, n, U.tech)) return { ...r, ...no(`'${G.DB.tech[U.tech].ko}' 기술이 필요합니다.`), lock: 1 }; if (m.run) return { ...r, ...no(m.run.k === k ? `개량하고 있습니다. ${m.run.t}턴 남았습니다.` : `'${UPS[m.run.k].ko}' 개량이 끝나야 합니다.`), busy: m.run.k === k ? 1 : 0 }; if (q.gold < g) return { ...r, ...no('돈이 부족합니다.') }; if (q.mat < r.cost.mat) return { ...r, ...no('자재가 부족합니다.') }; return { ...r, ok: true };
}
export function learn(G, n, k) { const r = learnInfo(G, n, k); if (!r.ok) return r; const q = G.S.N[n]; q.gold -= r.cost.gold; q.mat -= r.cost.mat; own(G, n).run = { k, t: r.turns, m: r.turns }; return { ok: true, turns: r.turns }; }

// ---------------------------------------------------------------- the shield of the one who is attacked, 0..1: interceptors near the target
export function shield(G, foe, p) {
  const { S, DB, C } = G; let s = (has(G, foe, 'precision') ? .04 : 0) + (has(G, foe, 'orbitalarm') ? .14 : 0); for (const o of [foe, ...C.N[foe].enemies.size ? C.order.filter(o => o !== foe && sameBloc(G, o, foe)).slice(0, 6) : []]) for (const i of C.N[o].corps) { const c = S.K[i]; if (!c || DB.dist(c.at, p) > 1000) continue; for (const [u, hp] of c.u) { const v = DB.unit[u].vs?.msl; if (v && DB.unit[u].cat !== 'air') s += .085 * v * hp; } } return clamp(s, 0, .8);
}
const slip = (G, n, k) => (1 - KINDS[k].sly) * (1 - .2 * upOf(G, n, 'sly'));
// the base from which a missile of this kind reaches p: the nearest that can still fire
function fromBase(G, n, k, p, any = false) { let b = null, bd = 1e9; const km = kmOf(G, n, k); for (const x of force(G, n)?.b || []) { if (!any && shotsOf(G, n, x) < 1) continue; const d = G.DB.dist(x.p, p); if (d <= km && d < bd) { bd = d; b = x; } } return b ? { b, d: bd } : null; }
export function fireInfo(G, n, p, k, num = 1) {
  const { S, DB } = G, K = KINDS[k], x = S.P[p], m = force(G, n); if (!K) return no('알 수 없는 미사일입니다.'); if (!m?.b.length) return no('먼저 발사 기지를 지어야 합니다.'); const have = m.st[k] || 0; if (!x || x.c < 0 || !atWar(G, n, x.c)) return no('전쟁 중인 적의 땅에만 쏠 수 있습니다.'); if (!have) return no(`${K.ko}이 없습니다.`);
  const f = fromBase(G, n, k, p); if (!f) return fromBase(G, n, k, p, true) ? { ...no('기지가 이번 턴에 쏠 수 있는 만큼 다 쏘았습니다.'), spent: 1 } : { ...no('사거리가 닿지 않습니다.'), far: 1 }; const most = Math.min(have, m.b.reduce((s, b) => s + (DB.dist(b.p, p) <= kmOf(G, n, k) ? shotsOf(G, n, b) : 0), 0)); num = clamp(Math.round(num) || 1, 1, most); const stop = shield(G, x.c, p) * slip(G, n, k), hits = num * (1 - stop), e = effect(G, n, p, blow(G, n, k) * hits, 1.7 * hits, { sg: siege(G, n, k, p, hits) });
  return { ok: true, from: f.b.p, km: f.d, foe: x.c, num, most, stop, men: e.men, siege: e.siege, works: e.works, troops: e.D.length };
}
const blow = (G, n, k) => MASS * G.DB.unit[KINDS[k].u].fi * KINDS[k].hit * (1 + .18 * upOf(G, n, 'aim')) * edge(G, n) * (1 + (G.C.N[n].m.msl || 0));
const siege = (G, n, k, p, hits) => hits ? .7 * siegeGuess(G, { k: 'land', o: n, at: p, u: [[KINDS[k].u, Math.min(6, 1.4 * hits), 20]], org: 90, gen: 0, sup: 1 }, p, 1) : 0;
export function fire(G, n, p, k, num = 1) {
  const r = fireInfo(G, n, p, k, num); if (!r.ok) return r; const { S, DB } = G, m = force(G, n), foe = r.foe, aim = upOf(G, n, 'aim'); let left = r.num, hit = 0; const way = []; while (left > 0) { const f = fromBase(G, n, k, p); if (!f) break; const c = Math.min(left, shotsOf(G, n, f.b)); f.b.c = (f.b.f === S.turn ? f.b.c || 0 : 0) + c; f.b.f = S.turn; way.push([f.b.p, c]); left -= c; } const num1 = r.num - left; m.st[k] -= num1; if (!m.st[k]) delete m.st[k];
  for (let i = 0; i < num1; i++) if (!chance(S, r.stop)) hit++; const h = hit ? hitLand(G, n, p, blow(G, n, k) * hit * (.85 + .3 * rnd(S)), 1.7 * hit, { bunker: .5 * upOf(G, n, 'bunker'), sg: siege(G, n, k, p, hit) }) : { men: 0, corps: 0, fort: 0, work: -1, siege: 0 }; void aim;
  const side = []; const sp = k === 'ballistic' || k === 'icbm' ? upOf(G, n, 'split') : 0; if (sp && hit) for (const [q] of DB.P[p].adj) { if (side.length >= sp) break; if (q < DB.NP && S.P[q].c >= 0 && atWar(G, n, S.P[q].c)) { const z = hitLand(G, n, q, blow(G, n, k) * hit * .45, .8 * hit, { sg: 0 }); side.push(q); h.men += z.men; } } const lost = struck(G, n, foe, p, .3 * hit);
  fx(G, { k: 'missile', n, foe, from: way[0][0], p, kind: k, num: num1, hit, stopped: num1 - hit, men: h.men, fort: h.fort, work: h.work, siege: h.siege, side, base: lost ? 1 : 0 }); const nm = cityName(DB.P[p], S.year);
  if (foe === S.me) news(G, 'battle', hit ? `${josa(nationName(G, n), '이')} ${nm}에 미사일 ${num1}발을 쏘았습니다. ${hit}발이 떨어졌습니다.` : `${nationName(G, n)}의 미사일 ${num1}발을 ${nm} 하늘에서 모두 막아 냈습니다.`, hit ? 2 : 1, { p, n, ic: 'rocket' }); return { ok: true, p, num: num1, hit, stopped: num1 - hit, ...h, side, from: way[0][0], base: lost };
}
// a base that is hit may be lost
export function struck(G, by, foe, p, f) { const m = force(G, foe), b = m?.b.find(x => x.p === p); if (!b || !chance(G.S, f * (1 - .4 * upOf(G, foe, 'silo')))) return false; b.lv--; if (b.lv <= 0) loseBase(G, foe, b, 'hit'); if (foe === G.S.me) news(G, 'army', b.lv > 0 ? '발사 기지가 부서져 작아졌습니다.' : '발사 기지가 무너졌습니다.', 2, { p, ic: 'rocket' }); return true; }
function loseBase(G, n, b, why) { const m = force(G, n), lv = Math.max(1, b.lv), all = m.b.reduce((s, x) => s + CAP[x === b ? lv : x.lv], 0), part = clamp(CAP[lv] / Math.max(1, all), 0, 1); m.b = m.b.filter(x => x !== b); const safe = why === 'taken' && upOf(G, n, 'move') && m.b.length; if (!safe) for (const k of Object.keys(m.st)) { m.st[k] = Math.floor(m.st[k] * (1 - part)); if (!m.st[k]) delete m.st[k]; } trimStock(G, n); }
function trimStock(G, n) { const m = force(G, n); if (!m) return; let over = allStock(G, n) - roomOf(G, n); for (const k of ['ballistic', 'cruise', 'hypersonic', 'icbm', 'orbstrike']) while (over > 0 && m.st[k] > 0) { m.st[k]--; over--; if (!m.st[k]) delete m.st[k]; } }
export function shiftBase(G, n, a, p) { const { S } = G, b = baseAt(G, n, a), x = S.P[p]; if (!b) return no('그곳에는 발사 기지가 없습니다.'); if (!upOf(G, n, 'move')) return no(`먼저 '${UPS.move.ko}' 개량이 필요합니다.`); if (!x || x.o !== n || x.c !== n || baseAt(G, n, p)) return no('우리 땅 가운데 기지가 없는 곳으로만 옮길 수 있습니다.'); if (b.f === S.turn || b.t === S.turn) return no('이번 턴에 이미 움직였거나 쏘았습니다.'); if (enemyCorpsAt(G, n, p)) return no('적군이 있는 곳입니다.'); b.p = p; b.t = S.turn; fx(G, { k: 'base', n, p, lv: b.lv, moved: 1 }); return { ok: true }; }

// ---------------------------------------------------------------- who carries a nuclear warhead to p: a missile from a base, or a bomber within its reach
export function carrier(G, n, p) {
  const m = force(G, n); let b = null; for (const k of Object.keys(KINDS)) { if (!KINDS[k].nk || !(m?.st[k] > 0)) continue; const f = fromBase(G, n, k, p, true); if (!f) continue; const v = KINDS[k].sly + (k === 'icbm' ? .1 : 0); if (!b || v > b.v) b = { by: 'base', kind: k, from: f.b.p, km: f.d, v, slip: slip(G, n, k) }; } if (b) return b;
  for (const w of wingsOf(G, n)) { if (!w.u.some(u => ['bomber', 'attack'].includes(G.DB.unit[u[0]].job) || G.DB.unit[u[0]].era > 5)) continue; const d = G.DB.dist(w.at, p); if (d <= 1.3 * wingKm(G, w) && (!b || d < b.km)) b = { by: 'wing', w: w.id, unit: w.u.find(u => ['bomber', 'attack'].includes(G.DB.unit[u[0]].job))?.[0] || w.u[0][0], from: w.at, km: d, slip: .8 }; } return b;
}
export function useCarrier(G, n, c) { if (c.by === 'base') { const m = force(G, n); m.st[c.kind]--; if (!m.st[c.kind]) delete m.st[c.kind]; } else { const w = wingsOf(G, n).find(x => x.id === c.w); if (w) { w.mp = 0; w.org = Math.max(10, w.org - 25); } } }

// ---------------------------------------------------------------- orders: act base | make | learn | stop | fire | move | drop
export function missileOrder(G, n, c) {
  switch (c.act) {
    case 'base': return buildBase(G, n, c.p); case 'make': return make(G, n, c.kind, c.num); case 'learn': return learn(G, n, c.up); case 'fire': return fire(G, n, c.p, c.kind, c.num); case 'move': return shiftBase(G, n, c.p, c.to);
    case 'stop': { const m = force(G, n); if (!m?.run) return no('개량하고 있는 것이 없습니다.'); const g = Math.round(learnCost(G, n, m.run.k) * .5 * m.run.t / m.run.m); G.S.N[n].gold += g; delete m.run; return { ok: true, gold: g }; }
    case 'drop': { const b = baseAt(G, n, c.p); if (!b) return no('그곳에는 발사 기지가 없습니다.'); const m = force(G, n); m.b = m.b.filter(x => x !== b); trimStock(G, n); return { ok: true }; }
  } return no('알 수 없는 명령입니다.');
}
const learnCost = (G, n, k) => unit(G, n) * (2.2 + 1.8 * upOf(G, n, k)) * (UPS[k].max === 1 ? 1.4 : 1);

// ---------------------------------------------------------------- once a turn: lost bases, workshops, and the launches of the computer's nations
export function missileTurn(G, opt = {}) {
  const { S, C } = G; for (const n of C.order) {
    const q = S.N[n], m = q.ms; if (!q.alive) { if (m) delete q.ms; continue; } if (m) { for (const b of m.b.slice()) { const x = S.P[b.p]; if (x.o === n && x.c === n || x.c >= 0 && x.c !== n && sameBloc(G, n, x.c) && x.o === n) continue; if (x.c === n && x.o < 0) continue; loseBase(G, n, b, 'taken'); if (n === S.me) news(G, 'army', upOf(G, n, 'move') && m.b.length ? '발사 기지를 빼앗겼지만 미사일은 다른 기지로 옮겼습니다.' : '발사 기지를 빼앗겼습니다. 그곳의 미사일도 잃었습니다.', 2, { p: b.p, ic: 'rocket' }); }
      if (m.run && --m.run.t <= 0) { const k = m.run.k; m.up[k] = Math.min(UPS[k].max, (m.up[k] || 0) + 1); delete m.run; if (n === S.me) { news(G, 'arms', `미사일의 '${UPS[k].ko}' 개량을 마쳤습니다.`, 1, { ic: 'rocket' }); fx(G, { k: 'msup', n, up: k, lv: m.up[k] }); } } if (!m.b.length && !allStock(G, n) && !Object.keys(m.up).length && !m.run) delete q.ms; }
    const me = n === S.me && !opt.auto; if (C.N[n].era >= 6 && (!me || q.auto?.mil)) plan(G, n, me);
  }
}
function plan(G, n, me) {
  const { S, DB, C } = G, q = S.N[n], c = C.N[n], e = c.ec; if (!e || !canBase(G, n)) return; const m = q.ms, war = c.enemies.size > 0, want = c.rank <= 4 ? 3 : c.rank <= 12 ? 2 : q.nuke > 0 || c.rank <= 34 ? 1 : 0, L = m?.b || [];
  if (L.length < want && q.gold > .3 * e.rev && chance(S, q.nuke > 0 && !L.length ? .8 : .25)) { const p = site(G, n, L.map(b => b.p)); if (p >= 0) buildBase(G, n, p); } else if (L.length && c.rank <= 20 && q.gold > .9 * e.rev && chance(S, .12)) { const b = L.find(b => b.lv < 3); if (b) buildBase(G, n, b.p); }
  if (!q.ms?.b.length) return; const room = roomOf(G, n), have = allStock(G, n), K = kindsOf(G, n); if (have < room * (war ? .9 : .55) && q.gold > (war ? .2 : .35) * e.rev && K.length) { const nk = q.nuke > 0 && stockOf(G, n, 'icbm') + stockOf(G, n, 'ballistic') < q.nuke && K.includes('icbm') ? 'icbm' : K[Math.floor(rnd(S) * K.length)], r = makeInfo(G, n, nk, 1); const k = Math.min(r.most, war ? 4 : 2); if (k > 0 && r.one.gold * k < .3 * q.gold) make(G, n, nk, k); }
  if (!q.ms.run && c.rank <= 25 && q.gold > .7 * e.rev && chance(S, .15)) { const U = Object.keys(UPS).filter(k => { const r = learnInfo(G, n, k); return r.ok && r.cost.gold < .4 * q.gold; }); if (U.length) learn(G, n, U[Math.floor(rnd(S) * U.length)]); }
  if (me || !war || !allStock(G, n) || !chance(S, .55)) return; const T = targets(G, n).slice(0, 4); for (const o of c.enemies) if (!(o === S.me && holdsBack(G, n))) for (const b of force(G, o)?.b || []) if (S.P[b.p].c >= 0 && atWar(G, n, S.P[b.p].c)) T.push({ p: b.p, v: 1.5 }); if (!T.length) return; T.sort((a, b) => b.v - a.v);
  for (const t of T) { const C2 = K.map(k => [k, fireInfo(G, n, t.p, k, 3)]).filter(x => x[1].ok && x[0] !== 'icbm').sort((a, b) => a[1].stop - b[1].stop); if (C2.length) { fire(G, n, t.p, C2[0][0], Math.min(C2[0][1].most, 1 + Math.floor(rnd(S) * 3))); return; } } void DB;
}
// a good place: our own quiet land away from the borders, not a great city
export function site(G, n, used = []) {
  const { S, DB, C } = G; let b = -1, bs = -1e9; for (const p of C.N[n].provs) { const x = S.P[p]; if (x.c !== n || used.includes(p) || x.nw !== undefined && S.turn - x.nw < 3 || enemyCorpsAt(G, n, p)) continue; let line = 0; for (const [r] of DB.P[p].adj) if (r < DB.NP && S.P[r].o !== n && S.P[r].o >= 0) line = 1; let s = -1.4 * line - Math.sqrt(x.pop) / 90 + .2 * x.b[TI.road] + x.ig / 120 - (x.un > 40 ? 1 : 0) + (S.N[n].cap === p ? -1 : 0) - (DB.P[p].tiny || DB.P[p].area < 4000 ? 1.5 : 0); /* not on a small island */ for (const u of used) s -= Math.max(0, 1 - DB.dist(p, u) / 900); if (s > bs) { bs = s; b = p; } } return b;
}

// ---------------------------------------------------------------- missiles that armies used to carry go into bases; whoever has nuclear weapons has the means to send them
export function store(G, n, table = null) {
  const { S, DB, C } = G, q = S.N[n]; let k = 0; const gun = bestUnit(G, n, 'rng'), bag = {}; for (const i of C.N[n].corps) { const c = S.K[i]; if (!c || c.k !== 'land') continue; for (const u of c.u) if (DB.unit[u[0]]?.cat === 'msl') { const kd = KINDS[u[0]] ? u[0] : 'ballistic'; bag[kd] = (bag[kd] || 0) + 2; k++; if (gun) u[0] = gun.id; } } if (!canBase(G, n) || !(k || q.nuke > 0)) return 0;
  const c = C.N[n], want = Math.min(baseLimit(G, n), c.rank <= 4 ? 3 : c.rank <= 14 ? 2 : 1), m = own(G, n); while (m.b.length < want) { const p = site(G, n, m.b.map(b => b.p)); if (p < 0) break; m.b.push({ p, lv: c.rank <= 4 ? 2 : 1, t: S.turn - 5 }); } if (!m.b.length) { delete q.ms; return 0; }
  if (q.nuke > 0) { const kd = canKind(G, n, 'icbm') && (c.rank <= 14 || q.nuke > 3) ? 'icbm' : 'ballistic'; bag[kd] = Math.max(bag[kd] || 0, q.nuke); while (m.b.reduce((s, b) => s + CAP[b.lv], 0) < q.nuke + 4 && m.b.some(b => b.lv < 3)) m.b.find(b => b.lv < 3).lv++; } if (canKind(G, n, 'cruise') && k) bag.cruise = Math.max(bag.cruise || 0, 2); if (canKind(G, n, 'hypersonic') && k) bag.hypersonic = Math.max(bag.hypersonic || 0, 1);
  const room = roomOf(G, n); let used = 0; for (const kd of ['icbm', 'hypersonic', 'cruise', 'ballistic', 'orbstrike']) { const x = Math.min(bag[kd] || 0, Math.max(0, room - used)); if (x > 0) { m.st[kd] = (m.st[kd] || 0) + x; used += x; } } if (table) Object.assign(m.up, table); return k;
}
