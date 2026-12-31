// People, food, money, materials, trade, construction, wonders and settlement of free land.
// Units: population in thousands; 1 gold = a year's reference income of 100 people; food in "turns of consumption"; manpower in thousands of men.
import { TRACKS, TRACK_KEYS, POLITY, RESOURCES, FEATS } from '../data/rules.js';
import { clamp, rnd, chance, gauss, josa, qj, table } from '../core/util.js';
import { granary, TI, isNomadic, refreshNation, setOwner, has, maxTier, isAtWar, atWar, sameBloc, treaty, news, chron, fx, sync } from './core.js';
import { TERRAIN, contact, contactFresh, radius, KNOW, canSail, hops } from './geo.js';
import { corpsUpkeep, menOf, regMen, edge } from './military.js';
import { nationName as natName } from './names.js';
import { cityName, stepAt } from './db.js';
import { cash } from './money.js';

const no = why => ({ ok: false, why });
const AI_F = [.82, 1, 1.12, 1.27]; // income of the computer's nations by difficulty
// ---------------------------------------------------------------- budget: five steps each
export const BUDGET = {
  tax:  { ko: '세율',     rate: [.05, .08, .11, .145, .185], names: ['아주 낮음', '낮음', '보통', '높음', '아주 높음'], desc: '세금이 높으면 수입이 늘지만 백성과 상인이 싫어합니다.' },
  army: { ko: '군대 유지', rate: [.55, .8, 1, 1.2, 1.45], names: ['최소', '절약', '보통', '우대', '정예'], desc: '사기와 조직력 회복, 군부 만족도가 달라집니다.' },
  adm:  { ko: '행정',     rate: [.05, .09, .13, .18, .24], names: ['최소', '절약', '보통', '강화', '집중'], desc: '부패를 줄이고 행정력과 통합 속도를 높입니다.' },
  res:  { ko: '학문',     rate: [0, .04, .08, .13, .20], names: ['없음', '적음', '보통', '많음', '집중'], desc: '연구 속도가 달라집니다.' },
  wel:  { ko: '구휼·복지', rate: [0, .04, .08, .14, .22], names: ['없음', '적음', '보통', '넉넉', '풍족'], desc: '농민과 노동자의 만족도, 인구 성장, 역병 피해가 달라집니다.' },
  cult: { ko: '문화·의례', rate: [0, .02, .05, .09, .15], names: ['없음', '적음', '보통', '많음', '성대'], desc: '문화력과 정통성이 달라집니다.' },
};
const sum = b => { let s = 0; for (const v of b) s += v; return s; };
export const RES_F = [.5, .8, 1, 1.2, 1.38], CULT_F = [.5, .8, 1, 1.25, 1.5];
export function setBudget(G, n, key, v) { if (!BUDGET[key] || !(v >= 0 && v <= 4)) return no('잘못된 예산 값입니다.'); G.S.N[n].bud[key] = Math.round(v); refreshNation(G, n); calc(G, n); return { ok: true }; }

