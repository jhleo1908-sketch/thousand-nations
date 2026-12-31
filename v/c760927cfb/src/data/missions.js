// Missions (과업). MISSIONS: written ones for the nations people like to play, in the order of their story.
// PATTERNS (at the end): general ones chosen by the situation. Engine and list of conditions: engine/missions.js.
// One line: key | years in which it may be offered | title (max 14) | why it matters | condition | reward
//   conditions: own N keys  size +N  dev track tier|* N|+N  at province track tier|*  tech ids  wk wonder  pact kind +N  with kind nation  opin nation  like +N  free
//               stat stab|legit|corr [goal]  bond  gold turns  food  pop  men factor  fleet +N  pol axis options  rank [N]  over nation  post N  space  cap province  heir
//   rewards: gold1 (turns of income) mat food res cult manp auth stab legit corr weary; farm+1 (a building in the place of the mission or the capital); sat:estate:n  spawn:role:n  rel:who:n  pop:.03  unrest:-8  mod:effect:size:turns
const EFFN = { gold: 1, mat: 1, food: 1, res: 1, cult: 1, manp: 1, auth: 1, stab: 1, legit: 1, corr: 1, weary: 1 };
const gifts = (s, k, t) => s.trim().split(/\s+/).map(w => { let m = /^([a-z]+)\+(\d)$/.exec(w); if (m) return ['dev', m[1], +m[2], 'one']; m = /^([a-z]+)(-?[\d.]+)$/.exec(w); if (m && EFFN[m[1]]) return [m[1], +m[2]]; const [o, a, b, c] = w.split(':'); if (o === 'pop') return ['pop', +a, 'all']; if (o === 'unrest') return ['unrest', +a, 'all']; if (o === 'mod') return ['mod', 'ms_' + k, t, { [a]: +b }, +c]; return [o, a, +b]; });
export const MISSIONS = [];
function story(keys, text) { const n = keys.split(' '); for (const l of text.trim().split('\n')) { const [id, y, t, d, c, r] = l.split('|').map(x => x.trim()); const k = n[0] + '.' + id; MISSIONS.push({ k, n, y: y.split(' ').map(Number), t, d, c: c.split(/\s+/), r: gifts(r, k.replace('.', '_'), t) }); } }

