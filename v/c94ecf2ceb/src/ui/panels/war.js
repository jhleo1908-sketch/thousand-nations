// The door of war: what can be taken now, how a war stands, what threatens us, how strong we are. Everything here leads to the map in one touch (docs/WAR.md, section 8).
import { won, h, ic, btn, bar, sec, row, card, chip, figs, fold, lead, seg, tabs, note } from '../dom.js'; import { flag, colorOf } from '../look.js'; import { versusSay } from '../words.js'; import { townPic } from './province.js'; import { armyTab } from './army.js'; import { course, bargain, diplo } from './diplo.js';
import { num, josa, clamp } from '../../core/util.js'; import * as con from '../../engine/conquest.js'; import { warsOf } from '../../engine/diplomacy.js'; import { corpsLimit } from '../../engine/military.js'; import { atWar, overlord } from '../../engine/core.js'; import { RESOURCES } from '../../data/rules.js';
const M = con.menText, pct = v => `${Math.round(clamp(v, 0, 1) * 100)}%`, sure = P => P.win >= 1 || P.word === '확실', odds = P => sure(P) ? P.word : `${P.word} ${Math.min(99, Math.round(P.win * 100))}%`;
const idleOf = app => { const used = new Set(con.opsOf(app.G, app.me).flatMap(o => o.cs)); return app.c.corps.map(i => app.S.K[i]).filter(c => c && c.k === 'land' && !used.has(c.id)); };
export const oddsTag = (P, cls = '') => h('span.wodds', { cls: `t-${P.tone} ${cls}` }, h('b', null, P.word), sure(P) ? null : h('i', null, pct(Math.min(.99, P.win))), h('em', { style: { '--v': pct(P.win) } }));

// ---------------------------------------------------------------- the search for lands worth taking: a small piece of work between two pictures, thrown away when the game has changed
const sign = app => { const { S, me, q } = app; return [S.turn, me, app.c.provs.length, app.C.N[me].enemies.size, app.c.corps.map(i => { const c = S.K[i]; return c ? `${c.id}:${c.at}:${c.u.length}` : ''; }).join(), con.opsOf(app.G, me).map(o => o.id + o.st).join(), q.spoil ?? 1].join('|'); };
const nextTick = f => { let done = false; const go = () => { if (!done) { done = true; f(); } }; requestAnimationFrame(go); setTimeout(go, 60); };
// runs a generator in slices of a few milliseconds; ok() false: give up
function slices(gen, ok) { return new Promise(res => { const step = () => { if (!ok()) return res(null); const t0 = performance.now(); try { for (;;) { const r = gen.next(); if (r.done) return res(r.value || []); if (performance.now() - t0 > 6) break; } } catch (e) { console.error(e); return res([]); } nextTick(step); }; nextTick(step); }); }
let hunt = null;
// { L: lands or null while searching, dare: the least bad one when nothing is worth it }
export function aimsOf(app) {
  const key = sign(app), A = (app.war.aims || []).filter(t => t.p >= 0 && app.S.P[t.p].o !== app.me && !con.opAt(app.G, app.me, t.p)); if (A.length) return { L: A.slice(0, 3) }; if (hunt?.key === key && hunt.G === app.G) return hunt;
  const H = hunt = { key, G: app.G, L: null, dare: null }, ok = () => hunt === H && app.G === H.G && app.mode === 'play' && !app.war.aims?.length && sign(app) === key; /* the map looks for the same lands: its answer comes first */ (async () => { await new Promise(r => setTimeout(r, 700)); if (!ok()) { if (hunt === H) hunt = null; return; } const L = await slices(con.targetsIn(app.G, app.me, 3), ok); if (!L) { if (hunt === H) hunt = null; return; } if (!L.length) { const D = await slices(con.targetsIn(app.G, app.me, 1, { min: .2 }), ok); H.dare = D?.[0] || null; } H.L = L; if (app.cur && (app.cur.name === 'war' || app.cur.name === 'army')) app.draw(); })(); return H;
}
// the best land of one nation: opens the sheet of the conquest there
let asking = 0;
export async function aimAt(app, n) {
  const id = ++asking, key = sign(app), ok = () => id === asking && app.mode === 'play' && sign(app) === key; let L = await slices(con.targetsIn(app.G, app.me, 1, { foe: n }), ok); if (L && !L.length) L = await slices(con.targetsIn(app.G, app.me, 1, { foe: n, min: .05, all: 1 }), ok); if (!ok()) return;
  const cap = app.S.N[n]?.cap, near = L?.[0]?.p ?? app.C.N[n]?.provs.filter(p => app.S.seen[p] > 0 && app.DB.P[p].adj.some(([r]) => app.S.P[r].o === app.me))[0] ?? cap; if (!(near >= 0)) return; toMap(app, near);
}
const toMap = (app, p) => { app.close(); app.war.sheet(p, { fly: true }); };

