// The flow of time. The year glides on by itself; the next state of the world is worked out in the background and takes over when the glide ends.
// Nothing the player orders is ever lost: an order makes the half finished result worthless, and the turn is worked out again.
import { nextYear, eraAt } from '../engine/db.js'; import { yearText, clamp } from '../core/util.js';
export const WAR_SECS = 9; // the shortest turn, in seconds, while a war of ours moves (docs/WAR.md, section 9)
export const PACE = [['느긋하게', 20, '½배'], ['보통으로', 11, '1배'], ['빠르게', 5.5, '2배'], ['아주 빠르게', 2.6, '4배']];
const SEASON = ['겨울', '봄', '여름', '가을'];
export class Clock {
  constructor(app) { this.app = app; this.t = 0; this.on = false; this.why = ''; this.h = 'off'; this.last = 0; this.txt = ''; this.year = 0; this.sea = .3; this.loop = t => { this.raf = requestAnimationFrame(this.loop); this.tick(t); }; this.raf = requestAnimationFrame(this.loop); }
  get auto() { return !!this.app.set.flow; } get pace() { return clamp(this.app.set.pace ?? 1, 0, PACE.length - 1); } get secs() { const s = PACE[this.pace][1]; return s < WAR_SECS && this.slow ? WAR_SECS : s; }
  // in war a turn takes its time: one of our operations against somebody runs, or an enemy can reach us. Not with the fastest pace, nor when the player does not want it
  get slow() { const a = this.app; if (a.set.warslow === 0 || this.pace === PACE.length - 1 || !(a.me >= 0) || !a.S) return false; return !!a.war?.dangers?.length || (a.S.N[a.me]?.ops || []).some(o => o.st !== 'halt' && o.k !== 'tame'); }
  // time is really moving at this moment
  get live() { return this.on && this.auto && !this.h; }
  // what keeps time from moving, or ''
  hold() {
    const a = this.app, S = a.S; if (!S || a.mode !== 'play') return 'off'; if (a.busy) return 'busy'; if (a.strike?.on) return 'war'; if (S.over && !S.cont) return 'over'; if (a.modals.childElementCount) return 'card'; if (a.due.length) return 'decide'; if (a.tour?.on || a.coach?.on || a.opening) return 'tour'; if (a.choose) return 'choose'; if (a.war?.holds) return 'war'; if (a.orders.on) return 'order'; if (a.cur && a.set.still !== 0) return 'panel'; return '';
  }
  play(on = true, why = '', go = null) { const w = this.why; this.on = !!on; this.why = on ? '' : why; this.go = on ? null : go; if (on) this.last = 0; this.app.drawTurn(); if (w !== this.why && this.app.G && this.app.mode === 'play') this.app.drawCounsel(); this.app.globe.wake(.3); }
  toggle() { this.play(!this.on); this.app.eggs.beat(); this.app.audio.sfx(this.on ? 'open' : 'close'); }
  // a new game or a loaded one begins at the first day of its year
  reset(on) { this.t = 0; this.on = !!on; this.why = ''; this.go = null; this.last = 0; this.txt = ''; this.paint(true); }
  setPace(i) { this.app.set.pace = (i + PACE.length) % PACE.length; this.app.applySettings('pace'); this.app.drawTurn(); }
  // the work for the next turn begins early enough to be ready in time, but late enough that most orders are already given
  lead() { return Math.min(this.secs * 940, (this.app.game.ms || 900) * 1.9 + 300); }
  tick(now) {
    const dt = this.last ? Math.min(.12, (now - this.last) / 1000) : 0; this.last = now; const a = this.app; if (!this.auto) { if (this.h !== 'off') { this.h = 'off'; } if (this.was) { this.was = false; a.root.classList.remove('flowing'); a.globe.live = false; } return; } const h = this.hold(); if (h !== this.h) { this.h = h; a.drawTurn(); } if (this.was !== this.live) { this.was = this.live; a.root.classList.toggle('flowing', this.live); a.globe.live = this.live; } if (h === 'off') return;
    if (this.live) {
      const g = a.game; this.t += dt / this.secs; if ((1 - this.t) * this.secs * 1000 < this.lead()) g.ahead(); this.sea += this.seaStep(dt); a.globe.setSeason(this.sea, this.seaAmp());
      if (this.t >= 1) { this.t = 1; if (g.trouble) { const e = g.trouble; g.trouble = null; console.error(e); a.toast('세월을 넘기다가 문제가 생겨 잠시 멈췄습니다. 다시 눌러 주세요.', { ic: 'warn', sev: 2 }); return this.play(false); } const r = g.take(); if (r) { this.t = 0; a.turned(r, { flow: this.secs }); } }
    }
    this.paint();
  }
  // the turning of the seasons: true to the calendar while a year lasts long enough to be seen, a quiet cycle of its own otherwise
  get span() { const y = this.app.S.year; return Math.max(1, nextYear(y) - y); } get perYear() { return this.secs / this.span; }
  seaStep(dt) { const y = this.perYear; if (y >= 2) { const now = this.app.S.year + this.t * this.span; const w = ((now % 1) + 1) % 1; let d = w - ((this.sea % 1) + 1) % 1; if (d < -.5) d += 1; if (d > .5) d -= 1; return d * Math.min(1, dt * 3) + 0; } return dt / 22; }
  seaAmp() { const y = this.perYear; return y >= 2 ? clamp(y / 8, .35, 1) : .85; }
  // ---- what the year reads just now
  text() {
    const S = this.app.S, y = S.year, n = this.span, v = y + this.t * n; let Y = Math.floor(v + 1e-6); if (n >= 8) return yearText(Y || 1); const part = v - Y, sec = this.secs / n; if (Y >= y + n) Y = y + n - 1; const w = Y < 0 ? 0 : 1; void w; if (n <= 2 && sec / 12 > .16) return `${yearText(Y)} ${1 + Math.min(11, Math.floor(part * 12))}월`; if (sec / 4 > .3) return `${yearText(Y)} ${SEASON[Math.floor(((part + 1 / 12) % 1) * 4)]}`; return yearText(Y);
  }
  paint(force) {
    const a = this.app, b = a.yearB; if (!b || !a.S || !this.auto) return; const T = this.text(); if (T !== this.txt || force) { this.txt = T; b.textContent = T; b.classList.toggle('long', T.length > 9); } const p = Math.round(this.t * 200) / 200; if (p !== this.p || force) { this.p = p; a.turnB.style.setProperty('--p', p); }
  }
  era() { return eraAt(this.app.S.year); }
}
