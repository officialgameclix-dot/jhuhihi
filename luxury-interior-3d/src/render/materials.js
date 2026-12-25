import * as THREE from 'three';
import { SKY } from './glsl.js';
import { MATS } from '../scene/matdefs.js';
import { PROBES } from '../scene/layout.js';

const v3 = (a) => new THREE.Vector3(...a);
// uniforms shared by the whole interior
import { T, TIME } from '../world/time.js';
export const G = { ...T, uCeil: { value: 1 }, uGain: { value: 1 }, uSpec: { value: 1 } };
export const probeUniforms = Object.fromEntries(Object.entries(PROBES).map(([k, p]) => [k, {
  uEnv: { value: null }, uEnv2: { value: null }, uEnvPos: { value: v3(p.pos) }, uEnvMin: { value: v3(p.min) }, uEnvMax: { value: v3(p.max) }, uEnvLod: { value: Math.log2(p.size) },
}]));

const ENV = TIME + /* glsl */`
uniform samplerCube uEnv,uEnv2; uniform vec3 uEnvPos,uEnvMin,uEnvMax; uniform float uEnvLod;
vec3 envSample(vec3 P,vec3 R,float rough){
  // parallax-corrected against the room box
  vec3 q=clamp(P,uEnvMin+.01,uEnvMax-.01); vec3 t=(mix(uEnvMin,uEnvMax,step(0.,R))-q)/(abs(R)+1e-4)*sign(R+1e-6)*1.;
  t=abs(t); float d=min(t.x,min(t.y,t.z)); vec3 D=q+R*d-uEnvPos; 
  float lod=clamp(uEnvLod-1.+2.1*log2(max(rough,.02)),0.,uEnvLod-1.5);
  vec3 a=textureLod(uEnv,D,lod).rgb*uLamp; return uDay>.004?mix(a,textureLod(uEnv2,D,lod).rgb,uDay):a;
}
vec2 envBRDF(float r,float nv){ vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04); vec4 k=r*c0+c1; float a=min(k.x*k.x,exp2(-9.28*nv))*k.x+k.y; return vec2(-1.04,1.04)*a+k.zw; }
`;
const VS = /* glsl */`
attribute vec3 aE,aF; attribute vec3 aD; varying vec3 vW,vN,vE,vD,vF; varying vec2 vUv; varying float vUp; uniform float uLift;
void main(){ vW=position; vN=normal; vUv=uv; vE=aE*aE*16.; vF=aF*aF*16.; vD=aD; vUp=0.; vec3 p=position;
  #ifdef CEIL
    // the ceiling leaves with the roof; joinery fixed to the back wall stays
    vUp=(position.z>6.2&&abs(position.x)<12.7&&(position.y<2.99||normal.y>-.5))?0.:1.; p.y+=uLift*vUp;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

const FS = /* glsl */`
precision highp float;
varying vec3 vW,vN,vE,vD,vF; varying vec2 vUv; varying float vUp; uniform vec3 uAmb; uniform float uLift; uniform mat4 uSunM; uniform highp sampler2DShadow tSunOpen,tSunShut;
uniform vec3 uTint,uEmit; uniform float uRough,uMetal,uTile,uBump,uSheen,uFlat,uCeil,uGain,uSpec; uniform sampler2D tCol,tNrm;
${ENV}
float sunShade(sampler2DShadow m,vec3 q){ float s=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-.5:.5,(i==0||i==3)?-1.:1.)*vec2(1.2,.8)/float(textureSize(m,0).x); s+=texture(m,vec3(q.xy+o,q.z)); } return s*.25; }
void main(){
  #ifdef CEIL
    if(uCeil<.999&&vUp>.5){ vec3 q=fract(vec3(gl_FragCoord.xyx)*.1031); q+=dot(q,q.yzx+33.33); float n=fract((q.x+q.y)*q.z); if(n>=uCeil) discard; }
  #endif
  vec3 Ng=normalize(vN); vec3 V=normalize(cameraPosition-vW);
  #ifdef DOUBLE
    if(dot(Ng,V)<0.) Ng=-Ng;
  #endif
  vec3 N=Ng, col=uTint; float rough=uRough;
  #ifdef TEX
    #ifdef TRI
      vec3 w=pow(abs(Ng),vec3(5.)); w/=w.x+w.y+w.z; vec3 p=vW/uTile;
      vec4 cx=texture2D(tCol,p.zy),cy=texture2D(tCol,p.xz),cz=texture2D(tCol,p.xy); vec3 c=cx.rgb*w.x+cy.rgb*w.y+cz.rgb*w.z;
      vec3 nx=texture2D(tNrm,p.zy).xyz,ny=texture2D(tNrm,p.xz).xyz,nz=texture2D(tNrm,p.xy).xyz;
      vec2 bx=(nx.xy*2.-1.)*uBump,by=(ny.xy*2.-1.)*uBump,bz=(nz.xy*2.-1.)*uBump;
      N=normalize(Ng+vec3(0.,bx.y,bx.x)*w.x+vec3(by.x,0.,by.y)*w.y+vec3(bz.x,bz.y,0.)*w.z);
      rough*=nx.z*w.x+ny.z*w.y+nz.z*w.z;
    #else
      vec2 u=vUv/uTile; vec3 c=texture2D(tCol,u).rgb; vec3 nr=texture2D(tNrm,u).xyz; rough*=nr.z;
      vec3 d1=dFdx(vW),d2=dFdy(vW); vec2 u1=dFdx(vUv),u2=dFdy(vUv); vec3 a=cross(d2,Ng),b=cross(Ng,d1);
      vec3 T=a*u1.x+b*u2.x,B=a*u1.y+b*u2.y; float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
      N=normalize(Ng+(T*im*(nr.x*2.-1.)+B*im*(nr.y*2.-1.))*uBump);
    #endif
    col*=c*c;
  #endif
  #ifdef EMIT
    vec3 o=uEmit;
    #ifdef TEX
      o*=.62+.38*col.r*1.3; o*=.75+.25*max(0.,dot(Ng,V));
    #endif
    gl_FragColor=vec4(o*uGain*uLamp,1.); return;
  #endif
  rough=clamp(rough,.03,1.);
  vec3 E=vE*uLamp;
  #ifdef FLAT
    E=vec3(1.,.84,.68)*uFlat*3.;
  #endif
  // wall ends hidden behind joinery bake black; lift them once the ceiling is cut away and they show
  if(vW.y>.05) E=max(E,vec3(1.,.84,.68)*.34*uLamp*max(1.-uCeil,clamp(uLift/14.,0.,1.)));
  // re-light surface relief with the baked dominant direction
  float dl=length(vD); if(dl>.02){ vec3 L=vD/dl; float g=max(dot(Ng,L),.22), m=max(dot(N,L),0.); E*=clamp(mix(1.,m/g,min(dl,1.)*.85),.12,1.75); }
  #ifdef FLAT
    E+=vec3(1.7,1.55,1.35)*uDay;
  #else
    E+=vF*uAmb;
  #endif
  if(uSunCol.x>0.){ float ns=dot(N,uSunDir);
    #ifdef DOUBLE
      ns=ns>0.?ns:-ns*.4;
    #endif
    if(ns>0.){ vec4 q=uSunM*vec4(vW+Ng*.02,1.); q.z-=.0006; float op=max(1.-uCeil,clamp(uLift/14.,0.,1.)), a=op>.001?sunShade(tSunOpen,q.xyz):0., b=op<.999?sunShade(tSunShut,q.xyz):0.; E+=uSunCol*ns*mix(b,a,op); } }
  float nv=clamp(dot(N,V),.02,1.); float le=dot(E,vec3(.2126,.7152,.0722));
  vec3 F0=mix(vec3(.04),col,uMetal); vec2 ab=envBRDF(rough,nv);
  vec3 R=reflect(-V,N); R=normalize(mix(R,N,rough*rough*.5));
  float occ=mix(1.,clamp(le*1.6,.08,1.),.85*smoothstep(.02,.25,rough));
  vec3 spec=envSample(vW,R,rough)*(F0*ab.x+ab.y)*occ*uSpec;
  vec3 dif=col*(1.-uMetal)*E/3.14159265;
  dif+=uSheen*col*E/3.14159265*pow(1.-nv,2.5);
  gl_FragColor=vec4(min((dif+spec)*uGain,vec3(24.)),1.);
}`;

export function makeMaterials(tex) {
  const cache = new Map(), blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
  return (mat, probe, layer) => {
    const key = `${mat}|${probe}|${layer}`; if (cache.has(key)) return cache.get(key);
    const d = MATS[mat]; let m;
    if (d.glass) m = glassMaterial(probe, { base: 0.045 });
    else {
      const defines = {}; if (layer === 'ceil') defines.CEIL = 1; if (d.tex) defines.TEX = 1; if (d.tri) defines.TRI = 1; if (d.double) defines.DOUBLE = 1; if (d.emit) defines.EMIT = 1; if (d.flat) defines.FLAT = 1;
      const t = d.tex && tex[d.tex];
      m = new THREE.ShaderMaterial({
        defines, vertexShader: VS, fragmentShader: FS, side: d.double ? THREE.DoubleSide : THREE.FrontSide,
        uniforms: { ...G, ...probeUniforms[probe], uTint: { value: v3(d.tint || [1, 1, 1]) }, uEmit: { value: v3((d.emit || [0, 0, 0]).map((v) => v * (d.power || 1))) }, uRough: { value: d.rough ?? 0.8 }, uMetal: { value: d.metal || 0 },
          uTile: { value: d.tile || 1 }, uBump: { value: d.bump || 0 }, uSheen: { value: d.sheen || 0 }, uFlat: { value: d.flat || 0 }, tCol: { value: t ? t.color : blank }, tNrm: { value: t ? t.nrm : blank } },
      });
    }
    m.name = key; cache.set(key, m); return m;
  };
}

/** Architectural glazing: interior reflections seen from inside, sky from outside. */
export function glassMaterial(probe, { base = 0.02, exterior = false } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    defines: exterior ? { EXT: 1 } : {},
    uniforms: { ...G, ...probeUniforms[probe], uBase: { value: base } },
    vertexShader: `varying vec3 vW,vN; void main(){ vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vW,vN; uniform float uBase,uGain; ${ENV} ${SKY}
      void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float s=dot(N,V); bool outside=s>0.; if(s<0.){N=-N;s=-s;}
        float F=.04+.96*pow(clamp(1.-s,0.,1.),5.); F=min(1.,F*1.7); vec3 R=reflect(-V,N); vec3 c;
        #ifdef EXT
          if(outside) c=skyGrad(vec3(R.x,abs(R.y),R.z))*.9; else c=envSample(vW,R,.02)*uGain*.8;
          float a=F*.9+uBase; gl_FragColor=vec4(c*F,a*(outside?1.:.85));
        #else
          c=envSample(vW,R,.05)*uGain; gl_FragColor=vec4(c*F+vec3(.010,.012,.011),F*.7+uBase);
        #endif
      }`,
  });
}
