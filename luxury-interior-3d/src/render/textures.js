import * as THREE from 'three';
import { NOISE, TEX } from './glsl.js';

const SIZE = { planks: 2048, wood: 1024, marble: 2048, travertine: 1024, tiles: 1024, art0: 1024, art1: 1024 };
const vs = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

/** Paints every PBR texture on the GPU: colour (gamma 2) and normal.xy / roughness / height. */
export function makeTextures(renderer, low = false) {
  const cam = new THREE.Camera(), scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false; scene.add(quad);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), out = {};
  const run = (frag, size, uniforms = {}) => {
    const rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso });
    quad.material = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: frag, uniforms, depthTest: false });
    renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); quad.material.dispose();
    return rt.texture;
  };
  for (const [name, src] of Object.entries(TEX)) {
    const size = (SIZE[name] || 512) / (low ? 2 : 1), head = `precision highp float; varying vec2 vUv; ${NOISE} ${src}`;
    const e = (1 / size).toFixed(7), k = (size / 512 * 2.0).toFixed(3);
    out[name] = {
      color: run(`${head} void main(){ vec3 c; float h,r; surf(vUv,c,h,r); gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),h); }`, size),
      nrm: run(`${head} void main(){ vec3 c; float h,r,a,b,q; surf(vUv,c,h,r); surf(vUv+vec2(${e},0.),c,a,q); surf(vUv+vec2(0.,${e}),c,b,q);
        vec2 g=vec2(h-a,h-b)*${k}; vec3 n=normalize(vec3(g,1.)); gl_FragColor=vec4(n.xy*.5+.5,r,h); }`, size),
    };
  }
  // tiling ripple field for the ocean: height gradient at two octave bands
  out.waves = run(`precision highp float; varying vec2 vUv; ${NOISE}
    float H(vec2 p){ float a=fbm(p*vec2(9.,7.)+1.5*fbm(p*5.,vec2(5.),3),vec2(9.,7.),6); float b=1.-abs(2.*fbm(p*vec2(14.,18.),vec2(14.,18.),5)-1.); return a*.65+b*b*.35; }
    void main(){ float e=1./512.; float h=H(vUv); vec2 g=vec2(H(vUv+vec2(e,0.))-h,H(vUv+vec2(0.,e))-h)*18.; gl_FragColor=vec4(clamp(g*.5+.5,0.,1.),h,1.); }`, 512);
  return out;
}
