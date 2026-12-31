// The first use of a shader makes a phone stop for a tenth of a second or more while it is translated. The ones that a game needs as soon as one comes near the ground are therefore
// translated beforehand, one after the other and beside the drawing, while the title stands. Whatever is missing here still works: it is only translated later.
import * as THREE from 'three'; import { modelMaterial } from './models/material.js'; import { civil } from './models/civil.js';
export async function warm(globe, view) {
  const g = globe.gl, beside = !!g.getContext().getExtension('KHR_parallel_shader_compile'), s = globe.surface, cam = globe.view.cam, tmp = new THREE.Scene(), rest = () => new Promise(r => setTimeout(r, 60)), go = async (scene, target = null) => { if (globe.lost) return; const old = g.getRenderTarget(); g.setRenderTarget(target); const p = beside ? g.compileAsync(scene, cam) : g.compile(scene, cam); g.setRenderTarget(old); await Promise.race([p, new Promise(r => setTimeout(r, 4000))]); await rest(); };
  try {
    if (!s.pool?.length && !s.tiles.size) { s.pool = [s.batch(true, 260)]; await go(s.group); } // the ground from near by; the piece is used by the first picture that comes
    const geo = civil('boat0', { style: 'east' }), ship = new THREE.InstancedMesh(geo, modelMaterial(), 1); ship.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); tmp.add(ship); await go(tmp); tmp.remove(ship); const town = new THREE.InstancedMesh(geo, modelMaterial({ ground: 1 }), 1); town.instanceColor = ship.instanceColor; tmp.add(town); await go(tmp); tmp.remove(town); ship.dispose(); geo.dispose(); // ship.material stays alive, or else its shader would be thrown away again
    const plain = new THREE.BufferGeometry(); plain.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const soon = new THREE.Scene(), b = globe.borders; if (b) { soon.add(new THREE.Mesh(plain, b.glowMat)); await go(soon, b.rt); soon.clear(); }
    const sh = view.towns?.shore; if (sh?.prep) { sh.prep(); await go(sh.scene, sh.rt); } for (const m of [b?.mat, view.rivers.mat, view.roads.mat, view.towns?.soil?.mat]) if (m) { tmp.add(new THREE.Mesh(plain, m)); await go(tmp); tmp.clear(); } warm.kept = [ship.material, town.material];
  } catch (e) { console.warn('warm', e); }
}