// ---------------------------------------------------------------- the end of a war: the card of ui/battle.js, the older bargaining table until it is there
let B; const battle = () => B ? Promise.resolve(B) : import('../battle.js').then(m => B = m, () => null);
export async function endWar(app, foe) { const m = await battle(); if (m?.peace) return m.peace(app, foe); app.open('bargain', { n: foe }); }
export function peace(app, a) { if (!B?.peace && a.old) return bargain(app, a); setTimeout(() => endWar(app, a.n)); return null; }

// ---------------------------------------------------------------- pieces
const RES = (L, y) => L.filter(k => RESOURCES[k]?.from <= y).slice(0, 2).map(k => h('span', null, ic('r_' + k, 15), RESOURCES[k].ko));
const gain = (P, y) => { const z = P.prize; if (!z) return null; return h('span.wgain', null, z.cap ? h('span.crown', null, ic('capital', 15), '수도') : null, z.wonder?.length ? h('span.crown', null, ic('wonder', 15), '불가사의') : null, z.gold >= 1 ? h('span', null, ic('gold', 15), won.n(z.gold)) : null, h('span', null, ic('pop', 15), num(z.pop * 1000)), RES(z.res || [], y)); };
const whose = (app, P) => P.owner < 0 ? '주인 없는 땅' : `${app.nm(P.owner)}의 ${P.prize?.cap ? '수도' : '땅'}`, when = P => P.turns.all > 0 ? `약 ${P.turns.all}턴` : '이번 턴';
function aimCard(app, { p, P }, big) {
  const hv = con.heavy(P), k = hv ? 1 / Math.max(.01, P.against.ratio) : 0, x = hv ? { ...P, tone: 'even' } : P; big = big && !hv;
  return h('button.waim', { type: 'button', cls: (big ? 'big' : '') + (hv ? ' heavy' : ''), 'aria-label': `${app.city(p)}, ${whose(app, P)}, ${odds(P)}${hv ? ', 뒤에 큰 전쟁이 따릅니다' : ''}`, click: () => toMap(app, p) }, h('span.wpic', null, townPic(app, p, big ? 362 : 84, big ? 128 : 74, big ? { fluid: true } : {}), P.owner >= 0 ? flag(app, P.owner, big ? 38 : 27) : null),
    h('span.wim', null, h('b', null, app.city(p)), h('small', null, `${whose(app, P)} · ${when(P)}`), hv ? h('small.wpeace', null, `뒤에 큰 전쟁이 따릅니다${k > 1.2 ? `. 적의 힘이 ${k < 10 ? num(k, 1) : Math.min(99, Math.round(k))}배입니다` : ''}`) : P.state === 'peace' ? h('small.wpeace', null, '선전포고를 해야 합니다') : null, gain(P, app.S.year)), oddsTag(x));
}
// no land can be won yet: the one thing that opens the way, with how far we are
function goalCard(app) { const g = app.war.aimSay?.(); if (!g) return note('지금 군대로는 이길 만한 땅이 없습니다. 군대를 모으면 길이 열립니다.'); return h('div.box.wgoal', null, h('div.whead', null, g.k === 'lord' ? flag(app, g.n, 44) : h('span.pill', null, ic(g.k === 'pop' ? 'pop' : g.k === 'land' ? 'army' : 'clock', 25)), h('span.wim', null, h('b', null, g.t), h('small', null, g.x))), g.need ? [bar(Math.max(.02, Math.min(1, g.v)) * 100, { max: 100 }), h('p.wtally', null, h('span', null, '지금 ', h('b', null, g.have)), h('span.wcap', null, '목표 ', h('b', null, g.need)))] : null); }
function aims(app, A, title) {
  if (!A.L) return sec(title, {}, h('div.wwait', { role: 'status' }, h('i'), h('span', null, '얻을 만한 땅을 살피고 있습니다.')));
  if (A.L.length) return sec(title, {}, h('div.list', null, ...A.L.map((t, i) => aimCard(app, t, i === 0))));
  return sec(app.war.goal ? '첫 정복까지' : title, {}, goalCard(app), A.dare && !app.war.goal ? h('div.list', null, aimCard(app, A.dare)) : null);
}
// two numbers of men as one bar, ours at the left
const scales = (app, a, b, foe, name, us = '우리') => h('div.wmen', null, h('div', null, h('span', null, us + ' ', h('b', null, M(a))), h('span', null, `${name} `, h('b', null, M(b)))), h('i', { role: 'img', 'aria-label': `${us} ${M(a)}, ${name} ${M(b)}`, style: { '--v': pct(a / Math.max(.001, a + b)), '--f': atWar(app.G, app.me, foe) ? '#ee7f6d' : '#b3bacb' } }));
// the lands of the enemy, one little field each: gold those that are ours now
function lands(app, W) {
  const n = W.was, got = W.took.length, cap = W.cap.st !== 'fell' && W.cap.p >= 0; if (n > 18) return bar(got, { max: n, c: 'var(--gold)' });
  return h('div.wlands', { role: 'img', 'aria-label': `얻은 땅 ${got}곳, 남은 땅 ${W.left}곳`, style: { '--f': colorOf(app, W.foe) } }, ...Array.from({ length: n }, (_, i) => { const c = cap && i === n - 1; return h('i', { cls: (i < got ? 'got' : '') + (c ? ' cap' : '') }, c ? ic('capital', 13) : null); }));
}
const state = W => W.broken ? ['적은 더 싸울 힘이 없습니다.', 'good'] : W.sc > 40 ? ['우리가 크게 앞섭니다.', 'good'] : W.sc > 8 ? ['우리가 앞섭니다.', 'good'] : W.sc < -40 ? ['우리가 크게 밀립니다.', 'bad'] : W.sc < -8 ? ['우리가 밀립니다.', 'bad'] : W.men[0] > 2 * W.men[1] ? ['병력은 우리가 크게 앞섭니다.', 'good'] : W.men[1] > 2 * W.men[0] ? ['병력은 적이 크게 앞섭니다.', 'bad'] : ['어느 쪽도 앞서지 못했습니다.', ''];
const capSay = (app, W) => W.cap.p < 0 ? '' : W.cap.st === 'fell' ? '수도를 빼앗았습니다' : W.cap.st === 'siege' ? '수도를 포위했습니다' : `수도 ${app.city(W.cap.p)}`;
const way = (app, foe) => { const E = con.endings(app.G, app.me, foe), all = E.find(e => e.k === 'all' && e.ok), more = E.find(e => (e.k === 'more' || e.k === 'vassal') && e.ok), keep = E.find(e => e.k === 'keep' && e.ok); return !E.length ? null : all ? { all: 1, say: '남은 땅까지 모두 합칠 수 있습니다.' } : more ? { say: '더 받아 내고 끝낼 수 있습니다.' } : keep ? { say: '지금이면 상대도 받아들입니다.' } : { no: 1, say: '상대는 아직 그만둘 뜻이 없습니다.' }; };
export function foeCard(app, w, o = {}) {
  const W = con.warSum(app.G, app.me, w), [say, tone] = state(W), civil = w.goal.k === 'civil', E = civil ? null : way(app, W.foe), cur = W.drive || 'self', D = con.DRIVES, head1 = W.side === 'a' ? w.goal.by : w.goal.vs, helper = !W.lead && !civil && head1 >= 0 && head1 !== app.me && app.S.N[head1]?.alive, others = W.foes.filter(n => n !== W.foe);
  const set = v => { if (v === cur) return; const c = { t: 'drive', foe: W.foe, v: v === 'self' ? '' : v, ask: 1 }; if (v === 'push') app.close(); app.do(c, { say: v === 'self' ? '이제 직접 지휘합니다.' : `${D[v].ko}. ${D[v].d}`, ic: { push: 'push', hold: 'shield', back: 'retreat' }[v] || 'swords' }); };
  const head = [flag(app, W.foe, 50), h('span.wim', null, h('b', null, app.nm(W.foe)), h('small', null, h('span', { cls: tone }, say))), others.length ? h('span.wmore', null, ...others.slice(0, 3).map(n => flag(app, n, 24)), others.length > 3 ? `+${others.length - 3}` : null) : null];
  return h('div.box.wfoe', { cls: E?.all || W.broken ? 'won' : '' }, o.flat ? h('div.whead', null, ...head) : h('button.whead', { type: 'button', 'aria-label': `${app.nm(W.foe)}, 전황 자세히`, click: () => app.open('war', { id: w.id }) }, ...head, ic('cr', 15, 'go')),
    lands(app, W), h('p.wtally', null, h('span', null, '얻은 땅 ', h('b', null, W.took.length)), h('span', null, '남은 땅 ', h('b', null, W.left)), W.lost.length ? h('button.bad', { type: 'button', click: () => toMap(app, W.lost[0]) }, '잃은 땅 ', h('b', null, W.lost.length)) : null, W.cap.p >= 0 ? h('span.wcap', null, capSay(app, W)) : null), o.small ? null : scales(app, W.men[0], W.men[1], W.foe, W.foes.length > 1 ? '적의 편' : '적', (W.side === 'a' ? w.a : w.d).length > 1 ? '우리 편' : '우리'),
    o.small ? null : h('div.wdrive', null, seg([['self', '직접'], ['push', D.push.ko], ['hold', D.hold.ko], ['back', D.back.ko]], cur, set), h('small', null, cur === 'self' ? '칠 땅을 하나씩 직접 고릅니다.' : D[cur].d)),
    helper && !o.small ? note(`이 전쟁은 ${josa(app.nm(head1), '이')} 이끌고 끝냅니다. 우리 군대가 얻은 땅은 우리 땅이 됩니다.`) : null, o.small || o.foot || o.flat && !civil || helper && E?.no ? null : civil ? note('내전은 한쪽이 무너져야 끝납니다.') : h('div.btns', null, btn('전쟁 끝내기', () => endWar(app, W.foe), { ic: 'peace', cls: E?.all ? 'gold' : '', sub: E?.say })));
}
const ST = { siege: 'siege', halt: 'wait', go: 'swords' };
function opCard(app, op) {
  const { G, me, S } = app, I = con.opInfo(G, me, op), T = op.st === 'siege' ? con.stormInfo(G, me, op) : null, idle = idleOf(app).filter(c => c.mp > 0 && c.org > 25).sort((a, b) => app.DB.dist(a.at, op.p) - app.DB.dist(b.at, op.p)), top = idle[0], act = f => { app.close(); app.focus(op.p); f(); };
  const more = () => app.do({ t: 'more', op: op.id, cs: [top.id] }, { say: `${josa(top.n, '을')} ${app.city(op.p)}에 더 보냅니다.`, ic: 'move' }), from = I.prog, to = T?.ok ? T.to : from, F = S.P[op.p].c >= 0 ? S.P[op.p].c : S.P[op.p].o;
  return h('div.box.wop', { cls: op.st }, h('button.whead', { type: 'button', 'aria-label': `${I.title}, 지도에서 보기`, click: () => { app.close(); app.focus(op.p); } }, h('span.pill', null, ic(op.st === 'halt' ? 'pause' : ST[op.st], 25)), h('span.wim', null, h('b', null, I.title), h('small', { cls: op.st === 'halt' ? 'warn' : '' }, I.say)), op.st === 'siege' || op.k === 'tame' ? h('b.wpct', null, pct(from)) : oddsTag(I), ic('cr', 15, 'go')),
    op.st === 'siege' || op.k === 'tame' ? h('div.wsiege', { role: 'img', 'aria-label': `${pct(from)} 무너짐`, style: { '--a': pct(from), '--b': pct(to) } }, h('i'), h('u')) : null,
    T?.ok ? h('p.wsay', null, `강습하면 ${pct(from)}에서 ${T.falls === 1 ? '바로 무너집니다' : `${pct(to)}까지 무너집니다`}. 병사 약 ${josa(M(T.loss), '을')} 잃습니다.`) : null,
    h('div.wbtns', null, op.st === 'siege' ? btn('강습', () => act(() => app.do({ t: 'storm', op: op.id })), { off: T?.ok ? '' : T?.why, ic: 'assault', cls: 'sm' }) : op.st === 'halt' ? btn('계속', () => act(() => app.do({ t: 'push', op: op.id, ask: 1 })), { off: !I.now ? '이번 턴에는 더 칠 수 없습니다.' : I.win < .2 ? '지금 다시 치면 거의 집니다. 군대를 더 모으세요.' : '', ic: 'push', cls: 'sm' }) : null, btn('더 보내기', more, { off: top ? '' : '쉬는 부대가 없습니다. 군대를 모으면 보낼 수 있습니다.', cls: 'sm', ic: 'plus' }), btn('그만두기', () => app.do({ t: 'halt', op: op.id }, { say: '진격을 멈췄습니다. 부대는 제자리에 남습니다.', ic: 'pause' }), { cls: 'sm' })));
}
const onMap = (app, p, f) => { app.close(); app.focus(p); f?.(); };
export function dangerCard(app, d, first) {
  const a = app.war.aid(d); /* first: the main button below does it */
  return h('div.box.wdanger', null, h('button.whead', { type: 'button', click: () => onMap(app, d.p) }, h('span.pill', null, ic('warn', 25)), h('span.wim', null, h('b', null, `${josa(app.city(d.p), '이')} 위험합니다`), h('small', null, `${app.nm(d.foe)} ${M(d.men)} · ${d.bare ? '지키는 군대가 없습니다' : `지킬 가능성 ${pct(d.win)}`}`)), ic('cr', 15, 'go')),
    !a || d.help?.leaves?.length ? h('p.wsay', null, a ? a.say : app.war.helpless(d.p)) : null, a && !first ? h('div.btns', null, btn(a.label, () => onMap(app, d.p, a.fn), { ic: 'shield', sub: a.sub })) : null);
}
// one entry for each land, the most serious one first
export const dangersOf = app => app.war.dangers?.length ? app.war.dangers : app.C.N[app.me].enemies.size ? con.dangers(app.G, app.me, 99) : [];
const isLoud = d => d.loud ?? d.win < .6;

