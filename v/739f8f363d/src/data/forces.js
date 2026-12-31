// The armed forces of 2026 as they really are: [soldiers on active duty in thousands, how many of them serve at sea, military spending in percent of the country's yearly output].
// Rounded estimates of 2025 from open sources (The World Factbook, SIPRI, ministries of defence). Police, border guards and reserves are not counted.
// A country without an army of its own has [0]. Where a country is at war or divided the number is a rough estimate.
// Sailors are counted without marines where both are known. Ukraine: 800,000 as its president said in December 2025. Egypt: its own spending (.6 %) and the yearly military aid from abroad.
export const FORCES = { today: {
  // 동아시아
  korea: [450, 41, 2.6], nkorea: [1280, 60, 25], china: [2035, 200, 1.7], japan: [218, 41, 1.4], taiwan: [170, 30, 2.1], mongol: [10, 0, .7],
  // 동남아시아
  vietnam: [450, 15, 2.2], siam: [350, 47, 1.1], java: [400, 45, 1], philippines: [145, 17, 1.3], malaya: [110, 15, 1], sgp: [55, 7, 2.9], burma: [150, 15, 4], khmer: [124, 1.3, 1.5], laos: [30, 0, .3], brunei: [7, 1.2, 2.8], tls: [2.3, .2, 1.8],
  // 남아시아
  india: [1475, 75, 2.3], pakistan: [650, 30, 2.7], bengal: [170, 25, 1], srilanka: [210, 40, 1.5], nepal: [95, 0, 1], bhutan: [7.5, 0, 1], mdv: [3.5, 1, 2], afghan: [170, 0, 3.3],
  // 중앙아시아
  kazakh: [40, 3, .7], bukhara: [50, 0, 2.6], turkmen: [35, .5, 1.9], kyrgyz: [12, 0, 2.5], tajik: [10, 0, 1.8], azerbaijan: [67, 2, 6.5], armenia: [45, 0, 6.1], georgia: [25, 0, 1.7],
  // 서아시아
  turk: [495, 45, 2.1], persia: [600, 38, 2.2], babylon: [200, 3, 2.5], syria: [100, 0, 4], israel: [170, 10, 7.8], palestine: [12, 0, 1], lebanon: [70, 1.5, 2.5], jordan: [100, .5, 4.7], arabia: [250, 14, 6.5], saba: [200, 1.5, 4], oman: [40, 4, 5.6], uae: [65, 3, 4], qat: [15, 2.5, 4], bhr: [10, 1, 3], kwt: [17, 2, 4.8], cyp: [13, .3, 1.8],
  // 유럽
  russia: [1150, 140, 7.5], kiev: [800, 10, 40], belarus: [55, 0, 2.4], moldova: [6.5, 0, .6], poland: [225, 7, 4.5], bohemia: [28, 0, 2], slovakia: [17, 0, 2], hungary: [30, 0, 2.1], dacia: [70, 7, 2.3], bulgaria: [28, 4, 2.1], greece: [112, 14, 2.8], albania: [7.5, .7, 2], nmacedonia: [6, 0, 2], kos: [3, 0, 1.5], serbia: [28, 0, 2.8], montenegro: [2, .3, 2], bosnia: [10, 0, .8], croatia: [15, 1.3, 2], slovenia: [6, .1, 2],
  germany: [191, 16, 2.3], austria: [22, 0, 1], swiss: [20, 0, .7], liechten: [0], france: [200, 35, 2.1], monaco: [0], belgium: [23, 1.5, 2], netherlands: [43, 8, 2.2], lux: [.9, 0, 1.3], britain: [138, 26, 2.4], ireland: [7.8, .8, .2], spain: [120, 20, 2], portugal: [25, 7, 2], andorra: [0], rome: [170, 30, 2], sanmarino: [0], mlt: [2, .3, .5],
  norse: [17, 3, 3.2], sweden: [25, 3, 2.5], norway: [27, 4, 3.4], finland: [24, 3.5, 2.8], iceland: [0], estonia: [7.5, .5, 3.4], latvia: [9, .5, 3.7], lithuania: [20, .7, 4],
  // 북아메리카와 카리브해
  usa: [1306, 348, 3.1], canada: [65, 12, 2], mexico: [260, 30, .74], gtm: [20, 1.5, .4], blz: [1.3, 0, 1], slv: [25, 2, 1.2], hnd: [15, 1.4, 1.5], nic: [12, .8, .5], cri: [0], pan: [0], cuba: [50, 3, 3], haiti: [2.9, 0, .3], dominican: [57, 11, .8], jam: [7, .3, 1.4], bhs: [2, 2, .7], tto: [5, 1, .9], brb: [.6, .2, .7], atg: [.3, .1, .5], kna: [.3, .1, .5], dma: [0], lca: [0], vct: [0], grd: [0],
  // 남아메리카
  brazil: [360, 70, 1.1], argentina: [75, 11.5, .6], colombia: [221, 18, 3.2], venezuela: [130, 25, .6], ecuador: [40, 9, 2.2], peru: [85, 25, .8], bolivia: [33, 0, 1.2], chile: [70, 20, 1.5], paraguay: [15, 0, .8], uruguay: [23, 5, 2.1], guy: [3.5, .2, .9], sur: [2, .2, 1.2],
  // 북아프리카
  egypt: [440, 18, .95], libya: [32, 1, 2], tunis: [35, 5, 2.5], algiers: [140, 15, 8.8], morocco: [196, 10, 3.5], sahrawi: [10, 0, 2], mrt: [17, .6, 2.4], sudan: [200, 1, 3],
  // 서아프리카
  mali: [25, 0, 3.9], ner: [45, 0, 2.2], bfa: [20, 0, 3.3], sen: [20, 1, 1.6], gmb: [3.5, .3, .6], gnb: [4, .3, 1.2], gin: [11, .4, 2.1], sle: [10, .2, .5], liberia: [2, 0, .7], civ: [27, 1, .8], gha: [17, 2, .4], tgo: [15, .2, 2.2], ben: [11, .5, .7], nigeria: [140, 25, .9], cpv: [1.2, .1, .6],
  // 중앙아프리카와 동아프리카
  tcd: [33.25, 0, 3.2], cmr: [25.4, 1.5, 1.1], caf: [9.15, 0, 2.3], gnq: [2, .4, 1], gab: [4.7, .5, 1.7], cog: [10, .8, 1.3], kongo: [125, 2, 1.3], stp: [.5, .1, .5], ethiopia: [503, 0, .5], eritrea: [175, 1.4, 10], dji: [10, .3, 3.5], somalia: [20, 0, 1.5], ken: [25, 1.6, 1.1], uga: [45, 0, 2], rwa: [33, 0, 1.4], bdi: [30, 0, 3.2], tza: [25, 1, 1.2], sds: [185, 0, 3.4],
  // 남아프리카와 인도양
  ago: [107, 1, 1.4], zmb: [16, 0, 1.3], mwi: [10.7, 0, 1.1], moz: [12, .2, 2], zimbabwe: [30, 0, .5], bwa: [9, 0, 3.1], nam: [9.9, .9, 2.8], safrica: [68, 7, .7], lso: [2, 0, 1.5], swz: [3, 0, 1.4], merina: [13, .5, .7], mus: [0], com: [.6, 0, 1], syc: [.5, .2, 1.5],
  // 오세아니아
  australia: [60, 16, 2], nzealand: [8.8, 2.1, 1.2], papua: [3.6, .3, .35], fji: [4, .3, 1.4], tonga: [.6, .2, 1.8], vut: [0], slb: [0], wsm: [0], kir: [0], mhl: [0], fsm: [0], plw: [0], nru: [0], tuv: [0],
} };
// Money from friends that keeps an army in the field: [part of the country's own revenue every turn, number of turns]
export const AID = { today: { kiev: [.5, 6] } };
// Armies that have fought in the years before the start know their trade: added experience.
export const FOUGHT = { today: { kiev: 14, russia: 12, israel: 8, syria: 8, sudan: 8, burma: 8, saba: 6, babylon: 5, afghan: 6, somalia: 6, ethiopia: 6, kongo: 5, mali: 5, bfa: 5, ner: 5, nigeria: 5, tcd: 5, cmr: 3, moz: 3, rwa: 4, uga: 4, sds: 5, libya: 4, turk: 4, pakistan: 3, armenia: 4, azerbaijan: 5, colombia: 4, usa: 3, france: 2, britain: 2 } };
