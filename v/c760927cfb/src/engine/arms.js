// The workshop: weapons are developed, made better, bought and sold, captured and given to the troops. The weapons themselves stand in data/arms.js.
// A nation keeps q.wp = { d: [numbers of the weapons it has developed], b: [those it bought and cannot build better itself], c: [those it captured from an enemy],
//   k: {weapon: [steps of fire, of armour, of cheapness]}, r: [{i: weapon, w: -1 new or the way 0..2, p: 0..1 done, g: gold paid}], m: {branch: weapon the player prefers}, nm: {weapon: own name}, tp: [[weapon, count], ...] own corps }
// S.wf = {weapon: [nation, year]} who had it first in this world.
import { ERAS, CATS } from '../data/rules.js'; import { CULTURES } from '../data/canon.js'; import { COREJOB, WAYS, TODAY, TODAY_RUN, COND } from '../data/arms.js';
import { clamp, rnd, chance, josa } from '../core/util.js';
import { TI, has, atWar, sameBloc, treaty, addOpinion, news, chron, fx, isAtWar } from './core.js';
import { stepAt } from './db.js'; import { nationName } from './names.js'; import { regMen, kit, UNIT_GOLD, lacksRes, upgradeCost, upgrade } from './military.js'; import { cash } from './money.js'; import { newArms } from './air.js'; import { opinion, offer } from './diplomacy.js';
const no = why => ({ ok: false, why });
export const armName = (G, n, id) => G.S.N[n]?.wp?.nm?.[id] || G.DB.unit[id]?.ko || '';
export const powerOf = u => .475 * u.sh + .585 * u.fi + .55 * u.df;

// ---------------------------------------------------------------- who has what
export function condOk(G, n, u) {
  if (!u.cond) return true; const q = G.S.N[n], c = G.C.N[n], st = CULTURES[q.cu]?.style;
  switch (u.cond) { case 'desert': return c.provs.some(p => G.DB.P[p].ter === 'desert'); case 'ivory': return !!c.lux?.has('ivory') || st === 'south' && c.provs.some(p => G.DB.P[p].ter === 'jungle' || G.DB.P[p].ter === 'savanna'); case 'pole': return q.cu === 'plk'; case 'east': return st === 'east'; case 'longbow': return q.cu === 'bri' || q.cu === 'cel'; case 'korea': return q.cu === 'kor'; case 'norse': return q.cu === 'nor'; case 'greek': return q.cu === 'gre'; } return true;
}
// two ages later a weapon is no secret any more: whoever has the learning can build it
export function known(G, n, u) { if (u.tech && !has(G, n, u.tech)) return false; if (!u.dev) return true; let w = G.S.N[n].wp; if (!w) { if (!G.S.wf) return !!u.core; /* a nation that was born a moment ago */ armsFill(G); w = G.S.N[n].wp; if (!w) return !!u.core; } return w.d.includes(u.no) || !u.core && G.C.N[n].era >= u.era + 2 && condOk(G, n, u); }
export const levels = (G, n, id) => G.S.N[n]?.wp?.k?.[id] || null;
export const stepsOf = (G, n, id) => { const k = levels(G, n, id); return k ? k[0] + k[1] + k[2] : 0; };
export const bought = (G, n, u) => !!G.S.N[n].wp?.b?.includes(u.no);
// cost of one regiment, compared with the men in it
export const priceOf = (G, n, u) => { const k = levels(G, n, u.id); return u.cost * (k ? 1 - WAYS[2].v * k[2] : 1) * (bought(G, n, u) ? 1.1 : 1); };

