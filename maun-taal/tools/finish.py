#!/usr/bin/env python3
"""frames + audio → out/epN.mp4 (captions burned in), out/epN_clean.mp4 (no text). usage: finish.py [1 2 3]"""
import json,subprocess,sys,os,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R);T=json.load(open('timeline.json'))
ts=lambda t:'%d:%02d:%05.2f'%(t//3600,t%3600//60,t%60)
for k in (map(int,sys.argv[1:]) or [1,2,3]) if len(sys.argv)>1 else [1,2,3]:
    e=T['episodes'][k-1];N=round(e['dur']*T['fps']);n=len(glob.glob(f'frames/ep{k}/*.jpg'));assert n==N,f'ep{k}: {n}/{N} frames'
    L=["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","WrapStyle: 2","ScaledBorderAndShadow: yes","","[V4+ Styles]","Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
     "Style: S,Tiro Devanagari Hindi,58,&H00DCE8EE,&H0,&H78000000,&H96000000,0,0,0,0,100,100,0,0,1,2.2,2.5,2,90,90,455,1","Style: Q,Tiro Devanagari Hindi,60,&H0088BCF4,&H0,&H78000000,&H96000000,0,0,0,0,100,100,0,0,1,2.2,2.5,2,90,90,455,1",
     "Style: T,Tiro Devanagari Hindi,46,&H28DCE8EE,&H0,&H96000000,&HB4000000,0,0,0,0,100,100,0,0,1,1.4,2,8,90,90,215,1","Style: E,Tiro Devanagari Hindi,64,&H00DCE8EE,&H0,&H78000000,&H96000000,0,0,0,0,100,100,0,0,1,1.5,2,5,90,90,0,1","","[Events]","Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    V=e['vo']
    for i,c in enumerate(V):
        t=c[3];z=min(t+c[2]-c[1]+.35,V[i+1][3]-.04 if i+1<len(V) else e['dur']-.1);m=c[5] if len(c)>5 else '';L.append(f"Dialogue: 0,{ts(t)},{ts(z)},{'Q' if m in('call','echo','below','tape') else 'S'},,0,0,0,,{{\\fad(140,160)}}"+c[4].replace('|','\\N'))
    L.append(f"Dialogue: 1,{ts(.25)},{ts(4.4)},T,,0,0,0,,{{\\fad(500,700)}}मौनताल  ·  {e['part']}  ·  {e['title']}")
    open(f'out/ep{k}.ass','w').write('\n'.join(L)+'\n')
    enc=['-c:v','libx264','-preset','medium','-crf','19','-maxrate','12M','-bufsize','20M','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','copy','-t',str(e['dur']),'-movflags','+faststart']
    base='scale=out_color_matrix=bt709:out_range=tv'
    for o,vf in((f'out/ep{k}_clean.mp4',base),(f'out/ep{k}.mp4',f"{base},ass=out/ep{k}.ass:fontsdir=assets")):
        subprocess.run(['ffmpeg','-y','-v','error','-framerate',str(T['fps']),'-i',f'frames/ep{k}/%05d.jpg','-i',f'out/ep{k}.m4a','-vf',vf,*enc,o],check=True);print(o,round(os.path.getsize(o)/1e6,1),'MB')
