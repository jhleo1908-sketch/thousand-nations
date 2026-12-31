// 천 개의 나라 - core rule tables. Every other data file refers to the keys defined here.
// Effects use the keys of EFFECTS. '%' effects are fractions (0.1 = +10%), '+' effects are flat numbers.

import { NEW, OLD } from './arms.js';

// ---------------------------------------------------------------- calendar
export const ERAS = [
  { key: 'ancient',    ko: '고대', from: -4000, to: -800, step: 40, men: 1000 },
  { key: 'classical',  ko: '고전', from: -800,  to: 500,  step: 20, men: 3000 },
  { key: 'medieval',   ko: '중세', from: 500,   to: 1400, step: 15, men: 3000 },
  { key: 'earlymodern',ko: '근세', from: 1400,  to: 1750, step: 5,  men: 4000 },
  { key: 'industrial', ko: '산업', from: 1750,  to: 1900, step: 2,  men: 8000 },
  { key: 'worldwar',   ko: '대전', from: 1900,  to: 1950, step: 1,  men: 15000 },
  { key: 'information',ko: '정보', from: 1950,  to: 2030, step: 2,  men: 10000 },
  { key: 'future',     ko: '미래', from: 2030,  to: 2300, step: 5,  men: 5000 },
];
export const END_YEAR = 2300;
export const PLANET_AREA_SCALE = 1.5; // the planet keeps Earth's continents but has 1.5 times its surface

export const SCENARIOS = [
  { key: 'dawn',   year: -4000, ko: '문명의 새벽',     desc: '강가의 작은 부족에서 시작해 6천 년 역사를 처음부터 씁니다.' },
  { key: 'sages',  year: -500,  ko: '현인들의 시대',   desc: '춘추의 열국과 페르시아 대왕, 아테네와 스파르타, 인도의 열여섯 나라가 겨룹니다.' },
  { key: 'empire', year: -200,  ko: '제국의 시대',     desc: '로마와 카르타고, 한나라와 흉노가 맞서는 고전 시대입니다.' },
  { key: 'three',  year: 600,   ko: '세 나라의 시대',   desc: '고구려·백제·신라가 다투고 수나라와 돌궐, 사산과 동로마가 하늘을 나눕니다.' },
  { key: 'steppe', year: 1200,  ko: '초원의 폭풍',     desc: '몽골 통일 직전, 고려와 금·남송, 십자군과 술탄들의 세계입니다.' },
  { key: 'musket', year: 1592,  ko: '화승총의 시대',   desc: '왜군이 부산 앞바다에 나타난 봄, 무굴과 오스만, 스페인과 잉글랜드의 세계입니다.' },
  { key: 'sail',   year: 1700,  ko: '대항해와 왕조',   desc: '청과 무굴, 오스만, 대서양을 건넌 유럽 왕국들이 경쟁합니다.' },
  { key: 'power',  year: 1900,  ko: '열강의 시대',     desc: '대한제국의 선택, 그리고 세계대전을 앞둔 열강의 세계입니다.' },
  { key: 'today',  year: 2026,  ko: '오늘의 세계',     desc: '현재의 나라들로 시작해 미래를 직접 만들어 갑니다.' },
];

// ---------------------------------------------------------------- effects vocabulary
export const EFFECTS = {
  farm:   ['식량 부양력', '%'], growth: ['인구 성장률', '%'], prod: ['1인당 생산', '%'], tax: ['세입', '%'],
  trade:  ['교역 수입', '%'],   mat: ['자재 생산', '%'],      build: ['건설 속도', '%'], manp: ['인력 한도', '%'],
  res:    ['연구', '%'],        cult: ['문화력', '%'],        auth: ['턴당 권위', '+'],  stab: ['안정도', '+'],
  legit:  ['정통성', '+'],      corr: ['부패', '+'],          weary: ['전쟁 피로 증가', '%'], admin: ['행정력', '%'],
  integ:  ['통합 속도', '%'],   assim: ['문화 동화 속도', '%'], toler: ['관용', '+'],    unrest: ['지방 불안', '+'],
  infl:   ['외교 영향력', '%'], dipl: ['다른 나라의 호감', '+'],
  atk:    ['군단 공격력', '%'], dfn: ['군단 방어력', '%'],    inf: ['보병 전투력', '%'], mob: ['기동 병과 전투력', '%'],
  rng:    ['화력 병과 전투력', '%'], eng: ['공병 전투력', '%'], air: ['항공 전투력', '%'], msl: ['미사일 전투력', '%'],
  nav:    ['해군 전투력', '%'], morale: ['사기', '%'],        org: ['부대 사기 회복', '%'], siege: ['공성 능력', '%'],
  fort:   ['요새 방어력', '%'], supply: ['보급 능력', '%'],   move: ['이동력', '+'],     reinf: ['병력 보충 속도', '%'],
  upkeep: ['군대 유지비', '%'], recruit: ['편성 비용', '%'],  xp: ['신규 부대 경험', '+'], amph: ['상륙 작전', '%'],
  vision: ['시야', '+'],        colon: ['개척 속도', '%'],    plague: ['역병 피해', '%'], space: ['우주 사업 속도', '%'],
  'est.noble': ['귀족 만족도', '+'], 'est.army': ['군부 만족도', '+'], 'est.clergy': ['성직자 만족도', '+'], 'est.merchant': ['상인 만족도', '+'],
  'est.peasant': ['농민 만족도', '+'], 'est.worker': ['노동자 만족도', '+'], 'est.intel': ['지식인 만족도', '+'],
  'pow.noble': ['귀족 영향력', '%'], 'pow.army': ['군부 영향력', '%'], 'pow.clergy': ['성직자 영향력', '%'], 'pow.merchant': ['상인 영향력', '%'],
  'pow.peasant': ['농민 영향력', '%'], 'pow.worker': ['노동자 영향력', '%'], 'pow.intel': ['지식인 영향력', '%'],
};
// lower is better for these when choosing colours in the UI
export const NEGATIVE_GOOD = ['corr', 'weary', 'unrest', 'upkeep', 'recruit', 'plague'];

