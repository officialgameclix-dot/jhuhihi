import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE, SKY } from '../render/glsl.js';
import { rng } from '../scene/geo.js';
import { facade, normalAt, BACK, H } from '../scene/layout.js';
import { T, attachTime } from './time.js';
import { glassMaterial } from '../render/materials.js';

export const FLOOR_H = 3.5, FLOORS = 31, SEA = -(FLOORS * FLOOR_H + 9);
export const uTime = { value: 0 }, uRoof = { value: 1 };
const EXT = 1; // layer mirrored in the water

const HAZE = `vec3 haze(vec3 c,vec3 P,vec3 cam){ vec3 d=P-cam; float l=length(d); vec3 dir=d/l; float f=1.-exp(-l/6500.); return mix(c,skyGrad(vec3(dir.x,.03,dir.z))*.74,f); }`;
const DITHER = `float ign(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`;

export function buildExterior(tex) {
  const root = new THREE.Group(), ext = (o) => { o.layers.enable(EXT); return o; };
  root.add(ext(sky()), ext(city()), ext(shore()), ext(tower()), ext(podium()), ext(boats()));
  const roof = roofGroup(); roof.traverse((o) => o.layers.enable(EXT)); root.add(roof);
  root.add(slabEdge(), cutLine(), ...glazing());
  // stand-in for the lit penthouse, seen only by the reflection camera
  const glow = band(facade(0.4, 0.05), 0, H, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.85, 0.42), side: THREE.DoubleSide })); glow.layers.set(2); root.add(glow);
  const ocean = new Ocean(tex.waves); root.add(ocean.mesh);
  attachTime(root); return { root, ocean };
}