// ---------------------------------------------------------------- which weapon the troops get
const worth = u => u.tier + (COREJOB.has(u.job) ? 0 : -.45);
export function bestUnit(G, n, cat) { const pre = G.S.N[n].wp?.m?.[cat]; let b = null; for (const u of G.DB.units) if (u.cat === cat && known(G, n, u)) { if (u.id === pre) return u; if (!b || worth(u) > worth(b)) b = u; } return b; }
// the other weapons of a branch that are worth taking along, the best of each kind
export function others(G, n, main) { if (!main) return []; const J = {}; for (const u of G.DB.units) { if (u.cat !== main.cat || u.job === main.job || u.tier < main.tier - (u.era < main.era ? .8 : 1.7) || powerOf(u) < .6 * powerOf(main) || !known(G, n, u) || u.need === 'horse' && lacksRes(G, n, 'horse')) continue; if (!J[u.job] || u.tier > J[u.job].tier) J[u.job] = u; } return Object.values(J); }
export function guards(G, n, inf) { const J = {}; for (const u of G.DB.units) if (u.cat === 'def' && known(G, n, u) && (!inf || powerOf(u) >= .68 * powerOf(inf)) && (!J[u.job] || u.tier > J[u.job].tier)) J[u.job] = u; return Object.values(J); }
// a corps of the size asked for: cnt = regiments of each branch, best = the main weapon of each. Its second weapons change from corps to corps
export function mixIn(G, n, cnt, best) {
  const out = [], t = G.S.nk; const put = (id, k) => { if (k > 0) { const e = out.find(x => x[0] === id); if (e) e[1] += k; else out.push([id, k]); } }; const D = guards(G, n, best.inf); let slots = cnt.inf >= 6 ? 2 : cnt.inf >= 4 ? 1 : 0; const def = []; while (slots > 0 && D.length) { const u = D.splice(t % D.length, 1)[0]; def.push(u); slots--; cnt.inf--; }
  for (const k of ['inf', 'mob', 'rng', 'eng', 'air', 'msl']) { const c = cnt[k]; if (!c || !best[k]) continue; const O = others(G, n, best[k]), two = !O.length ? 0 : k === 'inf' ? c >= 5 ? 1 : 0 : c >= 3 ? Math.round(c / 3) : c === 2 ? t % 2 : t % 3 === 2 ? 1 : 0; put(best[k].id, c - two); if (two) put(O[t % O.length].id, two); } for (const u of def) put(u.id, 1); return out;
}
// what a regiment is given when it gets new arms: the next weapon of its own kind, or the main weapon of its branch when that is far better
export function successor(G, n, a) { let j = null; for (const u of G.DB.units) if (u.cat === a.cat && u.job === a.job && u.tier > a.tier && known(G, n, u) && (!j || u.tier > j.tier)) j = u; if (a.cat === 'def') return j; const m = bestUnit(G, n, a.cat); if (!m) return j; const far = m.tier >= a.tier + .8 && powerOf(m) > powerOf(a); if (j && !(far && j.tier < m.tier - 1.7)) return j; return far || m.job === a.job && m.tier > a.tier ? m : null; }

// ---------------------------------------------------------------- weapon against weapon
// for each kind of enemy: how much of their army it is, times how many of our regiments are made against it. Returns [[words, share], ...], the greatest first
const PAIR = 1.9, ONE = .15, ALL = .24;
export function versus(G, A, D) {
  const K = {}, E = {}; let a = 0, d = 0; for (const c of D) for (const [id, hp] of c.u) { d += hp; for (const t of G.DB.unit[id].tag) K[t] = (K[t] || 0) + hp; } for (const c of A) for (const [id, hp] of c.u) { a += hp; const v = G.DB.unit[id].vs; for (const t in v) E[t] = (E[t] || 0) + hp * v[t]; } if (!a || !d) return [];
  const L = []; let s = 0; for (const t in E) if (K[t]) { const v = Math.min(ONE, PAIR * E[t] / a * K[t] / d); if (v > .004) { L.push([t, v]); s += v; } } const f = s > ALL ? ALL / s : 1; return L.map(([t, v]) => [t, v * f]).sort((x, y) => y[1] - x[1]);
}
// arms of the beaten that fall into the hands of the winner
export function loot(G, n, ids) { const q = G.S.N[n], w = q.wp; if (!w) return; for (const id of ids) { const u = G.DB.unit[id]; if (!u?.dev || known(G, n, u) || w.c?.includes(u.no) || u.era > G.C.N[n].era + 1) continue; (w.c = w.c || []).push(u.no); if (n === G.S.me) news(G, 'arms', `적의 ${josa(u.ko, '을')} 빼앗았습니다. 이 무기를 개발하는 시간이 줄어듭니다.`, 1, { ic: 'arms', arm: id }); } }

