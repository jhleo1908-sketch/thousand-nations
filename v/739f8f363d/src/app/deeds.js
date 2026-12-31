// The book of deeds (발전 과제) and of hidden stories. It belongs to the player, not to a game: it is kept beside the settings and, where the host offers it, in the account.
// Nothing here changes how a game runs. A game only carries S.dd = { k: deeds its nation fulfilled on its first day, rk: its rank then, y: the year }, so that a rich nation is no short cut.
import { DEEDS, BRANCHES, POINTS, RANKS, RINGS } from '../data/deeds.js'; import { EGGS } from '../data/eggs.js'; import { DIFF } from '../engine/ai.js'; import { TI, eraOf, treaty, isAtWar } from '../engine/core.js'; import { firstsOf } from '../engine/history.js'; import { bookGet, bookPut, onCloud } from './cloud.js'; import { known, stepsOf } from '../engine/arms.js';
const KEY = 'manse.deeds', ALL = BRANCHES.flatMap(([b]) => DEEDS[b].map(d => ({ b, k: d[0], up: d[1], size: d[2], ic: d[3], t: d[4], how: d[5], goal: d[6], f: d[7], u: d[8] || '' })));
const MAIN = EGGS.filter(e => e.g !== 'day').length; for (const d of ALL) if (!d.goal) d.goal = MAIN;
export const deedOf = Object.fromEntries(ALL.map(d => [d.k, d])), deedsIn = b => ALL.filter(d => d.b === b), DEED_COUNT = ALL.length, eggOf = Object.fromEntries(EGGS.map(e => [e.k, e]));
const LAND = { andes: 1, brazil: 1, canada: 2, usa: 2, mesoam: 2, weurope: 3, ceurope: 3, eeurope: 3, eafrica: 4, nafrica: 4, safrica: 4, wafrica: 4, oceania: 5, china: 6, neasia: 6, nasia: 6, seasia: 6, southasia: 6, mideast: 6 };
const blank = () => ({ v: 1, d: {}, e: {}, c: {}, s: {}, w: [], m: {}, x: {} });
const lazy = (o, G) => { const memo = {}; return new Proxy(o, { get: (t, k) => typeof k !== 'string' ? undefined : k in memo ? memo[k] : memo[k] = typeof t[k] === 'function' && t[k].length === 0 ? t[k](G) : t[k] }); };

