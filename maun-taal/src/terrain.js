// ANCIENT CURSED LANDSCAPES — eroded height field, displaced on the GPU through a displacement map.
import * as THREE from 'three';import {fbm,ridged,vnoise,smooth,lerp,clamp,rng} from './noise.js';
export const HOUSES=[ // x,z,rotY,w,d,floors
 [-15,-45,.12,8,5,2],[-3.5,-47,-.05,7,5,2],[8.5,-45.5,-.14,8.5,5,2],[-19,-56,.2,7,4.6,2],[-8,-57.5,.05,8,5,2],[4.5,-58,-.04,7,5,2],[17,-56,-.25,7.5,5,2],[-12,-69,.1,7.5,5,2],[1,-70.5,0,8.5,5,2],[13,-69,-.15,7,4.6,2]];
export const TEMPLE={x:27,z:-30,r:7};
const shoreR=(x,z)=>{const a=Math.atan2(z,x);return 35+3.2*Math.sin(a*3+.7)+2.2*Math.sin(a*5+2)+2.5*(fbm(x*.06,z*.06,3,5)-.5)};
export const shore=(x,z)=>Math.hypot(x*.88,z)-shoreR(x,z);
function raw(x,z){const d=shore(x,z);const n=fbm(x*.09,z*.09,5,11)-.5;const n2=fbm(x*.5,z*.5,4,23)-.5;
 if(d<0)return Math.max(-7,d*.32+n*.8*smooth(0,-6,d))+n2*.18;
 let h=.05+d*.16+n*1.3*smooth(0,8,d)+n2*.28*smooth(0,3,d);
 const north=smooth(-20,-45,z)*smooth(60,22,Math.abs(x));h=lerp(h,.4+Math.max(0,d-5)*.42+n*.9,north);
 h+=.0045*Math.max(0,d-14)**2*(1-.55*north)*smooth(400,60,d);return h}
const hb=HOUSES.map(([x,z,r])=>raw(x,z)+.35);const tb=2.1;
export function groundH(x,z){let h=raw(x,z);if(Math.abs(x)<60&&z<-20&&z>-95){HOUSES.forEach(([hx,hz,,w],i)=>{const d=Math.hypot(x-hx,(z-hz)*1.1);const k=smooth(8.5,5,d);if(k>0)h=lerp(h,hb[i]-.35,k)});}
 {const d=Math.hypot(x-TEMPLE.x,z-TEMPLE.z);const k=smooth(TEMPLE.r+6,TEMPLE.r,d);if(k>0)h=lerp(h,tb,k)}return h}
export const houseBase=i=>hb[i]-.35;export const templeBase=tb;
function farH(x,z){const r=Math.hypot(x,z);const base=groundH(x*Math.min(1,118/r),z*Math.min(1,118/r));const a=Math.atan2(x,-z);
 const k=smooth(95,900,r);const rg=ridged(x*.0011+3.1,z*.0011+7.7,8,3);const rg2=ridged(x*.0042,z*.0042,5,9);
 let m=60*smooth(110,420,r)*(.35+rg2)+k*(150+430*rg)*(1-.72*Math.exp(-((a/.34)**2))*smooth(1900,700,r));
 const pk=(px,pz,ph,pw)=>{const d=Math.hypot(x-px,z-pz);return ph*Math.max(0,1-d/pw)**1.15*(.62+.5*rg)};
 m+=pk(150,-2300,560,1250)+pk(-560,-2500,400,1000)+pk(760,-2100,360,900);return lerp(base,base*.4+m,smooth(105,190,r))-3.5*smooth(118,100,r)}
