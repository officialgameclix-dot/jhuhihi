import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export function makePost(renderer, scene, camera, { samples = 4 } = {}) {
  const s = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples });
  const comp = new EffectComposer(renderer, rt); comp.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(s.x / 2, s.y / 2), 0.20, 0.62, 1.15); comp.addPass(bloom);
  const grade = new ShaderPass(new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uExp: { value: 1 }, uTime: { value: 0 }, uFade: { value: 0 }, uAspect: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uExp,uTime,uFade,uAspect;
      // ACES Filmic (Hill fit), same curve as three.js ACESFilmicToneMapping
      vec3 aces(vec3 c){ const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
        c*=uExp/.6; c=I*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(O*c,0.,1.); }
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; c=min(c,vec3(40.)); vec2 d=(vUv-.5)*vec2(mix(1.,uAspect,.4),1.); c*=1.-.42*smoothstep(.28,1.0,length(d));
        c=aces(c); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.06);
        c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.014; gl_FragColor=vec4(c*uFade,1.); }`,
  })); comp.addPass(grade);
  return { comp, bloom, grade };
}
