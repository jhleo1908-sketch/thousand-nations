// Missions (과업): up to three open tasks for the player's nation. The written ones follow the real story of the nation,
// the others are chosen by the situation. Language and texts: data/missions.js. State: S.ms = { me, cur, done, no, off, last }
//   cur: [{ id, k: key, p?: province, n?: nation, v?: goal, b?: value at the start, x?: detail, t: turn, d?: turn when it was fulfilled }]
import { modernSum } from '../data/turns.js'; import { MISSIONS, PATTERNS } from '../data/missions.js';
import { TRACKS, POLITY, TRACK_KEYS } from '../data/rules.js';
import { CULTURES } from '../data/canon.js';
import { clamp, hash, num, fill } from '../core/util.js';
import { TI, has, treaty, sameBloc, news, chron, sync, refreshNation, maxTier, POSTS, across, eraAt } from './core.js';
import { apply, effText, words } from './events.js';
import { opinion } from './diplomacy.js';
import { contacts } from './research.js';
import { nationName } from './names.js';
import { calc, wonderSite, wonderBuilt, canColonize, colonyRange } from './economy.js';
import { spaceInfo, SPACE } from './strategic.js';
import { isMonarchy } from './politics.js';
import { cashOf } from './money.js';
import { nextYear } from './db.js';
const no = why => ({ ok: false, why });
export const OPEN = 3, SWAP = 5; // open missions at the same time; turns between two exchanges
const BY = Object.fromEntries([...MISSIONS, ...PATTERNS].map(m => [m.k, m]));