// ---------------------------------------------------------------- developing
export const slotsOf = (G, n) => { const e = G.C.N[n].era; return 1 + (e >= 4 ? 1 : 0) + (e >= 6 ? 1 : 0); };
const OLDAGE = [600, 400, 200, 80, 35, 15, 18, 25]; // years after which a weapon is known all over the world
const friend = (G, n, o) => treaty(G, n, o, 'ally') || sameBloc(G, n, o);
// how many nations have it, and which of our friends
function spread(G, n, u) { let k = 0, f = -1; for (const o of G.C.order) if (o !== n && G.S.N[o].alive && known(G, o, u)) { k++; if (f < 0 && friend(G, n, o)) f = o; } return { k, f }; }
// what would it take? id: weapon, way: 0..2 for a weapon we have
export function devInfo(G, n, id, way = -1) {
  const { S, C, DB } = G, u = DB.unit[id], q = S.N[n], c = C.N[n], w = q.wp; if (!u || !w) return no('알 수 없는 무기입니다.'); const mine = known(G, n, u), buy = bought(G, n, u), fresh = !mine || buy && w.d.includes(u.no); const L = stepsOf(G, n, id);
  if (u.tech && !has(G, n, u.tech)) return { ...no(`먼저 '${DB.tech[u.tech].ko}' 기술이 있어야 합니다.`), need: u.tech }; if (!mine && !condOk(G, n, u)) return { ...no(COND[u.cond]), cond: 1 };
  if (!fresh) { if (L >= 3) return { ...no('이미 끝까지 개량했습니다.'), full: 1 }; way = clamp(Math.round(way), 0, 2); } else way = -1;
  const F = [], add = (k, v) => { if (Math.abs(v) >= .01) F.push([k, v]); }; let camp = 0; for (const p of c.provs) camp = Math.max(camp, S.P[p].b[TI.camp]); add('군사 시설', .03 * camp); if (isAtWar(G, n)) add('전쟁의 다급함', .2); add('연구 예산', (q.bud.res - 2) * .08);
  let cheap = 1; if (fresh) { let ex = 0; for (const k in w.k || {}) { const x = DB.unit[k]; if (x && x.cat === u.cat && x.tier < u.tier && x.tier > u.tier - 3) ex = Math.max(ex, stepsOf(G, n, k)); } add('앞선 무기를 개량한 경험', .08 * ex); const sp = spread(G, n, u); if (sp.f >= 0) { add(`${nationName(G, sp.f)}의 도움`, .3); cheap -= .2; } if (w.c?.includes(u.no)) { add('빼앗은 무기를 뜯어봄', .4); cheap -= .15; } if (buy) { add('들여온 무기로 익힘', .5); cheap -= .35; } if (sp.k >= 8 || S.year - u.year > OLDAGE[u.era]) { add('이미 널리 알려진 무기', .25); cheap -= .15; } const ahead = (u.year - S.year) / Math.max(1, stepAt(S.year)); if (ahead > 1) add('시대를 앞선 도전', -Math.min(.6, ahead / 14)); }
  const T = fresh ? (u.era < 3 ? 3 : 4) + (u.cost >= 7 && u.cat !== 'nav' || u.cost >= 9 ? 1 : 0) : 3, sp = Math.max(.3, F.reduce((s, x) => s + x[1], 1)) / T, run = w.r.find(r => r.i === id), left = Math.max(1, Math.ceil((1 - (run?.p || 0)) / sp - 1e-9)); const rev = c.ec?.rev || 1, gold = Math.round((u.cost * regMen(G) * kit(G, n) * UNIT_GOLD * (fresh ? 3 : .9 + .5 * L) + rev * (fresh ? .10 : .06)) * Math.max(.35, cheap)), cost = { gold, mat: Math.round(gold * .25) };
  const r = { ok: true, u, way, fresh, F, sp, left, cost, run, L }; if (run) return { ...r, ok: false, why: '지금 개발하고 있습니다.' }; if (w.r.length >= slotsOf(G, n)) return { ...r, ok: false, why: '개발소가 모두 바쁩니다. 하던 일이 끝나면 시작할 수 있습니다.', busy: 1 }; if (q.gold < cost.gold) return { ...r, ok: false, why: '돈이 부족합니다.' }; if (q.mat < cost.mat) return { ...r, ok: false, why: '자재가 부족합니다.' }; return r;
}
export function startDev(G, n, id, way) { const r = devInfo(G, n, id, way); if (!r.ok) return r; const q = G.S.N[n]; q.gold -= r.cost.gold; q.mat -= r.cost.mat; q.wp.r.push({ i: id, w: r.way, p: 0, g: r.cost.gold }); return { ok: true, id, left: r.left, cost: r.cost }; }
export function cancelDev(G, n, id) { const w = G.S.N[n].wp, i = w ? w.r.findIndex(r => r.i === id) : -1; if (i < 0) return no('개발하고 있지 않습니다.'); const [r] = w.r.splice(i, 1), back = Math.round((r.g || 0) * .5 * (1 - r.p)); G.S.N[n].gold += back; return { ok: true, back }; }
function gain(G, n, u) { const w = G.S.N[n].wp; if (!w.d.includes(u.no)) w.d.push(u.no); if (w.b) { w.b = w.b.filter(x => x !== u.no); if (!w.b.length) delete w.b; } if (w.c) { w.c = w.c.filter(x => x !== u.no); if (!w.c.length) delete w.c; } }
function done(G, n, r) {
  const { S, DB } = G, u = DB.unit[r.i], w = S.N[n].wp, me = n === S.me; if (r.w >= 0) { const k = (w.k = w.k || {})[r.i] || (w.k[r.i] = [0, 0, 0]); if (k[0] + k[1] + k[2] < 3) k[r.w]++; if (me) { news(G, 'arms', `${josa(armName(G, n, r.i), '을')} 더 좋게 고쳤습니다. ${josa(WAYS[r.w].ko, '이')} 나아졌습니다.`, 2, { ic: 'arms', arm: r.i, step: r.w }); fx(G, { k: 'arms', n, id: r.i, w: r.w }); } return; }
  gain(G, n, u); const first = !(S.wf = S.wf || {})[r.i]; if (first) S.wf[r.i] = [n, S.year]; const nm = nationName(G, n);
  if (first && u.year > S.y0) { chron(G, 'arms', n, `${josa(nm, '이')} 세계에서 처음으로 ${josa(u.ko, '을')} 만들어 냈다.`, me || u.core ? { big: u.core ? 1 : 0 } : {}); S.N[n].auth = Math.min(100, S.N[n].auth + 5); }
  if (me) { news(G, 'arms', first ? `세계에서 처음으로 ${josa(u.ko, '을')} 만들어 냈습니다.` : `${u.ko} 개발을 마쳤습니다. 이제 부대에 줄 수 있습니다.`, 2, { ic: 'arms', arm: r.i, first: first ? 1 : 0 }); fx(G, { k: 'arms', n, id: r.i, w: -1, first: first ? 1 : 0 }); }
  else if (S.me >= 0 && S.met[n] && u.core && (atWar(G, n, S.me) || G.C.N[S.me].border.has(n) || G.C.N[n].rank <= 5)) news(G, 'arms', `${josa(nm, '이')} ${josa(u.ko, '을')} 갖추었습니다.${known(G, S.me, u) ? '' : ' 우리에게는 아직 없는 무기입니다.'}`, atWar(G, n, S.me) ? 1 : 0, { n, ic: 'arms', arm: r.i });
}