// ---------------------------------------------------------------- technologies: 8 eras x 5 branches x 3
export const BRANCHES = [
  { key: 'agr', ko: '농업·생활' }, { key: 'eng', ko: '공학·산업' }, { key: 'mil', ko: '군사' },
  { key: 'nav', ko: '교통·항해' }, { key: 'sci', ko: '사상·학문' },
];
// [id, name, era, branch, historical year, prerequisites, effects, one-line description]
const T = [
  // 고대
  ['pottery','토기와 곳간',0,'agr',-3950,[],{farm:.5},'곡식을 저장하면서 한곳에 머무는 마을이 커집니다.'],
  ['irrigation','관개 농법',0,'agr',-3600,['pottery'],{farm:.9},'강물을 논밭으로 끌어들여 수확을 크게 늘립니다.'],
  ['calendar','역법',0,'agr',-2700,['irrigation','writing'],{farm:.4,res:.05},'씨 뿌릴 날과 홍수를 미리 셈합니다.'],
  ['bronze','청동 주조',0,'eng',-3300,['pottery'],{prod:.05,mat:.2},'구리와 주석을 섞어 단단한 도구와 무기를 만듭니다.'],
  ['masonry','석조 건축',0,'eng',-2800,['bronze'],{build:.1,fort:.1},'돌을 다듬어 성벽과 거대한 기념물을 세웁니다.'],
  ['husbandry','목축과 쟁기',0,'eng',-3400,['pottery'],{farm:.7,mat:.1},'소와 말의 힘으로 밭을 갈고 짐을 나릅니다.'],
  ['archery','활과 사냥꾼',0,'mil',-3800,[],{rng:.05},'먼 거리에서 적을 맞히는 전투 방식이 자리 잡습니다.'],
  ['spearline','청동 창병',0,'mil',-2600,['bronze'],{inf:.05,morale:.05},'같은 무기를 든 병사들이 줄을 맞춰 싸웁니다.'],
  ['chariotry','병거 전술',0,'mil',-1900,['husbandry','wheel','spearline'],{mob:.05},'말이 끄는 병거가 평원을 지배합니다.'],
  ['boat','돛과 배',0,'nav',-3700,[],{trade:.05},'강과 가까운 바다로 사람과 물건을 실어 나릅니다.'],
  ['wheel','바퀴와 수레',0,'nav',-3400,['husbandry'],{supply:.1,trade:.05},'무거운 짐을 먼 곳까지 옮깁니다.'],
  ['caravan','대상 교역로',0,'nav',-2200,['wheel','boat'],{trade:.2,vision:1},'오아시스와 고개를 잇는 장삿길이 열립니다.'],
  ['kingship','왕권 사상',0,'sci',-3100,[],{auth:.5,admin:.1},'하늘이 내린 지도자라는 생각이 부족을 하나로 묶습니다.'],
  ['writing','문자',0,'sci',-3200,['pottery'],{res:.1,admin:.1},'세금과 약속, 역사를 기록합니다.'],
  ['lawcode','성문법',0,'sci',-1800,['writing','kingship'],{stab:4,corr:-3},'돌에 새긴 법이 왕의 말보다 오래갑니다.'],
  // 고전
  ['ironplow','철제 농기구',1,'agr',-600,['ironwork','irrigation'],{farm:.6},'쇠날 쟁기가 굳은 땅까지 갈아엎습니다.'],
  ['aqueduct','수로와 위생',1,'agr',-300,['engineering'],{farm:.25,growth:.1,plague:-.1},'맑은 물이 큰 도시의 인구를 떠받칩니다.'],
  ['multicrop','이모작과 지력 관리',1,'agr',-100,['ironplow','calendar'],{farm:.4},'땅을 쉬게 하고 거름을 주어 한 해 두 번 거둡니다.'],
  ['ironwork','제철',1,'eng',-780,['bronze'],{prod:.12,mat:.25},'흔한 철로 무기와 농기구를 넉넉히 만듭니다.'],
  ['engineering','토목 공학',1,'eng',-400,['masonry','ironwork'],{prod:.06,build:.15,siege:.1},'다리와 성벽, 공성 장비를 계산해서 짓습니다.'],
  ['concrete','아치와 콘크리트',1,'eng',-150,['engineering'],{prod:.05,build:.15,cult:.1},'넓은 지붕과 거대한 경기장을 올립니다.'],
  ['phalanx','밀집 대형',1,'mil',-650,['spearline','ironwork'],{inf:.05,dfn:.05},'방패를 겹친 시민 병사들이 벽처럼 나아갑니다.'],
  ['cavalry','기병 전술',1,'mil',-700,['chariotry'],{mob:.05,move:.2},'말 위에서 싸우는 전사들이 병거를 대신합니다.'],
  ['siegecraft','공성술',1,'mil',-380,['engineering','phalanx'],{siege:.2},'투석기와 공성탑으로 성벽을 무너뜨립니다.'],
  ['trireme','군선 건조',1,'nav',-600,['boat'],{nav:.05,trade:.1},'노잡이 수백 명이 움직이는 군선이 바다를 가릅니다.'],
  ['roads','포장도로와 역참',1,'nav',-300,['wheel','engineering'],{supply:.15,admin:.1},'군대와 명령이 같은 길로 빠르게 달립니다.'],
  ['silkroad','장거리 교역망',1,'nav',-130,['caravan','currency'],{trade:.3,vision:2,infl:.1},'대륙의 양 끝이 상인들의 길로 이어집니다.'],
  ['currency','화폐 주조',1,'sci',-600,['bronze','writing'],{prod:.08,tax:.15},'동전이 시장과 세금을 바꿉니다.'],
  ['philosophy','철학과 학당',1,'sci',-500,['lawcode'],{res:.15,cult:.1},'세상의 이치와 나라의 도리를 묻습니다.'],
  ['bureaucracy','관료제',1,'sci',-220,['philosophy','currency'],{admin:.35,corr:2},'시험과 문서로 넓은 땅을 다스립니다.'],
  // 중세
  ['heavyplow','무거운 쟁기와 삼포제',2,'agr',700,['ironplow'],{farm:.25},'차지고 무거운 땅까지 농토로 바꿉니다.'],
  ['watermill','물레방아와 풍차',2,'agr',900,['engineering','multicrop'],{farm:.12,prod:.07},'물과 바람이 곡식을 빻고 쇠를 두드립니다.'],
  ['transplant','신품종과 이앙법',2,'agr',1050,['multicrop','paper'],{farm:.25,growth:.05},'모내기와 빨리 익는 볍씨가 인구를 늘립니다.'],
  ['castle','석성 축조',2,'eng',950,['concrete'],{fort:.2},'험한 산과 언덕마다 돌로 쌓은 성이 들어섭니다.'],
  ['guild','수공업 조합',2,'eng',1100,['currency','watermill'],{prod:.08,trade:.1},'장인들이 기술과 품질을 스스로 지킵니다.'],
  ['gunpowder','화약',2,'eng',1000,['paper','ironwork'],{siege:.15,rng:.05},'불을 뿜는 새로운 무기의 시대가 싹틉니다.'],
  ['stirrup','등자와 중기병',2,'mil',600,['cavalry'],{mob:.1},'발을 디딘 기병의 돌격이 전장을 가릅니다.'],
  ['crossbow','강력한 활과 석궁',2,'mil',1030,['castle','archery'],{rng:.1},'갑옷을 꿰뚫는 활이 기사를 쓰러뜨립니다.'],
  ['nomadwar','유목 기동전',2,'mil',1150,['stirrup'],{mob:.05,move:.3,org:.1},'빠른 이동과 거짓 후퇴로 대군을 포위합니다.'],
  ['compass','나침반',2,'nav',1080,['trireme','paper'],{trade:.1,vision:2},'육지가 보이지 않아도 방향을 잃지 않습니다.'],
  ['shipbuilding','대형 범선 조선술',2,'nav',1150,['compass'],{nav:.1,trade:.1,amph:.1},'칸막이 선체와 여러 돛으로 많은 짐을 싣습니다.'],
  ['seatrade','해상 교역 조합',2,'nav',1250,['shipbuilding','guild'],{trade:.25,tax:.05},'항구 도시들이 손잡고 바닷길을 지킵니다.'],
  ['feudalism','봉토와 율령',2,'sci',620,['bureaucracy'],{manp:.15,admin:.1},'땅과 의무를 묶어 넓은 영토를 나누어 지킵니다.'],
  ['paper','제지와 목판 인쇄',2,'sci',750,['bureaucracy'],{res:.15,prod:.03,cult:.1},'값싼 책이 지식을 널리 퍼뜨립니다.'],
  ['university','서원과 대학',2,'sci',1100,['paper','philosophy'],{res:.15,admin:.05},'스승과 학생이 모여 학문을 이어 갑니다.'],
  // 근세
  ['newcrops','신대륙 작물',3,'agr',1560,['caravel','heavyplow'],{farm:.3,growth:.05},'옥수수와 감자, 고구마가 산비탈까지 밭으로 만듭니다.'],
  ['drainage','간척과 배수',3,'agr',1620,['watermill'],{farm:.1,build:.05},'바다와 늪을 메워 새 농토를 얻습니다.'],
  ['rotation','사윤작법',3,'agr',1710,['drainage','newcrops'],{farm:.18},'순무와 토끼풀로 땅을 놀리지 않습니다.'],
  ['printing','활판 인쇄',3,'eng',1440,['paper','guild'],{res:.15,prod:.08,cult:.1},'활자로 찍은 책이 생각의 속도를 바꿉니다.'],
  ['starfort','성형 요새',3,'eng',1530,['castle','cannon'],{fort:.2},'별 모양의 낮고 두꺼운 성벽이 포탄을 흘려보냅니다.'],
  ['manufacture','매뉴팩처',3,'eng',1610,['guild','printing'],{prod:.2,mat:.2},'한 지붕 아래 일을 나누어 물건을 쏟아 냅니다.'],
  ['cannon','야전 대포',3,'mil',1480,['gunpowder'],{rng:.1,siege:.2},'바퀴 달린 대포가 전장을 따라다닙니다.'],
  ['musket','화승총',3,'mil',1520,['gunpowder','crossbow'],{inf:.05},'짧은 훈련으로 갑옷을 꿰뚫는 병사를 길러 냅니다.'],
  ['linetactics','선형 전술',3,'mil',1690,['musket','sovereignty'],{inf:.1,morale:.1},'엄격한 훈련으로 줄지어 일제 사격을 퍼붓습니다.'],
  ['caravel','대양 항해',3,'nav',1460,['shipbuilding','compass'],{trade:.15,vision:4,colon:.3},'먼 바다를 건너 새로운 대륙에 닿습니다.'],
  ['charter','특허 회사',3,'nav',1602,['caravel','seatrade'],{prod:.08,trade:.25,colon:.3},'주식으로 모은 돈이 바다 건너 상관을 세웁니다.'],
  ['shipofline','전열함',3,'nav',1650,['caravel','cannon'],{nav:.1},'수십 문의 대포를 실은 군함이 해전을 바꿉니다.'],
  ['humanism','인문주의',3,'sci',1450,['university'],{cult:.2,toler:5},'사람과 고전을 새롭게 바라봅니다.'],
  ['scimethod','과학 혁명',3,'sci',1660,['humanism','printing'],{res:.25,prod:.06},'실험과 수학으로 자연의 법칙을 밝힙니다.'],
  ['sovereignty','주권 국가론',3,'sci',1650,['humanism','feudalism'],{admin:.25,auth:.3},'국경 안의 모든 것은 한 정부 아래 놓입니다.'],
  // 산업
  ['vaccine','종두와 공중위생',4,'agr',1800,['scimethod'],{growth:.4,farm:.1,plague:-.3},'예방 접종과 하수도가 사망률을 끌어내립니다.'],
  ['mechfarm','농업 기계화',4,'agr',1842,['rotation','steam'],{farm:.35},'수확기와 탈곡기가 일손을 대신합니다.'],
  ['minefert','광물 비료',4,'agr',1862,['mechfarm'],{farm:.35},'구아노와 인산이 지친 땅을 되살립니다.'],
  ['steam','증기 기관',4,'eng',1772,['manufacture','scimethod'],{prod:.32,mat:.3},'석탄의 불이 기계를 쉬지 않고 돌립니다.'],
  ['steel','제강',4,'eng',1856,['steam'],{prod:.2,mat:.4,build:.15},'값싼 강철이 철도와 다리, 대포가 됩니다.'],
  ['electricity','전기',4,'eng',1880,['steel','scimethod'],{prod:.28,res:.1},'밤을 밝히고 공장을 새로 설계합니다.'],
  ['rifling','강선 소총',4,'mil',1849,['linetactics','steam'],{inf:.1},'멀리, 정확히 쏘는 소총이 밀집 대형을 무너뜨립니다.'],
  ['breechload','후장식 대포',4,'mil',1862,['steel','rifling'],{rng:.1,siege:.2},'뒤로 장전하는 강철 대포가 더 빠르고 멀리 쏩니다.'],
  ['genstaff','참모 본부와 동원',4,'mil',1870,['rifling','telegraph'],{org:.15,manp:.2,supply:.1},'철도 시간표에 맞춰 대군을 움직입니다.'],
  ['railway','철도',4,'nav',1830,['steam'],{prod:.12,supply:.25,trade:.15},'내륙의 거리가 하루 만에 줄어듭니다.'],
  ['telegraph','전신',4,'nav',1844,['railway','electricmag'],{admin:.2,infl:.1},'명령과 소식이 전선을 타고 순식간에 전해집니다.'],
  ['ironclad','증기 철갑함',4,'nav',1860,['steam','shipofline'],{nav:.1,trade:.1},'바람 없이도 움직이는 강철 군함이 등장합니다.'],
  ['enlightenment','계몽사상',4,'sci',1760,['scimethod','sovereignty'],{res:.1,cult:.1,toler:8},'왕도 법 아래 있다는 생각이 번져 갑니다.'],
  ['electricmag','전자기학',4,'sci',1831,['scimethod'],{res:.2},'전기와 자석이 하나의 힘임을 밝혀냅니다.'],
  ['nationalism','민족주의와 노동 운동',4,'sci',1848,['enlightenment'],{manp:.2,assim:.3,'pow.worker':.3},'민족과 계급이 역사의 새 주인공으로 나섭니다.'],
  // 대전
  ['synthfert','합성 비료',5,'agr',1913,['minefert','electricity'],{farm:.35},'공기에서 비료를 만들어 수십억 명을 먹입니다.'],
  ['coldchain','냉장 유통',5,'agr',1922,['electricity','automobile'],{farm:.12,trade:.05},'고기와 과일이 계절과 바다를 건넙니다.'],
  ['antibiotics','항생제',5,'agr',1942,['vaccine','petrochem'],{growth:.4,farm:.05,plague:-.3},'한때 치명적이던 감염병이 약으로 낫습니다.'],
  ['assembly','조립 라인',5,'eng',1913,['steel','electricity'],{prod:.32,mat:.3,recruit:-.1},'흐르는 작업대에서 자동차와 무기가 쏟아집니다.'],
  ['petrochem','석유 화학',5,'eng',1920,['assembly'],{prod:.2,mat:.2},'석유가 연료와 섬유, 플라스틱이 됩니다.'],
  ['nuclear','핵분열',5,'eng',1942,['modernphys','petrochem'],{prod:.03},'원자핵의 힘이 전쟁과 전력의 의미를 바꿉니다.'],
  ['trench','기관총과 참호',5,'mil',1905,['breechload','genstaff'],{dfn:.15,inf:.05},'몇 정의 기관총이 돌격하는 연대를 멈춰 세웁니다.'],
  ['aviation','군용 항공',5,'mil',1915,['automobile','trench'],{air:.05,vision:3},'하늘이 새로운 전장이 됩니다.'],
  ['armor','기갑전',5,'mil',1934,['trench','automobile','assembly'],{mob:.1,move:.4},'전차 집단이 전선을 뚫고 깊숙이 파고듭니다.'],
  ['dreadnought','거함 건조',5,'nav',1906,['ironclad','steel'],{nav:.1},'거대한 주포를 실은 전함이 국력의 상징이 됩니다.'],
  ['automobile','자동차 도로',5,'nav',1911,['railway','steel'],{prod:.14,supply:.15,move:.3},'도로망이 마을과 전선을 촘촘히 잇습니다.'],
  ['carrier','항공모함과 잠수함',5,'nav',1927,['dreadnought','aviation'],{nav:.1,amph:.2},'바다 밑과 하늘에서 함대의 운명이 갈립니다.'],
  ['totalecon','총력전 경제',5,'sci',1916,['nationalism','assembly'],{manp:.25,mat:.2,recruit:-.1},'공장과 가정까지 전쟁에 동원합니다.'],
  ['massdem','보통선거와 대중정치',5,'sci',1919,['nationalism'],{legit:5,stab:2,cult:.1},'모든 시민이 표와 라디오로 정치에 참여합니다.'],
  ['modernphys','현대 물리학',5,'sci',1905,['electricmag','electricity'],{res:.25},'시간과 원자를 보는 눈이 완전히 달라집니다.'],
  // 정보
  ['greenrev','녹색 혁명',6,'agr',1963,['synthfert'],{farm:.65,growth:.1},'다수확 품종이 굶주림을 크게 줄입니다.'],
  ['welfare','복지 제도',6,'agr',1955,['massdem','antibiotics'],{stab:4,growth:-.15,'est.worker':6},'질병과 노후를 사회가 함께 책임집니다.'],
  ['biotech','생명 공학',6,'agr',1992,['greenrev','computer'],{farm:.2,plague:-.2,res:.1},'유전자를 읽고 고쳐 씁니다.'],
  ['computer','전자계산기',6,'eng',1955,['nuclear','modernphys'],{res:.25,prod:.45},'계산과 기록이 기계의 몫이 됩니다.'],
  ['automation','공장 자동화',6,'eng',1976,['computer'],{prod:.6,mat:.3},'로봇 팔이 밤낮없이 물건을 만듭니다.'],
  ['renewable','재생 에너지',6,'eng',2008,['automation','climatesci'],{prod:.12,dipl:3},'햇빛과 바람이 석유를 대신하기 시작합니다.'],
  ['jetage','제트기와 기계화 전력',6,'mil',1954,['armor','aviation'],{air:.1,mob:.05,move:.4},'소리보다 빠른 전투기와 장갑차가 함께 움직입니다.'],
  ['missile','탄도 미사일',6,'mil',1958,['nuclear','jetage'],{msl:.1},'대륙 반대편까지 30분이면 닿습니다.'],
  ['precision','정밀 타격과 사이버전',6,'mil',1995,['missile','internet'],{atk:.1,air:.1,supply:.1},'정보를 쥔 쪽이 먼저 보고 먼저 맞힙니다.'],
  ['container','컨테이너 물류',6,'nav',1957,['automobile','dreadnought'],{trade:.35,prod:.22},'같은 크기의 상자가 세계 무역을 다시 짭니다.'],
  ['satellite','인공위성',6,'nav',1960,['missile'],{vision:99,space:.2,res:.05},'우주에서 지구 전체를 내려다봅니다.'],
  ['internet','인터넷',6,'nav',1991,['computer','satellite'],{res:.25,prod:.38,trade:.1},'세계의 컴퓨터가 하나로 이어집니다.'],
  ['humanrights','인권과 국제기구',6,'sci',1950,['massdem'],{toler:10,infl:.2,dipl:5},'국경을 넘는 권리와 규칙을 세웁니다.'],
  ['globalfin','세계화와 금융',6,'sci',1986,['container','computer'],{trade:.25,tax:.1,prod:.14},'자본이 하루에도 몇 번씩 지구를 돕니다.'],
  ['climatesci','기후 과학',6,'sci',1990,['satellite','humanrights'],{res:.1},'인류가 바꾼 하늘을 숫자로 증명합니다.'],
  // 미래
  ['synthfood','합성 식량',7,'agr',2046,['biotech'],{farm:.25,mat:.1},'세포와 빛으로 식탁을 차립니다.'],
  ['longevity','수명 연장',7,'agr',2082,['synthfood','agi'],{farm:.06,growth:.2,stab:3},'늙음을 늦추는 치료가 일상이 됩니다.'],
  ['ecodesign','생태 재설계',7,'agr',2140,['longevity','fusion'],{farm:.15,dipl:5},'사막과 바다를 다시 살려 냅니다.'],
  ['fusion','핵융합 발전',7,'eng',2050,['renewable','quantum'],{prod:.6,mat:.4},'작은 태양이 도시를 밝힙니다.'],
  ['nanofab','나노 제조',7,'eng',2088,['fusion','agi'],{prod:.6,build:.4},'원자를 쌓아 물건을 만듭니다.'],
  ['quantum','양자 계산',7,'eng',2038,['internet','biotech'],{res:.3,prod:.1},'풀 수 없던 문제들이 풀리기 시작합니다.'],
  ['dronewar','무인 군단',7,'mil',2034,['precision'],{mob:.1,air:.1,weary:-.2},'기계 병사들이 전선의 맨 앞에 섭니다.'],
  ['exosuit','강화 외골격과 방호막',7,'mil',2070,['dronewar','fusion'],{inf:.15,fort:.3},'한 사람이 전차 한 대의 몫을 합니다.'],
  ['orbitalarm','궤도 무기',7,'mil',2112,['exosuit','spacelift'],{msl:.2,air:.1},'하늘 위의 하늘에서 전쟁을 끝냅니다.'],
  ['vactrain','진공 열차',7,'nav',2052,['quantum','renewable'],{supply:.3,prod:.15,move:.5},'대륙 끝에서 끝까지 세 시간이면 갑니다.'],
  ['spacelift','궤도 승강기',7,'nav',2098,['nanofab','vactrain'],{space:.5,trade:.2},'우주로 가는 길이 승강기처럼 쉬워집니다.'],
  ['starship','항성 추진',7,'nav',2200,['spacelift','orbitalarm','postscarcity'],{space:.5},'다른 별로 떠날 배를 설계합니다.'],
  ['agi','범용 인공지능',7,'sci',2044,['quantum'],{res:.5,prod:.6,admin:.3},'사람만큼 넓게 생각하는 기계가 깨어납니다.'],
  ['postscarcity','탈희소 경제',7,'sci',2125,['nanofab','agi'],{prod:.5,stab:5},'누구나 필요한 것을 얻는 시대가 옵니다.'],
  ['planetary','행성 의식',7,'sci',2160,['postscarcity','ecodesign'],{infl:.5,toler:15,dipl:10},'인류가 스스로를 하나의 문명으로 여깁니다.'],
];
export const TECHS = T.map(([id, ko, era, branch, year, req, eff, desc]) => ({ id, ko, era, branch, year, req, eff, desc }));