// ---------------------------------------------------------------- what can be measured
const own = (G, n) => G.C.N[n].provs, one = ok => ({ now: ok ? 1 : 0, goal: 1 });
const least = (c, m, d) => c.v ?? m ?? d;
const places = m => m.c.slice(2);
const tierOk = (G, n, t, i) => { const q = TRACKS[t].tiers[i - 1]; return !!q && (has(G, n, q[1]) || G.DB.tech[q[1]].req.every(r => has(G, n, r))); }; // the building is known or one step away
const landOf = (G, n, t) => own(G, n).filter(p => t !== 'port' || G.DB.P[p].sea.length);
const pacts = (G, n, k) => { let s = 0; for (const o in G.S.R) { const i = o.indexOf('-'), a = +o.slice(0, i), b = +o.slice(i + 1); if (a !== n && b !== n) continue; if (G.S.N[a].alive && G.S.N[b].alive && treaty(G, a, b, k)) s++; } return s; };
const friends = (G, n) => contacts(G, n).filter(i => opinion(G, i, n) >= 35).length;
const bond = (G, n) => { let s = 0, w = 0; for (const p of own(G, n)) { const x = G.S.P[p]; s += x.ig * Math.sqrt(x.pop); w += Math.sqrt(x.pop); } return w ? s / w : 0; };
const bestSkill = (G, n) => { let b = 0; G.S.N[n].cab.forEach((id, i) => { const h = G.S.H[id]; if (h && POSTS[i]) b = Math.max(b, i > 3 ? Math.max(...h.sk) : h.sk[POSTS[i].skill]); }); return b; };
const alive = (G, i) => i >= 0 && !!G.S.N[i]?.alive, named = (G, k) => G.S.N.findIndex(q => q.k === k && q.alive);
const meets = (G, n, i) => alive(G, i) && i !== n && (contacts(G, n).includes(i) || G.C.N[n].border.has(i));
const weakEnough = (G, n, p, f) => { const o = G.S.P[p].o; if (o === n) return true; if (o < 0) return colonyRange(G, n, p) > 0; return !sameBloc(G, n, o) && G.C.N[o].pw <= f * G.C.N[n].pw + 1.5; };
const pct = v => Math.round(v) + '%';
// every kind: start(G, n, m, c) sets the goal and says whether it makes sense now; now(G, n, m, c) -> {now, goal, base?, text}; go = where to act
const K = {
  own: { start: (G, n, m, c) => { const L = places(m).map(k => G.DB.pk[k]), have = L.filter(p => G.S.P[p].o === n).length, want = Math.min(L.length, Math.max(+m.c[1] || L.length, have + 1)); c.v = want; return L.filter(p => G.S.P[p].o === n || weakEnough(G, n, p, 4)).length >= want && have < want; },
    now: (G, n, m, c) => { const L = places(m).map(k => G.DB.pk[k]); return { now: L.filter(p => G.S.P[p].o === n).length, goal: c.v, u: '곳' }; }, go: (G, n, m) => { const L = places(m).map(k => G.DB.pk[k]).filter(p => G.S.P[p].o !== n); const near = L.find(p => G.DB.P[p].adj.some(([r]) => G.S.P[r].o === n)); return { p: near ?? L[0] ?? G.S.N[n].cap }; } },
  land: { start: (G, n, m, c) => c.p >= 0 && G.S.P[c.p].o !== n, now: (G, n, m, c) => ({ ...one(G.S.P[c.p].o === n), text: G.S.P[c.p].o === n ? '우리 땅' : G.S.P[c.p].o < 0 ? G.S.P[c.p].co?.n === n ? '개척하는 중' : '주인 없는 땅' : nationName(G, G.S.P[c.p].o) + ' 땅' }), go: (G, n, m, c) => ({ p: c.p }),
    lost: (G, n, m, c) => { const o = G.S.P[c.p].o; return o !== n && (o < 0 ? !colonyRange(G, n, c.p) : c.n === undefined && m.empty || G.C.N[o].pw > 5 * G.C.N[n].pw + 3 || G.S.N[n].vas === o); } },
  size: { start: (G, n, m, c) => { c.b = own(G, n).length; c.v = c.b + +m.c[1]; return true; }, now: (G, n, m, c) => ({ now: own(G, n).length, goal: c.v, base: c.b, u: '곳' }), go: (G, n) => ({ p: G.S.N[n].cap }) },
  dev: { start: (G, n, m, c) => { const t = m.c[1], L = landOf(G, n, t); if (!L.length) return false; const cnt = i => L.filter(p => G.S.P[p].b[TI[t]] >= i).length, a = m.c[3]; let i = m.c[2] === '*' ? Math.max(1, maxTier(G, n, t)) : +m.c[2]; if (m.c[2] === '*') { while (i > 1 && cnt(i - 1) < Math.min(L.length, cnt(i) + (+a))) i--; if (cnt(i) >= L.length) i++; } if (i > 8 || !tierOk(G, n, t, i)) return false; const k = cnt(i); c.x = i; c.b = a[0] === '+' ? k : 0; c.v = Math.min(L.length, a[0] === '+' ? k + +a.slice(1) : +a); return k < c.v; },
    now: (G, n, m, c) => ({ now: landOf(G, n, m.c[1]).filter(p => G.S.P[p].b[TI[m.c[1]]] >= c.x).length, goal: Math.max(1, Math.min(c.v, landOf(G, n, m.c[1]).length)), base: c.b, u: '곳', need: `${TRACKS[m.c[1]].ko} ${c.x}단계` }), go: () => ({ panel: 'build' }), lost: (G, n, m) => !landOf(G, n, m.c[1]).length },
  at: { start: (G, n, m, c) => { const p = G.DB.pk[m.c[1]], t = m.c[2]; if (G.S.P[p]?.o !== n || t === 'port' && !G.DB.P[p].sea.length) return false; const b = G.S.P[p].b[TI[t]]; let i = m.c[3] === '*' ? b + 1 : +m.c[3]; if (i > 8 || !tierOk(G, n, t, i)) return false; c.p = p; c.v = i; return b < i; },
    now: (G, n, m, c) => ({ now: G.S.P[c.p].o === n ? G.S.P[c.p].b[TI[m.c[2]]] : 0, goal: c.v, u: '단계', need: `${G.DB.P[c.p].n} ${TRACKS[m.c[2]].ko}` }), go: (G, n, m, c) => ({ p: c.p }), lost: (G, n, m, c) => G.S.P[c.p].o !== n },
  tech: { start: (G, n, m, c) => { const L = m.c[1] === '?' ? [c.x] : m.c.slice(1), T = G.DB.tech, miss = new Set(), go = x => { if (has(G, n, x) || miss.has(x)) return; miss.add(x); T[x].req.forEach(go); }; L.forEach(go); return miss.size > 0 && miss.size <= 3 && Math.max(...L.map(x => T[x].year)) <= G.S.year + (G.S.year < -800 ? 1400 : G.S.year < 500 ? 400 : G.S.year < 1400 ? 220 : 60); },
    now: (G, n, m, c) => { const L = m.c[1] === '?' ? [c.x] : m.c.slice(1), left = L.filter(x => !has(G, n, x)); return { now: L.length - left.length, goal: L.length, u: '가지', need: left.map(x => G.DB.tech[x].ko).join(', ') }; }, go: () => ({ panel: 'tech' }) },
  wk: { start: (G, n, m, c) => { const k = m.c[1] === '?' ? c.x : m.c[1], w = G.DB.wonder[k]; if (!w || wonderBuilt(G, k) || !(has(G, n, w.tech) || G.DB.tech[w.tech].req.every(r => has(G, n, r)))) return false; const h = G.DB.pk[w.hist], P = own(G, n).filter(p => wonderSite(G, p, k)); if (!P.length) return false; c.p = P.includes(h) ? h : P.sort((a, b) => G.S.P[b].pop - G.S.P[a].pop)[0]; return true; },
    now: (G, n, m, c) => { const k = m.c[1] === '?' ? c.x : m.c[1], w = (G.S.wonders || []).find(w => w[0] === k), q = G.S.N[n].wq, ok = !!w && G.S.P[w[1]].o === n; return ok ? { ...one(1), text: '완성' } : q && q.k === k ? { now: Math.min(.99, 1 - q.t / Math.max(1, q.m)), goal: 1, text: `완성까지 ${q.t}턴` } : { ...one(0), text: has(G, n, G.DB.wonder[k].tech) ? '짓기 전' : `'${G.DB.tech[G.DB.wonder[k].tech].ko}' 기술 필요` }; },
    go: (G, n, m, c) => ({ panel: 'wonder', k: m.c[1] === '?' ? c.x : m.c[1], at: c.p }), lost: (G, n, m, c) => { const k = m.c[1] === '?' ? c.x : m.c[1], w = (G.S.wonders || []).find(w => w[0] === k); return !!w && G.S.P[w[1]].o !== n || !w && !own(G, n).some(p => wonderSite(G, p, k)); } },
  pact: { start: (G, n, m, c) => { const k = m.c[1], h = pacts(G, n, k), N = contacts(G, n).length; if (G.S.N[n].vas >= 0 && k === 'ally') return false; c.b = h; c.v = h + +m.c[2]; return N >= +m.c[2] + (k === 'ally' ? 1 : 2) && c.v <= N; }, now: (G, n, m, c) => ({ now: pacts(G, n, m.c[1]), goal: c.v, base: c.b, u: '개국' }), go: () => ({ panel: 'diplo' }), lost: (G, n, m, c) => c.v > contacts(G, n).length },
  with: { start: (G, n, m, c) => { const o = m.c[2] === '?' ? c.n : named(G, m.c[2]); if (!meets(G, n, o) || sameBloc(G, n, o) || treaty(G, n, o, m.c[1])) return false; c.n = o; return !G.C.N[n].enemies.has(o) && !(m.c[1] === 'ally' && G.S.N[n].vas >= 0); }, now: (G, n, m, c) => { const ok = treaty(G, n, c.n, m.c[1]) || G.S.N[c.n].vas === n; return { ...one(ok), text: ok ? '맺음' : '아직 맺지 않음' }; }, go: (G, n, m, c) => ({ panel: 'state', n: c.n }), lost: (G, n, m, c) => !alive(G, c.n) },
  opin: { start: (G, n, m, c) => { const o = m.c[1] === '?' ? c.n : named(G, m.c[1]); if (!meets(G, n, o)) return false; const v = opinion(G, o, n); c.n = o; c.b = Math.round(v); c.v = clamp(Math.round(Math.max(0, v + 17) / 5) * 5, 0, 60); return v < c.v - 4 && v > -75; }, now: (G, n, m, c) => { const v = Math.round(opinion(G, c.n, n)); return { now: v, goal: c.v, base: c.b, text: `호감 ${v} / ${c.v}` }; }, go: (G, n, m, c) => ({ panel: 'state', n: c.n }), lost: (G, n, m, c) => !alive(G, c.n) },
  like: { start: (G, n, m, c) => { c.b = friends(G, n); c.v = c.b + +m.c[1]; return contacts(G, n).length > c.v; }, now: (G, n, m, c) => ({ now: friends(G, n), goal: c.v, base: c.b, u: '개국' }), go: () => ({ panel: 'diplo' }), lost: (G, n, m, c) => c.v > contacts(G, n).length },
  free: { start: (G, n) => G.S.N[n].vas >= 0, now: (G, n) => { const o = G.S.N[n].vas; return { ...one(o < 0), text: o < 0 ? '홀로 선 나라' : `종주국 ${nationName(G, o)}` }; }, go: (G, n) => G.S.N[n].vas >= 0 ? { panel: 'state', n: G.S.N[n].vas } : { panel: 'diplo' } },
  stat: { start: (G, n, m, c) => { const v = G.S.N[n][m.c[1]], bad = m.c[1] === 'corr'; c.b = Math.round(v); if (bad) { c.v = Math.max(8, Math.round(v * .8)); return v > 14; } c.v = Math.min(85, Math.round(v < 33 ? v + 15 : v < 40 ? 48 : v + 8)); return v < c.v - 3 && !(+m.c[2] && v > +m.c[2] + 8); }, now: (G, n, m, c) => { const v = Math.round(G.S.N[n][m.c[1]]); return { now: v, goal: c.v, base: c.b, down: m.c[1] === 'corr', text: m.c[1] === 'corr' ? `지금 ${v}, 목표 ${c.v} 아래` : `${v} / ${c.v}` }; }, go: () => ({ panel: 'nation', tab: 'state' }) },
  bond: { start: (G, n, m, c) => { const v = bond(G, n); c.b = Math.round(v); c.v = Math.min(92, Math.round(v) + 7); return own(G, n).length > 1 && v < 86; }, now: (G, n, m, c) => { const v = Math.round(bond(G, n)); return { now: v, goal: c.v, base: c.b, text: `통합 ${v} / ${c.v}` }; }, go: () => ({ panel: 'nation', tab: 'state' }) },
  calm: { start: (G, n, m, c) => { if (!(c.p >= 0 && G.S.P[c.p].o === n && G.S.P[c.p].un > 38)) return false; c.b = Math.round(G.S.P[c.p].un); c.v = Math.round(clamp(c.b * .72, 25, 45)); return true; }, now: (G, n, m, c) => { const v = Math.round(G.S.P[c.p].un); return { now: v, goal: c.v, base: c.b, down: 1, text: `불안 ${v}, 목표 ${c.v} 아래` }; }, go: (G, n, m, c) => ({ p: c.p }), lost: (G, n, m, c) => G.S.P[c.p].o !== n },
  gold: { start: (G, n, m, c) => { const r = Math.max(12, G.C.N[n].ec?.rev || 0), g = Math.max(0, G.S.N[n].gold), s = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, g + r))) - 1); c.b = Math.round(g); c.v = Math.ceil((g + r * (+m.c[1] || 1.5) * .5) / s) * s; return true; }, now: (G, n, m, c) => ({ now: Math.round(Math.max(0, G.S.N[n].gold)), goal: c.v, base: c.b, text: cashOf(G, Math.max(0, G.S.N[n].gold), c.v) }), go: () => ({ panel: 'nation', tab: 'budget' }) },
  food: { start: (G, n, m, c) => { const v = G.C.N[n].ec?.fr || 1; c.b = +v.toFixed(3); c.v = +(v < .93 ? v + .1 : Math.max(1.05, v + .05)).toFixed(2); return v < 1.2; }, now: (G, n, m, c) => { const v = +(G.C.N[n].ec?.fr || 1).toFixed(3); return { now: v, goal: c.v, base: c.b, text: `먹거리 ${pct(v * 100)} / ${pct(c.v * 100)}` }; }, go: () => ({ panel: 'build' }) },
  pop: { start: (G, n, m, c) => { const v = G.C.N[n].pop; let y = G.S.year; for (let i = 0; i < 6; i++) y = nextYear(y); const f = G.DB.refPop(y) / G.DB.refPop(G.S.year); if (f < 1.004 && G.S.year > 2030) return false; c.b = +v.toFixed(2); c.v = +(v * clamp(1 + (f - 1) * 1.15 + .012, 1.02, 1.6)).toFixed(2); return true; }, now: (G, n, m, c) => { const v = +G.C.N[n].pop.toFixed(2); return { now: v, goal: c.v, base: c.b, text: `${num(v * 1000)}명 / ${num(c.v * 1000)}명` }; }, go: () => ({ panel: 'build' }) },
  men: { start: (G, n, m, c) => { const q = G.C.N[n], v = q.men || 0; c.b = +v.toFixed(2); c.v = +Math.max(v * (1 + ((+m.c[1] || 1.3) - 1) * .8), v + .07 * q.manCap).toFixed(2); return c.v < v + q.manCap * .8 && c.v > 0; }, now: (G, n, m, c) => { const v = +(G.C.N[n].men || 0).toFixed(2); return { now: v, goal: c.v, base: c.b, text: `${num(v * 1000)}명 / ${num(c.v * 1000)}명` }; }, go: () => ({ panel: 'army' }) },
  fleet: { start: (G, n, m, c) => { const q = G.C.N[n]; c.b = q.navN || 0; c.v = c.b + +m.c[1]; return q.coast > 0 && has(G, n, 'trireme') && own(G, n).some(p => G.S.P[p].b[TI.port] > 0); }, now: (G, n, m, c) => ({ now: G.C.N[n].navN || 0, goal: c.v, base: c.b, u: '척' }), go: () => ({ panel: 'army' }), lost: (G, n) => !G.C.N[n].coast },
  pol: { start: (G, n, m, c) => { const [, a, ...o] = m.c, x = G.S.N[n].pol[a]; if (o.includes(x)) return false; const L = o.filter(k => { const t = POLITY[a].options[k].tech; return !t || has(G, n, t) || G.DB.tech[t].req.every(r => has(G, n, r)); }); if (!L.length) return false; c.x = L[0]; return true; }, now: (G, n, m) => { const [, a, ...o] = m.c, x = G.S.N[n].pol[a], ok = o.includes(x), r = G.S.N[n].ref; return { now: ok ? 1 : r ? .5 : 0, goal: 1, text: `지금 ${POLITY[a].options[x].ko}`, need: o.slice(0, 3).map(k => POLITY[a].options[k].ko).join(' 또는 ') }; }, go: () => ({ panel: 'nation', tab: 'polity' }) },
  rank: { start: (G, n, m, c) => { const r = G.C.N[n].rank; c.b = r; c.v = +m.c[1] ? Math.min(+m.c[1], r - 1) : Math.max(1, r > 12 ? Math.floor(r * .87) : r - 1); return r > 1 && c.v >= r * .4; }, now: (G, n, m, c) => ({ now: G.C.N[n].rank, goal: c.v, base: c.b, down: 1, text: `지금 ${G.C.N[n].rank}위, 목표 ${c.v}위` }), go: () => ({ panel: 'nation', tab: 'state' }) },
  over: { start: (G, n, m, c) => { const o = m.c[1] === '?' ? c.n : named(G, m.c[1]); if (!alive(G, o)) return false; c.n = o; const f = G.C.N[n].pw / Math.max(.01, G.C.N[o].pw); c.b = +f.toFixed(3); return f < .97 && f > .55; }, now: (G, n, m, c) => { if (!alive(G, c.n) || G.S.N[c.n].vas === n) return { ...one(1), text: '넘어섬' }; const f = G.C.N[n].pw / Math.max(.01, G.C.N[c.n].pw); return { now: Math.min(f, 1.02), goal: 1.02, base: c.b, text: `상대 국력의 ${pct(f * 100)}` }; }, go: (G, n, m, c) => ({ panel: 'state', n: c.n }) },
  know: { start: (G, n, m, c) => { c.b = G.S.N[n].tech.length; c.v = c.b + +m.c[1]; return c.v < Object.keys(G.DB.tech).length; }, now: (G, n, m, c) => ({ now: G.S.N[n].tech.length, goal: c.v, base: c.b, text: `새 기술 ${clamp(G.S.N[n].tech.length - c.b, 0, c.v - c.b)} / ${c.v - c.b}가지` }), go: () => ({ panel: 'tech' }) },
  post: { start: (G, n, m, c) => { const b = bestSkill(G, n); c.b = 0; c.v = clamp(b + 1, 5, 9); return b < c.v; }, now: (G, n, m, c) => { const b = bestSkill(G, n); return { now: b, goal: c.v, text: `가장 높은 능력 ${b} / ${c.v}` }; }, go: () => ({ panel: 'people' }) },
  space: { start: (G, n, m, c) => { const i = G.S.N[n].space || 0; if (!SPACE[i]) return false; const t = SPACE[i].tech; c.v = i + 1; return has(G, n, 'satellite') && (has(G, n, t) || G.DB.tech[t].year <= G.S.year + 45) || !i && G.DB.tech.satellite.req.every(r => has(G, n, r)); }, now: (G, n, m, c) => { const q = G.S.N[n], ok = (q.space || 0) >= c.v, s = SPACE[c.v - 1]; return { now: ok ? 1 : q.sp ? Math.min(.95, 1 - q.sp.t / Math.max(1, q.sp.m)) : 0, goal: 1, text: ok ? '성공' : q.sp ? `${s.ko}까지 ${q.sp.t}턴` : has(G, n, s.tech) && has(G, n, 'satellite') ? `${s.ko} 준비` : `'${G.DB.tech[has(G, n, 'satellite') ? s.tech : 'satellite'].ko}' 기술 필요` }; }, go: () => ({ panel: 'nation', tab: 'state' }) },
  cap: { start: (G, n, m, c) => { const p = G.DB.pk[m.c[1]]; c.p = p; return G.S.N[n].cap !== p && weakEnough(G, n, p, 3) && (G.S.P[p].o === n || G.DB.P[p].adj.some(([r]) => G.S.P[r].o === n)); }, now: (G, n, m, c) => { const ok = G.S.N[n].cap === c.p, h = G.S.P[c.p].o === n; return { now: ok ? 2 : h ? 1 : 0, goal: 2, text: ok ? '새 수도' : h ? '수도를 옮길 차례' : '먼저 우리 땅으로' }; }, go: (G, n, m, c) => ({ p: c.p }), lost: (G, n, m, c) => G.S.P[c.p].o !== n && !weakEnough(G, n, c.p, 5) },
  heir: { start: (G, n) => { const q = G.S.N[n], r = G.S.H[q.rul]; return isMonarchy(G, n) && !G.S.H[q.heir] && Object.values(G.S.H).some(h => h.nat === n && h.id !== q.rul && (q.pol.succ !== 'primo' || !r?.fam || h.fam === r.fam)); }, now: (G, n) => { const h = G.S.H[G.S.N[n].heir]; return { ...one(!!h || !isMonarchy(G, n)), text: h ? h.n : '아직 없음' }; }, go: () => ({ panel: 'people' }) },
};
export const KINDS = Object.keys(K);
// the measured state of one open mission: { prog: 0..1, text, done }
export function measure(G, n, c) {
  const m = BY[c.k], r = K[m.c[0]].now(G, n, m, c), b = r.base ?? 0; const done = r.down ? r.now <= r.goal : r.now >= r.goal; let f = r.down ? (b - r.now) / Math.max(.001, b - r.goal) : (r.now - b) / Math.max(.001, r.goal - b); if (!Number.isFinite(f)) f = 0;
  return { prog: done || c.d !== undefined ? 1 : Math.round(clamp(f, 0, .99) * 1000) / 1000, text: r.text ?? `${Math.min(r.now, r.goal)} / ${r.goal}${r.u || ''}`, need: r.need || '', done: done || c.d !== undefined };
}
const possible = (G, n, c) => { const m = BY[c.k]; if (!m) return false; if (c.p !== undefined && !G.S.P[c.p]) return false; if (c.n !== undefined && !G.S.N[c.n]) return false; const f = K[m.c[0]].lost; return !(f && f(G, n, m, c)); };

