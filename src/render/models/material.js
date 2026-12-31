// The one material of all kit models. Works for Mesh and InstancedMesh.
// Per instance: instanceMatrix, instanceColor = the nation's colour (mixed in where aux.x > 0).
import * as THREE from 'three';
import { LIGHT } from '../look.js';
const c = h => new THREE.Color(h);
// uniforms shared by every model material; the globe updates them once per frame
export const modelUniforms = {
  uSun: { value: new THREE.Vector3(.4, .8, .45).normalize() }, uSunCol: { value: c(LIGHT.sun).multiplyScalar(LIGHT.sunPower) }, uSky: { value: c(LIGHT.sky).multiplyScalar(LIGHT.ambient) }, uGround: { value: c(LIGHT.ground).multiplyScalar(LIGHT.ambient) },
  uRim: { value: c(LIGHT.rim) }, uLamp: { value: c(LIGHT.lamp) }, uNight: { value: 0 }, uTime: { value: 0 }, uFade: { value: 1 }, uSeason: { value: new THREE.Vector4() }, uGrow: { value: 1 }, uBias: { value: .045 },
};
// how much snow lies at a place of the globe: the same rule as on the ground (surface.js), without its fine grain. d: direction from the centre, h: height above the sea
export const GLSL_SNOW = /* glsl */`uniform vec4 uSeason; float sbell(float x, float w){ x = x - 360. * floor((x + 180.) / 360.); return exp(-x * x / (w * w)); }
float snowAt(vec3 d, float h){ if (uSeason.z < .01) return 0.; float al = abs(asin(clamp(d.y, -1., 1.))) * 57.29578, lo = atan(-d.z, d.x) * 57.29578, win = d.y >= 0. ? -uSeason.x : uSeason.x, y = d.y < 0. ? 54. : 51. + 9. * sbell(lo + 6., 24.) - 11. * sbell(lo - 126., 26.) - 4. * sbell(lo - 82., 30.) - 9. * sbell(lo + 84., 24.) + 7. * sbell(lo + 128., 12.) + 3. * sbell(lo + 165., 22.); return smoothstep(-.9, 3.6, al - (y + 17. * (.5 - .5 * win)) + max(0., h) * 30.) * uSeason.z; }`;
// what stands on the ground of the world: snow on its upper sides, and every town with its own tone of roofs (in whole steps of 2 in the red of the instance)
const GROUND = /* glsl */`varying float vSnow; varying vec3 vTone; ${GLSL_SNOW}
vec3 toneOf(float k){ return k < .5 ? vec3(1.) : k < 1.5 ? vec3(1.12, 1.01, .90) : k < 2.5 ? vec3(.86, .89, .95) : k < 3.5 ? vec3(1.13, 1.10, 1.04) : k < 4.5 ? vec3(.97, .86, .78) : vec3(.90, .97, .92); }
`;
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
    #ifdef GROUND
    { float k = floor(instanceColor.r * .5 + .001); vTint.r -= k * 2.; vTone = toneOf(k); }
    #endif
  #else
    vTint = uTint;
    #ifdef GROUND
    vTone = vec3(1.);
    #endif
  #endif
  #ifdef GROUND
  { float l = length(wp.xyz); vSnow = l > 90. ? snowAt(wp.xyz / l, l - 100.) : 0.; }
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
  #ifdef GROUND
  base *= mix(vTone, vec3(1.), smoothstep(.5, .9, tn)); base = mix(base, vec3(.66, .72, .82), vSnow * smoothstep(.62, .92, up) * .82 * (1. - smoothstep(.5, .9, tn)));
  #endif
  vec3 amb = mix(uGround, uSky, up) * vX.w * mix(vec3(1.), vec3(.075, .120, .255), uNight); vec3 lit = base * (amb + uSunCol * sun * .55 * (.5 + .5 * vX.w) * (1. - .95 * uNight));
  float rim = pow(1. - max(0., dot(n, v)), 3.); lit += uRim * rim * .10 * up;
  lit += uLamp * vX.y * uNight * 1.6; lit += base * uLamp * (1. - vX.w) * uNight * .5;
  gl_FragColor = vec4(lit, uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function modelMaterial(o = {}) { return new THREE.ShaderMaterial({ defines: o.ground ? { GROUND: 1 } : {}, vertexShader: (o.ground ? GROUND : '') + 'uniform vec3 uTint;\n' + vert, fragmentShader: o.ground ? 'varying float vSnow; varying vec3 vTone;\n' + frag : o.fog ? 'uniform vec3 uFog; uniform vec2 uFogR;\n' + frag.replace('gl_FragColor = vec4(lit, uFade);', 'lit = mix(lit, uFog, smoothstep(uFogR.x, uFogR.y, length(vV)) * .92); gl_FragColor = vec4(lit, uFade);') : frag, vertexColors: true, uniforms: { ...modelUniforms, uTint: { value: new THREE.Color(o.tint || '#b8402c') }, ...(o.uniforms || {}) }, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide }); }
