#!/usr/bin/env python3
"""voice_prep.py <dir of raw takes> → audio/voice/<id>.wav. Trims each take, sets its pieces on the speaking windows of the scene, and gives it the small, hard room of the bus.
Pieces: (from, to, place in the finished file, tempo), all in seconds."""
import os,subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAKES={
'ep1_conductor_01':('conductor_01_0',[(.05,1.3,0,1)]),
'ep1_nikhil_01':('nikhil_01_0',[(.05,1.85,0,1.12)]),
'ep1_conductor_02':('conductor_02_0',[(.08,1.05,0,1),(1.2,2.38,1.38,1)]),
'ep1_nikhil_02':('nikhil_02_1',[(.1,2.85,0,1.12)]),
'ep1_conductor_03':('conductor_03_0',[(.1,1.62,0,1.04),(1.75,3.4,1.58,1)]),
'ep1_boy_01':('boy_01_1',[(.15,.95,0,1),(1.18,4.05,1.02,1.1)])}
WHOLE='ep3_nikhil_01:1 ep3_conductor_01:0 ep3_nikhil_02:0 ep3_friend_01:0 ep4_youth_01:0 ep4_boy_01:0 ep5_nikhil_01:1 ep5_owner_01:0 ep5_nikhil_02:0 ep6_conductor_01:0 ep6_nikhil_01:0 ep6_boy_01:0 ep1_narr_01:1 ep2_narr_01:1 ep3_narr_01:0 ep4_narr_01:1 ep5_narr_01:0 ep6_narr_01:1 ep6_narr_02:1'  # used as they came, trimmed to the speech
OPEN='ep4 ep5 ep6'.split()  # spoken out of doors: no room
ONLY=sys.argv[2:]
def ff(p,af):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-af',af,'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
rs=np.random.default_rng(3);t=np.arange(int(.22*SR))/SR;ir=rs.normal(size=len(t))*np.exp(-t/.035);ir[:int(.004*SR)]=0;ir=sosfilt(butter(2,[250,4200],'band',fs=SR,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
for w in WHOLE.split():
    n,k=w.split(':');q=f'{sys.argv[1]}/{n}_{k}.mp3'
    if ONLY and n not in ONLY or not os.path.exists(q):continue
    x=ff(q,'anull');e=np.sqrt(np.convolve(x**2,np.ones(1200)/1200,'same'));v=np.flatnonzero(e>e.max()*.05);TAKES[n]=(f'{n}_{k}',[(max(0,v[0]/SR-.04),v[-1]/SR+.10,0,1)])
for n,(src,P) in TAKES.items():
    if ONLY and n not in ONLY:continue
    y=np.zeros(8*SR);end=0
    for a,b,at,k in P:
        x=ff(f'{sys.argv[1]}/{src}.mp3',f'atrim={a}:{b},asetpts=PTS-STARTPTS'+(f',atempo={k}' if k!=1 else ''));f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-3*f:]*=np.linspace(1,0,3*f);s=int(at*SR);y[s:s+len(x)]+=x;end=max(end,s+len(x))
    y=y[:end+len(ir)];y=sosfilt(butter(2,95,'high',fs=SR,output='sos'),y);y=y+(0 if 'narr' in n else .06 if n[:3] in OPEN and 'youth' not in n else .22)*fftconvolve(y,ir)[:len(y)]
    if 'friend' in n:y=np.tanh(4*sosfilt(butter(4,[380,3000],'band',fs=SR,output='sos'),y)/abs(y).max())  # down a telephone line
   
    e=np.sqrt(np.maximum(sosfilt(butter(1,18,'low',fs=SR,output='sos'),y**2),0))+1e-5;y*=(np.maximum(e,.12*e.max())/e.max())**-.5;y/=abs(y).max();y=np.tanh(2.2*y);y*=.6/abs(y).max()  # even level, soft peaks
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le',f'{R}/audio/voice/{n}.wav'],input=y.astype(np.float32).tobytes(),check=True);print(n,round(len(y)/SR,2))