// ---------------------------------------------------------------- resources found in provinces
// kind: strategic (needed by units/buildings), bonus (food/material), luxury (trade)
// ---------------------------------------------------------------- what makes a place special. Every province has one to three of these, with a name of its own (content/places).
// fx: small lasting effects in this province only. farm trade prod tax mat man res cult grow = share, def = share of defence, un = unrest, ig = speed of integration
export const FEATS = {
  granary:  { ko: '곡창',           ic: 'r_grain',   fx: { farm: .12 } },               garden:   { ko: '특산 작물',       ic: 'r_spice',   fx: { farm: .05, trade: .06 } },
  pasture:  { ko: '목초지',         ic: 'r_horse',   fx: { man: .15, farm: .03 } },     fishery:  { ko: '황금 어장',       ic: 'r_fish',    fx: { farm: .07, trade: .03 } },
  woods:    { ko: '울창한 숲',       ic: 'r_timber',  fx: { mat: .2 } },                 mine:     { ko: '이름난 광산',     ic: 'r_iron',    fx: { mat: .15, prod: .04 } },
  treasure: { ko: '보물의 땅',       ic: 'r_gems',    fx: { tax: .1 } },                 craft:    { ko: '장인의 고장',     ic: 'k_prod',    fx: { prod: .08 } },
  market:   { ko: '큰 장터',         ic: 'k_trade',   fx: { trade: .12 } },              harbor:   { ko: '좋은 항구',       ic: 'k_port',    fx: { trade: .1 } },
  route:    { ko: '교역로의 길목',   ic: 'trade',     fx: { trade: .08, tax: .03 } },    strait:   { ko: '해협의 열쇠',     ic: 't_compass', fx: { trade: .06, def: .08 } },
  river:    { ko: '큰 물길',         ic: 'ter_sea',   fx: { farm: .05, trade: .06 } },   oasis:    { ko: '오아시스',       ic: 'ter_jungle', fx: { farm: .08, trade: .05 } },
  pass:     { ko: '길목의 요충지',   ic: 'pass',      fx: { def: .14 } },                fortress: { ko: '철옹성',         ic: 'k_fort',    fx: { def: .18 } },
  wild:     { ko: '험한 땅',         ic: 'ter_mountain', fx: { def: .1, grow: -.02 } },  frost:    { ko: '혹한의 땅',       ic: 'ter_ice',   fx: { def: .16, farm: -.04 } },
  capital:  { ko: '유서 깊은 도읍',   ic: 'capital',   fx: { tax: .05, ig: .2 } },        shrine:   { ko: '신앙의 중심',     ic: 'k_faith',   fx: { un: -3, cult: .1 } },
  learning: { ko: '배움의 고장',     ic: 'k_learn',   fx: { res: .1 } },                 art:      { ko: '예술의 고장',     ic: 'culture',   fx: { cult: .12 } },
  warriors: { ko: '용맹한 사람들',   ic: 'k_camp',    fx: { man: .12 } },                frontier: { ko: '변방의 기질',     ic: 'd_frontier', fx: { man: .08, def: .05, un: 2 } },
  stubborn: { ko: '꺾이지 않는 땅',   ic: 'unrest',    fx: { def: .08 } },                melting:  { ko: '여러 겨레의 어울림', ic: 'people', fx: { trade: .05, ig: .2 } },
  healthy:  { ko: '살기 좋은 땅',     ic: 'pop',       fx: { grow: .05 } },               wonder:   { ko: '자연의 경이',     ic: 'eye',       fx: { cult: .08 } },
  ruins:    { ko: '옛 문명의 자취',   ic: 'c_found',   fx: { cult: .1 } },                legend:   { ko: '이야기의 땅',     ic: 'star',      fx: { cult: .06, un: -2 } },
  industry: { ko: '공업의 중심',     ic: 'settings',  fx: { prod: .1 }, era: 4 },        energy:   { ko: '에너지의 땅',     ic: 'r_oil',     fx: { tax: .08, prod: .04 }, era: 4 },
  science:  { ko: '첨단의 도시',     ic: 'research',  fx: { res: .12, prod: .04 }, era: 5 }, sky:  { ko: '우주로 가는 길',   ic: 'v_star',    fx: { res: .1 }, era: 6 },
}; // era: works only for an owner who has reached that age of knowledge
export const RESOURCES = {
  copper: { ko: '구리', kind: 'strategic', from: -4000 }, horse: { ko: '말', kind: 'strategic', from: -4000 }, iron: { ko: '철', kind: 'strategic', from: -1200 },
  coal: { ko: '석탄', kind: 'strategic', from: 1700 }, oil: { ko: '석유', kind: 'strategic', from: 1860 }, uranium: { ko: '우라늄', kind: 'strategic', from: 1940 }, rare: { ko: '희토류', kind: 'strategic', from: 1970 },
  timber: { ko: '목재', kind: 'bonus', from: -4000 }, stone: { ko: '석재', kind: 'bonus', from: -4000 }, fish: { ko: '어장', kind: 'bonus', from: -4000 }, grain: { ko: '곡창', kind: 'bonus', from: -4000 },
  gold: { ko: '금', kind: 'luxury', from: -4000 }, silver: { ko: '은', kind: 'luxury', from: -4000 }, salt: { ko: '소금', kind: 'luxury', from: -4000 }, silk: { ko: '비단', kind: 'luxury', from: -3000 },
  spice: { ko: '향신료', kind: 'luxury', from: -3000 }, gems: { ko: '보석', kind: 'luxury', from: -4000 }, fur: { ko: '모피', kind: 'luxury', from: -4000 }, ivory: { ko: '상아', kind: 'luxury', from: -4000 },
  wine: { ko: '포도주', kind: 'luxury', from: -4000 }, cotton: { ko: '면화', kind: 'luxury', from: -3000 }, tea: { ko: '차', kind: 'luxury', from: -200 }, coffee: { ko: '커피', kind: 'luxury', from: 1400 },
  sugar: { ko: '설탕', kind: 'luxury', from: 300 }, rubber: { ko: '고무', kind: 'luxury', from: 1840 }, incense: { ko: '향료', kind: 'luxury', from: -3000 }, ceramics: { ko: '도자기 흙', kind: 'luxury', from: -4000 },
};

