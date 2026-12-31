// The first war guide: it leads by hand to a real first conquest. One small bubble at a time beside the thing that has to be touched; whatever else the player does, it steps aside.
// It reads the state of the game instead of counting touches, so it cannot get stuck. begin() starts it, end() closes it for good (set.seen.coach), stop() only for this game.
import { h, btn } from './dom.js'; import { josa } from '../core/util.js'; import { saveSettings } from '../app/save.js'; import * as con from '../engine/conquest.js'; import { stepDone } from './steps.js';
const TIMES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'], LAST = 3, LAST_OP = 7, GAP = 14;
// a long search in small slices between the frames; alive() false throws it away
export function slow(gen, alive, done, ms = 6, gap = 0) { const f = () => { if (!alive()) return; const t = performance.now(); let x; try { do x = gen.next(); while (!x.done && performance.now() - t < ms); } catch (e) { console.error(e); return done(null); } if (x.done) done(x.value); else setTimeout(f, gap); }; setTimeout(f, 0); }
// how hard the first war of a nation is: put([word, tone, sentence]) when it is known. Used where a nation is chosen
export function firstWar(app, n, alive, put, ms = 6, gap = 0) {
  const { G } = app, { S, C } = G, town = p => app.city(p), men = x => C.N[x]?.mil || 0, say = f => {
    const P = f.P, t = f.p >= 0 ? town(f.p) : '', foe = P ? P.holder : -1, big = foe >= 0 && (P.against ? P.against.ratio < .8 : men(foe) > men(n) * 1.25), huge = !!P && !!con.heavy(P), g = f.goal, M = con.menText;
    if (f.near) return ['쉬움', 'good', `싸우지 않고 넓힐 수 있는 빈 땅이 있습니다. ${town(f.empty)}입니다.`]; if (g) return g.k === 'land' ? [g.need < g.have * 1.7 ? '보통' : '어려움', g.need < g.have * 1.7 ? '' : 'warn', `군대를 ${M(g.need)}까지 키우면 ${josa(town(g.p), '을')} 칠 수 있습니다.`] : g.k === 'pop' ? ['어려움', 'warn', '사람이 적어 아직 군대를 꾸릴 수 없습니다. 나라부터 키웁니다.'] : g.k === 'lord' ? ['어려움', 'warn', `${josa(app.nm(g.n), '을')} 섬기고 있어 먼저 독립해야 합니다.`] : ['어려움', 'warn', '처음에는 칠 수 있는 이웃이 없습니다.']; if (!P) return ['보통', '', '바로 칠 만한 땅이 없습니다. 군대부터 모아야 합니다.'];
    if (P.state === 'empty') return ['아주 쉬움', 'good', `${josa(t, '은')} 주인이 없습니다. 싸우지 않고 차지합니다.`]; if (f.weak) return ['어려움', 'warn', `가장 나은 ${t}도 승산이 ‘${P.word}’입니다.`];
    if (huge) return ['어려움', 'warn', `${josa(t, '은')} 얻기 쉽지만 뒤에 큰 전쟁이 따릅니다.`]; if (big) return ['보통', '', `${josa(t, '은')} 얻기 쉽지만 ${josa(app.nm(foe), '은')} 우리보다 강합니다.`]; return P.win >= 1 ? ['쉬움', 'good', `지금 ${josa(t, '을')} 치면 확실히 이깁니다.`] : ['쉬움', 'good', `지금 ${josa(t, '을')} 치면 승산이 ‘${P.word}’입니다.`]; };
  slow(con.lessonIn(G, n), () => alive() && app.G === G, L => { try { if (L?.length) return put(say(L[0])); const f = con.firstTarget(G, n), e = !f.P && f.empty >= 0 ? con.plan(G, n, f.empty) : null; f.near = !!e && (e.ok || !!e.settle?.ok && e.settle.turns <= 5); if (f.near || f.P && !f.weak) return put(say(f)); /* nothing can be won at the start: what would open the way */ slow(con.goalIn(G, n), () => alive() && app.G === G, g => { try { f.goal = g; put(say(f)); } catch (e) { console.warn(e); } }, ms, gap); } catch (e) { console.warn(e); } }, ms, gap); void S;
}
// the best of these lands for a beginner: sure, quick, near, and our capital does not stand open while the army is away
export const easiest = con.easiest;
export class Coach {
  constructor(app) { this.app = app; this.live = false; this.box = null; this.ring = null; this.step = ''; this.p = -1; app.globe.on('frame', () => { if (this.box && this.at?.p !== undefined) this.place(); }); }
  // does a bubble ask for something just now? Then time stands still (clock.hold) and nobody chatters on the map
  get on() { return this.live && (this.box ? this.keep : performance.now() < this.till || !!this.job && this.rested !== this.app.S.turn); } /* till: the first moments and the flight to the land that was found; job: while it is looked for */
  get done() { return !!(this.app.set.seen ||= {}).coach; }
  begin() { const a = this.app; this.stop(); if (!a.war.ready || a.S.over && !a.S.cont) return; this.live = true; this.G0 = a.game; this.t0 = a.S.turn; this.own = new Set(a.c.provs); this.p = -1; this.fix = null; this.tries = 0; this.rested = -1; this.told = false; this.n0 = undefined; this.calm = 0; this.till = performance.now() + 6000; this.id = setInterval(() => this.look(), 300); this.look(); }
  /* while a bubble speaks nothing else on the map does: the pills step aside, the danger bar only until the first land is won */
  lead() { const c = this.app.root.classList, on = !!this.box, set = () => { const b = !!this.box; c.toggle('guided', b); c.toggle('alone', b && this.step !== 'done' && this.step !== 'march'); }; clearTimeout(this.leadT); if (on || !this.live) set(); else this.leadT = setTimeout(set, 800); }
  stop() { if (!this.live) return; this.live = false; clearInterval(this.id); this.job = null; this.hide(); }
  // done for good
  end() { const s = this.app.set; (s.seen ||= {}).coach = 1; saveSettings(s); this.stop(); }
  // the class War tells what happened: sheet, order, battle, taken, halted, muster, war, peace
  saw(k, data) { void data; if (k === 'taken') stepDone(this.app, 'conquer'); if (k === 'muster') stepDone(this.app, 'muster'); if (this.live) setTimeout(() => this.look(), 0); }
  // the player wants time to go on: the guide keeps quiet until the next turn
  rest() { this.till = 0; this.rested = this.app.S.turn; this.hide(); }
  // ---- what stands on the screen decides what is said
  look() {
    const a = this.app, W = a.war, { G, S, me } = a; if (!this.live) return; if (!W.ready || S.over && !S.cont) return this.stop(); if (document.hidden) return;
    const busy = a.busy || W.busy || W.strip || a.cur || a.modals.childElementCount || a.choose || a.tour?.on, got = a.c.provs.find(p => !this.own.has(p)), ops = con.opsOf(G, me).filter(o => o.st !== 'halt');
    if (this.step === 'done' && (busy || W.p >= 0 || a.orders.on || ops.length > this.n0)) return this.end(); if (busy) { this.calm = 0; return this.hide(); } if (++this.calm < 2) return; /* the plate with the result needs a moment */
    if (got !== undefined) return this.won(got, ops.length); if (S.turn - this.t0 >= (ops.length ? LAST_OP : LAST)) return this.end();
    if (W.p >= 0) return this.sheet(W.p); if (a.orders.on) return this.hide(); const plate = !a.orderBox.hidden && a.orderBox.firstChild;
    if (ops.length) return this.march(); if (plate || this.rested === S.turn) return this.hide(); if (S.P[this.p]?.co) return this.end(); if (this.p < 0 && !this.fix) return this.seek(); if (this.fix) return this.raise(); return this.land();
  }
  // which land? The surest and quickest of the best three
  seek() {
    const a = this.app, { G, me, S } = a; if (this.job) { if (performance.now() - this.job.t > 450 && this.step !== 'seek' && this.rested !== S.turn) this.say('seek', { t: '첫 땅을 찾고 있습니다', x: '이웃들의 군대를 하나씩 세어 봅니다.', at: { p: a.q.cap }, spin: 1 }); return; } const job = this.job = { t: performance.now() }, alive = () => this.live && this.job === job, set = x => { this.job = null; this.till = performance.now() + 2600; if (this.step === 'seek') this.hide(); if (x.P) { this.p = x.p; this.P = x.P; this.fix = null; } else this.fix = x; this.seen = S.turn; this.look(); };
    slow(con.lessonIn(G, me), alive, L => {
      const lost = a.c.provs.some(p => S.P[p].c !== me && S.P[p].c >= 0), T = L?.find(t => !con.heavy(t.P) && (!lost || t.P.state === 'back')); if (lost && !T) { /* the enemy stands in the land: soldiers first, then what was taken */ const m = con.musterInfo(a.G, me); if (m.ok && !this.tries) return set({ lost: 1, label: '군대 모으기', sub: con.menText(m.men), cmd: { t: 'muster' } }); return this.stop(); } if (T) return set({ p: T.p, P: T.P }); let f; try { f = con.firstTarget(a.G, me); } catch (e) { console.error(e); return this.stop(); } if (f.soon) return set({ soon: f.why }); if (f.P && !f.weak && !con.heavy(f.P) && con.byHome(a.G, me, f.p)) return set({ p: f.p, P: f.P });
      const e = f.empty >= 0 ? con.plan(a.G, me, f.empty) : null; if (e && (e.ok || e.settle?.ok && e.settle.turns <= 5)) return set({ p: f.empty, P: e }); const m = con.musterInfo(a.G, me); if (m.ok && !this.tries) return set({ label: '군대 모으기', sub: con.menText(m.men), cmd: { t: 'muster' }, big: f.P && !f.weak && con.heavy(f.P) ? f.p : L?.find(t => t.P.win >= .7 && con.heavy(t.P))?.p }); /* a land with a great war behind it is no first lesson */
      slow(con.goalIn(a.G, me), alive, g => { a.war.goal = g; set({ goal: 1 }); });
    });
  }
  land() {
    const a = this.app, { S, me } = a, p = this.p, v = a.globe.view; if (S.P[p].o === me && S.P[p].c === me) { this.p = -1; return; } if (this.seen !== S.turn) { /* a year later the land may be another's or full of soldiers */ this.seen = S.turn; const P = con.plan(a.G, me, p); if (!P.ok && !P.settle?.ok || P.win < .6 && P.win < this.P.win - .1) { this.p = -1; return this.hide(); } this.P = P; } if (this.step !== 'land' || !this.box) { if (v.fly || v.ptr.size) { this.till = performance.now() + 900; return; } const s = this.spot(p), A = this.area(); if (!this.shown || !s.visible || v.dist > 36 || s.x < A.l + 46 || s.x > A.r - 46 || s.y < A.t + 60 || s.y > A.b - 60) { if (this.flew !== p + S.turn * 1e4) { this.flew = p + S.turn * 1e4; this.shown = 1; this.till = performance.now() + 1500; return a.focus(p, Math.max(11, Math.min(24, v.dist))); } } }
    const P = this.P, foe = P.holder >= 0 ? a.nm(P.holder) : '', x = P.state === 'empty' ? '주인이 없는 땅입니다. 싸우지 않고 얻을 수 있습니다.' : P.state === 'back' ? '빼앗긴 우리 땅입니다. 지금 되찾을 수 있습니다.' : con.heavy(P) ? `${foe}의 땅입니다. 얻기는 쉽지만 뒤에 큰 전쟁이 따릅니다.` : P.against?.ratio < .7 ? `${foe}의 땅입니다. 얻을 수는 있지만 그 뒤에 더 강한 적과 싸웁니다.` : !P.menD ? `${foe}의 땅인데 지키는 군대가 없습니다.` : P.menA > P.menD * 1.5 ? `${foe}의 땅입니다. 지키는 적보다 우리 군대가 훨씬 많습니다.` : `${foe}의 땅입니다. 첫 정복으로 알맞습니다.`;
    this.say('land', { t: `${josa(a.city(p), '을')} 눌러 보세요`, x, at: { p, ring: 1 }, show: 1 });
  }
  sheet(p) {
    const a = this.app, key = 'sheet' + p; if (this.step === key && this.box) return this.place(); if (this.mute === key) return this.hide(); this.mute = ''; let P; try { P = con.plan(a.G, a.me, p); } catch { return this.hide(); } const can = P.ok || P.state === 'empty' && P.settle?.ok, fair = P.win >= .7 || p === this.p; if (!can) return this.hide();
    if (!fair) { if (this.told || this.p < 0) return this.hide(); this.told = true; return this.say(key, { t: `승산이 ‘${P.word}’입니다`, x: `처음에는 ${josa(a.city(this.p), '이')} 더 쉽습니다.`, at: { el: () => a.orderBox.firstElementChild }, act: [`${josa(a.city(this.p), '으로')}`, () => { a.war.close(); this.flew = 0; this.shown = 0; }] }); }
    this.p = p; this.P = P; const k = Math.floor(P.win * 10), poor = P.win < .5, risky = P.against?.ratio < .7, big = con.heavy(P), x = P.state === 'empty' ? '아래 큰 단추를 누르면 우리 사람들이 그곳으로 갑니다.' : big ? '땅은 얻기 쉬워도 그 뒤에 훨씬 강한 적과 싸워야 합니다. 다른 땅을 먼저 고르는 편이 좋습니다.' : risky && P.win >= .7 ? '이 땅은 얻을 수 있지만 그 뒤에 더 강한 적과 싸워야 합니다. 각오가 되었으면 큰 단추를 누르세요.' : P.win >= 1 ? '큰 단추를 누르면 군대가 알아서 진격합니다.' : k > 4 ? `열 번 싸우면 ${TIMES[k]} 번은 이긴다는 뜻입니다. 큰 단추를 누르면 진격합니다.` : '지금은 지기 쉬운 싸움입니다. 군대를 더 모은 뒤가 낫습니다.';
    this.say(key, { t: P.state === 'empty' ? '싸울 적이 없습니다' : big ? '뒤에 큰 전쟁이 따릅니다' : P.win >= 1 ? '‘확실’은 정말 확실합니다' : `승산은 ‘${P.word}’입니다`, x, at: { el: () => a.orderBox.firstElementChild, ring: poor || con.heavy(P) ? null : () => { const L = [...a.orderBox.querySelectorAll('.b.main,.b.seal')].filter(b => !b.classList.contains('off') && b.offsetWidth); return L[L.length - 1]; } } });
  }
  // an operation runs: only when time stands still something has to be done
  march() { const a = this.app, K = a.clock; if (K.auto && K.on || this.rested === a.S.turn) return this.hide(); if (this.step === 'march' && this.box) return this.place(); const L = con.opsOf(a.G, a.me).filter(o => o.st !== 'halt'), o = L.find(o => o.p === this.p) || L[0]; this.say('march', { t: K.auto ? '이제 시간을 흘려보내세요' : '이제 다음 턴으로 가세요', x: con.opInfo(a.G, a.me, o).say || '군대는 시간이 지나는 동안 스스로 싸웁니다.', at: { el: () => a.orderBox.hidden ? a.turnB : a.orderBox.firstElementChild || a.turnB, ring: () => a.turnB, bare: () => !a.orderBox.hidden }, free: 1 }); }
  // no land can be won yet: soldiers first, with the reason
  raise() {
    const a = this.app, f = this.fix, K = a.clock; if (f.soon) { if (a.S.turn !== this.seen) { this.fix = null; return this.hide(); } if (K.auto && K.on || this.rested === a.S.turn) return this.hide(); return this.say('soon', { t: K.auto ? '이제 시간을 흘려보내세요' : '이제 다음 턴으로 가세요', x: f.soon, at: { el: () => a.turnB, ring: () => a.turnB }, free: 1 }); }
    if (this.step === 'raise' && this.box) return; const cap = a.q.cap, v = a.globe.view; if (v.fly) { this.till = performance.now() + 900; return; } const s = this.spot(cap), A = this.area(); if (!s.visible || s.x < A.l + 30 || s.x > A.r - 30 || s.y < A.t + 40 || s.y > A.b - 40) { if (this.flew !== -7) { this.flew = -7; return a.focus(cap); } }
    if (f.goal) { const g = a.war.aimSay(); if (!g) return this.stop(); return this.say('raise', { t: g.t, x: g.x, at: { p: cap }, act: ['알겠습니다', () => this.stop()], last: 1 }); }
    this.say('raise', { t: '먼저 군대를 모읍니다', x: f.lost ? '적군이 우리 땅에 들어와 있습니다. 군대를 늘려야 막고 되찾을 수 있습니다.' : f.big ? `${josa(a.city(f.big), '은')} 얻기 쉽지만 뒤에 큰 전쟁이 따릅니다. 군대를 늘리면 그 전쟁도 버틸 수 있습니다.` : '바로 이길 만한 땅이 아직 없습니다. 군대가 늘면 승산이 오릅니다.', s: f.sub ? `지금 모으면 새 병사 ${f.sub}` : '', at: { p: cap }, act: [f.label, () => { this.tries++; const r = a.do(f.cmd); this.fix = null; this.p = -1; this.hide(); if (!r.ok) return this.stop(); stepDone(a, 'muster'); }] });
  }
  won(p, n) {
    /* the plate speaks first and alone; after it one bubble, and only for a player who has not gone on by himself */
    const a = this.app; stepDone(a, 'conquer'); this.n0 ??= n; if (n > this.n0 || a.war.p >= 0) return this.end(); if (!a.orderBox.hidden && a.orderBox.firstElementChild) return this.hide(); const b = a.dangerBox.hidden ? null : a.dangerBox.querySelector('.dg-b b'), guard = !!b; if (this.step === 'done' && this.box) { if (guard === this.g0) return this.place(); this.hide(true); } this.g0 = guard; const door = () => a.nav.querySelectorAll('.n')[3]; /* the fourth door is the one of war */
    this.say('done', { t: guard ? '이제 우리 땅을 지킬 때입니다' : '첫 정복입니다', x: guard ? `위의 ‘${b.textContent}’${josa(b.textContent, '을').slice(b.textContent.length)} 누르면 됩니다.` : `${josa(a.city(p), '이')} 우리 땅이 되었습니다. 다음 땅은 ‘전쟁’에서 고를 수 있습니다.`, at: guard ? { el: () => a.dangerBox.firstElementChild, ring: () => a.dangerBox.querySelector('.dg-b') } : { el: door, ring: door }, act: ['알겠습니다', () => this.end()], last: 1 });
  }
  // ---- the bubble
  say(step, o) {
    if (this.step === step && this.box) return this.place(); this.hide(true); const a = this.app; this.step = step; this.till = 0; this.at = o.at; this.keep = !o.free; const quiet = a.set.calm ? ' still' : '';
    this.ring = o.at.ring ? step === 'land' ? h('button.coring.dot', { type: 'button', cls: quiet, 'aria-label': `${a.city(o.at.p)} 살펴보기`, click: () => { const p = o.at.p; a.audio.sfx('tap'); if (a.war.wants(p)) a.war.sheet(p); } }) : h('i.coring', { cls: (o.at.p !== undefined ? 'dot' : '') + quiet, 'aria-hidden': 'true' }) : null; this.back = o.show ? btn('땅 보기', () => a.focus(this.p), { cls: 'cosee' }) : null;
    this.box = h('div.cobub', { role: 'status', cls: quiet }, h('i.cotail'), h('b', null, o.spin ? h('i.spin') : null, o.t), h('p', null, o.x, o.s ? h('small', null, o.s) : null), h('div.cob', null, o.last ? null : btn('건너뛰기', () => { a.audio.sfx('close'); this.end(); }, { kind: 'quiet' }), this.back, o.act ? btn(o.act[0], o.act[1], { kind: o.act[2] || 'main' }) : null));
    a.root.append(...[this.ring, this.box].filter(Boolean)); this.bw = this.box.offsetWidth; this.bh = this.box.offsetHeight; this.pos = ''; this.lead(); if (o.at.p !== undefined && this.ring) a.view.select({ targets: [o.at.p] }); this.place(); a.clock.paint?.();
  }
  hide(keep) { if (!this.box) return; const was = this.step; this.box.remove(); this.ring?.remove(); this.box = this.ring = this.at = this.back = null; this.step = ''; if (!keep) this.lead(); if (!keep && was === 'land' && this.app.war.p < 0 && !this.app.orders.on && !this.app.cur) this.app.view.select({}); }
  spot(p) { const [la, lo] = this.app.view.ground.at(p); return this.app.globe.project(la, lo); }
  // the free part of the screen
  area() { const a = this.app, R = a.root.getBoundingClientRect(), n = a.nav.getBoundingClientRect(), d = a.dangerBox.hidden || a.root.classList.contains('alone') ? 0 : a.dangerBox.getBoundingClientRect().bottom, o = a.orderBox.hidden ? null : a.orderBox.firstElementChild?.getBoundingClientRect(); const sd = a.wide ? a.side.getBoundingClientRect() : null; return { l: (a.wide ? n.right : 0) + 12, r: sd?.width ? Math.min(R.width - 12, sd.left - 10) : R.width - 12, t: Math.max(a.top, d) + 8, b: (a.wide ? R.height : n.top) - 10, o }; }
  place() {
    const { box, ring, at } = this; if (!box || !at) return; const A = this.area(), w = this.bw, H = this.bh, cl = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v)); let r, off = false;
    if (at.p !== undefined) { const s = this.spot(at.p), k = 30; off = !s.visible || s.x < A.l || s.x > A.r || s.y < A.t || s.y > A.b; r = { left: s.x - k, right: s.x + k, top: s.y - k, bottom: s.y + k }; if (ring) { ring.hidden = off; ring.style.transform = `translate(${s.x}px,${s.y}px)`; } }
    else { const e = at.el(); if (!e?.isConnected) return this.hide(); r = e.getBoundingClientRect(); const q = ring && at.ring?.(); if (ring) { ring.hidden = !q; if (q) { const b = q.getBoundingClientRect(); Object.assign(ring.style, { left: b.left - 4 + 'px', top: b.top - 4 + 'px', width: b.width + 8 + 'px', height: b.height + 8 + 'px', borderRadius: `${Math.min(40, b.height / 2 + 4)}px` }); } } }
    if (this.back) this.back.hidden = !off; const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; let x, y, side; if (off) { x = (A.l + A.r - w) / 2; y = A.b - H - 6; side = 'none'; }
    else { const up = r.top - GAP - H >= A.t, dn = r.bottom + GAP + H <= A.b; if (up) { side = 'up'; y = r.top - GAP - H; } else if (dn) { side = 'dn'; y = r.bottom + GAP; } else if (r.right + GAP + w <= A.r) { side = 'rt'; x = r.right + GAP; } else if (r.left - GAP - w >= A.l) { side = 'lt'; x = r.left - GAP - w; } else { side = 'none'; y = cy > (A.t + A.b) / 2 ? A.t : A.b - H; } if (x === undefined) x = cl(cx - w / 2, A.l, A.r - w); if (y === undefined) y = cl(cy - H / 2, A.t, A.b - H); }
    if (at.bare?.()) side = 'none'; x = Math.round(x); y = Math.round(y); const k = `${x},${y},${side}`; if (k !== this.pos) { this.pos = k; box.style.left = x + 'px'; box.style.top = y + 'px'; box.dataset.side = side; box.style.setProperty('--tx', cl(cx - x, 26, w - 26) + 'px'); box.style.setProperty('--ty', cl(cy - y, 26, H - 26) + 'px'); }
  }
}
