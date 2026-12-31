// Money as people knew it. The treasury counts in one hidden measure (called gold in the state); here it becomes the money of the country and the age: rice, shells, silver, denarii, nyang, won.
// Pure functions of nation, culture and year: nothing is stored, old games simply show the new names.
import { MONEY, KEYED, GROW, PPP } from '../data/money.js'; import { REF_INCOME } from '../data/rules.js'; import { table, josa } from '../core/util.js'; import { news, chron } from './core.js';
const lt = (t, y) => { if (y <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (y <= t[i][0]) return Math.exp(Math.log(t[i - 1][1]) + (Math.log(t[i][1]) - Math.log(t[i - 1][1])) * (y - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; };
const wealth = y => y > 2026 ? table(REF_INCOME, y) / table(REF_INCOME, 2026) : 1;     // after today sums grow with the wealth of the world
const worth = (k, y) => (typeof k === 'number' ? k : Array.isArray(k) ? lt(k, y) : k.ppp * (y >= 2026 ? PPP : lt(GROW, y))) * wealth(y);
const last = (rows, y) => { let r = null; for (const x of rows || []) if (x[0] <= y) r = x; return r; };
// the row of a country (key) of a culture in a year
export function coinOf(key, cul, y) {
  const own = last(KEYED[key], y), rows = MONEY[cul] || MONEY.lat, r = own && own.length > 1 ? own : last(rows, y) || rows[0], d = r[4] || {};
  return { unit: r[1], kind: y >= 1945 && /^(coin|gold|cash|bar)$/.test(r[2]) ? 'paper' : r[2] /* by now people carry notes */, k: worth(r[3], y), noun: d.p || '', name: d.t || r[1], note: d.s || '', from: r[0], id: r[1] + '|' + (d.t || '') };
}
const cache = new Map();
export function coin(G, n = G.S.me, y = G.S.year) { const q = G.S.N[n], key = q?.k || '', cul = G.DB.nations[key]?.cul || q?.cu || 'lat', id = key + '|' + cul + '|' + y; let c = cache.get(id); if (!c) { if (cache.size > 4000) cache.clear(); cache.set(id, c = coinOf(key, cul, y)); } return c; }
const U = ['', '만', '억', '조', '경', '해'], ko = v => v.toLocaleString('ko-KR');
// 9,870 · 5.2만 · 52만 · 523만 · 5,230만 · 3.2조: two or three figures that count
export function sumText(v) {
  if (!Number.isFinite(v)) return '-'; const sg = v < 0 ? '−' : ''; let x = Math.abs(v), i = 0; if (x < 9.95) return sg + ko(Math.round(x * 10) / 10); if (x < 9999.5) return sg + ko(x < 1000 ? Math.round(x) : Math.round(x / 10) * 10);
  while (x >= 9999.5 && i < 5) { x /= 1e4; i++; } if (x < .9995 && i) { x *= 1e4; i--; } return sg + ko(x < 9.95 ? Math.round(x * 10) / 10 : x < 999.5 ? Math.round(x) : Math.round(x / 10) * 10) + U[i];
}
export const glue = (t, u) => t + (u.length > 1 && u !== '마리' && u !== '꿰미' || /[만억조경해]$/.test(t) ? ' ' : '') + u;   // 3,200냥, 52만 냥, 3,200 데나리우스
// the pieces of a sum, for places that set them apart: { sum, unit, noun, kind }
export function parts(G, v, n = G.S.me) { const c = coin(G, n); return { sum: sumText(v * c.k), unit: c.unit, noun: c.noun, kind: c.kind, c }; }
// a sum in words. o.bare: without the noun (rice, silver), o.sign: with + or −
export function cash(G, v, n = G.S.me, o = {}) { const c = coin(G, n), a = v * c.k, t = glue(sumText(o.sign ? Math.abs(a) : a), c.unit), s = o.sign ? (sumText(Math.abs(a)) === '0' ? '' : a > 0 ? '+' : '−') : ''; return (o.bare || !c.noun ? '' : c.noun + ' ') + s + t; }
export const cashS = (G, v, n = G.S.me) => cash(G, v, n, { sign: 1, bare: 1 });
// when the money of a country becomes another one between two years: what people hear (nothing when only the look of the same money changes; a line when noughts are cut from it)
export function newCoin(G, n, y0, y1 = G.S.year) { const a = coin(G, n, y0), b = coin(G, n, y1); const same = a.unit === b.unit && a.noun === b.noun; if (same && (a.from === b.from || b.k > a.k * .5)) return null; if (same) return { a, b, cut: 1, text: `옛 돈을 거두고 새 ${josa(b.unit, '을')} 찍었습니다. 자릿수는 줄었지만 재산의 값은 그대로입니다.` }; return { a, b, text: `${b.name === b.unit ? `나라의 돈이 ${josa(b.unit, '으로')} 바뀌었습니다.` : `${josa(b.name, '을')} 나라의 돈으로 씁니다. 이제 살림을 ${josa(b.unit, '으로')} 셉니다.`} 재산의 값은 그대로입니다.` }; }
// 52만 / 80만 냥: how far a sum has come
export function cashOf(G, a, b, n = G.S.me) { const c = coin(G, n); return `${c.noun ? c.noun + ' ' : ''}${sumText(a * c.k)} / ${glue(sumText(b * c.k), c.unit)}`; }
// called once a turn after the calendar has moved: tells the player that from now on another money is counted
export function coinNews(G, y0) { const { S } = G, n = S.me; if (!(n >= 0) || !S.N[n]?.alive) return; const x = newCoin(G, n, y0); if (!x) return; news(G, 'gold', x.text, 1, { n, ic: 'gold' }); chron(G, 'reform', n, x.cut ? `자릿수를 줄인 새 ${josa(x.b.unit, '을')} 찍었다.` : `${josa(x.b.name, '을')} 나라의 돈으로 쓰기 시작했다.`); }