// ---------------------------------------------------------------- the situation, for the generated missions
function picture(G, n) {
  const { S, DB, C } = G, q = S.N[n], c = C.N[n], B = [...c.border.keys()].filter(i => S.N[i].alive), P = c.provs, X = { G, S, DB, C, q, c, n, y: S.year, era: c.era, B, P, vas: q.vas, e: c.ec || {}, has: t => has(G, n, t), tier: t => maxTier(G, n, t), T: TRACK_KEYS };
  X.max = t => P.reduce((m, p) => Math.max(m, S.P[p].b[TI[t]]), 0); X.mean = t => { const L = landOf(G, n, t); return L.length ? L.reduce((s, p) => s + S.P[p].b[TI[t]], 0) / L.length : 9; }; X.lag = t => { const L = landOf(G, n, t), k = maxTier(G, n, t); return L.length && k ? clamp((k - X.mean(t)) / k, 0, 1) : 0; };
  X.edge = () => X.ring || (X.ring = [...new Set(P.flatMap(p => DB.P[p].adj.map(e => e[0])))].filter(r => S.P[r].o !== n));
  X.prey = (f = 1.25) => r => { const o = S.P[r].o; return o >= 0 && !sameBloc(G, n, o) && C.N[o].pw <= f * c.pw && !treaty(G, n, o, 'pact') && !treaty(G, n, o, 'truce'); };
  X.op = i => opinion(G, i, n); X.pw = i => C.N[i].pw / Math.max(.01, c.pw); X.trade = pacts(G, n, 'trade'); X.ally = pacts(G, n, 'ally'); X.known = contacts(G, n); X.bond = bond(G, n); X.skill = bestSkill(G, n); X.friends = friends(G, n); X.sea = () => [...across(G, n)];
  X.rival = () => { let b = -1, v = 0; for (const i of [...B, ...(c.coast ? X.sea() : [])]) { if (!S.N[i].alive || sameBloc(G, n, i)) continue; const o = X.op(i), f = X.pw(i); if (f < .5 || f > 2.3 || o > 0) continue; const w = f * (20 - o); if (w > v) { v = w; b = i; } } return b; };
  X.settle = () => { let b = -1, v = 0; for (const r of X.edge()) { const x = S.P[r]; if (x.o >= 0 || x.co) continue; const w = DB.P[r].fert * Math.sqrt(DB.P[r].area) * (['ice', 'tundra'].includes(DB.P[r].ter) ? .1 : 1); if (w > v) { const a = canColonize(G, n, r); if (a.ok || a.cost) { v = w; b = r; } } } return b; };
  X.wonder = () => { const L = DB.wonders.filter(w => (w.hist || w.need?.length) && has(G, n, w.tech) && !wonderBuilt(G, w.k) && own(G, n).some(p => wonderSite(G, p, w.k))); const f = w => (w.culture === q.cu ? 4 : 0) + (own(G, n).includes(DB.pk[w.hist]) ? 6 : 0) - w.cost * .4 + (hash(w.k + S.seed) % 100) / 60; return L.sort((a, b) => f(b) - f(a))[0]?.k; };
  X.learnt = () => { const cnt = {}, L = [...new Set([...B, ...X.known.slice(0, 20)])]; for (const i of L) for (const t of S.N[i].tech) if (!has(G, n, t)) cnt[t] = (cnt[t] || 0) + 1; let b = null, v = 1; for (const t in cnt) if (DB.tech[t].req.every(r => has(G, n, r))) { const w = cnt[t] / Math.sqrt(DB.tech[t].era + 1); if (w > v || !b) { v = w; b = t; } } return b; };
  X.next = () => { const L = DB.techs.filter(t => !has(G, n, t.id) && t.req.every(r => has(G, n, r)) && t.year <= S.year + 60).sort((a, b) => a.year - b.year); return L[0]?.id; };
  X.kin = () => X.edge().find(r => S.P[r].cu === q.cu && X.prey()(r)) ?? -1; X.homeland = () => X.edge().find(r => DB.home[r].includes(q.k) && X.prey(1.5)(r)) ?? -1; X.coast = () => X.edge().find(r => DB.P[r].sea.length && (S.P[r].o < 0 ? canColonize(G, n, r).ok : X.prey()(r))) ?? -1; X.angry = () => P.filter(p => S.P[p].c === n).sort((a, b) => S.P[b].un - S.P[a].un)[0] ?? -1;
  X.mon = () => isMonarchy(G, n); X.steppe = CULTURES[q.cu]?.style === 'steppe'; X.space = () => { const r = spaceInfo(G, n); return has(G, n, 'satellite') && !!SPACE[q.space || 0] && r && !q.sp; }; return X;
}