// ---------------------------------------------------------------- one province
const K_WORLD = 11500;                                   // thousands of people the whole planet feeds without any technology
// the resources of a province that people can use in this year: L names, k their sum for the production, mr their sum for the materials
const RAW = new Set(['timber', 'stone', 'iron', 'coal', 'oil', 'copper']), RK = { luxury: .06, strategic: .05 };
function usable(G, p) { const { C, S, DB } = G; if (C.urY !== S.year || !C.ur) { C.urY = S.year; C.ur = new Array(DB.NP).fill(null); } const o = C.ur[p]; if (o !== null) return o; const L = DB.P[p].res.filter(r => S.year >= RESOURCES[r].from); let k = 0, mr = 0; for (const r of L) { k += RK[RESOURCES[r].kind] || .03; if (RAW.has(r)) mr += .15; } return C.ur[p] = { L, k, mr }; }
// what the special features of the provinces add now. Kinds of a later age only work for an owner who knows how
const NONE = Object.freeze({ farm: 0, trade: 0, prod: 0, tax: 0, mat: 0, man: 0, res: 0, cult: 0, grow: 0, def: 0, un: 0, ig: 0 });
export const featOn = (G, p, f) => G.S.year >= f.a && G.S.year <= f.b && (FEATS[f.k].era === undefined || (G.C.N[G.S.P[p].o]?.era ?? 0) >= FEATS[f.k].era);
export function feat(G, p) { const { C, S, DB } = G; if (C.ftY !== S.year || !C.ft) { C.ftY = S.year; C.ft = new Array(DB.NP); C.ftE = new Int8Array(DB.NP); } const era = C.N[S.P[p].o]?.era ?? 0; if (C.ft[p] && C.ftE[p] === era) return C.ft[p]; C.ftE[p] = era; /* an owner who enters a new age wakes sleeping features at once */ return C.ft[p] = (() => { let o = NONE; for (const f of DB.feat[p]) if (featOn(G, p, f)) { if (o === NONE) o = { ...NONE }; const e = FEATS[f.k].fx; for (const k in e) o[k] += e[k]; } return o; })(); }
export function provFood(G, p, m) { // how many thousand people the province can feed
  const s = G.DB.soil || soil(G.DB), q = G.S.P[p]; let k = s.k[p] * (1 + m.farm) * (1 + .12 * q.b[TI.farm]); if (s.f[p] & 1) k *= 1.08; if (s.f[p] & 2) k *= 1.05; k *= (q.kf || 1) * (1 + feat(G, p).farm);
  return Math.max(.5, k * (1 - .5 * q.dv / 100) * (s.f[p] & 4 ? 1 : 1 + .04 * Math.min(4, q.b[TI.farm])));
}
const soil = DB => DB.soil = { k: Float64Array.from(DB.P, w => w.cap / 1e4 * K_WORLD), f: Uint8Array.from(DB.P, w => (w.res.includes('grain') ? 1 : 0) + (w.res.includes('fish') ? 2 : 0) + (w.riv > .3 ? 4 : 0)) };
export const control = q => .3 + .7 * q.ig / 100;
export function provIncome(G, p, n, prodRel) { // yearly production relative to the reference income, in thousand reference incomes
  const q = G.S.P[p]; let g = prodRel * (1 + .10 * q.b[TI.prod] + .04 * q.b[TI.trade]) * (1 - .55 * q.dv / 100); const k = usable(G, p).k; g *= (1 + k + feat(G, p).prod) * (q.kp || 1); if (q.au) g *= .95;
  return q.pop * g;
}
// what the treasury really gets from one province in a year
export function provTax(G, p) { const q = G.S.P[p], n = q.o, c = G.C.N[n]; return n < 0 || !c?.own ? 0 : provIncome(G, p, n, 450 * (1 + c.m.prod) / G.DB.refIncome(G.S.year)) * control(q) * (q.au ? .55 : 1) * (q.c === n ? 1 : .25) * c.own.rate * 10 * c.own.bk * (1 + feat(G, p).tax); }
// ---------------------------------------------------------------- the balance sheet of one nation; stored in C.N[n].ec for the interface
// Two steps, so that the result does not depend on the order of the nations: first what each nation has by itself, then what it gets from others.
// same: only the budget changed, so the trade is still what it was
export function calc(G, n, same = false) { calcOwn(G, n); return calcAll(G, n, null, same && G.C.N[n].ec ? G.C.N[n].ec.trade : -1); }
function calcOwn(G, n) {
  const { DB, S, C } = G, q = S.N[n], c = C.N[n], m = c.m, y = S.year, ref = DB.refIncome(y), prodRel = 450 * (1 + m.prod) / ref; const capP = q.cap;
  const rate = BUDGET.tax.rate[q.bud.tax] * (1 + .13 * c.era), refMat = DB.refMul('mat', y), man = POLITY.draft.options[q.pol.draft].man; const infK = .17 * BUDGET.tax.rate[2] * (1 + .13 * c.era) * 10 / (10 * (eraIdx(G) + 1)); let infra = 0, pop = 0, gdp = 0, base = 0, mat = 0, food = 0, mcap = 0, occ = 0, admUse = 0, minor = 0, learn = 0, tradeL = 0, urban = 0, cultL = 0; const lux = new Set(), stra = new Set();
  const reach = 900 * (1 + .55 * c.era);
  for (const p of c.provs) {
    const x = S.P[p], w = DB.P[p], held = x.c === n, ctl = control(x) * (x.au ? .55 : 1) * (held ? 1 : .25), inc = provIncome(G, p, n, prodRel), ft = feat(G, p), acc = x.cu === q.cu || q.ac.includes(x.cu);
    pop += x.pop; gdp += inc; if (!acc) minor += x.pop; base += inc * ctl * rate * 10 * (1 + ft.tax); infra += inc * infK * sum(x.b); food += provFood(G, p, m) * (held ? 1 : .5);
    const { L: rs, mr } = usable(G, p); if (held) for (const r of rs) { const kd = RESOURCES[r].kind; if (kd === 'luxury') lux.add(r); else if (kd === 'strategic' || r === 'timber') stra.add(r); }
    mat += x.pop * .42 * ctl * (1 + .2 * x.b[TI.prod]) * (1 + mr + ft.mat) * (1 - .5 * x.dv / 100);
    mcap += x.pop * (held ? 1 : .1) * (.3 + .7 * x.ig / 100) * (acc ? 1 : .6) * (x.au ? .5 : 1) * (c.era < 4 && isNomadic(G, p) ? 9 : 1) * (1 + ft.man);
    learn += (x.b[TI.learn] * (1 + ft.res) + 3 * ft.res) * x.pop; tradeL += ((x.b[TI.trade] + (w.sea.length ? x.b[TI.port] * .8 : 0)) * (1 + ft.trade) + 4 * ft.trade) * x.pop; cultL += (x.b[TI.faith] * (1 + ft.cult) + 3 * ft.cult) * x.pop; urban += x.pop * x.b[TI.prod];
    // governing: far, foreign and restless provinces need more administration
    const d = capP >= 0 ? DB.dist(capP, p) : 3000; admUse += (.55 + .5 * Math.min(3, d / reach) + (acc ? 0 : .35) + (1 - x.ig / 100) * .35) * (x.au ? .45 : 1) * Math.min(1.25, .55 + Math.sqrt(x.pop) * .03);
  }
  for (const p of c.ctrl) if (S.P[p].o !== n && S.P[p].o >= 0 && atWar(G, n, S.P[p].o)) occ += provIncome(G, p, n, prodRel) * .3 * rate * 10;
  c.admUse = admUse; c.admCap = ([9, 17, 21, 25, 30, 35, 40, 45][c.era] + 1.2 * Math.min(12, c.lvl * 1.5)) * (1 + m.admin) * [.8, .92, 1, 1.12, 1.25][q.bud.adm] * (.8 + .4 * Math.min(1, (q.stab || 50) / 100)); c.over = Math.max(0, admUse / c.admCap - 1);
  const corrF = 1 - q.corr / 220, overF = 1 / (1 + .8 * Math.max(0, c.over)); const base0 = base; base *= (1 + m.tax) * corrF * overF; if (S.me >= 0 && n !== S.me) base *= AI_F[S.diff ?? 1];
  const pp = Math.max(1, pop); learn /= pp; tradeL /= pp; cultL /= pp; urban /= pp; c.pop = pop; c.gdp = gdp; c.minor = minor / pp; c.learn = learn; c.cultL = cultL; c.urban = urban; c.tradeL = tradeL; c.lux = lux; c.stra = stra; c.pc = gdp / pp * ref;
  c.own = { base, bk: base0 ? base / base0 : 0, occ, food, infra, rate, mat: .72 * mat * (1 + m.mat) / refMat * (.6 + .4 * Math.min(1.3, prodRel)), mcap: mcap * man * (1 + m.manp) };
}
function calcAll(G, n, W = null, known = -1) {
  const { DB, S, C } = G, q = S.N[n], c = C.N[n], m = c.m, y = S.year, { base, occ, food, infra, rate, mat, mcap } = c.own, { pop, gdp, tradeL, lux } = c, capP = q.cap;
  // vassals pay a share of their revenue
  let trib = 0; for (const v of c.vassals) trib += (C.N[v].own ? C.N[v].own.base * (S.N[v].vt === 'trib' ? .08 : .15) : 0); const pay = q.vas >= 0 ? base * (q.vt === 'trib' ? .08 : .15) : 0;
  const trade = known >= 0 ? known : tradeIncome(G, n, gdp, tradeL, lux.size, W) * (1 + m.trade) / DB.refMul('trade', y);
  // costs
  let up = 0, men = 0, nav = 0, crew = 0, hired = 0; for (const id of c.corps) { const k = S.K[id]; const u = corpsUpkeep(G, k); up += u; if (k.k === 'land') { men += menOf(G, k); for (const x of k.u) if (x[3]) hired += x[1]; } else { nav++; crew += menOf(G, k); } } if (q.air) for (const k of q.air) { up += corpsUpkeep(G, k); men += menOf(G, k); } up *= Math.max(.3, 1 + m.upkeep) * BUDGET.army.rate[q.bud.army]; if (q.pol.power === 'feudal') up *= .92;
  const rev = base + trade + trib + occ, soft = base + trade * .5; const ex = { army: up, adm: soft * BUDGET.adm.rate[q.bud.adm], res: soft * BUDGET.res.rate[q.bud.res], wel: soft * BUDGET.wel.rate[q.bud.wel], cult: soft * BUDGET.cult.rate[q.bud.cult], infra, leak: Math.max(0, q.gold - 3 * rev) * .07 * (1 + q.corr / 50), trib: pay, debt: q.gold < 0 ? -q.gold * .08 : 0 };
  let total = ex.army + ex.adm + ex.res + ex.wel + ex.cult + ex.infra + ex.leak + ex.trib + ex.debt; ex.care = c.era >= 6 ? .6 * Math.max(0, .85 * rev - total) : 0; total += ex.care; /* pensions and health take the greater part of what a modern state could lay by; nobody falls into debt through them */ let aid = 0; for (const a of q.aid || []) aid += a.g;
  const cons = pop + men * .6; const hv = S.hv ? S.hv[harvestZone(DB, capP)] : 1;
  c.men = men; c.force = men + crew; /* soldiers and sailors */ c.hired = hired; c.navN = nav; c.manCap = Math.max(mcap + (q.host || 0), q.arm ? 1.35 * q.arm.p * pop : 0); // q.host: soldiers who joined from beaten armies
  c.ec = { base, trade, trib, occ, aid, rev, ex, sum: total, net: rev + aid - total, mat, foodK: food, cons, fr: food * hv / Math.max(1, cons), hv, rate };
  c.rp = researchRate(G, n); c.cu = cultureRate(G, n); return c.ec;
}
export function researchRate(G, n) { const { DB, S, C } = G, q = S.N[n], c = C.N[n], y = S.year, refG = .09 * DB.refPop(y), refL = 1 + c.era * .8; const intel = q.est ? q.est.intel[0] : 50; return 10 * Math.pow(Math.max(.002, c.gdp / refG), .3) * (1 + c.m.res) / DB.refMul('res', y) * RES_F[q.bud.res] * clamp(.72 + .28 * c.learn / refL, .72, 1.5) * (.85 + .003 * intel) * (1 - q.corr / 350) * (q.weary > 50 ? .92 : 1); }
export function cultureRate(G, n) { const { DB, S, C } = G, q = S.N[n], c = C.N[n], refP = .05 * DB.refPop(S.year); let w = 0; for (const p of c.provs) if (S.P[p].wo) w += S.P[p].wo.length; return (4 * Math.pow(Math.max(.001, c.pop / refP), .4) * CULT_F[q.bud.cult] * (.7 + .3 * c.cultL / (1 + c.era * .7)) + w * 1.6 + c.lux.size * .15) * (1 + c.m.cult) / DB.refMul('cult', S.year); }
export function statNations(G) { for (const _ of statSteps(G)); }
// the same in small pieces, for a page that must stay alive (app/game.js)
export function* statSteps(G) { sync(G); const A = []; for (let i = 0; i < G.S.N.length; i++) if (G.S.N[i].alive) A.push(i); if (!G.C.order) G.C.order = A; for (const n of A) { calcOwn(G, n); yield; } const W = tradeWeb(G, A); yield; for (const n of A) { calcAll(G, n, W); yield; } rankNations(G, A); }
export function rankNations(G, A) { const { S, C } = G; let g = 0, p = 0, m = 0; for (const n of A) { const c = C.N[n]; c.mil = 0; for (const id of c.corps) c.mil += corpsStrength(G, S.K[id]); if (S.N[n].air) for (const w of S.N[n].air) c.mil += corpsStrength(G, w); g += c.gdp; p += c.pop; m += c.mil; } for (const n of A) { const c = C.N[n]; c.pw = 1000 * (.45 * c.gdp / (g || 1) + .2 * c.pop / (p || 1) + .35 * c.mil / (m || 1)); } const L = A.slice().sort((a, b) => C.N[b].pw - C.N[a].pw); L.forEach((n, i) => { C.N[n].rank = i + 1; }); C.order = L; }
function corpsStrength(G, k) { const w = G.S.N[k.o].wp?.k; let s = 0; for (const u of k.u) { const d = G.DB.unit[u[0]], b = w?.[u[0]]; s += (b ? (d.sh + d.fi) * (1 + .06 * b[0]) + d.df * (1 + .08 * b[1]) : d.sh + d.fi + d.df) * u[1]; } return s * edge(G, k.o) * (k.k === 'sea' ? .5 : 1) * G.DB.R.ERAS[Math.max(0, G.C.N[k.o].era)].men / 1000; }

