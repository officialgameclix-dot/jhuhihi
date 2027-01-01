#!/usr/bin/env python3
"""Composes leaf-cluster and grass-clump cards (colour + alpha) from ambientCG scans (CC0). usage: build_foliage.py <folder with the scans>"""
import sys,os,glob,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
S=sys.argv[1];O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/tex/'
def sprites(n,mn=3000,rot=0):
    f=lambda k:Image.open(glob.glob(f'{S}/{n}_1K-JPG_*_{k}.jpg')[0]);a=np.asarray(f('Opacity').convert('L'));c=np.asarray(f('Color').convert('RGB'));m=nd.binary_opening(a>110,iterations=2);l,k=nd.label(m);R=[]
    for i,s in enumerate(nd.find_objects(l)):
        if (l[s]==i+1).sum()<mn:continue
        al=np.where(nd.binary_dilation(l[s]==i+1,iterations=2),a[s],0).astype(np.uint8);im=Image.fromarray(np.dstack([c[s],al]));R.append(im.rotate(rot,expand=True) if rot else im)
    return R
def paste(C,sp,x,y,ang,size,gain,piv=1.):  # the stem is at the sprite's bottom centre
    w,h=sp.size;k=size/h;q=sp.resize((max(2,int(w*k)),max(2,int(h*k))),Image.LANCZOS);a=np.asarray(q,float).copy();a[...,:3]=np.clip(a[...,:3]*gain,0,255);q=Image.fromarray(a.astype(np.uint8));D=int(size*2.3);t=Image.new('RGBA',(D,D));t.paste(q,(D//2-q.size[0]//2,D//2-int(q.size[1]*piv)));t=t.rotate(ang,resample=Image.BICUBIC);C.alpha_composite(t,(0,0)) if 0 else C.paste(Image.alpha_composite(C.crop((int(x)-D//2,int(y)-D//2,int(x)-D//2+D,int(y)-D//2+D)),t),(int(x)-D//2,int(y)-D//2))
def dilate(im):  # bleed colour under the cut-out so mip-maps do not show a dark fringe
    a=np.asarray(im).copy();m=a[...,3]>60;i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);a[...,:3]=a[...,:3][tuple(i)];return Image.fromarray(a)
def cluster(sp,rnd,n,size,spread,N=512,tint=(1,1,1),droop=0):
    K=Image.new('RGBA',(N*2,N*2));d=ImageDraw.Draw(K);X=N;Y=int(N*1.45);tw=[]
    for b in range(5):
        ang=math.radians(-90+(b-2)*spread+rnd.uniform(-8,8));L=N*rnd.uniform(.62,.84);x,y=X,Y
        for s in range(14):
            nx=x+math.cos(ang)*L/14;ny=y+math.sin(ang)*L/14+droop*s;d.line([x,y,nx,ny],fill=(58,46,32,255),width=max(2,6-s//3));tw.append((nx,ny,ang,s));x,y=nx,ny;ang+=rnd.uniform(-.09,.09)
    for i in range(n):
        x,y,a,s=rnd.choice(tw)
        if s<2:continue
        g=.42+.75*i/n+rnd.uniform(-.1,.1);paste(K,rnd.choice(sp),x,y,-math.degrees(a)-90+rnd.choice([-1,1])*rnd.uniform(15,80),size*rnd.uniform(.72,1.15),np.array(tint)*g)
    b=K.getbbox();k=K.crop(b);f=(N-8)/max(k.size);k=k.resize((int(k.size[0]*f),int(k.size[1]*f)),Image.LANCZOS);o=Image.new('RGBA',(N,N));o.paste(k,((N-k.size[0])//2,N-k.size[1]));return o
def atlas(name,mk):
    A=Image.new('RGBA',(1024,1024))
    for i in range(4):A.paste(mk(random.Random(i*7+3)),((i%2)*512,(i//2)*512))
    dilate(A).save(O+name+'.png');A.convert('RGB').save(f'/tmp/{name}.jpg')
pe=[x for x in sprites('LeafSet004',rot=180)];
pe=[x.rotate(180,expand=True) for x in pe]
atlas('leaf_peepal',lambda r:cluster(pe,r,70,125,26,tint=(.86,.92,.72)))
ma=sprites('LeafSet022');atlas('leaf_mango',lambda r:cluster(ma,r,80,150,24,tint=(.62,.66,.50),droop=1.2))
ne=sprites('LeafSet018');atlas('leaf_neem',lambda r:cluster(ne,r,150,92,27,tint=(.52,.56,.36),droop=2.0))
g1=sprites('Foliage001',1200);g2=sprites('Foliage002',1500);g4=sprites('Foliage003',1500)
g2=[x.resize((max(8,int(x.size[0]*.42)),x.size[1])) for x in g2]
def grass(r,dry,seed):
    K=Image.new('RGBA',(1300,1300))
    for i in range(64):
        sp=r.choice(g1);paste(K,sp,650+r.gauss(0,70),1000,r.gauss(0,19),r.uniform(230,560),(np.array([1.5,1.15,.62]) if r.random()<dry else np.array([.8,.9,.6]))*(.45+.7*i/64))
    for i in range(seed):paste(K,r.choice(g2+g4),650+r.gauss(0,60),1000,r.gauss(0,15),r.uniform(300,470),np.array([1,.92,.75])*r.uniform(.7,1.05))
    return K.crop((394,488,906,1000))
atlas('grass',lambda r:grass(r,.45,r.choice([2,6,8])))
