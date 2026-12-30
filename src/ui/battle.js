// Decisions and stories of battle (docs/WAR.md, section 8, points 3 and 4): the strip with three orders before a decisive battle, one true sentence about every battle,
// the full report, the card that ends a war and the card that looks back on it.
// Others call: askOrder, closeOrder, describe, report, peace, ended; besides regionMap (a small painted map of some lands) and tactic (the drawing of an order against an enemy).
import { h, ic, btn, icb, row } from './dom.js'; import { flag, face, colorOf, styleOf } from './look.js'; import { warBar, places } from './words.js'; import { josa, num, yearText, clamp } from '../core/util.js';
import * as con from '../engine/conquest.js'; import { TERRAIN } from '../engine/geo.js'; import { warOf } from '../engine/diplomacy.js';
const P100 = w => w >= 1 ? 100 : w <= 0 ? 0 : clamp(Math.round(w * 100), 1, 99), about = k => { const v = k * 1000; if (v < 1) return 0; const s = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / s) * s / 1000; }; // forecasts are rounded to two figures: more would pretend to know
const men = con.menText, wait = ms => new Promise(r => setTimeout(r, ms)), calm = app => !!app.set?.calm;
const sideOf = (app, r) => r.a === app.me ? 'a' : r.d === app.me ? 'd' : '';
// ---------------------------------------------------------------- the drawings: we stand at the left, the enemy at the right. What the enemy does is drawn too, so every picture shows how the two would meet
const unit = (x, y, c, o = '') => `<rect class="${c}" x="${x}" y="${y}" width="13" height="8.6" rx="2.6"${o}/>`, tip = (x, y, a, c, s = 1) => `<path class="${c}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M6 0L-5 6.200L-2.600 0L-5 -6.200z"/>`;
const FOE = {
  hold: () => [0, 1, 2].map(i => unit(66, 9.7 + i * 12, 'f')).join('') + '<rect class="f" x="58.500" y="6.500" width="4.200" height="39" rx="2.100"/>',
  sally: () => [0, 1, 2].map(i => unit(67, 9.7 + i * 12, 'f') + tip(59.5, 14 + i * 12, 180, 'f', .62)).join(''),
  slip: () => [0, 1, 2].map(i => `<rect class="fg" x="62" y="${10.2 + i * 12}" width="12" height="7.600" rx="2.400"/>` + unit(79, 9.7 + i * 12, 'f')).join('') + tip(98, 26, 0, 'f', .7),
  '': () => [0, 1, 2].map(i => unit(66, 9.7 + i * 12, 'f')).join(''),
};
const OWN = {
  charge: () => [0, 1, 2].map(i => unit(14, 9.7 + i * 12, 'o')).join('') + '<path class="ol" d="M32 26H47" stroke-width="7"/>' + tip(49, 26, 0, 'o', 1.5),
  flank: m => { const e = m === 'slip' ? 96 : 84; return unit(14, 21.7, 'o') + `<path class="ol" d="M20 17C24 1 62 -3 ${e} 7M20 35C24 51 62 55 ${e} 45" stroke-width="3.400"/>` + tip(e + 2, 9, 38, 'o', .95) + tip(e + 2, 43, -38, 'o', .95); },
  shoot: () => [0, 1, 2].map(i => unit(10, 9.7 + i * 12, 'o')).join('') + '<rect class="o" x="27" y="6.500" width="3.600" height="39" rx="1.800"/><path class="ol d" d="M35 17Q46 6 55 13M35 29Q46 18 55 25M35 41Q46 30 55 37" stroke-width="2.400"/>' + tip(55.5, 13.6, 38, 'o', .55) + tip(55.5, 25.6, 38, 'o', .55) + tip(55.5, 37.6, 38, 'o', .55),
  skill: () => [0, 1, 2].map(i => unit(14, 9.7 + i * 12, 'o')).join('') + '<path class="o" d="M43 14l3.300 8.100l8.700.700l-6.700 5.600l2.100 8.500L43 32.300l-7.400 4.600l2.100-8.500L31 22.800l8.700-.700z"/>',
};
export function tactic(ord, mode, o = {}) { const s = h('span.bt-pic', { 'aria-hidden': 'true', cls: o.cls || '' }); s.innerHTML = `<svg viewBox="4 0 102 52">${(FOE[mode] || FOE[''])()}${(OWN[ord] || OWN.charge)(mode)}</svg>`; return s; }
const INTENT = {
  hold: '<path class="f" d="M24 5l15 5.500v11c0 9.500-6.300 16-15 20c-8.700-4-15-10.500-15-20v-11z"/><path class="w" d="M15.500 19.500h17M17 28h14"/>',
  sally: '<path class="f" d="M4 24L21 8v8.500h9v15h-9V40z"/><path class="fl" d="M36 13v22M42.500 17.500v13"/>',
  slip: '<path class="f" d="M44 24L29 10v7.500h-8v13h8V38z"/><path class="fl" d="M4 17.500h10M8 24h6M4 30.500h10"/>',
};
const intent = m => { const s = h('span.bt-int', { 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 48 48">${INTENT[m] || INTENT.hold}</svg>`; return s; };
// ---------------------------------------------------------------- the strip before a decisive battle
const TRAIT = { charge: '단숨에 밀기', flank: '퇴로 끊기', shoot: '병사 아끼기' };
let open = null; // the strip that waits for an answer
export function closeOrder(v = null) { open?.(v); }
// the place of the battle stands in the middle of what the strip leaves free
function room(app, el, node) { const g = app.globe, v = g.view, W = app.wide, r = el.offsetLeft + el.offsetWidth, t = W ? app.top : app.root.clientHeight - el.offsetTop, pad = W ? [t, 0, 0, r] : [app.top, 0, t, 0]; v.setPad(pad); app.view.goTo(node, clamp(v.dist, 5, 22), calm(app) ? 0 : 600); }
export function askOrder(app, opId) {
  closeOrder(null); const { G, me } = app, op = con.opsOf(G, me).find(o => o.id === opId), b = op && con.brief(G, me, op); if (!op) return Promise.resolve(null); if (!b) return Promise.resolve(''); return new Promise(done => {
    const box = app.orderBox, gen = b.gen ? app.S.H[b.gen] : null, all = [...b.orders, ...(b.skill ? [b.skill] : [])], live = all.filter(o => !o.off), sure = live.length > 1 && live.every(o => o.win >= 1); let over = false, el = null; const S0 = app.S;
    const end = (v, t) => { if (over) return; over = true; if (open === end) open = null; removeEventListener('keydown', key, true); eye.disconnect(); const gone = () => { if (el.parentNode === box) { box.replaceChildren(); box.hidden = true; app.root.classList.remove('ordering'); if (app.S === S0) app.pad(); } done(v); }; if (v === null || !el.isConnected) return gone(); t?.classList.add('hit'); app.audio.sfx('tap'); el.inert = true; if (calm(app)) return gone(); el.classList.add('bye'); setTimeout(gone, 120); };
    const key = e => { if (e.ctrlKey || e.metaKey || e.altKey || app.modals.childElementCount) return; const o = all['1234'.indexOf(e.key)]; if (e.key === 'Escape') end(null); else if (o && '1234'.includes(e.key)) o.off ? btn.say?.(o.off) : end(o.k); else return; e.preventDefault(); e.stopImmediatePropagation(); };
    const eye = new MutationObserver(() => { if (el && el.parentNode !== box || app.root.classList.contains('sheeted')) end(null); });
    const mark = o => o.k === b.advice && gen && live.length > 1 ? h('span.bt-adv', null, '장군의 뜻') : null, pct = o => h('span.bt-win', { cls: o.tone }, h('b', null, o.win >= 1 ? '확실' : `${P100(o.win)}%`), o.win >= 1 ? null : h('small', null, o.word)), loss = o => h('span.bt-loss', null, h('i', null, '우리 ', h('b', null, '−' + num(about(o.loss[0]) * 1000))), h('i', null, '적 ', h('b', null, '−' + num(about(o.loss[1]) * 1000))));
    const say = o => o.off ? `${o.ko}, 지금은 할 수 없습니다. ${o.off}` : `${o.ko}. ${o.d} 승산 ${o.win >= 1 ? '확실' : P100(o.win) + '%'}, 우리 피해 약 ${men(about(o.loss[0]))}, 적 피해 약 ${men(about(o.loss[1]))}${mark(o) ? ', 장군이 권합니다' : ''}`;
    const but = (o, cls, ...k) => { const x = h('button', { type: 'button', cls: cls + (o.off ? ' off' : ''), 'aria-label': say(o), 'aria-disabled': o.off ? 'true' : null, click: e => { e.stopPropagation(); o.off ? btn.say?.(o.off) : end(o.k, x); } }, ...k); return x; };
    const t = b.menA / Math.max(1e-6, b.menA + b.menD) * 100, sk = b.skill;
    let tell = ''; try { const Q = con.plan(app.G, me, b.p, { cs: b.cs }); tell = app.war.why({ ...Q, menA: b.menA, menD: b.menD, win: Math.max(...b.orders.map(o => o.off ? 0 : o.win)) }); } catch (e) { console.warn(e); }
    el = h('div.orders.obar.bt', { role: 'dialog', 'aria-label': `${app.city(b.p)} 결전`, tabindex: '-1' },
      h('div.bt-top', null, h('b', null, `${app.city(b.p)} 결전`), h('small', null, '시간이 멈춰 있습니다'), icb('close', '나중에 정하기', () => end(null))),
      h('div.bt-sum', null, h('div.bt-mass', { role: 'img', 'aria-label': `우리 ${men(b.menA)}, 적 ${men(b.menD)}` }, flag(app, me, 30), h('b', null, men(b.menA)), h('span', null, h('i', { style: { width: clamp(t, 4, 96) + '%' } }), h('i')), h('b', null, men(b.menD)), flag(app, b.foe, 30)),
      h('div.bt-mode', { 'aria-live': 'polite' }, intent(b.mode), h('span', null, h('small', null, '적의 움직임'), h('b', null, b.hint)))),
      tell ? h('p.wq-k.wq-tip.bt-why', null, ic('info', 16), h('span', null, tell)) : null,
      h('div.bt-cap', null, h('span', null, '어떻게 싸울까요?'), h('small', null, sure ? '어느 쪽이든 이깁니다 · 예상 피해' : '승산 · 예상 피해')),
      h('div.bt-row', null, ...b.orders.map(o => but(o, 'bt-o', tactic(o.k, b.mode), h('span.bt-nm', null, o.ko), h('small.bt-tr', null, o.off ? '지금은 못 씀' : TRAIT[o.k] || ''), o.off ? h('span.bt-no', null, o.off) : [pct(o), loss(o)], mark(o)))),
      sk ? but(sk, 'bt-s', face(app, app.S.H[sk.gen], 38), h('span.bt-sk', null, h('b', null, sk.ko), h('small', null, sk.off || sk.d)), sk.off ? null : [pct(sk), loss(sk)], mark(sk)) : null,
      h('div.ob', null, btn('공격 멈추기', () => end('halt'), { cls: 'sm' }), btn(gen ? '장군에게 맡기기' : '부대에 맡기기', e => end('', e.currentTarget), { cls: 'go' })));
    if (box.firstChild) box.replaceChildren(); app.deaf(el, 450); app.orders.put(el, b.p); room(app, el, b.p); open = end; eye.observe(box, { childList: true }); eye.observe(app.root, { attributes: true, attributeFilter: ['class'] }); addEventListener('keydown', key, true); el.focus?.({ preventScroll: true });
  });
}
// ---------------------------------------------------------------- why a battle ended so. A cause is [name, share seen from the attacker]
const ORD = { 돌격: 'charge', 에워싸기: 'flank', '버티며 쏘기': 'shoot' };
// who(n) names a side in a sentence: we, the enemy, or the nation when others fight
const namer = (app, r) => { const s = sideOf(app, r); return k => s ? k === s ? '우리' : '적' : app.nm(r[k]); };
// one cause as a sentence, for whom it worked, a sign, and what would help the side it hurt
function causeOf(app, r, [name, v]) {
  const N = namer(app, r), k = v > 0 ? 'a' : 'd', o = k === 'a' ? 'd' : 'a', U = N(k), V = N(o), out = (t, i, help) => ({ k, t, ic: i, help, name }), q = r[`m${k}`] / Math.max(.001, r[`m${o}`]);
  if (name === '병력') return out(q >= 1.9 ? `${U} 병력이 ${num(q, q < 10 ? 1 : 0)}배 많았습니다.` : q > 1.12 ? `${U} 병력이 더 많았습니다.` : `${U} 힘이 조금 앞섰습니다.`, 'army', o === 'a' ? '부대를 더 모아 함께 치면 승산이 오릅니다.' : '곁의 부대를 불러 함께 지키면 버틸 수 있습니다.');
  if (name === '공격 전술') return out(v > 0 ? `${U} 공격이 더 날카로웠습니다.` : `${V} 공격이 무뎠습니다.`, 'attack', '군사 기술을 먼저 익히면 차이가 줄어듭니다.');
  if (name === '방어 전술') return out(v < 0 ? `${U} 수비가 단단했습니다.` : `${V} 수비가 허술했습니다.`, 'defend', '군사 기술을 먼저 익히면 차이가 줄어듭니다.');
  if (name.endsWith('의 지휘')) return out(`${U === '적' ? '적장 ' : ''}${josa(name.slice(0, -4), '이')} 군대를 잘 이끌었습니다.`, 'general', '이름난 장군에게 부대를 맡기면 더 잘 싸웁니다.');
  if (name === '사기') return out(`${U} 병사들의 사기가 더 높았습니다.`, 'morale', '나라가 안정되면 병사들의 사기도 오릅니다.');
  if (name === '조직력') return out(`${V} 부대가 더 지쳐 있었습니다.`, 'rest', '한두 턴 쉬게 하면 부대가 힘을 되찾습니다.');
  if (name === '보급') return out(`${V} 보급이 모자랐습니다.`, 'supply', '가까운 땅부터 차지해 나가면 보급이 닿습니다.');
  if (name === '장비') return out(`${U} 장비가 더 좋았습니다.`, 'upgrade', '군대 화면에서 장비를 보강하면 같은 수로도 더 강해집니다.');
  if (name === '제병 협동') return out(`${U} 부대들이 서로 잘 도왔습니다.`, 'merge', '보병에 기병과 쏘는 부대를 섞으면 더 강해집니다.');
  if (name.endsWith(' 태세')) return out(`${U} 싸움 태세가 더 알맞았습니다.`, 'army', o === 'd' ? '지키는 부대는 수비 태세로 두면 더 잘 버팁니다.' : '공세 태세로 치면 더 강해집니다.');
  if (name === '승리의 기세') return out(`${U} 병사들이 앞선 승리로 기세가 올라 있었습니다.`, 'star', '작은 싸움이라도 이기면 기세를 끊을 수 있습니다.');
  if (name === '좁은 전장') return out(`싸움터가 좁아 ${V} 병사가 다 나서지 못했습니다.`, 'map', '좁은 땅에는 적은 수의 강한 부대가 낫습니다.');
  if (name === '강을 건너는 공격') return out(`강을 건너느라 ${V} 힘이 줄었습니다.`, 'map', '강이 없는 쪽에서 치거나 공병을 함께 보내면 낫습니다.');
  if (name === '해협을 건너는 공격') return out(`바다를 건너느라 ${V} 힘이 줄었습니다.`, 'navy', '땅으로 이어진 쪽에서 치면 낫습니다.');
  if (name === '상륙 작전') return out(`바다에서 내리며 싸우느라 ${V} 힘이 줄었습니다.`, 'navy', '곁의 땅을 먼저 얻어 땅길로 치면 낫습니다.');
  if (name === '여러 방향에서 공격') return out(`${josa(U, '이')} 여러 방향에서 함께 쳤습니다.`, 'encircle', '옆의 땅도 함께 지키면 한쪽만 막으면 됩니다.');
  if (name === '제공권') return out(`${josa(U, '이')} 하늘을 차지했습니다.`, 'air', '비행 부대를 함께 보내면 하늘을 내주지 않습니다.');
  if (name === '함대의 지원') return out(`${U} 함대가 바다에서 도왔습니다.`, 'navy', '앞바다의 적 함대를 먼저 물리치면 낫습니다.');
  if (name === '포위') return out(`${josa(V, '은')} 물러날 곳이 없었습니다.`, 'encircle', '물러날 땅이 곁에 있으면 갇히지 않습니다.');
  if (name === '참호') return out(`${josa(U, '이')} 자리를 단단히 잡고 있었습니다.`, 'fortify', '적이 자리를 잡기 전에 치면 낫습니다.');
  if (name === '요새') return out(`튼튼한 요새가 ${josa(U, '을')} 지켜 주었습니다.`, 'fort', '여러 방향에서 함께 치면 승산이 오릅니다.');
  if (name.endsWith(' 지형')) { const t = name.slice(0, -3); return out(v < 0 ? `${josa(t, '이')} 지키는 쪽을 도왔습니다.` : `${josa(t, '은')} 지키기 어려운 땅이었습니다.`, 'map', '여러 방향에서 함께 치면 승산이 오릅니다.'); }
  if (name === '운') return out(v > 0 === (r.pr >= .5) ? `${josa(U, '이')} 예상대로 앞섰습니다.` : `승산은 ${josa(V, '이')} 높았지만 운이 ${U} 편이었습니다.`, 'random', '부대를 추스른 뒤 다시 싸우면 이길 수 있습니다.');
  return out(v > 0 ? `${josa(name, '이')} 잘 통했습니다.` : `${josa(name, '이')} 잘 통하지 않았습니다.`, ORD[name] ? 'attack' : 'general', r.mode === 'sally' ? '달려드는 적에게는 버티며 쏘기가 잘 듣습니다.' : '적이 어떻게 나오는지 보고 명령을 고르면 낫습니다.');
}
// the luck speaks first when the weaker side won: everything else would be a lie
const upset = r => (r.win ? r.pr : 1 - r.pr) < .42;
// at most n causes, those of the winner first: what the engine says, and what can be read from the report itself
function causesOf(app, r, n = 3) {
  const L = [], put = (k, v) => { if (!L.some(x => x[0] === k)) L.push([k, v]); }; if (upset(r)) put('운', r.win ? 1 : -1); for (const c of r.causes || []) put(...c); if (r.cause) put(...r.cause); const E = [], m = Math.log(Math.max(.001, r.ma) / Math.max(.001, r.md)); if (Math.abs(m) > .2) E.push(['병력', clamp(m, -1.5, 1.5) * .9]);
  if (!r.sea && r.p < app.DB.NP) { const t = TERRAIN[app.DB.P[r.p].ter]; if (t?.df > .05) E.push([`${t.ko} 지형`, -t.df]); } const d = new Set(Object.values(r.from || {})).size; if (d > 1) E.push(['여러 방향에서 공격', Math.min(.26, .09 * (d - 1))]);
  E.sort((x, y) => (y[1] > 0 === r.win) - (x[1] > 0 === r.win) || Math.abs(y[1]) - Math.abs(x[1])); for (const e of E) put(...e); return L.slice(0, n).map(c => causeOf(app, r, c));
}
// the general of a side who fell in this very battle
const fallen = (app, r, k) => { const n = r['g' + k]; if (!n) return ''; const g = Object.values(app.S.H).find(x => x.n === n && x.nat === r[k]); return g?.kia && g.d <= r.y ? n : ''; };
// what became of the beaten side: [units that got away, units that are gone]
const fate = r => { const F = r.flee || [], gone = F.filter(f => f.to === null).length; return [F.length - gone, gone]; };
// one true sentence for every outcome. say = why + loss; help: what would have made it better (only when we lost)
export function describe(app, r) {
  const s = sideOf(app, r), N = namer(app, r), win = s ? r.win === (s === 'a') : r.win, o = s === 'a' ? 'd' : 'a', [away, gone] = fate(r), C = causesOf(app, r, 1)[0], place = r.name.replace(/ (전투|해전)$/, ''), held = s === 'd' && win && !r.sea; let title, why = C?.t || '', tone = '', icn = r.sea ? 'navy' : 'attack', loss;
  if (!s) { title = `${r.name}에서 ${josa(app.nm(r.win ? r.a : r.d), '이')} 이겼습니다`; loss = `${app.nm(r.a)} ${men(r.la)}, ${app.nm(r.d)} ${josa(men(r.ld), '을')} 잃었습니다.`; return { title, say: `${why} ${loss}`.trim(), why, loss, help: '', tone, ic: icn, win: r.win }; }
  title = held ? `${josa(place, '을')} 지켜 냈습니다` : `${r.name}에서 ${win ? '이겼습니다' : '졌습니다'}`; tone = win ? 'good' : 'bad'; if (!win) icn = 'retreat'; else if (held) icn = 'defend'; const ours = r['l' + s], theirs = r['l' + o], wiped = !win && r['m' + s] - ours < .1 * r['m' + s];
  const dead = fallen(app, r, s), took = fallen(app, r, o); if (dead) why = `${josa(dead, '이')} 전사했습니다.`; else if (win && s === 'a' && gone && !away) why = '적군이 물러날 곳을 잃고 모두 무너졌습니다.'; else if (!win && s === 'd' && gone && !away) why = '우리 부대가 물러날 곳을 잃고 모두 무너졌습니다.'; else if (win && took) why = `적장 ${josa(took, '이')} 쓰러졌습니다.`;
  loss = `우리 ${men(ours)}, 적 ${josa(men(theirs), '을')} 잃었습니다.`; if (wiped) { title = r.sea ? `${r.name}에서 함대를 거의 다 잃었습니다` : `${r.name}에서 크게 졌습니다`; tone = 'worst'; }
  return { title, say: `${why} ${loss}`.trim(), why, loss, help: win ? '' : C?.help || '', tone, ic: icn, win };
}
// ---------------------------------------------------------------- the full report
const MODE_DID = { hold: '자리를 굳게 지켰습니다', sally: '맞서 달려들었습니다', slip: '물러나며 시간을 끌었습니다' }, ORD_DID = { charge: '단숨에 돌격했고', flank: '옆으로 에워쌌고', shoot: '버티며 쏘았고' };
export function report(app, r) {
  const s = sideOf(app, r), [L, R] = s === 'd' ? ['d', 'a'] : ['a', 'd'], D = describe(app, r), mx = Math.max(r.ma, r.md, .001), [away, gone] = fate(r), causes = causesOf(app, r, 3), N = namer(app, r);
  const hue = k => s ? k === s ? 'var(--tint)' : '#c8452f' : colorOf(app, r[k]), force = k => { const m = r['m' + k], l = Math.min(m, r['l' + k]), left = m - l, g = r['g' + k], dead = fallen(app, r, k), won = r.win === (k === 'a'); return h('div.bt-side', null, h('div', null, flag(app, r[k], 34), h('span', null, h('b', null, k === s ? '우리' : app.nm(r[k])), h('small', null, g ? dead ? `${g} 장군 전사` : `${g} 장군` : r.a === r[k] ? '공격' : '수비')), h('em', { cls: won ? 'w' : '' }, won ? '승리' : '패배')), h('div.bt-bar', { role: 'img', 'aria-label': `싸운 병사 ${men(m)}, 잃은 병사 ${men(l)}` }, h('i', { style: { width: left / mx * 100 + '%', background: hue(k) } }), h('u', { style: { width: Math.max(.8, l / mx * 100) + '%', color: hue(k) } })), h('div.bt-num', null, h('small', null, '싸운 병사 ', h('b', null, men(m))), h('small', null, '잃은 병사 ', h('b', null, men(l))))); };
  const end = r.win && (away || gone) ? [away ? `${N('d')} 부대 ${away}개가 물러났습니다.` : '', gone ? `${N('d')} 부대 ${gone}개가 무너졌습니다.` : ''].filter(Boolean).join(' ') : !r.win ? `${josa(N('a'), '은')} 있던 곳으로 물러났습니다.` : '';
  const did = r.mode ? h('div.bt-did', null, tactic(r.ord || 'skill', r.mode), h('p', null, `${josa(N('a'), '은')} ${ORD_DID[r.ord] || '장군의 수로 싸웠고'}, ${josa(N('d'), '은')} ${MODE_DID[r.mode]}.`, end ? ' ' + end : '')) : end ? h('p.bt-end', null, end) : null;
  const card = app.cards, at = r.p >= 0;
  const art = card.spec(r.sea ? 'ship' : 'battle', { seed: r.p || 1, foe: colorOf(app, r[R]), foeStyle: styleOf(app.S.N[r[R]].cu), color: colorOf(app, r[L]), style: styleOf(app.S.N[r[L]].cu) }), pr = r.pr >= 1 || r.pr <= 0 ? null : P100(s === 'd' ? 1 - r.pr : r.pr);
  const C = card.show({ title: D.title, art, high: 128, cls: 'bt-card', body: [h('div.cmeta', null, h('small', null, `${yearText(r.y)}${pr === null ? '' : ` · 싸우기 전 ${s ? '우리' : app.nm(r[L])} 승산 ${pr}%`}`)), h('h2', null, D.title), h('div.bt-two', null, force(L), force(R)), did,
    h('h3', null, '승패를 가른 것'), h('div.changes', null, ...causes.map(c => h('div', { cls: s ? c.k === s ? 'g' : 'r' : '' }, ic(c.ic, 22), h('span', null, c.t, h('small', null, `${s ? c.k === s ? '우리' : '적' : app.nm(r[c.k])}에게 유리`))))), D.help ? h('div.bt-help', null, ic('info', 20), h('p', null, h('b', null, '다음에는 '), D.help)) : null],
    foot: [at ? btn('지도에서 다시 보기', () => { C.close(); replay(app, r); }) : null, btn('닫기', () => C.close(), { kind: 'main' })] }); return C;
}
// the battle once more on the map. War holds the clock as long as `busy` is true
export async function replay(app, r) { app.close(); app.orders?.clear?.(); app.war?.hide?.(); const W = app.war; W?.cut?.(); const run = W?.run, v = app.globe.view; app.view.goTo(r.p, clamp(v.dist, 7, 14), calm(app) ? 0 : 600); if (W) W.busy = true; try { await wait(calm(app) ? 60 : 650); await Promise.race([app.view.clash(r, app.G, { secs: 3 }), wait(9000)]); } catch (e) { console.warn(e); } finally { if (W && W.run === run) W.busy = false; app.clock?.paint?.(); } }
// ---------------------------------------------------------------- a small painted map: some lands and what lies around them, in the colours of their owners
// lands: what must be seen; low: pixels below that something else will cover; views: [{own: p => nation, hi: Set of lands to lift out}]; names: lands that get their name. Gives a canvas for every view, all of the same place
export function regionMap(app, { lands, views, w, hh, names = [], pad = .28, low = 0 }) {
  const { DB, S } = app, g = app.globe, NP = DB.NP, IW = 4096, IH = 2048, D = Math.min(3, Math.max(2, window.devicePixelRatio || 1)), W = Math.round(w * D), H = Math.round(hh * D), lon0 = DB.P[lands[0]].lon, un = l => ((l - lon0 + 540) % 360 + 360) % 360 - 180 + lon0; let a = 90, b = -90, c = 1e9, d = -1e9;
  for (const p of lands) { const q = DB.P[p], r = Math.sqrt(Math.max(3000, q.area || 3000)) / 222, k = Math.max(.2, Math.cos(q.lat * Math.PI / 180)); a = Math.min(a, q.lat - r); b = Math.max(b, q.lat + r); c = Math.min(c, un(q.lon) - r / k); d = Math.max(d, un(q.lon) + r / k); }
  const la0 = (a + b) / 2, lo0 = (c + d) / 2, k = Math.max(.2, Math.cos(la0 * Math.PI / 180)), deg = Math.max((b - a) * (1 + 2 * pad) / (hh - low), (d - c) * k * (1 + 2 * pad) / w, 5 / hh) / D, mid = H / 2 - low * D / 2, ids = new Int16Array(W * H), X = i => ((lo0 + (i - W / 2) * deg / k + 180) / 360 * IW - .5 + IW * 2) % IW, Y = j => clamp((90 - la0 - (mid - j) * deg) / 180 * IH - .5, 0, IH - 2);
  const gx = new Float32Array(W); for (let i = 0; i < W; i++) gx[i] = X(i); for (let j = 0; j < H; j++) { const y = Y(j), y0 = y | 0, fy = y - y0, r0 = y0 * IW, r1 = r0 + IW; for (let i = 0; i < W; i++) { const x0 = gx[i] | 0, x1 = (x0 + 1) % IW, fx = gx[i] - x0, A = g.ids[r0 + x0], B = g.ids[r0 + x1], C = g.ids[r1 + x0], E = g.ids[r1 + x1]; let v = A; if (A !== B || A !== C || A !== E) { const wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, we = fx * fy, sa = wa + (B === A ? wb : 0) + (C === A ? wc : 0) + (E === A ? we : 0), sb = wb + (A === B ? wa : 0) + (C === B ? wc : 0) + (E === B ? we : 0), sc = wc + (A === C ? wa : 0) + (B === C ? wb : 0) + (E === C ? we : 0), se = we + (A === E ? wa : 0) + (B === E ? wb : 0) + (C === E ? wc : 0); v = sa >= sb && sa >= sc && sa >= se ? A : sb >= sc && sb >= se ? B : sc >= se ? C : E; } ids[j * W + i] = v > 0 && v <= NP ? v - 1 : -1; } }
  const rgb = n => { const t = colorOf(app, n); return [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)); }, mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), PAPER = [236, 233, 224], main = new Set([app.me]), at = p => [((un(DB.P[p].lon) - lo0) * k / deg + W / 2) / D, ((la0 - DB.P[p].lat) / deg + mid) / D];
  return views.map(V => { const cv = h('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H), px = im.data, col = new Map(), own = new Int16Array(NP).fill(-2), O = p => own[p] === -2 ? own[p] = V.own(p) : own[p], near = V.near || main, tone = p => { const o = O(p), key = V.hi?.has(p) ? -9 - p : o; let c1 = col.get(key); if (!c1) { c1 = o < 0 ? PAPER : near.has(o) ? mix(rgb(o), [255, 255, 255], V.hi?.has(p) ? .02 : .3) : mix(rgb(o), PAPER, .7); col.set(key, c1); } return c1; }, e = Math.max(1, Math.round(D * .8));
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) { const q = j * W + i, p = ids[q]; let c1; const r = i + e < W ? ids[q + e] : p, s = j + e < H ? ids[q + e * W] : p, l = i >= e ? ids[q - e] : p, t = j >= e ? ids[q - e * W] : p; if (p < 0) { const sh = r >= 0 || s >= 0 || l >= 0 || t >= 0; c1 = sh ? [150, 186, 204] : [190, 217, 230]; } else { c1 = tone(p); const f = O(p), z = u => u >= 0 && u !== p && O(u) !== f; if (z(r) || z(s) || z(l) || z(t)) c1 = [255, 255, 255]; else if (r >= 0 && r !== p || s >= 0 && s !== p) c1 = mix(c1, [255, 255, 255], .3); if (V.hi?.has(p) && (i + j) % Math.round(9 * D) < 1.6 * D) c1 = mix(c1, [255, 255, 255], .32); } px[o] = c1[0]; px[o + 1] = c1[1]; px[o + 2] = c1[2]; px[o + 3] = 255; }
    x.putImageData(im, 0, 0); x.scale(D, D); x.font = `600 12.5px ${getComputedStyle(document.body).fontFamily}`; x.textAlign = 'center'; x.lineJoin = 'round'; const used = []; for (const p of names) { const [u, v] = at(p), t = app.city(p), tw = x.measureText(t).width / 2 + 3, y = v + 15; if (u < 5 || v < 5 || u > w - 5 || v > hh - 18) continue; const cx = clamp(u, tw + 2, w - tw - 2); if (used.some(q => Math.abs(q[0] - cx) < q[2] + tw && Math.abs(q[1] - y) < 24)) continue; used.push([cx, y, tw]); x.beginPath(); x.arc(u, v, p === V.cap ? 4.6 : 3.2, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.6; x.strokeStyle = '#14161b'; x.stroke(); x.lineWidth = 3.4; x.strokeStyle = 'rgba(255,255,255,.94)'; x.strokeText(t, cx, y + 2); x.fillStyle = '#14161b'; x.fillText(t, cx, y + 2); }
    return cv; });
}
// far islands and colonies would make the map of a war too wide to read: only what lies around the greatest of its lands
const around = (app, L, cap) => { const P = app.DB.P, S = app.S, b = L.slice().sort((x, y) => (S.P[y].pop || 0) - (S.P[x].pop || 0))[0]; return b === undefined ? L : L.filter(p => Math.abs(P[p].lat - P[b].lat) < cap && Math.abs((P[p].lon - P[b].lon + 540) % 360 - 180) * Math.cos(P[b].lat * Math.PI / 180) < cap); };
// ---------------------------------------------------------------- the ways out of a war
const REFUSE = { '전쟁의 형세': '아직 버틸 만하다고 여깁니다.', '요구의 무게': '요구가 너무 무겁다고 합니다.', '상대적 국력': '우리보다 강하다고 여깁니다.', '버티려는 마음': '아직 더 싸우려 합니다.', '더 얻을 수 있다는 기대': '싸우면 더 얻을 수 있다고 여깁니다.', '얻는 이익': '얻는 것이 너무 적다고 합니다.', '전쟁 피로': '아직 지치지 않았습니다.' };
const WAY = { keep: ['peace', '이대로 끝내기'], all: ['annex', '모두 합치고 끝내기'], more: ['plus', '더 받고 끝내기'], vassal: ['crown', '속국으로 삼고 끝내기'], give: ['gift', '내주고 끝내기'] };
export function peace(app, foe) {
  const { G, S, me } = app, w = warOf(G, me, foe), E = con.endings(G, me, foe), nm = app.nm(foe); if (!w || !E.length) { app.toast(w ? '내전은 한쪽이 무너져야 끝납니다.' : '전쟁 중인 나라가 아닙니다.', { ic: 'peace' }); return Promise.resolve(null); }
  const sum = con.warSum(G, me, w), rank = ['all', 'more', 'keep', 'vassal'], no = e => { const f = (e.F || []).filter(x => x[1] < 0).sort((a, b) => a[1] - b[1])[0]; return REFUSE[f?.[0]] || '아직 받아들이지 않습니다.'; }, any = E.some(e => e.ok), order = E.slice().sort((a, b) => b.ok - a.ok); let cur = rank.map(k => E.find(e => e.ok && e.k === k)).find(Boolean) || null;
  return new Promise(done => {
    const all = [...new Set([...sum.took, ...sum.lost, ...E.flatMap(e => e.gain), S.N[me].cap, S.N[foe].cap])].filter(p => p >= 0 && p < app.DB.NP), focus = sum.took.length || sum.lost.length || E.some(e => e.gain.length) ? all : [S.N[me].cap, S.N[foe].cap].filter(p => p >= 0), pic = h('div.pic.bt-map', { style: { '--ph': '150px' } }), list = h('div.bt-ways', { role: 'radiogroup', 'aria-label': '전쟁을 끝내는 방법' }), foot = h('div.cfoot'); let sent = false;
    const owner = e => p => e && e.gain.includes(p) ? e.give ? foe : me : S.P[p].o, draw = () => { const W0 = pic.clientWidth || 340, H0 = pic.clientHeight || 150; try { const [c] = regionMap(app, { lands: focus.length ? around(app, focus, 24) : [S.N[me].cap], w: W0, hh: H0, pad: .1, names: [...(cur?.gain || []), S.N[me].cap, S.N[foe].cap].slice(0, 7), views: [{ own: owner(cur), hi: new Set(cur?.gain || []), near: new Set([me, foe]) }] }); const old = pic.querySelector('canvas'); if (old && !calm(app)) { c.style.position = 'absolute'; c.style.inset = '0'; c.classList.add('in'); pic.append(c); setTimeout(() => { old.remove(); c.style.position = ''; }, 320); } else pic.replaceChildren(c); } catch (e) { console.warn(e); pic.hidden = true; } };
    const brings = e => { const L = []; if (e.gain.length) { const pop = e.gain.reduce((s, p) => s + (S.P[p].pop || 0), 0); L.push(`${places(app, e.gain, 2)}${pop ? ` · 인구 ${num(pop * 1000)}` : ''}`); } if (e.k !== 'keep' && !e.give && sum.took.length) L.push(`${e.gain.length ? '이미 얻은 ' : '얻은 '}땅 ${sum.took.length}곳도 지킵니다.`); return L.join('. '); };
    const paint = () => { list.replaceChildren(...order.map(e => h('button', { type: 'button', role: 'radio', 'aria-checked': String(e === cur), cls: (e === cur ? 'on' : '') + (e.ok ? '' : ' no'), click: () => { if (e === cur) return; cur = e; app.audio.sfx('tap'); paint(); draw(); } }, h('span.pill', null, ic(WAY[e.k]?.[0] || 'peace', 24)), h('span', null, h('b', null, e.ko), h('small', null, e.d), brings(e) ? h('small.bt-land', null, brings(e)) : null, h('em', { cls: e.ok ? 'good' : 'bad' }, ic(e.ok ? 'check' : 'close', 13), e.ok ? `${josa(nm, '이')} 받아들입니다` : `거절합니다. ${no(e)}`)), h('i')))); const e = cur; foot.replaceChildren(btn('계속 싸우기', () => { C.close(); done(null); }, any ? {} : { kind: 'main' }), btn(e ? WAY[e.k]?.[1] || '이렇게 끝내기' : '끝내기', () => send(e), { kind: any ? e?.give ? 'seal' : 'main' : 'plain', off: !e ? '끝내는 방법을 먼저 고르세요.' : e.ok ? '' : `${josa(nm, '이')} 받아들이지 않습니다. ${no(e)}` })); };
    const send = e => { if (sent) return; sent = true; const r = app.do({ t: 'finish', to: foe, k: e.k }); C.close(); if (!r.ok || r.accepted === false) app.toast(r.why || `${josa(nm, '이')} 거절했습니다.`, { ic: 'peace' }); done(r); };
    const C = app.cards.show({ title: '전쟁 끝내기', cls: 'bt-card bt-peace haspic', esc: () => done(null), body: [h('div.bt-ph', null, flag(app, foe, 44), h('div', null, h('h2', null, `${josa(nm, '과')}의 전쟁`), h('small', null, any ? '지금 끝낼 수 있습니다. 어떻게 끝낼까요?' : `아직 ${josa(nm, '이')} 끝내려 하지 않습니다.`))), warBar(app, w), list, any ? null : h('div.bt-help', null, ic('info', 20), h('p', null, '땅을 더 빼앗거나 적군을 이기면 마음이 바뀝니다.'))] });
    C.in.prepend(pic); C.foot.replaceWith(foot); C.foot = foot; paint(); requestAnimationFrame(draw);
  });
}
// ---------------------------------------------------------------- a war is over: what it changed
// who owned a land before the war's conquests: read from the record of every change of hands
function before(app, old) { const L = app.S.hist?.own || [], set = new Set([...(old.got || []), ...(old.lost || [])]), at = new Map(); let t = 1e9; for (let i = L.length - 3; i >= 0; i -= 3) if (set.has(L[i + 1]) && !at.has(L[i + 1])) { at.set(L[i + 1], i); } for (const p of old.got || []) if (at.has(p) && L[at.get(p) + 2] === app.me) t = Math.min(t, L[at.get(p)]); const was = new Map(); for (let i = 0; i < L.length; i += 3) if (L[i] < t) was.set(L[i + 1], L[i + 2]); const o0 = app.S.hist?.own0 || []; return p => !set.has(p) ? app.S.P[p].o : (old.lost || []).includes(p) ? app.me : (() => { const v = was.has(p) ? was.get(p) : o0[p]; return v === undefined || v === app.me ? old.foe : v; })(); }
const leaderOf = (app, old) => { const H = app.S.H; if (old.gen && H[old.gen]) return H[old.gen]; let b = null; for (const i in H) { const g = H[i]; if (g.nat === app.me && g.xpn > 0 && (!b || (g.fame || 0) > (b.fame || 0))) b = g; } return b; };
// who holds most of the land of a nation that is gone
function heirOf(app, foe) { const H = app.S.hist || {}, L = H.own || [], prev = new Map(), m = new Map(); (H.own0 || []).forEach((n, p) => { if (n === foe) prev.set(p, 1); }); for (let i = 0; i < L.length; i += 3) if (L[i + 2] === foe) prev.set(L[i + 1], 1); for (const p of prev.keys()) { const o = app.S.P[p]?.o; if (o >= 0 && o !== foe) m.set(o, (m.get(o) || 0) + 1); } let b = -1, v = 0; for (const [n, k] of m) if (k > v) { v = k; b = n; } return b; }
export function ended(app, old) {
  const { S, me } = app; if (!old || !old.me || me < 0) return Promise.resolve(null); const got = old.got || [], lost = old.lost || [], foe = old.foe, F = S.N[foe], nm = F ? app.nm(foe) : (old.d || [])[0] || '적', dead = F && !F.alive, bow = F?.alive && F.vas === me, bent = F && app.q.vas === foe, heir = dead && !got.length ? heirOf(app, foe) : -1, v = dead && (got.length || !lost.length && heir === me) || bow ? 1 : dead && !got.length ? 0 : bent ? -1 : Math.sign(got.length - lost.length);
  const title = `${josa(nm, '과')}의 전쟁${v > 0 ? '에서 이겼습니다' : v < 0 ? '에서 졌습니다' : '이 끝났습니다'}`, say = dead ? `${josa(nm, '은')} 사라졌고, ${got.length ? `땅 ${got.length}곳이 우리 것이 되었습니다.` : heir >= 0 && heir !== me ? `그 땅은 ${josa(app.nm(heir), '이')} 차지했습니다.` : '이제 우리를 위협하지 못합니다.'}` : bow ? `${josa(nm, '이')} 우리를 섬기게 되었습니다.${got.length ? ` 땅 ${got.length}곳도 얻었습니다.` : ''}` : bent ? `우리가 ${josa(nm, '을')} 섬기게 되었습니다.${lost.length ? ` 땅 ${lost.length}곳도 내주었습니다.` : ''}` : got.length && lost.length ? `땅 ${got.length}곳을 얻고 ${lost.length}곳을 잃었습니다.` : got.length ? `땅 ${got.length}곳을 얻었습니다. 이제 싸움이 멎었습니다.` : lost.length ? `땅 ${lost.length}곳을 잃었습니다. 잃은 땅은 뒷날 되찾을 수 있습니다.` : '땅은 그대로이고, 싸움만 멎었습니다.';
  const g = leaderOf(app, old), lands = [...new Set([...got, ...lost])].filter(p => p < app.DB.NP), focus = lands.length ? [...lands, ...lands.flatMap(p => app.DB.P[p].adj.map(a => a[0]).filter(r => r < app.DB.NP && S.P[r].o === me)).slice(0, 6)] : [app.q.cap, F?.alive ? F.cap : app.q.cap].filter(p => p >= 0), pic = h('div.pic.bt-map.bt-ba', { style: { '--ph': '210px' } }), yrs = S.year - old.y0 > 0 ? old.y1 - old.y0 : 0, rk = app.C.N[me]?.rank, r0 = old.rk; app.audio.sfx(v >= 0 ? 'victory' : 'defeat');
  return new Promise(done => {
    const end = () => { C.close(); done(true); }, fig = (l, v1, sub, t) => h('div', null, h('small', null, l), h('b', { cls: t || '' }, v1), sub ? h('em', null, sub) : null);
    const C = app.cards.show({ title, cls: 'bt-card bt-old haspic', esc: () => done(true), body: [h('div.cmeta', null, h('small', null, `${old.y0 === old.y1 ? yearText(old.y1) : `${yearText(old.y0)}부터 ${yearText(old.y1)}까지`} · ${old.n}`)), h('h2', null, title), h('p.txt', null, say),
      h('div.figs', null, fig(got.length || !lost.length ? '얻은 땅' : '잃은 땅', `${got.length || lost.length}곳`, got.length && lost.length ? `잃은 땅 ${lost.length}곳` : '', got.length ? 'good' : lost.length ? 'bad' : ''), fig('우리 손실', men(old.cas || 0)), fig('적의 손실', men(old.cas2 || 0))),
      h('div.bt-rows', null, lands.length ? row(got.length ? '얻은 땅' : '잃은 땅', places(app, got.length ? got : lost, 3), { ic: 'flag' }) : null, old.bat ? row('싸움', `${yrs > 0 ? `${yrs}년 동안 ` : ''}${old.bat}번`, { ic: 'swords' }) : null, rk ? row('나라의 순위', r0 && r0 !== rk ? `세계 ${r0}위에서 ${rk}위로` : `세계 ${rk}위`, { ic: 'score' }) : null, g ? row(g.n, g.kia ? '이 나라를 위해 전사' : '가장 이름난 장군', { pic: face(app, g, 34) }) : null)], foot: btn('지도로 돌아가기', end, { kind: 'main' }) });
    C.in.prepend(pic); requestAnimationFrame(() => { try { const near = new Set([me, foe]), hi = new Set(lands), cap = [app.q.cap], [A, B] = regionMap(app, { lands: around(app, focus, 24), w: pic.clientWidth || 340, hh: pic.clientHeight || 210, low: lands.length ? 46 : 0, names: [...lands, ...cap].slice(0, 9), views: [{ own: before(app, old), hi, near, cap: cap[0] }, { own: p => S.P[p].o, hi, near, cap: cap[0] }] }); if (!lands.length) { pic.append(B); return; } B.className = 'aft'; const lab = h('div.seg.bt-seg', { role: 'radiogroup', 'aria-label': '지도' }), set = k => { B.classList.toggle('on', k === 1); lab.replaceChildren(...['전쟁 전', '전쟁 뒤'].map((t, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(i === k), cls: i === k ? 'on' : '', click: () => set(i) }, t))); }; pic.append(A, B, lab); if (calm(app)) return set(1); set(0); const T = setTimeout(() => set(1), 900); C.stop.push(() => clearTimeout(T)); lab.addEventListener('click', () => clearTimeout(T), { capture: true }); } catch (e) { console.warn(e); pic.remove(); } });
  });
}
