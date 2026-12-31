// Technology: what can be studied, what it costs, how ideas spread between neighbours.
import { ERAS, EFFECTS } from '../data/rules.js';
import { clamp, pickW, josa, table } from '../core/util.js';
import { has, refreshNation, treaty, news, chron, isAtWar, atWar, stepAt } from './core.js';
import { contactList } from './geo.js';
import { nationName } from './names.js';
const no = why => ({ ok: false, why });

export const available = (G, n) => G.DB.techs.filter(t => !G.C.tech[n].has(t.id) && t.req.every(r => G.C.tech[n].has(r)));
// nations this one has regular contact with (cached for the turn)
export function contacts(G, n) { const c = G.C.N[n]; if (c.conT === G.S.turn && c.con) return c.con; const L = contactList(G, n); c.con = L; c.conT = G.S.turn; return L; }
// W: how much each of them counts as a teacher; it can be used again for the next technology as long as nothing else changed
const teachers = (G, n) => { const L = contacts(G, n), w = new Float64Array(L.length), T = new Array(L.length); let t = 0; for (let i = 0; i < L.length; i++) { const o = L[i]; t += w[i] = Math.sqrt(G.C.N[o].gdp + 1) * (treaty(G, n, o, 'tech') ? 2.5 : treaty(G, n, o, 'trade') ? 1.5 : atWar(G, n, o) ? .5 : 1); T[i] = G.C.tech[o]; } return { w, t, T }; };
export function spread(G, n, id, W = teachers(G, n)) { const { w, t, T } = W; let s = 0; for (let i = 0; i < T.length; i++) if (T[i].has(id)) s += w[i]; return t ? s / t : 0; }
// young peoples are few and have hardly anybody to learn from: the first ages of the world cost less
const PACE = [[-4000, .42], [-1500, .6], [-600, .8], [400, .85], [1000, .8], [1400, 1], [1760, .9], [1830, .76], [1900, .72], [1945, .66], [1960, .55], [2030, .45], [2300, .45]];
const LEAD = [640, 260, 180, 70, 30, 10, 9, 22]; // years ahead of its time that make a technology about 2.7 times as hard
export function techCost(G, n, id, parts = null, W = undefined) {
  const t = G.DB.tech[id], y = G.S.year, e = ERAS[t.era], len = e.to - e.from; const base = 10 * G.DB.eraTurns[t.era] / 15 * Math.pow(Math.max(1, e.step / stepAt(y)), y < 2026 ? 1 : .62) * table(PACE, y); /* today the years pass slowly: something new every few turns all the same */ const x = Math.max(0, t.year - y) / LEAD[t.era], ahead = 1 + x + .7 * x * x, late = t.year < y ? Math.max(t.era > 3 ? .1 : .2, 1 - (y - t.year) / (len * (t.era > 3 ? .5 : t.era > 2 ? .8 : 1.1))) : 1, sp = 1 - .6 * spread(G, n, id, W); const v = base * Math.min(24, ahead) * late * sp;
  if (parts) { parts.push(['기본 비용', base]); if (ahead > 1) parts.push(['시대를 앞선 연구', Math.min(24, ahead) - 1]); if (late < 1) parts.push(['이미 알려진 지식', late - 1]); if (sp < 1) parts.push(['이웃 나라에서 배움', sp - 1]); } return Math.max(1, v);
}
export const turnsLeft = (G, n, id) => Math.ceil(Math.max(0, techCost(G, n, id) - (G.S.N[n].rd[id] || 0)) / Math.max(.01, G.C.N[n].rp || 1));
export function setResearch(G, n, id) { const t = Object.hasOwn(G.DB.tech, id) ? G.DB.tech[id] : null; if (!t) return no('알 수 없는 기술입니다.'); if (has(G, n, id)) return no('이미 알고 있는 기술입니다.'); const q = G.S.N[n]; if (!t.req.every(r => has(G, n, r))) return setQueue(G, n, pathTo(G, n, id)); q.cur = id; q.queue = q.queue.filter(x => x !== id); return { ok: true }; }
export function pathTo(G, n, id) { const out = [], go = x => { if (has(G, n, x) || out.includes(x)) return; for (const r of G.DB.tech[x].req) go(r); out.push(x); }; go(id); return out.sort((a, b) => G.DB.tech[a].year - G.DB.tech[b].year); }
export function setQueue(G, n, list) { if (!Array.isArray(list)) return no('알 수 없는 기술입니다.'); const q = G.S.N[n]; q.queue = [...new Set(list)].filter(x => Object.hasOwn(G.DB.tech, x) && !has(G, n, x)); q.cur = null; nextTech(G, n); return { ok: true, queue: q.queue }; }
function nextTech(G, n) { const q = G.S.N[n]; q.queue = q.queue.filter(x => !has(G, n, x)); const i = q.queue.findIndex(x => G.DB.tech[x].req.every(r => has(G, n, r))); if (i >= 0) q.cur = q.queue.splice(i, 1)[0]; }
// how: research | share | war | event | setup
// what a technology brings, in a few words: its strongest effect and the first new thing that can be made
const SAY = { track: x => `이제 '${josa(x.ko, '을')} 지을 수 있습니다.`, unit: x => `이제 '${josa(x.ko, '을')} 뽑을 수 있습니다.`, wonder: x => `이제 '${josa(x.ko, '을')} 세울 수 있습니다.`, polity: x => `이제 '${josa(x.ko, '을')} 고를 수 있습니다.` };
function gains(G, t) { const k = Object.keys(t.eff).filter(k => EFFECTS[k]).sort((a, b) => (EFFECTS[b][1] === '%') - (EFFECTS[a][1] === '%') || Math.abs(t.eff[b]) - Math.abs(t.eff[a]))[0], v = k && t.eff[k], U = G.DB.unlocks[t.id] || [], u = ['track', 'unit', 'wonder', 'polity'].map(x => U.find(o => o.kind === x)).find(Boolean); return `${k ? ` ${EFFECTS[k][0]} ${v > 0 ? '+' : '−'}${EFFECTS[k][1] === '%' ? Math.round(Math.abs(v) * 1000) / 10 + '%' : Math.abs(v)}.` : ''}${u ? ' ' + SAY[u.kind](u).replace(`'${u.ko}`, `'${u.ko}'`) : ''}`; }
export function learn(G, n, id, how = 'research') {
  const { S, DB, C } = G, q = S.N[n]; if (has(G, n, id)) return; q.tech.push(id); delete q.rd[id]; if (q.cur === id) q.cur = null; C.tech[n].add(id); const t = DB.tech[id]; const e0 = C.N[n].era; if (how === 'setup') return; refreshNation(G, n);
  const first = !(S.first = S.first || {})[id]; if (first) { S.first[id] = [n, S.year]; q.cult = (q.cult || 0) + 20; q.legit = Math.min(100, q.legit + 1); }
  if (n === S.me) news(G, 'tech', `'${t.ko}' 기술을 ${how === 'share' ? '전해 받았습니다' : how === 'war' ? '전쟁에서 익혔습니다' : '익혔습니다'}.${first ? ' 세계에서 가장 먼저입니다.' : ''}${gains(G, t)}`, 1, { t: id, ic: 't_' + id }); else if (first && S.met[n]) news(G, 'tech', `${josa(nationName(G, n), '이')} 세계 최초로 '${t.ko}' 기술을 익혔습니다.`, 0, { n, t: id, ic: 't_' + id });
  if (first) chron(G, 'tech', n, `세계에서 처음으로 '${t.ko}' 기술을 익혔다.`, { tech: id, big: t.id === 'writing' || t.id === 'printing' || t.id === 'steam' || t.id === 'nuclear' || t.id === 'agi' || t.id === 'starship' ? 1 : 0 });
  if (C.N[n].era > e0) { if (n === S.me) news(G, 'era', `우리나라가 ${ERAS[C.N[n].era].ko} 문명으로 접어들었습니다.`, 2, { n, ic: 'era_' + C.N[n].era }); chron(G, 'era', n, `${ERAS[C.N[n].era].ko} 문명으로 접어들었다.`); }
}
export function researchTurn(G) {
  const { S, C } = G; for (const n of C.order) { const q = S.N[n], c = C.N[n]; if (!S.N[n].alive) continue; let rp = c.rp, W = null; for (let g = 0; g < 4 && rp > 0; g++) { if (!q.cur) { nextTech(G, n); if (!q.cur) { if (n === S.me && !q.auto.res) { q.idle = (q.idle || 0) + rp; break; } q.cur = choose(G, n, W ||= teachers(G, n)); } } if (!q.cur) { q.sci = (q.sci || 0) + rp; break; } const need = techCost(G, n, q.cur, null, W ||= teachers(G, n)) - (q.rd[q.cur] || 0); if (rp >= need) { rp -= Math.max(0, need); learn(G, n, q.cur); } else { q.rd[q.cur] = (q.rd[q.cur] || 0) + rp; rp = 0; } }
    if (n === S.me && !q.cur && !q.queue.length && available(G, n).length) news(G, 'tech', '연구할 기술을 정하지 않았습니다. 학자들이 기다리고 있습니다.', 1, { ic: 'research', go: 'tech' }); else if (q.cur && q.idle) { q.rd[q.cur] = (q.rd[q.cur] || 0) + q.idle * .7; q.idle = 0; } }
}
// what the computer (or the delegated court) studies next
export function choose(G, n, W = teachers(G, n)) {
  const { S, C } = G, L = available(G, n); if (!L.length) return null; const c = C.N[n], q = S.N[n], war = isAtWar(G, n), hungry = c.ec && c.ec.fr < 1.08, coast = c.coast / Math.max(1, c.provs.length), ai = q.ai || {};
  const w = t => { let v = 1; for (const k in t.eff) { const x = Math.abs(t.eff[k]); v += ({ farm: hungry ? 7 : 3.2, prod: 4, res: 4.5, tax: 2.5, trade: 1.2, mat: 1, growth: 1.5, admin: c.over > 0 ? 4 : 1.6, inf: war ? 5 : 2, mob: 2, rng: 2, siege: 1.4, manp: 1.6 }[k] || .5) * Math.min(1, x); } if (t.branch === 'mil') v *= war ? 1.7 : .75 + (ai.war || .5) * .7; if (t.branch === 'nav') v *= .5 + coast * .8 + (ai.sea || 0) * .5; if (t.branch === 'sci') v *= 1.1; const lead = (t.year - S.year) / (ERAS[t.era].to - ERAS[t.era].from); v *= lead > 0 ? Math.exp(-lead * 4) : 1.25; v *= 1 + .9 * spread(G, n, t.id, W); return v * v; };
  return pickW(S, L, w)?.id || L[0].id;
}