// ---------------------------------------------------------------- choosing the next ones
const family = m => m.c[0] === 'land' || m.c[0] === 'size' ? 'own' : m.c[0] === 'at' ? 'dev' : ['with', 'opin', 'like'].includes(m.c[0]) ? 'pact' : m.c[0] === 'bond' || m.c[0] === 'calm' ? 'stat' : m.c[0] === 'fleet' ? 'men' : m.c[0] === 'know' ? 'tech' : m.c[0];
const sameJob = (a, b) => { const x = BY[a.k].c, y = BY[b.k].c; return x[0] === y[0] && ['dev', 'stat', 'pact', 'pol'].includes(x[0]) ? x[1] === y[1] : x[0] === y[0]; };
const fresh = (G, m, wait) => { const s = G.S.ms, d = s.done[m.k], o = s.off[m.k]; return !(d !== undefined && (m.n || G.S.turn - d < wait)) && !(o !== undefined && (G.S.turn - o < (m.n ? 30 : 12))); };
function begin(G, n, m, c) { if (!K[m.c[0]].start(G, n, m, c)) return null; const r = { id: 0, k: m.k, t: G.S.turn }; for (const f of ['p', 'n', 'v', 'b', 'x']) if (c[f] !== undefined) r[f] = c[f]; return measure(G, n, r).done || !possible(G, n, r) ? null : r; }
const era0 = (m, y) => (!m.y || y >= m.y[0] && y <= m.y[1]);
export const written = (G, n, all = false) => MISSIONS.filter(m => m.n.includes(G.S.N[n].k) && (all || era0(m, G.S.year)));
function fillUp(G, n) {
  const s = G.S.ms, fits = c => c && !s.cur.some(o => sameJob(o, c)); const put = c => { c.id = ++s.no; s.cur.push(c); };
  const story = strict => { for (const m of written(G, n)) { if (s.cur.length >= OPEN || s.cur.filter(c => BY[c.k].n).length >= 2) return; if (s.cur.some(c => c.k === m.k) || !fresh(G, m, 1e9) || strict && s.cur.some(c => family(BY[c.k]) === family(m))) continue; const c = begin(G, n, m, {}); if (fits(c)) put(c); } };
  if (s.cur.length < OPEN) { story(true); story(false); } if (s.cur.length >= OPEN) return;
  const X = picture(G, n), L = []; PATTERNS.forEach((m, i) => { if (m.y && !era0(m, X.y) || !fresh(G, m, 16) || s.cur.some(c => c.k === m.k)) return; const r = m.when(X); if (!r) return; const w = (typeof r === 'number' ? r : r.w) * (.7 + .6 * (hash(`${G.S.seed}.${s.no}.${i}`) % 1000) / 1000) / (1 + (s.done[m.k] !== undefined ? .8 : 0)); if (w > 0) L.push([w, m, typeof r === 'number' ? {} : r]); }); L.sort((a, b) => b[0] - a[0]);
  for (const strict of [true, false]) for (const [, m, r] of L) { if (s.cur.length >= OPEN) return; if (s.cur.some(c => c.k === m.k) || strict && s.cur.some(c => family(BY[c.k]) === family(m))) continue; const c = begin(G, n, m, { p: r.p, n: r.n, x: r.x, b: r.b }); if (fits(c)) put(c); }
}
function ensure(G) { const S = G.S; if (S.me < 0 || !S.N[S.me]?.alive) return null; if (!S.ms || S.ms.me !== S.me) S.ms = { me: S.me, cur: [], done: {}, off: {}, no: S.ms?.no || 0, last: -99 }; const s = S.ms; s.cur = (s.cur || []).filter(c => BY[c.k]); s.done = s.done || {}; s.off = s.off || {}; s.no = s.no || 0; s.last = s.last ?? -99; if (!s.cur.length) fillUp(G, S.me); return s; }