// ---------------------------------------------------------------- trade with every nation in reach
const REACH_T = [900, 1600, 2600, 4500, 9000, 14000, 20000, 20000];
const TOP = 14, FADE = Array.from({ length: TOP }, (_, i) => Math.pow(.86, i)), best = new Float64Array(TOP);
const link = (G, a, b, sg) => { const { S, DB, C } = G; if (atWar(G, a, b) || treaty(G, a, b, 'embargo') || !contact(G, a, b)) return 0; const d = DB.dist(S.N[a].cap, S.N[b].cap), r = REACH_T[Math.max(C.N[a].era, C.N[b].era)]; return sg / (1 + d / r) * (treaty(G, a, b, 'trade') ? 1.7 : 1) * (sameBloc(G, a, b) ? 1.15 : 1); };
// every pair of nations is looked at once; the lists of the best partners live only while the balance sheets are made.
// Pairs that have something special between them (border, war, treaty, a common overlord) are asked one by one, all the others in one plain loop
let web = new Float64Array(0), done = new Uint8Array(0);
function tradeWeb(G, A) {
  const { S, C, DB } = G, L = A.filter(n => S.N[n].cap >= 0), k = L.length, at = new Int32Array(S.N.length).fill(-1), g = Float64Array.from(L, n => Math.max(1, C.N[n].gdp)); if (done.length < k * k) done = new Uint8Array(k * k + 4096); else done.fill(0, 0, k * k); if (web.length < k * TOP) web = new Float64Array((k + 32) * TOP); else web.fill(0, 0, k * TOP); const M = web, X = done;
  const into = (i, v) => { const a = i * TOP; let j = a + TOP - 1; if (v <= M[j]) return; while (j > a && M[j - 1] < v) { M[j] = M[j - 1]; j--; } M[j] = v; }; /* the best partners of every nation, sorted */ L.forEach((n, i) => { at[n] = i; });
  const special = (a, b) => { let i = at[a], j = at[b]; if (i < 0 || j < 0 || i === j) return; if (i > j) { const t = i; i = j; j = t; } if (X[i * k + j]) return; X[i * k + j] = 1; const v = link(G, L[i], L[j], Math.sqrt(g[i] * g[j])); into(i, v); into(j, v); };
  for (const a of L) { const c = C.N[a]; for (const b of c.border.keys()) special(a, b); for (const b of c.enemies) special(a, b); const o = S.N[a].vas; if (o >= 0) { special(a, o); for (const b of L) if (S.N[b].vas === o) special(a, b); } }
  for (const [x, r] of C.rel) if (r.t && (r.t.trade !== undefined || r.t.embargo !== undefined || r.t.ally !== undefined)) special(Math.floor(x / 4096), x % 4096);
  contactFresh(G); const T = C.contact, w = C.contactN, cap = Int32Array.from(L, n => S.N[n].cap), era = Int32Array.from(L, n => C.N[n].era), lv = Float64Array.from(L, n => C.N[n].lvl), rad = Float64Array.from(L, n => radius(G, n)), dist = DB.dist;
  for (let i = 0; i < k; i++) { const a = L[i], ca = cap[i], ea = era[i], la = lv[i], ra = rad[i], ga = g[i], row = DB.fast.row(ca), ta = a * w, xa = i * k; for (let j = i + 1; j < k; j++) {
    if (X[xa + j] !== 0) continue; const b = L[j]; let v = T[ta + b]; if (v === 1) continue; let d = row[cap[j]]; if (d < 0) d = dist(ca, cap[j]);
    if (v === 0) { const lb = lv[j]; v = d - .7 * (ra + rad[j]) < KNOW[Math.min(8, Math.floor(Math.max(la, lb) * .7 + Math.min(la, lb) * .3))] ? 2 : 1; T[ta + b] = T[b * w + a] = v; if (v === 1) continue; }
    const x = Math.sqrt(ga * g[j]) / (1 + d / REACH_T[ea > era[j] ? ea : era[j]]); if (x > M[i * TOP + TOP - 1]) into(i, x); if (x > M[j * TOP + TOP - 1]) into(j, x); } }
  return { M, at };
}
const put = v => { if (v <= best[TOP - 1]) return; let i = TOP - 1; while (i > 0 && best[i - 1] < v) { best[i] = best[i - 1]; i--; } best[i] = v; };
export function tradeIncome(G, n, gdp, lvl, lux, W = null) {
  const { S, C } = G, e = C.N[n].era; if (S.N[n].cap < 0) return 0; best.fill(0); let s = 0;
  if (W) { const r = W.at[n] * TOP; for (let j = 0; j < TOP; j++) best[j] = W.M[r + j]; } else { contactFresh(G); const T = C.contact, at0 = n * C.contactN, bd = C.N[n].border, g0 = Math.max(1, gdp), cp = S.N[n].cap; for (const o of C.order || []) {
    const v = T[at0 + o]; if (v === 1 && !bd.has(o) || o === n || !S.N[o].alive || S.N[o].cap < 0) continue; const sg = Math.sqrt(g0 * Math.max(1, C.N[o].gdp)); if (v === 2 && 2 * sg / (1 + G.DB.dist(cp, S.N[o].cap) / REACH_T[Math.max(e, C.N[o].era)]) <= best[TOP - 1]) continue; put(link(G, n, o, sg)); } } // too small even with every treaty: no need to look closer
  for (let i = 0; i < TOP && best[i] > 0; i++) s += best[i] * FADE[i]; // diminishing returns
  return s * .013 * (1 + .12 * lvl) * (1 + .03 * lux) * (.35 + .11 * e) * 10 * .55 * Math.min(1, 1.4 * gdp / (s + 1) * 6);
}
// ---------------------------------------------------------------- harvests: eight climate zones share good and bad years
export const harvestZone = (DB, p) => { if (p < 0) return 0; const w = DB.P[p]; return (w.lat > 34 ? 0 : w.lat > 0 ? 1 : w.lat > -20 ? 2 : 3) * 2 + (w.lon > 55 || w.lon < -30 ? 1 : 0); };

