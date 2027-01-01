#!/usr/bin/env python3
"""Builds the cast as rigged GLB files from the CC0 MakeHuman data (npm package ara3d-data 1.4.0, data files only).
usage: build_characters.py <ara3d-data/package/assets> [name ...]   → assets/characters/<name>.glb"""
import json,struct,gzip,sys,os,io
import numpy as np
from PIL import Image,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=sys.argv[1];OUT=R+'/assets/characters';os.makedirs(OUT,exist_ok=True)
NT={'Float32Array':'<f4','Uint32Array':'<u4','Uint16Array':'<u2','Int16Array':'<i2','Uint8Array':'u1'}
def pack(p):
    b=gzip.decompress(open(f'{SRC}/{p}','rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n;o+=-o%4
    return h['meta'],{a['name']:np.frombuffer(b,NT[a['type']],a['length'],o+a['offset']).copy() for a in h['arrays']}
BM,BA=pack('base.pack');TM,TA=pack('targets.pack');CAT=json.load(open(SRC+'/catalog.json'))
BASE=BA['positions'].reshape(-1,3).astype(float);NV=len(BASE)
def target(name):
    o,n,s=TM['targets'][name];c=lambda k:(np.cumsum(TA[k+'lo'][o:o+n].astype(np.int64)|(TA[k+'hi'][o:o+n].astype(np.int64)<<8))&0xffff).astype(np.uint16).astype(np.int16)*s
    i=TA['idx'][o:o+n].astype(np.int64)
    if n>1 and (np.diff(i)<=0).any():i=np.cumsum(i)&0xffff
    return i,np.stack([c('x'),c('y'),c('z')],1)
def add(P,name,w):
    if abs(w)<1e-4:return
    if name not in TM['targets']:return
    i,d=target(name);P[i]+=d*w
def shape(c):
    P=BASE.copy();g=c['gender'];yr=c['age'];a=(yr-1)/48 if yr<25 else .5+(yr-25)/130
    if a<.5:
        young=max(0,(a-.1875)*3.2);baby=max(0,1-a*5.333);child=max(0,min(1,5.333*a)-young);age={'child':child+baby,'young':young}
    else:age={'old':(a-.5)*2,'young':1-(a-.5)*2}
    lv=lambda v:{'min':max(0,1-2*v),'average':1-abs(2*v-1),'max':max(0,2*v-1)}
    mu,we=lv(c.get('muscle',.5)),lv(c.get('weight',.5));h=c.get('height',.5)
    for gn,gw in(('male',g),('female',1-g)):
        for an,aw in age.items():
            for rn,rw in c['race'].items():add(P,f'macrodetails/{rn}-{gn}-{an}',gw*aw*rw)
            for mn,mw in mu.items():
                for wn,ww in we.items():
                    w=gw*aw*mw*ww;b=f'{gn}-{an}-{mn}muscle-{wn}weight';add(P,'macrodetails/universal-'+b,w);add(P,f'macrodetails/height/{b}-{"maxheight" if h>.5 else "minheight"}',w*abs(h*2-1));add(P,f'macrodetails/proportions/{b}-idealproportions',w*c.get('prop',.3))
    for k,v in c.get('mod',{}).items():
        for s in(('l-','r-') if k.startswith('*') else ('',)):
            cat,n=k.lstrip('*').split('/');add(P,f'{cat}/{s}{n}',v)
    return P
def fit(A,M,P):
    r=A['refs'].reshape(-1,3);w=A['weights'].reshape(-1,3);o=A['offsets'].reshape(-1,3)
    sc=np.array([abs(P[s[0]][k]-P[s[1]][k])/s[2] if s else 1. for k,s in enumerate(M['scale'])]) if M['scale'] else 1.
    return (P[r]*w[...,None]).sum(1)+o*sc
WO,WB,WV=BA['wOff'],BA['wBone'],BA['wVal'];NB=len(BM['bones']);W=np.zeros((NV,NB))
for v in range(NV):W[v,WB[WO[v]:WO[v+1]]]=WV[WO[v]:WO[v+1]]
def top4(w):
    i=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i,1);s=x.sum(1,keepdims=True);s[s==0]=1;return i.astype('<u2'),(x/s).astype('<f4')
EX={'blink':['eye-left-closure','eye-right-closure'],'squint':['eye-left-slit','eye-right-slit'],'wide':['eye-left-opened-up','eye-right-opened-up'],'smile':['mouth-corner-puller'],'open':['mouth-open'],'part':['mouth-part-later'],'pursed':['mouth-protusion'],'browUp':['eyebrows-left-inner-up','eyebrows-right-inner-up'],'browDown':['eyebrows-left-down','eyebrows-right-down'],'sad':['mouth-depression']}
# ---------- textures
def img(n):return Image.open(f'{SRC}/textures/{n}')
def jpg(im,q=92):
    b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q);return b.getvalue(),'image/jpeg'
def png(im):
    b=io.BytesIO();im.save(b,'PNG');return b.getvalue(),'image/png'
