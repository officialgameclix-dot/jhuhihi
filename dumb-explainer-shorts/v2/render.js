// node render.js <slug> [stills t1 t2 ...]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const {spawn}=require('child_process');
const [slug,mode,...ts]=process.argv.slice(2);const FPS=30;const root=__dirname;
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{
 const port=srv.address().port;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('pageerror',e=>{console.error('PAGEERROR',slug,e.message);process.exit(1);});
 p.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text());});
 await p.goto(`http://localhost:${port}/engine.html?slug=${slug}&style=${process.env.STYLE||""}`);await p.waitForFunction('window.READY===true',null,{timeout:120000});
 const tl=JSON.parse(fs.readFileSync(`${root}/${slug}/timeline.json`));
 if(mode==='stills'){const out=[];for(const t of ts){await p.evaluate(t=>renderAt(t),+t);const f=`${root}/${slug}/still_${t}.png`;await p.screenshot({path:f});out.push(f);}
   await b.close();srv.close();return;}
 const N=Math.round(tl.duration*FPS);const t0=Date.now();
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-i',`${root}/${slug}/vo_fast.wav`,
   '-filter_complex','[1:a]apad,atrim=0:'+(N/FPS)+'[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-r',''+FPS,'-c:a','aac','-b:a','192k','-movflags','+faststart',`${root}/${slug}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<N;i++){await p.evaluate(t=>renderAt(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:93});
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
   if(i%150===0)console.log(slug,i,'/',N,((Date.now()-t0)/1000|0)+'s');}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();srv.close();console.log(slug,'DONE');
})();