// ---------------------------------------------------------------- the turn
// the stores hold eight turns of material: what comes in beyond that is sold cheaply. The windows count it in as well
const room = e => e.mat * 8 + 100; export const sale = (G, n) => { const q = G.S.N[n], e = G.C.N[n].ec; return Math.max(0, q.mat + e.mat - room(e)) * .2; };
export function econTurn(G, dt) {
  const { DB, S, C } = G; S.hv = Array.from({ length: 8 }, () => clamp(1 + gauss(S) * .11 / Math.pow(Math.max(1, dt / 4), .35), .72, 1.25)); C.hv = 1;
  for (let i = 0; i < S.N.length; i++) if (S.N[i].alive) refreshNation(G, i); statNations(G);
  for (const n of C.order.slice()) {
    const q = S.N[n], c = C.N[n], e = c.ec, m = c.m; q.gold += e.net; q.mat += e.mat; const top = room(e); if (q.mat > top) { q.gold += (q.mat - top) * .2; q.mat = top; } // the stores are full: the rest is sold cheaply
    // food: surplus fills the granaries, shortage empties them, then people starve
    const cap = granary(G, n), diff = clamp(e.fr - 1, -.6, .4); q.food = clamp(q.food + diff * (diff > 0 ? .7 : 1.1), -1, cap); let famine = 0;
    if (q.food < 0) { const known = q.fam; famine = clamp(-q.food * .28, .01, .22); q.food = 0; q.fam = 1; q.stab -= 4; if (n === S.me || (c.rank < 12 && !known)) { news(G, 'food', `${josa(natName(G, n), '이')} 굶주리고 있습니다. 식량이 바닥났습니다.`, n === S.me ? 2 : 0, { n, ic: 'food' }); } } else q.fam = 0;
    // money troubles
    if (q.gold < 0) { q.debtT = (q.debtT || 0) + 1; if (q.gold < -4 * Math.max(20, e.rev)) { q.gold = 0; q.stab -= 12; q.legit -= 10; q.est.merchant[1] -= 25; q.est.army[1] -= 15; for (const id of c.corps) S.K[id].org *= .4; if (n === S.me || c.rank < 40) news(G, 'gold', `${josa(natName(G, n), '이')} 빚을 갚지 못하고 파산했습니다.`, n === S.me ? 2 : 1, { n, ic: 'gold' }); if (n === S.me || c.rank < 40) chron(G, 'crisis', n, '나라의 재정이 무너졌다.'); q.debtT = 0; } } else q.debtT = 0;
    if (q.aid) { for (const a of q.aid) { a.t--; if (n === S.me && a.g > .05 * e.rev && (a.t === 2 || a.t === 1)) news(G, 'gold', a.t === 2 ? `다른 나라가 보내는 돈은 앞으로 두 번 더 들어옵니다. 그 뒤에는 한 턴 수입이 ${cash(G, a.g)}만큼 줄어듭니다.` : `다른 나라가 보내는 돈이 다음 한 번으로 끝납니다. 군대를 줄이거나 세금을 올려 준비하세요.`, a.t === 1 ? 2 : 1, { n, ic: 'gold' }); } q.aid = q.aid.filter(a => a.t > 0); if (!q.aid.length) delete q.aid; }
    if (q.host) { q.host *= .9; if (q.host < .001 + .02 * c.manCap) delete q.host; } const serving = c.men - (c.hired ? c.hired * regMen(G, n) : 0), young = .15 * clamp((1.25 * c.manCap - serving) * 4, 0, c.manCap), pool = Math.max(c.manCap - serving, young); /* a new generation always grows up, however many already serve */ q.man = clamp(q.man + (pool - q.man) * (1 - Math.exp(-.28)), 0, pool);
    q.cult = (q.cult || 0) + c.cu; growth(G, n, dt, famine); builds(G, n, dt);
  }
  for (let p = 0; p < DB.NP; p++) { const x = S.P[p]; if (x.o < 0) tribal(G, p, dt); else x.dv = Math.max(0, x.dv - (5 + 1.4 * dt) * (x.c === x.o ? 1 : .2)); }
  const fade = 1 - Math.exp(-dt / 160), fp = 1 - Math.exp(-dt / 110); for (const x of S.P) { if (x.kf) { x.kf += (1 - x.kf) * fade; if (Math.abs(x.kf - 1) < .01) delete x.kf; } if (x.kp) { x.kp += (1 - x.kp) * fp; if (Math.abs(x.kp - 1) < .01) delete x.kp; } }
  colonies(G, dt); wondersTurn(G); migrate(G, dt);
}
// yearly growth rate that people would like to have with plenty of food
const FERT = [[-4000, 1], [-1300, 1], [-800, 2.1], [-60, 2.1], [150, 1], [950, 1.05], [1350, 1.3], [1450, 2.1], [1690, 2.3], [1760, 3.4], [1850, 3.1], [1930, 2.6], [1955, 4.4], [2010, 4.4], [2026, 3.1], [2050, 1.9], [2090, 1.2], [2300, 1]], RICH = [[1950, 10500], [1990, 19000], [2030, 30000], [2100, 40000]]; // income at which families become small
export const birthRate = (G, n) => .003 * table(FERT, G.S.year) * Math.pow(Math.max(.3, 1 + G.C.N[n].m.growth), 2.2) * [.86, .95, 1, 1.05, 1.1][G.S.N[n].bud.wel];
const lift = G => { const { S, C, DB } = G; if (S.year < 1900 || S.year > 2070) return 1; if (C.liftY !== S.year) { let y = 0, p = 0; for (const n of C.order) { const c = C.N[n]; y += c.pop * c.pc; p += c.pop; } C.liftY = S.year; C.lift = 1 + (clamp(y / Math.max(1, p) / DB.refIncome(S.year), 1, 1.9) - 1) * clamp((2070 - S.year) / 40, 0, 1) * clamp((S.year - 1900) / 30, 0, 1); } return C.lift; };
function growth(G, n, dt, famine) {
  const { S, C } = G, q = S.N[n], c = C.N[n], m = c.m, r0 = birthRate(G, n), tot = Math.max(1, c.ec.foodK), pop = Math.max(1, c.pop), Y = c.pc, dm = 1 / (1 + (Y / (table(RICH, S.year) * lift(G))) ** 2);
  for (const p of c.provs) { const x = S.P[p], k = (.75 * provFood(G, p, m) + .25 * tot * x.pop / pop) * (S.year > 1950 ? 1 + .6 * Math.min(1, (S.year - 1950) / 40) : 1); const e = Math.exp(-r0 * dm * dt * (1 - .5 * x.dv / 100) * (1 + 3 * feat(G, p).grow)); let np = k / (1 + (k / Math.max(.2, x.pop) - 1) * e); if (np < x.pop) np = x.pop + (np - x.pop) * .6; np *= Math.exp(-(1 - dm) * .0009 * dt * clamp(1.15 - .55 * m.growth, 0, 1)); if (famine) np *= 1 - famine * (.7 + .6 * rnd(S)); if (x.c !== x.o) np = Math.min(np, x.pop * (1 - .01 * Math.min(4, dt))); x.pop = Math.max(.3, np); }
}
// people without a state grow slowly on their own
const TRIBAL = { farm: .35 };
function tribal(G, p, dt) { const { S, DB } = G, x = S.P[p], w = DB.P[p]; const tf = Math.min(6, 1 + Math.max(0, (S.year + 4000) / 5200 * 3)); const k = Math.max(.3, w.cap / 1e4 * K_WORLD * tf * .55); const e = Math.exp(-.0022 * dt); x.pop = Math.max(.3, x.pop * Math.exp(-.0002 * dt), k / (1 + (k / Math.max(.2, x.pop) - 1) * e)); x.dv = Math.max(0, x.dv - 8); }
// in modern times people move to richer countries nearby and across the sea
function migrate(G, dt) { const { S, C } = G; if (S.year < 1500) return; const A = C.order; let pool = 0; const want = []; for (const n of A) { const c = C.N[n], dm = 1 / (1 + (c.pc / 9000) ** 2); if (dm > .55) { const out = clamp((dm - .55) * .0012 * dt, 0, .01); for (const p of c.provs) { const l = S.P[p].pop * out; S.P[p].pop -= l; pool += l; } } else { const free = clamp(1.3 - c.pop / Math.max(1, c.ec.foodK), .05, 1); want.push([n, (1 - dm) * free * Math.sqrt(c.gdp) * (S.N[n].stab / 100)]); } } let t = 0; for (const w of want) t += w[1]; if (!t) { for (const n of A) for (const p of C.N[n].provs) if (pool > 0) { const a = pool / 1200; S.P[p].pop += a; } return; } for (const [n, w] of want) { const add = Math.min(pool * w / t, C.N[n].pop * .012 * dt); let s = 0; for (const p of C.N[n].provs) s += S.P[p].pop; for (const p of C.N[n].provs) S.P[p].pop += add * S.P[p].pop / Math.max(1, s); } }

