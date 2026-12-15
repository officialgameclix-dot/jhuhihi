const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const [slug,mode]=process.argv.slice(2);const FPS=30;
(async()=>{
 const tl=JSON.parse(fs.readFileSync(`${slug}/timeline.json`));
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+__dirname+'/engine.html');await p.evaluate(tl=>load(tl),tl);
 if(mode==='stills'){
   const ts=process.argv.slice(4).map(Number);
   for(const t of ts){await p.evaluate(t=>render(t),t);await p.screenshot({path:`${slug}/still_${t}.png`});}
   await b.close();return;
 }
 const N=Math.round(tl.duration*FPS);
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-i',`${slug}/vo_fast.wav`,
   '-filter_complex','[1:a]apad,atrim=0:'+(N/FPS)+'[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-r',''+FPS,'-c:a','aac','-b:a','192k','-movflags','+faststart',`${slug}/out.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:92});
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log(slug,'done',N);
})();
