// The book of weapons. data/rules.js makes the units of the game out of it (this file must not import rules.js).
// dev: has to be developed in the workshop (engine/arms.js) before anybody can use it. core: the great steps of each branch, the computer never skips them.
// year: when it appeared in the real world. job: what kind of weapon it is inside its branch, two of the same job follow each other.
// tag: what it is to the weapons of the enemy. vs: what it is good against, and how much (1 = clearly). sg: how much better it is before walls than others of its branch.
// cond: who can make it at all. cross: rivers and straits do not stop it.
export const VS = {
  horse: { ko: '기병', by: '기병을 막는 무기' }, armor: { ko: '전차와 장갑차', by: '전차를 잡는 무기' }, foot: { ko: '보병', by: '보병을 누르는 무기' }, gun: { ko: '포병과 공병', by: '포병을 노리는 무기' },
  air: { ko: '비행기', by: '하늘을 지키는 무기' }, drone: { ko: '드론', by: '드론을 막는 무기' }, msl: { ko: '미사일', by: '미사일을 막는 무기' }, ship: { ko: '큰 배', by: '큰 배를 노리는 무기' }, sub: { ko: '잠수함', by: '잠수함을 쫓는 무기' },
};
export const JOBS = {
  line: '주력 보병', sword: '돌격 보병', fire: '불을 쓰는 보병', shoot: '정예 사수', drop: '기습 부대', bot: '전투 로봇', horse: '기병', shockhorse: '돌격 기병', beast: '짐승 부대', armor: '전차', car: '가벼운 장갑차', carrier: '보병 수송 전투차', train: '열차',
  bow: '활', gun: '대포', rocket: '로켓', mg: '기관총', self: '스스로 움직이는 포', siege: '공성 무기', bolt: '노포', work: '공병', guard: '돌격을 막는 무기', sky: '하늘을 막는 무기', ether: '전파를 막는 무기',
  fighter: '전투기', bomber: '폭격기', attack: '지상 공격기', heli: '헬기', drone: '드론', ship: '비행선', bal: '탄도 미사일', cruise: '순항 미사일', orbit: '궤도 무기', main: '주력함', raid: '기습함', escort: '호위함', sub: '잠수함',
};

