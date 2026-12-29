# trilha rock: guitarra/baixo gravados (tonejs-instruments, CC-BY 3.0) + bateria GeneralUser GS; composições próprias
import numpy as np,lameenc,json,ctypes as C,subprocess,glob,os
from scipy.signal import butter,sosfilt,resample_poly,firwin2,fftconvolve
SR=44100;S='/tmp/smp/';O='/home/claude/bmx/g/a/';RN=np.random.RandomState
def flt(x,lo=None,hi=None,o=2):
    s=butter(o,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(o,lo,'high',fs=SR,output='sos') if lo else butter(o,hi,'low',fs=SR,output='sos');return sosfilt(s,x,axis=0)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'<f4').astype(float)
N=dict(C=0,Cs=1,D=2,Ds=3,E=4,F=5,Fs=6,G=7,Gs=8,A=9,As=10,B=11)
def bank(p):
    b={}
    for f in glob.glob(p):
        n=os.path.basename(f).split('.')[0];x=rd(f);x=flt(x,40);k=np.argmax(np.abs(x)>.08*np.abs(x).max());x=x[max(0,k-60):]
        nm,oc=n[:-1],int(n[-1]);m=N[nm]+12*(oc+1)
        # confere a afinação gravada e corrige
        s=x[3000:3000+32768]*np.hanning(min(32768,len(x)-3000)) if len(x)>36000 else x[:32768]*np.hanning(len(x[:32768]));F=np.abs(np.fft.rfft(s,1<<18));fr=np.arange(len(F))*SR/(1<<18);f0=440*2**((m-69)/12);best=0;of=0
        for c in np.arange(-60,61,2):
            v=sum(F[int(round(f0*2**(c/1200)*h/(SR/(1<<18))))] for h in(1,2,3,4))
            if v>best:best=v;of=c
        b[m]=(x/np.sqrt(np.mean(x[:12000]**2))*.12,of)
    return b
G=bank(S+'tonejs-instrument-guitar-electric-wav/package/*.wav');B=bank(S+'tonejs-instrument-bass-electric-mp3/package/*.mp3');print('afinação guit',{k:v[1] for k,v in sorted(G.items())});print('baixo',{k:v[1] for k,v in sorted(B.items())})
def note(bk,m,d,cents=0,bend=None,vib=0,alt=0,rel=.03):
    ks=sorted(bk,key=lambda k:abs(k-m)+(.4 if k>m else 0));k=ks[min(alt,len(ks)-1)];x,of=bk[k];n=int((d+rel)*SR);t=np.arange(n)/SR;c=(m-k)*100+cents-of+np.zeros(n)
    if bend:c+=100*bend[0]*np.clip(t/bend[1],0,1)**1.5-(100*bend[0] if bend[2] else 0)
    if vib:c+=vib*np.sin(2*np.pi*5.4*t)*np.clip((t-.18)/.2,0,1)
    p=np.cumsum(2**(c/1200))-1;y=np.interp(p,np.arange(len(x)),x,right=0);return y*np.clip((d+rel-t)/rel,0,1)
def add(b,x,t,g=1):
    i=int(round(t*SR));np.add.at(b,np.arange(i,i+len(x))%len(b),x*g)
def cab(seed):
    r=RN(seed);f=[0,60,90,130,250,420,700,1200,2000,2900,3800,4800,6000,8000,SR/2];d=[-40,-22,-8,-2,-4,-6,-2.5,1.5,5,7,5,-4,-20,-44,-70];d=[v+r.uniform(-.8,.8) for v in d];h=firwin2(1023,np.array(f)/(SR/2),10**(np.array(d)/20));H=np.log(np.abs(np.fft.fft(h,8192))+1e-7);c=np.fft.ifft(H).real;w=np.zeros(8192);w[0]=1;w[1:4096]=2;return np.fft.ifft(np.exp(np.fft.fft(c*w))).real[:1500]