// ---------------------------------------------------------------- building
const TF = { farm: .8, prod: 1.1, trade: 1, learn: 1.1, admin: .9, faith: .9, fort: 1.25, camp: 1, road: 1, port: 1 }, YEARS_B = [30, 28, 24, 16, 7, 4, 5, 9];
export const priceF = (G, n) => clamp(Math.pow(Math.max(.01, G.C.N[n].pc / G.DB.refIncome(G.S.year)), .7), .1, 1.7);
const ROUGH = new Set(['mountain', 'jungle', 'desert', 'tundra', 'ice']);
export const buildPop = (G, p) => Math.pow(Math.max(4, G.S.P[p].pop), .87); // pf and pw: the same for all tracks, so they can be handed over
export function buildCost(G, n, p, track, pf = priceF(G, n), pw = buildPop(G, p)) { const q = G.S.P[p], l = q.b[TI[track]] + 1, h = ROUGH.has(G.DB.P[p].ter) ? 1.25 : 1; const g = 6 * pw * TF[track] * (.75 + .25 * l) * h * pf; return { gold: Math.round(g * .93), mat: Math.round(g * (track === 'fort' || track === 'road' || track === 'port' ? .9 : track === 'learn' || track === 'admin' || track === 'faith' ? .5 : .62)), turns: Math.max(1, Math.round(YEARS_B[Math.min(7, Math.max(l - 1, eraIdx(G)))] / (1 + G.C.N[n].m.build) / dtNow(G))) }; }
const eraIdx = G => { const E = G.DB.R.ERAS; for (let i = 7; i >= 0; i--) if (G.S.year >= E[i].from) return i; return 0; }, dtNow = G => stepAt(G.S.year);
export const buildSlots = (G, n) => 1 + Math.floor(.45 * Math.pow(G.C.N[n].provs.length, .85) * (1 + .25 * Math.max(0, G.C.N[n].m.build)));
const busy = (G, n) => { let k = 0; for (const p of G.C.N[n].provs) if (G.S.P[p].q) k++; return k; };
export const building = (G, n) => G.C.N[n].provs.filter(p => G.S.P[p].q);
export function canBuild(G, n, p, track) {
  const { S, DB } = G, q = S.P[p]; if (q.o !== n) return no('우리 지방이 아닙니다.'); if (q.c !== n) return no('적이 점령한 지방입니다.'); if (!TRACKS[track]) return no('알 수 없는 시설입니다.'); if (q.q) return no('이미 다른 공사를 하고 있습니다.'); if (TRACKS[track].coast && !DB.P[p].sea.length) return no('바다에 닿지 않은 지방입니다.');
  const l = q.b[TI[track]]; if (l >= 8) return no('더 발전시킬 수 없습니다.'); const need = TRACKS[track].tiers[l][1]; if (!has(G, n, need)) return no(`'${DB.tech[need].ko}' 기술이 필요합니다.`); if (busy(G, n) >= buildSlots(G, n)) return no('동시에 할 수 있는 공사가 가득 찼습니다.');
  const c = buildCost(G, n, p, track); if (S.N[n].gold < c.gold) return { ...no('돈이 부족합니다.'), cost: c }; if (S.N[n].mat < c.mat) return { ...no('자재가 부족합니다.'), cost: c }; return { ok: true, cost: c };
}
export function startBuild(G, n, p, track) { const r = canBuild(G, n, p, track); if (!r.ok) return r; const q = G.S.N[n]; q.gold -= r.cost.gold; q.mat -= r.cost.mat; G.S.P[p].q = { t: track, p: r.cost.turns, m: r.cost.turns, g: r.cost.gold, w: r.cost.mat }; return r; }
export function cancelBuild(G, n, p) { const q = G.S.P[p]; if (q.o !== n || !q.q) return no('취소할 공사가 없습니다.'); const back = q.q.p / q.q.m; G.S.N[n].gold += q.q.g * back * .9; G.S.N[n].mat += q.q.w * back * .9; q.q = null; return { ok: true }; }
// a use for a full treasury: extra hands finish a work next turn. k: the wonder under way instead of a building
export function rushCost(G, n, p, k) {
  const q = G.S.N[n], x = G.S.P[p], w = k ? q.wq : null; if (k && (!w || w.k !== k)) return no('짓고 있는 불가사의가 아닙니다.'); if (!k && (!x || x.o !== n || !x.q)) return no('서두를 공사가 없습니다.'); const at = G.S.P[k ? w.p : p]; if (at.o !== n || at.c !== n) return no('적이 점령한 지방입니다.'); const left = k ? w.t : x.q.p; if (left < 2) return no('다음 턴이면 완성됩니다.');
  const cost = k ? { gold: Math.round(w.g * left * 1.5), mat: Math.round(w.w * left) } : { gold: Math.max(1, Math.round(x.q.g * (.3 + (left - 1) / x.q.m))), mat: 0 }; if (q.gold < cost.gold) return { ...no('돈이 부족합니다.'), cost }; if (q.mat < cost.mat) return { ...no('자재가 부족합니다.'), cost }; return { ok: true, cost };
}
export function rush(G, n, p, k) { const r = rushCost(G, n, p, k); if (!r.ok) return r; const q = G.S.N[n]; q.gold -= r.cost.gold; q.mat -= r.cost.mat; if (k) { const w = q.wq; w.paid += w.g * w.t; w.t = 1; w.g = w.w = 0; } else G.S.P[p].q.p = 1; return r; }
function builds(G, n) { const { S, DB, C } = G; for (const p of C.N[n].provs) { const q = S.P[p]; if (!q.q || q.c !== n) continue; if (--q.q.p > 0) continue; const t = q.q.t; q.q = null; const i = TI[t]; q.b[i] = Math.min(8, q.b[i] + 1); if (n === S.me) news(G, 'build', `${cityName(DB.P[p], S.year)}에 ${josa(TRACKS[t].tiers[q.b[i] - 1][0], '이')} 완성되었습니다.`, 0, { p, n, ic: 'k_' + t }); fx(G, { k: 'build', p, n }); } }
export function setFocus(G, n, p, v) { const q = G.S.P[p]; if (q.o !== n) return no('우리 지방이 아닙니다.'); if (v === 'auto') { q.au = q.au ? 0 : 1; const calm = G.S.turn - (q.auT ?? -99) > 4; q.auT = G.S.turn; if (q.au) { if (calm) q.un = Math.max(0, q.un - 20); G.S.N[n].legit = Math.max(0, G.S.N[n].legit - 1); } calc(G, n); return { ok: true, on: !!q.au }; } if (v === 'plunder') { if (q.pl && G.S.turn - q.pl < 12) return no('최근에 이미 약탈한 지방입니다.'); const g = provIncome(G, p, n, 450 * (1 + G.C.N[n].m.prod) / G.DB.refIncome(G.S.year)) * 10 * .35; G.S.N[n].gold += g; q.dv = Math.min(100, q.dv + 35); q.un = Math.min(100, q.un + 30); q.pop *= .95; q.pl = G.S.turn; G.S.N[n].inf = Math.min(100, G.S.N[n].inf + 2); fx(G, { k: 'plunder', p, n }); return { ok: true, gold: Math.round(g) }; } return no('알 수 없는 명령입니다.'); }

