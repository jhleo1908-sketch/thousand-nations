// Small helpers shared by the engine, the renderer and the interface.
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sum = (a, f = x => x) => { let s = 0; for (const x of a) s += f(x); return s; };
export const round1 = v => Math.round(v * 10) / 10;
// value of a table [[x, y], ...] at x, linear between points
export function table(t, x) { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; }

// ---- seeded random numbers. The state lives in S.rng, so a saved game continues identically.
export function rnd(S) { let t = S.rng = (S.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const rint = (S, n) => Math.floor(rnd(S) * n);              // 0 .. n-1
export const rrange = (S, a, b) => a + rnd(S) * (b - a);
export const chance = (S, p) => rnd(S) < p;
export const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
export function pickW(S, a, w) { let t = 0; for (const x of a) t += Math.max(0, w(x)); if (t <= 0) return a.length ? pick(S, a) : undefined; let r = rnd(S) * t; for (const x of a) { r -= Math.max(0, w(x)); if (r <= 0) return x; } return a[a.length - 1]; }
export function gauss(S) { return (rnd(S) + rnd(S) + rnd(S) + rnd(S) - 2) * Math.SQRT2 / 0.8165 * .5; }
export function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = rint(S, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; }
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// ---- Korean text
const digitsFinal = { 0: 1, 1: 8, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 8, 8: 8, 9: 0 }; // final consonant when a number is read aloud (8 = ㄹ)
function finalOf(w) { const s = String(w).replace(/[\s)\]}'"”’.,!?]+$/, ''); const c = s.charCodeAt(s.length - 1); if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28; const d = s[s.length - 1]; return d in digitsFinal ? digitsFinal[d] : 0; }
// josa('고려','은') -> '고려는'.  kinds: 은 이 을 과 으로 이라 아 이여
// a name in quotation marks with its particle: the mark must not hide the last letter
export const qj = (s, kind) => `'${s}'${josa(s, kind).slice(s.length)}`;
export function josa(w, kind) {
  const f = finalOf(w), b = f > 0;
  switch (kind) {
    case '은': case '는': return w + (b ? '은' : '는'); case '이': case '가': return w + (b ? '이' : '가'); case '을': case '를': return w + (b ? '을' : '를');
    case '과': case '와': return w + (b ? '과' : '와'); case '으로': case '로': return w + (b && f !== 8 ? '으로' : '로'); case '이라': case '라': return w + (b ? '이라' : '라'); case '아': return w + (b ? '아' : '야');
  } return w + kind;
}
// fills {이름} and {이름|은} from a dictionary
export const fill = (s, d) => String(s).replace(/\{([^}|]+)(?:\|([^}]+))?\}/g, (m, k, j) => d[k] === undefined ? m : j ? josa(d[k], j) : d[k]);
const U4 = ['', '만', '억', '조', '경'];
// 1234567 -> '123만', 42.3 -> '42'
export function num(v, digits = 0) {
  if (!isFinite(v)) return '-'; const n = Math.abs(v), sg = v < 0 ? '-' : '';
  if (n < 10 && digits) return sg + (Math.round(n * 10 ** digits) / 10 ** digits).toLocaleString('ko-KR');
  if (n < 10000) return sg + Math.round(n).toLocaleString('ko-KR');
  let i = 0, x = n; while (x >= 9999.5 && i < 4) { x /= 10000; i++; } return sg + (x < 10 ? (Math.round(x * 10) / 10).toLocaleString('ko-KR') : Math.round(x).toLocaleString('ko-KR')) + U4[i];
}
export const people = k => num(k * 1000) + '명';                       // population is stored in thousands
export const signed = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), d);
export const pct = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + (Math.round(Math.abs(v) * 100 * 10 ** d) / 10 ** d) + '%';
export const yearText = y => y < 0 ? `기원전 ${-y}년` : y === 0 ? '기원 원년' : `${y}년`;
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
