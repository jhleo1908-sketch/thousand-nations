// Turning points of the player's own nation: a new age, the flowers of culture, a long peace, a famous guest, the promises of an election.
// Written like the events in data/events.json and shown on the same cards; engine/events.js decides when they come. `for ever` = 9999 turns.
export const EVER = 9999;
const ever = (k, name, eff) => ['mod', k, name, eff, EVER], dev = t => ['dev', t, 1, 'cap'];
const age = (e, art, t, d, ...o) => ({ k: 'age' + e, art, t, d, opt: o.map(([t, name, ...eff]) => ({ t, ai: 1, eff: eff.map(f => (Array.isArray(f) ? f : ever('age' + e, name, f))) })) });
// the first turn in which our people live in a new age: one way out of three, kept for ever
export const AGES = [
  age(1, 'council', '쇠와 글자의 때', '대장간의 불빛이 고을마다 번지고, 글을 아는 관리가 먼 지방의 소식을 {수도|으로} 가져옵니다. 이제 무엇으로 나라를 키우겠습니까?',
    ['길과 관청으로 온 나라를 묶습니다', '글로 다스리는 나라', dev('admin'), { admin: .08, integ: .1 }], ['학당을 열어 묻고 배우게 합니다', '묻고 배우는 나라', dev('learn'), { res: .06 }], ['쇠 쟁기를 나누어 들을 넓힙니다', '쇠 쟁기의 나라', dev('farm'), { farm: .06 }]),
  age(2, 'market', '성벽과 장터의 때', '성벽이 높아지고 고갯길마다 여관이 들어섭니다. 장인들은 솜씨를 겨루고, 순례자는 먼 나라의 이야기를 들려줍니다. 어디에 힘을 쏟겠습니까?',
    ['높은 성을 쌓아 백성을 지킵니다', '높은 성의 나라', dev('fort'), { fort: .15, dfn: .03 }], ['장인과 장터를 북돋웁니다', '장인의 나라', dev('trade'), { trade: .1, prod: .02 }], ['큰 배움터를 엽니다', '큰 배움터의 나라', dev('learn'), { res: .06 }]),
  age(3, 'ship', '먼바다와 활자의 때', '찍어 낸 책이 골목까지 퍼지고, 먼바다를 건넌 이들이 처음 보는 물건을 풀어놓습니다. 세상이 갑자기 넓어졌습니다. 무엇부터 붙잡겠습니까?',
    ['먼 곳까지 장삿길을 엽니다', '먼 곳과 사귀는 나라', dev('trade'), { trade: .1, colon: .15 }], ['화약을 다루는 군대를 기릅니다', '화약을 다루는 나라', dev('camp'), { rng: .08, siege: .1 }], ['하늘과 땅의 이치를 따져 묻습니다', '이치를 묻는 나라', dev('learn'), { res: .07 }]),
  age(4, 'factory', '증기와 기계의 때', '쇳덩이가 연기를 뿜으며 스스로 움직입니다. 사람들은 들을 떠나 도시로 모여들고, 하루의 길이까지 시계로 재기 시작했습니다. 무엇부터 세우겠습니까?',
    ['공장부터 세웁니다', '공장이 앞선 나라', dev('prod'), { prod: .05, mat: .06, 'est.worker': -3 }], ['철길과 다리부터 놓습니다', '길이 앞선 나라', dev('road'), { supply: .12, trade: .08 }], ['학교부터 엽니다', '학교가 앞선 나라', dev('learn'), { res: .07, 'est.intel': 3 }]),
  age(5, 'radio', '전파와 날개의 때', '목소리가 전파를 타고 바다를 건너고, 비행기가 산맥을 넘습니다. 한 나라의 모든 사람이 한꺼번에 움직일 수 있게 되었습니다. 그 힘을 어디에 쓰겠습니까?',
    ['나라를 지킬 힘부터 갖춥니다', '방비를 갖춘 나라', dev('camp'), { dfn: .05, manp: .08 }], ['전기와 자동차로 살림을 바꿉니다', '살림이 앞선 나라', dev('prod'), { prod: .05 }], ['함께 사는 제도를 넓힙니다', '함께 사는 나라', ['sat', 'worker', 8], ['sat', 'peasant', 6], { stab: 3, growth: .06 }]),
  age(6, 'city', '화면과 위성의 때', '집집마다 화면이 켜지고, 인공위성이 날씨와 소식을 보내옵니다. 지구 반대편의 일이 그날 저녁의 이야깃거리가 됩니다. 어떤 나라로 이름을 알리겠습니까?',
    ['연구소에 아낌없이 투자합니다', '연구하는 나라', dev('learn'), { res: .08 }], ['세계 시장으로 나아갑니다', '세계와 장사하는 나라', dev('trade'), { trade: .12 }], ['노래와 이야기로 다가갑니다', '이야기로 사귀는 나라', dev('faith'), { cult: .15, dipl: 4 }]),
  age(7, 'ai', '생각하는 기계의 때', '기계가 스스로 배우고, 사람의 일은 하루가 다르게 바뀝니다. 아무도 가 보지 않은 길 앞에서 온 국민이 묻습니다. 우리는 어디로 갑니까?',
    ['기계와 함께 일하는 나라를 만듭니다', '기계와 일하는 나라', dev('prod'), { prod: .06 }], ['땅과 물을 되살립니다', '푸른 나라', ['dmg', -20, 'all'], { farm: .06, stab: 3 }], ['별을 향해 나아갑니다', '별을 보는 나라', dev('learn'), { space: .15, res: .05 }]),
];
// what a people can be known for: three of them are offered every time enough culture has grown; each only once
const c = (t, name, eff, ...now) => ({ t, ai: 1, eff: [...now, ['mod', '', name, eff, EVER]] });
export const CRAFTS = {
  farm: c('들을 알뜰히 가꾸는 솜씨', '들을 가꾸는 솜씨', { farm: .05 }, dev('farm')), make: c('무엇이든 잘 만드는 손재주', '빼어난 손재주', { prod: .03, mat: .06 }, dev('prod')), trade: c('약속을 지키는 장사', '믿을 만한 장사', { trade: .08 }, dev('trade')),
  book: c('책을 가까이하는 마음', '책을 아끼는 마음', { res: .05 }, dev('learn')), song: c('노래와 그림', '노래와 그림', { cult: .12 }, dev('faith')), law: c('누구에게나 같은 법', '누구에게나 같은 법', { corr: -3, admin: .05 }, dev('admin')),
  guest: c('손님을 반기는 풍습', '손님을 반기는 풍습', { dipl: 4, toler: 4 }, ['rel', 'neighbors', 8]), brave: c('물러서지 않는 용기', '물러서지 않는 용기', { morale: .04, manp: .04 }, ['sat', 'army', 10]), stone: c('집과 성을 짓는 기술', '집과 성을 짓는 기술', { build: .12, fort: .06 }, dev('fort')),
  heart: c('이웃을 돌보는 인정', '이웃을 돌보는 인정', { stab: 2, unrest: -1 }, ['sat', 'all', 5]), clean: c('깨끗한 물과 약', '깨끗한 물과 약', { growth: .06, plague: -.08 }, ['pop', .02, 'all']), road: c('먼 길을 겁내지 않는 발걸음', '먼 길을 겁내지 않는 발걸음', { supply: .06, colon: .12 }, dev('road')),
};
for (const k in CRAFTS) CRAFTS[k].eff.find(f => f[0] === 'mod')[1] = 'fl_' + k; // each keeps its own place among the modifiers
const bloom = (i, art, t, d) => ({ k: 'bloom' + i, art, t, d, opt: [], craft: 1 });
export const BLOOMS = [
  bloom(0, 'festival', '우리만의 빛깔', '{이웃} 사람들이 우리 물건과 말투를 흉내 내기 시작했습니다. 오래 쌓은 문화가 드디어 빛깔을 띠었습니다. 사람들은 우리나라를 무엇으로 기억하게 될까요?'),
  bloom(1, 'scholar', '먼 나라에 닿은 소문', '배우고 싶다며 먼 곳에서 {수도|을} 찾아오는 젊은이가 늘었습니다. 그들은 무엇을 배워 돌아가게 될까요?'),
  bloom(2, 'market', '물려줄 것', '할머니가 손주에게 해 주는 이야기 속에 우리나라의 자랑이 하나씩 담깁니다. 다음 세대에 무엇을 물려주겠습니까?'),
  bloom(3, 'village', '시골까지 번진 유행', '{수도}의 새로운 풍속이 한 철 만에 가장 먼 고을까지 번졌습니다. 이 기운을 어디로 모으겠습니까?'),
  bloom(4, 'monument', '나그네의 기록', '우리나라를 두루 돌아본 나그네가 책을 남겼습니다. 첫 장에는 이 나라 사람이라면 누구나 지녔다는 한 가지가 적혀 있습니다. 그것은 무엇입니까?'),
  bloom(5, 'council', '이름을 부르는 까닭', '다른 나라의 어른들이 아이를 가르칠 때 우리나라를 본보기로 듭니다. 무엇을 본받으라고 하겠습니까?'),
];
export const bloomCost = k => 30 + 22 * k; // culture that must grow before flower number k opens
// a long peace: stable, fed, no enemy for PAX.turns turns; good for ten turns, then it may come again
export const PAX = { turns: 5, stab: 55, rest: 14 };
const pax = (k, art, t, d, ...o) => ({ k, art, t, d, opt: o.map(([t, name, eff, ...now]) => ({ t, ai: 1, eff: [...now, ['mod', 'pax', name, eff, 10]] })) });
export const PEACE = [
  pax('pax0', 'festival', '태평한 시절', '성문의 빗장이 녹슬고, 병사들은 창 대신 괭이를 들고 부모의 밭을 돕습니다. 이렇게 평온한 때는 노인들도 처음 봅니다. 이 좋은 시절을 무엇에 쓰겠습니까?', ['미뤄 둔 공사를 벌입니다', '태평한 시절의 공사', { build: .3, prod: .04 }], ['책과 노래에 힘씁니다', '태평한 시절의 노래', { res: .08, cult: .2 }], ['집집마다 넉넉히 살게 합니다', '태평한 시절의 살림', { growth: .15, stab: 3 }, ['sat', 'all', 4]]),
  pax('pax1', 'village', '등불이 꺼지지 않는 밤', '도둑이 없어 대문을 잠그지 않는 고을이 늘었습니다. {이웃}의 사절도 부러운 얼굴로 거리를 둘러봅니다. 이 평화를 어디에 쓰겠습니까?', ['이웃 나라들과 잔치를 엽니다', '함께하는 잔치', { dipl: 6, trade: .1 }, ['rel', 'neighbors', 10]], ['젊은이를 가르칩니다', '배움의 시절', { res: .1 }], ['군대를 새로 가다듬습니다', '조용한 단련', { morale: .06, manp: .08 }, ['sat', 'army', 8]]),
];
export const PEACE_NEW = [
  pax('pax2', 'city', '전쟁을 모르는 세대', '올해 학교에 들어간 아이들은 전쟁을 책에서만 보았습니다. 신문의 첫 장에는 날씨와 운동 경기 소식이 실립니다. 이 평화로운 때를 무엇에 쓰겠습니까?', ['낡은 다리와 학교를 고칩니다', '새로 고치는 나라', { build: .3, prod: .04 }], ['연구와 예술을 돕습니다', '피어나는 연구와 예술', { res: .08, cult: .2 }], ['가족이 살기 좋은 나라를 만듭니다', '살기 좋은 나라', { growth: .15, stab: 3 }, ['sat', 'all', 4]]),
  pax('pax3', 'festival', '밤늦도록 켜진 불빛', '늦은 밤에도 거리가 안전하고, 공원에는 음악이 흐릅니다. {이웃}에서 온 여행객이 하루 더 머물겠다고 합니다. 이 평화를 어디에 쓰겠습니까?', ['여행과 교역의 문을 넓힙니다', '열린 거리', { dipl: 6, trade: .1 }, ['rel', 'neighbors', 10]], ['젊은 연구자를 키웁니다', '배움의 시절', { res: .1 }], ['나라를 지킬 힘을 가다듬습니다', '조용한 단련', { morale: .06, manp: .08 }, ['sat', 'army', 8]]),
];
// a person from the history books enters our service: use the gift now, or let it be taught for a long time
const GIFT = { general: ['젊은 장수들을 가르치게 합니다', '가르침', { morale: .08, manp: .08 }], admiral: ['뱃사람들을 가르치게 합니다', '가르침', { nav: .12, trade: .06 }], scholar: ['제자를 기르며 책을 쓰게 합니다', '가르침', { res: .1 }], sage: ['백성들 곁에서 가르치게 합니다', '가르침', { stab: 4, legit: 4 }], engineer: ['솜씨를 장인들에게 전하게 합니다', '솜씨', { build: .25, prod: .04 }], artist: ['마음껏 작품을 남기게 합니다', '작품', { cult: .25, stab: 1 }], statesman: ['고을을 돌며 관리를 가르치게 합니다', '가르침', { admin: .1, corr: -5 }], explorer: ['다녀온 길을 지도로 남기게 합니다', '지도', { colon: .3, trade: .08 }] };
const PIC = { general: 'battle', admiral: 'ship', scholar: 'scholar', sage: 'temple', engineer: 'factory', artist: 'festival', statesman: 'council', explorer: 'caravan' };
export const GUEST_TURNS = 20;
const LEAD = { general: '군대를 맡깁니다', admiral: '함대를 맡깁니다' };
export const GUESTS = Object.keys(GIFT).map(r => ({ k: 'guest_' + r, art: PIC[r], t: '{인물|이} 찾아왔습니다', d: '{소개} 우리나라에서는 어떤 길을 걷게 하겠습니까?', opt: [{ t: '곁에 두고 나랏일을 맡깁니다', ai: 3, eff: [['seat']] }, { t: GIFT[r][0], ai: 1, eff: [['teach', GIFT[r][1], GIFT[r][2]]] }, ...(LEAD[r] ? [{ t: LEAD[r], ai: 2, eff: [['lead']] }] : [])] }));
// what a candidate promises, kept until the next election: [name, effects, ability that makes it likely]
export const PLEDGES = { clean: ['깨끗한 정부', { corr: -6, admin: .08 }, 0], care: ['넉넉한 복지', { growth: .15, stab: 3, tax: -.03 }, 0], guard: ['튼튼한 국방', { morale: .08, reinf: .25 }, 1], order: ['안전한 거리', { unrest: -4, stab: 2 }, 1], trade: ['넓은 시장', { trade: .15 }, 2], friend: ['가까운 이웃', { dipl: 7, infl: .15 }, 2], lab: ['앞선 과학', { res: .12 }, 3], job: ['새 일자리', { prod: .04, build: .2 }, 3] };
export const CARDS = [...AGES, ...BLOOMS, ...PEACE, ...PEACE_NEW, ...GUESTS];
// words of older cards that did not suit every country: [option, text]
// The sums of the event cards are written in shares of what the state takes in a turn. That fits old kingdoms, but a modern state takes a third of all that a country earns: there a town's matter, a feast or a
// flight to the moon costs a few hundredths of the yearly budget, and only what shakes the whole economy (SHOCK) costs more.
export const SHOCK = new Set(['great_crash', 'soup_line', 'currency_crisis', 'new_virus', 'housing', 'basic_income', 'ai_jobs', 'long_life', 'cradle', 'empty_treasury', 'oil_shock', 'geoengineer', 'sea_rises']);
export const modernSum = (year, a, shock) => year <= 1900 ? a : shock ? a * (year > 1950 ? .3 : .6) : Math.sign(a) * (year > 1950 ? .06 * (1 - Math.exp(-Math.abs(a) / .35)) : .15 * (1 - Math.exp(-Math.abs(a) / .5)));
export const REWORD = { old_tomb: [2, '우리 조상의 무덤이라 선언합니다'] };
