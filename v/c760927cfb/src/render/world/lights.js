// The lights of towns on the dark side: hearths and lamps in old times, whole glowing coasts once there is electricity.
import * as THREE from 'three'; import { place, R } from '../look.js'; import { rnd } from './ground.js';
const COL = [['#ff8a3c', .78], ['#ff9040', .82], ['#ff9646', .86], ['#ffa050', .90], ['#ffb566', .66], ['#ffc67a', .74], ['#ffd294', .80], ['#fbe6c4', .88]].map(([c, a], i) => { const k = new THREE.Color(c); if (i < 4) k.convertLinearToSRGB(); return [k.r * a, k.g * a, k.b * a]; });
const MAX = 20;
export class Lights {
  constructor(ground, P) {
    this.g = ground; this.W = P; const n = P.length * MAX, g = this.geo = new THREE.BufferGeometry(), at = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a.array; }; this.pos = at('position', 3); this.col = at('tint', 3); this.siz = at('size', 1); g.setDrawRange(0, 0); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R * 1.2);
    this.u = { uPx: { value: 1 }, uA: { value: 0 }, uT: { value: 0 }, uD: { value: 1 } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 tint; attribute float size; uniform float uPx, uA, uT, uD; varying vec3 vC; void main(){ vec4 q = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; vec4 z = projectionMatrix * vec4(q.xy, q.z + min(2.4, -q.z * .045), 1.); gl_Position.z = z.z / z.w * gl_Position.w; vec3 n = normalize(position), v = normalize(cameraPosition - position); float f = smoothstep(.02, .22, dot(n, v)); float s = size * uPx / max(1., -q.z); float k = clamp(s / (3.4 * uD), .42, 1.); gl_PointSize = clamp(s * .60, 2.6 * uD, 11. * uD); vC = tint * uA * f * k * (.93 + .07 * sin(uT * 2.1 + position.x * 9.)); }', fragmentShader: 'precision mediump float; varying vec3 vC; void main(){ vec2 p = gl_PointCoord * 2. - 1.; float d = dot(p, p); if (d > 1.) discard; float a = (1. - d); gl_FragColor = vec4(vC * (a * a * a * .62 + smoothstep(.12, .0, d) * .85), 1.); }' });
    this.group = new THREE.Points(g, this.mat); this.group.renderOrder = 6; this.group.visible = false; this.sig = '';
  }
  // L: [{p, pop (thousands), era, pc (income of one person)}]
  set(L) {
    let n = 0; const o = [0, 0, 0], put = (la, lo, c, s) => { place(la, lo, R + this.g.g.heightAt(la, lo) + .03, o); this.pos.set(o, n * 3); this.col.set(c, n * 3); this.siz[n++] = s; };
    for (const { p, pop: pop0, era, pc } of L) { const pop = pop0 * (era < 4 ? 1 : Math.min(1.25, Math.max(.05, pc / 7000))); const w = this.W[p], c = COL[era] || COL[0], q = this.g.P[p], m = Math.sqrt(pop / 1000), e = era < 4 ? .95 : era < 5 ? .9 : 1; put(q[0], q[1], c, (.55 + .62 * Math.min(3.2, m)) * e); const k = Math.min(MAX - 1, Math.floor(m * (era < 4 ? .8 : era < 5 ? 2.4 : 6))), r = Math.sqrt((w.area || 40000) / Math.PI) / 111; for (let i = 0; i < k; i++) { const a = rnd(p * 31 + i) * 6.283, d = r * (.16 + .74 * Math.sqrt(rnd(p * 17 + i + 5))), la = q[0] + Math.cos(a) * d, lo = q[1] + Math.sin(a) * d / Math.max(.2, Math.cos(q[0] * .01745)); if (Math.abs(la) < 84 && this.g.land(la, lo)) put(la, lo, c, (.24 + .40 * rnd(p + i * 7)) * (1 + Math.min(1, m * .3)) * e); } }
    this.geo.setDrawRange(0, n); for (const k of ['position', 'tint', 'size']) this.geo.attributes[k].needsUpdate = true;
  }
  update(f) { const a = f.night * Math.min(1, Math.max(0, (f.dist - 4) / 9)); this.group.visible = a > .01; if (a > .01) { this.u.uA.value = a; this.u.uPx.value = f.pxPerUnit * f.dpr * f.dist; this.u.uT.value = f.time; this.u.uD.value = f.dpr; } return false; }
  dispose() { this.geo.dispose(); this.mat.dispose(); }
}
