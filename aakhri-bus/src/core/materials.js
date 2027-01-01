// THE SURFACE OF THE UNKNOWN — scanned PBR surfaces (Poly Haven, CC0), box-projected in object space so nothing needs hand-made UVs.
import * as THREE from 'three';
const L=new THREE.TextureLoader();const cache={};export const pending=[];export const G={time:{value:0}};
export function tex(file,srgb=false,aniso=8){const k=file+srgb;if(cache[k])return cache[k];let ok;pending.push(new Promise((r,j)=>{ok=[r,j]}));const t=L.load('assets/tex/'+file,()=>ok[0](),undefined,()=>ok[1](Error('missing texture '+file)));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return cache[k]=t}
export const set=(id,nd)=>({d:nd?null:tex(id+'_diff_1k.jpg',true),n:tex(id+'_nor_gl_1k.jpg'),a:tex(id+'_arm_1k.jpg')});
export const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.07+7.1)*.27+vn(p*4.3+3.3)*.15+vn(p*8.9)*.08;}`;
export const FRAME=`vec3 bump3(vec3 N,vec2 uv,vec3 m,float k){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a=dFdx(uv),b=dFdy(uv);vec3 q1p=cross(q1,N),q0p=cross(N,q0);vec3 T=q1p*a.x+q0p*b.x,B=q1p*a.y+q0p*b.y;float d=max(dot(T,T),dot(B,B));float s=d==0.?0.:inversesqrt(d);m.xy*=k;return normalize(T*(m.x*s)+B*(m.y*s)+N*m.z);}`;
// opt: {scale (tiles per metre), tint, rough:[mul,add], metal, nk (normal strength), dirt, glsl (extra surface code), u (uniforms), head, back (light through cloth or leaf)}
let uid=0;
export function boxMat(id,opt={}){const S=set(id,opt.nodiff);const {scale=1,tint=[1,1,1],rough=[1,0],nk=1,glsl='',u={},head='',metal=null,ao=1,nodiff=false,vary=.25,...rest}=opt;const m=new THREE.MeshStandardMaterial({roughness:1,metalness:metal??0,...rest});const key='box'+(uid++);m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...(S.d?{bD:{value:S.d}}:{}),bN:{value:S.n},bA:{value:S.a},uT:G.time},u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vON,vWP;').replace('#include <begin_vertex>',`#include <begin_vertex>
   vOP=position;vON=normal;vec3 iO=vec3(0.);
   #ifdef USE_INSTANCING
    iO=vec3(instanceMatrix[3][0]*1.37,instanceMatrix[3][1],instanceMatrix[3][2]*.73);vOP+=iO;
   #endif
   vWP=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vOP,vON,vWP;uniform sampler2D ${S.d?'bD,':''}bN,bA;uniform float uT;${NOISE}${head}`).replace('#include <normal_pars_fragment>','#include <normal_pars_fragment>\n'+FRAME)
  .replace('#include <map_fragment>',`vec3 P=vOP,ON=normalize(vON);vec3 aN=abs(ON);vec2 bu=aN.x>aN.y&&aN.x>aN.z?P.zy*vec2(ON.x>0.?-1.:1.,1.):aN.y>aN.z?P.xz*vec2(1.,-1.):P.xy*vec2(ON.z>0.?1.:-1.,1.);bu*=${scale.toFixed(3)};
   vec3 dX=dFdx(vOP)*${scale.toFixed(3)},dY=dFdy(vOP)*${scale.toFixed(3)};vec2 gx=aN.x>aN.y&&aN.x>aN.z?dX.zy:aN.y>aN.z?dX.xz:dX.xy,gy=aN.x>aN.y&&aN.x>aN.z?dY.zy:aN.y>aN.z?dY.xz:dY.xy;
   vec3 col=${nodiff?'vec3(.5)':'textureGrad(bD,bu,gx,gy).rgb'}*vec3(${tint.join(',')});vec3 arm=textureGrad(bA,bu,gx,gy).rgb;vec3 nT=textureGrad(bN,bu,gx,gy).xyz*2.-1.;float nK=${nk.toFixed(3)};
   col*=mix(1.,arm.r,${ao.toFixed(2)});float rgh=clamp(arm.g*${rough[0].toFixed(3)}+${rough[1].toFixed(3)},.04,1.);float met=${metal===null?'arm.b':metal.toFixed(2)};
   col*=1.-${vary.toFixed(2)}*(fb(P*.9)-.35);vec3 emi=vec3(0.);\n${glsl}\n diffuseColor.rgb*=col;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>','float metalnessFactor=met;')
  .replace('#include <normal_fragment_maps>','normal=bump3(normal,bu,nT,nK);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=emi;');m.userData.s=s};return m}
// flat painted material with cheap procedural dirt (rubber, plastic, lamp housings)
export const plain=(c,r=.6,mt=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt,...o});
// diffuse light that passes round an edge: skin, leaves, thin cloth
export function wrapLight(s,expr){const k='reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );';const c=THREE.ShaderChunk.lights_physical_pars_fragment;if(!c.includes(k))throw Error('three.js lighting chunk changed');s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',c.replace(k,`{float nl=dot(geometryNormal,directLight.direction);reflectedLight.directDiffuse+=(${expr})*directLight.color*RECIPROCAL_PI*material.diffuseContribution;}`))}
export function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
