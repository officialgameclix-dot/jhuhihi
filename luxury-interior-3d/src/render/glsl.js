import { TIME } from '../world/time.js';
export const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// periodic value noise and fbm (period in cells)
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  vec2 a=mod(i,per),b=mod(i+1.,per);
  return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float fbm(vec2 p,vec2 per,int o){float s=0.,a=.5,n=0.;for(int i=0;i<o;i++){s+=a*vn(p,per);n+=a;p=p*2.+17.;per*=2.;p=mod(p,per);a*=.5;}return s/n;}
`;

// Twilight sky. Shared by the dome, ocean, glazing and atmospheric haze.
export const SKY = TIME + /* glsl */`
vec3 skyGrad(vec3 d){
  float y=max(d.y,0.);
  float west=pow(max(0.,dot(normalize(d.xz+1e-5),normalize(vec2(-1.,-.05)))*.5+.5),2.6);
  vec3 zen=vec3(.010,.034,.112), mid=vec3(.034,.094,.245), low=vec3(.095,.155,.285);
  vec3 c=mix(low,mid,smoothstep(0.,.20,y)); c=mix(c,zen,smoothstep(.10,.75,y));
  vec3 ember=vec3(1.05,.42,.15), rose=vec3(.42,.205,.25);
  c=mix(c,rose,west*exp(-y*8.)*.62);
  c+=ember*west*west*exp(-y*15.)*.95;
  vec3 dc=mix(vec3(.62,.80,.98),vec3(.21,.43,.80),smoothstep(0.,.28,y)); dc=mix(dc,vec3(.085,.215,.56),smoothstep(.18,.9,y)); dc+=vec3(.30,.24,.16)*west*exp(-y*4.);
  c=mix(c,dc,uDay);
  // sunset: coral at the horizon, through rose to violet
  vec3 gc=mix(mix(vec3(.66,.285,.225),vec3(1.15,.46,.21),west),mix(vec3(.31,.165,.225),vec3(.60,.235,.225),west),smoothstep(.0,.20,y)); gc=mix(gc,vec3(.040,.082,.200),smoothstep(.12,.55,y)); gc+=vec3(1.2,.46,.13)*west*west*exp(-y*13.);
  return mix(c,gc,uGold*.94);
}
`;

export const TEX = {
  // each returns albedo (linear), height, roughness for p in [0,1]^2, tileable
  planks: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float n=11.; float row=floor(p.y*n), fy=fract(p.y*n); float off=h11(row*7.3+1.); float x=fract(p.x+off); float k=floor(x*1.0001);
    float id=h21(vec2(row,k)+3.);
    vec2 g=vec2(p.x*3.+id*40.,p.y*n*5.+id*91.);
    float a=fbm(vec2(p.x*4.,p.y*n*9.),vec2(4.,n*9.),4), b=fbm(vec2(p.x*8.,p.y*n*40.),vec2(8.,n*40.),3);
    float w=fbm(vec2(p.x*3.,p.y*n*2.)+floor(id*9.)*vec2(3.,n*2.),vec2(3.,n*2.),3);
    float ring=.5+.5*sin((fy*3.+w*9.+id*30.)*6.2831);
    c=mix(vec3(.45,.35,.25),vec3(.30,.212,.142),clamp(a*.75+ring*.22+(id-.5)*.55,0.,1.));
    c*=.86+.28*b; c=mix(c,c*vec3(1.08,.99,.90),id);
    float knot=smoothstep(.80,.9,w)*.25; c*=1.-knot;
    float seam=min(fy,1.-fy)/n; float sx=min(x,1.-x);
    float e=smoothstep(.0002,.0011,seam)*smoothstep(.0002,.0010,sx);
    c*=mix(.42,1.,e); h=e*.6+b*.10+a*.05; r=.40+.16*b+.08*ring; }`,
  wood: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float w=fbm(vec2(p.x*2.,p.y*7.),vec2(2.,7.),4), a=fbm(vec2(p.x*4.,p.y*46.),vec2(4.,46.),4), b=fbm(vec2(p.x*10.,p.y*220.),vec2(10.,220.),3);
    float ring=.5+.5*sin((p.y*26.+w*4.2)*6.2831); float q=fbm(vec2(p.x*2.,p.y*16.),vec2(2.,16.),3);
    c=mix(vec3(.475,.345,.225),vec3(.30,.20,.122),clamp(ring*.20+a*.55+q*.35-.05,0.,1.)); c*=.80+.38*b;
    h=b*.5+a*.2; r=.46+.18*b; }`,
  plaster: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float a=fbm(p*4.+vec2(fbm(p*3.,vec2(3.),3)),vec2(4.),5), b=fbm(p*vec2(26.,34.),vec2(26.,34.),4), d=fbm(p*90.,vec2(90.),2);
    c=vec3(.93+.10*a+.03*b); h=a*.5+b*.35+d*.10; r=.86+.12*b; }`,
  travertine: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float w=fbm(p*vec2(2.,4.),vec2(2.,4.),4);
    float s=fbm(vec2(p.x*2.,p.y*22.+w*5.),vec2(2.,1000.),5), t=fbm(vec2(p.x*5.,p.y*80.+w*14.),vec2(5.,4000.),3);
    // blend across the wrap so bands tile
    float e=smoothstep(.0,.08,p.y)*smoothstep(1.,.92,p.y); s=mix(.5,s,e); t=mix(.5,t,e);
    c=mix(vec3(.70,.605,.49),vec3(.50,.405,.30),smoothstep(.30,.74,s)); c=mix(c,vec3(.78,.70,.59),smoothstep(.60,.80,t)*.5); c*=.93+.14*fbm(p*60.,vec2(60.),2);
    float pit=smoothstep(.70,.78,fbm(p*vec2(48.,190.),vec2(48.,190.),3)+(s-.5)*.30); c*=1.-pit*.30; h=1.-pit; r=.62+.2*t+pit*.2; }`,
  marble: `float vein(vec2 p,float f,float sh,float s){vec2 q=p+.35*vec2(fbm(p*f+s,vec2(f),5)-.5,fbm(p*f+s+9.,vec2(f),5)-.5); float n=fbm(q*f+s*3.,vec2(f),4); return pow(1.-abs(n*2.-1.),sh);}
    void surf(vec2 p,out vec3 c,out float h,out float r){
    float cl=fbm(p*3.,vec2(3.),5); float v1=vein(p,2.,26.,1.), v2=vein(p.yx,4.,34.,5.), v3=vein(p,9.,26.,11.);
    float m=smoothstep(.36,.66,fbm(p*2.+5.,vec2(2.),3));
    c=mix(vec3(.80,.775,.74),vec3(.70,.68,.655),smoothstep(.35,.75,cl));
    c=mix(c,vec3(.36,.33,.30),v1*(.35+.55*m)); c=mix(c,vec3(.52,.40,.25),v2*.50*m); c=mix(c,vec3(.50,.47,.44),v3*.20);
    h=.5; r=.115+.05*cl; }`,
  tiles: `void surf(vec2 p,out vec3 c,out float h,out float r){
    vec2 q=p*vec2(2.,2.); q.x+=0.; vec2 id=floor(q),f=fract(q); float k=h21(id+4.);
    vec2 u=p+k*vec2(.37,.0); float w=fbm(p*4.+k*4.,vec2(4.),4); float s=fbm(vec2(p.x*3.+k*3.,p.y*26.),vec2(3.,26.),4), g=fbm(p*70.,vec2(70.),2);
    c=mix(vec3(.66,.585,.49),vec3(.54,.465,.375),clamp(s*.75+w*.35-.05,0.,1.)); c*=(.94+.12*k)*(.95+.10*g);
    vec2 e=min(f,1.-f)/2.; float j=smoothstep(.0008,.0022,min(e.x,e.y)); c=mix(vec3(.40,.35,.29),c,j); h=j; r=mix(.95,.42+.22*s,j); }`,
  boucle: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float best=0.,id=0.; 
    for(int k=0;k<2;k++){ float n=k==0?17.:23.; vec2 q=p*n+float(k)*.5; vec2 w=vec2(fbm(p*8.,vec2(8.),2),fbm(p*8.+4.,vec2(8.),2))*1.4; q+=w; vec2 i=floor(q);
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=i+vec2(x,y); vec2 o=h22(mod(g,n)+float(k)*37.); vec2 d=q-g-o; float a=o.x*6.28; d=mat2(cos(a),-sin(a),sin(a),cos(a))*d; d.x*=.62; float l=length(d);
        // a looped yarn: ring profile over a bump
        float b=(1.-smoothstep(.0,.68,l))*.62+.38*(1.-smoothstep(.0,.16,abs(l-.36))); b*=.72+.28*o.y; if(b>best){best=b;id=o.y;} } }
    float f=fbm(p*70.,vec2(70.),2); h=best+.12*f; c=vec3(.66+.36*smoothstep(.05,.8,best))*(.95+.10*id); r=1.; }`,
  linen: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float n=56.; vec2 q=p*n; vec2 w=vec2(vn(vec2(p.x*5.,q.y),vec2(5.,n)),vn(vec2(q.x,p.y*5.),vec2(n,5.)));
    float ck=mod(floor(q.x)+floor(q.y),2.); vec2 f=fract(q)-.5; float a=sqrt(max(0.,1.-pow(abs(f.y)*2.1,2.)))*(.7+.6*w.x), b=sqrt(max(0.,1.-pow(abs(f.x)*2.1,2.)))*(.7+.6*w.y);
    float hx=a*(ck>.5?1.:.55+.3*cos(f.x*6.28)), hy=b*(ck>.5?.55+.3*cos(f.y*6.28):1.); h=max(hx,hy);
    float slub=smoothstep(.80,.95,w.x)+smoothstep(.80,.95,w.y); h+=.15*slub; c=vec3(.80+.18*h)*(.93+.14*mix(w.x,w.y,ck)); r=1.; }`,
  knit: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float nx=9.,ny=13.; float x=p.x*nx; float col=floor(x),fx=fract(x)-.5; float s=sign(fx); float y=p.y*ny+abs(fx)*1.5; float fy=fract(y)-.5;
    vec2 d=vec2((abs(fx)-.25)*3.6,fy*1.9); float l=length(d); float b=sqrt(max(0.,1.-l*l*.95)); float ply=.5+.5*sin((d.y*2.2+d.x*1.4)*9.); float f=fbm(p*110.,vec2(110.),2);
    h=b*(.86+.14*ply)+.06*f; c=vec3(.52+.48*smoothstep(0.,.75,b))*(.92+.14*f); r=1.; }`,
  rug: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float n=44.; vec2 q=p*n; q.y+=.5*mod(floor(q.x),2.); vec2 i=floor(q),f=fract(q)-.5; vec2 o=h22(mod(i,n)); float l=length((f+(o-.5)*.25)*vec2(1.,.8)); float b=sqrt(max(0.,1.-l*l*3.2));
    float a=fbm(p*5.,vec2(5.),4), fz=fbm(p*160.,vec2(160.),2); h=b*.8+.25*fz; c=vec3(.70+.26*b)*(.86+.26*a)*(.93+.12*o.x); r=1.; }`,
  leather: `void surf(vec2 p,out vec3 c,out float h,out float r){ float a=fbm(p*4.,vec2(4.),4),b=fbm(p*60.,vec2(60.),3); h=b; c=vec3(.88+.2*a); r=.8+.3*b; }`,
  // coastal abstracts: layered horizon washes, foam and a low sun
  art0: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float w=fbm(p*vec2(3.,6.),vec2(64.),6), b=fbm(p*vec2(5.,60.)+w,vec2(640.),5), g=fbm(p*vec2(240.,240.),vec2(240.),2); float y=p.y+(w-.5)*.16;
    c=mix(vec3(.62,.545,.445),vec3(.74,.69,.61),smoothstep(.05,.30,y+.08*b)); 
    c=mix(c,vec3(.085,.165,.215),smoothstep(.27,.33,y)*(.55+.45*b)); c=mix(c,vec3(.20,.31,.36),smoothstep(.36,.50,y+.1*b)*.75);
    float foam=smoothstep(.56,.72,fbm(p*vec2(7.,22.)+w*2.,vec2(640.),6))*smoothstep(.20,.29,y)*smoothstep(.47,.34,y); c=mix(c,vec3(.86,.83,.77),foam);
    c=mix(c,vec3(.71,.64,.545),smoothstep(.50,.545,y)); c=mix(c,vec3(.80,.765,.70),smoothstep(.60,.95,y+.2*w-.1)); c=mix(c,vec3(.60,.36,.20),smoothstep(.028,.0,abs(y-.535-.03*b))*.55);
    float d=length((p-vec2(.70,.735))*vec2(1.62,1.)); c=mix(c,vec3(.71,.44,.255),smoothstep(.083,.078,d+.006*b)*.85);
    c*=.93+.14*g; h=b*.7+g*.3; r=.95; }`,
  art1: `void surf(vec2 p,out vec3 c,out float h,out float r){
    float w=fbm(p*vec2(2.,3.),vec2(64.),5), b=fbm(p*vec2(40.,6.)+w*3.,vec2(640.),5), g=fbm(p*240.,vec2(240.),2);
    float a=p.y+.24*sin(p.x*3.3+w*3.)+.1*w; c=mix(vec3(.72,.655,.56),vec3(.80,.76,.69),b);
    c=mix(c,vec3(.40,.30,.21),smoothstep(.66,.64,a+.03*b)); c=mix(c,vec3(.68,.58,.455),smoothstep(.50,.485,a+.04*b)); c=mix(c,vec3(.10,.165,.20),smoothstep(.36,.345,a+.03*b)); c=mix(c,vec3(.76,.71,.63),smoothstep(.19,.175,a+.05*b));
    c*=.90+.18*g*b+.04; h=b*.7+g*.3; r=.95; }`,
};