// ---------------------------------------------------------------- buying and selling
export function sellersOf(G, n, u) { const L = []; for (const o of G.C.order) if (o !== n && G.S.N[o].alive && known(G, o, u) && !bought(G, o, u) && !atWar(G, n, o) && (friend(G, n, o) || treaty(G, n, o, 'trade') && opinion(G, o, n) >= 12)) L.push(o); return L.sort((a, b) => (friend(G, n, b) ? 1 : 0) - (friend(G, n, a) ? 1 : 0) || opinion(G, b, n) - opinion(G, a, n)); }
export function buyInfo(G, n, id) { const { DB, S } = G, u = DB.unit[id], q = S.N[n]; if (!u?.dev || known(G, n, u)) return no('이미 가진 무기입니다.'); if (u.cond) return no('다른 나라에서 사 올 수 없는 무기입니다.'); const L = sellersOf(G, n, u); if (!L.length) return no('팔 수 있는 우방이 없습니다. 이 무기를 가진 나라와 동맹이나 교역 협정을 맺으면 사 올 수 있습니다.'); if (!has(G, n, u.tech) && G.C.N[n].era < u.era) return no('아직 다룰 수 없는 무기입니다.'); const gold = Math.round((u.cost * regMen(G) * kit(G, n) * UNIT_GOLD * 5 + (G.C.N[n].ec?.rev || 1) * .16) * (friend(G, n, L[0]) ? .85 : 1)), r = { ok: true, from: L[0], cost: { gold, mat: 0 } }; if (!has(G, n, u.tech)) return { ...r, ok: false, why: `먼저 '${DB.tech[u.tech].ko}' 기술이 있어야 합니다.`, need: u.tech }; if (q.gold < gold) return { ...r, ok: false, why: '돈이 부족합니다.' }; return r; }
export function buyArm(G, n, id) { const r = buyInfo(G, n, id); if (!r.ok) return r; return deliver(G, n, r.from, G.DB.unit[id], r.cost.gold); }
function deliver(G, n, o, u, gold) { const { S } = G, w = S.N[n].wp; S.N[n].gold -= gold; S.N[o].gold += Math.round(gold * .8); w.d.push(u.no); (w.b = w.b || []).push(u.no); w.r = w.r.filter(r => r.i !== u.id); addOpinion(G, n, o, 4); fx(G, { k: 'deal', a: o, b: n, id: u.id }); if (n === S.me) news(G, 'arms', `${nationName(G, o)}에서 ${josa(u.ko, '을')} 들여왔습니다.`, 1, { n: o, ic: 'arms', arm: u.id }); else if (o === S.me) news(G, 'arms', `${josa(nationName(G, n), '이')} 우리 ${josa(armName(G, o, u.id), '을')} 사 갔습니다.`, 1, { n, ic: 'arms', arm: u.id }); return { ok: true, from: o, id: u.id }; }
// another nation asks the player for a weapon: the answer to its letter
export function sellTo(G, me, o, id, gold) { const u = G.DB.unit[id]; if (!u || known(G, o, u) || !known(G, me, u) || !has(G, o, u.tech)) return no('이미 지나간 거래입니다.'); if (atWar(G, me, o)) return no('전쟁 중인 나라입니다.'); if (G.S.N[o].gold < gold) return no('상대가 값을 치를 돈이 없습니다.'); if (!G.S.N[o].wp) G.S.N[o].wp = born(G, o); return deliver(G, o, me, u, gold); }

