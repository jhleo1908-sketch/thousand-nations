// Launch bases and airfields on the ground: they keep their place as long as they stand, and the armies walk around them.
import { Pool, frameAt } from './pool.js'; import { move } from './ground.js'; import { modelMaterial } from '../models/material.js'; import { unit } from '../models/units.js'; import { site, SILOS, STANDS } from '../models/base.js'; import { Shade } from './shade.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const build = key => { const [t, id, st] = key.split('|'); return t === 'k' ? bare(unit(id, { style: st })) : site(id); };
// an aircraft without its shadow on the ground, its lowest point or its middle at y = 0
function bare(g) { const p = g.attributes.position.array, T = []; for (let i = 0; i < p.length / 9; i++) if (!(p[i * 9 + 1] < .03 && p[i * 9 + 4] < .03 && p[i * 9 + 7] < .03)) T.push(i); for (const k in g.attributes) { const a = g.attributes[k], n = a.itemSize * 3, b = new a.array.constructor(T.length * n); T.forEach((t, i) => b.set(a.array.subarray(t * n, t * n + n), i * n)); g.setAttribute(k, new a.constructor(b, a.itemSize, a.normalized)); } g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2); g.half = (b.max.y - b.min.y) / 2; return g; }
// a point (x, z) of a model that stands at frame m and is drawn at scale g
export const spotOf = (m, g, x, z, y = 0) => [m[12] + (m[0] * x + m[8] * z + m[4] * y) * g, m[13] + (m[1] * x + m[9] * z + m[5] * y) * g, m[14] + (m[2] * x + m[10] * z + m[6] * y) * g];
const ROOM = { base: [2.5, 1.0], field: [.55, 1.0] };
export class Bases {
  constructor(ground, eye) { this.g = ground; this.eye = eye; this.pool = new Pool(build, modelMaterial(), { keep: 40, budget: 6 }); this.group = this.pool.group; this.at = new Map(); this.list = []; this.open = new Map(); this.gone = new Set(); }
  setQuality(q) { this.far = q === 'low' ? 40 : 54; }
  // where a base stands in its province: always the same place
  place(p, kind) { const k = p + kind, old = this.at.get(k); if (old) return old; const G = this.g, [brg, room] = ROOM[kind], T = []; for (const o of ['base', 'field']) if (o !== kind) { const q = this.at.get(p + o); if (q) T.push([q.lat, q.lon]); } let q = G.field(p, brg, T); if (q && G.km(q[0], q[1]) < 9) q = null; /* not with one foot in the water */ if (!q) { let best = null, bv = -1; for (const d of [.8, .62, 1.05, .46]) for (let i = 0; i < 12; i++) { const a = brg + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .52, c = move(G.P[p][0], G.P[p][1], a, d); if (!G.land(c[0], c[1])) continue; const v = G.fits(c[0], c[1]) + clamp((G.km(c[0], c[1]) - 4) / 40, -1, .5) - Math.min(1, G.slope(c[0], c[1], .2)) * .8 - (T.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < .5) ? .8 : 0); if (v > bv) { bv = v; best = c; } } q = best || G.driest(p, brg) || G.P[p]; } const fit = clamp(G.fits(q[0], q[1]) || .5, .45, 1), h = Math.max(.01, G.low(q[0], q[1], .16)), m = frameAt(q[0], q[1], h, (p % 7 - 3) * .12), r = { lat: q[0], lon: q[1], h, m, fit }; this.at.set(k, r); return r; }
  // list: {p, kind 'base'|'field', lv, era, n, me, foe, num, col, style, planes: [unit ids]}
  set(L) { this.list = L.map(s => ({ ...s, ...this.place(s.p, s.kind) })); return this; }
  taken() { const M = new Map(); for (const s of this.list) (M.get(s.p) || M.set(s.p, []).get(s.p)).push([s.lat, s.lon]); return M; }
  scaleAt(d) { return (1 + 1.15 * ss(12, 42, d)) * .30 * (.70 + .30 * ss(5, 13, d)); }
  // the lid over a shaft: 0 shut, 1 open
  lift(p, i, v) { if (v > 0) this.open.set(p + '|' + i, v); else this.open.delete(p + '|' + i); }
  update(f) {
    const d = f.dist, P = this.pool, far = this.far || 54; P.begin(); if (d < far) { const inn = 1 - ss(far * .86, far, d), S0 = this.scaleAt(d); for (const s of this.list) { const M = s.m; if (!this.eye.see(M[12], M[13], M[14], 1)) continue; const g = S0 * inn * s.fit; if (s.kind === 'base') { P.add('s|base' + clamp(s.lv, 1, 3), M, g, s.col); if (d < 30) SILOS[clamp(s.lv, 1, 3)].forEach(([x, z], i) => { const o = this.open.get(s.p + '|' + i) || 0, a = o * 1.32, c = Math.cos(a), n = Math.sin(a), q = spotOf(M, g, x, z - .150, .040), L = this.tmp ||= new Float32Array(16); /* it turns about its hinge behind the shaft */ L.set(M); for (let j = 0; j < 3; j++) { const y = M[4 + j], w = M[8 + j]; L[4 + j] = y * c + w * n * -1; L[8 + j] = w * c + y * n; } for (let j = 0; j < 3; j++) L[12 + j] = q[j] + L[8 + j] * .150 * g; P.add('s|lid', L, g, s.col); }); }
      else { P.add('s|field' + clamp(s.era, 4, 7), M, g, s.col); if (d < 34) s.planes.slice(0, 3).forEach((id, i) => { if (this.gone.has(s.p + '|' + i)) return; const [x, z, yaw] = STANDS[i], key = 'k|' + id + '|' + s.style, q = spotOf(M, g, x, z, .012 + (this.pool.map.get(key)?.geo?.half || .1) * .36), L = this.tmp ||= new Float32Array(16), c = Math.cos(yaw), n = Math.sin(yaw); L.set(M); for (let j = 0; j < 3; j++) { const X = M[j], Z = M[8 + j]; L[j] = X * c - Z * n; L[8 + j] = X * n + Z * c; L[12 + j] = q[j]; } P.add(key, L, g * .36, s.col); }); } } }
    return P.end();
  }
  dispose() { this.pool.clear(); }
}
