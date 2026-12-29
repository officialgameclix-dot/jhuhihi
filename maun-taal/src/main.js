import {World} from './world.js';
const q=new URLSearchParams(location.search);const w=+(q.get('w')||540),h=Math.round(w*16/9);const ui=document.getElementById('ui');
const W=new World();window.W=W;
try{await W.init(document.getElementById('c'),w,h,m=>{if(q.has('ui')||!q.has('headless'))ui.textContent=m;console.log(m)});const {EPISODES,seek}=await import('./shots.js');window.film={EPISODES,seek:(e,t)=>seek(W,e,t)};
if(!q.has('headless')){ui.innerHTML='';EPISODES.forEach((E,i)=>{const b=document.createElement('button');b.textContent=E.title;b.onclick=()=>{const a=new Audio(`out/ep${i+1}.m4a`);a.play().catch(()=>{});const t0=performance.now();const id=window._run=Math.random();(function f(){if(window._run!==id){a.pause();return}const t=(performance.now()-t0)/1000;if(t<E.dur){film.seek(i,t);requestAnimationFrame(f)}})()};ui.append(b)});film.seek(0,1)}window.ready=true}catch(e){console.error(e.stack||e);window.failed=String(e.stack||e)}
