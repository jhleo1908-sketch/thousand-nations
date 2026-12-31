// Static data: joins the authored files into one indexed object. Works in Node, in the page and in the worker.
import * as R from '../data/rules.js'; import { CARDS } from '../data/turns.js';
import * as K from '../data/canon.js';
import { table } from '../core/util.js';

// real world population in thousands, used to scale costs and reference sizes
import { ISO_NATION } from '../data/canon.js';
export const nationOfIso = iso => ISO_NATION[iso] || iso.toLowerCase();
export const WORLD_POP = [[-4000, 7000], [-3000, 14000], [-2000, 27000], [-1000, 50000], [-800, 70000], [-500, 100000], [-200, 165000], [0, 200000], [500, 205000], [1000, 285000], [1200, 370000], [1400, 375000], [1600, 555000], [1700, 610000], [1800, 960000], [1900, 1650000], [1950, 2530000], [1980, 4450000], [2000, 6150000], [2026, 8200000], [2060, 10000000], [2100, 10300000], [2300, 10500000]];

// The later book of ages adds three more starting years to every province and fills in owners that were missing in the older ones.
// own and pop: [-200, 1200, 1700, 1900, -500, 600, 1592]   cul and rel: [-4000, -200, 1200, 1700, 1900, 2026, -500, 600, 1592]
function addAges(P, A) {
  if (!A || !A.o || P[0].own.length > 4) return; const ck = Object.keys(K.CULTURES), rk = Object.keys(K.RELIGIONS), nk = i => i < 0 ? null : A.n[i];
  P.forEach((p, i) => { for (let a = 0; a < A.y.length; a++) { p.own.push(nk(A.o[a][i])); p.cul.push(ck[A.c[a][i]]); p.rel.push(rk[A.r[a][i]]); p.pop.push(A.p[a][i]); } }); const at = { '-200': 0, 1200: 1, 1700: 2, 1900: 3 }; for (const y in A.f) for (const [i, k] of A.f[y]) P[i].own[at[y]] = nk(k);
}
// raw: {world, ages, people, events, wonders, names, nations, scens} exactly as the JSON files in site/data
export function buildDB(raw) {
  const w = raw.world, NP = w.P.length, NZ = w.Z.length; addAges(w.P, raw.ages);
  const DB = { NP, NZ, NN: NP + NZ, P: w.P, Z: w.Z, islets: w.islets || [], years: w.years, R, K };
  DB.pk = Object.fromEntries(w.P.map((p, i) => [p.k, i]));                       // province key -> id
  w.P.forEach((p, i) => { p.id = i; }); w.Z.forEach((z, i) => { z.id = NP + i; });
  // special features of the provinces: kind, first and last year; and the peoples whose homeland they are
  { const X = raw.feats; DB.feat = w.P.map((p, i) => ((X && X.P[i]) || []).map(([k, a, b]) => ({ k: X.K[k], a: a ?? -1e9, b: b ?? 1e9 }))); DB.home = w.P.map(p => (X && X.H[p.k]) || []); }
  DB.isSea = id => id >= NP;
  DB.node = id => id < NP ? w.P[id] : w.Z[id - NP];
  DB.techs = R.TECHS; DB.tech = Object.fromEntries(R.TECHS.map(t => [t.id, t])); DB.techIdx = Object.fromEntries(R.TECHS.map((t, i) => [t.id, i]));
  DB.units = R.UNITS; DB.unit = Object.fromEntries(R.UNITS.map(u => [u.id, u]));
  // what each technology unlocks, for the interface and the AI
  DB.unlocks = {}; const un = (t, o) => { if (t) (DB.unlocks[t] = DB.unlocks[t] || []).push(o); };
  for (const u of R.UNITS) un(u.tech, { kind: 'unit', id: u.id, ko: u.ko });
  for (const k of R.TRACK_KEYS) R.TRACKS[k].tiers.forEach(([ko, t], i) => un(t, { kind: 'track', id: k, tier: i + 1, ko }));
  for (const a in R.POLITY) for (const o in R.POLITY[a].options) un(R.POLITY[a].options[o].tech, { kind: 'polity', axis: a, id: o, ko: R.POLITY[a].options[o].ko });
  DB.wonders = raw.wonders || []; DB.wonder = Object.fromEntries(DB.wonders.map(x => [x.k, x])); for (const x of DB.wonders) un(x.tech, { kind: 'wonder', id: x.k, ko: x.n });
  DB.people = raw.people || []; DB.person = Object.fromEntries(DB.people.map(x => [x.k, x]));
  DB.events = raw.events || []; DB.event = Object.fromEntries(DB.events.map(x => [x.k, x])); for (const x of CARDS) DB.event[x.k] = x; /* turning points of the player: found by name, never drawn by chance */
  DB.names = raw.names || {}; DB.nations = raw.nations || {}; DB.scens = raw.scens || {};
  DB.nationKeys = Object.keys(DB.nations);
  // nations by culture, used when a people declares independence
  DB.byCulture = {}; for (const k of DB.nationKeys) (DB.byCulture[DB.nations[k].cul] = DB.byCulture[DB.nations[k].cul] || []).push(k);
  // province in which the capital of every nation lies (nearest city to the historical coordinates)
  const near1 = (la, lo) => { let b = -1, bd = 500; w.P.forEach((p, i) => { if (Math.abs(p.lat - la) > 4.6) return; /* more than 500 km away already, and there are a million pairs */ const x = Math.sin((p.lat - la) * Math.PI / 360) ** 2 + Math.cos(la * Math.PI / 180) * Math.cos(p.lat * Math.PI / 180) * Math.sin((p.lon - lo) * Math.PI / 360) ** 2, d = 12742 * Math.asin(Math.sqrt(x)); if (d < bd) { bd = d; b = i; } }); return b; };
  DB.capOf = {}; for (const k of DB.nationKeys) { const d = DB.nations[k]; DB.capOf[k] = d.capP && DB.pk[d.capP] !== undefined ? DB.pk[d.capP] : near1(d.lat, d.lon); }
  // movement graph: neighbours of every node: [node, kind]  kind: 0 land, 1 river, 2 strait, 3 coast (land<->sea), 4 sea, or {canal:key}
  const g = DB.nb = Array.from({ length: DB.NN }, () => []);
  w.P.forEach((p, i) => { for (const [q, , f] of p.adj) g[i].push([q, f]); for (const [z] of p.sea) { g[i].push([z, 3]); } });
  w.Z.forEach((z, i) => { const me = NP + i; for (const [q, , f] of z.adj) g[me].push([q, typeof f === 'string' ? { canal: f } : 4]); });
  for (let i = 0; i < NP; i++) for (const [q, f] of g[i]) if (q >= NP && !g[q].some(e => e[0] === i)) g[q].push([i, 3]);
  for (let i = NP; i < DB.NN; i++) g[i] = g[i].filter(([q]) => q >= NP || g[q].some(e => e[0] === i));
  DB.near = g.map(a => a.map(e => e[0]));
  const rad = Math.PI / 180;
  DB.dist = (a, b) => { const p = DB.node(a), q = DB.node(b), x = Math.sin((q.lat - p.lat) * rad / 2) ** 2 + Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin((q.lon - p.lon) * rad / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(x))); }; // km on the real Earth
  DB.modern = w.P.map(p => p.own26 === undefined ? nationOfIso(p.iso) : p.own26);          // the nation of the year 2026 (key) or null
  DB.refIncome = y => table(R.REF_INCOME, y);
  DB.refPop = y => table(WORLD_POP, y);                                          // thousands of people on Earth in real history
  // product of an effect over all technologies known at the historical date: what a well-developed nation of that year has
  const steps = {}; DB.refMul = (key, y) => { const st = steps[key] || (steps[key] = R.TECHS.filter(t => t.eff[key]).sort((a, b) => a.year - b.year).map(t => [t.year, 1 + t.eff[key]])); let v = 1; for (const [ty, f] of st) { if (ty <= y) v *= f; else break; } return v; };
  const eraTurns = R.ERAS.map(e => Math.round((e.to - e.from) / e.step)); DB.eraTurns = eraTurns;
  DB.unitYear = u => u.tech ? DB.tech[u.tech].year : -4000;
  return DB;
}

// ---- calendar
export const eraAt = y => { const E = R.ERAS; for (let i = E.length - 1; i >= 0; i--) if (y >= E[i].from) return i; return 0; };
// The years around our own time pass slowly, so that the world of today can be lived in: from, to, years of a turn.
const SLOW = [[2026, 2050, 1], [2050, 2100, 2]], EDGES = [...new Set([...R.ERAS.map(e => e.to), ...SLOW.flatMap(s => s.slice(0, 2))])].sort((a, b) => a - b);
export const stepAt = y => { for (const [a, b, s] of SLOW) if (y >= a && y < b) return s; return R.ERAS[eraAt(y)].step; };
export const nextYear = y => { const n = y + stepAt(y); for (const e of EDGES) if (y < e && n > e) return e; return n; };
export function totalTurns(from = -4000) { let y = from, n = 0; while (y < R.END_YEAR) { y = nextYear(y); n++; } return n; }
// name of the province's main city in a given year; before it has a known name the region name is used
export function cityName(p, year) { let r = null; for (const [y, n] of p.c) if (y <= year) r = n; return r || p.n; }
