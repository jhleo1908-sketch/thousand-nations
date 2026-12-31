// A strike one can watch: the film of a missile, a nuclear weapon or a bombing raid, a touch that skips it, and then what it has done.
import { h, btn } from './dom.js'; import { josa } from '../core/util.js';
const KIND = new Set(['nuke', 'missile', 'bomb']), sum = (L, k) => L.reduce((s, e) => s + (e[k] || 0), 0);
// a promise that never keeps anybody waiting for longer than this
const lim = (p, ms) => Promise.race([Promise.resolve(p).catch(e => console.error(e)), new Promise(r => setTimeout(r, ms))]);
export class Strike {
  constructor(app) { this.app = app; this.on = false; this.last = null; this.told = -9; }
  takes(c) { return c.t === 'nuke' || c.t === 'missile' && c.act === 'fire' || c.t === 'wing' && (c.act === 'bomb' || c.act === 'raidAll'); }
  skip() { if (!this.on) return false; this.app.view.flight.skip(); return true; }
  // the film. While it runs nothing else is on the screen, and a touch anywhere ends it
  async film(e, o = {}) {
    const { app } = this, V = app.view; if (this.on || document.hidden || (app.set.scene ?? 2) === 0 || !V.strikeOf(e, app.G)) return false;
    const veil = h('div.strikeveil', { click: () => this.skip() }, btn('건너뛰기', () => this.skip(), { cls: 'nw' })), sfx = k => app.audio.sfx(k), seen = new Set(); this.on = true; app.root.classList.add('striking'); app.root.append(veil);
    const on = s => { if (seen.has(s)) return; seen.add(s); if (s === 'fly') sfx(e.k === 'bomb' || e.by === 'wing' ? 'march' : 'launch'); else if (s === 'hit') { sfx(e.k === 'nuke' ? 'nuke' : 'siege'); if (app.set.buzz !== 0) navigator.vibrate?.(e.k === 'nuke' ? [40, 60, 160] : 40); } };
    try { await lim(V.strike(e, app.G, { ...o, on }), 18000); } finally { if (V.flight.on) V.flight.cut(); veil.remove(); app.root.classList.remove('striking'); this.on = false; }
    return true;
  }
  // our own order: first the film, then what came of it, and what came back
  async after(c, r) {
    const { app } = this, S = app.S, L = r.fx.filter(e => KIND.has(e.k)), all = c.act === 'raidAll' ? L.filter(x => x.n === app.me && x.k === 'bomb').sort((a, b) => (b.men || 0) - (a.men || 0)) : null, e = all?.[0] || L.find(x => x.n === app.me) || L[0], back = L.filter(x => x !== e && x.k === 'nuke'), same = () => app.S === S && app.mode === 'play'; app.war.close?.(); app.close();
    if (e) await this.film(e); if (same() && back[0]) await this.film(back[0], { short: 1 }); if (!same()) return;
    await lim(app.view.play(r.fx, app.G, { speed: 2, quick: app.set.speed === 0 }), 4000); if (!same()) return;
    app.view.sync(app.G); app.refresh(); if (S.over && !S.cont) return app.cards.end(); if (e && !app.cur && !app.modals.childElementCount) app.open('struck', { e, all, back: back.map(x => x.p) }, { root: true });
  }
  // the end of a turn: nuclear weapons that concern us are never only a line of text
  async turned(r) { const { app } = this, S = app.S; if (app.me < 0) return; for (const e of r.fx.filter(x => x.k === 'nuke' && (x.n === app.me || x.foe === app.me)).slice(0, 2)) { await this.film(e, { short: 1 }); if (app.S !== S) return; } }
  // what fell on us in this turn, in one line; and what our own wings did, for the window of the air force
  report(r) {
    const { app } = this, { S, me } = app; if (me < 0) return; const own = r.fx.filter(e => e.k === 'bomb' && e.n === me), hit = r.fx.filter(e => (e.k === 'bomb' || e.k === 'missile') && e.foe === me); if (own.length) this.last = { t: S.turn, n: new Set(own.map(e => e.p)).size, men: sum(own, 'men'), lost: sum(own, 'lost') };
    const men = sum(hit, 'men'), rocket = hit.some(e => e.k === 'missile'), hurt = hit.filter(e => e.men >= .05 || e.fort || e.work >= 0 || e.base); if (!hurt.length || S.turn >= this.told && S.turn - this.told < (rocket || men > 3 ? 2 : 6)) return; this.told = S.turn;
    const top = hurt.slice().sort((a, b) => (b.men || 0) + (b.base ? 9 : 0) + (b.fort ? 2 : 0) - (a.men || 0) - (a.base ? 9 : 0) - (a.fort ? 2 : 0))[0], P = new Set(hurt.map(e => e.p)).size;
    app.tell(`적이 ${josa(P > 1 ? `우리 땅 ${P}곳` : app.city(top.p), '을')} ${rocket ? '미사일로 때렸습니다' : '폭격했습니다'}.${men >= .05 ? ` 병사 ${josa(app.men(men), '을')} 잃었습니다.` : ''}`, { ic: rocket ? 'missile' : 'raid', act: ['보기', () => { app.focus(top.p, 12); app.open('struck', { e: top }, { root: true }); }], ms: 3400 });
  }
}