const price = r => r.ok ? [h('span', null, `+${M(r.men)}`), h('span', null, won.b(r.gold))] : /돈이/.test(r.why) ? '돈 부족' : /자재/.test(r.why) ? '자재 부족' : /인력|사람/.test(r.why) ? '사람 부족' : /가득/.test(r.why) ? '부대가 가득 참' : '지금은 안 됨';
// ---------------------------------------------------------------- our strength and what would raise it
function strength(app, foe, main) { /* main: the button below already calls the men */
  const { G, S, C, me, q } = app, L = app.c.corps.map(i => S.K[i]).filter(c => c && c.k === 'land'), idle = idleOf(app).length, lim = corpsLimit(G, me), a = con.musterInfo(G, me, -1, 3), b = con.musterInfo(G, me, -1, 2, 'hire'), W = con.hiredWord(G);
  const near = foe >= 0 ? foe : [...C.N[me].border.keys()].filter(n => S.N[n]?.alive && overlord(G, n) !== me).sort((x, y) => C.N[y].mil - C.N[x].mil)[0], all = con.forceOf(G, me), raise = kind => app.do({ t: 'muster', ...(kind ? { kind } : {}) }, { say: r => `${josa(M(r.men), '이')} 모였습니다.`, ic: kind ? 'hire' : 'horn' });
  const say = a.ok ? `${josa('군대', '을')} 모으면 병력이 ${josa(M(all + a.men), '이')} 됩니다.${a.mat >= 1 ? ` 자재 ${num(a.mat)}도 듭니다.` : ''}` : b.ok ? `${a.why} 대신 ${josa(W, '을')} 부를 수 있습니다. 값은 비싸지만 인력을 쓰지 않습니다.` : `${a.why} ${/돈이/.test(a.why) ? '돈이 쌓이면 다시 모을 수 있습니다.' : /인력|사람/.test(a.why) ? `밭과 ${josa(con.campOf(G), '을')} 늘리면 병사로 나설 사람이 많아집니다.` : ''}`;
  return sec('우리의 힘', {}, h('div.box.wforce', null, near !== undefined && near >= 0 ? [scales(app, all, con.forceOf(G, near), near, foe >= 0 ? '적' : app.nm(near)), q.arm && all > 0 && C.N[near].mil > 0 ? h('p.wsay', null, `장비까지 치면 우리가 ${versusSay(C.N[me].mil, C.N[near].mil)}.`) : null] : h('div.wmen', null, h('div', null, h('span', null, '병력 ', h('b', null, M(all))))),
    h('p.wsay', null, L.length ? `${idle === L.length ? L.length > 1 ? `부대 ${L.length}개가 모두 쉬며` : '부대 하나가 쉬며' : idle ? `부대 ${L.length}개 가운데 ${idle}개가 쉬며` : '부대가 모두 싸우러 나가 있습니다.'}${idle ? ' 나라를 지킵니다.' : ''} ${L.length >= lim ? '부대를 더 거느릴 수는 없습니다.' : `${lim}개까지 거느릴 수 있습니다.`}` : '아직 부대가 없습니다.'),
    main ? null : h('div.btns', null, a.ok || !b.ok ? btn('군대 모으기', () => raise(''), { off: a.ok ? '' : a.why, sub: price(a) }) : btn(`${W} 모으기`, () => raise('hire'), { sub: price(b) })), h('p.wsay', null, say), null));
}
// ---------------------------------------------------------------- the fear of the neighbours: where it stands, what comes next, how it is calmed
const STEPS = ['조용함', '수군거림', '대동맹', '전쟁'];
function fear(app) {
  const { G, S, me, q } = app, f = q.fear || 0, l = S.lg, st = l ? l.st : 0, L = con.wary(G, me, 6).sort((a, b) => b.in - a.in), F = con.FEAR, mates = l ? l.m : [], names = mates.slice(0, 2).map(n => app.nm(n)).join(', ') + (mates.length > 2 ? ` 등 ${mates.length}나라` : ''), part = st === 0 ? f / F.warn : st === 1 ? (f - 26) / (F.join - 26) : st === 2 ? (f - 32) / (F.war - 32) : 1;
  const say = st === 3 ? '대동맹과 싸우고 있습니다. 하나씩 물리치거나 화해하면 무너집니다.' : st === 2 ? `${josa(names, '이')} 대동맹을 맺었습니다. 하나를 치면 모두가 나섭니다.${l.due ? ' 다음 턴에 쳐들어올 수 있습니다.' : ' 두려움이 더 커지면 먼저 쳐들어옵니다.'}` : st === 1 ? `${josa(names, '이')} 우리에 맞서 손을 잡으려 합니다. 이대로 더 빼앗으면 대동맹이 됩니다.` : f >= F.warn * .55 ? '땅을 더 빼앗으면 이웃들이 우리에 맞서 손을 잡기 시작합니다.' : '아직 조용합니다. 땅을 힘으로 빼앗을 때마다 이웃들이 조금씩 두려워합니다.';
  const body = () => h('div.wfear', { cls: 's' + st }, h('div.wsteps', { role: 'img', 'aria-label': `네 단계 가운데 ${STEPS[st]}` }, ...STEPS.map((t, i) => h('span', { cls: i === st ? 'on' : i < st ? 'past' : '' }, h('i', { style: { '--v': pct(i < st ? 1 : i === st ? Math.max(.06, part) : 0) } }), t))), h('p.wsay', null, say),
    f > 8 || st ? h('p.wsay.how', null, ic('peace', 18), h('span', null, '한동안 빼앗지 않으면 저절로 가라앉습니다. 선물과 불가침 조약은 바로 도움이 됩니다.')) : null, ...L.slice(0, st ? 5 : 3).map(x => row(app.nm(x.n), h('span', { cls: x.v >= 55 ? 'bad' : x.v >= 38 ? 'warn' : '' }, x.word), { pic: flag(app, x.n, 34), sub: x.in ? '대동맹에 함께함' : x.pw > 1.25 ? '우리보다 강한 나라' : x.pw > .75 ? '우리와 비슷한 나라' : '우리보다 약한 나라', click: () => app.open('state', { n: x.n }) })));
  return st || f >= 15 ? sec('이웃의 두려움', {}, h('div.box', null, body())) : fold(app, 'w_fear', '이웃의 두려움', body, { ic: 'eye', right: STEPS[0] });
}
const MILD = ['heart', 'stab', 'plunder'];
const spoil = app => { const v = con.spoilOf(app.G, app.me), X = con.SPOILS[v]; return sec('얻은 땅 다루기', {}, h('div.box.wspoil', null, seg(con.SPOILS.map((s, i) => [i, s.ko]), v, i => i !== v && app.do({ t: 'spoil', v: i }, { say: `앞으로 얻는 땅은 '${con.SPOILS[i].ko}'${['', '으로', '로'][i]} 다룹니다.`, ic: MILD[i] })), h('p.wsay', null, X.d))); };

