// Names and titles: nations change their name with the times, rulers have titles that fit culture and regime, people get names from their culture's pool.
import { CULTURES, NATION_BASE } from '../data/canon.js';
import { pick, rnd, chance, josa } from '../core/util.js';
import { regime } from './core.js';

// ---------------------------------------------------------------- nations
// DB.nations[key].nm = [[year, name], ...]; nmr = {regime: name} replaces it from 1750 on
export function nationName(G, n, year = G.S.year) {
  const q = G.S.N[n]; if (!q) return '주인 없는 땅'; if (q.nm) return q.nm; const d = G.DB.nations[q.k]; if (!d) return q.k; if (d.nmr && year >= 1750) { const r = regime(G, n); if (d.nmr[r]) return d.nmr[r]; }
  let r = d.ko; if (d.nm) for (const [y, s] of d.nm) if (y <= year) r = s; return r;
}
// ---------------------------------------------------------------- the words of a court are not those of a modern state
const NOW = { 조정: '정부', 신하: '참모', 칙령: '행정 명령', 벼슬: '공직', 백성: '국민', 귀족: '유력 가문', 즉위: '취임', 대장군: '국방 책임자', 재상: '수석 장관' }, PART = { 을: '을', 를: '을', 이: '이', 가: '이', 은: '은', 는: '은', 과: '과', 와: '과', 으로: '으로', 로: '으로' };
const COURT = /(조정(?![하합할해한되됩])|신하|칙령|벼슬|백성|귀족|즉위|대장군|재상(?!영))(으로|[을를이가은는과와로](?![가-힣]))?/g;
export const isModern = (G, n = G.S.me) => G.S.year >= 1950 || G.S.year >= 1800 && ['rep', 'dem', 'com', 'mil', 'fas', 'tech', 'fed'].includes(n >= 0 ? regime(G, n) : '');
export const today = (G, s, n) => typeof s === 'string' && isModern(G, n) ? s.replace(COURT, (_, w, p) => p ? josa(NOW[w], PART[p]) : NOW[w]) : s;
// ---------------------------------------------------------------- titles
const TITLE = { tribe: '족장', king: '왕', emp: '황제', khan: '칸', rep: '집정관', dem: '대통령', mil: '군사평의회 의장', fas: '영도자', com: '주석', tech: '최고위원', fed: '연방 의장' };
const FEM = { 왕: '여왕', 국왕: '여왕', 황제: '여제', 대공: '여대공', 공작: '여공작', 술탄: '술타나', 라자: '라니', 바실레우스: '바실리사' };
const TITLE_F = { king: '여왕', emp: '여제', khan: '카툰' };
const BY_GROUP = { semit: { king: '술탄', emp: '칼리파', tribe: '셰이크' }, turk: { king: '칸', emp: '술탄', tribe: '베이' }, iran: { king: '샤', emp: '샤한샤' }, south: { king: '라자', emp: '마하라자디라자' }, slav: { king: '대공', emp: '차르' }, steppe: { king: '칸', emp: '대칸', tribe: '족장' }, meso: { king: '틀라토아니', emp: '틀라토아니' }, ande: { king: '쿠라카', emp: '사파 잉카' }, wafr: { king: '만사', emp: '만사' }, horn: { king: '네구스', emp: '네구사 나가스트' }, ocean: { tribe: '아리키', king: '투이' }, nam: { tribe: '추장', king: '대추장' }, sib: { tribe: '족장', king: '족장' }, amaz: { tribe: '족장', king: '족장' }, germ: { emp: '카이저' }, nile: { king: '파라오', emp: '파라오' } };
export function titleOf(G, n, female = false) {
  const q = G.S.N[n], r = regime(G, n), d = G.DB.nations[q.k] || {}, y = G.S.year; const own = k => { let v = d.tt && d.tt[k]; if (Array.isArray(v)) { let s = null; for (const [a, b] of v) if (a <= y) s = b; v = s; } return v; }; const pm = q.pol.power === 'parl' || (q.pol.power === 'constmon' && ['limited', 'universal', 'algorithm'].includes(q.pol.succ)); if (pm) return (q.pol.power === 'parl' && own('parl')) || '총리'; if (q.pol.power === 'constmon') { const v = own('constmon'); if (v) return female && FEM[v] ? FEM[v] : v; } if (q.pol.power === 'theo') { const v = own('theo') || own('king'); if (v) return v; if (y < 500) return '제사장왕'; } const v = own(r); if (v) return female && FEM[v] ? FEM[v] : v; if (q.pol.power === 'merchant') return y < 500 ? '평의회 의장' : CULTURES[q.cu]?.group === 'latin' ? '도제' : '의장'; if (r === 'rep' && y > 1000) return '집정';
  const g = CULTURES[q.cu]?.group, t = BY_GROUP[g]; if (t && t[r] && !(g === 'nile' && y > 600) && !(g === 'semit' && y < 650) && !((g === 'meso' || g === 'ande') && y > 1600)) if (!(g === 'iran' && y < 226) && !(g === 'slav' && y < 860) && !(g === 'wafr' && q.cu !== 'mnd')) return female && FEM[t[r]] ? FEM[t[r]] : t[r]; return (female && TITLE_F[r]) || TITLE[r] || '지도자';
}
// ---------------------------------------------------------------- people
// states whose people do not bear the names their land's old culture would give them
const OLD = { semit: [600, 'sab'], berb: [680, 'berb0'], dac: [900, 'dac0'], jpn: [700, 'jpn0'], kor: [900, 'kor0'], slav: [950, 'slav0'], plk: [950, 'slav0'], srb: [870, 'slav0'], wafr: [1050, 'wafr0'], som: [800, 'som0'], sog: [700, 'iran'], pas: [700, 'iran'], uzb: [1300, 'tur'], geo: [330, 'geo0'], arm: [300, 'arm0'], alb: [1000, 'alb0'] }; // before the great religions and family names spread
const NP = { jam: 'brit', bhs: 'brit', brb: 'brit', tto: 'brit', guy: 'brit', blz: 'brit', liberia: 'brit', haiti: 'gal', syc: 'gal', sur: 'dut', ago: 'prt', moz: 'prt', gnb: 'prt', gnq: 'spa', pakistan: 'pak', bengal: 'bgd', sds: 'dnk', kiev: 'ukr', mdv: 'semit', merina: 'mlg', darfur: 'semit', wadai: 'semit', funj: 'semit', mughal: 'pak' }, NP0 = { mughal: 1500, darfur: 1500, wadai: 1500, funj: 1500, haiti: 1791, liberia: 1820, kiev: 1550 };
const POOL = { ain: 'sib', yue: 'han', uyg: 'tur', khm: 'sea', tha: 'sea', bur: 'sea', may: 'sea', jav: 'sea', phi: 'sea', pap: 'ocean', abo: 'ocean', pln: 'ocean', hin: 'south', ben: 'south', mar: 'south', pun: 'south', sin: 'tam', per: 'iran', kur: 'iran', pas: 'iran', sog: 'iran', tur: 'tur', arm: 'cauc', geo: 'cauc', arb: 'semit', hit: 'mes', nub: 'egy', eth: 'horn', som: 'horn', ber: 'berb', mnd: 'wafr', hau: 'wafr', yor: 'wafr', kon: 'bantu', swa: 'bantu', sho: 'bantu', gre: 'greek', lat: 'latin', ibe: 'spa', lam: 'spa', bra: 'prt', bri: 'brit', usa: 'brit', cnd: 'brit', aus: 'brit', ger: 'germ', dut: 'germ', nor: 'nord', rus: 'slav', bal: 'slav', azt: 'meso', may2: 'meso', inc: 'ande', mch: 'ande', tup: 'amaz', chb: 'amaz', nam: 'nam', pln2: 'nam', pue: 'nam', inu: 'sib' };
const POOL_G = { east: 'han', steppe: 'mon', tib: 'tib', sib: 'sib', sea: 'may', ocean: 'ocean', south: 'south', iran: 'iran', turk: 'tur', cauc: 'cauc', semit: 'semit', nile: 'egy', horn: 'horn', berb: 'berb', wafr: 'wafr', bantu: 'bantu', greek: 'greek', latin: 'latin', brit: 'brit', nord: 'nord', germ: 'germ', slav: 'slav', meso: 'meso', ande: 'ande', amaz: 'amaz', nam: 'nam' };
const FALL = { order: 'given', m: ['아란', '타르크', '사무', '오르단', '벨렌', '카심', '도란', '유진', '하론', '이반'], f: ['미라', '사하', '엘린', '나르', '유나', '타라'], fam: [], dyn: ['초원', '강', '태양'] };
export function poolOf(G, cu, nat) { const N = G.DB.names, q = G.S.N[nat]; if (q && q.cu === cu && NP[q.k] && G.S.year >= (NP0[q.k] ?? 1930) && N[NP[q.k]]) return N[NP[q.k]]; if (cu === 'ibe' && G.S.year > 600) cu = 'spa'; let k = N[cu] ? cu : POOL[cu] && N[POOL[cu]] ? POOL[cu] : POOL_G[CULTURES[cu]?.group]; if (G.S.year > 650 && ['egy', 'mes', 'phn'].includes(k)) k = 'semit'; if (k === 'hit' && G.S.year > 1100) k = 'tur'; if (k === 'heb' && G.S.year > 100 && G.S.year < 1900) k = 'semit'; const o = OLD[k] || OLD[cu]; if (o && G.S.year < o[0] && N[o[1]]) k = o[1]; return N[k] || N[POOL_G[CULTURES[cu]?.group]] || FALL; }
// family names change with the bearer: Lebedev and Lebedeva, Kowalski and Kowalska, Papas and Papa
const SLV = new Set(['slav', 'kaz', 'tkm', 'uzb', 'sog', 'srb']), KIN = 588, IN = 20 * 28 + 4;
function femName(G, P, fam) {
  const N = G.DB.names, k = Object.keys(N).find(i => N[i] === P); if (k === 'greek') return fam.endsWith('로스') ? fam.slice(0, -1).replace(/로$/, '루') : fam.endsWith('스') ? fam.slice(0, -1) : fam; if (k === 'plk') return fam.replace(/스키$/, '스카'); if (!SLV.has(k)) return fam;
  if (/스키$/.test(fam)) return fam.replace(/스키$/, k === 'slav' ? '스카야' : '스카'); if (/[^쇼]프$/.test(fam) && fam.length > 2) return fam.slice(0, -1) + '바'; const c = fam.charCodeAt(fam.length - 1) - 44032; return k === 'slav' && c >= 0 && c % KIN === IN ? fam.slice(0, -1) + String.fromCharCode(44032 + c - 4) + '나' : fam;
}
// invented people must not bear the names of real ones by accident
const REAL = '헤이다르 알리예프,헬무트 슈미트,이승만,아유브 칸,타보 음베키,콰메 은크루마,존 하워드,앨리스 워커,제임스 브라운,엘리자베스 테일러,마거릿 미첼,제인 러셀,존 러셀,존 애덤스,새뮤얼 애덤스,헨리 스탠리,마이클 콜린스,헨리 캐번디시,리처드 네빌,제인 애덤스,헨리 퍼시,윌리엄 워커,잔 모로,피에르 보나르,세르게이 이바노프,마테오 리치,파올로 로시,카밀로 카부르,안토니우 코스타,스즈키 이치로,이병철,김정숙,로렌초 메디치,코시모 메디치,카테리나 스포르차,프란체스코 스포르차,알렉산드르 수보로프,알렉산드르 멘시코프,그리고리 오를로프,유리 돌고루키,바실리 골리친,페르난도 톨레도,비토리아 콜론나,유비,장비,장량,이광,왕충,이연,왕안석,양광,양견,왕유,유우,조비,이정,손견,주유,주원장,주온,한비,한유,유유,장거정,이비,김춘추,박제가,이방원,윤관,신숙주,이완,박문수,김무력,고건무,고무,최건,김무,미나모토 요리토모,미나모토 요시쓰네,다이라 기요모리,아시카가 다카우지,호조 마사코,다케다 신겐,우에스기 겐신,다테 마사무네,쩐꾸옥뚜언,응우옌짜이,레두언,레러이,리트엉끼엣,딘보린'.split(','); const taken = G => G.DB.realNames ||= new Set([...REAL, ...G.DB.people.map(p => p.n)]);
export function personName(G, cu, female, family, nat) { let r; for (let i = 0; i < 5; i++) { r = oneName(G, cu, female, family, nat); if (!taken(G).has(r.n)) break; } return r; }
function oneName(G, cu, female, family, nat) { // -> {n: full name, fam: family name}
  const S = G.S, P = poolOf(G, cu, nat), late = P.y2 !== undefined && S.year >= P.y2; const L = (k) => (late && P[k + '2'] && P[k + '2'].length ? P[k + '2'] : P[k]) || []; const given = pick(S, L(female ? 'f' : 'm').length ? L(female ? 'f' : 'm') : L('m')), fams = L('fam').filter(x => x !== given); const fam = family !== undefined ? family : fams.length && S.year >= (P.y1 ?? -800) ? pick(S, fams) : ''; if (!fam) return { n: given, fam: '' }; const f = female && P.order !== 'fam' ? femName(G, P, fam) : fam; return { n: P.order === 'fam' ? fam + (P === G.DB.names.jpn ? ' ' : '') + given : given + ' ' + f, fam };
}
export const dynastyName = (G, cu) => { const P = poolOf(G, cu); return P.dyn && P.dyn.length ? pick(G.S, P.dyn) : ''; };
export const cultureName = k => CULTURES[k] ? CULTURES[k].ko : k;
export { NATION_BASE };