// ---------------------------------------------------------------- texts
const where = (G, n, c) => { const m = BY[c.k], W = words(G, n, { p: c.p ?? -1, nb: c.n ?? -1, rv: c.n ?? -1 }); W.상대 = c.n >= 0 ? nationName(G, c.n) : c.p >= 0 && G.S.P[c.p].o >= 0 ? nationName(G, G.S.P[c.p].o) : '이웃 나라'; W.기술 = c.x && G.DB.tech[c.x] ? G.DB.tech[c.x].ko : ''; const w = G.DB.wonder[m.c[0] === 'wk' ? m.c[1] === '?' ? c.x : m.c[1] : '']; W.작품 = w ? w.n : ''; W.사업 = m.c[0] === 'space' ? SPACE[c.v - 1]?.ko || '' : ''; return W; };
const ctx = (G, n, c) => ({ p: c.p >= 0 && G.S.P[c.p].o === n ? c.p : G.S.N[n].cap, nb: c.n ?? -1, rv: c.n ?? -1 });
// the gifts of a mission, written like the effects of the events
export const rewardOf = m => m.r;
// a modern state's income is so great that a reward needs a sum of its own, as for cards and finds
const pay = (G, m) => m.r.map(f => f[0] === 'gold' && G.S.year > 1900 ? ['gold', modernSum(G.S.year, f[1])] : f);
export function missionList(G) {
  const s = ensure(G); if (!s) return []; const n = G.S.me; return s.cur.filter(c => possible(G, n, c) || c.d !== undefined).map(c => { const m = BY[c.k], W = where(G, n, c), r = measure(G, n, c), x = ctx(G, n, c); return { id: c.id, title: fill(m.t, W), why: fill(m.d, W), prog: r.prog, text: r.text, need: r.need, done: r.done, reward: pay(G, m).map(f => effText(G, n, f, x)).filter(Boolean), go: K[m.c[0]].go(G, n, m, c), story: m.n ? 1 : 0, since: c.t, swap: G.S.turn - s.last >= SWAP ? 0 : SWAP - (G.S.turn - s.last) }; });
}