function erode(H,n,drops,seed){const R=rng(seed);for(let k=0;k<drops;k++){let x=R()*(n-3)+1,y=R()*(n-3)+1,dx=0,dy=0,v=1,w=1,s=0;for(let i=0;i<42;i++){const X=x|0,Y=y|0,u=x-X,t=y-Y,o=Y*n+X;const a=H[o],b=H[o+1],c=H[o+n],d=H[o+n+1];const gx=(b-a)*(1-t)+(d-c)*t,gy=(c-a)*(1-u)+(d-b)*u;const h=a*(1-u)*(1-t)+b*u*(1-t)+c*(1-u)*t+d*u*t;
  dx=dx*.08-gx*.92;dy=dy*.08-gy*.92;const l=Math.hypot(dx,dy);if(l<1e-6)break;dx/=l;dy/=l;const nx=x+dx,ny=y+dy;if(nx<1||ny<1||nx>n-2||ny>n-2)break;const NX=nx|0,NY=ny|0,p=NY*n+NX,uu=nx-NX,tt=ny-NY;const h2=H[p]*(1-uu)*(1-tt)+H[p+1]*uu*(1-tt)+H[p+n]*(1-uu)*tt+H[p+n+1]*uu*tt;const dh=h2-h;
  const cap=Math.max(-dh,.02)*v*w*5;if(s>cap||dh>0){const q=dh>0?Math.min(dh,s):(s-cap)*.3;s-=q;H[o]+=q*(1-u)*(1-t);H[o+1]+=q*u*(1-t);H[o+n]+=q*(1-u)*t;H[o+n+1]+=q*u*t}else{const q=Math.min((cap-s)*.3,-dh);s+=q;H[o]-=q*(1-u)*(1-t);H[o+1]-=q*u*(1-t);H[o+n]-=q*(1-u)*t;H[o+n+1]-=q*u*t}
  v=Math.sqrt(Math.max(0,v*v-dh*.25));w*=.97;x=nx;y=ny}}}
function field(size,n,f,er){const H=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)H[j*n+i]=f((i/(n-1)-.5)*size,(j/(n-1)-.5)*size);if(er)er(H,n);
 const D=new Float32Array(n*n*4),s=size/(n-1);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=j*n+i,l=H[j*n+Math.max(0,i-1)],r=H[j*n+Math.min(n-1,i+1)],u=H[Math.max(0,j-1)*n+i],d=H[Math.min(n-1,j+1)*n+i];const nx=(l-r)/(2*s),nz=(u-d)/(2*s),L=Math.hypot(nx,1,nz);D[o*4]=H[o];D[o*4+1]=nx/L;D[o*4+2]=nz/L;D[o*4+3]=1}
 const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t}
