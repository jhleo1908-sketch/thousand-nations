// The sky and the earth keep their own calendar (data/skies.js): comets, eclipses, eruptions and earthquakes come in the year they really came,
// whatever the nations are doing. They are told in the chronicle, shown on the map, and the grave ones hurt the land for a while. Nothing here draws a random number.
import { SKIES } from '../data/skies.js';
import { clamp } from '../core/util.js';
import { news, chron, fx } from './core.js';

const D = Math.PI / 180, km = (a, b, c, d) => { const x = Math.sin((c - a) * D / 2) ** 2 + Math.cos(a * D) * Math.cos(c * D) * Math.sin((d - b) * D / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(x))); };
const ICON = { comet: 'comet', nova: 'star', shower: 'star', pass: 'star', eclipse: 'sun', meteor: 'comet', volcano: 'volcano', quake: 'warn', frost: 'snow' };
// the provinces round a place, nearest first: [[p, km], …]
const near = new Map();
export function around(DB, i) { let L = near.get(i); if (L) return L; const e = SKIES[i]; L = []; if (e.at) for (let p = 0; p < DB.NP; p++) { const w = DB.P[p], d = km(e.at[0], e.at[1], w.lat, w.lon); if (d < 900) L.push([p, d]); } L.sort((a, b) => a[1] - b[1]); near.set(i, L); return L; }
export const nearest = (DB, at) => { let b = -1, bd = 1e9; for (let p = 0; p < DB.NP; p++) { const w = DB.P[p], d = km(at[0], at[1], w.lat, w.lon); if (d < bd) { bd = d; b = p; } } return b; };
const REACH = { volcano: [0, 90, 160, 260], quake: [0, 140, 240, 380] };
// what one event does to the land; dt = years this turn covers. Returns the nation that suffered most, or -1
function harm(G, e, i, dt) {
  const { S, DB } = G; let who = -1, most = 0; const R = REACH[e.k]?.[e.s || 1];
  if (R) for (const [p, d] of around(DB, i)) { if (d > R && p !== around(DB, i)[0][0]) break; const q = S.P[p], k = (1 - .8 * Math.min(1, d / R)) * (e.s || 1) / 3; if (d > R * 1.6) break; const lost = q.pop * .09 * k; q.pop = Math.max(.05, q.pop - lost); q.dv = clamp(q.dv + 34 * k * Math.min(1, 6 / Math.max(1, dt)), 0, 100); if (q.o >= 0) { q.un = clamp(q.un + 8 * k, 0, 100); if (lost > most) { most = lost; who = q.o; } } }
  /* poor harvests: the stores of every nation whose capital lies in the cold belt run down */
  if (e.chill) { const [yrs, bad, a, b, w = -181, x = 181] = e.chill, k = bad * Math.min(1, yrs / Math.max(1, dt) * 1.6); for (let n = 0; n < S.N.length; n++) { const q = S.N[n]; if (!q.alive || !(q.cap >= 0)) continue; const c = DB.P[q.cap]; if (!c || Math.abs(c.lat) < a || Math.abs(c.lat) > b || c.lat < 0 || c.lon < w || c.lon > x) continue; if (Number.isFinite(q.food)) q.food = Math.max(-.6, q.food - k); q.stab = clamp(q.stab - 3 * k / .4, 0, 100); if (n === S.me) who = n; } }
  return who;
}
// everything that came between the years y0 and S.year
export function natureTurn(G, y0) {
  const { S, DB } = G, me = S.me, dt = S.year - y0;
  for (let i = 0; i < SKIES.length; i++) {
    const e = SKIES[i]; if (e.y <= y0 || e.y > S.year) continue; const p = e.at ? around(DB, i)[0]?.[0] ?? -1 : -1, who = harm(G, e, i, dt), ours = who >= 0 && who === me, seen = me < 0 || p < 0 || S.seen[p] > 0 || !['volcano', 'quake', 'meteor'].includes(e.k);
    /* a far eruption on a shore nobody of us knows is not heard of */
    if (seen) { news(G, 'nature', `${e.t}.`, ours ? 2 : 1, { p: p >= 0 && (me < 0 || S.seen[p] > 0) ? p : undefined, ic: ICON[e.k], sky: i }); fx(G, { k: 'nature', i, p: p >= 0 ? p : undefined }); }
    chron(G, 'nature', who, `${e.t}. ${e.x}`, { p: p >= 0 ? p : undefined, big: e.s === 3 || e.k === 'comet' ? 1 : 0, sky: i });
  }
}
