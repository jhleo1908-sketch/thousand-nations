// Small helpers to build the interface without any library. Text always becomes text nodes; only our own icon drawings are inserted as markup.
import { icon } from './art/icons.js'; import { hue } from './art/hues.js'; import { EFFECTS, NEGATIVE_GOOD } from '../data/rules.js'; import { num, signed } from '../core/util.js'; import { cash, cashOf, parts as sumParts } from '../engine/money.js';
export function add(e, kids) { for (const k of kids) { if (k === null || k === undefined || k === false || k === '') continue; if (Array.isArray(k)) add(e, k); else e.append(k.nodeType ? k : document.createTextNode(String(k))); } return e; }
export function h(tag, p, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' '); if (p === null || p === undefined) p = {}; else if (typeof p !== 'object' || p.nodeType || Array.isArray(p)) { kids.unshift(p); p = {}; }
  for (const k in p) { const v = p[k]; if (v === undefined || v === null || v === false) continue; if (k === 'click') e.addEventListener('click', v); else if (k === 'on') for (const x in v) e.addEventListener(x, v[x]); else if (k === 'cls') e.className += ' ' + v; else if (k === 'style' && typeof v === 'object') for (const s in v) s[0] === '-' ? e.style.setProperty(s, v[s]) : e.style[s] = v[s]; else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'htmlFor') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  add(e, kids); if (cls[0] === 'pill') { const c = e.querySelector('.ic')?.style.getPropertyValue('--ic'); if (c) e.style.setProperty('--ic', c); } return e;
}
export function ic(name, size = 20, cls = '') { const s = document.createElement('span'), c = hue(name); s.className = 'ic ' + cls; s.innerHTML = icon(name, size); if (c) s.style.setProperty('--ic', c); s.setAttribute('aria-hidden', 'true'); return s; }
export const txt = (cls, ...k) => h('span.' + cls, null, ...k);
// money in the words of our country and age. won(120) -> '쌀 5.2만 섬', won.b: without the noun, won.s: with + or −, won.d: with + or − and no unit (where the unit stands just above), won.of(a, b): '5.2만 / 8만 섬', won.n: pieces for places that set the unit in small letters
export const won = (v, o) => { const G = won.g(); return G ? cash(G, v, G.S.me, o) : num(v); };
won.g = () => null;                            // set by main.js: the game that is being played
won.b = v => won(v, { bare: 1 }); won.s = v => won(v, { bare: 1, sign: 1 }); won.d = v => { const G = won.g(); return G ? (v < -.5 ? '−' : v >= .5 ? '+' : '') + sumParts(G, Math.abs(v)).sum : signed(v); }; won.of = (a, b) => { const G = won.g(); return G ? cashOf(G, a, b) : `${num(a)} / ${num(b)}`; };
won.n = v => { const G = won.g(); if (!G) return [num(v)]; const p = sumParts(G, v); return [p.sum, h(p.unit.length > 2 ? 'i.unit.wide' : 'i.unit', null, p.unit)]; };
export const cost = (o, have) => h('span.cost', null, ...['gold', 'mat', 'men', 'auth', 'food'].filter(k => o[k]).map(k => h('span', { cls: have && have[k] !== undefined && have[k] < o[k] ? 'lack' : '' }, ic({ gold: 'gold', mat: 'mat', men: 'manp', auth: 'auth', food: 'food' }[k], 16), k === 'men' ? num(o[k] * 1000) : k === 'gold' ? won.n(o[k]) : num(o[k]))), o.turns ? h('span', null, ic('clock', 16), `${o.turns}턴`) : null);
// kind: main (the blue of everything that can be touched), seal (vermilion: war, the last step), plain, quiet, bad. off: a sentence that says why it cannot be used now; the button then explains itself when touched
export function btn(label, fn, o = {}) { const b = h('button.b', { type: 'button', cls: (o.kind || 'plain') + (o.off ? ' off' : '') + (o.cls ? ' ' + o.cls : ''), 'aria-disabled': o.off ? 'true' : null, 'aria-label': o.aria, click: e => { e.stopPropagation(); if (o.off) { btn.say?.(o.off); return; } fn?.(e); } }, o.ic ? ic(o.ic, o.icz || 20) : null, h('span.bl', null, label, o.sub ? h('small', null, o.sub) : null)); return b; }
btn.say = null;                               // set by the App: shows a short note
export const icb = (name, label, fn, cls = '') => h('button.icb', { type: 'button', cls, 'aria-label': label, title: label, click: e => { e.stopPropagation(); fn(e); } }, ic(name, 22));
export function bar(v, o = {}) { const m = o.max ?? 100, w = Math.max(0, Math.min(1, v / m)) * 100; return h('span.bar', { cls: o.cls || '', style: { '--v': w + '%', '--c': o.c || 'var(--jade2)' }, role: 'img', 'aria-label': `${Math.round(v)} / ${Math.round(m)}` }, h('i'), o.mark !== undefined ? h('em', { style: { left: Math.max(0, Math.min(100, o.mark / m * 100)) + '%' } }) : null); }
export const good = (v, lo = 35, hi = 60) => v < lo ? 'var(--bad)' : v < hi ? 'var(--warn)' : 'var(--good)';
export const sec = (title, o, ...kids) => h('section.sec', { cls: o?.cls || '' }, h('header', null, h('h3', null, title), o?.right || null), ...kids);
export const row = (l, r, o = {}) => h(o.click ? 'button.row' : 'div.row', { click: o.click, type: o.click ? 'button' : null, cls: o.cls || '' }, o.pic || (o.ic ? ic(o.ic, 20) : null), h('span.rl', null, l, o.sub ? h('small', null, o.sub) : null), h('span.rr', null, r), o.click ? ic('cr', 15, 'go') : null);
export const tile = (icn, label, value, o = {}) => h(o.click ? 'button.tile' : 'div.tile', { click: o.click, type: o.click ? 'button' : null, cls: o.cls || '' }, h('small', null, icn ? ic(icn, 16) : null, label), h('b', { cls: o.tone || '' }, value), o.sub ? h('small.sub', { cls: o.st || '' }, o.sub) : null, o.bar || null);
export const seg = (opts, cur, on, o = {}) => h('div.seg', { role: 'radiogroup', cls: o.cls || '' }, ...opts.map(([k, label, off]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === cur), cls: (k === cur ? 'on' : '') + (off ? ' off' : ''), click: () => off ? btn.say?.(off) : on(k) }, label)));
export const tabs = (opts, cur, on) => h('nav.tabs', { role: 'tablist' }, ...opts.map(([k, label, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === cur), cls: k === cur ? 'on' : '', click: () => on(k) }, label, n ? h('i.n', null, n) : null)));
export const sw = (label, on, fn, sub) => h('button.sw', { type: 'button', role: 'switch', 'aria-checked': String(!!on), cls: on ? 'on' : '', click: () => fn(!on) }, h('span.rl', null, label, sub ? h('small', null, sub) : null), h('i'));
// a list of reasons: [[name, value], …]
const val = (v, f) => f === '%' ? (v > 0 ? '+' : '−') + Math.round(Math.abs(v) * 100) + '%' : (v > 0 ? '+' : '−') + (Math.abs(v) < 10 ? Math.round(Math.abs(v) * 10) / 10 : Math.round(Math.abs(v))).toLocaleString('ko-KR');
export const why = (parts, o = {}) => h('ul.why', null, ...parts.filter(p => Math.abs(p[1]) > (o.f === '%' ? .004 : .05)).map(([n, v]) => h('li', null, h('span', null, n), h('b', { cls: v * (o.neg ? -1 : 1) > 0 ? 'good' : 'bad' }, val(v, o.f)))));
// what an effect list does, in words
export const effText = (k, v) => `${EFFECTS[k]?.[0] || k} ${EFFECTS[k]?.[1] === '%' ? (v > 0 ? '+' : '−') + Math.round(Math.abs(v) * 1000) / 10 + '%' : (v > 0 ? '+' : '−') + Math.round(Math.abs(v) * 10) / 10}`;
export const effGood = (k, v) => (NEGATIVE_GOOD.includes(k) ? -v : v) > 0;
export const effs = (e, o = {}) => h('span.effs', { cls: o.cls || '' }, ...Object.keys(e || {}).filter(k => EFFECTS[k]).map(k => h('span', { cls: effGood(k, e[k]) ? 'good' : 'bad' }, effText(k, e[k]))));
export const delta = (v, d = 0) => h('span', { cls: v > 0 ? 'good' : v < 0 ? 'bad' : '' }, v ? signed(v, d) : '±0');
export const note = (...k) => h('p.note', null, ...k);
export const empty = (text, icn = 'info') => h('div.empty', null, ic(icn, 34), h('p', null, text));
// ---------------------------------------------------------------- the parts of the new panels
// one sentence that says how things stand
export const lead = (...k) => h('p.lead', null, ...k);
// two or three numbers that matter: [label, value, { tone, sub, click }]
export const figs = (...L) => h('div.figs', null, ...L.filter(Boolean).map(([l, v, o = {}]) => h(o.click ? 'button' : 'div', { type: o.click ? 'button' : null, click: o.click }, h('small', null, l), h('b', { cls: o.tone || '' }, v), o.sub ? h('em', { cls: o.st || '' }, o.sub) : null)));
export const chips = (...L) => h('span.chips', null, ...L.filter(Boolean));
export const chip = (t, tone = '', icn) => h('span.chip', { cls: tone }, icn ? ic(icn, 15) : null, t);
// a big card to touch: { pic | ic, look: 'gold|seal|plain', title, sub, right, chips: [..], best: '추천', on, dim, act: a button, click, go }
export function card(o) {
  const live = o.click && !o.act, pic = o.pic || (o.ic ? h('span.pill', { cls: o.look || '' }, ic(o.ic, 25)) : null);
  return h(live ? 'button.item' : 'div.item', { type: live ? 'button' : null, cls: [o.on ? 'on' : '', o.dim ? 'dim' : '', o.best ? 'best' : '', o.cls || ''].join(' '), click: o.click, 'aria-label': o.aria }, o.best ? h('span.rib', null, o.best === true ? '추천' : o.best) : null, pic,
    h('span.im', null, h('b', null, o.title), o.sub ? h('small', null, o.sub) : null, o.chips?.length ? h('span.chips', { style: { marginTop: '6px' } }, ...o.chips.filter(Boolean)) : null, o.more || null), o.right !== undefined && o.right !== null ? h('span.ir', null, o.right) : null, o.act || null, live && o.go !== false ? ic('cr', 15, 'go') : null);
}
// round actions in a row: [icon, label, function, { off, kind }]
export const verbs = (...L) => h('div.verbs', null, ...L.filter(Boolean).map(([i, t, fn, o = {}]) => h('button', { type: 'button', cls: (o.kind || '') + (o.off ? ' off' : ''), 'aria-disabled': o.off ? 'true' : null, click: () => o.off ? btn.say?.(o.off) : fn() }, ic(i, 26), h('span', null, t))));
// the rest, folded away until somebody asks for it. app remembers what is open
export function fold(app, key, title, body, o = {}) {
  const on = (app.folds ||= new Set()).has(key) !== !!o.open; return h('div.fold', null, h('button', { type: 'button', 'aria-expanded': String(on), click: () => { app.folds.has(key) ? app.folds.delete(key) : app.folds.add(key); app.audio?.sfx('tap'); app.draw(); } }, o.ic ? ic(o.ic, 22) : null, h('span.rl', null, title, o.sub ? h('small', { style: { display: 'block', fontWeight: 400 } }, o.sub) : null), o.right !== undefined ? h('span.rr', null, o.right) : null, ic(on ? 'cu' : 'cd', 16, 'go')), on ? h('div', null, body()) : null);
}