story('korea', `
pots | -4000 -2500 | 빗살무늬 곳간 | 빗살무늬 토기에 곡식을 담아 두면서 한곳에 머무는 삶이 자리 잡았습니다. | tech pottery irrigation | food.4 res1
near | -4000 -600 | 이웃 마을과 손잡기 | 고조선은 요동과 대동강 사이에서 자란 한국사의 첫 나라로 전해집니다. | own 2 uiju gaegyeong hamheung hangang | gold1 legit5
law8 | -3000 -40 | 여덟 조목의 법 | 고조선에는 모두가 지켜야 할 여덟 조목의 법이 있었다고 전해집니다. | pol law code ritual | stab5 auth10
dolmen | -3000 -700 | 큰 돌을 세우는 날 | 고인돌 하나를 옮기려면 온 마을이 힘을 모아야 했습니다. | wk dolmens | legit5 cult8
dagger | -2400 -400 | 비파 모양 청동검 | 비파 모양의 청동검은 고조선 사람들이 살던 넓은 땅에서 나옵니다. | tech bronze spearline | mat2 manp.2
liao | -600 -40 | 서쪽을 막는 성 | 연나라와 한나라가 차례로 고조선의 서쪽 땅을 넘보았습니다. | dev fort * +2 | mod:dfn:.08:6 auth8
jin | -600 -40 | 남쪽과 잇는 장삿길 | 고조선은 남쪽 나라들과 중국 사이의 교역을 이어 주며 부유해졌습니다. | pact trade +1 | gold1.5 sat:merchant:8
okjeo | -500 500 | 동쪽 바다의 이웃 | 옥저와 동예의 소금과 물고기는 북쪽 나라의 살림에 큰 보탬이 되었습니다. | own 2 hamheung gyeongseong gangneung | food.4 gold1
han | 300 920 | 한강을 품에 안다 | 한강을 차지한 나라가 세 나라의 앞날을 이끌었습니다. | own 1 hangang | gold1.5 legit6
wall | 550 920 | 부여성에서 바다까지 | 고구려는 서쪽의 큰 나라에 맞서 여러 해에 걸쳐 긴 성을 쌓았습니다. | dev fort * +3 | mod:fort:.15:8 legit4
turk | 550 700 | 초원에 보낸 사신 | 고구려는 돌궐과 손을 잡아 수나라의 힘을 나누려 했습니다. | pact ally +1 | auth12 rel:neighbors:8
gyeongdang | 370 920 | 글과 활을 배우는 집 | 고구려의 경당에서는 젊은이들이 글과 활쏘기를 함께 배웠습니다. | dev learn * +2 | res1.5 sat:intel:8
three | 400 935 | 삼한을 하나로 | 세 나라 사람들은 말과 풍속이 서로 닮았던 것으로 전해집니다. | own 6 hangang ungjin wansan naju seorabeol gimhae gangneung | legit12 auth20 mod:integ:.2:10
byeok | 920 1392 | 벽란도의 돛배 | 예성강 어귀의 벽란도에는 송나라와 먼 서쪽의 상인까지 찾아왔습니다. | pact trade +2 | gold2 sat:merchant:10
tripitaka | 1000 1392 | 나무에 새긴 바람 | 팔만대장경에는 나라의 평안을 비는 마음이 담겼습니다. | dev faith * +3 | cult8 stab4
north | 920 1420 | 고구려를 잇는 이름 | 고려라는 이름에는 고구려를 잇는다는 뜻이 담겨 있습니다. | own 1 gyeongseong gungnae dongmo | legit8 auth12
free | 920 1420 | 간섭 없는 조정 | 고려는 큰 나라들 사이에서 스스로 다스리는 길을 거듭 찾았습니다. | free | legit10 auth15
metal | 1150 1450 | 쇠로 만든 글자 | 고려 사람들은 금속으로 활자를 만들어 책을 찍어 냈습니다. | tech compass university printing | res1.5 cult8
hangul | 1392 1590 | 누구나 배우는 글 | 한글은 백성이 쉽게 익혀 날마다 쓰도록 만든 글자입니다. | dev learn * +4 | res2 sat:peasant:10
navy | 1500 1650 | 바다를 지키는 수군 | 남해의 수군이 바닷길을 지켜 내자 육지의 싸움도 숨을 돌렸습니다. | fleet +3 | mod:nav:.15:8 legit6
hullyeon | 1590 1700 | 새로 짜는 군대 | 임진년의 전쟁을 겪으며 총과 창을 나누어 가르치는 훈련도감이 생겼습니다. | men 1.25 | mod:rng:.1:8 sat:army:8
heal | 1590 1690 | 전란의 상처 | 전쟁이 지나간 들판을 다시 일구는 일이 무엇보다 급했습니다. | stat stab 60 | food.5 pop:.02
daedong | 1595 1790 | 쌀로 내는 세금 | 대동법은 갖가지 특산물 대신 쌀을 거두어 백성의 짐을 덜었습니다. | gold 1.5 | sat:peasant:12 corr-5
envoy | 1600 1850 | 통신사의 뱃길 | 통신사는 바다를 건너며 끊어졌던 두 나라의 사귐을 이었습니다. | opin japan | cult8 rel:neighbors:6
silhak | 1680 1860 | 살림을 위한 학문 | 실학자들은 농사와 기술처럼 삶에 보탬이 되는 공부를 중요하게 여겼습니다. | tech scimethod rotation | res2 farm+1
tang | 1690 1860 | 치우치지 않는 조정 | 영조와 정조는 여러 붕당의 사람을 고루 쓰려고 애썼습니다. | stat stab 65 | auth15 legit5
hwaseong | 1690 1880 | 수원에 세운 새 성 | 화성을 쌓을 때 거중기를 써서 일손을 크게 덜었습니다. | wk hwaseong | legit6 cult10
rail | 1890 1945 | 첫 기적 소리 | 인천에서 노량진까지 이어진 철길에 처음으로 기차가 달렸습니다. | dev road * +3 | gold1.5 mat2
school | 1885 1945 | 새 학문을 배우다 | 전국 곳곳에 세워진 학교에서 새로운 학문을 가르치기 시작했습니다. | dev learn * +4 | res2 sat:intel:10
assembly | 1885 1950 | 만민이 모인 거리 | 만민 공동회에서는 신분을 가리지 않고 나랏일을 이야기했습니다. | pol power constmon parl presid | legit10 stab5
stand | 1890 1945 | 여러 나라의 약속 | 대한제국은 여러 나라의 약속으로 나라를 지키고자 했습니다. | like +2 | auth15 legit6
stars | 1990 2300 | 우리 손으로 쏜 별 | 나로호와 누리호가 우주로 가는 길을 열었습니다. | space | res2 mod:space:.1:10
chips | 1990 2300 | 모래알보다 작은 길 | 반도체를 만들던 손끝에서 다음 시대의 기술이 자라고 있습니다. | tech agi quantum | gold2 res1.5
rejoin | 1955 2300 | 끊어진 길을 잇다 | 남과 북의 철길이 다시 이어지기를 많은 이들이 바라고 있습니다. | own 3 pyongyang gaegyeong hamheung uiju gyeongseong | legit15 stab8 mod:integ:.25:12
cradle | 2000 2300 | 아이 웃음이 큰 나라 | 태어나는 아이가 줄어드는 일은 온 사회가 함께 풀 숙제가 되었습니다. | stat stab 65 | pop:.02 sat:all:6
`);
story('baekje', `
han | 300 1000 | 한성의 옛 터 | 백제는 한강 가에서 태어났지만 고구려에 밀려 남쪽으로 수도를 옮겼습니다. | own 1 hangang | legit10 gold1.5
sword | 300 1000 | 바다 건너 온 벗 | 백제에서 왜로 건너간 칠지도는 두 나라의 깊은 사귐을 보여 줍니다. | pact ally +1 | auth12 sat:noble:6
doctors | 300 1000 | 먼 길 떠난 박사들 | 백제의 박사들은 이웃 나라에 글과 기술을 가르쳤습니다. | dev learn * +2 | res1.5 cult6
mireuk | 550 1000 | 미륵사의 돌탑 | 익산 미륵사에는 나무 탑을 닮은 커다란 돌탑이 섰습니다. | at wansan faith * | cult8 legit4
plain | 300 1000 | 넓은 들의 저수지 | 김제 벽골제는 넓은 들에 물을 대던 오래된 저수지입니다. | at wansan farm * | food.5 sat:peasant:8
sail | 300 1000 | 황해를 건너는 돛 | 백제의 배는 황해를 건너 중국의 여러 왕조와 오갔습니다. | pact trade +2 | gold2 sat:merchant:8
rise | 550 1000 | 다시 일어서는 백제 | 성왕은 사비로 수도를 옮기고 나라를 다시 일으키려 했습니다. | rank | auth12 mod:morale:.08:8
three | 550 1000 | 세 나라의 끝 | 끝없는 싸움을 멈추려면 갈라진 땅을 하나로 모아야 했습니다. | own 4 hangang seorabeol gimhae gangneung pyongyang gaegyeong | legit12 auth20
`);
story('silla', `
star | 550 1000 | 별을 헤는 돌탑 | 첨성대는 지금까지 남아 있는 아주 오래된 천문대로 알려져 있습니다. | wk cheomseongdae | res1.5 legit4
hwarang | 500 935 | 산천을 누빈 화랑 | 화랑도의 젊은이들은 산천을 다니며 몸과 마음을 닦았습니다. | men 1.3 | mod:morale:.1:8 spawn:general:7
hwang | 550 935 | 아홉 층의 바람 | 황룡사의 높은 목탑에는 이웃 나라를 이겨 내려는 바람이 담겼다고 전해집니다. | wk hwangnyong | cult10 stab5
west | 500 935 | 서쪽 바다로 난 문 | 당항성은 신라가 바다 건너 중국과 곧바로 만나는 문이었습니다. | with trade china | gold1.5 auth8
bone | 500 935 | 골품의 벽 | 태어난 신분이 벼슬을 정하던 골품제는 많은 인재를 답답하게 했습니다. | post 8 | auth12 sat:intel:8
three | 550 1000 | 세 나라를 한 집으로 | 작고 늦게 자란 신라가 세 나라를 하나로 묶는 주인공이 되었습니다. | own 3 ungjin wansan naju pyongyang gaegyeong | legit15 auth20 mod:integ:.2:10
cheonghae | 600 1000 | 청해진의 깃발 | 장보고는 청해진에서 해적을 몰아내고 세 나라의 바닷길을 이었습니다. | fleet +3 | gold1.5 mod:trade:.12:8
gold | 500 1000 | 금빛 나는 서라벌 | 멀리서 온 이들은 신라를 금이 많은 나라로 이야기했습니다. | gold 1.5 | cult8 sat:merchant:6
`);
story('china', `
yu | -4000 -1500 | 큰물을 다스리다 | 우임금이 강줄기를 터서 큰물을 다스렸다는 이야기가 오래 전해집니다. | tech pottery irrigation | food.4 legit5
bronze | -3500 -900 | 청동 솥의 무게 | 세 발 달린 청동 솥은 왕의 권위를 나타내는 보물이었습니다. | tech bronze kingship | auth12 mat2
oracle | -3300 -800 | 거북 등에 새긴 글 | 상나라 사람들이 거북 등딱지에 새긴 글자는 한자의 먼 조상입니다. | tech writing calendar | res1 cult5
plain | -4000 -230 | 황하의 넓은 들 | 황하의 누런 흙은 기름져서 일찍부터 많은 마을이 자랐습니다. | own 3 handan kaifeng changan hedong pengcheng shouchun jinyang | gold1.5 legit6
name | -770 -230 | 희미해진 천자의 이름 | 제후들이 힘을 겨루는 동안 주나라 왕은 이름만 남은 천자가 되었습니다. | stat legit 65 | auth15 rel:neighbors:8
hundred | -600 -230 | 백 사람의 생각 | 어지러운 세상을 바로잡으려는 사상가들이 저마다 길을 이야기했습니다. | dev learn * +1 | res1.5 spawn:sage:8
iron | -600 -200 | 쇠로 만든 쟁기 | 쇠 쟁기와 소의 힘이 만나 거친 땅도 밭이 되었습니다. | dev farm * +1 | food.4 pop:.02
one | -700 -230 | 하나의 하늘 | 오래 갈라져 있던 땅을 하나로 묶으려는 꿈이 나라마다 자랐습니다. | size +4 | legit10 auth15
hexi | -210 250 | 서역으로 가는 문 | 장건이 먼 서쪽을 다녀온 뒤 하서의 오아시스들이 길로 이어졌습니다. | own 2 dunhuang liangzhou loulan gaochang | gold2 mod:trade:.12:8
heqin | -210 100 | 북쪽 초원과의 약속 | 한나라는 공주와 비단을 보내며 흉노와 화친을 맺었습니다. | opin xiongnu | auth10 weary-10
taixue | -210 250 | 태학의 젊은이들 | 한나라의 태학에서는 경전을 배운 젊은이가 관리로 나아갔습니다. | dev learn * +5 | res2 sat:intel:8
wuzhu | -210 600 | 나라 곳간의 동전 | 한나라가 만든 오수전은 수백 년 동안 널리 쓰였습니다. | gold 1.5 | sat:merchant:8 corr-4
canal | 580 960 | 남북을 잇는 물길 | 대운하는 장강의 쌀을 황하 가의 도시로 날랐습니다. | dev road * +6 | gold2 mod:trade:.1:8
exam | 580 960 | 시험으로 뽑는 관리 | 과거 시험은 집안보다 글재주로 관리를 뽑으려는 새로운 길이었습니다. | post 8 | auth12 sat:intel:10
tang | 580 920 | 서역의 바람 | 둔황과 쿠차를 지나 온 음악과 옷차림이 장안의 거리를 물들였습니다. | own 2 dunhuang gaochang kucha loulan khotan | cult10 gold1.5
turk | 580 760 | 돌궐과 마주한 북문 | 초원의 말발굽을 막는 길은 성벽보다 사귐에 있기도 했습니다. | opin altai | weary-10 mod:upkeep:-.06:8
quanzhou | 960 1370 | 취안저우의 등불 | 취안저우 항구에는 여러 나라 말과 신앙이 함께 모여들었습니다. | pact trade +2 | gold2 sat:merchant:10
compass | 960 1370 | 바늘이 가리키는 바다 | 송나라의 뱃사람들은 나침반을 배에 싣고 먼바다로 나갔습니다. | fleet +4 | mod:nav:.1:8 gold1
song | 1127 1280 | 잃어버린 두 수도 | 카이펑과 뤄양을 잃은 송나라 시인들은 북쪽 하늘을 노래했습니다. | own 2 kaifeng luoyang changan handan pengcheng | legit15 auth15
rice | 960 1370 | 두 번 거두는 벼 | 일찍 여무는 벼가 퍼지자 강남의 들은 온 나라를 먹여 살렸습니다. | dev farm * +6 | food.5 pop:.03
whip | 1500 1680 | 은으로 내는 세금 | 일조편법은 여러 세금을 하나로 묶어 은으로 내게 했습니다. | gold 1.5 | corr-6 auth10
nine | 1400 1650 | 장성 아래 아홉 진 | 명나라는 북쪽 장성을 따라 아홉 곳에 큰 군진을 두었습니다. | dev fort * +5 | mod:dfn:.1:8 sat:army:8
silkshop | 1500 1800 | 쉬지 않는 베틀 | 강남의 도시에서는 비단과 면포를 짜는 소리가 밤까지 이어졌습니다. | dev prod * +6 | gold2 sat:merchant:8
ming | 1550 1650 | 흔들리는 조정 | 환관과 관리의 다툼이 길어지며 나랏일이 자주 멈추었습니다. | stat corr | stab6 auth12
kangxi | 1680 1850 | 온 글자를 모은 책 | 강희자전은 흩어진 한자를 한자리에 모은 커다란 사전입니다. | dev learn * +6 | res2 cult10
people | 1680 1850 | 늘어나는 밥상 | 옥수수와 고구마가 산비탈까지 퍼지며 사람이 크게 늘었습니다. | food | pop:.02 sat:peasant:8
pledge | 1680 1850 | 초원과 맺은 약속 | 청나라는 몽골의 여러 부족과 혼인하고 모임을 이어 갔습니다. | bond | auth12 mod:unrest:-3:8
yangwu | 1860 1945 | 스스로 강해지는 길 | 바다 건너의 기계를 들여와 조선소와 공장을 세우려는 움직임이 일었습니다. | dev prod * +8 | mat3 gold1.5
hundredd | 1895 1950 | 새 정치를 바라다 | 오래된 왕조의 제도를 고치자는 목소리가 나라 곳곳에서 커졌습니다. | pol power constmon parl presid | legit10 sat:intel:12
rails | 1895 1950 | 강과 강을 잇는 철길 | 베이징에서 남쪽 끝까지 철길을 잇는 일은 오랜 바람이었습니다. | dev road * +8 | gold1.5 mod:supply:.1:8
bridge | 1990 2300 | 달 너머의 정거장 | 창어라는 이름의 탐사선이 달의 뒷면에 처음으로 내려앉았습니다. | space | res2 cult12
sky | 1990 2300 | 다시 맑은 하늘 | 빠르게 자란 도시들은 맑은 공기를 되찾는 숙제를 안았습니다. | tech fusion ecodesign | sat:all:6 mod:growth:.05:10
labs | 1990 2300 | 시골 마을의 연구소 | 큰 도시와 먼 고장의 차이를 줄이는 일이 오늘의 과제입니다. | dev learn * +8 | res2 stab4
`);
story('japan', `
jomon | -4000 -2500 | 불꽃을 닮은 토기 | 조몬 사람들은 불꽃처럼 솟은 무늬의 토기를 빚었습니다. | tech pottery boat | cult5 food.3
rice | -1200 500 | 논이 바꾼 섬 | 규슈에 들어온 벼농사는 여러 세대에 걸쳐 섬 전체로 퍼졌습니다. | dev farm * +2 | food.5 pop:.03
inland | -4000 600 | 안쪽 바다의 이웃 | 세토 내해의 잔잔한 물길은 섬과 섬의 마을을 이었습니다. | own 2 tsukushi satsuma suruga musashi echigo sendai | gold1 legit6
letters | -600 700 | 바다 건너 온 글자 | 한자는 한반도에서 건너온 사람들을 통해 전해졌다고 합니다. | dev learn * +2 | res1.5 cult5
seventeen | 550 800 | 화합을 앞세운 글 | 쇼토쿠 태자가 지었다는 글은 화합을 귀하게 여기라는 말로 시작합니다. | pol law ritual | auth12 stab5
kentoshi | 550 900 | 거친 바다의 사절 | 작은 배에 몸을 실은 사절들이 대륙의 학문과 제도를 배워 왔습니다. | with trade china | res1.5 gold1
mutsu | 550 1150 | 북쪽 땅 무쓰 | 무쓰는 오래도록 에미시 사람들이 살아온 고향이었습니다. | own 1 sendai | gold1.5 manp.2
kamakura | 1150 1400 | 무사들의 정부 | 가마쿠라에 무사들이 이끄는 새로운 정부가 들어섰습니다. | stat stab 65 | auth12 sat:army:8
stonewall | 1190 1400 | 하카타의 돌담 | 하카타 바닷가에는 먼바다에서 올 적을 막는 돌담이 길게 이어졌습니다. | at tsukushi fort * | mod:dfn:.08:8 legit5
zen | 1150 1500 | 고요한 뜰 | 선종 사찰의 고요한 뜰과 차 한 잔이 새로운 멋이 되었습니다. | dev faith * +3 | cult10 sat:clergy:8
himeji | 1550 1690 | 백로를 닮은 성 | 히메지성은 하얀 벽 때문에 백로에 견주어 불립니다. | wk himeji | legit6 cult8
nanban | 1540 1640 | 남쪽에서 온 상인 | 포르투갈 상인들이 낯선 물건을 싣고 규슈의 항구에 들어왔습니다. | pact trade +2 | gold2 res1
measure | 1580 1690 | 하나로 맞춘 되와 자 | 저마다 다르던 되와 자를 하나로 맞추어 논밭을 다시 재었습니다. | gold 1.5 | corr-5 auth10
calmsea | 1580 1640 | 칼을 거두는 길 | 긴 전쟁을 멈추고 이웃과 다시 사귀어야 밭과 장터도 살아납니다. | opin korea | weary-15 stab6
edo | 1600 1860 | 에도의 다리 | 니혼바시 다리에서 시작된 다섯 갈래 길이 온 나라로 뻗었습니다. | dev road * +4 | gold1.5 mod:trade:.1:8
terakoya | 1650 1870 | 마을 글방 | 데라코야라는 마을 글방에서 상인과 농부의 아이들도 글을 배웠습니다. | dev learn * +4 | res2 sat:peasant:8
dejima | 1640 1860 | 작은 섬의 창문 | 나가사키의 작은 섬 데지마는 바깥 세상을 내다보는 창이었습니다. | with trade netherlands | res2 gold1
steel | 1870 1945 | 용광로의 불빛 | 규슈의 야하타에 큰 제철소가 들어서며 공장의 시대가 열렸습니다. | dev prod * +4 | mat3 sat:worker:6
vote | 1890 1950 | 더 많은 사람의 한 표 | 재산과 관계없이 투표하게 해 달라는 운동이 거리로 번졌습니다. | pol succ universal | legit10 stab5
girls | 1870 1945 | 온 마을의 학교 | 학교에 다니지 않는 아이가 없게 하자는 뜻이 널리 퍼졌습니다. | dev learn * +5 | res2 sat:intel:8
asteroid | 1990 2300 | 소행성의 모래 한 줌 | 작은 탐사선 하야부사가 소행성의 모래를 지구로 가져왔습니다. | space | res2 cult10
aging | 1990 2300 | 오래 사는 사람들 | 오래 사는 이가 많은 나라에는 새로운 돌봄이 필요합니다. | tech longevity | sat:all:6 stab4
quake | 1950 2300 | 흔들려도 서는 도시 | 잦은 지진은 도시와 길을 더 튼튼하게 짓는 솜씨를 키웠습니다. | dev road * +4 | stab5 mat2
`);
story('mongol', `
horse | -4000 -1500 | 말과 함께하는 삶 | 초원의 삶은 말과 양 떼를 따라 철마다 자리를 옮기는 것이었습니다. | tech husbandry wheel | food.4 manp.2
grass | -4000 -600 | 다음 풀밭을 찾아 | 물과 풀을 찾아 떠난 가족들이 새 땅에 천막을 세웠습니다. | own 2 urga avarga dornod gobi uliastai guihua khovsgol karakorum | food.4 legit5
fire | 1150 1400 | 남쪽 황제의 그늘 | 금나라는 초원의 부족들이 하나로 뭉치지 못하도록 애썼습니다. | free | legit10 manp.4
tribes | 1150 1400 | 흩어진 부족을 하나로 | 초원의 부족들은 오랜 싸움 끝에 한 지도자 아래 모였습니다. | own 4 karakorum urga dornod khovsgol uliastai khovd gobi hulunbuir | legit12 auth20 mod:mob:.1:10
yasa | 1180 1400 | 모두가 지키는 약속 | 야사라 불린 법은 부족이 달라도 똑같이 지켜야 했습니다. | pol law code ritual sacred | stab6 corr-5
yam | 1180 1400 | 쉬지 않는 전령 | 역참마다 갈아탈 말이 기다려 소식이 바람처럼 달렸습니다. | dev road * +3 | mod:move:.3:10 gold1
sons | 1200 1400 | 천 명의 부대 | 천 명씩 묶은 부대는 낯선 부족의 전사들을 한 식구로 만들었습니다. | men 1.5 | mod:mob:.1:8 sat:army:8
silk | 1200 1400 | 하나로 이어진 길 | 상인과 사신이 초원 길로 동쪽과 서쪽을 오갔습니다. | pact trade +2 | gold2.5 sat:merchant:10
world | 1200 1400 | 지평선 너머로 | 작은 부족에서 시작한 나라가 세계의 지도를 바꾸었습니다. | rank 8 | legit10 auth20
dayan | 1450 1750 | 흩어진 천막들 | 다얀 칸이 나누어 준 땅에서 여러 갈래의 칸들이 자라났습니다. | own 1 guihua karakorum urga avarga dornod hulunbuir | legit8 manp.3
monks | 1550 1900 | 초원의 절 | 오래된 수도의 돌로 지은 에르덴조 사원에 경전 읽는 소리가 울렸습니다. | dev faith * +1 | cult8 sat:clergy:8
kin | 1450 1750 | 이웃 칸과의 맹세 | 천막은 달라도 같은 말을 쓰는 이웃과 손을 잡아야 했습니다. | pact ally +1 | auth10 stab4
free2 | 1850 1950 | 스스로 서는 초원 | 몽골 사람들은 두 큰 이웃 사이에서 자기 나라를 지키고자 했습니다. | free | legit12 auth15
wool | 1850 1950 | 양털을 실은 낙타 | 차와 양털을 실은 낙타 행렬이 국경의 장터로 이어졌습니다. | gold 1.5 | sat:merchant:8 gold.5
school | 1850 1950 | 천막 학교 | 떠도는 아이들을 찾아가는 학교가 글을 전했습니다. | dev learn * +2 | res2 sat:peasant:8
third | 1990 2300 | 세 번째 이웃 | 몽골은 두 큰 이웃 밖의 여러 나라와도 가까이 지내려 합니다. | like +2 | gold1.5 auth10
dzud | 1990 2300 | 혹독한 겨울 | 조드라 불리는 매서운 겨울은 하룻밤에 가축 떼를 앗아 갑니다. | dev road * +2 | food.4 pop:.02
sun | 1990 2300 | 초원의 바람과 볕 | 바람과 햇볕에 이어 더 깨끗한 힘을 찾으려는 꿈이 초원에도 있습니다. | tech fusion | gold2 sat:all:5
`);
story('rome', `
hills | -4000 -800 | 언덕 위의 마을들 | 테베레강 가의 언덕 마을들이 훗날 로마가 되었습니다. | own 1 naples abruzzo ancona florence | gold1 legit5
pots | -4000 -1500 | 강가의 첫 밭 | 이탈리아의 강가에서 밀을 기르는 마을이 하나둘 늘었습니다. | tech pottery irrigation | food.4 res1
tables | -520 -210 | 열두 개의 청동판 | 평민들은 법을 글로 적어 누구나 볼 수 있게 하라고 요구했습니다. | pol law code | stab6 sat:peasant:10
latin | -520 -210 | 라틴 도시들의 약속 | 로마는 이웃 라틴 도시들과 서로 돕는 약속을 맺으며 자랐습니다. | pact ally +1 | auth10 manp.3
etruria | -520 -210 | 북쪽의 세련된 이웃 | 로마 사람들은 에트루리아에서 건축과 의식을 배웠습니다. | own 1 florence | cult6 gold1.5
appia | -520 100 | 곧게 뻗은 돌길 | 아피아 가도는 군대와 상인을 남쪽으로 이끌었습니다. | dev road * +2 | mod:supply:.12:8 gold1
italy | -520 -210 | 반도를 하나로 | 로마는 이긴 도시에 시민의 자리를 나누어 주며 반도를 묶었습니다. | own 4 naples florence abruzzo ancona bari calabria bologna | legit10 auth15
gauls | -210 100 | 알프스 너머의 숲 | 갈리아로 이어진 길을 따라 포도와 라틴어가 퍼졌습니다. | own 2 marseille narbonne lyon toulouse milan turin | gold2 auth12
hellas | -210 100 | 그리스에서 온 스승 | 로마의 젊은이들은 그리스 스승에게 말하기와 철학을 배웠습니다. | dev learn * +4 | res2 cult8
aqua | -210 400 | 도시로 흐르는 물 | 먼 산의 샘물이 아치 위를 흘러 목욕장과 분수를 채웠습니다. | tech aqueduct concrete | pop:.02 sat:all:5
oursea | -210 300 | 우리 바다 | 로마 사람들은 지중해를 우리 바다라고 불렀습니다. | fleet +5 | mod:trade:.12:8 gold1
arena | -160 400 | 원형 경기장 | 콜로세움에는 온 도시의 사람들이 모여들었습니다. | wk colosseum | legit6 sat:peasant:10
granary | -210 400 | 시민의 빵 | 이집트와 아프리카의 밀이 로마 시민의 밥상을 채웠습니다. | own 1 alexandria carthage tanis memphis kairouan | food.6 stab5
unite | 1860 1950 | 늦게 이룬 통일 | 통일을 이룬 뒤에도 북쪽과 남쪽의 살림은 크게 달랐습니다. | dev road * +5 | stab5 gold1.5
learn | 1860 1950 | 하나의 말 | 고장마다 다르던 말을 학교가 하나로 이어 주었습니다. | dev learn * +5 | res2 mod:integ:.15:8
turin | 1880 1950 | 북쪽 도시의 굴뚝 | 토리노와 밀라노에 자동차와 기계를 만드는 공장이 들어섰습니다. | dev prod * +4 | mat3 gold1
vote | 1880 1950 | 모두의 한 표 | 이탈리아에서는 전쟁이 끝난 뒤에야 여성도 투표할 수 있었습니다. | pol succ universal | legit10 sat:worker:8
heritage | 1950 2300 | 옛 돌을 지키는 손 | 오래된 도시와 그림을 지키는 일은 온 세계의 몫이기도 합니다. | dev faith * +4 | cult14 gold1
space | 1950 2300 | 이탈리아의 작은 별 | 이탈리아는 일찍부터 자기 위성을 우주로 보낸 나라입니다. | space | res2 cult8
bridge | 1950 2300 | 지중해의 다리 | 세 대륙이 만나는 바다 한가운데에서 사귐이 살림을 키웁니다. | pact trade +3 | gold2 rel:neighbors:8
`);
story('carthage', `
harbor | -600 -100 | 둥근 군항 | 카르타고의 둥근 항구에는 수많은 군선이 줄지어 들어갔다고 전해집니다. | fleet +3 | mod:nav:.12:8 sat:merchant:6
market | -600 -100 | 모든 바다의 시장 | 페니키아 상인의 후손들은 지중해 곳곳에 장터를 열었습니다. | pact trade +2 | gold2 sat:merchant:10
mago | -600 -100 | 농사의 스승 마고 | 마고가 쓴 농사 책은 로마 사람들까지 옮겨 읽었습니다. | dev farm * +3 | food.5 res1
hanno | -600 -210 | 기둥 너머의 바다 | 한노는 헤라클레스의 기둥이라 불린 해협을 지나 아프리카 서쪽 해안을 내려갔다고 전해집니다. | own 1 tingis sala anfa seville granada | gold1.5 cult6
sicily | -600 -210 | 섬을 둘러싼 다툼 | 시칠리아를 두고 카르타고와 그리스 도시들이 오래 겨루었습니다. | own 1 catania calabria | legit6 gold1.5
hired | -600 -100 | 말이 다른 군대 | 카르타고는 여러 땅에서 온 용병에게 나라의 방패를 맡겼습니다. | men 1.3 | mod:morale:.08:8 sat:army:8
numidia | -600 -100 | 누미디아의 기병 | 안장 없이 말을 타는 누미디아 사람들은 뛰어난 기병이었습니다. | opin berber | mod:mob:.1:8 auth8
treaty | -210 -100 | 무거운 조약 | 로마와의 전쟁에서 진 뒤 카르타고는 마음대로 싸울 수도 없었습니다. | free | legit12 auth15
again | -210 -100 | 다시 채우는 금고 | 전쟁에 졌어도 카르타고의 상인들은 놀랍도록 빨리 일어섰습니다. | gold 2 | stab6 sat:merchant:8
`);
story('athens', `
silver | -520 -250 | 은광이 지은 배 | 아테네는 라우리온 은광에서 나온 은으로 군선을 지었습니다. | fleet +3 | mod:nav:.15:8 legit4
delos | -520 -250 | 섬들의 맹세 | 델로스섬에 모인 도시들은 함께 바다를 지키기로 했습니다. | pact ally +1 | auth12 gold1.5
parthenon | -520 -250 | 언덕 위의 신전 | 파르테논은 전쟁의 폐허를 딛고 새로 세운 신전입니다. | wk parthenon | cult12 legit6
walls | -520 -250 | 바다로 이어진 성벽 | 긴 성벽은 도시와 항구를 하나로 묶어 주었습니다. | at athens fort * | mod:fort:.15:8 stab4
school | -520 -250 | 거니는 철학자들 | 아테네의 광장에서는 누구나 묻고 따지며 생각을 겨루었습니다. | at athens learn * | res2 spawn:sage:8
wheat | -520 -250 | 흑해에서 온 밀 | 땅이 메마른 아테네는 먼바다의 밀에 기대어 살았습니다. | pact trade +2 | food.5 gold1
isles | -520 -250 | 가까운 섬들 | 에게해의 섬들은 징검다리처럼 아테네의 배를 맞이했습니다. | own 1 mytilene rhodes crete corinth larissa | gold1.5 legit5
`);
story('sparta', `
drill | -520 -100 | 빛나는 방패 줄 | 스파르타의 전사들은 어려서부터 줄을 맞추어 싸우는 법을 익혔습니다. | men 1.3 | mod:inf:.1:8 sat:army:8
league | -520 -100 | 반도의 맹세 | 펠로폰네소스의 도시들은 스파르타와 함께 싸우겠다고 약속했습니다. | pact ally +1 | auth12 legit5
helot | -520 -100 | 밭에 선 사람들 | 스파르타의 살림은 땅을 일군 헬로트의 고된 일 위에 서 있었습니다. | stat stab 65 | sat:peasant:12 unrest:-8
law | -520 -100 | 말로 전한 법 | 리쿠르고스의 법은 글로 적지 않고 입으로 전했다고 합니다. | stat legit 68 | stab5 auth10
hill | -520 -100 | 성벽 없는 도시 | 스파르타는 오랫동안 사람이 곧 성벽이라고 여겼습니다. | at sparta fort * | mod:dfn:.1:8 legit3
sea | -520 -100 | 서투른 바다 | 땅에서 강한 스파르타도 바다에서는 새로 배워야 했습니다. | fleet +2 | gold1 mod:nav:.1:8
argos | -520 -100 | 북쪽의 오랜 맞수 | 아르고스와 스파르타는 여러 세대에 걸쳐 힘을 겨루었습니다. | own 1 corinth athens | legit8 manp.3
`);
story('persia', `
road | -520 -300 | 왕의 길 | 사르디스에서 수사까지 이어진 길을 역참의 말들이 달렸습니다. | dev road * +8 | mod:supply:.12:8 gold1
toler | -520 -300 | 저마다의 신 | 페르시아의 왕들은 다스리는 겨레의 신앙을 두루 존중했다고 전해집니다. | bond | stab5 mod:unrest:-3:8
daric | -520 -300 | 활 쏘는 왕의 금화 | 다리우스의 금화에는 활을 든 왕의 모습이 새겨졌습니다. | gold 1.5 | sat:merchant:8 corr-5
eyes | -520 -300 | 왕의 눈과 귀 | 왕은 감찰관을 보내 먼 고장 총독들의 살림을 살폈습니다. | stat corr | auth15 stab4
ionia | -520 -330 | 서쪽 바다의 불씨 | 이오니아 도시들의 불만은 먼 전쟁의 불씨가 되었습니다. | opin athens | weary-10 auth10
free | -260 200 | 셀레우코스의 그늘 | 파르티아는 초원에서 내려온 사람들이 세운 나라입니다. | free | legit12 manp.4
plateau | -260 200 | 이란고원으로 | 파르티아의 왕들은 서쪽으로 나아가며 옛 페르시아 땅을 이었습니다. | own 2 tehran rasht ecbatana isfahan yazd kerman sari | legit8 gold1.5
shot | -260 200 | 뒤돌아 쏘는 활 | 달아나는 척하다 몸을 돌려 쏘는 활은 적을 놀라게 했습니다. | men 1.4 | mod:mob:.12:8 sat:army:6
silk | -260 220 | 비단길 한가운데 | 동쪽의 비단은 파르티아 상인의 손을 거쳐 서쪽으로 갔습니다. | pact trade +2 | gold2 sat:merchant:8
gundi | 500 660 | 군디샤푸르의 학당 | 군디샤푸르에는 여러 나라의 의학과 철학이 모였습니다. | at susa learn * | res2 spawn:scholar:8
rum | 500 660 | 두 제국의 저울 | 사산과 동로마는 수백 년 동안 서로를 재어 보며 다투었습니다. | own 1 edessa amida antioch theodosiopolis aleppo | legit10 gold2
purse | 500 660 | 전쟁으로 빈 곳간 | 길고 긴 전쟁은 왕의 곳간을 바닥내고 있었습니다. | gold 1.5 | stab5 sat:noble:8
altar | 500 660 | 꺼지지 않는 불 | 조로아스터교의 사제들은 신전의 불을 대대로 지켰습니다. | dev faith * +4 | cult8 sat:clergy:10
half | 1580 1740 | 세상의 절반 | 사람들은 아름다운 이스파한을 세상의 절반이라 불렀습니다. | wk naqshejahan | cult12 legit6
lost | 1580 1650 | 흩어진 옛 땅 | 아바스 왕은 빼앗긴 땅을 되찾으며 나라를 다시 세웠습니다. | own 2 nishapur hormuz susa kermanshah rasht sari zabol | legit10 auth12
army | 1580 1740 | 왕을 따르는 군대 | 부족의 기병 대신 왕이 직접 봉급을 주는 군대가 만들어졌습니다. | pol draft pro standing | auth12 mod:morale:.08:8
carpet | 1580 1900 | 실로 그린 정원 | 페르시아의 양탄자에는 꽃과 물이 흐르는 정원이 담겼습니다. | dev prod * +4 | gold2 cult6
shaky | 1680 1760 | 저무는 왕조 | 이스파한의 화려함 뒤에서 왕조의 힘은 조금씩 약해지고 있었습니다. | stat stab 65 | legit8 auth12
majlis | 1880 1950 | 의회를 연 사람들 | 상인과 학자와 시민들이 함께 의회를 열라고 외쳤습니다. | pol power constmon parl | legit10 sat:intel:10
rail | 1880 1950 | 바다에서 바다로 | 카스피해와 페르시아만을 잇는 철길은 험한 산을 뚫고 지나갔습니다. | dev road * +4 | gold1.5 mod:supply:.1:8
school | 1880 1950 | 새 학문의 집 | 테헤란의 학교 다르 알푸눈에서는 의학과 공학을 가르쳤습니다. | dev learn * +4 | res2 sat:intel:8
qanat | 1950 2300 | 땅 밑을 흐르는 물 | 옛사람들은 카나트라는 땅속 물길로 메마른 땅을 적셨습니다. | food | sat:peasant:10 pop:.02
poem | 1950 2300 | 시를 외우는 나라 | 하페즈의 시는 지금도 집집마다 사랑받습니다. | dev learn * +5 | res2 cult10
trade | 1950 2300 | 다시 여는 장삿길 | 동쪽과 서쪽을 잇던 자리에 다시 사람과 물건이 오가기를 바랍니다. | pact trade +3 | gold2 rel:neighbors:8
`);
story('egypt', `
flood | -4000 -2000 | 강이 정한 달력 | 이집트 사람들은 나일강이 넘치는 때를 헤아려 한 해를 세었습니다. | tech irrigation calendar | food.5 res1
two | -4000 -1000 | 위와 아래의 두 땅 | 상이집트와 하이집트가 하나가 되며 첫 왕조가 시작되었습니다. | own 2 tanis asyut thebes aswan alexandria | legit10 gold1.5
pyramid | -3200 -500 | 돌로 쌓은 산 | 피라미드를 쌓은 이들은 품삯과 빵을 받던 일꾼들이었습니다. | wk pyramid | legit10 auth12
papyrus | -3600 -800 | 갈대로 만든 종이 | 서기들은 파피루스에 곡식과 별과 왕의 이야기를 적었습니다. | tech writing kingship | res1.5 auth8
nubia | -3000 -200 | 남쪽의 금 | 누비아의 금과 상아는 나일강을 따라 북쪽으로 왔습니다. | own 1 aswan buhen kerma quseir | gold2 cult5
karnak | -2500 -500 | 기둥의 숲 | 카르나크의 기둥들은 여러 왕의 손을 거쳐 숲처럼 늘어났습니다. | wk karnak | cult12 sat:clergy:10
library | -310 0 | 세상의 모든 책 | 알렉산드리아에 들어온 배는 실은 책을 베끼게 해야 했다고 전해집니다. | dev learn * +3 | res2 spawn:scholar:8
two2 | -310 0 | 두 겨레의 왕 | 그리스 말을 쓰는 왕들은 이집트의 신전에서 파라오가 되었습니다. | stat legit 68 | stab6 sat:clergy:8
syria | -310 0 | 시리아를 둘러싼 다툼 | 프톨레마이오스와 셀레우코스는 시리아를 두고 거듭 싸웠습니다. | own 1 tyre damascus acre homs salamis petra | gold2 legit6
grain | -310 400 | 나일강의 곡식 배 | 이집트의 밀은 바다 건너 큰 도시들의 밥이 되었습니다. | pact trade +2 | gold2 farm+1
citadel | 1160 1300 | 언덕 위의 성채 | 살라흐 앗딘은 카이로의 언덕에 새 성채를 쌓기 시작했습니다. | at memphis fort * | mod:fort:.15:8 legit5
ports | 1160 1300 | 바닷가의 성들 | 레반트의 항구들은 상인과 순례자와 군대가 모두 탐내던 곳이었습니다. | own 1 acre tyre antioch | legit10 gold1.5
spice | 1160 1520 | 향신료의 길목 | 인도의 후추는 홍해와 카이로를 지나 지중해로 나갔습니다. | pact trade +2 | gold2.5 sat:merchant:8
brothers | 1190 1300 | 형제들의 다툼 | 술탄이 떠난 뒤 형제와 아들들이 나라를 나누어 가졌습니다. | stat stab 65 | auth15 legit4
free | 1860 1960 | 나일강의 주인 | 이집트 사람들은 외국 군대가 떠나고 스스로 다스리기를 바랐습니다. | free | legit12 auth15
cotton | 1850 1960 | 하얀 목화밭 | 목화는 큰돈을 벌어 주었지만 나라를 빚에 얽매이게도 했습니다. | gold 1.5 | stab5 sat:peasant:6
dam | 1850 1970 | 아스완의 물막이 | 아스완에 둑을 쌓자 한 해 내내 논밭에 물을 댈 수 있었습니다. | dev farm * +3 | food.6 pop:.02
univ | 1880 1960 | 카이로의 새 대학 | 시민들이 뜻을 모아 카이로에 새로운 대학을 열었습니다. | dev learn * +3 | res2 sat:intel:10
desert | 1970 2300 | 모래 위의 새 도시 | 좁은 강가를 벗어나 사막에 새 도시를 짓고 있습니다. | dev road * +4 | pop:.02 mat2
canal | 1970 2300 | 두 바다의 문지기 | 수에즈운하를 지나는 배들은 온 세계의 살림을 싣고 있습니다. | pact trade +3 | gold2.5 rel:neighbors:6
sun | 1990 2300 | 햇볕으로 켜는 등불 | 아스완 사막의 태양광 단지에 이어 더 새로운 힘을 찾고 있습니다. | tech fusion | gold1.5 sat:all:5
`);
story('india', `
bath | -4000 -800 | 벽돌로 지은 도시 | 인더스의 도시에는 곧은 거리와 하수도가 있었습니다. | wk mohenjo | pop:.03 cult6
river | -4000 -800 | 다섯 강을 따라 | 펀자브의 다섯 강을 따라 마을과 밭이 이어졌습니다. | own 2 amritsar hisar delhi ahmedabad junagadh mohenjodaro | food.4 gold1
seals | -4000 -1500 | 짐승을 새긴 도장 | 인더스 사람들은 소와 코끼리를 새긴 작은 도장을 썼습니다. | tech pottery wheel | gold1 res1
sixteen | -600 -250 | 열여섯 나라의 다툼 | 갠지스강 가의 열여섯 나라 가운데 마가다가 힘을 키웠습니다. | own 2 varanasi mithila ayodhya kolkata gaur ranchi allahabad | legit8 gold1.5
elephant | -600 0 | 코끼리 부대 | 마가다의 숲에서 온 코끼리들은 전쟁터의 움직이는 성이었습니다. | men 1.3 | mod:atk:.08:8 sat:army:8
listen | -600 -250 | 새로운 가르침들 | 갠지스강 가의 숲에서 여러 스승이 삶과 괴로움을 물었습니다. | dev faith * +1 | cult8 stab5
pillars | -330 -150 | 돌기둥의 다짐 | 아소카왕은 전쟁을 뉘우치고 너그러움의 다짐을 돌기둥에 새겼습니다. | bond | stab6 mod:unrest:-3:8
trees | -330 -150 | 길가의 그늘 나무 | 큰길에는 나그네를 위한 나무와 우물이 놓였습니다. | dev road * +6 | gold1.5 sat:all:5
gandhara | -330 -100 | 서쪽 산길의 손님 | 카이바르 고개를 넘어 그리스 사람과 초원 사람이 찾아왔습니다. | pact trade +2 | gold2 cult5
zero | 400 900 | 아무것도 없는 수 | 인도의 학자들은 영을 하나의 수로 다루는 법을 남겼습니다. | dev learn * +1 | res2 spawn:scholar:8
gupta | 500 800 | 저문 황금기 | 굽타 왕조의 영광이 저문 뒤 여러 나라가 갠지스강을 두고 겨루었습니다. | own 1 khajuraho ujjain agra pataliputra varanasi gwalior nagpur allahabad | legit8 gold1.5
court | 500 800 | 시인이 있는 궁정 | 칼리다사의 시와 희곡은 오래도록 궁정에서 사랑받았습니다. | post 8 | cult8 auth8
teach | 1950 2300 | 마을마다 교실 | 젊은이가 많은 인도에는 학교를 기다리는 아이도 많습니다. | dev learn * +8 | res2 sat:all:5
moon | 1950 2300 | 달의 남쪽 끝 | 찬드라얀이라는 이름의 탐사선이 달의 남극 가까이에 내렸습니다. | space | res2 cult10
monsoon | 1950 2300 | 계절풍을 기다리며 | 한 해 농사는 지금도 여름 계절풍이 실어 오는 비에 달려 있습니다. | dev farm * +6 | food.5 sat:peasant:10
tongues | 1950 2300 | 여러 말로 부르는 노래 | 지폐 한 장에도 여러 언어가 나란히 적혀 있는 나라입니다. | bond | stab6 cult8
`);
story('mughal', `
taj | 1580 1720 | 강가의 하얀 무덤 | 샤 자한은 먼저 떠난 왕비를 기리며 하얀 대리석 무덤을 지었습니다. | wk tajmahal | cult14 legit6
talk | 1550 1720 | 여러 신앙의 대화 | 아크바르는 여러 종교의 학자를 불러 밤늦도록 이야기를 들었습니다. | bond | stab6 sat:clergy:8
survey | 1550 1750 | 땅을 재는 관리 | 토다르 말은 논밭을 재고 거둔 곡식에 맞추어 세금을 정했습니다. | gold 1.5 | corr-6 sat:peasant:8
rajput | 1550 1720 | 사막의 용사들 | 라지푸트의 여러 왕가는 혼인과 약속으로 무굴의 기둥이 되었습니다. | opin marwar | auth12 mod:mob:.08:8
deccan | 1550 1750 | 데칸으로 가는 길 | 무굴의 황제들은 남쪽 데칸의 고원을 오래도록 바라보았습니다. | own 1 devagiri golconda bijapur burhanpur nagpur | legit8 gold1.5
loom | 1550 1800 | 바람으로 짠 천 | 벵골의 모슬린은 바람으로 짠 천이라 불릴 만큼 얇았습니다. | dev prod * +5 | gold2 sat:merchant:8
shore | 1680 1800 | 바닷가의 낯선 상관 | 유럽 상인들이 벵골과 수라트 바닷가에 상관을 열었습니다. | dev port * +2 | gold2 mod:trade:.1:8
vast | 1680 1800 | 너무 넓은 제국 | 나라가 가장 넓어졌을 때 조정의 힘은 오히려 약해지고 있었습니다. | stat corr | auth15 stab5
maratha | 1680 1800 | 서쪽 산의 기병 | 마라타의 날랜 기병은 무거운 무굴 군대를 지치게 했습니다. | dev fort * +5 | weary-10 mod:dfn:.08:8
`);
story('turk', `
han | 1080 1350 | 대상들의 돌집 | 아나톨리아의 길가에는 대상이 묵어 가는 돌집이 줄지어 섰습니다. | dev trade * +2 | gold2 sat:merchant:8
mevlana | 1080 1350 | 코냐의 시인 | 루미의 시는 사랑과 너그러움을 노래하며 지금도 읽힙니다. | at iconium faith * | cult10 sat:clergy:8
rum | 1080 1400 | 두 바다로 난 길 | 룸 술탄국은 지중해와 흑해의 항구를 함께 얻으며 번영했습니다. | own 1 sinope amaseia nicaea smyrna tarsus trapezous | gold2 legit6
city | 1300 1460 | 오래된 도시의 성벽 | 수많은 이들이 콘스탄티노폴리스의 높은 성벽 앞에 섰습니다. | own 1 byzantion | legit15 auth20
free | 1240 1330 | 다시 세우는 깃발 | 아나톨리아의 작은 나라들은 큰 나라의 그늘에서 벗어나려 했습니다. | free | legit10 manp.3
sinan | 1500 1720 | 시난의 다리와 지붕 | 건축가 시난은 수백 채의 사원과 다리와 목욕장을 지었습니다. | dev faith * +6 | cult12 legit5
fleet | 1500 1720 | 바르바로사의 바다 | 오스만의 함대는 지중해 한가운데까지 나아갔습니다. | fleet +5 | mod:nav:.12:8 gold1
millet | 1500 1900 | 한 지붕 여러 신앙 | 오스만은 신앙이 다른 공동체가 저마다의 법을 지키게 했습니다. | bond | stab6 mod:trade:.08:8
kanun | 1500 1720 | 입법자의 저울 | 쉴레이만은 백성에게 입법자로 불렸습니다. | stat corr | auth12 stab4
tulip | 1690 1800 | 튤립이 핀 정원 | 이스탄불의 정원마다 튤립이 피던 시절 책과 분수가 함께 늘었습니다. | dev learn * +6 | cult10 res1.5
press | 1690 1830 | 활자를 들여오다 | 이브라힘 뮈테페리카는 이스탄불에 튀르크어 인쇄소를 열었습니다. | tech scimethod linetactics | res2 sat:intel:8
debt | 1850 1930 | 쌓여 가는 나라 빚 | 큰 빚 때문에 외국 은행이 나라의 세금까지 살피게 되었습니다. | gold 1.5 | stab6 auth12
hejaz | 1880 1930 | 남쪽으로 가는 철길 | 순례자를 위한 철길이 다마스쿠스에서 남쪽으로 뻗었습니다. | dev road * +6 | mod:supply:.12:8 sat:clergy:8
consti | 1870 1950 | 다시 여는 의회 | 젊은 장교와 지식인들은 멈춘 헌법을 되살리라고 요구했습니다. | pol power constmon parl presid | legit10 sat:intel:10
letters | 1920 2000 | 새 글자를 배우는 밤 | 온 나라의 어른과 아이가 새 글자를 함께 배웠습니다. | dev learn * +5 | res2 sat:peasant:8
two | 1950 2300 | 두 대륙의 다리 | 이스탄불의 다리 위에서는 두 대륙이 한눈에 보입니다. | pact trade +3 | gold2 rel:neighbors:8
quake | 1950 2300 | 단단한 집 | 큰 지진을 겪은 도시들은 더 안전한 집을 바라고 있습니다. | dev road * +5 | stab5 pop:.02
sky | 1990 2300 | 하늘로 뻗는 산업 | 하늘을 나는 기계를 만들던 이들이 이제 우주를 바라봅니다. | space | res2 cult8
`);
story('byzantium', `
code | 500 900 | 돌에 새긴 듯한 법 | 유스티니아누스 때 모은 로마법은 훗날 유럽 여러 나라 법의 바탕이 되었습니다. | stat corr | auth12 stab5
fire | 650 1200 | 물에서도 타는 불 | 그리스의 불은 바다 위에서도 꺼지지 않아 적을 두렵게 했습니다. | fleet +5 | mod:nav:.15:8 legit4
wall | 500 1460 | 세 겹의 성벽 | 테오도시우스의 성벽은 천 년 가까이 수도를 지켰습니다. | at byzantion fort * | mod:fort:.15:8 stab4
moths | 540 1200 | 지팡이 속의 누에 | 수도사들이 지팡이에 누에알을 숨겨 왔다고 전해집니다. | dev prod * +5 | gold2 sat:merchant:8
avar | 550 800 | 다뉴브강의 손님들 | 북쪽 강을 건너오는 이들을 달래는 데에는 칼만큼 금화도 쓰였습니다. | opin avar | weary-10 mod:upkeep:-.06:8
themes | 600 1000 | 땅을 받은 병사 | 제국은 병사들에게 땅을 주어 국경을 지키게 했습니다. | men 1.2 | mod:dfn:.1:8 sat:peasant:6
crown | 1100 1460 | 흔들리는 자줏빛 | 황제의 자리를 둘러싼 다툼이 제국의 힘을 갉아먹었습니다. | stat stab 65 | legit8 auth15
venice | 1100 1460 | 바다 건너 상인들 | 베네치아 상인은 수도의 시장을 채웠지만 이익도 함께 실어 갔습니다. | opin venice | gold2 mod:trade:.1:8
east | 1080 1460 | 잃어버린 고원 | 아나톨리아의 고원은 제국에 병사와 곡식을 주던 땅이었습니다. | own 1 iconium ankyra sebasteia kaisareia dorylaion | legit10 manp.3
schola | 1100 1460 | 옛 책을 베끼는 방 | 수도의 학자들은 고대 그리스의 책을 베껴 후대에 전했습니다. | dev learn * +3 | res2 cult8
`);
story('france', `
cave | -4000 -1200 | 벽화를 그린 이들의 땅 | 갈리아의 동굴에는 아득한 옛사람들의 들소와 말이 남아 있습니다. | tech pottery husbandry | cult5 food.4
gaul | -4000 300 | 갈리아의 부족들 | 켈트 사람들은 여러 부족으로 나뉘어 살며 포도주를 즐겨 사들였습니다. | own 1 reims dijon clermont bordeaux orleans angers arras metz | legit6 gold1
iron | -700 100 | 켈트의 대장장이 | 갈리아의 대장장이는 사슬 갑옷과 통을 만드는 솜씨가 뛰어났습니다. | dev prod * +2 | mat2 mod:inf:.08:6
druid | -700 100 | 떡갈나무 아래의 모임 | 드루이드들은 숲에 모여 다툼을 풀고 가르침을 외웠다고 전해집니다. | stat legit 66 | stab5 sat:clergy:8
frank | 500 900 | 갈라진 프랑크 | 프랑크 왕들은 아들들에게 땅을 나누어 주어 나라가 자주 갈라졌습니다. | own 1 orleans reims dijon bordeaux lyon metz | legit10 auth12
abbey | 500 1000 | 수도원의 필사실 | 수도원에서는 옛 책을 한 자 한 자 베껴 남겼습니다. | dev learn * +2 | res1.5 sat:clergy:8
gothic | 1100 1350 | 하늘을 찌르는 성당 | 높은 창으로 빛이 쏟아지는 새로운 성당이 파리에서 자랐습니다. | wk notredame | cult12 legit5
sorbon | 1100 1450 | 파리의 학생들 | 온 유럽의 학생들이 파리에 모여 라틴어로 토론했습니다. | dev learn * +2 | res2 sat:intel:8
norman | 1100 1460 | 바다 건너 왕의 땅 | 잉글랜드의 왕은 프랑스 안에도 넓은 땅을 갖고 있었습니다. | own 1 angers rouen poitiers bordeaux nantes | legit10 gold1.5
nantes | 1560 1690 | 신앙의 싸움을 멈추다 | 앙리 4세는 낭트 칙령으로 신교도에게도 믿음의 자리를 주었습니다. | stat stab 60 | legit8 weary-12
paris | 1560 1600 | 파리의 닫힌 문 | 신앙 때문에 갈라진 나라에서 파리는 왕에게 문을 열지 않았습니다. | own 1 paris reims dijon | legit12 auth12
sun | 1650 1790 | 태양왕의 빚 | 베르사유의 화려함과 잦은 전쟁은 큰 빚을 남겼습니다. | gold 1.5 | stab5 sat:peasant:8
salon | 1680 1790 | 살롱의 저녁 | 살롱에 모인 이들은 자유와 이성을 이야기했습니다. | tech enlightenment | res2 sat:intel:10
fur | 1600 1770 | 강을 거슬러 간 카누 | 북아메리카의 프랑스 상인들은 원주민과 모피를 바꾸었습니다. | pact trade +2 | gold2 rel:neighbors:6
colbert | 1650 1790 | 왕립 공방 | 콜베르는 거울과 직물을 만드는 공방을 나라에서 키웠습니다. | dev prod * +5 | gold1.5 mat2
belle | 1870 1950 | 좋은 시절의 불빛 | 파리의 거리에는 전등이 켜지고 지하철이 달렸습니다. | dev road * +8 | cult10 gold1
curie | 1870 1950 | 작은 실험실의 빛 | 마리 퀴리와 피에르 퀴리는 허름한 실험실에서 라듐을 찾아냈습니다. | tech modernphys electricmag | res2 spawn:scholar:9
entente | 1880 1950 | 외롭지 않은 외교 | 프랑스는 오랜 맞수였던 영국과 손을 잡았습니다. | opin britain | auth12 rel:neighbors:6
welfare | 2010 2300 | 함께 나누는 식탁 | 프랑스의 식사 문화는 인류가 함께 지킬 유산에 올랐습니다. | stat stab 65 | cult10 sat:all:5
ariane | 1970 2300 | 적도 가까운 발사장 | 기아나의 발사장에서는 유럽의 로켓이 하늘로 오릅니다. | space | res2 mod:space:.1:10
atom | 1990 2300 | 작은 태양을 만들다 | 프랑스 남쪽에서는 여러 나라가 함께 핵융합 장치를 짓고 있습니다. | tech fusion | gold2 res1.5
`);
story('britain', `
henge | -4000 -1200 | 돌을 세운 들판 | 스톤헨지의 어떤 돌은 아주 먼 웨일스에서 옮겨 왔습니다. | wk stonehenge | cult8 legit6
isle | -4000 300 | 섬의 이웃 부족 | 브리튼섬의 부족들은 저마다 언덕 위에 요새를 쌓고 살았습니다. | own 1 norwich birmingham york exeter cardiff manchester | legit6 gold1
tin | -900 300 | 주석을 싣는 배 | 콘월의 주석은 바다를 건너 먼 나라의 청동이 되었습니다. | pact trade +1 | gold1.5 mat2
fields | -700 300 | 섬의 밀밭 | 바다 건너 온 사람들은 브리튼의 남쪽을 곡식이 넉넉한 땅으로 적었습니다. | dev farm * +2 | food.5 pop:.02
magna | 1150 1400 | 왕도 지켜야 할 약속 | 마그나 카르타는 왕도 법을 지켜야 한다는 생각을 남겼습니다. | stat legit 66 | stab6 sat:noble:10
oxford | 1100 1450 | 강가의 대학 도시 | 옥스퍼드의 학자들 가운데 일부가 떠나 케임브리지를 세웠다고 전해집니다. | dev learn * +3 | res2 sat:clergy:6
wool | 1150 1500 | 양털이 낳은 부 | 잉글랜드의 양털은 플랑드르의 베틀로 실려 갔습니다. | pact trade +2 | gold2 sat:merchant:8
armada | 1550 1660 | 해협을 지키는 배 | 잉글랜드는 빠른 배와 거센 바람 덕에 큰 함대를 막아 냈습니다. | fleet +5 | mod:nav:.15:8 legit6
stage | 1560 1660 | 템스강 가의 극장 | 셰익스피어의 연극에는 귀족도 장인도 함께 웃고 울었습니다. | dev faith * +3 | cult14 sat:all:4
ulster | 1550 1660 | 두 왕관 | 엘리자베스가 자식 없이 떠나자 스코틀랜드의 왕이 두 나라의 왕이 되었습니다. | opin scotland | auth12 stab5
newton | 1660 1800 | 사과나무 아래 | 뉴턴은 고향 집에서 떨어지는 사과를 보고 생각에 잠겼다고 전해집니다. | dev learn * +5 | res2.5 spawn:scholar:9
engine | 1690 1850 | 김으로 움직이는 힘 | 광산의 물을 퍼 올리던 기계가 공장과 기차를 움직이게 되었습니다. | tech steam | mat3 gold2
bank | 1690 1850 | 나라의 약속 어음 | 잉글랜드 은행은 전쟁 비용을 마련하기 위해 세워졌습니다. | gold 1.5 | sat:merchant:10 corr-4
colon | 1690 1800 | 커피집의 소식 | 런던의 커피집에서는 배와 보험과 나랏일 이야기가 오갔습니다. | pact trade +2 | gold2 res1
suff | 1870 1950 | 거리로 나선 여성들 | 여성 참정권 운동가들은 오랜 싸움 끝에 투표할 권리를 얻었습니다. | pol succ universal | legit10 sat:worker:8
welfare | 1890 1950 | 요람에서 무덤까지 | 가난과 병을 사회가 함께 막아야 한다는 생각이 퍼졌습니다. | stat stab 65 | sat:worker:12 pop:.01
dread | 1890 1950 | 파도를 지배하던 섬 | 영국은 다른 두 나라를 합친 만큼의 함대를 가지려 했습니다. | fleet +8 | mod:nav:.1:8 sat:army:6
slums | 1870 1950 | 연기 아래의 도시 | 공장 도시의 아이들에게도 학교와 깨끗한 물이 필요했습니다. | dev learn * +8 | res2 sat:worker:8
wind | 1990 2300 | 북해의 바람개비 | 석탄으로 자란 나라가 바다의 바람에 이어 새로운 힘을 찾고 있습니다. | tech fusion ecodesign | gold2 sat:all:5
dna | 1950 2300 | 생명의 나선 | 케임브리지의 연구자들은 생명의 설계도가 어떻게 생겼는지 밝혔습니다. | tech longevity | res2 pop:.01
friends | 1990 2300 | 섬나라의 새 이웃 | 영국은 유럽과 바다 건너 나라들 사이에서 새 자리를 찾고 있습니다. | pact trade +3 | gold2 rel:neighbors:8
`);
story('germany', `
amber | -4000 -300 | 호박을 줍는 바닷가 | 북쪽 바닷가의 호박은 먼 남쪽까지 팔려 나갔습니다. | tech pottery bronze | gold1.5 mat1
forest | -4000 300 | 숲속의 부족들 | 게르만 부족들은 라인강 동쪽의 깊은 숲에 흩어져 살았습니다. | own 1 franconia thuringia magdeburg berlin westphalia bremen | legit6 manp.3
thing | -700 400 | 풀밭 위의 회의 | 부족의 자유민들은 풀밭에 모여 큰일을 함께 정했습니다. | stat stab 66 | auth10 legit5
iron | -700 400 | 늪에서 캔 쇠 | 게르만 사람들은 늪지의 쇳덩이로 연장과 무기를 만들었습니다. | dev prod * +2 | mat2.5 sat:army:6
hansa | 1150 1500 | 상인들의 도시 | 북쪽 바다의 도시들은 한자라는 이름으로 뭉쳤습니다. | dev trade * +4 | gold2.5 sat:merchant:10
elect | 1150 1500 | 황제를 뽑는 제후들 | 신성 로마 제국의 황제는 제후들이 모여 뽑았습니다. | stat legit 68 | auth15 sat:noble:8
burg | 1150 1500 | 흔들리는 제후들 | 큰 제후들은 저마다 작은 왕처럼 자기 땅을 다스렸습니다. | bond | stab6 mod:tax:.06:8
book | 1450 1650 | 누구나 읽는 책 | 구텐베르크의 활자 덕에 책이 빠르고 값싸게 퍼졌습니다. | dev learn * +2 | res2 cult6
faith | 1540 1660 | 두 교회의 평화 | 신앙이 갈라진 제국에서 함께 사는 약속은 늘 아슬아슬했습니다. | stat stab 65 | legit8 sat:clergy:8
bach | 1650 1800 | 오르간이 울리는 마을 | 바흐는 독일의 작은 도시들을 옮겨 다니며 음악을 지었습니다. | dev faith * +2 | cult14 sat:clergy:6
patch | 1540 1800 | 조각보 같은 나라 | 제국은 수많은 작은 나라가 모인 조각보 같았습니다. | like +1 | auth12 rel:neighbors:8
zoll | 1650 1860 | 관문 없는 장터 | 고을마다 서 있던 세금 관문을 없애자는 목소리가 커졌습니다. | pact trade +2 | gold2 sat:merchant:8
ruhr | 1870 1950 | 루르의 용광로 | 루르의 석탄과 쇠가 독일을 공업의 나라로 만들었습니다. | dev prod * +6 | mat3 sat:worker:6
social | 1870 1950 | 아픈 이를 위한 보험 | 독일은 나라가 나서서 노동자의 건강 보험을 만든 앞선 나라입니다. | stat stab 65 | sat:worker:12 legit5
quanta | 1890 1950 | 낯선 물리학 | 플랑크가 낸 작은 물음이 물리학을 통째로 바꾸었습니다. | tech modernphys synthfert | res2.5 spawn:scholar:9
diplo | 1880 1950 | 전쟁 없는 외교 | 이웃이 모두 등을 돌리면 아무리 강한 나라도 불안합니다. | like +2 | weary-10 auth12
unity | 1990 2300 | 무너진 장벽 뒤 | 다시 하나가 된 뒤에도 동쪽과 서쪽의 살림을 맞추는 데 긴 시간이 걸렸습니다. | dev prod * +6 | stab6 gold1.5
energy | 1990 2300 | 바람과 햇볕의 나라 | 독일은 에너지를 얻는 방법을 바꾸는 큰 실험을 하고 있습니다. | tech fusion ecodesign | gold2 res1.5
rail | 1950 2300 | 제시간에 오는 기차 | 낡은 다리와 철길을 고치는 일이 다시 큰 숙제가 되었습니다. | dev road * +5 | gold1.5 sat:all:4
`);
story('prussia', `
sand | 1150 1650 | 모래땅의 농부들 | 브란덴부르크는 흙이 거칠어 제국의 모래 상자라 불렸습니다. | dev farm * +1 | food.5 pop:.03
baltic | 1150 1750 | 바다로 가는 문 | 브란덴부르크의 군주들은 발트해의 항구를 오래도록 바랐습니다. | own 1 stralsund szczecin gdansk koszalin mecklenburg | gold2 legit6
free | 1190 1500 | 변경의 백작 | 브란덴부르크는 제국의 동쪽 끝을 지키는 변경에서 시작했습니다. | free | legit8 auth12
kings | 1580 1701 | 쾨니히스베르크의 왕관 | 브란덴부르크의 군주는 동쪽 땅 프로이센에서 왕관을 썼습니다. | own 1 konigsberg | legit12 auth15
refuge | 1650 1800 | 박해를 피해 온 이들 | 프랑스를 떠난 위그노 장인들이 베를린에 새 기술을 가져왔습니다. | dev prod * +2 | gold1.5 pop:.02
drill | 1650 1860 | 키 큰 병사들 | 프로이센은 나라에 견주어 놀랄 만큼 큰 군대를 길렀습니다. | men 1.3 | mod:inf:.1:8 sat:army:8
potato | 1690 1860 | 왕의 감자밭 | 프리드리히 2세는 감자를 심으라고 거듭 명했습니다. | tech newcrops rotation | food.6 sat:peasant:8
clerk | 1690 1860 | 부지런한 관리들 | 프로이센의 관리는 검소하고 꼼꼼하기로 이름났습니다. | stat corr | gold1.5 auth10
school | 1690 1870 | 의무가 된 학교 | 프로이센은 아이들을 학교에 보내는 일을 일찍 나라의 의무로 삼았습니다. | dev learn * +2 | res2 sat:intel:8
silesia | 1690 1870 | 슐레지엔의 광산 | 슐레지엔의 옷감과 광산은 이웃 나라들이 모두 탐내던 것이었습니다. | own 1 wroclaw katowice dresden leipzig | mat3 legit6
`);
story('russia', `
amber | -4000 300 | 자작나무 숲의 마을 | 볼가강 위쪽의 숲에서는 꿀과 모피가 넉넉했습니다. | own 2 petersburg novgorod smolensk moscow tver yaroslavl ryazan bryansk tula kursk nizhny | food.4 legit6
bark | -4000 -1500 | 숲을 태워 만든 밭 | 숲을 베고 태운 재로 거친 땅에 곡식을 심었습니다. | tech pottery irrigation | food.4 res1
river | -500 900 | 강을 따라 흐르는 배 | 동슬라브 사람들은 강과 강 사이로 배를 끌어 옮기며 먼 길을 다녔습니다. | pact trade +1 | gold1.5 mod:trade:.1:6
hunt | -500 900 | 숲가의 울타리 | 초원에서 오는 기병을 막으려고 나무 울타리를 둘렀습니다. | dev fort * +2 | mod:dfn:.08:8 stab4
birch | 1100 1400 | 자작나무에 쓴 편지 | 노브고로드 사람들은 자작나무 껍질에 소식을 적어 주고받았습니다. | dev learn * +2 | res1.5 cult6
princes | 1150 1500 | 갈라진 공국들 | 루스의 공국들은 형제끼리 다투느라 초원의 위협을 함께 막지 못했습니다. | own 1 ryazan smolensk novgorod tver nizhny chernihiv bryansk | legit10 auth12
moscow | 1150 1500 | 나무로 지은 요새 | 모스크바는 처음에 작은 나무 요새였습니다. | at moscow fort * | mod:fort:.12:8 legit4
trouble | 1580 1650 | 혼란의 시대 | 왕조가 끊어지자 가짜 황자들이 잇달아 나타났습니다. | stat stab 60 | legit10 auth12
sibir | 1550 1700 | 모피를 찾아 동쪽으로 | 사냥꾼들은 강을 따라 시베리아로 들어갔고 원주민들은 모피를 빼앗기기도 했습니다. | size +3 | gold2 manp.2
window | 1650 1800 | 유럽으로 난 창 | 표트르는 늪지에 새 도시를 세워 유럽으로 난 창으로 삼았습니다. | own 1 petersburg | legit8 mod:trade:.12:8
capital | 1700 1800 | 늪 위의 새 수도 | 상트페테르부르크는 많은 일꾼의 고된 땀 위에 세워졌습니다. | cap petersburg | auth15 cult10
ships | 1680 1800 | 망치를 든 황제 | 표트르는 네덜란드의 조선소에서 배 짓는 법을 손수 배웠습니다. | fleet +4 | mod:nav:.12:8 res1
serfs | 1850 1930 | 땅을 기다린 농민 | 농노에서 풀려난 뒤에도 농민들은 제 땅을 갖기 어려웠습니다. | food | sat:peasant:14 stab5
duma | 1890 1930 | 두마를 여는 문 | 노동자와 농민들은 뜻을 모을 의회를 바랐습니다. | pol power constmon parl presid | legit10 sat:worker:10
trans | 1880 1930 | 태평양까지 가는 기차 | 시베리아를 가로지르는 철길은 세계에서 가장 긴 철길이 되었습니다. | dev road * +10 | mat2 mod:supply:.12:8
table | 1860 1950 | 원소를 줄 세운 표 | 멘델레예프는 아직 찾지 못한 원소의 자리까지 비워 두었습니다. | dev learn * +8 | res2.5 sat:intel:8
gagarin | 1955 2300 | 별에서 온 첫 인사 | 유리 가가린은 우주에서 지구를 바라본 첫 사람입니다. | space | res2 cult12
north | 1990 2300 | 녹아 가는 얼음 땅 | 언 땅이 녹으면서 북쪽 도시의 집과 길이 흔들리고 있습니다. | tech ecodesign fusion | stab5 gold2
villages | 1950 2300 | 먼 고장의 불빛 | 넓은 나라의 먼 마을까지 길과 병원이 닿아야 합니다. | dev road * +8 | sat:all:6 pop:.01
`);
story('spain', `
camino | 1100 1500 | 별이 비추는 순례길 | 유럽의 순례자들은 산티아고까지 먼 길을 걸었습니다. | dev road * +1 | cult8 gold1
leon | 1150 1500 | 두 왕국의 만남 | 카스티야와 레온은 혼인과 상속으로 하나가 되었습니다. | own 1 leon asturias galicia | legit10 auth12
toledo | 1100 1500 | 톨레도의 번역가들 | 톨레도에서는 세 신앙의 학자들이 아랍어 책을 함께 옮겼습니다. | dev learn * +1 | res2 cult8
south | 1150 1500 | 남쪽의 들판 | 남쪽의 과달키비르강 가에는 부유한 도시들이 있었습니다. | own 1 cordoba seville merida lamancha murcia | gold2 legit8
silver | 1560 1800 | 은이 와도 빈 금고 | 산더미 같은 은이 들어왔지만 전쟁은 더 많은 돈을 삼켰습니다. | gold 1.5 | stab6 corr-5
quijote | 1560 1700 | 풍차와 기사 | 세르반테스는 감옥에서 돈키호테를 떠올렸다고 전해집니다. | dev faith * +6 | cult15 sat:intel:6
galleon | 1560 1800 | 보물 함대의 뱃길 | 태평양을 건넌 갤리온선은 은과 비단을 맞바꾸었습니다. | fleet +6 | gold2 mod:nav:.1:8
lascasas | 1560 1800 | 원주민을 위한 목소리 | 라스카사스 신부는 원주민이 겪는 고통을 글로 써서 알렸습니다. | bond | stab5 mod:unrest:-3:8
crown | 1690 1800 | 왕위를 둘러싼 전쟁 | 후사 없이 떠난 왕의 자리를 두고 온 유럽이 싸웠습니다. | stat legit 68 | auth12 stab5
gener98 | 1880 1950 | 잃어버린 것과 남은 것 | 바다 건너 땅을 잃은 뒤 작가들은 스페인이란 무엇인가를 물었습니다. | dev learn * +4 | cult10 res1.5
rail | 1870 1950 | 메세타의 철길 | 바닷가와 내륙 고원을 잇는 길이 더 필요했습니다. | dev road * +4 | gold1.5 mat2
vote | 1880 1950 | 광장의 외침 | 마드리드의 광장에는 더 나은 정치를 바라는 이들이 모였습니다. | pol power parl presid | legit10 sat:worker:8
sun | 1990 2300 | 햇볕을 모으는 탑 | 세비야의 햇볕을 거울로 모으던 나라가 더 깨끗한 힘을 찾고 있습니다. | tech fusion | gold2 sat:all:4
tongue | 1970 2300 | 바다 건너의 같은 말 | 스페인어로 이야기하는 사람은 스물이 넘는 나라에 있습니다. | like +2 | cult10 gold1.5
water | 1990 2300 | 메마르는 땅 | 가뭄이 잦아지면서 물을 아끼는 농사가 중요해졌습니다. | dev farm * +4 | food.5 sat:peasant:8
`);
story('portugal', `
lisbon | 1130 1500 | 테주강 가의 수도 | 리스본은 십자군 선단의 도움을 얻어 포르투갈의 도시가 되었습니다. | dev port * +1 | gold1.5 legit5
algarve | 1150 1500 | 남쪽 끝의 바닷가 | 포르투갈은 유럽에서 가장 일찍 국경이 굳어진 나라 가운데 하나입니다. | own 1 merida seville galicia | legit8 gold1
pine | 1200 1500 | 바닷가에 심은 소나무 | 디니스왕 때 가꾼 레이리아의 소나무는 훗날 배가 되었습니다. | tech compass shipbuilding | mat2.5 mod:nav:.1:8
isles | 1200 1500 | 대서양의 빈 섬 | 마데이라와 아조레스는 먼바다로 나가는 디딤돌이 되었습니다. | own 1 madeira azores | gold1.5 cult6
free | 1580 1660 | 두 나라 한 임금 | 포르투갈은 예순 해 동안 스페인 왕을 함께 섬겼습니다. | free | legit15 auth15
pepper | 1500 1800 | 인도에서 온 돛 | 바스쿠 다 가마의 뱃길을 따라 후추가 리스본으로 들어왔습니다. | pact trade +2 | gold2.5 sat:merchant:8
camoes | 1550 1700 | 바다를 노래한 시인 | 카몽이스는 항해자들의 이야기를 긴 시로 남겼습니다. | dev faith * +3 | cult12 legit4
ships | 1580 1800 | 지친 함대 | 너무 먼 바다를 지키느라 작은 나라의 힘이 닳아 갔습니다. | fleet +4 | mod:nav:.12:8 stab3
gold | 1680 1800 | 브라질의 금 | 미나스의 금은 강제로 끌려온 아프리카 사람들의 노동으로 캐낸 것이었습니다. | gold 1.5 | stab5 cult6
azulejo | 1680 1850 | 푸른 타일의 벽 | 푸른 그림 타일은 성당과 저택의 벽을 이야기로 채웠습니다. | dev prod * +3 | cult8 gold1
republic | 1880 1950 | 왕관을 내려놓다 | 포르투갈 사람들은 유럽에서 일찍 공화국을 택한 이들에 듭니다. | pol power parl presid | legit10 sat:intel:8
read | 1880 1960 | 글을 읽는 마을 | 많은 농촌 사람이 아직 글을 배우지 못한 때였습니다. | dev learn * +4 | res2 sat:peasant:8
debt | 1880 1960 | 빚을 갚는 나라 | 나라 살림이 무너져 빚을 갚지 못한 아픈 기억이 있습니다. | gold 1.5 | stab6 sat:merchant:8
wave | 1980 2300 | 파도와 바람의 힘 | 대서양의 바람과 볕을 쓰던 나라가 더 새로운 힘을 찾고 있습니다. | tech fusion | gold2 sat:all:4
home | 1980 2300 | 돌아오는 젊은이들 | 일자리를 찾아 떠난 젊은이들이 돌아오고 싶은 나라를 꿈꿉니다. | dev prod * +2 | pop:.02 gold1.5
sea | 1980 2300 | 바다가 이은 사이 | 포르투갈어는 네 대륙의 여러 나라에서 쓰입니다. | pact trade +2 | gold2 cult6
`);
story('venice', `
arsenal | 1100 1600 | 밧줄 냄새 나는 조선소 | 베네치아의 아르세날레는 유럽에서 손꼽히게 큰 조선소였습니다. | fleet +3 | mod:nav:.15:8 mat2
marco | 1150 1500 | 동쪽에서 온 이야기 | 마르코 폴로의 여행 이야기는 온 유럽을 꿈꾸게 했습니다. | pact trade +2 | gold2.5 cult6
dalmatia | 1150 1500 | 건너편 바닷가 | 달마티아의 항구는 동쪽으로 가는 배가 쉬어 가는 곳이었습니다. | own 1 split zagreb friuli corfu dyrrachium | gold1.5 legit6
doge | 1100 1600 | 도제를 뽑는 날 | 도제는 제비뽑기와 투표를 거듭하는 까다로운 방법으로 뽑혔습니다. | stat stab 65 | auth12 corr-4
bank | 1150 1500 | 리알토의 저울 | 리알토 시장에서는 여러 나라의 돈이 쉴 새 없이 오갔습니다. | gold 1.5 | sat:merchant:10 mod:trade:.08:8
glass | 1290 1797 | 무라노의 유리 | 유리 장인들은 비법을 지키려고 무라노섬에 모여 살았습니다. | dev prod * +1 | gold2 cult6
paint | 1500 1797 | 물 위의 화가들 | 티치아노와 틴토레토는 물빛 도시를 그림으로 채웠습니다. | dev faith * +2 | cult14 legit4
crete | 1560 1797 | 동쪽 바다의 성벽 | 베네치아는 섬마다 두꺼운 성벽을 쌓아 바닷길을 지켰습니다. | dev fort * +2 | mod:fort:.15:8 stab4
carnival | 1680 1797 | 가면 뒤의 도시 | 바다의 여왕은 늙어 갔지만 축제와 음악은 이어졌습니다. | like +1 | cult10 gold1
levant | 1560 1797 | 술탄과의 거래 | 베네치아는 오스만과 싸우면서도 장사를 멈추지 않았습니다. | opin turk | gold2 weary-10
`);
story('aztec', `
maize | -4000 -1200 | 옥수수가 된 풀 | 멕시코의 농부들은 작은 풀을 오래 가꾸어 옥수수로 길러 냈습니다. | tech pottery irrigation | food.6 res1
heads | -1500 0 | 커다란 돌 얼굴 | 올메카 사람들은 사람 키보다 큰 돌 얼굴을 깎았습니다. | dev faith * +1 | cult10 legit5
lake | -600 900 | 호수의 계곡으로 | 멕시코 분지의 호숫가에는 일찍부터 마을이 모여들었습니다. | own 1 tenochtitlan cholula tollan tajin veracruz | gold1.5 legit6
obsidian | -600 1300 | 검은 유리의 길 | 흑요석 칼날은 메소아메리카 곳곳으로 팔려 나갔습니다. | pact trade +2 | gold2 mat1.5
sunpyr | -210 900 | 태양의 길 | 테오티우아칸의 큰길 끝에는 태양의 피라미드가 서 있습니다. | wk teotihuacan | legit10 cult10
paint | -210 1000 | 벽화의 도시 | 테오티우아칸의 집들은 붉은 벽화로 꾸며졌습니다. | dev prod * +1 | cult8 gold1
beans | 100 1300 | 세 자매의 밭 | 옥수수와 콩과 호박은 한 밭에서 서로를 돌보며 자랍니다. | dev farm * +1 | food.5 pop:.03
toltec | 900 1521 | 돌로 선 전사들 | 툴라의 신전 위에는 전사 모양의 돌기둥이 서 있습니다. | men 1.3 | mod:inf:.1:8 sat:army:6
eagle | 1150 1521 | 선인장 위의 독수리 | 선인장에 앉은 독수리를 본 곳에 도시를 세웠다고 전해집니다. | own 1 tollan cholula tajin huasteca michoacan veracruz | legit10 auth12
chinampa | 1150 1521 | 물 위의 밭 | 호수에 흙을 쌓아 만든 치남파에서는 한 해에도 여러 번 거두었습니다. | food | pop:.03 sat:peasant:10
`);
story('inca', `
llama | -4000 -1200 | 라마를 길들이다 | 안데스 사람들은 라마와 알파카를 길들여 털과 짐꾼을 얻었습니다. | tech pottery husbandry | food.5 res1
valley | -4000 0 | 골짜기에서 골짜기로 | 안데스의 마을들은 높이가 다른 땅의 곡식을 서로 나누었습니다. | own 1 cuzco ayacucho huancayo huaraz nazca puno arequipa | food.4 legit5
chavin | -600 0 | 돌에 새긴 재규어 | 차빈의 신전에는 멀리서 순례자가 찾아왔습니다. | dev faith * +1 | cult10 sat:clergy:8
fish | -600 900 | 바다와 산의 장터 | 바닷가의 물고기와 산의 감자가 만나는 장터가 열렸습니다. | pact trade +1 | gold1.5 food.4
road | 500 1532 | 산을 두른 길 | 와리와 잉카의 길은 험한 산허리를 따라 끝없이 이어졌습니다. | dev road * +1 | mod:supply:.15:8 gold1
terrace | 500 1532 | 하늘에 걸린 밭 | 가파른 산비탈을 깎아 계단 모양의 밭을 만들었습니다. | dev farm * +1 | food.5 pop:.03
wari | 500 1100 | 돌로 지은 창고 | 와리 사람들은 고을마다 창고를 지어 곡식을 쌓았습니다. | gold 1.5 | food.5 stab4
quipu | 1100 1532 | 매듭으로 적은 글 | 잉카의 관리들은 끈의 매듭으로 수를 적었습니다. | tech writing kingship | auth12 corr-4
chanca | 1150 1532 | 이웃 부족의 위협 | 찬카 사람들과의 싸움에서 쿠스코가 살아남았다고 전해집니다. | own 1 ayacucho puno arequipa huancayo nazca | legit10 auth12
machu | 1200 1532 | 구름 위의 도시 | 마추픽추의 돌은 종이 한 장 들어갈 틈도 없이 맞물려 있습니다. | wk machupicchu | cult12 legit6
four | 1200 1532 | 네 방향의 땅 | 잉카 사람들은 나라를 네 방향의 땅이라는 뜻의 이름으로 불렀습니다. | size +3 | legit12 auth15
`);
story('usa', `
park | 1870 1950 | 처음 지킨 숲 | 옐로스톤은 나라가 처음으로 지정한 국립 공원으로 알려져 있습니다. | stat stab 65 | cult10 legit4
flight | 1890 1950 | 모래 언덕의 첫 비행 | 자전거 가게를 하던 라이트 형제가 바람 부는 모래 언덕에서 날아올랐습니다. | tech aviation automobile | res2 gold1.5
belt | 1890 1950 | 움직이는 작업대 | 조립 라인은 자동차를 보통 사람의 물건으로 만들었습니다. | dev prod * +10 | gold2 sat:worker:8
women | 1880 1950 | 침묵의 행진 | 여성들은 백악관 앞에 말없이 서서 투표할 권리를 요구했습니다. | pol succ universal | legit10 stab4
trust | 1880 1950 | 너무 큰 회사들 | 몇몇 회사가 시장을 휘어잡자 이를 막을 법이 만들어졌습니다. | stat corr | sat:worker:8 sat:merchant:4
schools | 1870 1950 | 마을마다 도서관 | 카네기의 기부로 작은 마을에도 공공 도서관이 생겼습니다. | dev learn * +10 | res2 sat:intel:8
canal | 1890 1950 | 두 바다를 잇는 꿈 | 두 바다를 잇는 물길을 바라는 이들은 바다의 힘을 이야기했습니다. | fleet +8 | mod:nav:.1:8 gold1
moon | 2019 2300 | 다시 달로 | 달에 첫발을 디딘 지 반세기가 지나 다시 달로 떠날 준비를 합니다. | space | res2 cult12
rights | 1955 2300 | 평등을 향한 행진 | 피부색과 상관없이 같은 권리를 누리자는 외침이 온 나라를 걸었습니다. | bond | legit8 stab6
grid | 1990 2300 | 낡은 다리를 고치다 | 오래된 다리와 수도관과 전선을 손볼 때가 되었습니다. | dev road * +10 | gold1.5 sat:worker:8
think | 1990 2300 | 생각하는 기계 | 새로운 지능을 안전하고 이롭게 쓰는 길을 찾고 있습니다. | tech agi | res2.5 gold1.5
allies | 1950 2300 | 멀리 있는 벗 | 먼 나라들과의 약속은 힘이자 책임이기도 합니다. | like +3 | auth15 gold1
`);
story('vietnam', `
rice | -4000 -1000 | 홍강의 논 | 홍강 삼각주의 농부들은 일찍부터 벼를 심었습니다. | tech irrigation pottery | food.5 res1
drum | -800 100 | 청동 북의 울림 | 동선의 청동 북에는 배와 새와 춤추는 사람이 새겨져 있습니다. | dev prod * +1 | cult8 mat2
delta | -4000 -600 | 남쪽 이웃 응에안 | 홍강 사람들은 바닷가를 따라 남쪽으로 마을을 넓혔습니다. | own 1 nghean dienbien | legit6 food.4
dike | -600 1900 | 강둑을 쌓는 마을 | 넘치는 강을 막으려고 마을마다 힘을 모아 둑을 쌓았습니다. | dev farm * +1 | food.5 sat:peasant:8
bach | 540 1300 | 강바닥의 말뚝 | 바익당강에 박아 둔 말뚝이 큰 함대를 막아 냈습니다. | dev fort * +1 | mod:dfn:.12:8 legit6
van | 540 700 | 만 번의 봄 | 만춘이라는 나라 이름에는 오래 이어지기를 바라는 마음이 담겼습니다. | stat stab 65 | legit8 auth10
temple | 1000 1500 | 하노이의 문묘 | 문묘에는 시험에 붙은 이들의 이름이 돌에 새겨져 있습니다. | dev learn * +1 | res2 sat:intel:8
champa | 1000 1700 | 바다 가까운 이웃 | 대월과 참파는 싸우고 사귀며 긴 세월을 이웃해 살았습니다. | opin champa | cult8 weary-10
trade | 1000 1850 | 도자기를 실은 배 | 베트남의 푸른 무늬 도자기는 먼 섬나라까지 팔려 나갔습니다. | pact trade +1 | gold2 sat:merchant:8
hue | 1540 1800 | 둘로 나뉜 나라 | 북쪽과 남쪽의 두 집안이 왕의 이름을 빌려 오래 다투었습니다. | own 1 thanglong phuxuan | legit12 auth12
wall | 1690 1800 | 지친 마을 | 거듭된 싸움에 지친 농민들은 편안한 날을 바랐습니다. | stat stab 65 | sat:peasant:12 food.4
free | 1650 1975 | 스스로 선 나라 | 베트남 사람들은 오랜 세월 스스로 다스리는 나라를 바랐습니다. | free | legit15 auth15
script | 1880 1975 | 새 글자로 쓴 신문 | 배우기 쉬운 글자로 찍은 신문이 새로운 생각을 퍼뜨렸습니다. | dev learn * +2 | res2 sat:intel:8
silkv | 1880 1975 | 비단 마을 | 하노이 가까운 반푹 마을은 비단을 짜는 솜씨로 이름났습니다. | gold 1.5 | sat:peasant:8 cult5
chip | 1990 2300 | 손끝에서 자라는 공장 | 문을 연 뒤 베트남은 온 세계의 물건을 만드는 나라가 되었습니다. | dev prod * +2 | gold2 sat:worker:8
mekong | 1990 2300 | 짠물이 드는 삼각주 | 메콩강 하류의 논에는 바닷물이 스며들고 있습니다. | dev farm * +2 | food.5 pop:.01
sea | 1990 2300 | 이웃한 나라들의 모임 | 동남아시아의 나라들은 함께 모여 살림과 평화를 의논합니다. | pact trade +3 | gold2 rel:neighbors:8
`);
story('siam', `
river | 1350 1800 | 강이 만나는 도시 | 아유타야는 세 강이 만나는 곳에 세워진 물의 도시였습니다. | dev trade * +2 | gold2 cult5
elephant | 1550 1700 | 코끼리 위의 싸움 | 나레수안왕은 코끼리를 타고 적의 왕자와 겨루었다고 전해집니다. | men 1.3 | mod:morale:.1:8 legit6
burma | 1550 1800 | 서쪽 산길의 성 | 버마의 군대는 산길을 넘어 거듭 아유타야로 왔습니다. | dev fort * +2 | mod:dfn:.12:8 stab4
ships | 1550 1800 | 여러 나라의 마을 | 아유타야의 강가에는 외국 상인들의 마을이 줄지어 있었습니다. | pact trade +2 | gold2.5 rel:neighbors:6
wat | 1600 1850 | 금빛 탑의 도시 | 아유타야의 사원과 탑은 강물에 금빛으로 비쳤다고 합니다. | dev faith * +2 | cult12 sat:clergy:8
between | 1850 1945 | 두 제국 사이에서 | 시암은 양쪽 강대국 사이에서 나라를 지켜 냈습니다. | like +2 | auth15 legit8
reform | 1850 1945 | 쭐랄롱꼰의 개혁 | 쭐랄롱꼰왕은 노비 제도를 없애고 새 학교를 열었습니다. | dev learn * +3 | res2 sat:peasant:10
rail | 1880 1945 | 고원으로 가는 기차 | 방콕에서 코랏까지 첫 간선 철길이 놓였습니다. | dev road * +3 | gold1.5 mod:supply:.1:8
consti | 1900 1950 | 첫 헌법의 아침 | 시암의 첫 헌법은 큰 싸움 없이 왕의 권한을 법 아래에 두었습니다. | pol power constmon parl | legit10 sat:intel:8
flood | 1980 2300 | 물에 잠기는 수도 | 낮은 땅에 선 방콕은 해마다 물을 걱정합니다. | dev road * +3 | stab5 pop:.01
visitors | 1980 2300 | 웃는 얼굴의 나라 | 온 세계의 여행자가 타이의 바다와 사원을 찾아옵니다. | dev trade * +3 | gold2 cult6
farms | 1980 2300 | 새 시대의 논 | 쌀을 많이 내다 파는 나라답게 논에도 새 기술이 필요합니다. | tech synthfood | food.5 sat:peasant:8
`);
story('ethiopia', `
coffee | -4000 -600 | 고원의 첫 마을들 | 에티오피아고원에서는 테프라는 작은 곡식을 길렀습니다. | tech pottery irrigation | food.5 res1
high | -4000 1000 | 구름 위의 이웃 | 높은 고원의 마을들은 골짜기를 사이에 두고 살았습니다. | own 1 gondar lalibela shewa aksum gojjam | legit6 gold1
saba | -600 300 | 홍해 건너의 글자 | 고원의 옛 비문에는 홍해 건너 사바와 닮은 글자가 새겨져 있습니다. | pact trade +1 | gold1.5 cult6
temple | -600 300 | 예하의 신전 | 예하에는 아주 오래된 돌 신전이 지금도 서 있습니다. | dev faith * +1 | cult8 legit5
stele | 100 900 | 하늘을 향한 돌기둥 | 악숨의 돌기둥은 돌 하나를 통째로 깎아 세운 것입니다. | at aksum faith * | cult10 legit6
adulis | 100 900 | 아둘리스의 항구 | 악숨은 홍해의 항구에서 상아와 향료를 팔았습니다. | gold 1.5 | sat:merchant:8 mod:trade:.1:8
well | 1100 1300 | 바위를 깎은 교회 | 랄리벨라의 교회들은 바위산을 위에서 아래로 깎아 만들었습니다. | dev faith * +2 | cult10 sat:clergy:8
shewa | 1100 1500 | 남쪽의 셰와고원 | 솔로몬의 후손이라 말하는 왕조가 셰와에서 일어났습니다. | own 1 shewa | legit10 auth10
chron | 1100 1800 | 왕의 연대기 | 궁정의 서기들은 양가죽에 왕들의 일을 적었습니다. | dev learn * +1 | res2 cult6
castle | 1580 1800 | 곤다르의 성 | 곤다르에는 돌로 쌓은 왕들의 성이 모여 있습니다. | at gondar fort * | cult10 mod:fort:.1:8
oromo | 1580 1800 | 섞여 사는 고원 | 여러 말을 쓰는 사람들이 고원에서 이웃이 되었습니다. | bond | stab6 pop:.02
sea | 1580 1950 | 바다를 바라보는 산 | 산 위의 나라는 언제나 홍해의 항구를 그리워했습니다. | own 1 massawa asmara berbera | gold2 legit8
adwa | 1880 1950 | 아드와의 기억 | 에티오피아는 아드와에서 유럽의 군대를 물리치고 나라를 지켰습니다. | men 1.2 | legit10 mod:morale:.1:8
league | 1880 1950 | 나라들의 모임에 | 에티오피아는 국제 연맹에 들어간 몇 안 되는 아프리카 나라였습니다. | like +2 | auth15 legit6
rail | 1880 1960 | 산을 오르는 기차 | 바닷가 지부티에서 아디스아바바까지 철길이 놓였습니다. | dev road * +3 | gold1.5 mat2
dam | 1980 2300 | 나일강 위의 큰 둑 | 청나일강의 큰 댐은 온 나라에 불을 밝히려는 꿈에서 시작되었습니다. | dev prod * +4 | gold2 sat:worker:6
green | 1980 2300 | 나무를 심는 날 | 하루에 수많은 나무를 심는 행사가 온 나라에서 열렸습니다. | dev farm * +4 | food.5 sat:peasant:8
peace | 1980 2300 | 함께 사는 약속 | 여러 겨레가 함께 사는 길을 찾는 일이 가장 큰 숙제입니다. | stat stab 60 | pop:.01 legit8
`);
story('mali', `
millet | -4000 -800 | 니제르강의 수수 | 니제르강 가의 농부들은 수수와 아프리카 벼를 길렀습니다. | tech pottery irrigation | food.5 res1
bend | -4000 -600 | 강굽이를 따라 | 니제르강은 사막 쪽으로 크게 굽어 흐르며 마을들을 이었습니다. | own 2 segou djenne timbuktu koumbi kaarta sikasso kankan | food.4 legit6
sundiata | 1150 1400 | 사자 왕의 이야기 | 이야기꾼 그리오는 순자타가 어려움을 딛고 말리를 세운 일을 노래합니다. | own 1 koumbi djenne kaarta sikasso timbuktu | legit12 auth12
charter | 1150 1450 | 만덴의 약속 | 만덴 헌장은 사람의 목숨을 귀하게 여기라는 가르침으로 전해집니다. | pol law code sacred ritual | stab6 legit5
gold | 1150 1600 | 소금과 금의 저울 | 사하라의 소금은 말리의 금과 무게를 다투며 오갔습니다. | pact trade +1 | gold2.5 sat:merchant:8
bow | 1150 1650 | 활과 말의 군대 | 말리의 궁수와 기병은 사바나의 넓은 땅을 지켰습니다. | men 1.3 | mod:morale:.08:8 sat:army:6
sankore | 1200 1650 | 통북투의 책 | 통북투에서는 책이 다른 어떤 물건보다 비싸게 팔렸다고 합니다. | dev learn * +1 | res2 cult10
timbuktu | 1500 1700 | 잃어버린 강굽이 | 모로코의 총이 사막을 건너온 뒤 강굽이의 도시들이 흔들렸습니다. | own 1 timbuktu djenne koumbi sikasso | legit12 gold1.5
griot | 1500 1750 | 이야기꾼의 기억 | 나라가 작아져도 그리오는 옛 왕들의 이름을 잊지 않았습니다. | stat stab 65 | cult10 legit5
desert | 1980 2300 | 다가오는 사막 | 사막이 넓어지는 것을 막으려고 나무로 푸른 띠를 만들고 있습니다. | dev farm * +3 | food.5 sat:peasant:8
books | 1980 2300 | 책을 숨긴 사람들 | 통북투 사람들은 전쟁 때 옛 책을 몰래 옮겨 지켜 냈습니다. | dev learn * +3 | cult12 res1.5
calm | 1980 2300 | 다시 찾은 평화 | 북쪽 사막과 남쪽 강가가 함께 편안해지기를 바랍니다. | stat stab 60 | legit10 pop:.01
`);
story('poland', `
amber | -4000 -700 | 비스와강의 호박 | 발트해의 호박은 비스와강을 거슬러 남쪽으로 갔습니다. | tech pottery wheel | gold1 res1
rivers | -4000 1000 | 들판의 사람들 | 폴란드라는 이름은 들판에서 왔다고 전해집니다. | own 1 krakow lublin poznan gdansk katowice kalisz wroclaw | legit6 food.4
biskupin | -700 600 | 통나무 마을 | 비스쿠핀에는 통나무로 지은 집과 길이 물속에 남아 있었습니다. | dev fort * +2 | mod:dfn:.08:8 stab4
fields | -600 1000 | 깊게 간 밭 | 비스와강 가의 넓은 들은 부지런한 농부를 기다렸습니다. | dev farm * +2 | food.5 pop:.02
dukes | 1130 1400 | 나뉜 왕국 | 왕이 아들들에게 땅을 나누어 준 뒤 폴란드는 오래 갈라져 있었습니다. | own 1 wroclaw katowice przemysl gdansk szczecin | legit10 auth12
krakow | 1150 1500 | 크라쿠프의 대학 | 코페르니쿠스는 크라쿠프에서 하늘의 움직임을 배웠습니다. | dev learn * +1 | res2 spawn:scholar:8
salt | 1150 1600 | 땅속의 소금 성당 | 비엘리치카의 광부들은 땅속 깊은 곳에 소금으로 성당을 깎았습니다. | gold 1.5 | mat2 cult6
sejm | 1550 1790 | 귀족들의 의회 | 의원 한 사람의 반대로도 모든 결정이 멈출 수 있었습니다. | stat stab 65 | auth15 corr-4
hussar | 1550 1720 | 날개 단 기병 | 폴란드의 후사르는 등에 깃털 날개를 달고 달렸습니다. | men 1.25 | mod:mob:.12:8 legit4
grain | 1550 1790 | 그단스크로 가는 곡식 | 비스와강을 따라 내려간 곡식은 온 서유럽을 먹였습니다. | pact trade +2 | gold2 sat:noble:6
toler | 1550 1700 | 여러 신앙의 집 | 바르샤바 연맹은 신앙 때문에 서로 싸우지 않겠다고 약속했습니다. | bond | stab6 sat:clergy:6
may3 | 1690 1800 | 오월의 헌법 | 유럽에서 처음으로 꼽히는 근대 헌법이 바르샤바에서 만들어졌습니다. | tech enlightenment | legit10 sat:intel:10
border | 1690 1800 | 이웃들의 눈길 | 강한 이웃 셋이 폴란드의 땅을 나누려 하고 있었습니다. | dev fort * +4 | mod:dfn:.12:8 legit5
rebuild | 1950 2300 | 다시 지은 옛 거리 | 바르샤바의 옛 거리는 그림과 기억을 더듬어 다시 지은 것입니다. | dev prod * +4 | gold2 cult6
friends | 1990 2300 | 이웃을 돕는 손 | 어려운 이웃을 맞아들인 일은 큰 울림을 남겼습니다. | like +2 | auth12 legit6
coal | 1990 2300 | 석탄 이후 | 석탄에 기대던 고장들이 새로운 살림을 찾고 있습니다. | tech fusion | gold1.5 sat:worker:8
`);
story('sweden', `
rock | -700 600 | 바위에 새긴 배 | 스칸디나비아의 바위에는 배와 해가 가득 새겨져 있습니다. | tech trireme currency | cult6 gold1
geats | -700 1100 | 호수 건너의 이웃 | 스베아 사람들과 예아트 사람들이 하나가 되며 스웨덴이 시작되었습니다. | own 1 smaland ostergotland gothenburg | legit10 auth10
hall | -700 1000 | 긴 집의 겨울 | 긴 겨울을 나려면 곡식과 생선을 넉넉히 쌓아야 했습니다. | dev farm * +2 | food.5 pop:.02
birka | 500 1100 | 호수 섬의 장터 | 비르카에는 동쪽과 서쪽의 상인이 모여들었습니다. | pact trade +1 | gold2 sat:merchant:6
copper | 1150 1700 | 팔룬의 구리 산 | 팔룬의 구리는 오래도록 스웨덴의 살림을 떠받쳤습니다. | dev prod * +2 | mat3 gold1
law | 1150 1500 | 고을마다 다른 법 | 고을마다 다르던 법이 왕의 이름 아래 하나로 모였습니다. | stat legit 66 | auth12 stab4
finland | 1150 1500 | 보트니아만의 길 | 스웨덴의 배는 바다 건너 핀란드의 바닷가와 이어졌습니다. | dev port * +2 | gold1.5 mod:trade:.1:8
vasa | 1550 1720 | 가라앉은 왕의 배 | 바사호는 첫 항해에 가라앉았고 삼백 년 뒤에 다시 떠올랐습니다. | fleet +3 | mod:nav:.12:8 cult6
baltic | 1580 1720 | 발트해의 사자 | 구스타브 2세 아돌프는 작은 나라를 발트해의 강국으로 이끌었습니다. | men 1.25 | mod:rng:.1:8 legit6
read | 1650 1900 | 글 읽는 농부 | 스웨덴에서는 일찍부터 농부들도 글을 읽을 줄 알았습니다. | dev learn * +3 | res2 sat:peasant:8
linne | 1690 1850 | 꽃에 이름을 붙이다 | 린네는 모든 생물에 두 단어로 된 이름을 붙이는 법을 만들었습니다. | tech scimethod rotation | res2 spawn:scholar:8
nobel | 1870 1950 | 발명가의 유언 | 노벨은 인류에게 도움을 준 이들에게 재산을 나누어 달라고 했습니다. | tech modernphys welfare | res2 cult8
folk | 1890 1960 | 국민의 집 | 온 나라가 한집처럼 서로 돌보자는 생각이 자랐습니다. | stat stab 68 | sat:worker:10 pop:.01
vote | 1880 1950 | 함께 던진 표 | 여성과 노동자가 함께 투표권을 요구했습니다. | pol succ universal | legit10 sat:worker:8
forest | 1950 2300 | 베고 다시 심는 숲 | 나무를 벤 만큼 다시 심는 약속이 숲을 지켰습니다. | tech ecodesign fusion | gold2 stab4
north | 1980 2300 | 북쪽의 새 제철소 | 북쪽 고장에서는 석탄 없이 쇠를 만드는 길을 찾고 있습니다. | dev prod * +3 | mat3 res1
peace | 1980 2300 | 말로 푸는 다툼 | 스웨덴 사람들은 세계의 다툼을 말로 푸는 일에 자주 나섰습니다. | like +2 | auth12 cult8
`);
story('netherlands', `
dike | 1560 1800 | 바다를 밀어낸 땅 | 네덜란드 사람들은 풍차로 물을 퍼내어 새 땅을 얻었습니다. | dev farm * +1 | food.5 pop:.02
revolt | 1560 1660 | 일곱 주의 약속 | 일곱 주는 스페인 왕에 맞서 함께 싸우기로 약속했습니다. | dev fort * +1 | mod:fort:.15:8 legit8
company | 1580 1750 | 누구나 사는 주식 | 동인도 회사의 주식은 암스테르담의 하녀와 목수도 살 수 있었습니다. | tech charter | gold3 sat:merchant:10
south | 1560 1660 | 남쪽의 형제 도시들 | 안트베르펜의 상인과 장인들이 북쪽으로 옮겨 왔습니다. | own 1 bruges brussels cologne westphalia | legit8 gold1.5
fluyt | 1580 1750 | 값싸고 넉넉한 배 | 플라위트선은 적은 선원으로도 많은 짐을 날랐습니다. | fleet +4 | mod:trade:.12:8 mod:nav:.08:8
rembrandt | 1600 1750 | 빛을 그린 화가들 | 렘브란트와 페르메이르는 보통 사람의 하루를 빛으로 그렸습니다. | dev faith * +2 | cult15 sat:intel:5
spinoza | 1650 1800 | 자유롭게 찍는 책 | 다른 나라에서 막힌 책도 네덜란드에서는 찍을 수 있었습니다. | dev learn * +2 | res2 sat:intel:10
hague | 1870 1950 | 헤이그의 평화 회의 | 헤이그에서는 전쟁의 규칙과 평화를 의논하는 회의가 열렸습니다. | like +2 | auth15 legit6
ethic | 1870 1950 | 섬 사람들에게 진 빚 | 동인도 섬들의 고통에 책임을 져야 한다는 목소리가 나왔습니다. | bond | stab6 mod:unrest:-3:8
zuider | 1880 1960 | 바다를 호수로 | 긴 둑을 쌓아 거친 바다를 잔잔한 호수로 바꾸었습니다. | dev road * +4 | food.4 gold1.5
bike | 1970 2300 | 자전거의 도시 | 아이들이 안심하고 다니게 해 달라는 외침이 거리를 바꾸었습니다. | dev road * +1 | sat:all:6 cult6
sea | 1980 2300 | 오르는 바다 앞에서 | 바다보다 낮은 땅에 사는 이들은 물과 함께 사는 법을 새로 배웁니다. | tech ecodesign | stab6 pop:.01
port | 1980 2300 | 유럽의 문 로테르담 | 로테르담은 유럽에서 가장 큰 항구로 꼽힙니다. | pact trade +3 | gold2.5 sat:merchant:6
`);
story('brazil', `
capital | 1890 1960 | 고원에 세운 수도 | 바닷가에 몰린 나라의 무게를 안쪽으로 옮기려는 꿈이 있었습니다. | cap brasilia | legit10 mod:integ:.15:10
coffee | 1870 1950 | 커피가 놓은 철길 | 상파울루의 커피는 철길과 항구를 불러왔습니다. | dev road * +5 | gold2 sat:merchant:8
free | 1880 1950 | 자유의 다음 날 | 노예 제도가 사라진 뒤에도 흑인들에게는 땅도 학교도 주어지지 않았습니다. | dev learn * +5 | sat:worker:10 legit6
rubber | 1880 1950 | 고무나무의 눈물 | 고무로 번 돈이 밀림 한가운데 마나우스에 극장을 세웠습니다. | gold 1.5 | cult8 mat2
samba | 1890 1950 | 언덕에서 울린 삼바 | 리우의 언덕 마을에서 울리던 노래가 나라의 노래가 되었습니다. | stat stab 65 | cult12 sat:worker:6
forest | 1980 2300 | 숨 쉬는 큰 숲 | 아마존의 숲은 비를 만들고 수많은 생명을 품습니다. | tech ecodesign fusion | stab5 gold2
plane | 1960 2300 | 구름을 나는 산투스두몽 | 산투스두몽은 파리의 하늘을 난 브라질의 발명가였습니다. | space | res2 cult8
soy | 1980 2300 | 붉은 흙의 들판 | 시큼한 붉은 흙을 고쳐 넓은 곡식 밭을 일구었습니다. | dev farm * +5 | food.5 gold1
near | 1980 2300 | 남쪽 대륙의 이웃 | 브라질은 남아메리카의 거의 모든 나라와 국경을 맞대고 있습니다. | pact trade +3 | gold2 rel:neighbors:8
`);
story('xiongnu', `
herds | -600 -250 | 고비의 풀밭 | 고비의 목축민들은 양과 말을 몰고 먼 길을 다녔습니다. | men 1.3 | mod:mob:.1:8 food.3
south | -600 -250 | 남쪽의 목초지 | 황하가 크게 굽은 곳의 풀밭은 초원 사람들이 귀하게 여긴 땅이었습니다. | own 1 guihua datong xingqing yanan | legit8 food.4
arrow | -250 200 | 소리 내는 화살 | 묵돌은 소리 나는 화살로 부하들을 길들였다고 전해집니다. | stat legit 68 | auth15 sat:army:8
east | -250 200 | 동쪽의 이웃 동호 | 흉노는 동쪽의 동호를 누르고 초원의 주인이 되었다고 합니다. | own 1 hulunbuir linhuang shangdu qiqihar rehe | legit10 manp.3
hexi | -250 200 | 월지가 떠난 땅 | 하서의 풀밭을 두고 흉노와 월지가 겨루었습니다. | own 1 liangzhou dunhuang gaochang jincheng beshbalik | gold2 legit6
silk | -250 200 | 비단과 솜을 받다 | 흉노는 화친의 대가로 해마다 비단과 곡식을 받았습니다. | opin china | gold2.5 weary-10
market | -250 200 | 국경의 장터 | 장성 아래의 장터에서는 말과 비단이 바뀌었습니다. | pact trade +1 | gold2 food.3
winter | -600 200 | 눈보라를 견디는 법 | 큰 눈이 내린 겨울에는 가축 떼가 하룻밤에 쓰러지기도 했습니다. | food | pop:.03 stab4
`);
story('babylon', `
clay | -4000 -2000 | 진흙판의 글자 | 수메르 사람들은 갈대 끝으로 진흙판에 글자를 새겼습니다. | tech pottery irrigation writing | res1.5 corr-3
wheel | -4000 -2000 | 돌아가는 바퀴 | 바퀴와 돛은 두 강 사이의 땅에서 일찍 쓰였습니다. | tech wheel | gold1 mat1
cities | -4000 -1000 | 두 강 사이의 도시들 | 우루크와 우르 같은 도시들이 물길을 나누며 자랐습니다. | own 1 baghdad basra anbar susa nineveh | legit8 gold1.5
ziggurat | -3300 -500 | 하늘로 오르는 계단 | 지구라트는 신이 내려와 머무는 집으로 여겨졌습니다. | wk ziggurat_ur | cult10 sat:clergy:8
hammurabi | -2500 -500 | 돌기둥의 법전 | 함무라비의 법은 돌기둥에 새겨져 모두가 볼 수 있었습니다. | pol law code | stab6 legit6
garden | -1200 -300 | 공중에 뜬 정원 | 공중 정원은 옛글에만 남아 아직 자리를 찾지 못했습니다. | wk gardens | cult14 legit6
marsh | 1980 2300 | 돌아온 갈대밭 | 메말랐던 남쪽의 늪지에 다시 물과 갈대가 돌아오고 있습니다. | dev farm * +3 | food.5 sat:peasant:10
wisdom | 1980 2300 | 지혜의 집을 기억하며 | 바그다드의 지혜의 집은 온 세계의 책을 모아 옮겼습니다. | dev learn * +3 | res2 cult8
calm | 1980 2300 | 조용한 저녁 | 오랜 전쟁을 겪은 사람들은 무엇보다 평온한 하루를 바랍니다. | stat stab 60 | pop:.02 legit8
trade | 1980 2300 | 두 강의 새 시장 | 이웃과 장사가 이어질수록 다툼은 멀어집니다. | pact trade +2 | gold2 rel:neighbors:8
`);
story('greece', `
islands | -4000 -900 | 섬으로 노 젓다 | 에게해의 섬들은 서로 바라보일 만큼 가까웠습니다. | own 1 corinth sparta mytilene crete larissa smyrna rhodes | gold1 legit6
olive | -4000 -1200 | 올리브와 포도 | 돌 많은 언덕에서도 올리브와 포도는 잘 자랐습니다. | tech pottery boat | food.4 gold1
myth | -2800 -500 | 왕궁의 미로 | 크레타의 궁전은 미로 이야기의 배경으로 전해집니다. | wk knossos | cult10 legit5
letters | -2500 -500 | 두 가지 글자 | 에게해 사람들은 진흙판에 양과 기름의 수를 적었습니다. | tech writing trireme | res1.5 gold1
olymp | 1890 1950 | 다시 켠 올림픽의 불 | 근대 올림픽은 아테네의 하얀 대리석 경기장에서 처음 열렸습니다. | like +1 | cult12 legit5
debt | 1890 1950 | 갚지 못한 빚 | 나라의 금고가 비자 외국 위원회가 세금을 살폈습니다. | gold 1.5 | stab6 auth10
ship | 1890 1950 | 바다의 살림꾼 | 그리스의 선주들은 온 세계의 바다에 배를 띄웠습니다. | fleet +3 | gold2 sat:merchant:8
isle | 1890 1950 | 섬 마을의 학교 | 흩어진 섬과 산골의 아이들에게도 학교가 필요했습니다. | dev learn * +2 | res2 sat:peasant:8
marbles | 1970 2300 | 돌아오지 않은 조각 | 아테네의 박물관은 먼 나라에 있는 조각의 자리를 비워 두고 있습니다. | dev faith * +3 | cult12 legit4
crisis | 1990 2300 | 무거운 빚을 넘어 | 허리띠를 졸라맨 시절을 지나 다시 일어서는 중입니다. | gold 1.5 | sat:all:6 stab4
isles2 | 1990 2300 | 바람 부는 섬들 | 바람으로 전기를 만들던 섬들이 더 깨끗한 힘을 바라고 있습니다. | tech fusion | gold1.5 cult6
sea2 | 1990 2300 | 같은 바다의 이웃 | 에게해를 사이에 둔 이웃과 말로 문제를 푸는 일이 중요합니다. | opin turk | auth12 rel:neighbors:6
`);
story('macedon', `
free | -520 -300 | 대왕에게 바친 흙과 물 | 마케도니아는 페르시아 대왕에게 고개를 숙여야 했습니다. | free | legit12 auth15
sarissa | -520 -140 | 긴 창의 숲 | 마케도니아의 보병은 어른 키 세 배가 넘는 긴 창을 들었습니다. | men 1.4 | mod:inf:.12:8 sat:army:8
tutor | -520 -140 | 왕자의 스승 | 아리스토텔레스는 어린 알렉산드로스를 가르쳤습니다. | dev learn * +1 | res2 spawn:scholar:8
gold | -520 -140 | 판가이온의 금 | 필리포스는 산에서 캔 금으로 군대와 사절을 움직였습니다. | gold 2 | auth12 mod:recruit:-.08:8
greece | -520 -140 | 남쪽의 도시들 | 남쪽 도시의 사람들은 마케도니아를 낯선 북쪽 나라로 여겼습니다. | own 1 larissa ioannina athens corinth xanthi skopje | legit10 gold1.5
guard | -210 -140 | 서쪽에서 온 군단 | 로마의 군단은 긴 창의 대열을 옆에서 무너뜨렸습니다. | dev fort * +2 | mod:dfn:.12:8 stab4
friends | -210 -140 | 외롭지 않은 왕 | 홀로 로마와 맞서기에는 마케도니아의 힘이 모자랐습니다. | pact ally +1 | auth12 manp.3
`);
story('hellas', `
league | -260 -140 | 함께 정하는 도시들 | 아카이아와 아이톨리아의 도시들은 함께 모여 나랏일을 정했습니다. | bond | legit8 stab5
rome | -260 -140 | 자유를 약속한 손님 | 로마의 장군은 그리스의 자유를 선언했지만 군단은 가까이 있었습니다. | opin rome | auth12 weary-10
macedon | -260 -140 | 북쪽의 긴 창 | 마케도니아의 왕은 그리스의 성채마다 병사를 두려 했습니다. | dev fort * +2 | mod:fort:.15:8 legit4
stoa | -260 -140 | 기둥 아래의 스승들 | 스토아의 스승들은 마음의 평온을 가르쳤습니다. | dev learn * +2 | res2 cult8
games | -260 -140 | 올림피아의 휴전 | 경기를 보러 오가는 이들은 전쟁 중에도 해치지 않기로 했습니다. | like +2 | cult10 rel:neighbors:6
`);