// ---------------------------------------------------------------- the player's own wishes
export function setMain(G, n, id) { const u = G.DB.unit[id], w = G.S.N[n].wp; if (!u || !w || !known(G, n, u)) return no('아직 갖추지 못한 무기입니다.'); w.m = w.m || {}; if (w.m[u.cat] === id) { delete w.m[u.cat]; return { ok: true, off: 1 }; } w.m[u.cat] = id; return { ok: true }; }
export function nameArm(G, n, id, name) { const u = G.DB.unit[id], w = G.S.N[n].wp; if (!u || !w || !known(G, n, u)) return no('아직 갖추지 못한 무기입니다.'); name = String(name ?? '').replace(/[<>&\u0000-\u001f]/g, '').trim().slice(0, 14); w.nm = w.nm || {}; if (!name || name === u.ko) delete w.nm[id]; else w.nm[id] = name; return { ok: true }; }
export function setOwn(G, n, L) { const w = G.S.N[n].wp; if (!w) return no('아직 정할 수 없습니다.'); if (!Array.isArray(L)) { delete w.tp; return { ok: true }; } const M = new Map(); let s = 0; for (const e of L.slice(0, 24)) { const u = G.DB.unit[e?.[0]], k = Math.round(+e?.[1]); if (!u || realm(u.cat) || !(k > 0) || !known(G, n, u)) continue; const x = Math.min(k, 16 - s); if (x <= 0) break; M.set(u.id, (M.get(u.id) || 0) + x); s += x; } if (s < 2) return no('연대를 둘 이상 골라 주세요.'); w.tp = [...M]; return { ok: true, n: s }; }
export function ownMix(G, n, size) { const L = (G.S.N[n].wp?.tp || []).filter(([id]) => !realm(G.DB.unit[id]?.cat) && known(G, n, G.DB.unit[id])); const s = L.reduce((a, x) => a + x[1], 0); if (!s) return null; if (!size || size === s) return L.map(x => x.slice()); const R = L.map(([id, k]) => [id, Math.floor(k * size / s), k * size / s % 1]); let left = size - R.reduce((a, x) => a + x[1], 0); for (const r of R.slice().sort((a, b) => b[2] - a[2])) if (left-- > 0) r[1]++; return R.filter(r => r[1] > 0).map(r => [r[0], r[1]]); }
// what fights on the ground, at sea, in the air and from a base does not change places: 0 land, 1 sea, 2 air, 3 missiles
export const realm = cat => cat === 'nav' ? 1 : cat === 'air' ? 2 : cat === 'msl' ? 3 : 0;
const troop = (G, n, i) => G.S.K[i] || (G.S.N[n].air || []).find(w => w.id === i) || null, troops = (G, n) => G.C.N[n].corps.map(i => G.S.K[i]).filter(Boolean).concat(G.S.N[n].air || []);
// k regiments of one corps change their arms: riflemen climb into helicopters, horsemen into tanks
export function refitInfo(G, n, cid, from, to, k = 1) { const { S, DB } = G, c = troop(G, n, cid), a = DB.unit[from], b = DB.unit[to], q = S.N[n]; if (!c || c.o !== n) return no('우리 부대가 아닙니다.'); if (!a || !b || from === to) return no('바꿀 무기를 골라 주세요.'); if (!known(G, n, b)) return no('아직 갖추지 못한 무기입니다.'); if (realm(a.cat) !== realm(b.cat)) return no('육군과 해군, 공군의 무기는 서로 바꿀 수 없습니다.'); const have = c.u.filter(u => u[0] === from).length; if (!have) return no('그런 부대가 없습니다.'); k = clamp(Math.round(k) || 1, 1, have); const x = Math.max(priceOf(G, n, b) * .35, priceOf(G, n, b) - priceOf(G, n, a) * .6) * regMen(G) * kit(G, n) * UNIT_GOLD * (lacksRes(G, n, b.need) ? 1.6 : 1) * k, cost = { gold: Math.round(x), mat: Math.round(x * .35) }, r = { ok: true, cost, k, have }; if (c.k !== 'sea' && (c.at >= DB.NP || !(S.P[c.at].c === n || sameBloc(G, n, S.P[c.at].c)))) return { ...r, ok: false, why: '우리 땅에서만 장비를 바꿀 수 있습니다.' }; if (q.gold < cost.gold) return { ...r, ok: false, why: '돈이 부족합니다.' }; if (q.mat < cost.mat) return { ...r, ok: false, why: '자재가 부족합니다.' }; return r; }
export function refit(G, n, cid, from, to, k) { const r = refitInfo(G, n, cid, from, to, k); if (!r.ok) return r; const c = troop(G, n, cid), q = G.S.N[n]; q.gold -= r.cost.gold; q.mat -= r.cost.mat; let m = r.k; for (const u of c.u) if (m > 0 && u[0] === from) { u[0] = to; u[2] = Math.round(u[2] * (G.DB.unit[from].cat === G.DB.unit[to].cat ? .75 : .5)); m--; } c.org = Math.max(15, c.org - 20 * r.k / c.u.length); c.mp = 0; return { ok: true, cost: r.cost, k: r.k }; }

