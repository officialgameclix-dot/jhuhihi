import * as THREE from 'three';
import { sunAt } from './sun.js';

/** Uniforms every material shares for the time of day, the sun shadow maps and the lifting roof. */
export const T = {
  uDay: { value: 0 }, uGold: { value: 0 }, uLamp: { value: 1 }, uAmb: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Vector3() },
  uSunM: { value: new THREE.Matrix4() }, tSunOpen: { value: null }, tSunShut: { value: null }, uLift: { value: 0 },
};
export const TIME = /* glsl */`
#ifndef TIME_U
#define TIME_U
uniform float uDay,uGold,uLamp; uniform vec3 uSunDir,uSunCol;
#endif
`;
export function attachTime(root) { root.traverse((o) => { if (o.material?.isShaderMaterial) for (const k in T) o.material.uniforms[k] ??= T[k]; }); }

/** Moves the sun; `shadow` re-renders the two shadow maps (roof on, roof lifted away). */
export class Daylight {
  constructor(renderer, scene, interior, exterior, size) {
    Object.assign(this, { renderer, scene, interior, exterior });
    const mk = () => { const d = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(size, size, { depthTexture: d }); };
    this.open = mk(); this.shut = mk(); T.tSunOpen.value = this.open.depthTexture; T.tSunShut.value = this.shut.depthTexture;
    this.cam = new THREE.OrthographicCamera(-15.5, 15.5, 11, -11, 1, 60); this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
    this.hour = null;
  }
  set(h) {
    if (h === this.hour) return; this.hour = h; const s = (this.now = sunAt(h)), up = Math.max(0, Math.min(1, (s.elevation - 0.5) / 7));
    T.uDay.value = s.day; T.uGold.value = s.gold; T.uLamp.value = s.lamps; T.uSunDir.value.set(...s.dir);
    T.uSunCol.value.set(11, 9.3 - 3.6 * s.warm, 7.2 - 5.0 * s.warm).multiplyScalar(up * (1 - 0.45 * s.warm)); T.uAmb.value.set(1.9 * s.day + 0.55 * s.gold * (1 - s.day), 1.85 * s.day + 0.26 * s.gold * (1 - s.day), 1.75 * s.day + 0.20 * s.gold * (1 - s.day));
    if (up > 0) this.shadow();
  }
  shadow() {
    const { cam, renderer: r, scene } = this; cam.position.copy(T.uSunDir.value).multiplyScalar(30); cam.up.set(0, 1, 0); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    T.uSunM.value.makeTranslation(0.5, 0.5, 0.5).scale(new THREE.Vector3(0.5, 0.5, 0.5)).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const vis = this.interior.children.map((m) => m.visible), was = this.exterior.visible; this.exterior.visible = false; scene.overrideMaterial = this.mat;
    const keep = [T.tSunOpen.value, T.tSunShut.value];
    for (const [rt, shut] of [[this.open, false], [this.shut, true]]) { this.interior.children.forEach((m) => { m.visible = m.userData.casts && (shut || !m.userData.ceil); }); r.setRenderTarget(rt); r.clear(); r.render(scene, cam); }
    r.setRenderTarget(null); scene.overrideMaterial = null; this.exterior.visible = was; this.interior.children.forEach((m, i) => { m.visible = vis[i]; }); [T.tSunOpen.value, T.tSunShut.value] = keep;
  }
}