// ---------------------------------------------------------------- general missions, chosen by the situation
// when(X) -> 0 or a weight, or {w, p, n, x}. X is the picture of the nation made by engine/missions.js.
const W = (w, o) => ({ w, ...o }), place = (p, w) => p >= 0 ? W(w, { p }) : 0, nation = (n, w) => n >= 0 ? W(w, { n }) : 0, thing = (x, w) => x ? W(w, { x }) : 0;
const G = (k, t, d, c, r, when, o = {}) => ({ k, t, d, c: c.split(' '), r: gifts(r, k, t), when, ...o });
export const PATTERNS = [
  G('g_home', '고향 땅 되찾기', '{지방|은} 우리 겨레의 오랜 고향인데 지금은 {상대}의 땅입니다.', 'land', 'legit8 auth10', X => X.y < 1945 && X.vas < 0 ? place(X.homeland(), 3) : 0),
  G('g_kin', '문화를 나눈 이웃', '{지방} 사람들은 우리와 문화가 같지만 다른 깃발 아래 살고 있습니다.', 'land', 'legit6 gold1.5', X => X.y < 1945 && X.vas < 0 ? place(X.kin(), 2.4) : 0),
  G('g_sea', '바다로 가는 길', '{지방|이} 우리 땅이 되면 처음으로 바다에 배를 띄울 수 있습니다.', 'land', 'gold2 mod:trade:.1:8', X => X.y < 1945 && !X.c.coast && X.vas < 0 ? place(X.coast(), 3.4) : 0),
  G('g_settle', '빈 땅에 세운 마을', '{지방}에는 아직 주인이 없어 새 마을을 세우기에 좋습니다.', 'land', 'food.4 legit4', X => X.y < 1900 ? place(X.settle(), X.P.length < 6 ? 4 : 2.2) : 0, { empty: 1 }),
  G('g_free', '홀로 서는 나라', '우리는 {상대}의 뜻을 살펴야 하는 처지입니다. 스스로 정하는 나라를 바라는 이가 많습니다.', 'free', 'legit10 auth15', X => X.vas >= 0 ? W(2.6, { n: X.vas }) : 0),
  G('g_harbor', '첫 항구', '바다를 끼고도 배를 댈 곳이 마땅치 않습니다.', 'dev port * +1', 'gold1.5 sat:merchant:6', X => X.c.coast && X.has('boat') && X.max('port') < 1 ? 3.2 : 0),
  G('g_ports', '배가 모이는 바닷가', '항구가 늘면 고기잡이와 바다 장사가 함께 자랍니다.', 'dev port * +3', 'gold1.5 mod:trade:.08:8', X => X.c.coast > 1 && X.max('port') > 0 ? 1.2 + X.lag('port') : 0),
  G('g_feed', '모두가 배부른 나라', '곡식이 빠듯해 흉년이 들면 굶는 이가 생길 수 있습니다.', 'food', 'food.4 sat:peasant:10', X => X.e.fr < 1.09 ? 3 : X.e.fr < 1.18 ? 1.2 : 0),
  G('g_farm', '들판에 물을 대다', '잘 가꾼 논밭은 사람을 불러 모으고 나라를 튼튼하게 합니다.', 'dev farm * +3', 'food.4 pop:.02', X => X.tier('farm') ? 1.2 + 1.6 * X.lag('farm') : 0),
  G('g_grain', '새 농사법', '새로운 농사법을 들이면 같은 밭에서도 더 많이 거둡니다.', 'dev farm * +4', 'food.5 sat:peasant:8', X => X.P.length > 6 && X.tier('farm') > 1 ? .8 + 1.4 * X.lag('farm') : 0),
  G('g_school', '첫 배움터', '글을 아는 이가 드뭅니다. 배움터가 생기면 나라의 앞날이 달라집니다.', 'dev learn * +1', 'res1.5 sat:intel:6', X => X.tier('learn') && X.max('learn') < 1 ? 3.4 : 0),
  G('g_learn', '책 읽는 고을', '학교와 도서관이 있는 고을에서 새로운 생각이 자랍니다.', 'dev learn * +3', 'res2', X => X.max('learn') > 0 ? 1.2 + 1.5 * X.lag('learn') : 0),
  G('g_law', '글로 적은 법', '관습에만 기대면 힘센 이가 멋대로 하기 쉽습니다. 모두가 볼 수 있는 법이 필요합니다.', 'pol law code ritual sacred', 'stab5 corr-4', X => X.q.pol.law === 'custom' && X.has('lawcode') ? 2.6 : 0),
  G('g_road', '길이 닿는 고을', '길이 좋아지면 소식과 곡식과 군대가 모두 빨라집니다.', 'dev road * +3', 'gold1 mod:supply:.1:8', X => X.P.length > 1 && X.tier('road') ? .9 + 1.4 * X.lag('road') : 0),
  G('g_trade', '장삿길을 열다', '이웃과 장사 약속을 맺으면 두 나라의 시장이 함께 넉넉해집니다.', 'pact trade +1', 'gold1.5 sat:merchant:8', X => X.trade < 2 && X.known.length > 2 ? 2.6 : 0),
  G('g_trade2', '넓어지는 시장', '우리 물건을 기다리는 나라가 더 있습니다.', 'pact trade +2', 'gold2 mod:trade:.08:8', X => X.trade > 1 && X.trade < 12 && X.known.length > X.trade + 4 ? 1.4 : 0),
  G('g_market', '북적이는 장터', '큰 장터가 서면 먼 고장의 상인도 찾아옵니다.', 'dev trade * +3', 'gold1.5 sat:merchant:6', X => X.tier('trade') ? 1 + 1.4 * X.lag('trade') : 0),
  G('g_ally', '든든한 벗', '지금 우리 곁에는 함께 싸워 줄 나라가 없습니다.', 'pact ally +1', 'auth12 legit4', X => !X.ally && X.vas < 0 && X.known.length > 3 ? 1.6 : 0),
  G('g_peace', '돌아선 마음 녹이기', '{이웃} 사람들은 우리를 곱게 보지 않습니다. 선물과 약속이 도움이 됩니다.', 'opin ?', 'auth10 rel:neighbors:6', X => { const L = X.B.filter(i => !X.c.enemies.has(i) && X.op(i) < 5 && X.op(i) > -60 && i !== X.vas); return L.length ? nation(L.sort((a, b) => X.pw(b) - X.pw(a))[0], 1.6) : 0; }),
  G('g_like', '좋은 이웃이라는 소문', '우리를 반기는 나라가 많을수록 전쟁은 멀어집니다.', 'like +1', 'auth10 gold1', X => X.known.length > 4 ? 1.1 : 0),
  G('g_calm', '성난 고을 달래기', '{지방} 사람들의 불만이 쌓여 봉기가 일어날 수도 있습니다.', 'calm', 'stab5 sat:peasant:6', X => { const p = X.angry(); return p >= 0 && X.S.P[p].un > 42 ? W(X.S.P[p].un / 14, { p, b: Math.round(X.S.P[p].un) }) : 0; }),
  G('g_rival', '두려운 이웃을 넘어', '{이웃|은} 우리를 못마땅하게 여기며 힘을 키우고 있습니다.', 'over ?', 'legit6 auth12', X => X.vas < 0 ? nation(X.rival(), 2) : 0),
  G('g_army', '나라를 지킬 병사', '이웃에 견주어 우리를 지킬 병사가 모자랍니다.', 'men 1.3', 'mod:morale:.08:8 sat:army:8', X => { const m = Math.max(0, ...X.B.map(i => X.C.N[i].mil)); return m > X.c.mil * 1.15 ? 1.8 : 0; }),
  G('g_fort', '국경의 든든한 성', '튼튼한 성은 싸우지 않고도 적을 돌려보냅니다.', 'dev fort * +3', 'mod:fort:.12:8 legit3', X => X.B.length && X.tier('fort') ? 1 + (X.B.some(i => X.pw(i) > 1.5) ? .8 : 0) : 0),
  G('g_fleet', '바다의 방패', '긴 바닷가를 지키려면 튼튼한 배가 있어야 합니다.', 'fleet +2', 'mod:nav:.1:8 gold1', X => X.c.coast > 2 && X.has('trireme') && X.max('port') > 0 && (X.c.navN || 0) < X.c.coast ? 1.3 : 0),
  G('g_wonder', '후세에 남길 작품', "{작품|을} 우리 손으로 세우면 먼 훗날까지 이야기될 것입니다.", 'wk ?', 'cult10 legit5', X => X.q.wq ? 0 : thing(X.wonder(), X.c.rank < 40 ? 1.7 : .5)),
  G('g_adviser', '이름난 인재 모시기', '뛰어난 사람 하나가 나랏일을 바꾸기도 합니다.', 'post 7', 'auth12 res1', X => X.skill < 7 ? .9 : X.skill < 9 ? .5 : 0),
  G('g_heir', '다음을 이을 사람', '뒤를 이을 이가 없으면 군주가 떠난 날 나라가 흔들립니다.', 'heir', 'legit5 stab4', X => X.mon() && !X.S.H[X.q.heir] ? 1.15 : 0),
  G('g_catch', '이웃에게 배우다', "이웃 나라들은 이미 {기술|을} 알고 있습니다.", 'tech ?', 'res1.5 gold.5', X => thing(X.learnt(), 1.1)),
  G('g_next', '새로운 물음', '하나를 새로 배울 때마다 나라가 할 수 있는 일이 넓어집니다.', 'know 1', 'gold1 sat:intel:6', X => 2),
  G('g_stab', '흔들림 없는 나라', '나라 안이 평온해야 사람들이 맡은 일에 마음을 쏟을 수 있습니다.', 'stat stab', 'auth10 legit4', X => X.q.stab < 45 ? 2.6 : X.q.stab < 62 ? 1.1 : 0),
  G('g_legit', '믿음을 얻는 나라', '나라에 대한 믿음이 있어야 어려운 일도 함께 해낼 수 있습니다.', 'stat legit', 'stab5 auth8', X => X.q.legit < 45 ? 2.4 : X.q.legit < 60 ? 1 : 0),
  G('g_corr', '맑은 물이 흐르는 관청', '새어 나가는 세금이 많아 사람들의 원망을 삽니다.', 'stat corr', 'gold1.5 sat:peasant:6', X => X.q.corr > 28 ? 2 : X.q.corr > 20 ? .8 : 0),
  G('g_gold', '든든한 곳간', '넉넉한 금고는 흉년과 전쟁을 견디게 합니다.', 'gold 1.5', 'stab4 sat:merchant:6', X => X.e.net > 0 ? 1.2 : .4),
  G('g_bond', '한 나라 사람으로', '새로 들어온 고을들은 아직 우리를 낯설어합니다.', 'bond', 'stab5 mod:integ:.12:8', X => X.P.length > 1 && X.bond < 82 ? 1 + (82 - X.bond) / 18 : 0),
  G('g_faith', '마음이 모이는 곳', '사람들이 함께 모일 큰 집이 마을마다 하나쯤 있으면 좋겠습니다.', 'dev faith * +3', 'cult8 sat:clergy:6', X => X.tier('faith') ? .9 + X.lag('faith') : 0),
  G('g_craft', '솜씨 좋은 장인들', '장인들이 모여 일할 곳이 늘면 나라의 살림이 바뀝니다.', 'dev prod * +3', 'mat2 gold1', X => X.tier('prod') && X.tier('prod') < 5 ? 1 + 1.4 * X.lag('prod') : 0),
  G('g_people', '아기 울음 가득한 집', '사람이 늘어야 밭도 도시도 군대도 자랍니다.', 'pop', 'food.4 sat:peasant:6', X => X.e.fr > 1.03 ? 1.6 : 0),
  G('g_rank', '이름을 떨치는 나라', '작은 나라도 꾸준히 힘을 기르면 세상이 다시 봅니다.', 'rank', 'legit6 auth10', X => X.c.rank > 1 ? 1.1 : 0),
  G('g_court', '가까운 관청', '나라의 일을 맡아볼 관청이 멀어서 사람들이 불편을 겪습니다.', 'dev admin * +3', 'corr-4 auth8', X => X.tier('admin') ? .8 + (X.c.over > 0 ? 1.4 : 0) + X.lag('admin') : 0),
  G('g_factory', '굴뚝이 서는 도시', '기계가 도는 공장은 일자리와 함께 새로운 숙제도 가져옵니다.', 'dev prod * +3', 'mat2.5 sat:worker:8', X => X.tier('prod') >= 5 ? 1.6 + X.lag('prod') : 0, { y: [1770, 2300] }),
  G('g_rail', '철길을 놓다', '기차가 닿는 고장마다 시장과 신문이 함께 들어옵니다.', 'dev road 5 +2', 'gold1.5 mod:supply:.12:8', X => X.has('railway') ? 1.9 : 0, { y: [1825, 1960] }),
  G('g_vote', '의회의 문을 열다', '세금을 내는 사람들은 나랏일에도 뜻을 보태고 싶어 합니다.', 'pol power constmon parl presid', 'legit8 sat:intel:10', X => X.has('enlightenment') ? 1.7 : 0, { y: [1790, 2100] }),
  G('g_allvote', '모두가 던지는 표', '재산이나 성별에 따라 투표를 막는 것은 옳지 않다는 목소리가 큽니다.', 'pol succ universal', 'legit8 sat:worker:10', X => X.has('massdem') && ['constmon', 'parl', 'presid'].includes(X.q.pol.power) ? 1.8 : 0, { y: [1890, 2300] }),
  G('g_space', '별을 향한 첫걸음', "'{사업}' 사업은 온 나라의 아이들을 꿈꾸게 할 것입니다.", 'space', 'res2 cult10', X => X.has('satellite') && X.c.rank < 45 ? 1.8 : 0, { y: [1955, 2300] }),
  G('g_green', '깨끗한 힘', '하늘과 바다를 더럽히지 않고 불을 켜는 길을 찾아야 합니다.', 'tech fusion', 'gold2 sat:all:4', X => 1.5, { y: [2005, 2300] }),
  G('g_health', '아프지 않은 마을', '병을 막는 새로운 지식이 많은 목숨을 살릴 것입니다.', 'tech vaccine', 'pop:.02 sat:all:5', X => 1.8, { y: [1780, 1900] }),
  G('g_medicine', '생명을 살리는 약', '작은 상처로도 목숨을 잃던 시대를 끝낼 약이 있습니다.', 'tech antibiotics', 'pop:.01 sat:all:5', X => 1.8, { y: [1915, 1960] }),
  G('g_science', '함께 여는 연구실', '학자들은 국경을 넘어 함께 일할 때 더 멀리 봅니다.', 'pact tech +1', 'res2 rel:neighbors:4', X => X.known.length > 4 ? .9 : 0, { y: [1500, 2300] }),
];
