// Words shared by several panels: treaty terms, feelings, comparisons.
import { h, ic, bar, btn } from './dom.js'; import { flag } from './look.js'; import { josa, num, pct, clamp } from '../core/util.js'; import { GOALS, TREATIES, opinion, score, scoreFor } from '../engine/diplomacy.js'; import { treaty, atWar, overlord, sameBloc } from '../engine/core.js'; import { isModern, today } from '../engine/names.js';
export const feel = v => v > 60 ? ['굳은 우정', 'good'] : v > 30 ? ['우호', 'good'] : v > 8 ? ['호감', 'good'] : v > -8 ? ['무덤덤', 'soft'] : v > -30 ? ['경계', 'warn'] : v > -60 ? ['적대', 'bad'] : ['원한', 'bad'];
// the same as a whole sentence about somebody who looks at us
export const feelSay = v => v > 60 ? '우리를 굳게 믿습니다' : v > 30 ? '우리와 사이가 좋습니다' : v > 8 ? '우리를 좋게 봅니다' : v > -8 ? '우리에게 별다른 마음이 없습니다' : v > -30 ? '우리를 경계합니다' : v > -60 ? '우리를 미워합니다' : '우리에게 깊은 원한을 품고 있습니다';
export const VT = { trib: '조공국', vassal: '속국', puppet: '괴뢰국', dominion: '자치령' };
// "함흥, 길주 등 5곳"
export const places = (app, L, k = 2) => L.length > k ? `${L.slice(0, k).map(p => app.city(p)).join(', ')} 등 ${L.length}곳` : L.map(p => app.city(p)).join(', ');
// a finished window or card in the words of its time (names.js, today): only what is shown changes
export function timely(app, el) { if (!app.S || !isModern(app.G) || !el) return; const W = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let t = W.nextNode(); t; t = W.nextNode()) { const a = t.data, b = today(app.G, a); if (a !== b) t.data = b; } }
export function termText(app, t) { switch (t.k) { case 'prov': return `${app.city(t.p)} 할양`; case 'annex': return '나라 전체 합병'; case 'vassal': return '속국으로 삼음'; case 'gold': return `배상금 (한 턴 수입의 ${Math.round(t.v * 10) / 10}배)`; case 'free': return `${places(app, t.p)}의 독립`; case 'regime': return '정권 교체'; case 'disarm': return '군대 축소'; } return ''; }
// how two nations stand to each other, in one or two words
export function stance(app, n, to) { const { G, S } = app; if (n < 0 || n === to) return ['우리나라', 'good']; if (atWar(G, n, to)) return ['전쟁 중', 'bad']; if (S.N[to].vas === n) return [VT[S.N[to].vt] || '속국', 'good']; if (S.N[n].vas === to) return ['종주국', 'warn']; if (treaty(G, n, to, 'ally')) return ['동맹', 'good']; if (sameBloc(G, n, to)) return ['한 진영', 'good']; if (treaty(G, n, to, 'marry')) return ['혼인 동맹', 'good']; if (treaty(G, n, to, 'pact')) return ['불가침', 'good']; if (treaty(G, n, to, 'truce')) return ['휴전', 'warn']; if (treaty(G, n, to, 'embargo')) return ['금수', 'bad']; return feel(opinion(G, to, n)); }
export const versus = (a, b) => { const r = a / Math.max(1e-6, b); return r > 3 ? '압도적으로 강함' : r > 1.6 ? '훨씬 강함' : r > 1.15 ? '조금 강함' : r > .87 ? '엇비슷함' : r > .62 ? '조금 약함' : r > .33 ? '훨씬 약함' : '크게 약함'; };
export const versusSay = (a, b) => versus(a, b).replace('강함', '강합니다').replace('약함', '약합니다').replace('엇비슷함', '엇비슷합니다');
export const warName = (app, w) => w.n || `${app.nm(w.goal.by)}-${app.nm(w.goal.vs)} 전쟁`;
// how the war stands for one side: v from -100 to 100
export const warWord = v => { const a = Math.abs(v), t = a > 60 ? '압도적으로' : a > 25 ? '크게' : '조금'; return a <= 8 ? '팽팽함' : `${t} ${v > 0 ? '앞섬' : '밀림'}`; };
// the war as a rope pulled by two sides: the player's side (or the attacker's) at the left
export function warBar(app, w) {
  const mine = w.a.includes(app.me) || w.d.includes(app.me), s = w.d.includes(app.me) ? -1 : 1, v = clamp((w.sc || 0) * s, -100, 100), L = s > 0 ? w.goal.by : w.goal.vs, R = s > 0 ? w.goal.vs : w.goal.by;
  return h('div.tug', { cls: mine ? 'mine' : '', role: 'img', 'aria-label': `${mine ? '우리 편' : app.nm(L)} ${warWord(v)}` }, h('div', null, h('b', { cls: v < -8 ? 'dn' : '' }, mine ? '우리 편' : app.nm(L)), h('span', { cls: !mine ? '' : v > 8 ? 'good' : v < -8 ? 'bad' : '' }, mine ? warWord(v) : warWord(Math.abs(v))), h('b', { cls: v > 8 ? 'dn' : '' }, app.nm(R))), h('i', null, h('u', { style: { width: clamp(50 + v / 2, 3, 97) + '%' } }), h('em')));
}
export const flags = (app, L, w = 30, lim = 9) => h('span', { style: { display: 'inline-flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' } }, ...L.slice(0, lim).map(n => { const f = flag(app, n, w); f.title = app.nm(n); return f; }), L.length > lim ? h('small', null, `+${L.length - lim}`) : null);
const CH = { war: 'war', treaty: 'c_treaty', ruler: 'crown', person: 'person', nuke: 'nuke', plague: 'c_plague', faith: 'culture', event: 'book', era: 'c_era', birth: 'c_birth', wonder: 'wonder', victory: 'score', tech: 'c_tech', space: 'v_star', rank: 'score', peace: 'peace', name: 'book', fall: 'c_fall', culture: 'culture', crisis: 'unrest', colony: 'c_colony', climate: 'c_disaster', battle: 'c_battle', revolt: 'c_revolt', reform: 'c_reform', found: 'c_found', arms: 'arms' };
export const chIcon = k => CH[k] || 'book';
export { GOALS, TREATIES };