// ---------------------------------------------------------------- unit types
// cat: inf mob rng eng air msl nav. sh = shock/assault, fi = fire, df = defence, mv = movement (provinces per turn)
// cost = multiple of (men x reference income of the era); need = strategic resource
const U = [
  // id, name, cat, tier, era, tech, sh, fi, df, mv, cost, need
  ['warrior','부족 전사','inf',0,0,null,5,0,5,2,1.0,null],
  ['spear','청동 창병','inf',1,0,'spearline',8,0,10,2,1.3,null],
  ['heavyinf','철갑 보병','inf',2,1,'phalanx',14,1,16,2,1.6,null],
  ['pikeman','장창 보병','inf',3,2,'feudalism',20,2,25,2,1.6,null],
  ['musketeer','화승총병','inf',4,3,'musket',20,16,26,2,1.7,null],
  ['lineinf','전열 보병','inf',5,3,'linetactics',26,26,36,2.2,1.8,null],
  ['rifleman','소총병','inf',6,4,'rifling',30,46,56,2.6,1.9,null],
  ['trenchinf','기관총 보병','inf',7,5,'trench',42,70,100,3,2.0,null],
  ['mechinf','기계화 보병','inf',8,6,'jetage',110,120,160,5,3.0,null],
  ['exoinf','외골격 보병','inf',9,7,'exosuit',230,220,300,6,3.6,null],
  ['chariot','병거','mob',0,0,'chariotry',13,3,6,3,2.4,'horse'],
  ['horseman','기병','mob',1,1,'cavalry',18,2,10,3.4,2.4,'horse'],
  ['knight','중기병','mob',2,2,'stirrup',32,1,18,3,3.2,'horse'],
  ['horsearcher','궁기병','mob',3,2,'nomadwar',26,16,16,4.2,2.6,'horse'],
  ['dragoon','용기병','mob',4,3,'linetactics',38,16,24,3.8,2.6,'horse'],
  ['lancer','근대 기병','mob',5,4,'genstaff',46,34,40,4,2.4,'horse'],
  ['tank','전차','mob',6,5,'armor',130,70,80,5,4.2,'oil'],
  ['mbt','주력 전차','mob',7,6,'jetage',220,130,170,6,5.0,'oil'],
  ['robotank','무인 전차','mob',8,7,'dronewar',380,240,280,7,5.0,'rare'],
  ['archer','궁병','rng',0,0,'archery',2,8,4,2,1.1,null],
  ['crossbowman','석궁·장궁병','rng',1,2,'crossbow',4,24,14,2,1.6,null],
  ['fieldgun','야전 포병','rng',2,3,'cannon',4,40,12,1.8,3.0,'iron'],
  ['rifledgun','후장포 포병','rng',3,4,'breechload',6,84,26,2.4,3.2,'iron'],
  ['howitzer','곡사포 포병','rng',4,5,'trench',10,150,50,2.8,3.4,'iron'],
  ['rocketart','로켓 포병','rng',5,6,'missile',20,280,90,5,4.0,'oil'],
  ['railgun','전자기포 포대','rng',6,7,'fusion',40,520,170,6,4.4,'rare'],
  ['catapult','투석기','eng',0,1,'siegecraft',2,10,4,1.6,2.4,'timber'],
  ['trebuchet','대형 투석기','eng',1,2,'castle',2,18,6,1.6,2.6,'timber'],
  ['siegegun','공성포','eng',2,3,'cannon',4,34,10,1.5,3.2,'iron'],
  ['sapper','공병대','eng',3,4,'genstaff',24,40,44,2.6,2.2,null],
  ['combateng','전투 공병','eng',4,5,'totalecon',50,70,90,3,2.4,null],
  ['mechengineer','기계화 공병','eng',5,6,'jetage',100,120,160,5,3.0,'oil'],
  ['nanoeng','나노 공병','eng',6,7,'nanofab',180,220,300,6,3.4,'rare'],
  ['biplane','복엽 전투기','air',0,5,'aviation',10,60,20,6,4.0,'oil'],
  ['bomber','폭격기','air',1,5,'carrier',20,130,40,7,5.0,'oil'],
  ['jetwing','제트 전투기','air',2,6,'jetage',40,240,90,9,6.0,'oil'],
  ['stealthwing','스텔스 전투기','air',3,6,'precision',60,360,140,10,7.0,'rare'],
  ['dronewing','무인 전투기','air',4,7,'dronewar',90,480,200,11,5.6,'rare'],
  ['aerospace','궤도 전투기','air',5,7,'orbitalarm',140,760,320,14,7.0,'rare'],
  ['ballistic','탄도 미사일','msl',0,6,'missile',0,340,40,6,6.0,'oil'],
  ['orbstrike','궤도 타격대','msl',1,7,'orbitalarm',0,800,120,10,7.0,'rare'],
  // sea
  ['galley','갤리선','nav',0,0,'boat',6,3,7,3,1.6,'timber'],
  ['trireme','삼단노선','nav',1,1,'trireme',16,6,14,4,2.0,'timber'],
  ['junk','누선·대형 범선','nav',2,2,'shipbuilding',22,18,26,5,2.4,'timber'],
  ['carrack','무장 범선','nav',3,3,'caravel',22,42,40,6,3.0,'timber'],
  ['shipline','전열함','nav',4,3,'shipofline',24,80,70,7,3.6,'timber'],
  ['ironclad','철갑함','nav',5,4,'ironclad',40,150,150,9,4.0,'coal'],
  ['dreadnought','전함','nav',6,5,'dreadnought',60,320,320,11,5.0,'coal'],
  ['carriergroup','항모 전단','nav',7,5,'carrier',90,560,420,13,6.4,'oil'],
  ['missileship','미사일 구축함대','nav',8,6,'missile',120,900,700,15,6.0,'oil'],
  ['nucfleet','핵추진 기동함대','nav',9,6,'precision',180,1400,1100,17,7.4,'uranium'],
  ['dronefleet','무인 함대','nav',10,7,'dronewar',260,2300,1800,19,6.4,'rare'],
];
// The book of weapons (data/arms.js) adds the ones that have to be developed, and says of all of them when they came, what they are and what they are good against.
const TAG = u => u.cat === 'inf' ? ['foot'] : u.cat === 'mob' ? [['armor', 'car', 'carrier', 'train'].includes(u.job) ? 'armor' : 'horse'] : u.cat === 'nav' ? ['ship'] : u.cat === 'air' ? ['air'] : u.cat === 'msl' ? ['msl'] : ['gun'];
const FULL = [...U.map(([id, ko, cat, tier, era, tech, sh, fi, df, mv, cost, need]) => { const [year, job, vs = {}, o = {}] = OLD[id]; return { id, ko, cat, tier, era, tech, sh, fi, df, mv, cost, need, year, job, vs, ...o, core: o.dev ? 1 : 0 }; }), ...NEW];
const NO = [...Object.keys(OLD), ...NEW.map(u => u.id)]; /* the number under which a saved game remembers a weapon: new weapons may only be added at the end of data/arms.js */
export const CATLIST = ['inf', 'mob', 'rng', 'def', 'eng', 'air', 'msl', 'nav'];
export const UNITS = CATLIST.flatMap(c => FULL.filter(u => u.cat === c).sort((a, b) => a.tier - b.tier)).map(u => ({ ...u, tag: u.tag || TAG(u), sg: u.sg || 1, no: NO.indexOf(u.id) }));
export const CATS = {
  inf: { ko: '보병', role: '전선을 지키고 땅을 점령합니다.' }, mob: { ko: '기동', role: '돌파와 추격에 강합니다.' }, rng: { ko: '화력', role: '먼 거리에서 적을 무너뜨립니다.' }, def: { ko: '방어 무기', role: '기병과 전차, 비행기를 막아 냅니다.' },
  eng: { ko: '공병', role: '요새를 무너뜨리고 강을 건넙니다.' }, air: { ko: '항공', role: '하늘에서 전투를 지원합니다.' }, msl: { ko: '미사일', role: '아주 먼 목표를 타격합니다.' }, nav: { ko: '해군', role: '바다를 지배하고 수송을 지킵니다.' },
};
// land corps templates: share of each branch in a full corps of 12 regiments, by calendar period (indexes of ERAS)
export const TEMPLATES = [
  { key: 'balanced', ko: '균형 군단', desc: '어떤 전투에도 무난합니다.', mix: { inf: 6, mob: 2, rng: 3, eng: 1, air: 0 }, modern: { inf: 5, mob: 2, rng: 3, eng: 1, air: 1 } },
  { key: 'mobile',   ko: '기동 군단', desc: '빠르게 돌파하고 포위합니다.', mix: { inf: 3, mob: 7, rng: 2, eng: 0, air: 0 }, modern: { inf: 3, mob: 5, rng: 2, eng: 1, air: 1 } },
  { key: 'siege',    ko: '공성 군단', desc: '요새와 도시를 함락합니다.', mix: { inf: 6, mob: 0, rng: 3, eng: 3, air: 0 }, modern: { inf: 5, mob: 0, rng: 4, eng: 2, air: 1 } },
  { key: 'guard',    ko: '수비 군단', desc: '값싸고 방어에 강합니다.', mix: { inf: 9, mob: 0, rng: 3, eng: 0, air: 0 }, modern: { inf: 8, mob: 0, rng: 3, eng: 1, air: 0 } },
  /* only with aircraft; before them it is the first one, and the list leaves it out */ { key: 'sky', ko: '항공 군단', desc: '하늘을 차지하고 위에서 두드립니다.', mix: { inf: 6, mob: 2, rng: 3, eng: 1, air: 0 }, modern: { inf: 4, mob: 1, rng: 1, eng: 1, air: 5 } },
];

