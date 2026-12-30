// Decrees: temporary policies bought with authority (권위) and money.
// cost = authority, gold = share of one turn's revenue, turns = how long the effect lasts, cd = turns before the same decree can be used again
export const DECREES = [
  { key: 'feast',      ko: '풍년제',       desc: '큰 잔치를 열어 민심을 달랩니다.',                 cost: 12, gold: .5,  turns: 4, cd: 8,  eff: { stab: 5, 'est.peasant': 8, unrest: -1 } },
  { key: 'granary',    ko: '곳간 열기',     desc: '쌓아 둔 식량 반 턴치를 집집마다 나누어 줍니다.',        cost: 6,  gold: 0,   turns: 5, cd: 6,  food: .5, eff: { growth: .2, stab: 3, 'est.peasant': 8 } },
  { key: 'taxcut',     ko: '세금 감면',     desc: '세금을 줄여 백성과 상인의 숨통을 틔웁니다.',       cost: 10, gold: 0,   turns: 5, cd: 8,  eff: { tax: -.2, unrest: -3, 'est.peasant': 10, 'est.merchant': 6, 'est.worker': 6 } },
  { key: 'levy',       ko: '동원령',       desc: '더 많은 장정을 불러 모읍니다.',                    cost: 15, gold: 0,   turns: 6, cd: 10, eff: { manp: .25, reinf: .3, recruit: -.15, 'est.peasant': -8, prod: -.03 } },
  { key: 'amnesty',    ko: '대사면',       desc: '죄인을 풀어 주고 묵은 원한을 덮습니다.',             cost: 12, gold: 0,   turns: 5, cd: 12, eff: { unrest: -4, legit: 3, corr: 2 } },
  { key: 'anticorr',   ko: '부패 척결',     desc: '감찰관을 보내 뇌물과 빼돌린 세금을 찾아냅니다.',     cost: 25, gold: .1,  turns: 8, cd: 14, eff: { corr: -14, 'est.noble': -8, 'est.merchant': -3, 'est.peasant': 4 } },
  { key: 'census',     ko: '호구 조사',     desc: '사람과 땅을 다시 세어 세금과 군역을 바로잡습니다.',   cost: 18, gold: .2,  turns: 8, cd: 14, tech: 'writing', eff: { tax: .1, manp: .1, unrest: 1 } },
  { key: 'reclaim',    ko: '개간 장려',     desc: '새 논밭을 일구는 이에게 상을 줍니다.',               cost: 14, gold: .3,  turns: 8, cd: 12, eff: { farm: .06, growth: .1 } },
  { key: 'works',      ko: '대토목 공사',   desc: '부역을 모아 나라의 공사를 서두릅니다.',               cost: 15, gold: .2,  turns: 6, cd: 12, tech: 'masonry', eff: { build: .3, 'est.peasant': -6, 'est.worker': -4 } },
  { key: 'scholars',   ko: '인재 초빙',     desc: '먼 곳의 학자와 기술자를 불러들입니다.',               cost: 18, gold: .5,  turns: 7, cd: 12, tech: 'writing', eff: { res: .15, 'est.intel': 8 } },
  { key: 'mission',    ko: '포교와 교화',   desc: '나라의 신앙을 널리 전합니다.',                      cost: 14, gold: .2,  turns: 8, cd: 12, tech: 'kingship', eff: { assim: .3, legit: 3, 'est.clergy': 8, toler: -5 } },
  { key: 'assimilate', ko: '동화 정책',     desc: '말과 풍속을 하나로 만들려 합니다.',                  cost: 18, gold: .2,  turns: 8, cd: 12, tech: 'lawcode', eff: { assim: .6, integ: .15, toler: -10 } },
  { key: 'settle',     ko: '이주 장려',     desc: '새 땅으로 떠나는 이들에게 씨앗과 연장을 줍니다.',      cost: 14, gold: .3,  turns: 8, cd: 10, eff: { colon: .5, growth: .05 } },
  { key: 'frontier',   ko: '변방 방비',     desc: '국경의 성을 고치고 경계를 높입니다.',                 cost: 14, gold: .3,  turns: 6, cd: 10, eff: { fort: .25, dfn: .05, vision: 1 } },
  { key: 'prestige',   ko: '국위 선양',     desc: '사신과 기념물로 나라의 이름을 드높입니다.',            cost: 16, gold: .4,  turns: 7, cd: 12, eff: { infl: .2, dipl: 5, legit: 4 } },
  { key: 'arts',       ko: '문화 진흥',     desc: '예술가와 이야기꾼을 후원합니다.',                    cost: 14, gold: .4,  turns: 8, cd: 12, eff: { cult: .25, 'est.intel': 5, stab: 1 } },
  { key: 'austerity',  ko: '긴축 재정',     desc: '씀씀이를 줄여 곳간을 채웁니다.',                    cost: 12, gold: 0,   turns: 6, cd: 10, tech: 'currency', eff: { upkeep: -.15, tax: .05, 'est.army': -6, 'est.worker': -5, 'est.noble': -3 } },
  { key: 'quarantine', ko: '방역령',       desc: '병든 마을을 격리하고 드나드는 이를 살핍니다.',          cost: 10, gold: .1,  turns: 4, cd: 6,  eff: { plague: -.5, trade: -.1 } },
  { key: 'research',   ko: '국가 과학 사업', desc: '나라의 두뇌를 한 과제에 모읍니다.',                  cost: 25, gold: .8,  turns: 6, cd: 14, tech: 'scimethod', eff: { res: .3 } },
];
export const DECREE = Object.fromEntries(DECREES.map(d => [d.key, d]));
