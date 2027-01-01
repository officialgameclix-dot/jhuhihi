// THE ENTITY BENEATH — two reusable systems, independent of this story:
//  Presence: one number (k, 0–1) at one place. Everything that reacts to the supernatural reads it, so the signs always arrive together:
//            foliage falls still, water shivers, fog gathers and drifts against the wind, flames and windows gutter, flowers turn.
//  Entity:   gives any rig five ways to exist — silhouette, reflection, shadow, water, face — through one shared shader patch.
import * as THREE from 'three';import {G} from './textures.js';import {vnoise,clamp} from './noise.js';
export class Presence{
 constructor(){this.k=0;this.age=0;this.r=14;this.pos=new THREE.Vector3()}
 // call every frame of a shot; age = seconds since it began to gather (keeps every frame a pure function of time)
 set(k,x,y,z,r=14,age=0){this.k=clamp(k);this.pos.set(x,y,z);this.r=r;this.age=Math.max(0,age)}
 clear(){this.set(0,0,0,0)}
 // a flame near it does not go out; it cowers
 flame(t,far=1){if(!this.k)return 1;const n=vnoise(t*9,3,17),d=vnoise(t*2.3,8,5);return 1-this.k*far*(.20+.42*Math.max(0,n-.45)*1.8*d*1.6)}
 apply(post,lake,flowers){G.omen.value.set(this.pos.x,this.pos.y,this.pos.z,this.k);G.omenR.value=this.r;const V=post.uV;V.om.value.copy(G.omen.value);V.omR.value=this.r;V.omP.value=this.k*this.age;lake.u.uOm.value.copy(G.omen.value);lake.u.uOmR.value=this.r;
  for(const f of flowers){if(!f.visible)continue;f.userData.q??=f.quaternion.clone();f.quaternion.copy(f.userData.q);if(!this.k)continue;const d=this.pos.clone().sub(f.position);d.y=Math.max(d.y,0)+.35*d.length();d.normalize();const up=new THREE.Vector3(0,1,0).applyQuaternion(f.quaternion);const q=new THREE.Quaternion().setFromUnitVectors(up,d);f.quaternion.premultiply(new THREE.Quaternion().slerp(q,.42*this.k))}}}
const PATCH=(m,u)=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEP;uniform float eWarp,eT;').replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 e=(modelMatrix*vec4(transformed,1.)).xyz;float q=eWarp*(.35+.65*smoothstep(1.7,.0,e.y));transformed.x+=q*(sin(e.y*7.+eT*1.3)+.5*sin(e.y*19.-eT*2.1));transformed.z+=q*.6*sin(e.y*11.+eT*1.7);vEP=(modelMatrix*vec4(transformed,1.)).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vEP;uniform float eGone,eDark,eT;float eh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
   float en(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 o=vec2(0,1);return mix(mix(mix(eh(i),eh(i+o.yxx),f.x),mix(eh(i+o.xyx),eh(i+o.yyx),f.x),f.y),mix(mix(eh(i+o.xxy),eh(i+o.yxy),f.x),mix(eh(i+o.xyy),eh(i+1.),f.x),f.y),f.z);}`)
  .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   if(eGone>.001){vec3 q=vEP*vec3(5.,2.6,5.)-vec3(0.,eT*.35,0.);float a=en(q)*.6+en(q*3.1)*.28+eh(vec3(gl_FragCoord.xy,1.))*.12;if(eGone>.999||a<eGone)discard;}`)
  .replace('#include <opaque_fragment>','outgoingLight*=1.-eDark;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'entity'+key()};
export class Entity{
 constructor(rig,{tall=1.16}={}){this.rig=rig;this.tall=tall;this.u={eGone:{value:0},eDark:{value:0},eWarp:{value:0},eT:G.time};const done=new Set();rig.traverse(o=>{if(o.isMesh&&!done.has(o.material)){done.add(o.material);PATCH(o.material,this.u)}})}
 reset(){this.u.eGone.value=this.u.eDark.value=this.u.eWarp.value=0}
 // k: how much of it is there. The body keeps casting a shadow even when none of it is drawn.
 show(W,mode,k,[x,y,z],ry=0){const r=this.rig,u=this.u;r.visible=mode!=='reflection'&&k>0;r.position.set(x,y,z);r.rotation.set(0,ry,0);r.scale.set(1,1,1);this.reset();
  if(mode==='silhouette'){r.reveal(0);r.scale.set(.96,this.tall,.96);u.eGone.value=1-k;u.eDark.value=.93;u.eWarp.value=.010+.03*(1-k)}
  else if(mode==='reflection'){r.scale.setScalar(1.05);u.eGone.value=1-k;u.eWarp.value=.006;if(k>0&&!W.reflOnly.includes(r))W.reflOnly.push(r);if(k<=0)W.reflOnly=W.reflOnly.filter(o=>o!==r)}
  else if(mode==='shadow')u.eGone.value=1;return r}}