// ---- new weapons: id, name, cat, tier, era, tech, sh, fi, df, mv, cost, need, year, job, vs, more
const N = [
  // foot soldiers
  ['swordman', '철검 보병', 'inf', 2.2, 1, 'ironwork', 18, 1, 13, 2.2, 1.6, null, -500, 'sword', { foot: .6 }],
  ['firelance', '화창병', 'inf', 3.3, 2, 'gunpowder', 21, 9, 21, 2, 1.7, null, 1132, 'fire', { foot: .5, horse: .4 }],
  ['grenadier', '척탄병', 'inf', 5.3, 3, 'linetactics', 35, 26, 34, 2.2, 2.0, null, 1667, 'sword', { foot: .5 }, { sg: 1.6 }],
  ['sharpshooter', '저격병', 'inf', 6.2, 4, 'rifling', 18, 62, 50, 2.6, 2.0, null, 1861, 'shoot', { gun: 1, foot: .4 }],
  ['paratrooper', '공수부대', 'inf', 7.3, 5, 'aviation', 60, 64, 88, 6, 2.4, null, 1935, 'drop', { gun: .7 }, { cross: 1 }],
  ['specialops', '특수부대', 'inf', 8.3, 6, 'jetage', 132, 120, 134, 7, 3.4, null, 1960, 'drop', { gun: .9, msl: .8 }, { cross: 1 }],
  ['combatbot', '전투 로봇', 'inf', 8.7, 7, 'agi', 205, 200, 235, 6, 3.3, 'rare', 2048, 'bot', { foot: .7 }],
  // riders and vehicles
  ['camelry', '낙타 기병', 'mob', 1.2, 1, 'cavalry', 18, 5, 11, 3.6, 2.3, null, -853, 'beast', { horse: 1 }, { cond: 'desert' }],
  ['elephant', '전투 코끼리', 'mob', 1.4, 1, 'cavalry', 30, 4, 14, 2.4, 3.4, null, -326, 'beast', { horse: .9, foot: .6 }, { cond: 'ivory' }],
  ['cataphract', '철갑 기병', 'mob', 1.7, 1, 'cavalry', 28, 1, 17, 3, 3.0, 'horse', -200, 'shockhorse', { foot: .7 }],
  ['winghussar', '날개 기병', 'mob', 3.9, 3, 'musket', 47, 6, 24, 3.8, 2.9, 'horse', 1576, 'shockhorse', { foot: .9, gun: .5 }, { cond: 'pole' }],
  ['armoredtrain', '장갑열차', 'mob', 5.4, 4, 'railway', 46, 62, 66, 4, 3.5, 'coal', 1899, 'train', { foot: .7, horse: .8 }],
  ['armoredcar', '장갑차', 'mob', 5.6, 5, 'automobile', 68, 46, 50, 6, 2.9, 'oil', 1914, 'car', { foot: .7, horse: .8 }],
  ['lighttank', '경전차', 'mob', 5.9, 5, 'assembly', 98, 54, 62, 4.6, 3.5, 'oil', 1918, 'armor', { foot: .8 }],
  ['heavytank', '중전차', 'mob', 6.4, 5, 'armor', 148, 84, 104, 4.2, 5.0, 'oil', 1942, 'armor', { armor: .8 }],
  ['ifv', '보병 전투차', 'mob', 6.8, 6, 'jetage', 150, 126, 132, 6, 4.0, 'oil', 1966, 'carrier', { foot: .8 }],
  ['mbt4', '차세대 전차', 'mob', 7.5, 6, 'precision', 258, 154, 200, 6.5, 5.8, 'oil', 2014, 'armor', { armor: .9 }],
  ['hovertank', '부양 전차', 'mob', 8.5, 7, 'nanofab', 450, 290, 320, 9, 5.8, 'rare', 2094, 'armor', { armor: .8, foot: .4 }, { cross: 1 }],
  // fire from afar
  ['compositebow', '합성궁병', 'rng', .5, 0, 'chariotry', 3, 11, 5, 2, 1.3, null, -1700, 'bow', { foot: .4 }],
  ['repeater', '연노병', 'rng', .8, 1, 'engineering', 3, 16, 8, 2, 1.5, null, -350, 'bow', { foot: .8 }, { cond: 'east' }],
  ['longbow', '장궁병', 'rng', 1.4, 2, 'crossbow', 5, 28, 14, 2.2, 1.7, null, 1298, 'bow', { horse: .8 }, { cond: 'longbow' }],
  ['hwacha', '신기전 화차', 'rng', 1.7, 3, 'gunpowder', 3, 35, 12, 1.8, 2.4, null, 1451, 'rocket', { foot: 1, horse: .5 }, { cond: 'korea' }],
  ['gatling', '회전식 기관총', 'rng', 3.2, 4, 'rifling', 4, 74, 44, 2.6, 2.7, 'iron', 1862, 'mg', { foot: 1, horse: 1 }],
  ['spgun', '자주포', 'rng', 4.5, 5, 'armor', 20, 176, 74, 5, 4.0, 'oil', 1942, 'self', { gun: .9 }],
  ['spgun2', '신형 자주포', 'rng', 5.4, 6, 'precision', 30, 336, 130, 6, 4.6, 'oil', 1999, 'self', { gun: 1.1 }],
  // against horses, tanks and what comes from the sky
  ['stakes', '거마 부대', 'def', 0, 1, 'engineering', 4, 7, 20, 2, 1.5, 'timber', -300, 'guard', { horse: 1.4 }],
  ['warwagon', '수레 요새', 'def', 1, 3, 'gunpowder', 8, 14, 29, 1.8, 2.0, 'timber', 1420, 'guard', { horse: 1.4 }],
  ['atgun', '대전차포', 'def', 2, 5, 'armor', 10, 126, 90, 3.2, 2.7, 'iron', 1935, 'guard', { armor: 1.5 }],
  ['aagun', '대공포', 'def', 2, 5, 'aviation', 8, 88, 86, 3.2, 2.5, 'iron', 1915, 'sky', { air: 1.2 }],
  ['atgm', '대전차 미사일', 'def', 3, 6, 'missile', 40, 196, 152, 5, 3.2, null, 1960, 'guard', { armor: 1.7 }],
  ['sam', '방공 미사일', 'def', 3, 6, 'missile', 10, 204, 160, 5, 3.7, 'oil', 1957, 'sky', { air: 1.6 }],
  ['jammer', '전자전 부대', 'def', 3.4, 6, 'precision', 30, 186, 200, 5, 3.4, 'rare', 2008, 'ether', { drone: 2, msl: .8, air: .4 }],
  ['abm', '요격 미사일', 'def', 3.6, 6, 'precision', 10, 228, 226, 5, 4.8, 'rare', 1995, 'sky', { msl: 2, air: 1.3 }],
  ['atbot', '대전차 로봇', 'def', 4.4, 7, 'dronewar', 60, 325, 300, 6, 3.8, 'rare', 2040, 'guard', { armor: 1.7, foot: .4 }],
  ['laserad', '레이저 방공포', 'def', 4.6, 7, 'dronewar', 30, 330, 325, 6, 4.3, 'rare', 2032, 'sky', { air: 1.5, drone: 1.8, msl: 1.5 }],
  // engines for walls
  ['siegetower', '공성탑', 'eng', -.5, 1, 'ironwork', 11, 2, 12, 1.6, 2.2, 'timber', -850, 'siege', {}, { sg: 1.2 }],
  ['ballista', '노포', 'eng', -.2, 1, 'engineering', 2, 14, 6, 1.8, 2.2, 'timber', -399, 'bolt', { foot: .8 }, { sg: .7 }],
  ['bombard', '거포', 'eng', 1.6, 3, 'gunpowder', 2, 32, 6, 1.4, 3.5, 'iron', 1453, 'siege', {}, { sg: 1.6 }],
  ['traingun', '열차포', 'eng', 3.8, 5, 'trench', 4, 182, 30, 2.2, 5.4, 'coal', 1917, 'siege', { gun: .5 }, { sg: 2 }],
  // in the air
  ['airship', '비행선', 'air', -.5, 5, 'automobile', 4, 48, 14, 5, 4.2, 'oil', 1909, 'ship', { foot: .4 }, { sg: .8 }],
  ['fighter', '단엽 전투기', 'air', 1.2, 5, 'carrier', 16, 122, 52, 8, 4.8, 'oil', 1937, 'fighter', { air: 1.2 }],
  ['divebomber', '급강하 폭격기', 'air', .9, 5, 'carrier', 40, 108, 30, 7, 4.6, 'oil', 1936, 'attack', { armor: 1, ship: 1.1 }],
  ['heavybomber', '중폭격기', 'air', 1.3, 5, 'carrier', 20, 186, 50, 8, 6.6, 'oil', 1941, 'bomber', { gun: .6 }, { sg: 1.7 }],
  ['gunship', '공격 헬기', 'air', 2.1, 6, 'jetage', 70, 212, 84, 8, 5.1, 'oil', 1967, 'heli', { armor: 1.5, foot: .5 }],
  ['attacker', '공격기', 'air', 2.4, 6, 'jetage', 80, 232, 110, 8, 5.8, 'oil', 1977, 'attack', { armor: 1.4, gun: .6 }],
  ['attackdrone', '무인 공격기', 'air', 2.5, 6, 'precision', 20, 236, 40, 8, 3.7, 'rare', 2001, 'drone', { gun: 1, armor: .7 }, { tag: ['air', 'drone'] }],
  ['multirole', '다목적 전투기', 'air', 2.6, 6, 'computer', 55, 272, 125, 10, 6.5, 'oil', 1979, 'fighter', { air: 1.2, gun: .4 }],
  ['fpv', '자폭 드론', 'air', 2.7, 6, 'precision', 66, 206, 60, 6, 3.4, 'rare', 2022, 'drone', { armor: 1.3, foot: .9 }, { tag: ['air', 'drone'] }],
  ['stealthbomber', '스텔스 폭격기', 'air', 3.2, 6, 'precision', 60, 420, 120, 11, 9.0, 'rare', 1997, 'bomber', { gun: 1, msl: .6 }, { sg: 1.9 }],
  ['swarm', '드론 떼', 'air', 4.1, 7, 'agi', 160, 420, 160, 9, 4.8, 'rare', 2045, 'drone', { armor: 1.2, foot: 1, gun: .6 }, { tag: ['air', 'drone'] }],
  ['fighter6', '유무인 복합 전투기', 'air', 4.3, 7, 'dronewar', 100, 550, 240, 12, 7.4, 'rare', 2037, 'fighter', { air: 1.4, drone: .8 }],
  // missiles
  ['cruise', '순항 미사일', 'msl', .3, 6, 'satellite', 0, 366, 50, 6, 6.2, 'oil', 1983, 'cruise', { gun: 1.1, ship: .9 }, { sg: 1.3 }],
  ['hypersonic', '극초음속 미사일', 'msl', .7, 6, 'precision', 0, 510, 70, 8, 7.4, 'rare', 2019, 'cruise', { ship: 1.5, gun: 1.1 }, { sg: 1.5 }],
  // the sea
  ['fireship', '화공선', 'nav', 1.3, 1, 'trireme', 24, 8, 9, 4, 1.8, 'timber', 208, 'raid', { ship: 1.1 }],
  ['longship', '용머리 배', 'nav', 1.5, 2, 'trireme', 27, 6, 16, 6, 1.9, 'timber', 800, 'main', { foot: .5 }, { cond: 'norse' }],
  ['firedromon', '그리스의 불 함선', 'nav', 1.7, 2, 'trireme', 22, 17, 18, 5, 2.3, 'timber', 672, 'main', { ship: 1.1 }, { cond: 'greek' }],
  ['turtleship', '거북선', 'nav', 3.4, 3, 'cannon', 34, 48, 54, 6, 3.3, 'timber', 1592, 'main', { ship: 1.1 }, { cond: 'korea' }],
  ['torpedoboat', '어뢰정', 'nav', 4.8, 4, 'ironclad', 60, 112, 60, 11, 2.7, 'coal', 1876, 'raid', { ship: 1.5 }],
  ['destroyer', '구축함', 'nav', 5.5, 5, 'dreadnought', 60, 182, 190, 13, 3.4, 'coal', 1900, 'escort', { sub: 1.7 }],
  ['submarine', '잠수함', 'nav', 5.7, 5, 'dreadnought', 90, 236, 130, 9, 3.7, 'oil', 1912, 'sub', { ship: 1.7 }, { tag: ['sub'] }],
  ['nuksub', '핵추진 잠수함', 'nav', 7.8, 6, 'jetage', 200, 800, 540, 17, 6.6, 'uranium', 1955, 'sub', { ship: 1.8, sub: .8 }, { tag: ['sub'] }],
  ['aegis', '방공 구축함', 'nav', 8.5, 6, 'satellite', 140, 1050, 870, 16, 6.6, 'oil', 1983, 'escort', { air: 1.6, msl: 1.2, sub: .9 }],
  ['subdrone', '무인 잠수정', 'nav', 9.4, 7, 'dronewar', 230, 1500, 900, 16, 4.8, 'rare', 2036, 'sub', { ship: 1.7, sub: 1 }, { tag: ['sub'] }],
];
export const NEW = N.map(([id, ko, cat, tier, era, tech, sh, fi, df, mv, cost, need, year, job, vs, o]) => ({ id, ko, cat, tier, era, tech, sh, fi, df, mv, cost, need, year, job, vs, dev: 1, ...o }));

