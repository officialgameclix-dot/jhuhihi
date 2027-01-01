// Deterministic RNG, value noise, fbm and ridged noise. Everything in the film is seeded so any frame can be re-rendered identically.
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const h=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
export function vnoise(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y;const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
 const a=h(X,Y,s),b=h(X+1,Y,s),c=h(X,Y+1,s),d=h(X+1,Y+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export function fbm(x,y,o=5,s=0){let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*vnoise(x*f+i*17.3,y*f-i*9.1,s+i);n+=a;a*=.5;f*=2.03}return t/n}
export function ridged(x,y,o=6,s=0){let a=.5,f=1,t=0,n=0,p=1;for(let i=0;i<o;i++){let v=1-Math.abs(2*vnoise(x*f+i*31.7,y*f+i*11.9,s+i)-1);v*=v;t+=a*v*p;n+=a;p=Math.min(1,v*1.6);a*=.5;f*=2.07}return t/n}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)};