// ---------------------------------------------------------------- province development: 10 tracks x 8 tiers
// Each tier: [name, technology]. A province can raise a track up to the highest tier its owner has unlocked.
export const TRACKS = {
  farm:  { ko: '농경', desc: '더 많은 인구를 먹여 살립니다.', eff: { farm: .12 }, tiers: [['관개지','irrigation'],['저수지와 둑','ironplow'],['수차 농장','watermill'],['윤작 농장','drainage'],['기계화 농장','mechfarm'],['비료 단지','synthfert'],['스마트 농장','biotech'],['합성 식량 공장','synthfood']] },
  prod:  { ko: '생산', desc: '산업력과 자재를 늘립니다.', eff: { prod: .10, mat: .2 }, tiers: [['공방','bronze'],['대장간 거리','ironwork'],['장인 작업장','guild'],['매뉴팩처','manufacture'],['증기 공장','steam'],['조립 공장','assembly'],['자동화 공장','automation'],['나노 제조소','nanofab']] },
  trade: { ko: '상업', desc: '교역 수입과 세입을 늘립니다.', eff: { trade: .15, prod: .04 }, tiers: [['장터','caravan'],['상관과 화폐 시장','currency'],['상인 회관','guild'],['거래소','charter'],['은행과 백화점','telegraph'],['금융 지구','automobile'],['국제 금융 허브','globalfin'],['지능형 거래망','postscarcity']] },
  learn: { ko: '학문', desc: '연구를 앞당깁니다.', eff: { res: .15 }, tiers: [['서기 학교','writing'],['도서관과 학당','philosophy'],['서원과 대학','university'],['학술원','scimethod'],['공과대학','electricity'],['국립 연구소','modernphys'],['연구 단지','computer'],['양자·인공지능 연구소','quantum']] },
  admin: { ko: '행정', desc: '통제와 통합을 높이고 부패를 줄입니다.', eff: { integ: .1 }, tiers: [['촌장 회관','kingship'],['관아','bureaucracy'],['감영과 총독부','feudalism'],['재판소와 호적청','sovereignty'],['지방 정부 청사','enlightenment'],['행정 복합청사','totalecon'],['전자 정부','internet'],['인공지능 행정망','agi']] },
  faith: { ko: '신앙·문화', desc: '문화력과 안정을 높입니다.', eff: { cult: .15, unrest: -1 }, tiers: [['성소','calendar'],['신전과 사원','concrete'],['대사찰과 대성당','paper'],['왕립 극장','humanism'],['박물관','nationalism'],['방송국','massdem'],['문화 단지','humanrights'],['가상 유산관','planetary']] },
  fort:  { ko: '방어', desc: '적의 점령을 오래 막아 냅니다.', eff: { fort: 1 }, tiers: [['목책과 토성','masonry'],['성벽','engineering'],['석성','castle'],['성형 요새','starfort'],['콘크리트 요새','breechload'],['방공 요새','aviation'],['미사일 방어망','missile'],['에너지 방벽','exosuit']] },
  camp:  { ko: '군사', desc: '인력과 신병의 질, 보충 속도를 높입니다.', eff: { manp: .1 }, tiers: [['연병장','spearline'],['병영','phalanx'],['무관 훈련원','stirrup'],['조병창','musket'],['군수 공장','genstaff'],['기갑·항공 기지','armor'],['합동 기지','precision'],['무인 군단 기지','dronewar']] },
  road:  { ko: '교통', desc: '군단 이동과 보급, 통합을 돕습니다.', eff: { supply: .12 }, tiers: [['흙길','wheel'],['포장도로','roads'],['역참망','guild'],['우편 도로와 운하','drainage'],['철도','railway'],['자동차 도로','automobile'],['복합 물류망','container'],['진공 열차','vactrain']] },
  port:  { ko: '항만', desc: '해군 건조와 바다 교역의 거점입니다.', eff: { trade: .12 }, coast: true, tiers: [['나루','boat'],['항구','trireme'],['조선소','shipbuilding'],['무역항','caravel'],['증기선 부두','ironclad'],['군항','dreadnought'],['컨테이너항','container'],['해상 도시','fusion']] },
};
export const TRACK_KEYS = ['farm','prod','trade','learn','admin','faith','fort','camp','road','port'];