// ---------------------------------------------------------------- the turn and the command
function fulfil(G, n, c, loud) { c.d = G.S.turn; const t = fill(BY[c.k].t, where(G, n, c)); chron(G, 'event', n, `'${t}' 과업을 이루었다.`, c.p >= 0 ? { p: c.p } : {}); if (loud) news(G, 'mission', `'${t}' 과업을 이루었습니다. 보상을 받을 수 있습니다.`, 1, { n, ic: 'star', go: 'mission', ...(c.p >= 0 ? { p: c.p } : {}) }); }
export function missionsTurn(G) {
  const s = ensure(G); if (!s) return; const n = G.S.me; s.cur = s.cur.filter(c => c.d !== undefined || possible(G, n, c)); for (const c of s.cur) if (c.d === undefined && measure(G, n, c).done) fulfil(G, n, c, true); fillUp(G, n);
}
export function mission(G, n, cmd) {
  if (n !== G.S.me) return no('과업은 우리나라만의 일입니다.'); const s = ensure(G), i = s ? s.cur.findIndex(c => c.id === cmd.id) : -1; if (i < 0) return no('이미 지나간 과업입니다.'); const c = s.cur[i], m = BY[c.k], r = measure(G, n, c);
  if (cmd.drop) { if (r.done) return no('이미 이룬 과업입니다. 보상을 받으세요.'); const w = SWAP - (G.S.turn - s.last); if (w > 0) return no(`${w}턴 뒤에 다시 바꿀 수 있습니다.`); s.cur.splice(i, 1); s.off[c.k] = G.S.turn; s.last = G.S.turn; fillUp(G, n); return { ok: true, list: s.cur.map(c => c.id) }; }
  if (!r.done) return no('아직 이루지 못한 과업입니다.'); if (c.d === undefined) fulfil(G, n, c, false); const x = ctx(G, n, c), got = pay(G, m).map(f => effText(G, n, f, x)).filter(Boolean); for (const f of pay(G, m)) apply(G, n, f, x); s.cur.splice(i, 1); s.done[c.k] = G.S.turn; sync(G); refreshNation(G, n); calc(G, n); fillUp(G, n); return { ok: true, title: fill(m.t, where(G, n, c)), got };
}
// for tests: which written missions could start right now
export function probe(G, n) { const ok = [], bad = []; for (const m of written(G, n)) (begin(G, n, m, {}) ? ok : bad).push(m.k); return { ok, bad }; }
void eraAt;