// ---------------------------------------------------------------- wonders: only one of each in the world
const NEED = { coast: w => w.sea.length > 0, river: w => w.riv > .2, hill: w => w.hl + w.mt > .25, mountain: w => w.mt > .25, desert: w => w.ter === 'desert' || w.riv > .3 && w.lat > 15 && w.lat < 35, plain: w => w.hl + w.mt < .35, cold: w => w.cold > .3, hot: w => Math.abs(w.lat) < 30 };
export const wonderBuilt = (G, k) => (G.S.wonders || []).find(w => w[0] === k);
export const wonderSite = (G, p, k) => { const w = G.DB.wonder[k]; return G.DB.pk[w.hist] === p || (w.need || []).every(x => NEED[x](G.DB.P[p])); };
export function wonderCost(G, n, k) { const w = G.DB.wonder[k], O = G.C.order || [], top = O.slice(0, 8); let g = 0; for (const o of top) g += G.C.N[o].ec ? G.C.N[o].ec.base : 0; g = g / Math.max(1, top.length); const c = Math.round(w.cost * .55 * Math.max(40, g)); return { gold: c, mat: Math.round(c * .8), turns: Math.max(3, Math.round((5 + w.cost) / (1 + G.C.N[n].m.build))) }; }
export function canWonder(G, n, p, k) { const { S, DB } = G, w = Object.hasOwn(DB.wonder, k) ? DB.wonder[k] : null, q = S.P[p]; if (!w) return no('알 수 없는 건축물입니다.'); if (wonderBuilt(G, k)) return no('이미 세상에 세워졌습니다.'); if (!q) return no('세울 곳을 먼저 고르세요.'); if (q.o !== n || q.c !== n) return no('우리 지방이 아닙니다.'); if (!has(G, n, w.tech)) return no(`'${DB.tech[w.tech].ko}' 기술이 필요합니다.`); if (S.N[n].wq) return no('이미 다른 불가사의를 짓고 있습니다.'); if (!wonderSite(G, p, k)) return no('이 땅에는 지을 수 없습니다.'); const c = wonderCost(G, n, k); if (S.N[n].gold < c.gold * .4) return { ...no('첫 공사비가 부족합니다.'), cost: c }; if (S.N[n].mat < c.mat * .4) return { ...no('자재가 부족합니다.'), cost: c }; return { ok: true, cost: c }; }
export function startWonder(G, n, p, k) { const r = canWonder(G, n, p, k); if (!r.ok) return r; const q = G.S.N[n], c = r.cost; q.gold -= c.gold * .4; q.mat -= c.mat * .4; q.wq = { k, p, t: c.turns, m: c.turns, g: c.gold * .6 / c.turns, w: c.mat * .6 / c.turns, paid: c.gold * .4 }; fx(G, { k: 'build', p, n }); return r; }
export function giveWonder(G, k, p, n) { const { S, DB } = G; (S.wonders = S.wonders || []).push([k, p, n, S.year]); (S.P[p].wo = S.P[p].wo || []).push(k); fx(G, { k: 'wonder', p, n, w: k }); }
function wondersTurn(G) { const { S, DB, C } = G; for (const n of C.order) { const q = S.N[n], w = q.wq; if (!w) continue; if (S.P[w.p].o !== n || S.P[w.p].c !== n) { if (S.P[w.p].o !== n) q.wq = null; continue; } if (wonderBuilt(G, w.k)) { q.gold += w.paid * .6; q.wq = null; if (n === S.me) news(G, 'wonder', `다른 나라가 ${qj(DB.wonder[w.k].n, '을')} 먼저 완성했습니다. 들인 비용의 일부를 돌려받았습니다.`, 1, { ic: 'wonder' }); continue; } if (q.gold < w.g || q.mat < w.w) continue; q.gold -= w.g; q.mat -= w.w; w.paid += w.g; if (--w.t > 0) continue; q.wq = null; giveWonder(G, w.k, w.p, n); const nm = DB.wonder[w.k].n; news(G, 'wonder', `${josa(natName(G, n), '이')} ${cityName(DB.P[w.p], S.year)}에 ${qj(nm, '을')} 완성했습니다.`, n === S.me ? 2 : 1, { p: w.p, n, w: w.k, ic: 'wonder' }); chron(G, 'wonder', n, `${cityName(DB.P[w.p], S.year)}에 '${nm}'을 세웠다.`, { p: w.p, big: 1 }); q.legit = Math.min(100, q.legit + 5); refreshNation(G, n); } }

