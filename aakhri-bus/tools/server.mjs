import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const T={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.css':'text/css'};
export function serve(port=0){return new Promise(r=>{const s=http.createServer((q,a)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
 if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(p).pipe(a)});s.listen(port,'127.0.0.1',()=>r({s,port:s.address().port}))})}
if(process.argv[1]===fileURLToPath(import.meta.url)){const {port}=await serve(8080);console.log(`http://localhost:${port}/`)}
