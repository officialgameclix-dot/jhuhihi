#!/usr/bin/env python3
"""Builds out/epN.wav, a per-frame loudness track the picture reacts to (VU needle), subtitle PNG cues and .srt files."""
import json,subprocess,os,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,resample
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=48000;T=json.load(open(R+'/timeline.json'));rs=np.random.RandomState(7);_c={}
def load(n):
    if n not in _c: _c[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{R}/audio/src/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    return _c[n]
bp=lambda x,lo,hi:sosfilt(butter(3,[lo,hi],'band',fs=SR,output='sos'),x);lp=lambda x,f:sosfilt(butter(3,f,'low',fs=SR,output='sos'),x);hp=lambda x,f:sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def ir(sec,dark,pre=0.0):
    n=int(sec*SR);t=np.arange(n)/SR;o=[]
    for _ in range(2):
        x=lp(rs.randn(n),dark)*np.exp(-6.9*t/sec);x=np.concatenate([np.zeros(int(pre*SR)),x]);o.append(x/np.sqrt((x**2).sum()))
    return o
ROOM=ir(1.6,3800,.02);LAKE=ir(4.2,1900,.09);TWIST=ir(3.0,2600,.03)
def rms(x):
    a=np.abs(x);return np.sqrt((x[a>.02*a.max()]**2).mean()+1e-12)
def fade(x,a,b):
    x=x.copy();n=int(a*SR);m=int(b*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def add(M,x,t):
    i=int(t*SR);n=min(x.shape[1],M.shape[1]-i)
    if n>0:M[:,i:i+n]+=x[:,:n]
def wet(x,I,w,dry=1):
    p=np.concatenate([x,np.zeros(len(I[0])-1)]);return np.stack([dry*p+w*fftconvolve(x,I[c]) for c in(0,1)])
def pitch(x,k): return resample(x,int(len(x)/k))
def treat(name,a,b,mode):
    x=load(name)[int(a*SR):int(b*SR)];x=fade(x,.015,.06);x=x/rms(x)*10**(-19/20)
    if mode=='call':return wet(x*1.15,LAKE,.5)
    if mode=='echo':return wet(lp(x,2100)*.75,LAKE,1.1,.45)
    if mode=='below':
        y=pitch(x,.86);return wet(lp(y,1500)*1.1,LAKE,.9,.8)
    if mode=='tape':
        n=len(x);w=np.arange(n)+22*np.sin(np.arange(n)/SR*2*np.pi*3.1)+9*np.sin(np.arange(n)/SR*2*np.pi*9.7);x=np.interp(np.clip(w,0,n-1),np.arange(n),x);x=np.tanh(bp(x,320,3000)*2.4)*.55;x+=rs.randn(n)*.004;return wet(x*1.1,ROOM,.18)
    if mode=='twist':
        s=load('saruli');q=s[int(.1*SR):int(2.6*SR)] if a<48 else s[int(3.4*SR):int(5.85*SR)];q=fade(q,.02,.1);q=q/rms(q)*10**(-23/20)
        n=max(len(x),len(q));z=np.zeros(n);z[:len(x)]+=x;d=wet(z,TWIST,.22);k=min(n,len(q));Q=np.zeros(n);Q[:k]=q[:k];w=wet(Q,TWIST,.7,.75);d[0]+=w[0]*.8;d[1]+=w[1]*1.05;return d
    x=hp(x,70);x=x+.18*lp(x,190);return wet(x,ROOM,.10)
from scipy.ndimage import maximum_filter1d,uniform_filter1d
def vocal(V):
    # voice bus: a little less mud, more presence (what a phone speaker can play), then gentle levelling so soft words are not lost
    P=np.stack([c-.35*bp(c,180,340)+.55*bp(c,1800,5200) for c in V]);q=480;e=np.sqrt(uniform_filter1d((P**2).max(0),q*6)[::q]+1e-10)
    e=uniform_filter1d(maximum_filter1d(e,5),7);g=np.minimum(4.0,(np.maximum(e,.012)/.10)**-.5);g=np.where(e<.012,np.minimum(g,1.6),g)
    return P*np.interp(np.arange(V.shape[1]),np.arange(len(g))*q,g)
BED,UNDER=10**(-2.5/20),10**(-13/20)  # effects level alone, and how far they step back while someone speaks
os.makedirs(R+'/out',exist_ok=True);env={}
def stamp(t):return '%02d:%02d:%02d,%03d'%(t//3600,t%3600//60,t%60,round(t%1*1000)%1000)
for e in T['episodes']:
    if len(sys.argv)>1 and e['id'] not in sys.argv[1:]:continue
    N=int(e['dur']*SR);V=np.zeros((2,N));B=np.zeros((2,N));srt=[]
    for i,c in enumerate(e['vo']):
        n,a,b,t,txt=c[:5];add(V,treat(n,a,b,c[5] if len(c)>5 else ''),t);srt.append((t,min(t+(b-a)+.35,e['vo'][i+1][3]-.04 if i+1<len(e['vo']) else e['dur']-.1),txt.replace('|','\n')))
    for s in e['sfx']:
        n,t,d,g=s[:4];x=load(n);L=int(d*SR)
        if len(s)>4:
            xf=int(.8*SR);y=x[:-xf].copy();y[:xf]=y[:xf]*np.linspace(0,1,xf)+x[-xf:]*np.linspace(1,0,xf);x=np.resize(np.roll(y,-int(3.1*SR)%len(y)),L);fi=fo=min(1.2,d/3)
        else:x=x[:L];fi,fo=.02,min(.8,d/3)
        x=fade(x,fi,fo);x=x/rms(x)*10**(g/20);dl=int(.011*SR);y=np.stack([x,np.concatenate([np.zeros(dl),x[:-dl]])*.93]) if len(s)>4 else np.stack([x,x]);add(B,y,t)
    # synthesised low heartbeat of the lake: a sub swell under every reveal
    tt=np.arange(N)/SR;h=np.ones(N)
    for a,b,k in e['hush']:
        w=.18;h=np.minimum(h,1-(1-k)*np.clip((tt-a)/w,0,1)*np.clip((b-tt)/w,0,1) if b<e['dur']-.01 else 1-(1-k)*np.clip((tt-a)/.4,0,1))
    sp=uniform_filter1d(np.abs(V).max(0),2400)[::480];talk=np.clip(sp/.03,0,1);talk=uniform_filter1d(maximum_filter1d(talk,45),23)
    duck=UNDER**np.interp(np.arange(N),np.arange(len(talk))*480,talk);VV=vocal(V)
    B*=h*duck*BED;X=VV+B
    act=np.interp(np.arange(N),np.arange(len(sp))*480,sp)>.03;lev=lambda Z:10*np.log10((bp(Z.mean(0),300,4000)[act]**2).mean());print(e['id'],'voice over effects, 300-4000 Hz: %.1f dB'%(lev(VV)-lev(B)));X=np.stack([hp(c,28) for c in X]);f=int(.35*SR);X[:,-f:]*=np.linspace(1,0,f)
    wav=f"{R}/out/{e['id']}.raw.wav";raw=(np.clip(X*.8,-1,1).T).astype(np.float32).tobytes()
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_f32le',wav],input=raw,check=True)
    j=subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','loudnorm=I=-14:TP=-1.2:LRA=12:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;m=json.loads(j[j.rindex('{'):])
    # loudness by plain gain, then an oversampled limiter: dynamics (and the silences) stay as mixed
    G=-14-float(m['input_i']);subprocess.run(['ffmpeg','-y','-v','error','-i',wav,'-af',f"volume={G+.7}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=90:level=false,aresample=48000",'-ar','48000','-c:a','aac','-b:a','256k',f"{R}/out/{e['id']}.m4a"],check=True);os.remove(wav);print(e['id'],m['input_i'],m['input_tp'],m['input_lra'])
    fr=int(e['dur']*24);lv=[float(np.sqrt((V[:,int(q/24*SR):int((q+1)/24*SR)]**2).mean())) for q in range(fr)];mx=np.percentile(lv,97);env[e['id']]=[round(min(1,v/mx),3) for v in lv]
    open(f"{R}/out/{e['id']}.srt",'w').write('\n'.join(f"{i+1}\n{stamp(a)} --> {stamp(b)}\n{x}\n" for i,(a,b,x) in enumerate(srt)))
p=R+'/src/levels.json';old=json.load(open(p)) if os.path.exists(p) else {};old.update(env);json.dump(old,open(p,'w'))