// ---------------------------------------------------------------- one weapon for the whole army. all: 0 the old arms of its kind, 1 every regiment of its branch, 2 every regiment that can carry it at all
const swapPrice = (G, n, a, b) => Math.max(priceOf(G, n, b) * .35, priceOf(G, n, b) - priceOf(G, n, a) * .6) * regMen(G) * kit(G, n) * UNIT_GOLD * (lacksRes(G, n, b.need) ? 1.6 : 1);
const takes = (a, b, all) => a.id !== b.id && realm(a.cat) === realm(b.cat) && (all > 1 || a.cat === b.cat && (all === 1 || powerOf(a) < powerOf(b) && (a.job === b.job || a.tier < b.tier - .7)));
const homeland = (G, n, c) => c.k === 'sea' || c.at < G.DB.NP && (G.S.P[c.at].c === n || sameBloc(G, n, G.S.P[c.at].c));
// {n, corps: how many regiments of how many armies should change, gold, mat: what all of it costs, have: who carries it already, away: regiments that stand abroad, now: {n, corps, gold, mat} as far as the treasury reaches today, L: [[army, old arms, how many]]}
export function rollInfo(G, n, id, all = 0, o = {}) {
  const { S, DB, C } = G, b = DB.unit[id], q = S.N[n]; if (!b || !known(G, n, b)) return no('아직 갖추지 못한 무기입니다.'); const W = [], P = new Map(), T = new Set(), r = { ok: true, n: 0, corps: 0, gold: 0, mat: 0, have: 0, away: 0, now: { n: 0, corps: 0, gold: 0, mat: 0 }, L: [] }, busy = o.calm ? new Set((q.ops || []).flatMap(x => x.cs)) : null; let gold = q.gold * (o.part ?? 1), mat = q.mat * (o.part ?? 1);
  for (const c of troops(G, n)) { const i = c.id, M = new Map(); for (const [u] of c.u) { if (u === id) { r.have++; continue; } if (takes(DB.unit[u], b, all)) M.set(u, (M.get(u) || 0) + 1); } if (!M.size) continue; r.corps++; const home = homeland(G, n, c); for (const [u, k] of M) { let x = P.get(u); if (x === undefined) P.set(u, x = swapPrice(G, n, DB.unit[u], b)); r.n += k; r.gold += x * k; r.mat += x * k * .35; if (!home) r.away += k; else if (!busy?.has(i)) W.push([i, u, k, x]); } }
  if (!r.n) return { ...r, ok: false, none: 1, why: r.have ? '모든 부대가 이미 갖추었습니다.' : '이 무기로 바꿀 만한 부대가 없습니다.' };
  for (const [i, u, k, x] of W.sort((x, y) => DB.unit[x[1]].tier - DB.unit[y[1]].tier || x[0] - y[0])) { const m = Math.min(k, Math.floor(gold / x), Math.floor(mat / (x * .35))); if (!(m >= 1)) continue; gold -= m * x; mat -= m * x * .35; r.L.push([i, u, m]); r.now.n += m; r.now.gold += m * x; r.now.mat += m * x * .35; T.add(i); } r.now.corps = T.size;
  for (const z of [r, r.now]) { z.gold = Math.round(z.gold); z.mat = Math.round(z.mat); } return r;
}
function roll(G, n, id, all, o) {
  const r = rollInfo(G, n, id, all, o); if (!r.ok) return r; const { S, DB } = G, q = S.N[n], b = DB.unit[id]; q.gold -= r.now.gold; q.mat -= r.now.mat;
  for (const [i, u, k] of r.L) { const c = troop(G, n, i), f = DB.unit[u].cat === b.cat ? .75 : .5; let m = k; for (const x of c.u) if (m > 0 && x[0] === u) { x[0] = id; x[2] = Math.round(x[2] * f); m--; } c.org = Math.max(15, c.org - 20 * k / c.u.length); c.mp = 0; }
  return { ok: true, n: r.now.n, corps: r.now.corps, gold: r.now.gold, mat: r.now.mat, left: r.n - r.now.n, away: r.away };
}
// the order itself: what can be changed today is changed today, the rest follows turn by turn as money comes in and armies come home (w.ro = {weapon: how far})
export function rollOut(G, n, c) {
  const u = G.DB.unit[c.id], w = G.S.N[n].wp; if (!u || !w) return no('알 수 없는 무기입니다.'); if (c.stop) { if (w.ro) { delete w.ro[c.id]; if (!Object.keys(w.ro).length) delete w.ro; } return { ok: true, stop: 1 }; }
  const all = clamp(Math.round(c.all) || 0, 0, 2), r = roll(G, n, c.id, all, {}); if (!r.ok) return r; const ro = {}; for (const k in w.ro || {}) if (all < 2 && G.DB.unit[k] && G.DB.unit[k].cat !== u.cat) ro[k] = w.ro[k]; if (r.left > 0) ro[c.id] = all; if (Object.keys(ro).length) w.ro = ro; else delete w.ro;
  if (u.cat !== 'def' && u.cat !== 'nav' && bestUnit(G, n, u.cat)?.id !== u.id) (w.m = w.m || {})[u.cat] = u.id; /* new armies get it too */ return r;
}
function rollTurn(G, n) {
  const { S } = G, w = S.N[n].wp; for (const id of Object.keys(w.ro)) { const r = roll(G, n, id, w.ro[id], { part: .5, calm: 1 }), nm = armName(G, n, id); if (!r.ok || r.left <= 0) { delete w.ro[id]; if (n === S.me && (r.ok || r.have)) news(G, 'arms', `모든 부대가 ${josa(nm, '을')} 갖추었습니다.`, 1, { ic: 'arms', arm: id }); } else if (r.n && n === S.me) news(G, 'arms', `${josa(`연대 ${r.n}개`, '이')} ${josa(nm, '을')} 받았습니다. ${r.left}개가 남았습니다.`, 0, { ic: 'arms', arm: id }); } if (!Object.keys(w.ro).length) delete w.ro;
}
// the lasting order (auto.kit): whatever is new goes to the troops by itself, the oldest arms first, for a third of the treasury a turn at most, and never to an army that faces the enemy
function renewAll(G, n) {
  const { S, DB, C } = G, q = S.N[n], E = C.N[n].enemies, busy = new Set((q.ops || []).flatMap(x => x.cs)), L = [], near = p => p < DB.NP && (S.P[p].sg || [p, ...DB.P[p].adj.map(r => r[0])].some(r => C.at[r].some(j => E.has(S.K[j]?.o)))); for (const c of troops(G, n)) { const i = c.id; if (busy.has(i) || !homeland(G, n, c) || E.size && c.k !== 'air' && near(c.at)) continue; const r = upgradeCost(G, n, c); if (r) L.push([i, r, Math.min(...c.u.map(u => DB.unit[u[0]].tier))]); }
  let gold = q.gold * .35, mat = q.mat * .5, k = 0, g = 0; for (const [i, r] of L.sort((a, b) => a[2] - b[2] || a[0] - b[0])) { if (r.gold > gold || r.mat > mat || !(S.K[i] ? upgrade(G, n, i) : newArms(G, n, troop(G, n, i))).ok) continue; gold -= r.gold; mat -= r.mat; g += r.gold; k++; } if (k && n === S.me) news(G, 'arms', `부대 ${k}개에 새 무기를 나누어 주었습니다. ${josa(cash(G, g), '이')} 들었습니다.`, 0, { ic: 'arms' });
}