// ---- the weapons the game always had: year, job, vs, more. Those with dev have to be developed as well, a technology alone does not build them
export const OLD = {
  warrior: [-4000, 'line'], spear: [-2600, 'line', { horse: .3 }], heavyinf: [-650, 'line'], pikeman: [700, 'line', { horse: .5 }], musketeer: [1520, 'line'], lineinf: [1690, 'line'], rifleman: [1849, 'line'], trenchinf: [1905, 'line', { foot: .2, horse: .4 }], mechinf: [1954, 'line'], exoinf: [2070, 'line', { foot: .3 }, { dev: 1 }],
  chariot: [-1900, 'horse'], horseman: [-700, 'horse'], knight: [600, 'horse', { foot: .3 }], horsearcher: [1150, 'horse', { foot: .3 }], dragoon: [1690, 'horse'], lancer: [1870, 'horse', { gun: .3 }], tank: [1934, 'armor', { foot: .5 }, { dev: 1 }], mbt: [1960, 'armor', { armor: .5, foot: .4 }, { dev: 1 }], robotank: [2036, 'armor', { armor: .6 }, { dev: 1 }],
  archer: [-3800, 'bow'], crossbowman: [1030, 'bow', { horse: .4 }], fieldgun: [1480, 'gun', { foot: .3 }], rifledgun: [1862, 'gun', { foot: .3 }], howitzer: [1905, 'gun', { foot: .4 }], rocketart: [1963, 'rocket', { foot: .5, gun: .4 }, { dev: 1 }], railgun: [2055, 'gun', { armor: .6, ship: .6 }, { dev: 1 }],
  catapult: [-380, 'siege'], trebuchet: [950, 'siege'], siegegun: [1480, 'siege'], sapper: [1870, 'work'], combateng: [1916, 'work'], mechengineer: [1954, 'work'], nanoeng: [2088, 'work', {}, { dev: 1 }],
  biplane: [1915, 'fighter', { air: .6 }, { dev: 1 }], bomber: [1932, 'bomber', { gun: .5 }, { dev: 1, sg: 1.2 }], jetwing: [1950, 'fighter', { air: .8 }, { dev: 1 }], stealthwing: [2005, 'fighter', { air: 1.3, gun: .5 }, { dev: 1 }], dronewing: [2036, 'drone', { gun: .5, air: .5 }, { dev: 1, tag: ['air', 'drone'] }], aerospace: [2115, 'fighter', { air: 1.2, msl: .6 }, { dev: 1 }],
  ballistic: [1958, 'bal', { gun: .6 }, { dev: 1 }], orbstrike: [2115, 'orbit', { gun: .8, armor: .5 }, { dev: 1 }],
  galley: [-3700, 'main'], trireme: [-600, 'main'], junk: [1150, 'main'], carrack: [1460, 'main'], shipline: [1650, 'main'], ironclad: [1860, 'main'], dreadnought: [1906, 'main'], carriergroup: [1927, 'main', { ship: 1 }, { dev: 1 }], missileship: [1960, 'main', { air: .7 }], nucfleet: [1975, 'main', { ship: .8, air: .6 }, { dev: 1 }], dronefleet: [2038, 'main', { ship: .5 }, { dev: 1, tag: ['ship', 'drone'] }],
};
export const COREJOB = new Set(['line', 'horse', 'armor', 'gun', 'bow', 'self', 'siege', 'work', 'fighter', 'bal', 'cruise', 'orbit', 'main']);