// ---------------------------------------------------------------- politics
export const ESTATES = {
  noble:    { ko: '귀족',   desc: '땅과 혈통으로 권력을 쥔 집단' }, army: { ko: '군부', desc: '장군과 병사들' }, clergy: { ko: '성직자', desc: '신앙과 의례를 맡은 사람들' },
  merchant: { ko: '상인',   desc: '돈과 교역을 움직이는 사람들' }, peasant: { ko: '농민', desc: '땅을 일구는 대다수 백성' }, worker: { ko: '노동자', desc: '공장과 도시에서 일하는 사람들' }, intel: { ko: '지식인', desc: '학자, 언론, 학생' },
};
export const ESTATE_KEYS = ['noble','army','clergy','merchant','peasant','worker','intel'];
// base influence weight of each estate by calendar era (0..7)
export const ESTATE_BASE = {
  noble: [22,28,34,30,18,8,4,3], army: [16,18,18,16,14,18,10,9], clergy: [26,18,24,16,9,6,5,4], merchant: [6,12,10,18,24,20,24,22],
  peasant: [28,22,12,14,16,12,7,4], worker: [0,0,0,2,12,24,24,18], intel: [2,2,2,4,7,12,26,40],
};

// Every option: tech = needed technology, eff = effects, lik = estate likes(+)/dislikes(-), reg = regime family used for state names and titles
export const POLITY = {
  power: { ko: '권력 구조', options: {
    tribal:   { ko: '부족 회의', reg: 'tribe', desc: '여러 씨족의 어른들이 함께 결정합니다.', eff: { manp: .2, admin: -.2, 'est.peasant': 5 } },
    theo:     { ko: '신권 왕정', reg: 'king', tech: 'kingship', desc: '왕이 곧 신의 뜻을 전합니다.', eff: { legit: 10, build: .1, 'pow.clergy': .5, res: -.05, 'est.clergy': 12 } },
    king:     { ko: '세습 왕정', reg: 'king', tech: 'kingship', desc: '왕가가 대를 이어 다스립니다.', eff: { legit: 6, stab: 3, 'est.noble': 6 } },
    city:     { ko: '도시 공화정', reg: 'rep', tech: 'philosophy', desc: '시민과 원로가 관직을 나눕니다.', eff: { res: .1, trade: .1, admin: -.1, 'pow.merchant': .3, 'est.merchant': 8, 'est.noble': 2 } },
    empire:   { ko: '제국 관료정', reg: 'emp', tech: 'bureaucracy', desc: '황제 아래 관료가 넓은 땅을 다스립니다.', eff: { admin: .3, tax: .05, corr: 5, legit: 5, 'est.intel': 5 } },
    khanate:  { ko: '유목 연맹', reg: 'khan', tech: 'cavalry', desc: '말 위의 부족들이 한 지도자를 따릅니다.', eff: { mob: .15, move: .3, upkeep: -.15, admin: -.15, res: -.1, 'est.army': 10 } },
    feudal:   { ko: '봉건제', reg: 'king', tech: 'feudalism', desc: '영주들이 땅과 군역을 나누어 맡습니다.', eff: { manp: .25, fort: .1, tax: -.1, 'pow.noble': .5, 'est.noble': 12, 'est.peasant': -6 } },
    merchant: { ko: '상인 공화국', reg: 'rep', tech: 'seatrade', desc: '큰 상인 가문들이 나라를 이끕니다.', eff: { trade: .25, nav: .1, manp: -.15, 'pow.merchant': .6, 'est.merchant': 14 } },
    absolute: { ko: '절대왕정', reg: 'king', tech: 'sovereignty', desc: '모든 권력이 왕에게 모입니다.', eff: { auth: 1, tax: .1, admin: .15, 'est.noble': -8, 'est.merchant': 3 } },
    constmon: { ko: '입헌군주제', reg: 'king', tech: 'enlightenment', desc: '왕은 상징이 되고 의회가 다스립니다.', eff: { stab: 6, trade: .1, legit: 6, auth: -.3, 'est.merchant': 8, 'est.noble': 3 } },
    parl:     { ko: '의회 공화제', reg: 'dem', tech: 'enlightenment', desc: '선출된 의회가 정부를 꾸립니다.', eff: { res: .1, legit: 5, toler: 6, weary: .15, 'est.intel': 8, 'est.merchant': 5 } },
    presid:   { ko: '대통령제', reg: 'dem', tech: 'enlightenment', desc: '국민이 뽑은 지도자가 임기 동안 이끕니다.', eff: { prod: .05, auth: .5, legit: 5, weary: .1, 'est.merchant': 5, 'est.worker': 3 } },
    junta:    { ko: '군사 정권', reg: 'mil', tech: 'genstaff', desc: '장군들이 권력을 쥐고 있습니다.', eff: { manp: .15, morale: .05, stab: -3, res: -.1, 'pow.army': .8, 'est.army': 18, 'est.intel': -12 } },
    oneparty: { ko: '전체주의', reg: 'fas', tech: 'totalecon', desc: '하나의 당과 지도자가 사회 전체를 통제합니다.', eff: { manp: .25, mat: .15, weary: -.25, toler: -20, dipl: -10, res: -.05, 'est.army': 8, 'est.intel': -15 } },
    soviet:   { ko: '사회주의 국가', reg: 'com', tech: 'totalecon', desc: '당이 노동자의 이름으로 다스립니다.', eff: { mat: .2, manp: .15, prod: -.08, 'est.worker': 15, 'est.peasant': 4, 'est.merchant': -20, 'est.noble': -20 } },
    technoc:  { ko: '기술관료제', reg: 'tech', tech: 'computer', desc: '전문가와 자료가 정책을 정합니다.', eff: { res: .15, prod: .05, corr: -6, 'est.intel': 12, 'est.worker': -4 } },
    aicouncil:{ ko: '인공지능 자문정', reg: 'tech', tech: 'agi', desc: '인공지능이 정책을 제안하고 사람이 승인합니다.', eff: { admin: .5, res: .2, corr: -12, legit: -5, 'est.intel': 6, 'est.worker': -6 } },
    planet:   { ko: '행성 연방', reg: 'fed', tech: 'planetary', desc: '국경을 넘는 하나의 정부를 지향합니다.', eff: { infl: .5, stab: 8, toler: 20, dipl: 15, manp: -.2 } },
  } },
  succ: { ko: '계승 방식', options: {
    council:  { ko: '추대', desc: '어른들이 다음 지도자를 추대합니다.', eff: { stab: 1 } },
    primo:    { ko: '장자 상속', tech: 'kingship', desc: '맏이가 자리를 잇습니다.', eff: { legit: 5, 'est.noble': 3 } },
    designate:{ ko: '지명 계승', tech: 'bureaucracy', desc: '지도자가 뛰어난 후계자를 고릅니다.', eff: { admin: .05, legit: -2 } },
    elective: { ko: '선거 군주제', tech: 'feudalism', desc: '제후들이 왕을 뽑습니다.', eff: { legit: -2, 'est.noble': 8, auth: -.2 } },
    assembly: { ko: '시민 총회', tech: 'philosophy', desc: '자유 시민이 모여 지도자를 뽑습니다.', eff: { legit: 3, 'est.peasant': 4, 'est.merchant': 4 } },
    limited:  { ko: '제한 선거', tech: 'enlightenment', desc: '재산을 가진 이들만 투표합니다.', eff: { legit: 3, 'est.merchant': 8, 'est.worker': -6 } },
    universal:{ ko: '보통 선거', tech: 'massdem', desc: '모든 성인이 투표합니다.', eff: { legit: 10, stab: 3, 'est.worker': 8, 'est.intel': 6, 'est.noble': -6 } },
    party:    { ko: '당내 승계', tech: 'totalecon', desc: '당 지도부가 후계자를 정합니다.', eff: { auth: .5, legit: -3, 'est.intel': -5 } },
    algorithm:{ ko: '알고리즘 선발', tech: 'agi', desc: '능력을 분석해 지도자를 고릅니다.', eff: { corr: -5, res: .05, 'est.intel': 4 } },
  } },
  law: { ko: '법', options: {
    custom:   { ko: '관습법', desc: '조상의 관습이 곧 법입니다.', eff: {} },
    code:     { ko: '성문법', tech: 'lawcode', desc: '글로 적은 법이 모두에게 적용됩니다.', eff: { stab: 4, corr: -3 } },
    sacred:   { ko: '종교법', tech: 'lawcode', desc: '경전의 가르침이 법이 됩니다.', eff: { legit: 6, stab: 3, toler: -10, 'est.clergy': 12, res: -.05 } },
    ritual:   { ko: '율령과 예법', tech: 'bureaucracy', desc: '직분과 예의를 법으로 정합니다.', eff: { admin: .12, stab: 4, assim: .15, 'est.intel': 5 } },
    manorial: { ko: '봉건 관습법', tech: 'feudalism', desc: '영주가 자기 땅의 재판을 맡습니다.', eff: { 'est.noble': 10, 'est.peasant': -6, manp: .1 } },
    civil:    { ko: '근대 민법', tech: 'enlightenment', desc: '신분을 넘어 같은 법을 적용합니다.', eff: { corr: -6, trade: .08, stab: 4, 'est.merchant': 6, 'est.noble': -6 } },
    martial:  { ko: '계엄 체제', tech: 'nationalism', desc: '군과 경찰이 질서를 강제합니다.', eff: { unrest: -4, stab: -3, 'est.army': 8, 'est.intel': -12, 'est.worker': -6, legit: -5 } },
    rights:   { ko: '인권 헌장', tech: 'humanrights', desc: '누구도 빼앗을 수 없는 권리를 보장합니다.', eff: { legit: 8, toler: 15, dipl: 5, 'est.intel': 10, 'est.worker': 5 } },
    digital:  { ko: '디지털 기본권', tech: 'agi', desc: '정보와 인공지능에 대한 권리를 정합니다.', eff: { legit: 6, toler: 12, corr: -5, res: .05, 'est.intel': 8 } },
  } },
  econ: { ko: '경제 제도', options: {
    tribute:  { ko: '공납과 물물교환', desc: '마을마다 바치는 물건으로 나라를 꾸립니다.', eff: {} },
    palace:   { ko: '궁정 경제', tech: 'writing', desc: '왕궁과 신전이 곡식을 거두고 나눕니다.', eff: { build: .15, mat: .1, 'est.clergy': 4 } },
    slave:    { ko: '노예제 경제', tech: 'bronze', desc: '포로와 노예의 노동에 기댑니다.', eff: { mat: .25, prod: .05, unrest: 2, 'est.noble': 8, 'est.peasant': -6 } },
    manor:    { ko: '장원제', tech: 'feudalism', desc: '농노가 영주의 땅을 일굽니다.', eff: { farm: .05, manp: .1, trade: -.1, 'est.noble': 10, 'est.peasant': -6 } },
    landtax:  { ko: '토지 균분과 조세', tech: 'bureaucracy', desc: '땅을 나누고 호적에 따라 세금을 걷습니다.', eff: { tax: .12, stab: 2, 'est.peasant': 6, 'est.noble': -5 } },
    mercant:  { ko: '중상주의', tech: 'charter', desc: '수출을 늘리고 금과 은을 쌓습니다.', eff: { trade: .2, tax: .05, dipl: -3, 'est.merchant': 8 } },
    free:     { ko: '자유 시장', tech: 'enlightenment', desc: '시장이 값과 생산을 정합니다.', eff: { prod: .12, trade: .15, 'est.merchant': 12, 'est.worker': -8 } },
    planned:  { ko: '계획 경제', tech: 'totalecon', desc: '국가가 생산과 분배를 계획합니다.', eff: { mat: .35, build: .25, prod: -.1, trade: -.2, 'est.worker': 8, 'est.merchant': -18 } },
    mixed:    { ko: '혼합 경제', tech: 'welfare', desc: '시장과 복지를 함께 둡니다.', eff: { prod: .06, stab: 5, 'est.worker': 10, 'est.merchant': 2 } },
    platform: { ko: '플랫폼 경제', tech: 'internet', desc: '정보망을 쥔 기업들이 경제를 이끕니다.', eff: { prod: .15, res: .1, 'est.merchant': 10, 'est.worker': -8 } },
    abundance:{ ko: '탈희소 경제', tech: 'postscarcity', desc: '기본적인 물자는 누구나 자유롭게 씁니다.', eff: { stab: 12, prod: .1, 'est.worker': 15, 'est.peasant': 10, 'est.merchant': -5 } },
  } },
  draft: { ko: '병역', options: {
    levy:     { ko: '부족 전사', desc: '싸울 수 있는 사람은 누구나 나섭니다.', man: .020, eff: { morale: -.05 } },
    citizen:  { ko: '시민군', tech: 'phalanx', desc: '땅을 가진 시민이 무장하고 싸웁니다.', man: .022, eff: { morale: .08, upkeep: -.1, weary: .1 } },
    pro:      { ko: '직업군', tech: 'ironwork', desc: '봉급을 받는 병사들이 평생 복무합니다.', man: .013, eff: { morale: .1, org: .15, upkeep: .1, xp: 10, 'est.army': 6 } },
    feudal:   { ko: '봉건 소집', tech: 'feudalism', desc: '영주들이 군대를 이끌고 모입니다.', man: .020, eff: { upkeep: -.25, org: -.1, 'est.noble': 4 } },
    standing: { ko: '상비군', tech: 'sovereignty', desc: '나라가 직접 훈련한 군대를 늘 유지합니다.', man: .016, eff: { morale: .08, org: .15, 'est.army': 5 } },
    conscript:{ ko: '징병제', tech: 'nationalism', desc: '젊은이는 일정 기간 군에 복무합니다.', man: .040, eff: { xp: 5, 'est.peasant': -4, 'est.worker': -4 } },
    total:    { ko: '총동원', tech: 'totalecon', desc: '나라의 모든 인력을 전쟁에 쏟습니다.', man: .080, eff: { prod: -.12, weary: .25, 'est.worker': -10, 'est.peasant': -10, stab: -4 } },
    volunteer:{ ko: '모병제', tech: 'jetage', desc: '지원한 전문 병력만 운용합니다.', man: .010, eff: { morale: .12, xp: 20, upkeep: .15, 'est.worker': 4 } },
    robotic:  { ko: '무인화 군대', tech: 'dronewar', desc: '사람 대신 기계가 전선에 섭니다.', man: .014, eff: { weary: -.4, upkeep: .1, 'est.intel': 3 } },
  } },
  creed: { ko: '종교 정책', options: {
    native:   { ko: '조상 신앙', desc: '마을마다 모시는 신을 그대로 둡니다.', eff: { toler: 5 } },
    state:    { ko: '국교', tech: 'kingship', desc: '하나의 신앙을 나라의 종교로 삼습니다.', eff: { legit: 6, stab: 3, toler: -10, 'est.clergy': 10, 'pow.clergy': .2 } },
    tolerant: { ko: '종교 관용', tech: 'philosophy', desc: '세금을 내면 신앙을 묻지 않습니다.', eff: { toler: 20, trade: .05, 'est.clergy': -5, 'est.merchant': 3 } },
    purge:    { ko: '이교 탄압', tech: 'lawcode', desc: '다른 신앙을 금지하고 개종을 강요합니다.', eff: { assim: .3, toler: -30, dipl: -5, 'est.clergy': 12, 'est.intel': -8 } },
    secular:  { ko: '정교 분리', tech: 'enlightenment', desc: '국가와 종교를 나눕니다.', eff: { toler: 25, res: .05, legit: -2, 'est.clergy': -12, 'est.intel': 8 } },
    atheist:  { ko: '국가 무신론', tech: 'totalecon', desc: '종교 활동을 억제합니다.', eff: { 'est.clergy': -30, 'pow.clergy': -.6, res: .05, toler: -10 } },
  } },
};
// years at which the reference income per person ($ of 1990) is used to price things
export const REF_INCOME = [[-4000,450],[-800,520],[0,720],[500,700],[1000,760],[1400,950],[1700,1500],[1800,2000],[1850,2700],[1900,4400],[1930,6200],[1950,9000],[1980,20000],[2000,35000],[2030,60000],[2060,100000],[2100,160000],[2200,260000],[2300,380000]];

