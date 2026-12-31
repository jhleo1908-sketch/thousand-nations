// The first steps: six small things everybody should have done once. They stand at the top of 할 일 until they are done.
import { saveSettings } from '../app/save.js';
const STEPS = [
  { k: 'conquer', ic: 'attack', t: '정복하기', d: '쉬운 땅 하나를 함께 얻습니다.', go: a => { a.close(); a.coach.begin(); } },
  { k: 'muster', ic: 'army', t: '군대 모으기', d: '군대가 늘면 얻을 수 있는 땅도 늘어납니다.', go: a => a.open('war', {}, { root: true }), by: ['muster', 'recruit'] },
  { k: 'tech', ic: 'research', t: '연구 하나 고르기', d: '학자들이 배울 기술을 정해 줍니다.', go: a => a.open('tech', {}, { root: true }), by: ['research', 'researchQueue'] },
  { k: 'build', ic: 'build', t: '시설 하나 짓기', d: '맨 위의 추천을 고르면 틀림없습니다.', go: a => a.open('build', {}, { root: true }), by: ['build', 'wonder'] },
  { k: 'pact', ic: 'diplomacy', t: '이웃과 가까워지기', d: '조약을 맺거나 선물을 보냅니다.', go: a => a.open('diplo', {}, { root: true }), by: ['treaty', 'gift'] },
  { k: 'mode', ic: 'layers', t: '지도 바꾸어 보기', d: '인구, 문화, 신앙을 색으로 봅니다.', go: a => a.open('modes', {}, { root: true }) },
];
// what is left; null once everything is done or the guidance is switched off
export function firstSteps(app) { const s = app.set, D = s.steps ||= {}; if (!s.tips || app.me < 0) return null; if (!D.conquer && app.c?.provs.some(p => app.S.P[p].nw >= 0)) D.conquer = 1; /* a land that fell while the turn was worked out */ const L = STEPS.map(x => ({ ...x, ok: !!D[x.k], go: () => x.go(app) })); return L.every(x => x.ok) ? null : L; }
export function stepDone(app, k) { const s = app.set, D = s.steps ||= {}; if (!s.tips || D[k] || !STEPS.some(x => x.k === k)) return; D[k] = 1; saveSettings(s); if (STEPS.every(x => D[x.k])) app.tell?.('첫걸음을 모두 마쳤습니다. 이제 역사는 당신의 손에 있습니다.', { ic: 'star' }); }
export const stepOf = t => STEPS.find(x => x.by?.includes(t))?.k;