// ---- who can make it at all: [what the player reads, what to test (engine/arms.js)]
export const COND = {
  desert: '사막 지방을 다스리는 나라만 만들 수 있습니다.', ivory: '상아가 나는 땅을 다스리는 나라만 만들 수 있습니다.', pole: '서슬라브 문화의 나라만 만들 수 있습니다.', east: '동아시아 문화의 나라만 만들 수 있습니다.',
  longbow: '브리튼과 켈트 문화의 나라만 만들 수 있습니다.', korea: '한국 문화의 나라만 만들 수 있습니다.', norse: '노르드 문화의 나라만 만들 수 있습니다.', greek: '그리스 문화의 나라만 만들 수 있습니다.',
};

// ---- the three ways a weapon can be made better, up to three steps in all
export const WAYS = [
  { k: 'fire', ko: '화력', ic: 'attack', d: '공격과 화력이 한 단계마다 6퍼센트 강해집니다.', v: .06 },
  { k: 'armor', ko: '방호', ic: 'shield', d: '버티는 힘이 한 단계마다 8퍼센트 강해집니다.', v: .08 },
  { k: 'cheap', ko: '생산', ic: 'build', d: '만드는 돈과 유지비가 한 단계마다 6퍼센트 줄어듭니다.', v: .06 },
];