function sky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(8800, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uTime },
    vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p; }`,
    fragmentShader: `precision highp float; varying vec3 d; uniform float uTime; ${NOISE} ${SKY}
      void main(){ vec3 r=normalize(d); vec3 c=skyGrad(r); float y=max(r.y,0.);
        // thin stratus catching the last light
        vec2 p=r.xz/(y+.16); p=vec2(p.x*.55+p.y*.25,p.y*1.15-p.x*.3); float n=fbm(p*1.25+vec2(uTime*.004,0.)+40.,vec2(512.),6), n2=fbm(p*3.6+n*2.+60.,vec2(512.),5);
        float cl=smoothstep(.47,.80,n*.72+n2*.33)*smoothstep(.015,.13,y)*smoothstep(1.,.35,y);
        float west=pow(max(0.,dot(normalize(r.xz+1e-5),normalize(vec2(-1.,-.05)))*.5+.5),2.2);
        vec3 cc=mix(vec3(.045,.075,.155),vec3(.60,.27,.20),west*exp(-y*3.2)); cc=mix(cc,vec3(1.02,1.0,.98),uDay); cc=mix(cc,mix(vec3(.74,.27,.27),vec3(1.40,.50,.30),west),uGold); c=mix(c,cc,cl*mix(.62,.80,max(uDay,uGold)));
        float sd=max(0.,dot(r,uSunDir)); c+=uSunCol*(pow(sd,2600.)*3.+pow(sd,90.)*.035+pow(sd,9.)*.008);
        vec2 s=floor(r.xz/(1.+r.y)*420.); float st=step(.9972,h21(s+7.))*smoothstep(.30,.8,y)*(1.-cl); c+=vec3(.55,.62,.75)*st*.30*h21(s)*(1.-max(uDay,uGold));
        gl_FragColor=vec4(c,1.); }`,
  }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
}

/** Skyline density by azimuth (0 = straight out from the glass, +90 = east) */
function skylineHeight(az) {
  const g = (c, w) => Math.exp(-Math.pow((((az - c + 540) % 360) - 180) / w, 2));
  return 0.16 + 0.95 * g(12, 17) + 0.55 * g(-24, 11) + 0.55 * g(48, 16) + 0.60 * g(92, 24) + 1.0 * g(152, 26) + 0.8 * g(205, 24) + 0.15 * g(-68, 22);
}
function shoreRadius(az) { const t = (az * Math.PI) / 180; return 960 + 130 * Math.sin(t * 3 + 1) + 60 * Math.sin(t * 7) + 620 * Math.exp(-Math.pow((((az + 95 + 540) % 360) - 180) / 34, 2)); }

function city() {
  const r = rng(2024), items = [];
  const put = (x, z, w, d, h, ry, seed, y0 = 0) => items.push({ x, z, w, d, h, ry, seed, y0 });
  for (let i = 0; i < 3400; i++) {
    const az = r() * 360, dens = skylineHeight(az); if (r() > 0.28 + dens) continue;
    const q = r(), R = shoreRadius(az) + 40 + q * q * 1500, t = (az * Math.PI) / 180, near = 1 - q;
    const tall = r() ** 3.2, h = 11 + dens * (26 + 215 * tall) * (0.65 + 0.35 * near), w = 15 + r() * 20 + h * 0.05, d = 15 + r() * 18 + h * 0.05, ry = -t + (r() - 0.5) * 0.5, x = Math.sin(t) * R, z = -Math.cos(t) * R, seed = r();
    if (h > 95 && r() > 0.35) { const k = 0.55 + r() * 0.25; put(x, z, w, d, h * k, ry, seed); put(x, z, w * (0.62 + r() * 0.2), d * (0.62 + r() * 0.2), h * (1 - k), ry, seed, h * k); if (r() > 0.72) put(x, z, 0.9, 0.9, 12 + r() * 22, ry, -1, h); } else put(x, z, w, d, h, ry, seed);
  }
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), g = new THREE.InstancedBufferGeometry(); g.index = box.index; g.setAttribute('position', box.attributes.position); g.setAttribute('normal', box.attributes.normal);
  const A = new Float32Array(items.length * 4), S = new Float32Array(items.length * 4), Y = new Float32Array(items.length);
  items.forEach((b, i) => { A.set([b.x, SEA + 1.5 + b.y0, b.z, b.ry], i * 4); S.set([b.w, b.h, b.d, b.seed], i * 4); Y[i] = b.y0; });
  g.setAttribute('iPos', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iSize', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = items.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime },
    vertexShader: `attribute vec4 iPos,iSize; varying vec3 vW,vN,vL; varying vec4 vS; void main(){ vec3 p=position*iSize.xyz; vL=p; vS=iSize; float c=cos(iPos.w),s=sin(iPos.w); mat2 R=mat2(c,-s,s,c); p.xz=R*p.xz; vec3 n=normal; n.xz=R*n.xz; vN=n; vW=p+iPos.xyz; vS=vec4(iSize.xyz,iSize.w); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vW,vN,vL; varying vec4 vS; uniform float uTime; ${NOISE} ${SKY} ${HAZE}
      void main(){ vec3 N=normalize(vN),V=normalize(vW-cameraPosition); float sd=vS.w; vec3 R=reflect(V,N); vec3 c;
        if(sd<0.){ c=vec3(.03,.035,.05)+vec3(1.6,.10,.05)*smoothstep(vS.y-3.,vS.y,vL.y)*(.55+.45*sin(uTime*2.+vW.x)); gl_FragColor=vec4(c,1.); return; }
        vec3 body=mix(vec3(.030,.040,.060),vec3(.075,.070,.072),h11(sd*91.)); body=mix(body,mix(vec3(.17,.19,.22),vec3(.36,.34,.31),h11(sd*91.)),max(uDay,uGold*.22)); c=body*(skyGrad(vec3(N.x,.25,N.z))*mix(2.2,.8,uDay)+.10+uSunCol*.30*max(0.,dot(N,uSunDir)));
        if(N.y<.5){ float glassy=step(.4,h11(sd*17.)); float fr=.10+.6*pow(clamp(1.-abs(dot(V,N)),0.,1.),4.); c=mix(c,skyGrad(vec3(R.x,abs(R.y)+.05,R.z)),fr*(.35+.65*glassy));
          float u=abs(vN.x)>.0?dot(vL.xz,vec2(1.)):0.; bool sx=abs(dot(vL.xz/vS.xz,vec2(1.,0.)))>.4999; u=sx?vL.z:vL.x; float su=sx?vS.z:vS.x;
          float bw=mix(1.1,2.6,h11(sd*53.)), fh=3.4; vec2 g=vec2(u/bw,vL.y/fh); vec2 id=floor(g),f=fract(g); vec2 fw=fwidth(g);
          float floorLit=h21(vec2(id.y,sd*77.)); float on=mix(.10,.46,h11(sd*29.)); on*=mix(.55,1.35,floorLit); float grp=h21(vec2(floor(id.x/3.)+sd*31.,id.y)); float lit=step(1.-on,h21(id+sd*137.)*.55+grp*.45);
          float win=smoothstep(.04,.04+fw.x+.02,f.x)*smoothstep(.98,.96-fw.x,f.x)*smoothstep(.22,.24+fw.y,f.y)*smoothstep(.97,.95-fw.y,f.y);
          float far=smoothstep(.35,1.1,max(fw.x,fw.y)); vec3 tint=mix(vec3(1.,.55,.22),vec3(1.,.74,.45),h21(id*3.1+sd)); tint=mix(tint,vec3(.72,.86,1.),step(.86,h11(sd*7.+id.y*.02)));
          float mean=on*.52; float L=mix(lit*win*(.45+2.1*pow(h21(id+3.),2.)),mean*(.10+.42*floorLit*floorLit)+1.15*step(1.-on*.42,h21(floor(g*vec2(.34,.5))+sd*71.))*(1.-smoothstep(1.6,3.4,max(fw.x,fw.y))),far); c+=tint*L*.85*step(3.,vL.y+0.*su)*(1.-.93*uDay); c*=1.-.45*win*uDay*(1.-far);
          float top=smoothstep(vS.y-5.,vS.y-1.,vL.y)*step(.62,h11(sd*211.))*step(60.,vS.y); c+=mix(vec3(1.,.62,.30),vec3(.45,.65,1.),step(.7,h11(sd*13.)))*top*.9*(1.-uDay);
        }
        gl_FragColor=vec4(haze(c,vW,cameraPosition),1.); }` }));
  m.frustumCulled = false; return m;
}

function shore() {
  const N = 220, p = [], idx = [];
  for (let i = 0; i <= N; i++) { const az = (i / N) * 360, t = (az * Math.PI) / 180, R = shoreRadius(az); for (const [q, y] of [[R, 0], [R + 2, 2.2], [R + 60, 3], [7000, 26]]) p.push(Math.sin(t) * q, SEA + y, -Math.cos(t) * q); }
  for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const o = i * 4 + j; idx.push(o, o + 1, o + 5, o, o + 5, o + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx);
  // promenade lamps
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: `varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vW; ${NOISE} ${SKY} ${HAZE} void main(){ vec2 p=vW.xz; vec3 c=mix(vec3(.020,.027,.040),vec3(.16,.19,.13),uDay); vec2 g=p/13.; vec2 i=floor(g),f=fract(g)-.5-(h22(i)-.5)*.6; float fw=length(fwidth(g)); float s=exp(-dot(f,f)*90.)*step(.55,h21(i)); float far=smoothstep(.3,1.2,fw); c+=vec3(1.,.60,.28)*mix(s*1.8,.040,far)*(1.-uDay); float road=smoothstep(.9,.99,sin(atan(p.x,p.y)*46.)); c+=vec3(1.,.55,.25)*road*.10*vn(p*.05,vec2(9999.))*(1.-uDay); gl_FragColor=vec4(haze(c,vW,cameraPosition),1.); }` }));
  m.frustumCulled = false; return m;
}

// closed outline (glass line + back wall) with cumulative length
function outline(off = 0, step = 0.5) {
  const F = facade(step, off), P = F.map((p) => [p[0], p[1]]);
  if (off) { P[0][1] = BACK + off; P[P.length - 1][1] = BACK + off; }
  const L = P[P.length - 1], A = P[0], n = Math.round((L[0] - A[0]) / step); for (let i = 1; i <= n; i++) P.push([L[0] + ((A[0] - L[0]) * i) / n, L[1]]);
  return P;
}
function band(P, y0, y1, mat) {
  const g = new THREE.BufferGeometry(), p = [], n = [], u = [], idx = []; let s = 0;
  P.forEach((q, i) => { if (i) s += Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]); const m = normalAt(P, i); for (const y of [y0, y1]) { p.push(q[0], y, q[1]); n.push(m[0], 0, m[1]); u.push(s, y); } });
  for (let i = 0; i < P.length - 1; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); return new THREE.Mesh(g, mat);
}
function ringSlab(off, y0, y1) { // extruded closed outline with top + bottom faces
  const s = new THREE.Shape(outline(off, 0.4).map((p) => new THREE.Vector2(p[0], -p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g;
}

function tower() {
  const grp = new THREE.Group(), top = -0.45, bot = top - FLOORS * FLOOR_H;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime }, vertexShader: `varying vec3 vW,vN; varying vec2 vUv; void main(){ vW=position; vN=normal; vUv=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vW,vN; varying vec2 vUv; ${NOISE} ${SKY}
      void main(){ vec3 N=normalize(vN),V=normalize(vW-cameraPosition),T=normalize(vec3(-N.z,0.,N.x)); if(dot(N,V)>0.) discard;
        float y=(${top.toFixed(2)}-vUv.y)/${FLOOR_H.toFixed(2)}; float fl=floor(y), fy=1.-fract(y); vec2 fw=fwidth(vec2(vUv.x,y)); 
        // interior mapping: one lit room per bay
        float bay=5.2; float sx=vUv.x+h11(fl)*2.6; float id=floor(sx/bay); vec3 o=vec3(fract(sx/bay)*bay,fy*${FLOOR_H.toFixed(2)},0.), d=vec3(dot(V,T),V.y,-dot(V,N));
        vec3 sz=vec3(bay,3.1,6.5); vec3 td=(step(0.,d)*sz-o)/(d+sign(d)*1e-4); float t=min(td.x,min(td.y,td.z)); vec3 h=o+d*max(t,0.);
        float k=h21(vec2(id,fl)+11.), on=smoothstep(.44,.50,k); vec3 warm=.62*mix(vec3(1.,.60,.32),vec3(1.,.78,.54),h21(vec2(id,fl)+5.));
        vec3 room=vec3(.46,.42,.38); if(td.y<=t+.001) room=d.y>0.?vec3(.85,.78,.68):vec3(.30,.20,.12); else if(td.z<=t+.001){ room=vec3(.52,.44,.36); float a=h21(vec2(id,fl)+21.); float pic=step(abs(h.x-2.6-a),.7)*step(abs(h.y-1.7),.42); room=mix(room,vec3(.18,.20,.23)*(1.+a),pic); room=mix(room,vec3(.20,.15,.11),step(h.y,.8+.3*a)*step(abs(h.x-2.2),1.5)); }
        float spot=0.; for(int i=0;i<2;i++){ vec2 q=vec2(1.5+2.2*float(i),2.6); spot+=.55/(1.+1.4*dot(h.xz-q,h.xz-q))*(.5+.5*h.y/3.1); } if(td.y<=t+.001&&d.y>0.){ vec2 q=abs(fract(h.xz/vec2(2.2,2.4))-.5); spot+=9.*smoothstep(.07,.03,length(q)); }
        vec3 c=room*warm*(.22+spot*1.25)*on*(.55+.75*h21(vec2(id,fl)+2.)); c*=1.-.72*uDay; c+=room*(vec3(.030,.055,.11)*(1.-on)+vec3(.34,.42,.52)*uDay*exp(-h.z*.32));
        float cur=step(.62,h21(vec2(id,fl)+31.)); float cx=fract(sx/bay); float drape=cur*smoothstep(.24,.23,min(cx,1.-cx)); c=mix(c,vec3(.62,.50,.38)*warm*(.10+.45*on)*(.8+.2*sin(sx*34.)),drape);
        vec3 R=reflect(V,N); float F=.06+.94*pow(clamp(1.-abs(dot(V,N)),0.,1.),5.); c=mix(c,skyGrad(vec3(R.x,abs(R.y)*.8+.01,R.z)),clamp(F*1.25+.05,0.,1.));
        float mu=abs(fract(vUv.x/1.3)-.5)*1.3; float mw=.032; float mul=smoothstep(.65-mw-fw.x,.65-mw+fw.x*.3,mu)*min(1.,.05/max(fw.x,.05)); c=mix(c,vec3(.035,.040,.050),mul*.9);
        gl_FragColor=vec4(c,1.); }` });
  grp.add(band(outline(0, 0.25), bot, top, m));
  const parts = []; for (let i = 0; i <= FLOORS; i++) { const y = top - i * FLOOR_H; parts.push(band(outline(0.55, 0.4), y - 0.42, y).geometry, flat(outline(0.55, 0.4), outline(-0.02, 0.4), y - 0.42, -1), flat(outline(0.55, 0.4), outline(-0.02, 0.4), y, 1)); }
  parts.forEach((g) => g.deleteAttribute('uv'));
  grp.add(new THREE.Mesh(mergeGeometries(parts), slabMaterial()));
  grp.children.forEach((c) => c.layers.enable(EXT)); return grp;
}
function flat(A, B, y, up) { // annulus between two outlines
  const g = new THREE.BufferGeometry(), p = [], n = [], u = [], idx = [], N = Math.min(A.length, B.length), at = (P, i) => P[Math.min(P.length - 1, Math.round((i / (N - 1)) * (P.length - 1)))];
  for (let i = 0; i < N; i++) for (const q of [at(A, i), at(B, i)]) { p.push(q[0], y, q[1]); n.push(0, up, 0); u.push(0, 0); }
  for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); return g;
}
function slabMaterial(fade = false) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uRoof }, defines: fade ? { FADE: 1 } : {}, vertexShader: `varying vec3 vW,vN; uniform float uLift; void main(){ vW=position; vN=normal; vec3 p=position;
      #ifdef FADE
        p.y+=uLift;
      #endif
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vW,vN; uniform float uRoof; ${NOISE} ${SKY} ${DITHER} void main(){ vec3 sunE=uSunCol*max(0.,dot(normalize(vN),uSunDir));
      #ifdef FADE
        if(uRoof<.999&&ign(gl_FragCoord.xy)>=uRoof) discard;
      #endif
      vec3 N=normalize(vN),V=normalize(vW-cameraPosition); float n=.94+.08*vn(vW.xz*3.+vW.y,vec2(9999.)); vec3 c=vec3(.50,.485,.47)*n*(skyGrad(normalize(vec3(N.x,max(N.y,0.)+.28,N.z)))*mix(1.05,.8,uDay)+sunE*.26);
      if(N.y<-.5) c=vec3(.50,.42,.34)*mix(vec3(1.,.62,.32)*.42,vec3(.42,.46,.50),uDay); c+=vec3(.05,.035,.02); gl_FragColor=vec4(c,1.); }` });
}

/** Picks and highlights one storey of the tower. Level 32 is the penthouse, level 1 the lowest. */
export function floorPicker() {
  const top = -0.45, P = outline(0.62, 0.4), mat = (o, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: o }, vertexShader: 'varying vec3 n,w; void main(){ n=normal; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `varying vec3 n,w; uniform float uA; void main(){ float f=dot(normalize(n),normalize(cameraPosition-w)); if(f<0.) discard; f=1.-f; gl_FragColor=vec4(vec3(1.35,.86,.44)*(1.+.5*f),${a}*uA); }` });
  const on = { value: 0 }, group = new THREE.Group(), proxy = band(outline(0.55, 1), top - FLOORS * FLOOR_H, H + 0.3, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); proxy.updateMatrixWorld();
  group.add(band(P, 0, FLOOR_H, mat(on, '.36')), band(P, -0.05, 0.10, mat(on, '1.')), band(P, FLOOR_H - 0.10, FLOOR_H + 0.05, mat(on, '1.'))); group.children.forEach((m) => { m.renderOrder = 8; m.frustumCulled = false; }); group.visible = false;
  const ray = new THREE.Raycaster(); let goal = 0;
  return { group, level: 0, pick(ndc, cam) { ray.setFromCamera(ndc, cam); const h = ray.intersectObject(proxy)[0]; return h ? (h.point.y > top ? FLOORS + 1 : FLOORS - Math.min(FLOORS - 1, Math.floor((top - h.point.y) / FLOOR_H))) : 0; },
    set(level) { if (level) { this.level = level; group.position.y = top - (FLOORS + 1 - level) * FLOOR_H; } goal = level ? 1 : 0; }, y: () => group.position.y + FLOOR_H / 2, step(dt) { on.value += (goal - on.value) * (1 - Math.exp(-dt * 12)); group.visible = on.value > 0.01; } };
}
function slabEdge() { // terrace lip carrying the penthouse floor
  const g = mergeGeometries([band(outline(0.7, 0.3), -0.42, -0.012).geometry, flat(outline(0.7, 0.3), outline(0.0, 0.3), -0.012, 1)]);
  const m = new THREE.Mesh(g, slabMaterial()); m.layers.enable(EXT); return m;
}
// Plaster cap along the top of the rear wall, seen once the roof has lifted off
function cutLine() { const g = new THREE.PlaneGeometry(26.2, 0.16); g.rotateX(-Math.PI / 2); g.translate(0, H + 0.01, BACK + 0.07); const hood = new THREE.PlaneGeometry(0.96, 0.42); hood.rotateX(-Math.PI / 2); hood.translate(-1.700, H + 0.012, BACK - 0.2); return new THREE.Mesh(mergeGeometries([g, hood]), slabMaterial()); }
function roofGroup() {
  const g = new THREE.Group(), y = H + 0.24, mat = slabMaterial(true);
  g.add(new THREE.Mesh(mergeGeometries([band(outline(1.15, 0.3), y, y + 0.5).geometry, flat(outline(1.15, 0.3), outline(0.1, 0.3), y, -1), band(outline(0.02, 0.4), H, y).geometry])
    , mat));
  g.add(new THREE.Mesh(ringSlab(1.15, y + 0.49, y + 0.5).deleteAttribute('uv'), mat));
  const G2 = new THREE.BoxGeometry(12, 3.0, 6); G2.translate(1, y + 2.0, 1.6); g.add(new THREE.Mesh(G2, mat));
  // rear elevation wall
  const wall = new THREE.PlaneGeometry(26.2, H); wall.translate(0, H / 2, 0); wall.translate(0, 0, BACK + 0.12); g.add(new THREE.Mesh(wall, slabMaterial()));
  // concealed uplight along the crown and soffit wash
  const e = (c, p) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uRoof, c: { value: new THREE.Vector3(...c).multiplyScalar(p) } }, vertexShader: `uniform float uLift; void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(0.,uLift,0.),1.); }`, fragmentShader: `uniform vec3 c; uniform float uRoof; ${DITHER} void main(){ if(uRoof<.999&&ign(gl_FragCoord.xy)>=uRoof) discard; gl_FragColor=vec4(c,1.); }` });
  g.add(band(outline(1.27, 0.3), y + 0.03, y + 0.10, e([1, 0.72, 0.44], 1.5)));
  const c2 = new THREE.BoxGeometry(12.6, 0.14, 6.6); c2.translate(1, y + 3.4, 1.6); g.add(new THREE.Mesh(c2, e([1, 0.72, 0.44], 1.2)));
  return g;
}
function glazing() {
  // one strip per room so each reflects its own interior
  const F = facade(0.1), cuts = {}; for (let i = 0; i < F.length - 1; i++) { const [x, z] = F[i], k = x < 3 ? (x < -6.5 && z > 2 ? 'guest' : 'living') : z < 0.3 ? 'bed' : 'bath'; (cuts[k] ||= [i, i])[1] = i + 1; }
  return Object.entries(cuts).map(([k, [a, b]]) => { const m = band(F.slice(a, b + 1), 0.05, H - 0.06, glassMaterial(k, { exterior: true, base: 0.015 })); m.renderOrder = 5; return m; });
}

function treeMaterial() {
  return new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW,vN; void main(){ vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: `precision highp float; varying vec3 vW,vN; ${NOISE} ${SKY}
    void main(){ vec3 q=vW*2.6; float a=h31(floor(q)),b=h31(floor(q*2.3)+7.); vec3 N=normalize(normalize(vN)+(vec3(a,b,h31(floor(q*1.7)+3.))-.5)*1.5); vec3 c=mix(vec3(.035,.075,.025),vec3(.10,.16,.05),a*.6+b*.4);
      c*=skyGrad(normalize(vec3(N.x,max(N.y,0.)+.3,N.z)))*(.45+.55*max(0.,N.y))*1.6+uSunCol*.24*max(0.,dot(N,uSunDir))+vec3(.16,.10,.05)*uLamp; gl_FragColor=vec4(c,1.); }` });
}
function podium() {
  const g = new THREE.Group(), y = SEA, mat = slabMaterial();
  const a = new THREE.CylinderGeometry(58, 60, 3, 72); a.scale(1, 1, 0.72); a.translate(0, y + 1.0, 8); const b = new THREE.CylinderGeometry(24, 24, 6, 64); b.scale(1, 1, 0.72); b.translate(0, y + 5.2, 1);
  g.add(new THREE.Mesh(mergeGeometries([a, b]), mat));
  const lob = new THREE.CylinderGeometry(23.6, 23.6, 4.2, 64, 1, true); lob.scale(1.005, 1, 0.725); lob.translate(0, y + 5.0, 1); g.add(new THREE.Mesh(lob, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.66, 0.33) })));
  const r = rng(6), tr = [], lm = []; for (let i = 0; i < 90; i++) { const t = r() * 6.28, q = 32 + r() * 22, s = 1.6 + r() * 1.9, t1 = new THREE.IcosahedronGeometry(s, 3); { const p = t1.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), Y = p.getY(j), z = p.getZ(j), k = 1 + 0.13 * Math.sin(x * 3.1 + i) * Math.sin(Y * 3.7 + i * 2) + 0.09 * Math.sin(z * 5.3 + x * 4.1); p.setXYZ(j, x * k, Y * k, z * k); } t1.computeVertexNormals(); } t1.translate(Math.cos(t) * q, y + 3.4 + s * 1.1, 8 + Math.sin(t) * q * 0.7); tr.push(t1); }
  for (let i = 0; i < 64; i++) { const t = (i / 64) * 6.283, s = new THREE.SphereGeometry(0.42, 8, 6); s.translate(Math.cos(t) * 56.5, y + 4.2, 8 + Math.sin(t) * 56.5 * 0.72); lm.push(s); }
  g.add(new THREE.Mesh(mergeGeometries(tr), treeMaterial()), new THREE.Mesh(mergeGeometries(lm), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.95) })));
  g.children.forEach((c) => c.layers.enable(EXT)); return g;
}
function boats() {
  const g = new THREE.Group(), r = rng(12), hull = [], lit = [];
  for (let i = 0; i < 13; i++) {
    const t = -1.9 + r() * 3.5, q = 170 + r() * 380, L = 14 + r() * 26, x = Math.sin(t) * q, z = -Math.cos(t) * q, a = r() * 6.28;
    const P = (geo, arr) => { geo.rotateY(a); geo.translate(x, SEA, z); arr.push(geo.toNonIndexed()); };
    const h = new THREE.CylinderGeometry(L / 2, L / 2.25, L * 0.09, 24, 1); h.scale(1, 1, 0.24); h.translate(0, L * 0.05, 0); P(h, hull); const c = new THREE.BoxGeometry(L * 0.5, L * 0.055, L * 0.15); c.translate(-L * 0.03, L * 0.125, 0); P(c, hull); const d = new THREE.BoxGeometry(L * 0.3, L * 0.05, L * 0.12); d.translate(-L * 0.05, L * 0.18, 0); P(d, hull);
    const w = new THREE.BoxGeometry(L * 0.505, L * 0.024, L * 0.153); w.translate(-L * 0.03, L * 0.125, 0); P(w, lit); const w2 = new THREE.BoxGeometry(L * 0.303, L * 0.02, L * 0.123); w2.translate(-L * 0.05, L * 0.182, 0); P(w2, lit);
  }
  g.add(new THREE.Mesh(mergeGeometries(hull), slabMaterial()), new THREE.Mesh(mergeGeometries(lit), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.35, 0.7) }))); g.children.forEach((c) => c.layers.enable(EXT)); return g;
}

class Ocean {
  constructor(waves) {
    this.rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.cam = new THREE.PerspectiveCamera(); this.cam.layers.set(EXT); this.cam.layers.enable(2); this.mat4 = { value: new THREE.Matrix4() };
    const g = new THREE.CircleGeometry(8600, 96); g.rotateX(-Math.PI / 2); g.translate(0, SEA, 0);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime, tW: { value: waves }, tR: { value: this.rt.texture }, uM: this.mat4 },
      vertexShader: `uniform mat4 uM; varying vec3 vW; varying vec4 vR; void main(){ vW=position; vR=uM*vec4(position,1.); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader: `precision highp float; varying vec3 vW; varying vec4 vR; uniform sampler2D tW,tR; uniform float uTime; ${NOISE} ${SKY} ${HAZE}
        vec2 g(vec2 p,float s,vec2 v){ return texture2D(tW,(p+v*uTime)/s).xy*2.-1.; }
        void main(){ vec3 D=vW-cameraPosition; float l=length(D); vec3 V=-D/l; vec2 p=vW.xz;
          vec2 a=g(p,23.,vec2(1.1,.5))*.55+g(p.yx+7.,61.,vec2(-.9,1.3))*.75+g(p*mat2(.8,.6,-.6,.8),190.,vec2(2.,-1.2))*.8; float cal=.55+.6*vn(p/170.+uTime*.01,vec2(9999.));
          a*=.115*cal; float nd=1./(1.+l/900.); vec3 N=normalize(vec3(a.x,1.,a.y)); float nv=max(dot(N,V),.02);
          float F=.02+.98*pow(1.-nv,5.); F=min(F,.82);
          vec2 uv=vR.xy/vR.w; float graz=clamp(1.-V.y,0.,1.); vec2 off=a*vec2(.35,.9)*(.30+.7*graz)*clamp(nd+.25,0.,1.); 
          // stretch highlights vertically, as rippled water does
          vec3 rf=vec3(0.); float w=0.; for(int i=0;i<6;i++){ float t=(float(i)-2.)/6.; float k=1.-abs(t)*.8; vec2 q=uv+off+vec2(a.y*.10*t,-t*.075*graz*(.4+cal)); rf+=textureLod(tR,clamp(q,.002,.998),1.3).rgb*k; w+=k; } rf/=w;
          vec3 deep=vec3(.006,.022,.042)+vec3(.004,.016,.022)*texture2D(tW,p/61.).z; deep=mix(deep,deep*vec3(1.5,1.15,1.05),uGold); deep=mix(deep,vec3(.012,.105,.165)+vec3(.02,.07,.07)*texture2D(tW,p/61.).z,uDay); vec3 up=skyGrad(vec3(0.,.55,0.));
          vec3 c=mix(deep+up*.045,rf,F); c+=up*pow(max(0.,a.x*3.+.1),2.)*.35;
          vec3 H=normalize(V+uSunDir); c+=uSunCol*pow(max(0.,dot(N,H)),700.)*1.6*nd;
          gl_FragColor=vec4(haze(c,vW,cameraPosition),1.); }` }));
    this.mesh.frustumCulled = false; this._s = new THREE.Vector2();
  }
  update(renderer, scene, cam, scale = 0.5) {
    renderer.getDrawingBufferSize(this._s); const w = Math.max(64, Math.round(this._s.x * scale)), h = Math.max(64, Math.round(this._s.y * scale)); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    // mirror the view about the sea plane
    const c = this.cam, S = new THREE.Matrix4().makeScale(1, -1, 1); S.elements[13] = 2 * SEA;
    const F = new THREE.Matrix4().makeScale(1, -1, 1); // keep winding positive
    c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; c.matrixWorld.copy(S).multiply(cam.matrixWorld).multiply(F); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    c.projectionMatrix.copy(F).multiply(cam.projectionMatrix).multiply(F); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); 
    const B = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); this.mat4.value.copy(B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    this.mesh.visible = false; const t = renderer.getRenderTarget(); renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(t); this.mesh.visible = true;
  }
}