// ---------------------------------------------------------------- people
export const ROLES = { ruler: '군주', statesman: '정치가', general: '장군', admiral: '제독', scholar: '학자', engineer: '기술자', artist: '예술가', sage: '사상가', explorer: '탐험가' };
export const SKILLS = ['통치', '군사', '외교', '학문'];
export const TRAITS = {
  brave: { ko: '용맹', eff: { atk: .05, morale: .05 } }, cautious: { ko: '신중', eff: { dfn: .06 } }, ambitious: { ko: '야심', eff: { auth: .2, stab: -1 } }, just: { ko: '공정', eff: { corr: -3, legit: 2 } },
  cruel: { ko: '냉혹', eff: { unrest: -1, dipl: -4 } }, generous: { ko: '관대', eff: { toler: 4, 'est.peasant': 3 } }, greedy: { ko: '탐욕', eff: { tax: .04, corr: 3 } }, learned: { ko: '학구적', eff: { res: .05 } },
  pious: { ko: '경건', eff: { 'est.clergy': 6, legit: 2 } }, skeptic: { ko: '회의적', eff: { res: .03, 'est.clergy': -4 } }, charisma: { ko: '카리스마', eff: { legit: 4, morale: .04 } }, strategist: { ko: '전략가', eff: { atk: .06, dfn: .06 } },
  logistic: { ko: '보급의 달인', eff: { supply: .15 } }, siegemaster: { ko: '공성 전문가', eff: { siege: .25 } }, horsemaster: { ko: '기병의 명수', eff: { mob: .12 } }, seamaster: { ko: '해전의 명수', eff: { nav: .2 } }, defender: { ko: '수성의 명수', eff: { fort: .15, dfn: .06 } },
  reformer: { ko: '개혁가', eff: { auth: .3, 'est.noble': -3 } }, traditional: { ko: '보수적', eff: { stab: 2, res: -.02 } }, diplomat: { ko: '달변가', eff: { dipl: 6, infl: .1 } }, schemer: { ko: '책략가', eff: { infl: .08, dipl: -2 } },
  builder: { ko: '건축가', eff: { build: .1 } }, trader: { ko: '상재', eff: { trade: .08 } }, frail: { ko: '병약', eff: {} }, vigorous: { ko: '강건', eff: {} }, inventor: { ko: '발명가', eff: { res: .04, prod: .01 } }, wanderer: { ko: '모험가', eff: { colon: .1, vision: 1 } }, aesthete: { ko: '예술가 기질', eff: { cult: .08 } },
};
// vocabulary of the portrait painter
export const LOOKS = {
  hair: ['none','short','crop','curl','wavy','long','bun','topknot','braid','twinbraid','afro','bob','wigwhite','monk','ponytail','updo'], hc: ['black','brown','dark','blond','red','gray','white'],
  beard: ['none','stubble','mustache','goatee','short','full','long','wisp','sideburn','handlebar'],
  hat: ['none','gat','ikseongwan','myeonryu','goldcrown_silla','topknotband','jeonrip','helm_joseon','helm_samurai','kabuto_plain','eboshi','futou','guan','helm_steppe','furhat','turban','turban_jewel','kufi','keffiyeh','fez','crown_persia','helm_persia','crown','crown_simple','coronet','laurel','diadem','helm_greek','helm_roman','helm_medieval','helm_viking','nemes','pschent','headband','feather_crown','feather_band','inca_llauto','mitre','cowl','veil','hood','beret','tricorne','bicorne','tophat','bowler','kepi','peaked','officer_cap','ushanka','straw','bandana','miter_tibet','future_visor'],
  robe: ['tunic','toga','hanbok','dragonrobe','dopo','armor_east','armor_lamellar','armor_steppe','armor_roman','armor_greek','armor_plate','armor_mail','armor_samurai','kimono','hanfu','sari','sherwani','kaftan','thobe','pharaoh','cloak','ruff','doublet','justaucorps','frockcoat','uniform_nap','uniform_ww','uniform_modern','suit','labcoat','gown','monk','priest','feather_cape','poncho','fur','buckskin','wrap_africa','boubou','spacesuit','future','dress_18','dress_19','blouse'],
  acc: ['none','glasses','monocle','eyepatch','scar','earring','necklace','staff','book','scroll','telescope','quill','sword','spear','flower','pipe','medal','brush','lute','globe'],
};
// illustrations available for event cards
export const EVENT_ART = ['harvest','flood','drought','plague','battle','siege','court','council','scholar','temple','market','ship','revolt','fire','festival','factory','city','space','lab','treaty','tomb','storm','caravan','press','ai','village','mountain','crown','prison','train','radio','nuclear','protest','hospital','bank','monument','volcano'];