// ---- where each weapon comes from
export const STORY = {
  warrior: '돌도끼와 나무 창, 짐승 가죽 방패가 무기의 시작이었습니다. 사냥하던 사람들이 그대로 싸움터에 나갔습니다.', spear: '구리에 주석을 섞은 청동은 돌보다 날카롭고 오래갔습니다. 기원전 2500년 무렵 수메르의 돌기둥에도 방패를 맞대고 창을 내민 병사들이 새겨져 있습니다.', heavyinf: '철은 청동보다 흔해서 많은 병사를 무장시킬 수 있었습니다. 갑옷을 입고 줄을 맞춘 보병은 한 덩어리처럼 움직였습니다.', swordman: '창이 닿지 않는 가까운 거리에서는 짧고 단단한 칼이 이깁니다. 로마 군단병의 짧은 칼과 동아시아의 고리자루 칼이 널리 알려져 있습니다.', pikeman: '사람 키의 세 배에 이르는 긴 창을 숲처럼 세우면 말이 달려들지 못합니다. 중세 말 스위스의 장창병은 기사들을 여러 번 물리쳤습니다.', firelance: '대나무 통에 화약을 채워 창끝에 달고 불을 뿜었습니다. 1132년 송나라의 덕안성을 지킬 때 쓴 기록이 남아 있으며, 총의 조상으로 꼽힙니다.', musketeer: '심지로 화약에 불을 붙이는 총입니다. 쏘는 데 오래 걸려서 여러 줄이 번갈아 쏘는 법이 여러 나라에서 발달했습니다.', lineinf: '부싯돌로 불을 붙이는 총에 총검을 꽂고 길게 늘어서 싸웠습니다. 총검 덕분에 창병이 따로 필요 없게 되었습니다.', grenadier: '손으로 던지는 폭탄을 맡은 크고 힘센 병사들입니다. 1667년 프랑스 왕이 자기 연대의 중대마다 네 명씩 두면서 널리 퍼졌고, 뒤에는 정예 보병을 부르는 이름이 되었습니다.', rifleman: '총열 안쪽에 나선 홈을 파면 총알이 돌면서 곧게 날아갑니다. 싸움이 벌어지는 거리가 몇 배로 늘어났습니다.', sharpshooter: '먼 곳의 표적 하나를 골라 맞히는 병사들입니다. 미국 남북 전쟁 때인 1861년에는 사격 시험을 통과한 사람만 뽑은 연대가 만들어졌습니다.', trenchinf: '기관총 한 정이 수백 명의 돌격을 멈추게 했습니다. 병사들은 땅을 파고 들어갔고 전선은 몇 해 동안 움직이지 않았습니다.', paratrooper: '비행기에서 뛰어내려 적의 뒤에 내립니다. 1935년 소련이 키이우 근처 훈련에서 천 명이 넘는 병사를 한꺼번에 내려보내 세계를 놀라게 했습니다.', mechinf: '장갑차를 타고 전차와 함께 달리는 보병입니다. 차에서 내려 싸우고 다시 타고 나아갑니다.', specialops: '적의 뒤로 숨어들어 중요한 곳만 치고 빠집니다. 제2차 세계 대전의 특공대에서 시작해 거의 모든 나라가 거느리게 되었습니다.', combatbot: '사람 대신 앞장서는 두 다리와 네 다리의 기계입니다. 스스로 길을 찾지만 방아쇠를 당기는 결정은 사람이 내려야 한다는 논의가 이어집니다.', exoinf: '힘을 더해 주는 옷을 입은 보병입니다. 무거운 장갑과 무기를 지고도 가볍게 뜁니다.',
  chariot: '말 두 마리가 끄는 가벼운 수레에 활 쏘는 사람과 모는 사람이 탑니다. 기원전 1274년 무렵 카데시에서는 수천 대가 맞붙었다고 전해집니다.', camelry: '물 없이도 사막을 건너는 낙타에 탄 병사들입니다. 기원전 853년 카르카르 전투의 비문에 아랍인의 낙타 천 마리가 나옵니다. 말은 낯선 낙타 냄새를 꺼린다고 전해집니다.', horseman: '안장과 고삐만으로 말을 다루며 싸운 기병입니다. 빠르게 옆을 찌르고 달아나는 적을 쫓았습니다.', elephant: '살아 있는 성벽 같은 무기입니다. 기원전 326년 히다스페스강에서 포루스왕의 코끼리들이 알렉산드로스의 군대를 막아섰습니다. 놀라면 제 편을 밟기도 했습니다.', cataphract: '말과 사람이 모두 갑옷을 입었습니다. 기원전 200년 무렵 서아시아의 싸움 기록에 나타나고, 파르티아는 기원전 53년 카레에서 이들을 앞세워 로마군을 크게 이겼습니다. 고구려 고분 벽화에도 개마무사가 그려져 있습니다.', knight: '발을 디디는 등자 덕분에 창을 겨드랑이에 끼고 온 힘으로 들이받을 수 있었습니다. 갑옷과 말을 갖추는 데는 아주 큰돈이 들었습니다.', horsearcher: '달리는 말 위에서 앞뒤로 활을 쏩니다. 초원의 군대는 한 사람이 말 여러 마리를 끌고 다니며 갈아탔습니다.', winghussar: '등에 깃털 날개 장식을 단 폴란드의 중기병입니다. 1605년 키르홀름에서 세 배 가까운 적을 이겼고, 1683년 빈을 구하는 돌격에도 앞장섰습니다.', dragoon: '말을 타고 달려가 내려서 총을 쏘는 병사로 시작했습니다. 나중에는 말 위에서도 칼을 휘둘렀습니다.', lancer: '총과 창을 함께 든 마지막 세대의 기병입니다. 기관총이 나오면서 돌격은 점점 드물어졌습니다.', armoredtrain: '대포와 기관총을 싣고 철판을 두른 열차입니다. 남아프리카의 전쟁과 러시아 내전에서 철길을 따라 달리는 요새 노릇을 했습니다.', armoredcar: '자동차에 철판과 기관총을 올렸습니다. 길이 좋은 곳에서는 전차보다 훨씬 빨라 정찰과 추격을 맡았습니다.', lighttank: '포탑이 빙글 돌고 엔진을 뒤에 둔 작은 전차입니다. 1917년 프랑스가 만든 이 모양이 오늘날까지 모든 전차의 본이 되었습니다.', tank: '두꺼운 장갑과 대포, 무한궤도를 하나로 묶었습니다. 1916년 솜강에 처음 나타났고, 제2차 세계 대전에서는 한 싸움에 수천 대가 나서기도 했습니다.', heavytank: '적의 포탄을 튕겨 내는 두꺼운 철판과 커다란 포를 지녔습니다. 강했지만 너무 무거워 다리를 건너기 어렵고 고장이 잦았습니다.', ifv: '보병을 태운 채 함께 싸우는 장갑차입니다. 1960년대에 나와서, 병사를 실어 나르기만 하던 장갑차를 바꾸어 놓았습니다.', mbt: '중전차의 힘과 경전차의 빠르기를 하나로 합쳤습니다. 1960년대부터 나라마다 이 한 가지 전차를 주력으로 삼았습니다.', mbt4: '달리면서도 표적을 놓치지 않고, 날아오는 포탄을 스스로 알아채 막습니다. 전차끼리 정보를 주고받으며 한 몸처럼 움직입니다.', robotank: '사람이 타지 않아 작고 낮습니다. 뒤에 있는 한 사람이 여러 대를 이끕니다.', hovertank: '땅에서 조금 떠서 달리는 미래의 전차입니다. 늪과 강, 눈밭도 길이 됩니다.',
  archer: '가장 오래된 먼 거리 무기입니다. 활은 문자보다 수만 년 먼저 태어났습니다.', compositebow: '나무와 뿔과 힘줄을 겹쳐 붙인 짧고 센 활입니다. 크기는 작아도 통나무 활보다 훨씬 멀리 쏘았고, 만드는 데 여러 달이 걸렸습니다.', repeater: '손잡이를 당기면 화살이 잇달아 나갑니다. 중국 초나라 무덤에서 기원전 4세기의 것이 나왔습니다.', crossbowman: '방아쇠가 달린 활입니다. 며칠만 배워도 갑옷을 뚫을 수 있어서, 1139년에는 공의회가 기독교인끼리 쓰지 못하게 했습니다.', longbow: '사람 키만 한 주목 활입니다. 1346년 크레시에서 잉글랜드의 궁수들이 프랑스 기사들의 돌격을 막아 냈습니다. 어려서부터 익혀야 당길 수 있었습니다.', hwacha: '수레 하나에서 로켓 화살 백 발을 한꺼번에 쏩니다. 신기전은 세종 때인 1448년에, 이를 싣는 화차는 문종 때인 1451년에 만들어졌습니다.', fieldgun: '바퀴 달린 틀에 얹어 싸움터를 옮겨 다닌 대포입니다. 쇠공 하나가 여러 줄을 뚫고 지나갔습니다.', gatling: '손잡이를 돌리면 총열 여러 개가 돌면서 잇달아 쏩니다. 1862년 미국에서 특허를 받았습니다.', rifledgun: '포탄을 뒤로 넣고 포신에 나선 홈을 팠습니다. 더 빨리, 더 멀리, 더 정확하게 쏘게 되었습니다.', howitzer: '언덕 너머 보이지 않는 적에게 포탄을 떨어뜨립니다. 대포는 두 차례 세계 대전에서 가장 많은 사상자를 낸 무기로 꼽힙니다.', spgun: '전차의 몸통에 큰 대포를 얹었습니다. 쏘고 바로 자리를 옮겨 적의 반격을 피합니다.', spgun2: '한 문이 각도를 바꾸어 여러 발을 쏘아 같은 순간에 떨어지게 합니다. 한국이 1999년부터 쓴 자주포는 여러 나라로 수출되었습니다.', rocketart: '로켓 수십 발을 몇십 초 만에 쏟아붓습니다. 제2차 세계 대전에서 트럭에 실은 로켓포가 이름을 떨쳤습니다.', railgun: '화약 대신 전기의 힘으로 쇳덩이를 쏩니다. 음속의 여러 배로 날아가 부딪히는 힘만으로 부숩니다.',
  stakes: '끝을 깎은 말뚝과 창을 엮어 말이 뛰어들 길을 막습니다. 동아시아에서는 거마라 불렀고, 1415년 아쟁쿠르의 궁수들도 말뚝을 박고 싸웠습니다.', warwagon: '두꺼운 판자를 댄 수레를 사슬로 이어 들판에 성을 쌓습니다. 1420년부터 보헤미아의 농민들이 이 방법으로 기사들의 십자군을 거듭 물리쳤습니다.', atgun: '낮게 숨어 기다리다가 전차의 옆구리를 뚫는 대포입니다. 전차가 두꺼워질수록 포신도 점점 길어졌습니다.', aagun: '하늘을 향해 쏘는 대포입니다. 처음에는 맞히기가 몹시 어려웠지만 레이더와 근접 신관이 나오면서 무서운 무기가 되었습니다.', atgm: '병사 둘이 들고 다니는 미사일 하나가 전차를 멈춥니다. 1973년 중동 전쟁에서 수많은 전차가 이 무기에 부서졌습니다.', sam: '레이더로 비행기를 찾아 쫓아가는 미사일입니다. 1960년에는 이만 미터 높이를 날던 정찰기가 이 무기에 떨어졌습니다.', jammer: '보이지 않는 전파로 싸웁니다. 드론의 조종을 끊고 미사일의 눈을 가립니다. 2020년대의 전쟁에서 부쩍 중요해졌습니다.', abm: '날아오는 미사일을 미사일로 맞힙니다. 총알로 총알을 맞히는 일에 견줍니다. 2000년대에 들어 믿을 만한 무기가 되었습니다.', atbot: '길목에 숨어 있다가 전차의 가장 얇은 곳을 노리는 작은 기계입니다. 며칠이고 꼼짝하지 않고 기다립니다.', laserad: '빛으로 드론과 포탄을 태워 떨어뜨립니다. 한 발 값이 전기 요금뿐입니다. 2020년대에 여러 나라가 시험 삼아 배치하기 시작했습니다.',
  siegetower: '성벽보다 높은 바퀴 달린 탑입니다. 기원전 9세기 아시리아의 돋을새김에 성을 부수는 수레와 함께 새겨져 있습니다.', ballista: '꼰 힘줄의 힘으로 창만 한 화살을 쏩니다. 기원전 399년 무렵 시라쿠사에서 기술자들을 모아 만들었다고 전해집니다.', catapult: '지렛대 끝의 바구니에 돌을 담아 던집니다. 성벽을 두드리고 불붙은 항아리를 성안으로 날렸습니다.', trebuchet: '무거운 추가 떨어지는 힘으로 백 킬로그램이 넘는 돌을 날렸습니다. 대포가 나오기 전까지 가장 센 공성 무기였습니다.', bombard: '돌 포탄 하나가 수백 킬로그램에 이르는 거대한 대포입니다. 1453년 콘스탄티노폴리스의 성벽을 두드렸고, 소 수십 마리가 끌었다고 전해집니다.', siegegun: '성벽을 허물기 위해 크게 만든 청동 대포입니다. 이 무기 때문에 높은 성벽은 낮고 두꺼운 별 모양 요새로 바뀌었습니다.', sapper: '다리를 놓고 굴을 파고 장애물을 치웁니다. 보병이 갈 길은 언제나 공병이 먼저 냅니다.', traingun: '너무 무거워 철길 위에서만 움직이는 대포입니다. 1942년 세바스토폴에서는 구경 팔백 밀리미터의 대포가 쓰였습니다.', combateng: '화염과 폭약, 부교를 다루는 싸우는 공병입니다. 요새와 강을 넘는 싸움의 앞줄에 섭니다.', mechengineer: '장갑을 두른 불도저와 다리 놓는 전차를 몹니다. 지뢰밭에 길을 내고 몇 분 만에 강을 건너게 합니다.', nanoeng: '눈에 보이지 않는 작은 기계들이 장벽을 허물고 다리를 엮습니다.',
  airship: '가벼운 기체를 채운 거대한 배가 하늘을 납니다. 1915년부터 영국의 도시에 폭탄을 떨어뜨렸지만 크고 느려서 곧 전투기의 표적이 되었습니다.', biplane: '날개가 위아래 두 장인 나무와 천의 비행기입니다. 정찰로 시작했다가 기관총을 달면서 하늘의 싸움이 시작되었습니다.', divebomber: '거의 곧게 내리꽂히며 폭탄을 놓습니다. 작은 표적과 배를 잘 맞혔지만 내려오는 길이 늘 같아 대공포에 약했습니다.', bomber: '적의 뒤쪽 공장과 철길을 노리는 비행기입니다. 전쟁이 전선 뒤의 도시까지 번졌습니다.', fighter: '날개 한 장과 금속 몸체, 접는 바퀴로 훨씬 빨라졌습니다. 1940년 영국의 하늘을 지킨 것도 이런 전투기들이었습니다.', heavybomber: '엔진 네 개로 수천 킬로미터를 날아 폭탄 몇 톤을 떨어뜨립니다. 많은 도시와 사람들이 폭격으로 큰 고통을 겪었습니다.', jetwing: '프로펠러 없이 불을 뿜으며 날아갑니다. 1950년대 한반도의 하늘에서 제트 전투기끼리의 큰 공중전이 처음 벌어졌습니다.', gunship: '나무 높이로 숨어 날다가 솟아올라 전차를 칩니다. 1967년 베트남에 처음부터 공격용으로 만든 헬기가 나타났습니다.', attacker: '두꺼운 장갑으로 조종석을 감싸고 천천히 낮게 날며 땅 위의 적을 칩니다. 기관포로 전차의 지붕을 뚫습니다.', multirole: '공중전과 폭격, 정찰을 한 대로 해냅니다. 1970년대 말부터 컴퓨터가 조종을 도우면서 여러 나라의 주력이 되었습니다.', attackdrone: '조종사는 수천 킬로미터 떨어진 방에 앉아 있습니다. 2001년에 처음 미사일을 쏘았고, 하루 넘게 하늘에 머뭅니다.', fpv: '조종사가 화면을 보며 표적까지 몰고 가는 작은 드론입니다. 값싼 드론 한 대가 비싼 전차를 멈추면서 2020년대의 싸움터가 바뀌었습니다.', stealthwing: '전파를 흘려보내는 모양과 칠 덕분에 레이더에 거의 잡히지 않습니다. 먼저 보고 먼저 쏩니다.', stealthbomber: '꼬리가 없는 커다란 날개 모양입니다. 몰래 들어가 지하 깊은 곳까지 부수지만, 한 대 값이 나라 살림을 흔들 만큼 비쌉니다.', dronewing: '사람이 타지 않아 어떤 조종사도 견디지 못할 만큼 급하게 돕니다.', swarm: '수백 대의 작은 드론이 새 떼처럼 서로 말을 주고받으며 움직입니다. 몇 대가 떨어져도 나머지가 자리를 메웁니다.', fighter6: '조종사가 탄 한 대가 무인기 여러 대를 이끌고 납니다. 여러 나라가 2030년대를 목표로 개발하고 있습니다.', aerospace: '활주로에서 떠올라 우주까지 다녀오는 전투기입니다. 지구 반대편까지 한 시간이 걸리지 않습니다.',
  ballistic: '우주 가까이 솟았다가 떨어지는 미사일입니다. 1944년에 처음 쓰였고, 냉전 때는 대륙을 넘어 날아갈 만큼 커졌습니다.', cruise: '지도를 읽으며 땅에 붙어 나는 날개 달린 미사일입니다. 1991년 걸프 전쟁에서 수백 발이 창문을 고르듯 날아들었습니다.', hypersonic: '음속의 다섯 배가 넘는 빠르기로 방향을 바꾸며 날아갑니다. 막을 시간이 몇 분밖에 되지 않습니다. 2019년 무렵부터 배치되기 시작했습니다.', orbstrike: '궤도 위에서 쇠막대나 빛을 내리꽂습니다. 어디에 있든 몇 분이면 닿습니다.',
  galley: '노와 돛으로 가는 배입니다. 병사들이 활을 쏘고 뱃전을 맞대어 건너가 싸웠습니다.', trireme: '노 젓는 사람이 세 층으로 앉고, 뱃머리의 청동 뿔로 들이받습니다. 기원전 480년 살라미스에서 그리스를 지켰습니다.', fireship: '기름과 마른 풀을 실어 불을 붙이고 적의 배로 떠내려 보냅니다. 208년 적벽에서 큰 함대가 이 방법에 무너졌다고 전해집니다.', firedromon: '물 위에서도 꺼지지 않는 불을 관으로 뿜는 배입니다. 7세기 콘스탄티노폴리스를 지켰고, 만드는 법은 비밀로 지켜지다가 잊혔습니다.', longship: '물에 얕게 떠서 강을 거슬러 오르고 모래밭에 바로 닿는 배입니다. 노르드 사람들은 이런 배로 유럽의 바다와 강을 누볐습니다.', junk: '칸막이로 나뉜 배 밑과 방향타를 갖춘 큰 배입니다. 한 칸이 부서져도 쉽게 가라앉지 않습니다.', carrack: '먼바다를 건너는 높은 배에 대포를 실었습니다. 바다의 싸움이 부딪치기에서 쏘기로 바뀌었습니다.', turtleship: '등에 덮개를 씌우고 송곳을 꽂은 돌격선입니다. 1592년 사천 바다에서 처음 싸웠고, 적의 한가운데로 뛰어들어 대포를 쏘았습니다.', shipline: '대포 수십 문을 옆구리에 두세 층으로 실은 큰 배입니다. 한 줄로 늘어서서 쏘아 전열함이라 불렀습니다.', ironclad: '나무 배에 철판을 두르고 증기로 갑니다. 1862년 철갑함끼리의 첫 싸움에서는 서로의 포탄이 튕겨 나갔습니다.', torpedoboat: '작고 빠른 배가 물속으로 달리는 폭탄을 쏩니다. 1870년대에 나타나, 값비싼 큰 배들이 밤을 두려워하게 되었습니다.', dreadnought: '커다란 포를 모두 같은 크기로 갖춘 배입니다. 1906년에 나온 한 척이 그때까지의 전함을 모두 낡은 것으로 만들었습니다.', destroyer: '어뢰정을 막으려고 태어난 빠른 배입니다. 뒤에는 잠수함을 쫓고 수송선을 지키는 일을 맡았습니다.', submarine: '물속에 숨어 다가갑니다. 1914년 9월 잠수함 한 척이 한 시간 남짓 만에 순양함 세 척을 가라앉혔습니다.', carriergroup: '바다 위의 비행장입니다. 1942년부터는 서로의 배를 보지도 못한 채 비행기로만 싸웠습니다.', missileship: '대포 대신 미사일로 싸우는 배입니다. 수평선 너머의 적을 칩니다.', nuksub: '원자로의 힘으로 몇 달 동안 떠오르지 않습니다. 1958년에는 얼음 밑을 지나 북극점에 닿았습니다.', aegis: '레이더 하나로 수백 개의 표적을 한꺼번에 살피는 함대의 방패입니다. 이런 눈을 갖춘 첫 배는 1983년에 나왔습니다.', nucfleet: '원자로로 움직이는 큰 항공모함과 호위함의 무리입니다. 스무 해 넘게 연료를 다시 넣지 않습니다.', subdrone: '사람이 타지 않는 잠수함입니다. 몇 달 동안 바다 밑에 엎드려 기다립니다.', dronefleet: '사람이 거의 타지 않는 배들의 무리입니다. 빈 자리를 스스로 메우며 움직입니다.',
};