def circ(f,x,p=SR//2):y=f(np.concatenate([x[-p:],x]));return y[p:p+len(x)]
def amp(x,g,seed,tight=140):
    def f(x):
        x=flt(x,tight);x=x+flt(x,500,1400,1)*.9;x=x/np.percentile(np.abs(x),99.5);u=resample_poly(x,4,1);u=np.tanh(u*g+.12)-np.tanh(.12);s=butter(1,[90,9000],'band',fs=SR*4,output='sos');u=sosfilt(s,u);u=np.tanh(u*1.9);y=resample_poly(u,1,4)[:len(x)];return fftconvolve(y,cab(seed))[:len(x)]
    y=circ(f,x);return y/np.percentile(np.abs(y),99.5)
# bateria
F=C.CDLL('libfluidsynth.so.3')
for n in('new_fluid_settings','new_fluid_synth'):getattr(F,n).restype=C.c_void_p
F.new_fluid_synth.argtypes=[C.c_void_p];F.fluid_settings_setnum.argtypes=[C.c_void_p,C.c_char_p,C.c_double];F.fluid_settings_setint.argtypes=[C.c_void_p,C.c_char_p,C.c_int];st=F.new_fluid_settings();F.fluid_settings_setnum(st,b'synth.sample-rate',44100.);F.fluid_settings_setnum(st,b'synth.gain',.6);F.fluid_settings_setint(st,b'synth.reverb.active',0);F.fluid_settings_setint(st,b'synth.chorus.active',0);sy=C.c_void_p(F.new_fluid_synth(st));sid=F.fluid_synth_sfload(sy,(S+'generaluser/package/GeneralUser.sf2').encode(),1)
def hit(kit,n,v,d=1.6,C_={}):
    v=int(np.clip(v,20,127))//6*6;k=(kit,n,v)
    if k not in C_:
        F.fluid_synth_system_reset(sy);F.fluid_synth_program_select(sy,9,sid,128,kit);F.fluid_synth_noteon(sy,9,n,v);m=int((3 if n in(49,57,51,55) else d)*SR);a=(C.c_float*m)();b=(C.c_float*m)();F.fluid_synth_write_float(sy,m,a,0,1,b,0,1);C_[k]=np.stack([np.array(a),np.array(b)],1).astype(float)
    return C_[k]
KIT=16
class Song:
    def __init__(s,bpm,bars,seed):
        s.b=60/bpm;s.L=int(round(bars*4*s.b*SR));s.r=RN(seed);z=lambda c=0:np.zeros((s.L,2) if c else s.L);s.g=[z(),z()];s.oc=z();s.ld=z();s.l2=z();s.bs=z();s.K,s.Sn,s.H,s.C=z(1),z(1),z(1),z(1)
    def rh(s,T,root,d,mute=0,v=1,iv=(0,7,12)):
        for q,g in enumerate(s.g):
            for i,k in enumerate(iv):
                x=note(G,root+k,d*s.b*(.92 if mute else .98),[4,-5][q]+s.r.randn()*3,alt=q if root+k>41 else 0)
                if mute:t=np.arange(len(x))/SR;x=flt(x,hi=1500,o=1)*np.exp(-t/.075)*1.35
                add(g,x,T*s.b+s.r.uniform(0,.007)+i*.0025+q*.004,v*(1-.12*i)*s.r.uniform(.92,1.04))
    def ba(s,T,n,d,v=1):
        x=note(B,n,d*s.b*.96);add(s.bs,x,T*s.b+s.r.uniform(0,.005),v*s.r.uniform(.92,1.05))
    def le(s,T,n,d,bend=None,vib=None,har=None,v=1):
        vib=(22 if d>=.9 else 0) if vib is None else vib;add(s.ld,note(G,n,d*s.b*.98,s.r.randn()*2,bend,vib),T*s.b+s.r.uniform(0,.006),v)
        if har is not None:add(s.l2,note(G,har,d*s.b*.98,s.r.randn()*3+4,bend,vib*.9,alt=1),T*s.b+.009,v)
    def d(s,T,n,v):
        b=s.K if n in(35,36) else s.Sn if n in(38,40,37) else s.H if n in(42,44,46,51,53) else s.C
        x=hit(KIT,n,v+s.r.randint(-7,8));i=int((T*s.b+s.r.uniform(-.002,.005))*SR);np.add.at(b,np.arange(i,i+len(x))%s.L,x)
    def fill(s,T,k=0):
        pats=[[(0,38),(.5,38),(1,48),(1.25,48),(1.5,45),(1.75,45)],[(0,38),(.25,38),(.5,38),(.75,48),(1,48),(1.25,45),(1.5,43),(1.75,43)],[(0,38),(.5,48),(.75,45),(1,38),(1.25,38),(1.5,43),(1.75,41)]][k%3]
        for t,n in pats:s.d(T+t,n,104+int(t*10))
        s.d(T,36,110);s.d(T+1,36,110)
    def out(s,name,gain=9,lead=.3,sw=1.25,br=128):
        n=lambda x,p=99.7:x/np.percentile(np.abs(x),p)
        a=amp(s.g[0],gain,1);b=amp(s.g[1],gain*1.1,2);bl=circ(lambda x:flt(np.tanh(flt(x,hi=700)/np.percentile(np.abs(x),99)*1.5),38,1200)+flt(np.tanh(x/np.percentile(np.abs(x),99)*5),600,2800)*.22,s.bs);bl=n(bl)
        def rm(x,d,mix,sd=3):
            r=RN(sd);k=int(d*SR);ir=r.randn(k,2)*np.exp(-np.arange(k)/SR/(d/5))[:,None];ir=flt(ir,220,7000);ir/=np.sqrt((ir**2).sum(0));return x+circ(lambda q:np.stack([fftconvolve(q[:,c],ir[:,c])[:len(q)] for c in(0,1)],1),x,min(len(x),int(d*SR)))*mix
        K=s.K/np.abs(s.K).max();t=circ(lambda x:flt(x,45,110),K);K=np.tanh((K+t*.7+circ(lambda x:flt(x,2500,7000),K)*.8)*1.7);Sn=s.Sn/np.abs(s.Sn).max();Sn=np.tanh((Sn+circ(lambda x:flt(x,170,260),Sn)*.4+circ(lambda x:flt(x,3000,9000),Sn)*.5)*2);Sn=rm(Sn,.7,.3);
        H=s.H/np.abs(s.H).max();Cy=s.C/np.abs(s.C).max();dr=K*.78+Sn*.72+rm(H,.4,.08)*.36+rm(Cy,.9,.15)*.55;par=np.tanh(dr*3.2);dr=dr+rm(par,.5,.2,8)*.16
        x=np.stack([a*.5+b*.05,b*.5+a*.05],1)+bl[:,None]*.33+dr*.92
        if np.abs(s.ld).max()>0:
            q=int(.75*s.b*SR);l=amp(s.ld,6,5,200);l=np.stack([l*.85,l],1)
            if np.abs(s.l2).max()>0:h=amp(s.l2,6,6,200);l=l+np.stack([h*.8,h*.45],1)
            l=l+np.roll(l[:,::-1],q,0)*.24+np.roll(l,2*q,0)*.1;x=x+rm(l,1.1,.12)*lead
        h=firwin2(2047,np.array([0,40,80,150,260,420,900,2200,4500,9000,SR/2])/(SR/2),10**(np.array([0,1.5,1.5,-2.5,-5,-3.5,0,2.5,4,4.5,3])/20));x=circ(lambda q:np.stack([fftconvolve(q[:,c],h,'same') for c in(0,1)],1),x);x=circ(lambda q:flt(q,34),x);x=x/np.percentile(np.abs(x),99.8);x=np.tanh(x*sw)/np.tanh(sw)*.89
        LO[name]=round(len(x)/SR,5);y=np.concatenate([x[-int(.1*SR):],x,x[:int(.25*SR)]]);y=(np.clip(y,-1,1)*32000).astype('<i2');e=lameenc.Encoder();e.set_bit_rate(br);e.set_in_sample_rate(SR);e.set_channels(2);e.set_quality(2);z=e.encode(y.tobytes())+e.flush();open(O+name+'.mp3','wb').write(z)
        P=np.abs(np.fft.rfft(x.mean(1)))**2;f=np.fft.rfftfreq(len(x),1/SR);bd=[P[(f>=l)&(f<h)].sum() for l,h in((30,120),(120,500),(500,2000),(2000,6000),(6000,16000))];print(name,len(z)//1024,'KB',LO[name],'s rms',round(float(np.sqrt((x**2).mean())),3),'faixas%',np.round(100*np.array(bd)/sum(bd),1))
LO={}
def beat(s,k,ks,sn=(1,3),hat='h',cr=0,v=112):
    for t in ks:s.d(k+t,36,v+6)
    for t in sn:s.d(k+t,38,v+8)
    if hat=='h':
        for e in range(8):s.d(k+e*.5,42,100 if e%2==0 else 74)
    if hat=='o':
        for e in range(4):s.d(k+e,46,104)
    if hat=='r':
        for e in range(8):s.d(k+e*.5,51,100 if e%2==0 else 78)
    if hat=='c':
        for e in range(4):s.d(k+e,57 if e%2 else 49,92)
    if cr:s.d(k,49,118)
# 1 prova: skate punk rápido em Mi
s=Song(178,40,1);PR=[40,47,49,45]
hook=[[(0,1,71),(1,.5,68),(1.5,1.5,71),(3,1,73)],[(0,1.5,75),(1.5,.5,73),(2,2,71)],[(0,1,73),(1,.5,71),(1.5,1.5,68),(3,1,71)],[(0,1,73),(1,1,71),(2,2,69)]]
cho=[[(0,1.5,76),(1.5,.5,75),(2,2,71)],[(0,1,75),(1,1,78),(2,2,75)],[(0,1.5,76),(1.5,.5,75),(2,1,73),(3,1,71)],[(0,1,73),(1,1,76),(2,2,80)]]
for k in range(40):
    T=k*4;sec=k//8;ro=PR[(k//2)%4 if sec in(1,3) else k%4]
    if sec==0: # riff de abertura
        for t,n,m in((0,0,0),(1,0,1),(1.5,3,0),(2.5,0,1),(3,5,0),(3.5,3,0)) if k%2==0 else((0,0,0),(1,0,1),(1.5,7,0),(2.5,5,0),(3,3,0),(3.5,2,0)):s.rh(T+t,40+n,.5 if t!=0 else 1,m,iv=(0,7,12))
        for e in range(8):s.ba(T+e*.5,28+([0,0,0,3,3,0,5,3] if k%2==0 else [0,0,0,7,7,5,3,2])[e],.5)
        beat(s,T,(0,1.5,2.5) if k%2 else(0,.5,2.5),hat='o' if k>=4 else 'h',cr=k%4==0)
    elif sec in(1,3): # estrofe abafada
        for e in range(8):s.rh(T+e*.5,ro,.5,e not in(0,),v=1 if e in(0,) else .92)
        for e in range(8):s.ba(T+e*.5,ro-12,.5)
        beat(s,T,(0,.5,2,2.5),cr=k%8==0)
        if k%8>=4 or sec==3:
            for t,d,n in hook[(k//2)%4] if k%2==0 else []:s.le(T+t*2 if 0 else T+t,n,d)
    else: # refrão aberto
        for t,d in((0,1.5),(1.5,1),(2.5,1.5)):s.rh(T+t,ro,d)
        for e in range(8):s.ba(T+e*.5,ro-12+(12 if e==7 else 0),.5)
        beat(s,T,(0,1.5,2,3.5) if k%2 else(0,.5,2,2.5),hat='c',cr=k%4==0)
        for t,d,n in cho[k%4]:s.le(T+t,n,d,(1,.09,1) if d>=2 else None,har=n-(4 if n in(80,73,78) else 5 if n in(76,71) else 3))
    if k%8==7:s.fill(T+2,sec)
s.out('prova',8,.27)
# 2 final: pesado em Ré, bumbo duplo
s=Song(152,36,2);RF=[[(0,.5,0,0),(.5,.25,0,1),(.75,.25,0,1),(1,.5,3,0),(1.5,.25,0,1),(1.75,.25,0,1),(2,.5,5,0),(2.5,.25,0,1),(2.75,.25,0,1),(3,.5,6,0),(3.5,.5,5,0)],[(0,.5,0,0),(.5,.25,0,1),(.75,.25,0,1),(1,.5,3,0),(1.5,.25,0,1),(1.75,.25,0,1),(2,1,8,0),(3,.5,7,0),(3.5,.5,3,0)]]
CH=[38,46,41,48];sol=[[(0,.5,74),(.5,.5,77),(1,.5,81),(1.5,1,82),(2.5,.5,81),(3,1,77)],[(0,.5,74),(.5,.5,77),(1,.5,82),(1.5,1.5,81),(3,1,79)],[(0,.5,77),(.5,.5,81),(1,.5,84),(1.5,1,82),(2.5,.5,81),(3,1,79)],[(0,.5,79),(.5,.5,76),(1,.5,79),(1.5,2.5,81)]]
for k in range(36):
    T=k*4;sec=k//8 if k<32 else 4
    if sec in(0,2,4):
        for t,d,n,m in RF[k%2]:s.rh(T+t,38+n,d,m)
        for t,d,n,m in RF[k%2]:s.ba(T+t,26+n if 26+n>=28 else 38+n,d)
        beat(s,T,[t for t,_,_,m in RF[k%2]] if sec else(0,.75,1.5,2,2.75),hat='o' if sec else 'h',cr=k%4==0)
        if sec==2:
            for t,d,n in sol[k%4]:s.le(T+t,n,d,(2,.12,1) if d>=1 else None,har=n-(3 if n in(77,84,79) else 4) if k%8>=4 else None)
    elif sec==1:
        ro=CH[(k//2)%4]
        for e in range(16):s.rh(T+e*.25,ro,.25,e not in(0,6,12),v=1 if e in(0,6,12) else .85)
        for e in range(8):s.ba(T+e*.5,ro-12 if ro-12>=28 else ro,.5)
        beat(s,T,(0,.75,1.5,2.5,2.75),hat='r',cr=k%8==0)
    else:
        ro=CH[k%4]
        for t,d in((0,2),(2,1),(3,1)):s.rh(T+t,ro,d)
        for e in range(8):s.ba(T+e*.5,ro-12 if ro-12>=28 else ro,.5)
        beat(s,T,[e*.25 for e in range(16)] if k%4==3 else(0,.5,1.5,2,2.5,3.5),hat='c',cr=1)
        for t,d,n in [[(0,3,81),(3,1,82)],[(0,2,77),(2,2,74)],[(0,3,77),(3,1,79)],[(0,4,79)]][k%4]:s.le(T+t,n,d,(1,.12,1),har=n-(4 if n in(81,82,74) else 3))
    if k%8==7 or k==35:s.fill(T+2,k//8+1)
s.out('final',12,.27)
# 3 menu: hard rock com balanço
s=Song(116,24,3);A1=[(0,.5,0,0),(.75,.25,0,1),(1,.5,3,0),(1.5,.5,5,0),(2.25,.25,0,1),(2.5,.5,3,0),(3,.5,0,0),(3.5,.5,-2,0)];A2=[(0,.5,0,0),(.75,.25,0,1),(1,.5,3,0),(1.5,.5,5,0),(2.25,.25,0,1),(2.5,.5,7,0),(3,1,5,0)]
ml=[[(0,1.5,69),(1.5,.5,72),(2,1,74),(3,1,72)],[(0,1,69),(1,1,67),(2,2,64)],[(0,1.5,69),(1.5,.5,72),(2,1,76),(3,1,74)],[(0,1,72),(1,.5,69),(1.5,2.5,69)]]
for k in range(24):
    T=k*4;sec=k//8
    if sec!=1:
        for t,d,n,m in(A2 if k%2 else A1):s.rh(T+t,45+n,d,m);s.ba(T+t,33+n,d)
        beat(s,T,(0,.75,2,2.5) if k%2 else(0,1.5,2.5),hat='o' if sec else 'h',cr=k%8==0,v=106)
        if sec==2:
            for t,d,n in ml[k%4]:s.le(T+t,n,d,(2,.14,1) if d>=1.5 else None)
    else:
        ro=[41,43,45,45][k%4]
        for t,d in((0,1.5),(1.5,.5),(2,2)):s.rh(T+t,ro,d)
        for e in range(8):s.ba(T+e*.5,ro-12,.5)
        beat(s,T,(0,1.5,2,3.5),hat='r',cr=k%4==0,v=104)
    if k%8==7:s.fill(T+2,sec)
s.out('menu',6,.26)
# 4 treino: riff pesado e arrastado
s=Song(132,24,4);D1=[(0,.75,0,0),(.75,.25,0,1),(1,.25,0,1),(1.25,.25,0,1),(1.5,.5,1,0),(2,.75,0,0),(2.75,.25,0,1),(3,.5,5,0),(3.5,.5,3,0)];D2=D1[:5]+[(2,.75,0,0),(2.75,.25,0,1),(3,.5,6,0),(3.5,.5,5,0)]
for k in range(24):
    T=k*4;sec=k//8
    if sec!=1:
        for t,d,n,m in(D2 if k%2 else D1):s.rh(T+t,40+n,d,m);s.ba(T+t,28+n,d)
        if sec==0:beat(s,T,(0,.75,1.5,2.75),sn=(2,),hat='o',cr=k%4==0)
        else:beat(s,T,(0,.75,1.5,2,2.75,3.5),hat='c',cr=1)
        if sec==2:
            for t,d,n in [[(0,2,76),(2,1,77),(3,1,74)],[(0,4,76)],[(0,2,79),(2,1,77),(3,1,76)],[(0,1,74),(1,3,76)]][k%4]:s.le(T+t,n,d,(1,.1,1))
    else:
        ro=[40,43,45,41][(k//2)%4]
        for e in range(8):s.rh(T+e*.5,ro,.5,e%4!=0)
        for e in range(8):s.ba(T+e*.5,ro-12,.5)
        beat(s,T,(0,1,2,3),hat='h',cr=k%8==0)
    if k%8==7:s.fill(T+2,sec+1)
s.out('treino',11,.24)
json.dump(LO,open('/home/claude/bmx/tool/rock.json','w'))