def nrm(im,k,r):
    g=im.convert('L');h=(np.asarray(g,float)-np.asarray(g.filter(ImageFilter.GaussianBlur(r)),float))/255;gy,gx=np.gradient(h);n=np.stack([-gx*k,gy*k,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return Image.fromarray(((n*.5+.5)*255).astype(np.uint8))
def skin(c):
    acc=0
    for n,w in c['skin'].items():acc=acc+w*(np.asarray(img(f'skin_{n}.jpg').convert('RGB').resize((2048,2048),Image.LANCZOS),float)/255)**2.2
    return Image.fromarray((np.clip(acc*np.array(c['tone']),0,1)**(1/2.2)*255).astype(np.uint8))
# ---------- cloth drawn over the body (sari, shawls). Radii come from the body itself, so the cloth really lies on it.
ID={b['name']:i for i,b in enumerate(BM['bones'])};PAR=[ID[b['parent']] if b['parent'] else -1 for b in BM['bones']]
def under(b,a):
    while b>=0:
        if b==a:return True
        b=PAR[b]
    return False
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def armsdown(P,w,J,a=.72):
    Q=np.zeros_like(P);rest=np.ones(len(P))
    for sd,sg in(('L',-1),('R',1)):
        c=J['upperarm01.'+sd+'____head'];k=w[:,[i for i in range(NB) if under(i,ID['upperarm01.'+sd])]].sum(1);rest-=k;Q+=k[:,None]*((P-c)@rz(sg*a).T+c)
    return Q+rest[:,None]*P
def noise2(a,b,seed,sm):
    g=np.random.default_rng(seed).standard_normal((a,b));g=gaussian_filter(g,sm);return g/g.std()
def grid(nr,nc):
    i=np.arange((nr-1)*(nc-1)).reshape(nr-1,nc-1);r,c=np.divmod(i.ravel(),nc-1);a=r*nc+c;t=np.concatenate([np.stack([a,a+1,a+nc],1),np.stack([a+1,a+nc+1,a+nc],1)]);return np.stack([t,t],-1)
def drape(V,J,kind,seed):
    """kind 'hood' (end of a sari over the head and shoulders), 'shawl' (over the shoulders), 'skirt'"""
    nc=97;hd=V[(W[:,ID['head']]>.6)];top=hd[:,1].max();hc=np.array([0,(hd[:,1].max()+hd[:,1].min())/2+.35,hd[:,2].mean()+.05]);sh=J['upperarm01.L____head'][1];hip=J['upperleg01.L____head'][1];rows=[]
    if kind=='hood':
        for e in np.linspace(88,0,16):rows.append((e,hc,2.05,0))
        for y in np.linspace(hc[1]-.12,sh-2.6,34):
            t=(hc[1]-y)/(hc[1]-sh);rows.append((0,np.array([0,y,hc[2]*(1-min(t,1))+min(t,1)*-.25]),2.05+1.35*np.clip((t-.5)/.7,0,1),t))
    elif kind=='shawl':
        for y in np.linspace(sh+1.05,sh-4.3,44):rows.append((0,np.array([0,y,-.3]),2.55,(sh+1.05-y)/3))
    else:
        for y in np.linspace(hip+1.1,V[:,1].min()+.45,56):rows.append((0,np.array([0,y,0.]),np.pi,(hip+1.1-y)/3))
    TH=np.array([np.linspace(-r[2],r[2],nc) for r in rows]);Rr=np.zeros((len(rows),nc))
    for i,(e,C,_,t) in enumerate(rows):
        er=np.radians(e);d=np.stack([np.sin(TH[i])*np.cos(er),np.full(nc,np.sin(er)),-np.cos(TH[i])*np.cos(er)],1);X=V-C
        if e==0:m=abs(X[:,1])<.22;X=X[m]*[1,0,1]
        l=np.linalg.norm(X,axis=1);k=(X/l[:,None])@d.T;r=np.where(k>.985,l[:,None]*k,0).max(0);Rr[i]=r
    for i in range(len(rows)):
        z=Rr[i]==0
        if z.any():Rr[i][z]=np.interp(np.flatnonzero(z),np.flatnonzero(~z),Rr[i][~z]) if (~z).any() else Rr[i-1]
    relax={'hood':.985,'shawl':.992,'skirt':.998}[kind]
    for i in range(1,len(rows)):Rr[i]=np.maximum(Rr[i],Rr[i-1]*relax)
    Rr=gaussian_filter(Rr,(1.2,1.6),mode='nearest');T=np.array([r[3] for r in rows])[:,None];n1=noise2(len(rows),nc,seed,(9,2.0));n2=noise2(len(rows),nc,seed+1,(5,5));amp=np.clip(T,0.12,1.2)*(.16 if kind=='skirt' else .085);Rr+=.13+amp*np.abs(n1)+.05*np.clip(T,0,1)*n2
    if kind=='skirt':f=np.exp(-((np.abs(TH)-np.pi)/.55)**2);Rr+=f*np.clip(T,0,1)*.14*np.sin(TH*46)
    E=np.radians([[r[0]] for r in rows]);C=np.array([r[1] for r in rows]);Q=np.stack([C[:,[0]]+Rr*np.sin(TH)*np.cos(E),C[:,[1]]+Rr*np.sin(E),C[:,[2]]-Rr*np.cos(TH)*np.cos(E)],-1)
    if kind!='skirt':Q[...,1]-=np.clip(T-.75,0,2)*.35*n2
    ok=[i for i in range(NB) if (any(k in BM['bones'][i]['name'] for k in(('spine','pelvis','upperleg','lowerleg','root') if kind=='skirt' else ('spine','neck','head','root'))))];Wb=np.zeros_like(W);Wb[:,ok]=W[:,ok];g=Wb.sum(1)>.5;_,ii=cKDTree(V[g]).query(Q.reshape(-1,3),k=6);w=Wb[g][ii].mean(1);w/=w.sum(1,keepdims=True)
    w=gaussian_filter(w.reshape(len(rows),nc,NB),(2.5,2.5,0),mode='nearest').reshape(-1,NB);v=np.cumsum(np.r_[0,np.linalg.norm(np.diff(Q[:,nc//2],axis=0),axis=1)]);uv=np.stack([np.tile(np.linspace(0,1,nc)*(3.0 if kind!='skirt' else 4.5),(len(rows),1)),np.tile(v[:,None]/5,(1,nc))],-1)
    return Q.reshape(-1,3),grid(len(rows),nc),uv.reshape(-1,2),w
def weave(col,border,stripe=0,N=512):
    r=np.random.default_rng(4);y,x=np.mgrid[0:N,0:N];a=np.ones((N,N,3))*np.array(col);a*=(1+.10*np.sin(x*np.pi/2)*np.sin(y*np.pi/2)+.07*gaussian_filter(r.standard_normal((N,N)),(0,3),mode='wrap')*3+.07*gaussian_filter(r.standard_normal((N,N)),(3,0),mode='wrap')*3)[...,None]
    if stripe:a*=np.where((x//stripe)%4==0,.72,1)[...,None]
    dots=((x%64-32)**2+(y%64-32)**2<20);
    if border is not None:a[dots]=np.array(border)*.8
    return jpg(Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype(np.uint8)))
def facemask(P):  # where a beard grows, from the face's own proportions
    h=W[:,ID['head']]+W[:,ID['jaw']]+sum(W[:,i] for i in range(NB) if under(i,ID['jaw']) or under(i,ID['head']));nz=P[P[:,2].argmax()] ;f=P[(h>.5)];ey=P[(W[:,ID['eye.L']]>.5)].mean(0);chin=f[(abs(f[:,0])<.15)&(f[:,2]>ey[2]-.3)];chin=chin[chin[:,1]<ey[1]-.6];cy=chin[chin[:,2]>ey[2]-.2][:,1].min();L=ey[1]-cy;q=(ey[1]-P[:,1])/L;x=abs(P[:,0]);z=P[:,2]-ey[2]
    D=np.zeros_like(P);add(D,'expression/units/caucasian/mouth-open',1);line=q[(x<.12)&(D[:,1]<-.15)&(z>.1)].min()-.632
    sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1));jaw=sm(.50,.72,q+.16*sm(.25,.75,x))*(1-sm(1.25,1.5,q))*sm(-1.15,-.55,z)*(h>.4);lip=sm(.475,.53,q-line)*(1-sm(.59,.625,q-line))*(1-sm(.19,.38,x))*(z>-.1);mouth=np.exp(-((q-line-.70)/.065)**2)*(x<.30)*(z>-.1);return np.clip(jaw*(1-mouth),0,1),lip,q
# ---------- glb
class GLB:
    def __init__(s):
        s.b=bytearray();s.j=dict(asset=dict(version='2.0',generator='aakhri-bus',copyright='Derived from MakeHuman data, CC0 1.0'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[],textures=[],images=[],samplers=[dict(magFilter=9729,minFilter=9987)],skins=[])
    def view(s,d,t=None):
        s.b+=b'\0'*(-len(s.b)%4);v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(d));s.b+=d
        if t:v['target']=t
        s.j['bufferViews'].append(v);return len(s.j['bufferViews'])-1
    def acc(s,a,ty,t=34962,mm=False):
        ct={'f4':5126,'u4':5125,'u2':5123}[a.dtype.str[1:]];x=dict(bufferView=s.view(a.tobytes(),t),componentType=ct,count=a.size if ty=='SCALAR' else len(a),type=ty)
        if mm:x['min']=a.min(0).tolist();x['max']=a.max(0).tolist()
        s.j['accessors'].append(x);return len(s.j['accessors'])-1
    def tex(s,t):
        d,m=t;s.j['images'].append(dict(bufferView=s.view(d),mimeType=m));s.j['textures'].append(dict(sampler=0,source=len(s.j['images'])-1));return dict(index=len(s.j['textures'])-1)
    def save(s,p):
        s.b+=b'\0'*(-len(s.b)%4);s.j['buffers']=[dict(byteLength=len(s.b))];js=json.dumps(s.j).encode();js+=b' '*(-len(js)%4)
        open(p,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(s.b))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(s.b),0x004E4942)+bytes(s.b))
def normals(P,T):
    n=np.zeros_like(P);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],f)
    l=np.linalg.norm(n,axis=1,keepdims=True);l[l==0]=1;return n/l
def tris(fv,fu,fs=None):
    n=4 if fs is None or len(fv)==4*len(fs) else 3;q,u=fv.reshape(-1,n),fu.reshape(-1,n)
    if n==3:return np.stack([q,u],-1)
    k=slice(None) if fs is None else fs==4
    return np.concatenate([np.stack([q[:,[0,1,2]],u[:,[0,1,2]]],-1),np.stack([q[:,[0,2,3]],u[:,[0,2,3]]],-1)[k]])
def strands(c,P,parts,n,length,seed=3,hl=None):
    k,Q,T,uv,w,_,_m=next(p for p in parts if p[0]=='hair');r=np.random.default_rng(seed);m=next(x for x in CAT['hair'] if x['id']==c['hair'])['material'];al=np.asarray(img(m['diffuse']).convert('RGBA'),float)[...,3]/255;V=T[...,0];N=normals(Q,V);A=Q[V];ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1);i=r.choice(len(V),n,p=ar/ar.sum());b=r.dirichlet([1,1,1],n);p0=(A[i]*b[...,None]).sum(1);u=(uv[T[i][...,1]]*b[...,None]).sum(1);a=al[np.clip(((1-u[:,1]%1)*al.shape[0]).astype(int),0,al.shape[0]-1),np.clip((u[:,0]%1*al.shape[1]).astype(int),0,al.shape[1]-1)];nn=(N[V[i]]*b[...,None]).sum(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    cr=np.array([Q[:,0].mean()+.10,Q[:,1].max(),np.quantile(Q[:,2],.38)]);cen=np.array([0,(Q[:,1].max()+np.quantile(Q[:,1],.1))/2,Q[:,2].mean()]);ok=(a>.5)&((nn*(p0-cen)).sum(1)>.2);p0,nn=p0[ok],nn[ok]
    if hl is not None:
        bf=BA['faceVerts'].reshape(-1,4);bt=np.concatenate([bf[:,[0,1,2]],bf[:,[0,2,3]]]);BN=normals(P,bt);bt=bt[hl[bt].mean(1)>.10];B=P[bt];ar=np.linalg.norm(np.cross(B[:,1]-B[:,0],B[:,2]-B[:,0]),axis=1)*np.clip(hl[bt].mean(1)*2.2,.15,1);i=r.choice(len(bt),n,p=ar/ar.sum());b=r.dirichlet([1,1,1],n);p1=(B[i]*b[...,None]).sum(1);n1=(BN[bt[i]]*b[...,None]).sum(1);p0=np.concatenate([p0,p1]);nn=np.concatenate([nn,n1/np.linalg.norm(n1,axis=1,keepdims=True)])
        ok=p0[:,2]>np.quantile(Q[:,2],.62);p0,nn=p0[ok],nn[ok]  # the rest is under the veil
    n=len(p0);d=p0-cr+r.normal(0,.16,(n,3))+np.array([0,-.25,0]);d+=.05*np.sin(p0[:,[1,2,0]]*5+1.3);d=d if hl is None else np.stack([np.sign(p0[:,0])*(.9+.1*r.random(n)),np.full(n,-.30),np.full(n,-.95)],1)+r.normal(0,.05,(n,3));d-=(d*nn).sum(1,keepdims=True)*nn;d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-6;side=np.cross(d,nn);front=np.clip((p0[:,2]-np.quantile(Q[:,2],.7))/.4,0,1)*np.clip((np.quantile(Q[:,1],.75)-p0[:,1])/.3,0,1);L=length*r.uniform(.55,1.25,n)*(1-.5*front*(hl is None));wd=r.uniform(.007,.014,n);lift=r.uniform(.004,.05 if hl is None else .018,n);tw=r.normal(0,.35,n);side=side*np.cos(tw)[:,None]+nn*np.sin(tw)[:,None];S=5;Ps=[];C=[];g=r.uniform(.5,1.6,n)
    for j in range(S):
        t=j/(S-1);s=L*t;q=p0+d*s[:,None]+nn*(lift*np.sin(t*2.2)+.006-s*s/(2*(1.15 if hl is None else .92)))[:,None]+np.array([0,-1,0])*(s*s*.10)[:,None];h=side*(wd*(1-t**2.2)*.5+.0008)[:,None];Ps+=[q-h,q+h];C+=[np.stack([g*(.6+.5*t)]*3,1)]*2
    Ps=np.stack(Ps,1);C=np.stack(C,1);ix=np.arange(n)[:,None]*2*S;F=[]
    for j in range(S-1):F+=[ix+np.array([[2*j,2*j+1,2*j+2]]),ix+np.array([[2*j+1,2*j+3,2*j+2]])]
    F=np.concatenate(F);X=Ps.reshape(-1,3);_,ii=cKDTree(Q).query(X);ww=w[ii];NX=np.repeat(nn,2*S,0)*.8+np.tile(np.array([[-.35],[.35]]),(n*S,1))*np.repeat(side,2*S,0);NX/=np.linalg.norm(NX,axis=1,keepdims=True)
    parts.append(('strands',X,np.stack([F,F],-1),np.tile([[0.,0.]],(len(X),1)),ww,None,dict(name='strand',vc=C.reshape(-1,3),nor=NX,map=jpg(Image.new('RGB',(4,4),tuple(int(255*x**(1/2.2)) for x in np.array(c['hairCol'])*1.25))),rough=.5)))
def extras(c,P,J,parts,lp,HX,hl):
    strands(c,P,parts,*c.get('strand',(9000,.46)),hl=hl if c['gender']<.5 else None)
    V=None
    for kind,col,border,stripe in c.get('cloth',[]):
        if V is None:
            lo=[i for i in range(NB) if any(under(i,ID['lowerarm01.'+x]) for x in 'LR')];far=np.array([0,0,-.01]);f=lambda X,w:np.where((w[:,lo].sum(1)>.25)[:,None],far,armsdown(X,w,J));V=f(P,W)
            for k,Q,T,uv,w,mo,mt in parts:
                if k in('hair','outfit'):V=np.concatenate([V,f(Q,w)])
        # the support uses skin, hair and clothes; weights always come from the skin
        Q,T,uv,w=drapeV(V,J,kind,7+len(kind));parts.append((kind,Q,T,uv,w,None,dict(name='drape',map=weave(col,border,stripe),rough=.95)))
    def shells(name,mask,L,length,droop,col,back=0):
        bf,bu=BA['faceVerts'].reshape(-1,4),BA['faceUVs'].reshape(-1,4);k=(mask[bf].max(1)>.05);N=normals(P,tris(bf,bu)[...,0]);T0=tris(bf[k],bu[k]);used=np.unique(T0[...,0]);re=np.full(NV,-1);re[used]=np.arange(len(used));Qs=[];Ts=[];Ws=[];C=[];Us=[];M={e:[] for e in HX};n=len(used);X=P[used];uv=np.stack([X[:,0]*1.9,X[:,1]*1.9],1)
        for l in range(L):
            t=l/(L-1);d=N[used]*length*t*mask[used][:,None]**.5+np.array([0,-droop,-back])*t*t+np.stack([np.sign(X[:,0])*droop*.6*t*t,0*X[:,0],0*X[:,0]],1);Qs.append(X+N[used]*.006+d);Ts.append(np.stack([re[T0[...,0]]+l*n]*2,-1));Ws.append(W[used]);Us.append(uv);C.append(np.stack([mask[used],np.full(n,t),np.zeros(n)],1))
            for e in HX:M[e].append(HX[e][used])
        parts.append((name,np.concatenate(Qs),np.concatenate(Ts),np.concatenate(Us),np.concatenate(Ws),{e:np.concatenate(M[e]) for e in HX},dict(name=name,vc=np.concatenate(C),map=jpg(Image.new('RGB',(4,4),tuple(int(255*x**(1/2.2)) for x in col))),rough=.7)))
    if c.get('moustache'):a,col=c['moustache'];shells('moustache',lp,14,.07*a,.035*a,col)
    if c['hair']!='short02' and c['gender']>.5:shells('hairline',np.clip(hl,0,1),7,.05,0,c['hairCol'],.05)
def drapeV(V,J,kind,seed):
    global W
    keep=W;W=np.concatenate([W,np.zeros((len(V)-len(W),NB))])
    try:return drape(V,J,kind,seed)
    finally:W=keep
def loop(Q,T,uv,w,relax=0):
    """evens out skin weights and folds, then one step of Loop subdivision, so collars and sleeves keep round edges"""
    n=len(Q);V=T[...,0];E=np.concatenate([V[:,[0,1]],V[:,[1,2]],V[:,[2,0]]]);O=np.concatenate([V[:,2],V[:,0],V[:,1]]);UE=np.concatenate([T[:,[0,1],1],T[:,[1,2],1],T[:,[2,0],1]]);e,inv,cnt=np.unique(np.sort(E,1),axis=0,return_inverse=True,return_counts=True);inv=inv.reshape(-1);deg=np.bincount(e.ravel(),minlength=n).astype(float);bd=np.zeros(n,bool);be=e[cnt==1];bd[be.ravel()]=True
    def nb(X,ed):
        a=np.zeros_like(X);np.add.at(a,ed[:,0],X[ed[:,1]]);np.add.at(a,ed[:,1],X[ed[:,0]]);return a
    Q,w=Q.copy(),w.copy();dg=np.maximum(deg,1)[:,None];bg=np.maximum(np.bincount(be.ravel(),minlength=n),1)[:,None]
    Q=Q+normals(Q,V)*.045
    for _ in range(relax):w=.5*w+.5*nb(w,e)/dg
    for k in range(min(relax,4)):
        for f in(.5,-.45):Q=Q+f*np.where(bd[:,None],nb(Q,be)/bg-Q,nb(Q,e)/dg-Q)
    def up(X):
        o=np.zeros((len(e),X.shape[1]));np.add.at(o,inv,X[O]);m=X[e].sum(1);i=(cnt==2)[:,None];mid=np.where(i,.375*m+.125*o,.5*m);b=.375/dg*np.ones_like(dg);old=np.where(bd[:,None],.75*X+.25*nb(X,be)/bg,X*(1-b*dg)+b*nb(X,e));return np.concatenate([old,mid])
    ue,ui=np.unique(np.sort(UE,1),axis=0,return_inverse=True);ui=ui.reshape(-1);f=len(V);pm=n+inv.reshape(3,f).T;um=len(uv)+ui.reshape(3,f).T;A=np.stack([T[...,0],T[...,1]],-1);B=np.stack([pm,um],-1)
    T2=np.concatenate([np.stack([A[:,0],B[:,0],B[:,2]],1),np.stack([A[:,1],B[:,1],B[:,0]],1),np.stack([A[:,2],B[:,2],B[:,1]],1),np.stack([B[:,0],B[:,1],B[:,2]],1)]);return up(Q),T2,np.concatenate([uv,uv[ue].mean(1)]),up(w)
def build(name,c):
    P=shape(c);g=GLB();HX={}
    for k,v in EX.items():
        D=np.zeros_like(P)
        for t in v:add(D,'expression/units/caucasian/'+t,1)
        HX[k]=D
    parts=[];dele=np.zeros(NV,bool)
    def proxy(kind,pid,mat):
        M,A=pack(f'proxies/{kind}_{pid}.pack');Q=fit(A,M,P);r=A['refs'].reshape(-1,3);w=A['weights'].reshape(-1,3);ww=np.einsum('ijk,ij->ik',W[r],np.clip(w,0,None))
        if kind in('outfit','shoes'):dele[A['deleteVerts']]=True
        mo={k:(D[r]*w[...,None]).sum(1) for k,D in HX.items()} if kind in('eyebrows','eyelashes','teeth') else None
        parts.append((kind,Q,tris(A['faceVerts'],A['faceUVs'],A['faceSizes']),A['uvs'].reshape(-1,2),ww,mo,mat));return Q
    for o in c['outfit']:
        m=next(x for x in CAT['outfits'] if x['id']==o['id'])['material'];t=img(m['dye'] if o.get('dye',True) else m['diffuse']).convert('RGB')
        if 'gain' in o:t=Image.fromarray(np.clip(np.asarray(t,float)*o['gain'],0,255).astype(np.uint8))
        proxy('outfit',o['id'],dict(name='cloth',map=jpg(t),normal=jpg(img(m['normal'])) if 'normal' in m else None,rough=.92,top=o.get('top'),bottom=o.get('bottom')))
        if c.get('relax'):k,Q,T,uv,w,mo,mt=parts[-1];parts[-1]=(k,*loop(Q,T,uv,w,c['relax']),mo,mt)
    m=next(x for x in CAT['shoes'] if x['id']==c['shoes'])['material'];sh=proxy('shoes',c['shoes'],dict(name='shoe',map=jpg(img(m['diffuse'])),rough=.6,tint=c.get('shoeTint',[.35,.3,.27])))
    hm=next(x for x in CAT['hair'] if x['id']==c['hair'])['material'];a=np.asarray(img(hm['diffuse']).convert('RGBA'),float)/255;l=a[...,:3].mean(-1);l=l/max(l[a[...,3]>.5].mean(),1e-3);rgb=np.clip(l[...,None]*np.array(c['hairCol']),0,1)**(1/2.2)
    proxy('hair',c['hair'],dict(name='hair',map=png(Image.fromarray((np.dstack([rgb,a[...,3]])*255).astype(np.uint8))),rough=.55,alpha=True))
    if c.get('fringe'):  # lift and part the fringe so that two people with the same base cut do not share a haircut
        k,Q,*rest=parts[-1];lo,hi=Q[:,1].min(),Q[:,1].max();fz=np.clip((Q[:,2]-np.quantile(Q[:,2],.55))/(Q[:,2].max()-np.quantile(Q[:,2],.55)),0,1);dn=np.clip((hi-Q[:,1])/(hi-lo)*1.5-.25,0,1);a,b=c['fringe'];Q=Q.copy();Q[:,1]+=fz*dn*(a+b*np.sin(Q[:,0]*2.1+.9)+.05*np.sin(Q[:,0]*17))*1.;Q[:,2]+=fz*dn*.05*np.sin(Q[:,0]*11);parts[-1]=(k,Q,*rest)
    br=c.get('brow','eyebrow001');bm=next(x for x in CAT['eyebrows'] if x['id']==br)['material'];a=np.array(img(bm['diffuse']).convert('RGBA'),float)/255;a[...,:3]=np.array(c.get('browCol',c['hairCol']))**(1/2.2)*(.6+.8*a[...,:3].mean(-1,keepdims=True))
    proxy('eyebrows',br,dict(name='brow',map=png(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))),rough=.9,alpha=True,blend=True))
    if c.get('browlift'):k,Q,*rest=parts[-1];Q=Q.copy();ax=abs(Q[:,0]);Q[:,1]+=c['browlift']*(1-(ax-ax.min())/(ax.max()-ax.min()));parts[-1]=(k,Q,*rest)
    li='eyelashes0'+('1' if c['gender']<.5 else '2');lm=next(x for x in CAT['eyelashes'] if x['id']==li)['material'];a=np.array(img(lm['diffuse']).convert('RGBA'));a[...,:3]=10
    proxy('eyelashes',li,dict(name='lash',map=png(Image.fromarray(a)),rough=.9,alpha=True,blend=True))
    proxy('eyes','high-poly',dict(name='eye',map=png(img(f"eyes_{c.get('eye','darkbrown')}.png").convert('RGBA')),rough=.08,alpha=True,blend=True))
    proxy('teeth','teeth_base',dict(name='teeth',map=jpg(img('teeth_teeth_base.png')),rough=.3,tint=[.62,.56,.46]))
    bf,bu=BA['faceVerts'].reshape(-1,4),BA['faceUVs'].reshape(-1,4);keep=~dele[bf].all(1);sk=skin(c)
    parts.insert(0,('body',P,tris(bf[keep],bu[keep]),BA['uvs'].reshape(-1,2),W,HX,dict(name='skin',map=jpg(sk,94),normal=jpg(nrm(sk,c.get('pore',9),6),94),rough=.5)))
    J0={k:P[v].mean(0) for k,v in BM['joints'].items()};bm,lp,_q=facemask(P);bodycol=np.ones((NV,3))
    hq=next(p for p in parts if p[0]=='hair')[1];dh,_=cKDTree(hq).query(P);hm=(W[:,ID['head']]>.3)&(P[:,1]>np.quantile(hq[:,1],.02))&(abs(P[:,0])<abs(hq[:,0]).max()-.10);ye=P[W[:,ID['eye.L']]>.5][:,1].mean();hm=hm*(c['hair']!='short02')*np.clip((P[:,1]-ye+.05)/.45,0,1);hl=np.where(hm>0,hm*np.clip(1-dh/.13,0,1),0)
    if c.get('beard'):b,bc=c['beard'];bodycol=1-(1-np.array(bc))*(b*np.clip(bm*.9+lp,0,1))[:,None]
    bodycol=bodycol*(1-np.array([.50,.54,.58])*np.clip(hl*1.1,0,1)[:,None]);extras(c,P,J0,parts,lp,HX,hl)
    y0=sh[:,1].min();J={k:P[v].mean(0) for k,v in BM['joints'].items()};off=np.array([0,-y0,0]);S=.1
    # skeleton: every rest rotation is identity, so a bone's local rotation is a turn about the character's own axes
    nb=[];idx={b['name']:i for i,b in enumerate(BM['bones'])};hd=np.array([(J[b['head']]+off)*S for b in BM['bones']])
    for i,b in enumerate(BM['bones']):nb.append(dict(name=b['name'].replace('.','_'),translation=(hd[i]-(hd[idx[b['parent']]] if b['parent'] else 0)).tolist()))
    for i,b in enumerate(BM['bones']):
        if b['parent']:nb[idx[b['parent']]].setdefault('children',[]).append(i)
    g.j['nodes']=nb;ibm=np.tile(np.eye(4,dtype='<f4'),(NB,1,1));ibm[:,3,:3]=-hd;g.j['skins']=[dict(joints=list(range(NB)),skeleton=idx['root'],inverseBindMatrices=g.acc(ibm.reshape(-1,16).astype('<f4'),'MAT4',None))]
    g.j['scenes'][0]['nodes']=[idx['root']]
    for kind,Q,T,uv,w,mo,mt in parts:
        Q=(Q+off)*S;N=mt['nor'] if 'nor' in mt else normals(Q,T[...,0]);u,inv=np.unique(T.reshape(-1,2),axis=0,return_inverse=True);inv=inv.reshape(-1);vi,ui=u[:,0],u[:,1];ji,jw=top4(w[vi]);UV=uv[ui].astype('<f4').copy();UV[:,1]=1-UV[:,1]
        at=dict(POSITION=g.acc(Q[vi].astype('<f4'),'VEC3',mm=True),NORMAL=g.acc(N[vi].astype('<f4'),'VEC3'),TEXCOORD_0=g.acc(UV,'VEC2'),JOINTS_0=g.acc(ji,'VEC4'),WEIGHTS_0=g.acc(jw,'VEC4'))
        if kind=='body' and bodycol is not None:at['COLOR_0']=g.acc(np.ascontiguousarray(bodycol[vi].astype('<f4')),'VEC3')
        if 'vc' in mt:at['COLOR_0']=g.acc(np.ascontiguousarray(mt['vc'][vi].astype('<f4')),'VEC3')
        if mt.get('top'):
            belt=(J['upperleg01.L____head'][1]+off[1])*S+c.get('belt',.085);k=(Q[vi][:,1]<belt)&(abs(Q[vi][:,0])<.24*c.get('beltw',1));at['COLOR_0']=g.acc(np.ascontiguousarray(np.where(k[:,None],np.array(mt['bottom']),np.array(mt['top'])).astype('<f4')),'VEC3')
        pr=dict(attributes=at,indices=g.acc(inv.astype('<u4'),'SCALAR',34963),material=len(g.j['materials']));me=dict(name=kind,primitives=[pr])
        if mo:pr['targets']=[dict(POSITION=g.acc((mo[k][vi]*S).astype('<f4'),'VEC3',mm=True)) for k in EX];me['extras']=dict(targetNames=list(EX));me['weights']=[0]*len(EX)
        ma=dict(name=mt['name'],pbrMetallicRoughness=dict(baseColorTexture=g.tex(mt['map']),metallicFactor=0,roughnessFactor=mt['rough']),doubleSided=kind in('hair','outfit','eyelashes','eyebrows','hood','shawl','skirt','strands'))
        if mt.get('tint'):ma['pbrMetallicRoughness']['baseColorFactor']=mt['tint']+[1]
        if mt.get('normal'):ma['normalTexture']=g.tex(mt['normal'])
        if mt.get('alpha'):
            ma['alphaMode']='BLEND' if mt.get('blend') else 'MASK'
            if not mt.get('blend'):ma['alphaCutoff']=.35
        g.j['materials'].append(ma);g.j['meshes'].append(me);g.j['nodes'].append(dict(name=kind,mesh=len(g.j['meshes'])-1,skin=0));g.j['scenes'][0]['nodes'].append(len(g.j['nodes'])-1)
    g.save(f'{OUT}/{name}.glb');print(name,round(os.path.getsize(f'{OUT}/{name}.glb')/1e6,1),'MB height %.2f'%((P[BA['regions']!=255][:,1].max()-y0)*S))
