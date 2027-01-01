// THE SURFACE OF THE UNKNOWN — every surface is baked procedurally on the GPU: albedo + (normal.xy, roughness, height).
import * as THREE from 'three';
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n*17.7+3.1));}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define W(o) h21(mod(i+o,per))
 return mix(mix(W(vec2(0,0)),W(vec2(1,0)),f.x),mix(W(vec2(0,1)),W(vec2(1,1)),f.x),f.y);}
float fbm(vec2 u,float f,int o){float a=.5,t=0.,n=0.;for(int i=0;i<o;i++){t+=a*vn(u*f+0.,f);n+=a;a*=.5;f*=2.;}return t/n;}
float ridge(vec2 u,float f,int o){float a=.5,t=0.,n=0.;for(int i=0;i<o;i++){float v=1.-abs(2.*vn(u*f,f)-1.);t+=a*v*v;n+=a;a*=.5;f*=2.;}return t/n;}
vec3 vor(vec2 u,float f,float j){vec2 p=u*f,i=floor(p),q=fract(p);float a=9.,b=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=mod(i+g,f);vec2 r=g+.5+(h22(c)-.5)*j-q;float d=dot(r,r);if(d<a){b=a;a=d;id=h21(c+7.);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`;
// each returns vec4(albedo, height) and writes rough
const S={
 rock:`vec2 w=u+.05*vec2(fbm(u,5.,4),fbm(u.yx,5.,4));float r=ridge(w,3.,7);float c=smoothstep(.0,.09,vor(w,6.,.9).y-vor(w,6.,.9).x);
  float g=fbm(u,24.,5);h=r*.55+c*.18+g*.27;col=mix(vec3(.10,.095,.09),vec3(.30,.285,.26),h);col=mix(col,vec3(.22,.17,.12),.45*smoothstep(.5,.7,fbm(u,4.,4)));
  float l=smoothstep(.62,.7,fbm(u+.3,9.,6));col=mix(col,vec3(.36,.37,.31),l*.5);ro=.82-.15*g;`,
 moss:`float b=fbm(u,8.,6);float f=fbm(u,64.,4);vec3 v=vor(u,40.,1.);h=b*.5+f*.3+(1.-v.x)*.3;col=mix(vec3(.022,.032,.010),vec3(.095,.125,.032),h*h*1.5);col=mix(col,vec3(.14,.11,.04),.5*smoothstep(.55,.75,fbm(u+.7,6.,5)));ro=.95;`,
 soil:`float b=fbm(u,5.,7);vec3 v=vor(u,28.,1.);float p=smoothstep(.42,.2,v.x)*step(.55,v.z);
  float n=0.;for(int k=0;k<3;k++){float a=float(k)*1.05+.4;vec2 q=mat2(1,float(k)-1.,-float(k)+1.,1)*u;n=max(n,smoothstep(.86,.97,1.-abs(2.*vn(q*vec2(90.,10.),90.)-1.)));}
  h=b*.6+p*.35+n*.16;col=mix(vec3(.035,.024,.016),vec3(.13,.095,.062),b);col=mix(col,vec3(.17,.155,.135)*(.6+.6*v.z),p);col=mix(col,vec3(.18,.105,.05),n*.55);ro=.93-.12*p;`,
 bark:`vec2 q=vec2(u.x+.03*fbm(u,6.,4),u.y);float r=1.-abs(2.*vn(q*vec2(14.,3.)+vec2(0.,0.),14.)-1.);float f=fbm(q*vec2(1.,.25),32.,5);h=pow(r,.7)*.7+f*.3;col=mix(vec3(.022,.017,.013),vec3(.16,.125,.095),h);col=mix(col,vec3(.07,.09,.035),.6*smoothstep(.55,.7,fbm(u+.2,5.,5)));ro=.93;`,
 wood:`float x=u.x*6.;float id=floor(x);float e=smoothstep(.0,.03,fract(x))*smoothstep(1.,.97,fract(x));vec2 q=vec2(u.x*1.,u.y*.12)+h21(vec2(id,3.))*7.;float g=fbm(fract(q),48.,5);float k=fbm(u,4.,5);
  h=e*(.55+.45*g);col=mix(vec3(.030,.019,.012),vec3(.19,.125,.075),g*.75+.25*h21(vec2(id,9.)))*(.35+.65*e);col=mix(col,vec3(.16,.15,.135)*g*1.5,.45*k);ro=.86-.1*g;`,
 stone:`float ry=u.y*18.;ry+=.35*(vn(vec2(u.x*6.,floor(ry)),6.)-.5);float row=floor(ry);float rx=u.x*(4.+floor(h21(vec2(mod(row,18.),1.))*3.))+h21(vec2(mod(row,18.),2.))*7.;float ci=floor(rx);vec2 f=vec2(fract(rx),fract(ry));float id=h21(vec2(ci,mod(row,18.)));
  float ed=min(min(f.x,1.-f.x)*4.,min(f.y,1.-f.y)*1.6);float n=fbm(u,20.,6);float s=smoothstep(.04,.34,ed+.22*(n-.5));h=s*(.62+.3*id)+n*.16*s;
  col=mix(vec3(.13,.118,.10),vec3(.31,.285,.245),id*.6+n*.5);col=mix(col,vec3(.24,.17,.11),.5*step(.7,id));col*=mix(.16,1.,s);col=mix(col,vec3(.06,.075,.028),.75*smoothstep(.52,.68,fbm(u+.4,5.,6)));ro=.9-.1*id;`,
 plaster:`float n=fbm(u,6.,7);vec2 cu=u+.05*fbm(u,8.,5);vec3 cv=vor(cu,9.,1.);float c=cv.y-cv.x;float m=smoothstep(.45,.62,fbm(u+.27,4.,5));float cr=mix(1.,smoothstep(.0,.018,c),m);float g=fbm(u,70.,4);h=.6*n+.12*cr+.16*g;col=mix(vec3(.20,.065,.032),vec3(.33,.125,.062),n);col*=mix(.6,1.,cr);col=mix(col,vec3(.40,.31,.22),.55*smoothstep(.60,.66,fbm(u+.61,5.,7)));col=mix(col,vec3(.10,.06,.04),.75*smoothstep(.52,.74,fbm(u+.13,3.,6)));col*=.8+.4*g;ro=.92;`,
 cloth:`vec2 p=u*96.;float a=abs(sin(p.x*3.14159)),b=abs(sin(p.y*3.14159));float ck=step(.5,fract((floor(p.x)+floor(p.y))*.5));h=mix(a,b,ck)*.7+.5*fbm(u,40.,4);col=vec3(.5+.5*h)*(.75+.5*fbm(u,6.,5));ro=.95;`,
 slate:`float n=ridge(u*vec2(1.,1.),3.,7);float g=fbm(u,30.,5);h=.5*n+.5*g;col=mix(vec3(.055,.058,.062),vec3(.19,.19,.19),h);col=mix(col,vec3(.075,.085,.035),.7*smoothstep(.54,.66,fbm(u+.6,6.,6)));col=mix(col,vec3(.27,.26,.21),.35*smoothstep(.6,.68,fbm(u+.1,12.,5)));ro=.62+.25*g;`,
 mud:`float n=fbm(u,5.,6);float f=fbm(u,22.,5);vec3 v=vor(u,13.,1.);float pr=smoothstep(.30,.12,v.x)*step(.62,v.z);h=.5*n+.3*f-.3*pr+.25;col=mix(vec3(.030,.022,.015),vec3(.088,.066,.045),n*.6+f*.4);col=mix(col,vec3(.12,.10,.075),.5*smoothstep(.55,.7,fbm(u+.2,3.,6)));float pool=smoothstep(.46,.30,n+.25*f-.1*pr);ro=mix(.62,.14,pool);`,
 concrete:`float n=fbm(u,5.,7);float g=fbm(u,60.,4);vec2 cu=u+.04*fbm(u,10.,5);vec3 a=vor(cu,4.,1.),b=vor(cu+.3,11.,1.);float c1=smoothstep(.0,.016,a.y-a.x),c2=mix(1.,smoothstep(.0,.03,b.y-b.x),smoothstep(.5,.6,fbm(u+.5,3.,5)));float cr=c1*c2;float pit=smoothstep(.22,.10,vor(u,46.,1.).x);h=.45*n+.2*g+.35*cr-.15*pit;col=mix(vec3(.20,.195,.18),vec3(.36,.345,.315),n*.7+g*.3);col*=mix(.28,1.,cr)*(1.-.4*pit);col=mix(col,vec3(.085,.085,.06),.8*smoothstep(.5,.72,fbm(u+.8,vec2(4.).x,6)));col=mix(col,vec3(.24,.12,.055),.55*smoothstep(.64,.72,fbm(u+.15,7.,5)));ro=.9-.1*g;`,
 snow:`float n=fbm(u,6.,7);h=n;col=vec3(.72,.76,.82)*(.88+.12*n);ro=.7;`,
};
export function bakeTextures(renderer,size=1024){
 const cam=new THREE.Camera(),out={};const g=new THREE.PlaneGeometry(2,2);const prev=renderer.getRenderTarget();
 const mk=()=>{const t=new THREE.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,anisotropy:4});return t};
 const run=(fs,t,un={})=>{const m=new THREE.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs,toneMapped:false});const s=new THREE.Scene();s.add(new THREE.Mesh(g,m));renderer.setRenderTarget(t);renderer.render(s,cam);m.dispose()};
 for(const k in S){const a=mk(),n=mk();
  run(`varying vec2 vU;${NOISE} void main(){vec2 u=fract(vU);vec3 col;float h,ro;{${S[k]}} gl_FragColor=vec4(sqrt(max(col,0.)),clamp(h,0.,1.));}`,a);
  run(`varying vec2 vU;uniform sampler2D t;${NOISE} float H(vec2 u){return texture2D(t,u).a;} void main(){vec2 u=fract(vU);vec3 col;float h,ro;{${S[k]}} float e=1./${size}.;vec2 d=vec2(H(u-vec2(e,0))-H(u+vec2(e,0)),H(u-vec2(0,e))-H(u+vec2(0,e)))*${size/256}.;vec3 n=normalize(vec3(d*2.2,1.));gl_FragColor=vec4(n.xy*.5+.5,ro,clamp(h,0.,1.));}`,n,{t:{value:a.texture}});
  out[k]={a:a.texture,n:n.texture}}
 renderer.setRenderTarget(prev);return out}

// Shared PBR surface: triplanar or UV sampled, optional moss on up-facing faces, wetness, subsurface transmission and lit "windows".
export const G={omen:{value:new THREE.Vector4(0,0,0,0)},omenR:{value:14},time:{value:0},wind:{value:1},wet:{value:.35}};
export function surface(tex,{scale=1,tri=true,moss=null,mossAmt=.0,tint=[1,1,1],nrm=1,sss=null,metal=0,rough=1,side=THREE.FrontSide,vc=false,map=null,cut=0,sway=0,uvn=true}={}){
 const m=new THREE.MeshStandardMaterial({color:0xffffff,metalness:metal,roughness:1,side,vertexColors:vc,envMapIntensity:1});
 if(map){m.map=map;m.alphaTest=cut}
 m.customProgramCacheKey=()=>JSON.stringify([scale,tri,!!moss,mossAmt,tint,nrm,sss,rough,!!tex,sway,uvn,metal>0]);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uA:{value:tex?.a},uN:{value:tex?.n},uMA:{value:moss?.a},uMN:{value:moss?.n},uTime:G.time,uWind:G.wind,uWet:G.wet,uOm:G.omen,uOmR:G.omenR});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
   varying vec3 vWP;varying vec3 vWN;varying vec2 vTU;varying float vRnd;uniform float uTime,uWind,uOmR;uniform vec4 uOm;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   vTU=uv;vRnd=0.;mat4 mI=modelMatrix;
   #ifdef USE_INSTANCING
    mI=modelMatrix*instanceMatrix;vRnd=fract(dot(instanceMatrix[3].xyz,vec3(12.98,7.23,37.71)));
   #endif
   vec3 wp0=(mI*vec4(transformed,1.)).xyz;
   ${sway?`{float k=${sway.toFixed(4)}*uWind*pow(max(position.y,0.),1.5)*(1.-.97*uOm.w*smoothstep(uOmR,uOmR*.4,distance(wp0,uOm.xyz)));float g=sin(uTime*.9+wp0.x*.13+wp0.z*.11)+.5*sin(uTime*2.3+wp0.x*.7+wp0.z*.9+vRnd*6.);transformed.x+=k*g;transformed.z+=k*.6*sin(uTime*1.3+wp0.x*.5+vRnd*9.);}`:''}
   vWP=(mI*vec4(transformed,1.)).xyz;vWN=normalize(mat3(mI)*objectNormal);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vWP;varying vec3 vWN;varying vec2 vTU;varying float vRnd;uniform sampler2D uA,uN,uMA,uMN;uniform float uWet;
   vec4 tA,tN;float sfR=${rough.toFixed(3)};vec3 sfN;
   void triS(sampler2D A,sampler2D N,vec3 p,vec3 n,out vec4 a,out vec4 nn,out vec3 wn){vec3 w=pow(abs(n),vec3(5.));w/=(w.x+w.y+w.z);vec4 ax=texture2D(A,p.zy),ay=texture2D(A,p.xz),az=texture2D(A,p.xy);a=ax*w.x+ay*w.y+az*w.z;
    vec4 nx=texture2D(N,p.zy),ny=texture2D(N,p.xz),nz=texture2D(N,p.xy);nn=nx*w.x+ny*w.y+nz*w.z;
    vec3 d=vec3(0.,nx.y*2.-1.,nx.x*2.-1.)*w.x+vec3(ny.x*2.-1.,0.,ny.y*2.-1.)*w.y+vec3(nz.x*2.-1.,nz.y*2.-1.,0.)*w.z;wn=d;}`)
  .replace('#include <map_fragment>',`${map?'#include <map_fragment>':''}
   {vec3 gn=normalize(vWN)*(gl_FrontFacing?1.:-1.);sfN=gn;
   ${tex?(tri?`vec3 d;triS(uA,uN,vWP*${scale.toFixed(4)},gn,tA,tN,d);sfN=normalize(gn+d*${nrm.toFixed(2)});`:`tA=texture2D(uA,vTU*${scale.toFixed(4)});tN=texture2D(uN,vTU*${scale.toFixed(4)});vec3 dp1=dFdx(vWP),dp2=dFdy(vWP);vec2 du1=dFdx(vTU),du2=dFdy(vTU);vec3 T=normalize(dp1*du2.y-dp2*du1.y+1e-9),B=normalize(dp2*du1.x-dp1*du2.x+1e-9);vec2 q=(tN.xy*2.-1.)*${nrm.toFixed(2)};sfN=normalize(gn+T*q.x+B*q.y);`)+`diffuseColor.rgb*=tA.rgb*tA.rgb*vec3(${tint.map(x=>x.toFixed(3))});sfR*=tN.b;`:`diffuseColor.rgb*=vec3(${tint.map(x=>x.toFixed(3))});`}
   ${tex&&tri&&!metal&&scale<2?`{float mv=texture2D(uA,(vWP.xz+vWP.y*.7)*${(scale*.137).toFixed(4)}+.37).a;diffuseColor.rgb*=.62+.76*mv;sfR*=.9+.2*mv;}`:''}
   diffuseColor.rgb*=.82+.36*vRnd;
   ${moss?`{vec4 mA,mN;vec3 md;triS(uMA,uMN,vWP*.55,gn,mA,mN,md);float k=smoothstep(.35,.95,sfN.y*.75+mA.a*.55+${(mossAmt-.5).toFixed(3)});diffuseColor.rgb=mix(diffuseColor.rgb,mA.rgb*mA.rgb,k);sfN=normalize(mix(sfN,normalize(gn+md),k));sfR=mix(sfR,.95,k);}`:''}
   }`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(mix(sfR,sfR*.55,uWet*smoothstep(-.2,.9,sfN.y)),.08,1.);diffuseColor.rgb*=1.-.25*uWet;`)
  .replace('#include <normal_fragment_maps>',`normal=normalize((viewMatrix*vec4(sfN,0.)).xyz);`);
  if(sss)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   #undef RE_Direct
   void RE_Direct_SSS(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial M,inout ReflectedLight R){RE_Direct_Physical(L,P,N,V,C,M,R);
    float wrap=max(0.,(dot(-N,L.direction)+.45)/1.45);float fwd=pow(clamp(dot(V,-normalize(L.direction+N*.25)),0.,1.),5.);R.directDiffuse+=L.color*vec3(${sss.map(x=>x.toFixed(3))})*(wrap*.35+fwd*.9)*RECIPROCAL_PI;}
   #define RE_Direct RE_Direct_SSS`);
 };return m}