// ---------------------------------------------------------------- what a nation has at the beginning, and what new nations inherit
const LAGS = [500, 300, 150, 60, 25, 8, 10, 12], RANKS = r => r <= 5 ? .15 : r <= 12 ? .6 : r <= 30 ? 1.3 : r <= 70 ? 3 : 6;
const age = u => { let e = 0; for (let i = 0; i < ERAS.length; i++) if (u.year >= ERAS[i].from) e = i; return e; };
function born(G, n, table = null) { const { S, DB, C } = G, y = S.year, k = S.N[n].k, d = [], rk = RANKS(C.N[n].rank || 99); for (const u of DB.units) { if (!u.dev || u.tech && !has(G, n, u.tech) || !condOk(G, n, u)) continue; const t = table?.[u.id]; if (t !== undefined ? !t.has(k) : u.core ? y < u.year - 8 && table : y - u.year < LAGS[age(u)] * rk) continue; if (!u.core && C.N[n].era >= u.era + 2) continue; d.push(u.no); } return { d, k: {}, r: [] }; }
export function armsStart(G) { const { S, DB } = G, T = S.scen === 'today' ? Object.fromEntries(Object.entries(TODAY).map(([k, v]) => [k, new Set(v.split(' '))])) : {}; S.wf = {}; for (let n = 0; n < S.N.length; n++) if (S.N[n].alive) S.N[n].wp = born(G, n, T); if (S.scen === 'today') for (const [k, id, p] of TODAY_RUN) { const n = S.N.findIndex(q => q.k === k), u = DB.unit[id]; if (n >= 0 && u && !known(G, n, u) && has(G, n, u.tech)) S.N[n].wp.r.push({ i: id, w: -1, p, g: 0 }); } marks(G); }
// who was first is only told of weapons that appear while the game runs
function marks(G) { const { S, DB } = G; for (const u of DB.units) if (u.dev && !S.wf[u.id]) for (const n of G.C.order) if (S.N[n].alive && S.N[n].wp?.d.includes(u.no)) { S.wf[u.id] = [-1, Math.min(S.year, u.year)]; break; } }
// games that were begun before the workshop: everybody keeps the arms the troops carry, the rest goes by the years
export function armsFill(G) { const { S, DB, C } = G; let some = false; S.wf = S.wf || {}; for (let n = 0; n < S.N.length; n++) { const q = S.N[n]; if (!q.alive || q.wp) continue; some = true; q.wp = born(G, n); for (const i of C.N[n].corps) for (const x of S.K[i].u) { const u = DB.unit[x[0]]; if (u?.dev && !q.wp.d.includes(u.no)) q.wp.d.push(u.no); } } if (some) marks(G); return some; }