BL=[.012,.010,.009];KH=[.30,.235,.14]
ym={'young_caucasian_male':.5,'young_african_male':.5};mm={'middleage_caucasian_male':.5,'middleage_african_male':.5};om={'old_caucasian_male':.55,'old_african_male':.45};mf={'middleage_caucasian_female':.5,'middleage_african_female':.5}
IN={'caucasian':.66,'african':.12,'asian':.22}
GR=[.36,.35,.33]
CAST={
 'nikhil':dict(gender=1,age=23,race=IN,muscle=.48,weight=.44,height=.52,skin=ym,tone=[.66,.63,.60],outfit=[dict(id='male_casualsuit05',dye=False,gain=.8)],shoes='shoes04',hair='short02',fringe=(.20,.10),hairCol=BL,brow='eyebrow009',beard=(.34,[.36,.38,.42]),mod={'nose/nose-scale-vert-incr':.25,'nose/nose-hump-incr':.25,'head/head-oval':.5,'*eyes/eye-scale-incr':.25,'mouth/mouth-lowerlip-volume-inflate':.3}),
 'conductor':dict(gender=1,age=52,race=IN,muscle=.42,weight=.70,height=.46,skin=mm,tone=[.58,.54,.50],outfit=[dict(id='male_casualsuit01',top=KH,bottom=[.27,.21,.125],gain=1.25)],shoes='shoes02',hair='short04',hairCol=[.030,.028,.027],brow='eyebrow007',beard=(.45,[.40,.42,.45]),moustache=(1.15,[.030,.027,.025]),mod={'head/head-round':.5,'neck/neck-double-incr':.6,'nose/nose-width2-incr':.5,'nose/nose-hump-incr':.4,'*eyes/eye-bag-incr':.8,'*cheek/cheek-volume-incr':.4}),
 'elder':dict(gender=1,age=76,race=IN,muscle=.25,weight=.32,height=.42,skin=om,tone=[.60,.56,.53],outfit=[dict(id='male_casualsuit03',top=[.50,.47,.40],bottom=[.50,.48,.43],gain=1.4)],shoes='shoes02',hair='short04',hairCol=[.34,.33,.31],brow='eyebrow003',browCol=GR,pore=13,beard=(.30,[1.5,1.5,1.5]),moustache=(1.1,GR),cloth=[('shawl',[.085,.075,.065],None,9)],mod={'head/head-age-incr':.7,'*cheek/cheek-inner-decr':.7,'*eyes/eye-bag-incr':1,'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.4}),
 'woman':dict(gender=0,age=46,race=IN,muscle=.4,weight=.58,height=.42,skin=mf,tone=[.66,.62,.59],outfit=[dict(id='female_casualsuit02',top=[.10,.02,.022],bottom=[.10,.02,.022])],shoes='shoes03',hair='rehmanpolanski_hair_bun_brown',hairCol=BL,brow='eyebrow004',strand=(7000,.62),cloth=[('skirt',[.105,.022,.022],[.42,.27,.10],0),('hood',[.105,.022,.022],[.42,.27,.10],0)],mod={'head/head-round':.3,'*eyes/eye-bag-incr':.5}),
 'boy':dict(relax=8,gender=1,age=10.5,race=IN,muscle=.45,weight=.42,height=.5,skin=ym,tone=[.68,.65,.62],outfit=[dict(id='male_casualsuit01',top=[.56,.56,.54],bottom=[.022,.030,.065],gain=1.4)],shoes='shoes02',hair='short02',hairCol=BL,brow='eyebrow001',browlift=.055,beltw=1.6,belt=.06,mod={'*eyes/eye-scale-incr':.55,'head/head-round':.5,'head/head-age-decr':.6,'*cheek/cheek-volume-incr':.5,'nose/nose-scale-vert-decr':.2}),
 'youth':dict(gender=1,age=22,race=IN,muscle=.5,weight=.40,height=.56,skin=ym,tone=[.54,.50,.47],outfit=[dict(id='male_casualsuit03',dye=False,gain=.75)],shoes='shoes05',hair='short01',hairCol=BL,brow='eyebrow005',beard=(.5,[.30,.31,.34]),mod={'head/head-rectangular':.4,'nose/nose-width2-incr':.3,'chin/chin-width-incr':.3}),
 'owner':dict(gender=1,age=70,race=IN,muscle=.34,weight=.52,height=.44,skin=om,tone=[.50,.45,.41],outfit=[dict(id='male_casualsuit01',top=[.36,.33,.26],bottom=[.30,.28,.23],gain=1.25)],shoes='shoes02',hair='short04',hairCol=[.22,.215,.20],brow='eyebrow007',browCol=[.24,.23,.21],pore=12,beard=(.7,[.95,.95,.95]),moustache=(1.25,[.27,.26,.24]),cloth=[('shawl',[.105,.030,.022],None,7)],mod={'head/head-square':.4,'head/head-age-incr':.5,'*eyes/eye-bag-incr':.9,'nose/nose-width2-incr':.5,'*cheek/cheek-inner-decr':.35}),
 'signman':dict(relax=4,gender=1,age=58,race=IN,muscle=.35,weight=.36,height=.50,skin=om,tone=[.46,.42,.39],outfit=[dict(id='male_casualsuit03',top=[.17,.155,.13],bottom=[.20,.19,.165],gain=1.3)],shoes='shoes02',hair='short04',hairCol=[.10,.095,.09],brow='eyebrow003',browCol=[.06,.055,.05],beard=(.55,[.40,.40,.42]),moustache=(1.0,[.10,.095,.09]),cloth=[('hood',[.060,.056,.052],None,0)],mod={'head/head-oval':.5,'*cheek/cheek-inner-decr':.8,'*eyes/eye-bag-incr':.8,'nose/nose-scale-vert-incr':.4}),
}
if __name__=='__main__':
    for n in(sys.argv[2:] or CAST):build(n,CAST[n])