export class Deeds {
  constructor(app) {
    this.app = app; this.B = blank(); try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o?.d) this.B = this.join(blank(), o); } catch { } this.queue = []; this.eq = []; this.dirty = false;
    app.game.on('cmd', (c, r) => this.order(c, r)).on('turn', (fx, b) => this.turned(fx, b)); onCloud(() => this.meet()); addEventListener('pagehide', () => this.keep(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) this.keep(true); });
  }
  // ---- keeping
  // two copies become one: whatever stands in either of them counts, a count is never added twice
  join(a, b) { const o = blank(), least = (x = {}, y = {}) => { const r = { ...x }; for (const k in y) r[k] = r[k] ? Math.min(r[k], y[k]) : y[k]; return r; }, most = (x = {}, y = {}) => { const r = { ...x }; for (const k in y) if (Number.isFinite(y[k])) r[k] = Math.max(r[k] || 0, y[k]); return r; }; o.d = least(a.d, b.d); o.e = least(a.e, b.e); o.c = most(a.c, b.c); o.m = most(a.m, b.m); o.x = most(a.x, b.x); for (const k of new Set([...Object.keys(a.s || {}), ...Object.keys(b.s || {})])) o.s[k] = [...new Set([...(a.s?.[k] || []), ...(b.s?.[k] || [])])]; o.w = [...new Set([...(a.w || []), ...(b.w || [])])]; return o; }
  save() { this.dirty = true; clearTimeout(this.st); this.st = setTimeout(() => this.keep(), 400); }
  keep(now) { if (!this.dirty && !this.owed) return; if (this.dirty) { this.dirty = false; this.owed = true; try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); /* another window may have written meanwhile */ if (o?.d) this.B = this.join(this.B, o); } catch { } try { localStorage.setItem(KEY, JSON.stringify(this.B)); } catch { } } const go = () => { clearTimeout(this.ct); this.ct = 0; this.owed = false; this.sent = performance.now(); bookPut(JSON.stringify(this.B)).catch(() => { }); }; if (now) go(); else if (!this.ct) this.ct = setTimeout(go, Math.max(3000, 60000 - (performance.now() - (this.sent ?? -1e6)))); }
  // the copy in the account has come in
  async meet() { try { const t = await bookGet(); if (t) { const n = Object.keys(this.B.d).length; this.B = this.join(this.B, JSON.parse(t)); this.rank0 = this.rank; if (Object.keys(this.B.d).length !== n) { const a = this.app; if (a.mode === 'title') { a.title && (a.title.key = null); a.title?.menu(); } if (['deeds', 'branch', 'eggs'].includes(a.cur?.name)) a.draw(); } } this.save(); } catch { } }
  // ---- what has been gathered
  has(k) { return !!this.B.d[k]; } found(k) { return !!this.B.e[k]; } get count() { let n = 0; for (const k in this.B.d) if (deedOf[k]) n++; return n; } get eggs() { let n = 0; for (const k in this.B.e) if (eggOf[k]) n++; return n; }
  get points() { let s = 0; for (const k in this.B.d) if (deedOf[k]) s += POINTS[deedOf[k].size]; return s; }
  get rank() { const p = this.points; let i = 0; while (i + 1 < RANKS.length && p >= RANKS[i + 1][0]) i++; return i; }
  get title() { return RANKS[this.rank][1]; } get ring() { return RINGS[this.rank]; }
  get next() { const r = RANKS[this.rank + 1], a = RANKS[this.rank][0], p = this.points; return r ? { name: r[1], left: r[0] - p, part: (p - a) / (r[0] - a) } : null; }
  // ---- counting
  add(k, n = 1) { if (!n) return; this.B.c[k] = (this.B.c[k] || 0) + n; this.dirty = true; } see(k, v) { const L = this.B.s[k] ||= []; if (v === undefined || v === null || L.includes(v)) return; if (L.length < 400) L.push(v); this.dirty = true; }
  get run() { return this.app.S?.dd?.r || {}; }
  // the first day of a nation, or an old record taken up again
  enter(first) {
    const { app } = this, { G, S } = app; if (!G) return; this.today(); this.war = app.me >= 0 && isAtWar(G, app.me); this.took = new Set((S.took || []).map(x => x.p + '@' + x.t)); this.nt = app.q?.tech.length || 0; this.lr = app.q?.rul; this.over = !!S.over; const c = app.c;
    if (app.me >= 0 && (!S.dd || S.dd.n !== app.me)) { const start = first || S.turn === S.t0; S.dd = { n: app.me, y: start ? S.year : this.since(S), rk: start ? c?.rank || 0 : 0, k: [], r: {} }; if (start) { const f = this.facts(); S.dd.k = ALL.filter(d => !this.has(d.k) && this.value(d, f) >= d.goal).map(d => d.k); } app.game.touch(); app.game.later(); }
    /* a game from before the workshop: what its troops carried already was no deed */ if (app.me >= 0 && S.dd && !S.dd.av) { S.dd.av = 1; const f = this.facts(); for (const d of ALL) if (d.b === 'arms' && !S.dd.k.includes(d.k) && !this.has(d.k) && this.value(d, f) >= d.goal) S.dd.k.push(d.k); app.game.touch(); }
    this.paint(); this.soon(first ? 2500 : 1200);
  }
  since(S) { if (!S.t0) return S.y0 ?? S.year; const st = S.hist?.stat, i = st ? st.t.findIndex(t => t >= S.t0) : -1; return i >= 0 ? st.y[i] : S.year; }
  // an order was carried out
  order(c, r) {
    const { app } = this; if (app.me < 0) return; const t = c.t, one = { event: 'ev', rename: 'nm', gift: 'gf', reward: 'rw', heir: 'he', reform: 'rf', find: 'fi' }[t]; if (one) this.add(one); if (t === 'decree' && c.k === 'feast') this.add('fe'); if (t === 'arms' && c.act === 'name' && String(c.name || '').trim()) this.add('an'); if (t === 'recruit' && c.tpl === 'own') this.add('ao'); if (t === 'rename') app.eggs?.named(String(c.name || '').trim()); this.happen(r.fx || []); this.ended(); this.soon(500); if (this.dirty) this.save();
  }
  // the page of the year was turned; before: what the state was
  turned(fx) {
    const { app } = this, { G, S, me } = app; if (!G) return; this.today(); if (me < 0) { this.add('wt'); this.soon(400); return this.save(); } const q = S.N[me], c = G.C.N[me], R = S.dd?.r; if (!R) return this.enter(false); this.happen(fx || []);
    if (q?.alive) {
      const n = q.tech.length; if (n > this.nt) this.add('te', n - this.nt); this.nt = n; if (q.rul !== this.lr) { if (q.rul > 0 && this.lr > 0) R.ru = (R.ru || 0) + 1; this.lr = q.rul; } const w = isAtWar(G, me); if (this.war && !w) this.add('pe'); this.war = w; R.pc = w ? 0 : (R.pc || 0) + 1; R.st = q.stab >= 80 ? (R.st || 0) + 1 : 0; if (q.fam) R.hu = 1; else if (R.hu && (c.ec?.fr ?? 1) >= 1) { R.hu = 0; this.add('hu'); }
      const m = Object.keys(S.ms?.done || {}).length; if (S.ms?.me === me) { if (R.mi !== undefined && m > R.mi) this.add('mi', m - R.mi); R.mi = m; } const e = eraOf(G); if (R.er !== undefined && e > R.er) this.add('er'); R.er = e; this.see('power', q.pol?.power); if (S.turn - S.t0 === 10) { this.see('nat', q.k); this.see('cu', q.cu); this.see('scen', S.scen); }
    }
    this.ended(); this.soon(900); this.save();
  }
  ended() { const { S, me } = this.app, o = S.over; if (!o || this.over) return; this.over = true; if (o.n === me && o.k !== 'fall' && !this.B.w.includes(o.k)) { this.B.w.push(o.k); this.dirty = true; } }
  become(n, was) { if (n >= 0 && was) { this.add('ag'); this.save(); } }
  // everything that happened, from the list of the engine
  happen(fx) {
    const { app } = this, { G, S, me } = app, back = new Set(); for (const x of S.took || []) { const k = x.p + '@' + x.t; if (this.took?.has(k)) continue; (this.took ||= new Set()).add(k); if (x.back) { this.add('bk'); back.add(x.p); } else if (x.cap) this.add('cp'); }
    for (const e of fx) switch (e.k) {
      case 'own': if (e.n === me && e.how === 'conquest' && e.old >= 0 && !back.has(e.p)) this.add('cq'); else if (e.n === me && e.how === 'colony') this.add('co'); break;
      case 'battle': { const att = e.a === me; if (!att && e.d !== me || e.win !== att) break; const a = att ? e.ma : e.md, b = att ? e.md : e.ma; this.add('bw'); if (e.sea) this.add('nw'); if (a < b * .7) this.add('ud'); if (a + b >= 100) this.add('bg'); if (G.C.N[me]?.enemies.size > 2) this.add('w3'); break; }
      case 'build': if (e.n === me) this.add('bd'); break; case 'wonder': if (e.n === me) this.add('wo'); break; case 'fall': if (e.by === me) this.add('kn'); break; case 'recruit': if (e.n === me && e.sea) this.add('fl'); if (e.n === me && e.air) this.add('wg'); break; case 'base': if (e.n === me && !e.moved) this.add('bs'); break; case 'msup': if (e.n === me) this.add('mu'); break; case 'bomb': if (e.n === me) this.add('rd'); break; case 'missile': if (e.foe === me) this.add('st', e.stopped || 0); break; case 'treaty': if (e.a === me || e.b === me) this.add('tr'); break; case 'arms': if (e.n === me) { this.add(e.w < 0 ? 'ar' : 'ai'); if (e.first) this.add('af'); } break; case 'deal': if (e.a === me) this.add('as'); break; case 'merge': if (e.n === me) this.add('mg'); break; }
  }
  // ---- the facts a deed can ask for, each worked out only when somebody asks
  facts() {
    const { app, B } = this, { G, S, C, DB, me } = app, on = !!G && me >= 0 && !!S.N[me]?.alive && !!C.N[me], q = on ? S.N[me] : null, c = on ? C.N[me] : null, my = on ? c.provs : [], got = {}; for (const k of 'ev mi nm sv cq bw bg cp kn ud bk w3 fl nw co fi te bd wo gf tr pe fe hu rw he er rf wt ag ar af ai an ao as mg wg rd bs mu st'.split(' ')) got[k] = B.c[k] || 0; const num0 = f => on ? f : () => 0;
    const o = { c: got, r: S?.dd?.r || {}, seen: k => (B.s[k] || []).length, wins: B.w, won: S?.over && S.over.n === me ? S.over.k : '', has: t => on && q.tech.includes(t), arm: id => on && !!DB.unit[id] && known(G, me, DB.unit[id]), armKinds: num0(() => DB.units.filter(u => known(G, me, u)).length), armTop: num0(() => Math.max(0, ...Object.keys(q.wp?.k || {}).map(id => stepsOf(G, me, id)))), pacts: k => on ? this.pacts(k) : 0, eggOf: g => EGGS.filter(e => e.g === g && B.e[e.k]).length, eggs: () => this.eggs, eggMain: () => EGGS.filter(e => e.g !== 'day' && B.e[e.k]).length,
      turns: num0(() => S.turn - S.t0), years: num0(() => S.year - (S.dd?.y ?? S.year)), era: num0(() => eraOf(G)), provs: num0(() => my.length), rank: on ? c.rank || 999 : 999, pop: num0(() => c.pop), techs: num0(() => q.tech.length), firsts: num0(() => firstsOf(G, me)), hard: num0(() => S.diff >= DIFF.length - 1), space: num0(() => q.space || 0), fed: num0(() => S.fed?.m?.includes(me) ? 1 : 0), vassals: num0(() => c.vassals.length), fame: num0(() => Math.max(0, ...Object.values(S.H).filter(h => h.nat === me && (h.role === 'general' || h.role === 'admiral' || h.gen)).map(h => h.fame || 0))),
      map: num0(() => { let n = 0; for (let p = 0; p < DB.NP; p++) if (S.seen[p]) n++; return Math.floor(n * 100 / DB.NP); }), met: num0(() => Object.keys(S.met || {}).length), lands: num0(() => new Set(my.map(p => LAND[DB.P[p].r]).filter(Boolean)).size), finds: num0(() => Object.keys(S.nb || {}).length), wonders: num0(() => (S.wonders || []).filter(w => S.P[w[1]].o === me).length),
      top: num0(() => { let t = 0; for (const p of my) for (const v of S.P[p].b) if (v > t) t = v; return t; }), full: num0(() => my.some(p => S.P[p].b.every((v, i) => v >= 5 || i === TI.port && !DB.P[p].sea.length)) ? 1 : 0), roads: num0(() => my.filter(p => S.P[p].b[TI.road] > 0).length), kin: num0(() => my.length > 10 && my.every(p => S.P[p].ig >= 85) ? 1 : 0), store: num0(() => { const r = Math.max(12, c.ec?.rev || 0); return Math.max(0, Math.floor(q.gold / r)); }),
      gdp1: num0(() => C.order.every(n => n === me || C.N[n].gdp <= c.gdp) ? 1 : 0), cult: num0(() => { let s = 0; for (const n of C.order) s += S.N[n].cult || 0; return Math.floor((q.cult || 0) * 100 / Math.max(1, s)); }), faiths: num0(() => { const F = new Set(); let u = 0; for (const p of my) { F.add(S.P[p].rl); u += S.P[p].un; } return F.size > 2 && u / my.length < 25 ? 1 : 0; }), stars: num0(() => Object.values(S.H).filter(h => h.nat === me && h.k).length), posts: num0(() => q.cab.slice(0, 4).filter(Boolean).length), reign: num0(() => S.year - (q.ruy ?? S.year)), climb: num0(() => (S.dd?.rk || 0) >= 60 && c.rank <= 10 ? 1 : 0) };
    return lazy(o);
  }
  pacts(k) { const { G, S, me } = this.app; let n = 0; for (const o of G.C.order) if (o !== me && S.N[o].alive && treaty(G, me, o, k)) n++; return n; }
  value(d, f) { try { const v = Number(d.f(f)); return Number.isFinite(v) ? v : 0; } catch { return 0; } }
  // is this deed one the nation was born with?
  born(k) { return !!this.app.S?.dd?.k?.includes(k); }
  soon(ms = 600) { clearTimeout(this.ck); this.ck = setTimeout(() => this.check(), ms); }
  check() {
    const f = this.facts(), S = this.app.S, K = S?.dd?.k, got = []; for (const d of ALL) { if (this.B.d[d.k]) continue; const v = this.value(d, f); if (K?.length && K.includes(d.k)) { if (v < d.goal && this.app.G) K.splice(K.indexOf(d.k), 1); continue; } if (v > (this.B.m[d.k] || 0)) { this.B.m[d.k] = Math.round(v * 100) / 100; this.dirty = true; } if (v >= d.goal) got.push(d); }
    if (got.length) { const r0 = this.rank; for (const d of got) { this.B.d[d.k] = Date.now(); delete this.B.m[d.k]; } this.queue.push(...got.map(d => d.k)); if (this.rank > r0) this.up = this.rank; this.paint(); this.ring1(); if (['deeds', 'branch'].includes(this.app.cur?.name)) this.app.draw(); this.save(); this.soon(300); } else if (this.dirty) this.save();
  }
  // the days on which somebody played
  today() { const d = new Date(), k = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); if (this.day !== k) { this.day = k; this.see('day', k); } }
  paint() { this.app.root.style.setProperty('--ring', this.ring); }
  // a hidden story was found. true: for the first time
  egg(k) { if (!eggOf[k] || this.B.e[k]) return false; this.B.e[k] = Date.now(); this.save(); this.soon(2200); return true; }
  // ---- the word about it: one short line, and only when nothing else is going on
  ring1() { if (this.tick) return; this.tick = setInterval(() => { const a = this.app; if (a.set.deeds === 0) { this.queue.length = 0; this.up = 0; } if (!this.queue.length && !this.eq.length) { clearInterval(this.tick); this.tick = 0; return; } if (document.hidden || a.opening || a.war.busy || a.modals.childElementCount || a.line || a.lines.length || a.tour?.on || a.coach?.on || a.waitBox) return; this.say(); }, 350); }
  // a hidden story that came by itself waits for a quiet moment too
  tellEgg(k) { this.eq.push(k); this.ring1(); }
  say() { const a = this.app; if (this.eq.length) { const e = eggOf[this.eq.shift()]; a.show(`숨은 이야기 '${e.t}'`, { ic: e.ic, cls: 'deed', ms: 4600, go: { egg: e.k } }); return; } const L = this.queue.splice(0), d = deedOf[L[L.length - 1]], up = this.up; this.up = 0; const text = up ? `이제 ${RANKS[up][1]}${/[이의]$/.test(RANKS[up][1]) ? '라' : '이라'} 불립니다. ${L.length > 1 ? `과제 ${L.length}가지를 이루었습니다.` : `'${d.t}'`}` : L.length > 1 ? `발전 과제 ${L.length}가지를 이루었습니다. '${d.t}' 외` : `발전 과제 '${d.t}'`; a.show(text, { ic: d.ic, cls: 'deed', ms: L.length > 1 || up ? 4200 : 3400, go: L.length > 1 ? { panel: 'deeds' } : { panel: 'branch', b: d.b, k: d.k } }); a.audio.sfx('deed'); }
  // the deeds that are nearest to being done
  near(n = 3) { const f = this.facts(), G = this.app.G; return ALL.filter(d => !this.B.d[d.k] && !this.born(d.k) && d.b !== 'egg').map(d => { const v = G ? this.value(d, f) : this.B.m[d.k] || 0, up = !d.up || this.B.d[d.up]; return { d, v, p: Math.min(1, v / d.goal), up }; }).filter(x => x.up && (x.p > 0 || x.d.size < 2)).sort((a, b) => b.p * (b.d.goal > 1 ? 1 : .2) - a.p * (a.d.goal > 1 ? 1 : .2) || a.d.size - b.d.size).slice(0, n); }
}