// ---- what the countries of 2026 have (as far as it is known in public). A weapon that is not listed here goes by the common rule of engine/arms.js
export const TODAY = {
  mbt4: 'usa russia china korea japan germany france israel poland turk', stealthwing: 'usa china russia britain japan korea israel rome norway netherlands australia norse belgium', stealthbomber: 'usa', nuksub: 'usa russia china britain france india', nucfleet: 'usa france', hypersonic: 'russia china',
  multirole: 'usa russia china korea nkorea japan taiwan india pakistan bengal israel turk egypt greece poland france britain germany rome spain sweden swiss austria netherlands belgium norse norway portugal finland canada australia brazil chile venezuela peru sgp siam vietnam java malaya burma arabia uae qat kwt oman bhr jordan morocco algiers babylon kiev bohemia hungary dacia slovakia bulgaria croatia serbia safrica kazakh belarus azerbaijan nigeria ethiopia uga ago sudan',
  gunship: 'usa russia china korea japan taiwan india pakistan israel turk egypt greece france britain germany rome spain netherlands australia venezuela peru java sgp siam vietnam arabia uae qat kwt bhr jordan morocco algiers nigeria bohemia hungary serbia belarus kazakh azerbaijan bukhara kiev persia babylon philippines ethiopia sudan ago',
  attacker: 'usa russia kiev belarus georgia armenia azerbaijan bulgaria kazakh turkmen bukhara nkorea babylon persia peru tcd sudan ethiopia korea china rome brazil', attackdrone: 'usa china turk israel persia russia kiev pakistan france britain rome germany arabia uae egypt nigeria ethiopia azerbaijan poland kazakh korea morocco algiers java turkmen babylon india',
  fpv: 'russia kiev usa china turk israel persia korea nkorea poland taiwan', cruise: 'usa russia china britain france korea taiwan israel persia india pakistan turk germany nkorea japan kiev arabia uae finland poland australia netherlands',
  ballistic: 'usa russia china nkorea korea india pakistan persia israel britain france turk arabia egypt vietnam saba taiwan belarus kazakh armenia azerbaijan algiers poland dacia greece kiev', abm: 'usa russia china israel korea japan germany uae arabia taiwan netherlands kwt qat sweden poland india',
  jammer: 'usa russia china israel korea kiev turk britain france germany india japan persia poland', spgun2: 'korea usa germany britain sweden france norway finland estonia poland turk india australia egypt kiev china russia japan netherlands rome greece qat hungary lithuania norse israel serbia slovakia bohemia sgp',
  submarine: 'usa russia china japan korea nkorea india pakistan bengal vietnam java malaya sgp burma taiwan australia persia israel turk egypt algiers safrica greece rome france britain spain portugal germany netherlands norway sweden poland canada brazil chile colombia ecuador peru venezuela',
  aegis: 'usa japan korea spain norway australia china britain france rome india netherlands germany norse russia', carriergroup: 'usa china india britain france rome spain japan russia',
};
// what is on the drawing boards of 2026: nation, weapon, how far it is
export const TODAY_RUN = [['turk', 'stealthwing', .5], ['korea', 'laserad', .35], ['usa', 'fighter6', .3], ['china', 'fighter6', .3], ['britain', 'fighter6', .2], ['japan', 'fighter6', .2], ['france', 'fighter6', .15], ['india', 'stealthwing', .3], ['usa', 'hypersonic', .7], ['korea', 'nuksub', .15], ['australia', 'nuksub', .2], ['israel', 'laserad', .6], ['nkorea', 'hypersonic', .5], ['persia', 'hypersonic', .5]];
