#!/usr/bin/env python3
"""mix.py <episode> → out/<episode>.wav. Cues live in data/episodes/<episode>.json under "sound":
{"src":"bus","at":8.0,"from":6.5,"dur":9,"gain":-18,"in":.5,"out":1,"lp":900,"pan":[0,.4]}   gain = RMS of the cue in dBFS.
Dialogue: any audio/voice/<id>.wav named by data/dialogue/<episode>.json is laid in at its time; missing recordings are listed, never faked."""
import json,os,subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=48000;ep=sys.argv[1];E=json.load(open(f'{R}/data/episodes/{ep}.json'));D=sum(s['dur'] for s in E['shots']);N=round(D*SR);M=np.zeros((2,N));rs=np.random.default_rng(5);T0={};a=0
for s in E['shots']:T0[s['id']]=a;a+=s['dur']
AT=lambda c:c['at']+T0.get(c.get('shot'),0)
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def synth(n,d):
    t=np.arange(int(d*SR))/SR
    if n=='drone':return sum(a*np.sin(2*np.pi*f*t+2*np.sin(t*w)) for f,a,w in((41,1,.31),(61.6,.55,.23),(82.7,.3,.41),(123.9,.12,.17)))
    if n=='hum':return sum(a*np.sin(2*np.pi*f*t) for f,a in((100,1),(200,.5),(300,.35),(600,.14),(1200,.05)))+.05*rs.normal(size=len(t))
    if n=='step':e=np.exp(-t*34);return (rs.normal(size=len(t))*e*.8+np.sin(2*np.pi*82*t)*np.exp(-t*26)*1.6)*np.minimum(t/.004,1)+.25*np.roll(rs.normal(size=len(t))*np.exp(-t*50),int(.07*SR))
    if n=='tick':return rs.normal(size=len(t))*np.exp(-t*700)*.6+np.sin(2*np.pi*4300*t)*np.exp(-t*420)+.5*np.sin(2*np.pi*2100*t)*np.exp(-t*260)
    if n=='relay':return rs.normal(size=len(t))*np.exp(-t*160)+np.sin(2*np.pi*190*t)*np.exp(-t*45)*1.2
    if n=='rise':k=t/d;return np.sin(2*np.pi*np.cumsum(46+70*k**3)/SR)*k**2+.5*sosfilt(butter(2,[300,1400],'band',fs=SR,output='sos'),rs.normal(size=len(t)))*k**3
for c in E.get('sound',[]):
    p=f"{R}/audio/sfx/{c['src']}.mp3";at=AT(c);d=c.get('dur',D-at);a=int(c.get('from',0)*SR);x=(load(p)[a:a+int(d*SR)] if os.path.exists(p) else synth(c['src'],d))
    if 'lp' in c:x=sosfilt(butter(3,c['lp'],'low',fs=SR,output='sos'),x)
    if 'hp' in c:x=sosfilt(butter(2,c['hp'],'high',fs=SR,output='sos'),x)
    x=x*10**(c['gain']/20)/np.sqrt((x**2).mean()+1e-12);n=len(x);e=np.ones(n);i,o=int(c.get('in',.02)*SR),int(c.get('out',.02)*SR);e[:i]*=np.linspace(0,1,i);e[n-o:]*=np.linspace(1,0,o);x*=e
    q=c.get('pan',[0,0]);q=np.linspace(q[0],q[1],n);s=int(at*SR);n=min(n,N-s);th=(q[:n]+1)*np.pi/4;M[0,s:s+n]+=x[:n]*np.cos(th)*1.414;M[1,s:s+n]+=x[:n]*np.sin(th)*1.414
missing=[];V=np.zeros((2,N))
f=f'{R}/data/dialogue/{ep}.json'
for l in(json.load(open(f)) if os.path.exists(f) else []):
    p=f"{R}/audio/voice/{l['id']}.wav"
    if not os.path.exists(p):missing.append(l['id']);continue
    x=load(p);e=np.sqrt(np.convolve(x[::48]**2,np.ones(50)/50,'same'));x*=10**(l.get('gain',-16)/20)/np.sqrt((e[e>e.max()*.15]**2).mean()+1e-12);s=int(AT(l)*SR);n=min(len(x),N-s)  # level of the spoken parts only
    u=np.arange(N)/SR;a,b=s/SR,(s+n)/SR;M*=10**(-5/20*np.clip(np.minimum((u-a+.3)/.3,(b+.5-u)/.5),0,1))  # everything else steps back under the line
    V[:,s:s+n]+=x[:n]
M+=V
if 'hardCut' in E:s=int(E['hardCut']*SR);M[:,s:]=0;M[:,s-240:s]*=np.linspace(1,0,240)
pk=np.abs(resample_poly(M,4,1,axis=1)).max();g=min(1,10**(-2/20)/pk);M*=g;os.makedirs(R+'/out',exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',f'{R}/out/{ep}.wav'],input=M.T.astype(np.float32).tobytes(),check=True)
print('dur',D,'limit gain dB',round(20*np.log10(g),1),'missing voices',missing);w=SR//2;print('L/R RMS per 0.5 s',' '.join('%d/%d'%tuple(20*np.log10(np.sqrt((M[c,i:i+w]**2).mean())+1e-6) for c in(0,1)) for i in range(0,N-w+1,w)))