// ---------------------------------------------------------------- one turn of the workshops
export function armsTurn(G, all = false) {
  const { S, DB, C } = G; armsFill(G);
  for (let n = 0; n < S.N.length; n++) { const q = S.N[n]; if (!q.alive) continue; const w = q.wp; for (const r of w.r.slice()) { const u = DB.unit[r.i]; if (!u || r.w < 0 && known(G, n, u) && !bought(G, n, u)) { w.r = w.r.filter(x => x !== r); continue; } const i = devInfo(G, n, r.i, r.w); r.p = +Math.min(1, r.p + (i.sp || .2) * (n === S.me ? 1 : .85)).toFixed(4); if (r.p >= .9999) { w.r = w.r.filter(x => x !== r); done(G, n, r); } } if (w.ro) rollTurn(G, n); if (n === S.me && q.auto?.kit) renewAll(G, n); }
  for (const n of C.order) { const q = S.N[n]; if (!q.alive || n === S.me && !q.auto?.arms && !all) continue; plan(G, n); }
}
// what the computer develops: first the great steps of every branch, then what helps against the neighbours, then better versions of what it has
export function wishes(G, n) {
  const { S, DB, C } = G, c = C.N[n], q = S.N[n], L = [], foe = {}; const look = o => { for (const x of troops(G, o)) for (const [id] of x.u) for (const t of DB.unit[id].tag) foe[t] = (foe[t] || 0) + 1; }; const E = c.enemies.size ? [...c.enemies] : [...c.border.keys()].slice(0, 4); for (const o of E) if (S.N[o]?.alive) look(o); let all = 0; for (const t in foe) all += foe[t]; const main = {}; for (const k in CATS) main[k] = k === 'def' ? null : bestUnit(G, n, k);
  for (const u of DB.units) { if (!u.dev || u.tech && !has(G, n, u.tech) || known(G, n, u) && !bought(G, n, u) || u.cat === 'nav' && !c.coast || !condOk(G, n, u) || w0(q, u.id)) continue; const m = main[u.cat]; if (m && (u.tier < m.tier - 1 || powerOf(u) < .8 * powerOf(m))) continue; if (u.cat === 'def' && guards(G, n, null).some(x => x.job === u.job && x.tier >= u.tier)) continue; let v = u.core ? 3 + (m ? Math.min(2, u.tier - m.tier) : 1) : 1; if (m && u.tier > m.tier && COREJOB.has(u.job)) v += 1; for (const t in u.vs) v += 2.4 * u.vs[t] * (foe[t] || 0) / Math.max(1, all); if (u.need && lacksRes(G, n, u.need)) v *= .7; if (u.year > S.year) v *= Math.max(.15, 1 - (u.year - S.year) / (16 * stepAt(S.year))); if (bought(G, n, u)) v *= .5; L.push([u.id, v]); } return L.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}
const w0 = (q, id) => q.wp.r.some(r => r.i === id);
function plan(G, n) {
  const { S, DB, C } = G, q = S.N[n], c = C.N[n], me = n === S.me, rk = c.rank || 99; if (q.wp.r.length >= slotsOf(G, n) || !c.ec) return; const p = me ? 1 : rk <= 10 ? .6 : rk <= 30 ? .35 : .2; if (!chance(S, p)) return; const war = isAtWar(G, n), purse = q.gold * (war ? .5 : .6), L = wishes(G, n);
  for (const [id] of L.slice(0, 3)) { const u = DB.unit[id]; if (!me && rk > 20 && !known(G, n, u) && !u.cond && chance(S, .35)) { const o = sellersOf(G, n, u)[0]; if (o !== undefined) { const b = buyInfo(G, n, id); if (b.cost && q.gold * .7 > b.cost.gold) { if (o === S.me) offer(G, n, 'arms', { id, g: b.cost.gold }); else buyArm(G, n, id); return; } } } const r = devInfo(G, n, id); if (r.ok && r.cost.gold < purse) { startDev(G, n, id); return; } }
  /* nothing new to build: the best weapon of one branch is made better */ if (!me && !chance(S, .5)) return; const K = ['inf', 'mob', 'rng', 'air', 'nav', 'def'].map(k => k === 'def' ? guards(G, n, bestUnit(G, n, 'inf'))[0] : bestUnit(G, n, k)).filter(u => u && stepsOf(G, n, u.id) < 3 && (u.cat !== 'nav' || c.coast) && !w0(q, u.id) && (!me || c.corps.some(i => S.K[i].u.some(x => x[0] === u.id)))); if (!K.length) return; const u = K[Math.floor(rnd(S) * K.length)], v = q.ai?.war ?? .5, way = rnd(S) < .34 ? 2 : rnd(S) < .35 + .4 * v ? 0 : 1, r = devInfo(G, n, u.id, way); if (r.ok && r.cost.gold < purse) startDev(G, n, u.id, way);
}
export function armsCommand(G, n, c) { switch (c.act) { case 'start': return startDev(G, n, c.id, c.way); case 'cancel': return cancelDev(G, n, c.id); case 'buy': return buyArm(G, n, c.id); case 'main': return setMain(G, n, c.id); case 'name': return nameArm(G, n, c.id, c.name); case 'own': return setOwn(G, n, c.list); case 'refit': return refit(G, n, c.c, c.from, c.to, c.k); case 'roll': return rollOut(G, n, c); } return no('알 수 없는 명령입니다.'); }