function mat(T,tex,size,far,G){const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0,displacementMap:T,displacementScale:1});m.customProgramCacheKey=()=>'terr'+far;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uH:{value:T},rA:{value:tex.rock.a},rN:{value:tex.rock.n},mA:{value:tex.moss.a},mN:{value:tex.moss.n},sA:{value:tex.soil.a},sN:{value:tex.soil.n},uA2:{value:tex.mud.a},uN2:{value:tex.mud.n},uWet:G.wet});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec2 vHU;').replace('#include <displacementmap_vertex>','vHU=uv;transformed.y+=texture2D(displacementMap,uv).x;vWP=(modelMatrix*vec4(transformed,1.)).xyz;').replace('#include <beginnormal_vertex>','vec4 hN=texture2D(displacementMap,uv);vec3 objectNormal=normalize(vec3(hN.y,sqrt(max(.01,1.-hN.y*hN.y-hN.z*hN.z)),hN.z));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vWP;varying vec2 vHU;uniform sampler2D uH,rA,rN,mA,mN,sA,sN,uA2,uN2;uniform float uWet;vec3 sfN;float sfR;
   float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
   vec3 dN(sampler2D N,vec2 p){vec2 q=texture2D(N,p).xy*2.-1.;return vec3(q.x,0.,q.y);}`)
  .replace('#include <map_fragment>',`{vec4 H=texture2D(uH,vHU);vec3 g=normalize(vec3(H.y,sqrt(max(.01,1.-H.y*H.y-H.z*H.z)),H.z));vec2 p=vWP.xz;float slope=1.-g.y;
   ${far?`vec2 q=p*.011;vec3 w=pow(abs(g),vec3(4.));w/=w.x+w.y+w.z;vec4 R=texture2D(rA,vWP.zy*.011)*w.x+texture2D(rA,q)*w.y+texture2D(rA,vWP.xy*.011)*w.z;vec4 R2=texture2D(rA,vWP.xy*.05+vWP.zz*.02);
    vec3 rock=R.rgb*R.rgb*(.55+.9*R2.a)*vec3(.95,.93,.95);vec3 fo=vec3(.012,.019,.013)*(.5+1.2*texture2D(mA,p*.03).a);float line=vWP.y+90.*(vn(p*.006)-.5)+60.*(R.a-.5);
    float fk=smoothstep(.62,.36,slope)*smoothstep(330.,210.,line);diffuseColor.rgb=mix(rock,fo,fk);float sn=smoothstep(250.,390.,line)*smoothstep(.66,.38,slope+.35*(R.a-.5));sn=max(sn,smoothstep(480.,620.,line)*smoothstep(.8,.55,slope));sn*=mix(.35,1.,smoothstep(.30,.62,vn(vec2(p.x*.021+vWP.y*.012,vWP.y*.03))+.5*(R2.a-.5)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.79,.87),sn);
    sfN=normalize(g+(dN(rN,q)+.8*dN(rN,p*.06))*(.75-.5*sn));sfR=mix(.95,.6,sn);`
   :`float n1=vn(p*.22),n2=vn(p*.9+7.);vec4 S=texture2D(sA,p*.31),S2=texture2D(sA,p*.083+.3),M=texture2D(mA,p*.36);vec3 w=pow(abs(g),vec3(4.));w/=w.x+w.y+w.z;vec4 R=texture2D(rA,vWP.zy*.2)*w.x+texture2D(rA,p*.2)*w.y+texture2D(rA,vWP.xy*.2)*w.z;
    vec3 so=S.rgb*S.rgb*(.6+.8*S2.a);float mk=smoothstep(.38,.62,n1*.55+n2*.25+M.a*.35-.08);float rk=smoothstep(.2,.38,slope+.16*(R.a-.5));
    vec3 c=mix(so,M.rgb*M.rgb,mk);vec3 N=mix(dN(sN,p*.31),dN(mN,p*.36),mk)*.9;c=mix(c,R.rgb*R.rgb*.5*(.5+n1),rk*.9);N=mix(N,dN(rN,p*.2)*1.1,rk);sfR=mix(mix(.95,.97,mk),.85,rk);
    float mu=smoothstep(1.15,.25,vWP.y+.9*(n1-.5)+.3*(S.a-.5))*(1.-rk)*(1.-.55*mk);{vec4 Mu=texture2D(uA2,p*.27),Mn=texture2D(uN2,p*.27);c=mix(c,Mu.rgb*Mu.rgb*(.7+.6*n2),mu);N=mix(N,dN(uN2,p*.27)*1.2,mu);sfR=mix(sfR,Mn.b,mu);}
    float wl=smoothstep(.55,.0,vWP.y+.18*(S.a-.5));c*=mix(1.,.36,wl);sfR=mix(sfR,.32,wl*.85);diffuseColor.rgb=c;sfN=normalize(g+N);`}
   }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(sfR*(1.-.3*uWet*(1.-sfR*.5)),.12,1.);').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(sfN,0.)).xyz);vec3 nonPerturbedNormal=normal;').replace('#include <normal_fragment_maps>','');
 };return m}
const depthMat=(T,Cls)=>{const m=new Cls({});m.onBeforeCompile=s=>{s.uniforms.uH={value:T};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D uH;').replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=texture2D(uH,uv).x;')};return m};
export function buildTerrain(tex,G){const g=new THREE.Group();const plane=(s,n)=>{const p=new THREE.PlaneGeometry(s,s,n,n);p.rotateX(-Math.PI/2);p.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.attributes.position.count*2),2));for(let i=0;i<p.attributes.position.count;i++)p.attributes.uv.setXY(i,p.attributes.position.getX(i)/s+.5,p.attributes.position.getZ(i)/s+.5);return p};
 const nT=field(240,1024,groundH),near=new THREE.Mesh(plane(240,420),mat(nT,tex,240,false,G));near.receiveShadow=true;near.castShadow=false;near.frustumCulled=false;
 const fT=field(7000,768,farH,(H,n)=>{const c=H.slice();for(let i=0;i<H.length;i++)H[i]/=9.1;erode(H,n,120000,4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=j*n+i,r=Math.hypot((i/(n-1)-.5)*7000,(j/(n-1)-.5)*7000);H[o]=lerp(c[o],lerp(c[o],H[o]*9.1,.14)+34*(ridged(i*.045,j*.045,5,12)-.5)*smooth(300,900,r),smooth(180,420,r))}});
 const far=new THREE.Mesh(plane(7000,560),mat(fT,tex,7000,true,G));far.frustumCulled=false;g.add(near,far);g.near=near;g.far=far;return g}