// ---------------------------------------------------------------- settling land that belongs to nobody
export const colonySlots = (G, n) => 1 + Math.floor(G.C.N[n].era * .6) + (G.C.N[n].m.colon > .25 ? 1 : 0) + (G.C.N[n].m.colon > .7 ? 2 : 0);
export function colonyRange(G, n, p) { // can the nation reach this free province?
  const { DB, S, C } = G; for (const [r] of DB.P[p].adj) if (S.P[r].o === n && S.P[r].c === n) return 1; if (!has(G, n, 'boat')) return 0; const lim = has(G, n, 'steam') ? 14 : has(G, n, 'caravel') ? 9 : has(G, n, 'compass') ? 4 : has(G, n, 'trireme') ? 3 : 2; let fr = DB.P[p].sea.map(e => e[0]).filter(z => canSail(G, n, z)); const seen = new Set(fr); for (let d = 1; d <= lim && fr.length; d++) { const nx = []; for (const z of fr) for (const j of DB.near[z]) { if (j < DB.NP) { if (S.P[j].o === n && S.P[j].c === n) return 1 + d; } else if (!seen.has(j) && canSail(G, n, j)) { seen.add(j); nx.push(j); } } fr = nx; } return 0;
}
export function colonyCost(G, n, p) { const { DB, S } = G, q = S.P[p], w = DB.P[p], y = S.year, t = Math.pow(DB.refPop(y) / 7000, .62); return { gold: Math.round((14 + 3.2 * Math.sqrt(q.pop)) * t * (1.25 - .45 * TERRAIN[w.ter].hab) * clamp(priceF(G, n), .3, 1.2)), auth: 2 }; }
export function colonySpeed(G, n, p) { const { DB, S, C } = G, q = S.P[p], w = DB.P[p]; const near = colonyRange(G, n, p); if (!near) return 0; const troops = C.at[p].some(id => S.K[id].o === n && S.K[id].k === 'land'); const power = Math.sqrt(Math.max(1, C.N[n].pop)) * (.6 + .25 * C.N[n].era); let v = 17 * (1 + C.N[n].m.colon) * (.35 + .65 * TERRAIN[w.ter].hab) / (1 + .16 * (near - 1)) * clamp(power / (3 + Math.sqrt(q.pop) * 1.1), .25, 1.8) * (troops ? 1.8 : 1); if (w.ter === 'ice') v *= has(G, n, 'aviation') ? .5 : 0; const c = DB.K.CULTURES[q.cu], me = DB.K.CULTURES[S.N[n].cu]; if (q.cu === S.N[n].cu) v *= 1.7; else if (c && me && c.group === me.group) v *= 1.25; return Math.max(0, v); }
export function canColonize(G, n, p) { const { S } = G, q = S.P[p]; if (p < 0 || p >= G.DB.NP) return no('바다에는 정착할 수 없습니다.'); if (q.o >= 0) return no('이미 주인이 있는 땅입니다.'); if (q.co && q.co.n === n) return no('이미 개척하고 있습니다.'); const mine = G.C.col ? G.C.col[n] || 0 : countCol(G, n); if (mine >= colonySlots(G, n)) return no('동시에 개척할 수 있는 땅이 가득 찼습니다.'); if (!colonyRange(G, n, p)) return no('너무 멀거나 배로 닿을 수 없습니다.'); if (colonySpeed(G, n, p) < 1) return no('지금 기술로는 정착할 수 없는 땅입니다.'); const c = colonyCost(G, n, p); if (S.N[n].gold < c.gold) return { ...no('돈이 부족합니다.'), cost: c }; if (S.N[n].auth < c.auth) return { ...no('권위가 부족합니다.'), cost: c }; return { ok: true, cost: c, turns: Math.ceil(100 / colonySpeed(G, n, p)) }; }
export const countCol = (G, n) => { let k = 0; for (const q of G.S.P) if (q.co && q.co.n === n) k++; return k; };
export function startColonize(G, n, p) { const r = canColonize(G, n, p); if (!r.ok) return r; const q = G.S.N[n]; q.gold -= r.cost.gold; q.auth -= r.cost.auth; G.S.P[p].co = { n, p: G.S.P[p].co ? 0 : 1 }; return r; }
function colonies(G, dt) {
  const { S, DB, C } = G; C.col = null; for (let p = 0; p < DB.NP; p++) { const q = S.P[p], c = q.co; if (!c) continue; if (q.o >= 0 || !S.N[c.n]?.alive) { q.co = null; continue; } const v = colonySpeed(G, c.n, p) * clamp(.75 + dt / 40, .8, 1.5); if (v <= 0) { c.s = (c.s || 0) + 1; if (c.s > 3) q.co = null; continue; } c.p += v; if (chance(S, .02 * Math.sqrt(q.pop) / 6)) { c.p -= 18; if (c.n === S.me) news(G, 'colony', `${DB.P[p].n}의 원주민이 정착민에게 저항했습니다.`, 0, { p, n: c.n, ic: 'c_colony' }); if (c.p < 0) { q.co = null; continue; } } if (c.p < 100) continue;
    const n = c.n; setOwner(G, p, n, 'colony'); const home = S.N[n].cap; if (home >= 0) { const st = Math.min(S.P[home].pop * .03, Math.max(1, q.pop * .12)); S.P[home].pop -= st; q.pop += st; } q.b[TI.admin] = Math.max(q.b[TI.admin], 0); news(G, 'colony', `${josa(natName(G, n), '이')} ${josa(DB.P[p].n, '을')} 다스리기 시작했습니다.`, n === S.me ? 1 : 0, { p, n, ic: 'c_colony' }); if (n === S.me || !DB.P[p].adj.some(([r]) => S.P[r].o === n)) chron(G, 'colony', n, `${josa(DB.P[p].n, '을')} 영토에 넣었다.`, { p }); }
}
export { TRACK_KEYS };
