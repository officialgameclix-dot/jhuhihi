// node render_wide.js <slug> frames <from> <to> <out.mp4>   |   node render_wide.js <slug> stills t1 t2 ...
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const {spawn}=require('child_process');
const [slug,mode,...args]=process.argv.slice(2);const FPS=30;const root=path.resolve(__dirname,'..');const dir=`${__dirname}/${slug}`;
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>{console.error('PAGEERROR',e.message);process.exit(1);});
 await p.goto(`http://localhost:${srv.address().port}/v2/engine_wide.html?slug=${slug}&style=${process.env.STYLE||""}`);await p.waitForFunction('window.READY===true',null,{timeout:120000});
 const tl=JSON.parse(fs.readFileSync(`${dir}/timeline.json`));
 if(mode==='stills'){for(const t of args){await p.evaluate(t=>renderAt(t),+t);await p.screenshot({path:`${dir}/still_${t}.png`});}await b.close();srv.close();return;}
 const N=Math.round(tl.duration*FPS);const from=+args[0],to=Math.min(N,+args[1]),out=args[2];const t0=Date.now();
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-r',''+FPS,out],{stdio:['pipe','inherit','inherit']});
 for(let i=from;i<to;i++){await p.evaluate(t=>renderAt(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:93});
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
   if(i%300===0)console.log(out,i,'/',to,((Date.now()-t0)/1000|0)+'s');}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();srv.close();console.log('DONE',out);
})();
