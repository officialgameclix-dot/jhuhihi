// Collects many small parts and merges them into one mesh per material.
import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export class Build{constructor(){this.m=new Map()}
 add(mat,g,p=[0,0,0],r=[0,0,0],s=1){g=g.clone();if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.morphAttributes={};if(!g.attributes.normal)g.computeVertexNormals();const S=Array.isArray(s)?V(...s):V(s,s,s);g.applyMatrix4(M.compose(V(...p),Q.setFromEuler(E.set(...r)),S));if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return this}
 box(mat,w,h,d,p,r,b=.012){return this.add(mat,new RoundedBoxGeometry(w,h,d,2,Math.min(b,w*.49,h*.49,d*.49)),p,r)}
 rod(mat,pts,r=.014,closed=false,seg=6){const c=pts.length===2?new THREE.LineCurve3(V(...pts[0]),V(...pts[1])):new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal');return this.add(mat,new THREE.TubeGeometry(c,pts.length===2?1:pts.length*5,r,seg,closed))}
 cyl(mat,r0,r1,h,p,r,n=20){return this.add(mat,new THREE.CylinderGeometry(r0,r1,h,n),p,r)}
 lathe(mat,pts,p,r,n=40){return this.add(mat,new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(...a)),n),p,r)}
 done(parent,{cast=true,receive=true}={}){for(const [mat,L] of this.m){const o=new THREE.Mesh(mergeGeometries(L),mat);o.castShadow=cast&&!mat.transparent;o.receiveShadow=receive;parent.add(o)}return parent}}
// surface patch: rows × columns with a skip test per cell
export function patch(R,C,f,skip,flip=false){const P=[],I=[];for(let i=0;i<R;i++)for(let j=0;j<C;j++)P.push(...f(i,j));for(let i=0;i<R-1;i++)for(let j=0;j<C-1;j++){if(skip&&skip(i,j))continue;const a=i*C+j,b=a+1,c=a+C,d=c+1;flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