// ---------------------------------------------------------------- the door
function main(app) {
  const { G, S, me } = app, O = con.opsOf(G, me), sums = new Map(warsOf(G, me).map(w => [w, con.warSum(G, me, w)])), W = [...sums].map(([w, s]) => [w, (s.broken ? 40 : 0) + s.lost.length * 3 + s.took.length * 2 + s.men[1] / Math.max(1, s.men[0]) + (O.some(o => s.foes.includes(S.P[o.p].o)) ? 4 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]), D = dangersOf(app), loud = D.filter(isLoud), d0 = loud[0], a0 = d0 && app.war.aid(d0), A = aimsOf(app), foe = W.length ? sums.get(W[0]).foe : -1, L = app.c.corps.length;
  /* the order of the one main button: danger, the end of a war that is won, land of ours that was taken, the running war, and only then a new war. A war that is far too great never stands there */
  const on = new Set(O.map(o => o.p)), back = [...new Set(W.flatMap(w => sums.get(w).lost))].filter(p => !on.has(p)).sort((a, b) => S.P[b].pop - S.P[a].pop).slice(0, 4).map(p => ({ p, P: con.plan(G, me, p) })).filter(x => x.P.ok && x.P.win >= .45).sort((a, b) => b.P.win - a.P.win)[0], T = A.L?.find(t => t.P.state !== 'peace' && t.P.state !== 'empty') || A.L?.find(t => !con.heavy(t.P)), full = W.map(w => [w, w.goal.k === 'civil' ? null : way(app, sums.get(w).foe)]).find(x => x[1]?.all), a = con.musterInfo(G, me, -1, 3), hire = a.ok ? null : con.musterInfo(G, me, -1, 2, 'hire'), rest = D.filter(d => !loud.slice(0, 2).includes(d));
  const say = d0 ? d0.help ? '적이 우리 땅으로 다가오고 있습니다. 먼저 막으세요.' : '적이 다가오고 있지만 제때 닿을 부대가 없습니다.' : !L ? '아직 군대가 없습니다. 군대를 모으는 것이 먼저입니다.' : app.q.auto.mil ? '대장군이 군대를 이끌고 있습니다. 직접 칠 땅을 골라도 됩니다.' : O.length ? `${O.length > 1 ? `군대가 ${O.length}곳으로 나가 있습니다.` : `군대가 ${{ siege: `${josa(app.city(O[0].p), '을')} 포위하고 있습니다`, halt: `${app.city(O[0].p)} 가는 길에 멈춰 있습니다` }[O[0].st] || `${josa(app.city(O[0].p), '으로')} 나아가고 있습니다`}.`}` : back ? `빼앗긴 ${josa(app.city(back.p), '을')} 되찾을 수 있습니다.` : T ? `지금은 ${josa(app.city(T.p), '을')} 노리기 좋습니다.` : W.length ? '다음에 칠 땅을 고르세요.' : A.L?.length ? '얻기 쉬운 땅은 있지만 뒤에 큰 전쟁이 따릅니다. 군대부터 키우는 편이 낫습니다.' : A.L && app.war.goal ? '지금은 힘을 기를 때입니다.' : '칠 땅을 고르면 군대가 알아서 움직입니다.';
  const raise = (x, kind) => btn(kind ? `${con.hiredWord(G)} 모으기` : '군대 모으기', () => app.do({ t: 'muster', ...(kind ? { kind } : {}) }, { say: r => `${josa(M(r.men), '이')} 모였습니다.`, ic: kind ? 'hire' : 'horn' }), { kind: 'main', ic: kind ? 'hire' : 'horn', sub: `+${M(x.men)} · ${won(x.gold)}` });
  const foot = a0 || full || back || T || !A.L ? '' : a.ok || hire?.ok ? 'raise' : 'build';
  return { body: [lead(say), loud.length ? h('div.list.wgap', null, ...loud.slice(0, 2).map((d, i) => dangerCard(app, d, i === 0))) : null, rest.length ? h('div.wgap', null, fold(app, 'w_danger', loud.length ? '다른 위험한 땅' : '적이 닿을 수 있는 땅', () => h('div', null, ...rest.slice(0, 40).map(d => row(app.city(d.p), d.bare ? '빈 땅' : pct(d.win), { pic: flag(app, d.foe, 32), sub: `${app.nm(d.foe)} ${M(d.men)}`, click: () => { app.close(); app.war.sheet(d.p, { fly: true }); } }))), { ic: 'warn', right: `${rest.length}곳` })) : null, W.length ? h('div.list.wgap', null, ...W.map((w, i) => foeCard(app, w, { small: i > 0, foot: !a0 && full?.[0] === w /* the button at the bottom says it */ }))) : null, O.length ? sec('진격 중', {}, h('div.list', null, ...O.map(o => opCard(app, o)))) : null, aims(app, A, W.length ? '다음에 얻을 땅' : '얻을 만한 땅'), strength(app, foe, foot === 'raise'), spoil(app), fear(app)],
    foot: a0 ? btn(d0.help ? `${app.city(d0.p)} 방어` : a0.label, () => onMap(app, d0.p, a0.fn), { kind: 'main', ic: a0.tag === '평화' ? 'peace' : d0.help ? 'shield' : 'horn', sub: a0.sub }) : full ? btn(`${josa(app.nm(sums.get(full[0]).foe), '을')} 모두 합치기`, () => endWar(app, sums.get(full[0]).foe), { kind: 'main', ic: 'peace' }) : back ? btn(`${app.city(back.p)} 되찾기`, () => toMap(app, back.p), { kind: 'main', ic: 'swords', sub: odds(back.P) }) : T ? btn(`${josa(app.city(T.p), '으로')} 진격`, () => toMap(app, T.p), { kind: 'main', ic: 'swords', sub: T.P.state === 'peace' ? `선전포고 · ${odds(T.P)}` : odds(T.P) }) : foot === 'raise' ? a.ok ? raise(a) : raise(hire, 'hire') : foot && /인력|사람/.test(a.why) ? btn(`밭과 ${con.campOf(G)} 짓기`, () => app.open('build', {}), { kind: 'main' }) : null };
}
const PARTS = new Set(['land', 'sea', 'front', 'nuke', 'corps']);
function door(app, a, def) {
  if (app.me < 0 || !app.q?.alive) return diplo(app, { tab: 'war' }); if (a.id !== undefined) { const w = app.S.W.find(w => w.id === a.id), mine = w && con.sideIn(w, app.me); return course(app, a, mine ? foeCard(app, w, { flat: 1 }) : null); }
  const tab = PARTS.has(a.tab) ? 'army' : a.tab || def, D = dangersOf(app).filter(isLoud).length, X = tab === 'army' ? armyTab(app, { ...a, part: PARTS.has(a.tab) ? a.tab : a.part }, part => app.set$({ tab: 'army', part, all: 0 })) : main(app), foes = warsOf(app.G, app.me).length;
  return { title: '전쟁', sub: X.sub || (foes ? `${foes > 1 ? `${foes}개의 전쟁을` : '전쟁을'} 치르고 있습니다` : '지금은 평화롭습니다'), pic: h('span.pill', null, ic('swords', 27)), size: 'full', tabs: tabs([['war', '전쟁', D || ''], ['army', '부대']], tab, k => app.tab(k)), body: X.body, foot: X.foot };
}
export const war = (app, a) => door(app, a, 'war');
export const army = (app, a) => door(app, a, 'army');

// ---------------------------------------------------------------- one land: the forecast in a line and the way to the sheet, for the panel of a province
export function forecast(app, p) {
  if (app.me < 0 || !app.q?.alive || !app.war.wants(p) || app.S.P[p].co?.n === app.me) return null; let P; try { P = con.plan(app.G, app.me, p); } catch (e) { console.error(e); return null; } if (P.state === 'bloc' || P.state === 'mine' || P.state === 'empty' && !P.ok) return null; const back = P.state === 'back';
  if (P.state === 'going' && P.op) return h('div.box.wfore', null, h('div.whead', null, h('span.wim', null, h('b', null, app.S.P[p].sg?.by === app.me ? '정복이 이어지고 있습니다' : '군대가 가고 있습니다'), h('small', null, con.opInfo(app.G, app.me, P.op.p !== undefined ? P.op : con.opAt(app.G, app.me, p)).say))), h('div.btns', null, btn('진격 살펴보기', () => toMap(app, p), { ic: 'swords' })));
  return h('div.box.wfore', null, h('div.whead', null, h('span.wim', null, h('b', null, !P.ok ? '아직은 정복하기 어렵습니다' : con.heavy(P) ? '얻기는 쉽지만 뒤에 큰 전쟁이 따릅니다' : back ? '되찾을 수 있는 땅' : P.state === 'empty' ? '부대로 차지하기' : '정복할 수 있을까요'), h('small', null, P.ok ? `병사 ${M(P.menA)} · ${when(P)}${P.loss?.[0] >= .05 ? ` · 손실 약 ${M(P.loss[0])}` : ' · 손실 거의 없음'}` : P.why)), P.ok || P.win > 0 ? oddsTag(P) : null), h('div.btns', null, btn(!P.ok ? '방법 보기' : back ? '되찾기' : P.state === 'empty' ? '차지하기' : '이 땅 정복', () => toMap(app, p), { kind: P.state === 'empty' || !P.ok || con.heavy(P) ? 'plain' : 'main', ic: 'swords', sub: !P.ok ? P.fix?.label : P.state === 'peace' ? '선전포고가 필요합니다' : null })));
}
// one of our lands an enemy can reach
export function threat(app, p) { if (app.me < 0 || !app.q?.alive || !app.C.N[app.me].enemies.size) return null; const d = dangersOf(app).find(d => d.p === p); return d ? dangerCard(app, d) : null; }
export const settling = (app, p) => { const x = app.S.P[p], left = x.nw === undefined || x.o !== app.me ? 0 : 3 - (app.S.turn - x.nw); return left > 0 ? h('div.box.wsettle', null, h('span.pill', null, ic('growth', 24)), h('span.wim', null, h('b', null, '자리 잡는 중입니다'), h('small', null, `새로 얻은 땅입니다. ${left}턴이 지나면 이곳에서도 군대를 모을 수 있습니다.`))) : null; };
void card; void chip; void figs;
