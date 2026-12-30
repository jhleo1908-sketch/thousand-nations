// The one material of all kit models. Works for Mesh and InstancedMesh.
// Per instance: instanceMatrix, instanceColor = the nation's colour (mixed in where aux.x > 0).
import * as THREE from 'three';
import { LIGHT } from '../look.js';
const c = h => new THREE.Color(h);
// uniforms shared by every model material; the globe updates them once per frame
export const modelUniforms = {
  uSun: { value: new THREE.Vector3(.4, .8, .45).normalize() }, uSunCol: { value: c(LIGHT.sun).multiplyScalar(LIGHT.sunPower) }, uSky: { value: c(LIGHT.sky).multiplyScalar(LIGHT.ambient) }, uGround: { value: c(LIGHT.ground).multiplyScalar(LIGHT.ambient) },
  uRim: { value: c(LIGHT.rim) }, uLamp: { value: c(LIGHT.lamp) }, uNight: { value: 0 }, uTime: { value: 0 }, uFade: { value: 1 }, uGrow: { value: 1 }, uBias: { value: .045 },
};
const vert = /* glsl */`
attribute vec4 aux; uniform float uTime, uGrow, uBias; varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec4 vX; varying vec3 vUp; varying vec3 vTint; varying float vF;
void main(){
  #ifdef USE_COLOR_ALPHA
    vF = color.a;
  #else
    vF = 1.;
  #endif
  vec3 p = position; float s = aux.z;
  #ifdef USE_INSTANCING
    mat4 M = modelMatrix * instanceMatrix; float ph = dot(instanceMatrix[3].xyz, vec3(3.1, 5.7, 4.3));
  #else
    mat4 M = modelMatrix; float ph = 0.;
  #endif
  if (s > 0.) { float w = sin(uTime * 3.2 + ph + p.x * 7. + p.y * 2.); p.z += w * .05 * s; p.y += cos(uTime * 2.6 + ph + p.x * 5.) * .012 * s; }
  p *= uGrow; vec4 wp = M * vec4(p, 1.); mat3 q = mat3(M); vN = normalize(q * normal); vUp = normalize(q[1]); vV = cameraPosition - wp.xyz; vX = aux;
  vC = pow(color.rgb, vec3(2.2));
  #ifdef USE_INSTANCING_COLOR
    vTint = instanceColor;
  #else
    vTint = uTint;
  #endif
  // what stands on the ground wins against the ground by a hair, so that a field or a yard does not drown in every little rise
  vec4 vp = viewMatrix * wp, nb = projectionMatrix * vec4(vp.xyz * (1. - uBias / max(length(vp.xyz), 1.)), 1.); gl_Position = projectionMatrix * vp; gl_Position.z = nb.z / nb.w * gl_Position.w;
}`;
const frag = /* glsl */`
uniform vec3 uSun, uSunCol, uSky, uGround, uRim, uLamp; uniform float uNight, uFade; varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec4 vX; varying vec3 vUp; varying vec3 vTint; varying float vF;
void main(){
  if (vF < .985 && vF < fract(dot(floor(gl_FragCoord.xy), vec2(.7548776662, .5698402910)) + .37)) discard;
  vec3 n = normalize(vN), v = normalize(vV); float up = dot(n, normalize(vUp)) * .5 + .5; float sun = max(0., dot(n, uSun));
  float tn = vX.x > .82 ? vX.x : vX.x * .14; vec3 base = mix(vC, vTint * (.80 + .45 * dot(vC, vec3(.33))), tn);   // flags and coats show the nation, roofs only a breath of it
  vec3 amb = mix(uGround, uSky, up) * vX.w * mix(vec3(1.), vec3(.075, .120, .255), uNight); vec3 lit = base * (amb + uSunCol * sun * .55 * (.5 + .5 * vX.w) * (1. - .95 * uNight));
  float rim = pow(1. - max(0., dot(n, v)), 3.); lit += uRim * rim * .10 * up;
  lit += uLamp * vX.y * uNight * 1.6; lit += base * uLamp * (1. - vX.w) * uNight * .5;
  gl_FragColor = vec4(lit, uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function modelMaterial(o = {}) { return new THREE.ShaderMaterial({ vertexShader: 'uniform vec3 uTint;\n' + vert, fragmentShader: o.fog ? 'uniform vec3 uFog; uniform vec2 uFogR;\n' + frag.replace('gl_FragColor = vec4(lit, uFade);', 'lit = mix(lit, uFog, smoothstep(uFogR.x, uFogR.y, length(vV)) * .92); gl_FragColor = vec4(lit, uFade);') : frag, vertexColors: true, uniforms: { ...modelUniforms, uTint: { value: new THREE.Color(o.tint || '#b8402c') }, ...(o.uniforms || {}) }, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide }); }
