import numpy as np,lameenc,os,json
from scipy.signal import lfilter,butter,sosfilt,fftconvolve
SR=44100;O='/home/claude/bmx/g/a/';os.makedirs(O,exist_ok=True);R=np.random.RandomState(11)
def flt(x,lo=None,hi=None,o=2):
    if lo and hi:s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'high',fs=SR,output='sos')
    else:s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=0)
def t_(d):return np.arange(int(d*SR))/SR
def nz(d):return R.randn(int(d*SR))
def env(d,a,dc):t=t_(d);return np.minimum(1,t/max(a,1e-4))*np.exp(-t/dc)
def mp3(name,x,br=96):
    x=np.asarray(x);ch=1 if x.ndim==1 else 2;x=(np.clip(x,-1,1)*32000).astype('<i2');e=lameenc.Encoder();e.set_bit_rate(br);e.set_in_sample_rate(SR);e.set_channels(ch);e.set_quality(2);b=e.encode(x.tobytes())+e.flush();open(O+name+'.mp3','wb').write(b);print(name,len(b)//1024,'KB',round(len(x)/SR,2),'s')
# ---------- instrumentos ----------
def kick(p=1):t=t_(.32);f=46+130*np.exp(-t/.022);return np.tanh((np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.12)+flt(nz(.32),2500)*np.exp(-t/.004)*.35)*1.8)*.9*p
def snare(p=1):t=t_(.3);return (np.sin(2*np.pi*190*t+3*np.exp(-t/.01))*np.exp(-t/.05)*.6+flt(nz(.3),1400,9500)*np.exp(-t/.085)*.55+flt(nz(.3),300,1500)*np.exp(-t/.04)*.5)*.8*p
def hat(p=1,o=.03):d=max(.08,o*5);return flt(nz(d),7500)*np.exp(-t_(d)/o)*.22*p
def cym(p=1):t=t_(1.9);m=sum(np.sin(2*np.pi*f*t+R.rand()*6) for f in(3170,4210,5333,6121,7480,8890))*.05;return flt(nz(1.9)*.4+m,3500)*np.exp(-t/.55)*.32*p
def tom(f,p=1):t=t_(.4);return np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-t/.03)))/SR)*np.exp(-t/.14)*.75*p
KC={}
def ks(f,d,damp=.996,br=.5):
    k=(round(f,2),round(d,3),damp,br)
    if k in KC:return KC[k]
    N=SR/f-.5;n=int(N);fr=N-n;x=np.zeros(int(d*SR));m=min(n+1,len(x));x[:m]=flt(R.uniform(-1,1,m+200),hi=2000+7000*br,o=1)[200:]
    a=np.zeros(n+3);a[0]=1;a[n]-=damp*.5*(1-fr);a[n+1]-=damp*.5;a[n+2]-=damp*.5*fr;KC[k]=lfilter([1],a,x);return KC[k]
M=lambda n:440*2**((n-69)/12)
def cab(x):x=flt(x,85);x=flt(x,hi=4300,o=4);return x+flt(x,650,1600)*.55-flt(x,280,480)*.35
def chord(root,d,mute=False,notes=(0,7,12),det=0):
    x=sum(ks(M(root+k+det),d,.965 if mute else .9972,.35 if mute else .75)*(1-.1*i) for i,k in enumerate(notes));return x*np.minimum(1,(d-t_(d)[:len(x)])/.02)
def lay(buf,x,t,g=1,pan=0):
    i=int(t*SR);n=len(buf);x=x*g
    idx=np.arange(i,i+len(x))%n # cauda volta ao início: laço perfeito
    if buf.ndim==2:np.add.at(buf[:,0],idx,x*min(1,1-pan));np.add.at(buf[:,1],idx,x*min(1,1+pan))
    else:np.add.at(buf,idx,x)
def room(x,d=.5,mix=.15,seed=3):
    r=np.random.RandomState(seed);k=int(d*SR);ir=r.randn(k,2)*np.exp(-np.arange(k)/SR/(d/4))[:,None];ir=flt(ir,250,6000)
    y=np.stack([np.fft.irfft(np.fft.rfft(x[:,c])*np.fft.rfft(np.resize(np.pad(ir[:,c],(0,max(0,len(x)-k))),len(x))),len(x)) for c in(0,1)],1);return x+y/np.abs(y).max()*np.abs(x).max()*mix
def master(x,g=1.15):x=flt(np.concatenate([x[-SR:],x]),32)[SR:];x=x/np.percentile(np.abs(x),99.7);return np.tanh(x*g)/np.tanh(g)*.86
def loopout(name,x,br):mp3(name,np.concatenate([x[-int(.1*SR):],x,x[:int(.25*SR)]]),br);LOOPS[name]=round(len(x)/SR,5)
LOOPS={}
# ---------- 1 e 2: rock das provas ----------
def rock(name,bpm,prog,seed,lead,heavy=0,bars=32):
    b=60/bpm;L=int(bars*4*b*SR);gl=np.zeros(L);gr=np.zeros(L);bs=np.zeros(L);dr=np.zeros((L,2));ld=np.zeros(L);r=np.random.RandomState(seed)
    for k in range(bars):
        T=k*4*b;ro=prog[(k//(1 if k%16>=8 else 2))%len(prog)];ch=k%16>=8;br=k%16 in(6,7)
        if ch:
            pat=[(0,1.5),(1.5,1),(2.5,1.5)] if not heavy else [(0,.75),(.75,.75),(1.5,1),(2.5,.5),(3,1)]
            for s,d in pat:
                for g,dt in((gl,.04),(gr,-.05)):lay(g,chord(ro,d*b*.98,False,det=dt),T+s*b+r.rand()*.006)
        else:
            for e in range(8):
                ac=e in(0,3,6);
                for g,dt in((gl,.04),(gr,-.05)):lay(g,chord(ro,.5*b,not ac or br,det=dt),T+e*.5*b+r.rand()*.005,1 if ac else .85)
        for e in range(8):n=ro-12+(0 if e%8<6 or not ch else(7 if e==6 else 5));lay(bs,ks(M(n+12 if n<28 else n),.5*b,.994,.6),T+e*.5*b)
        # bateria
        for e in range(8):
            lay(dr,hat(1 if e%2==0 else .7,.09 if ch else .028),T+e*.5*b,.9,.25)
        if ch:ks_=[0,1.5,2,3.5]if k%2 else[0,.5,2,2.5]
        else:ks_=[0,1.5,2.5]if k%2 else[0,2.5]
        fast=ch and name=='prova'
        for s in ks_:lay(dr,kick(),T+s*b)
        for s in(1,3):lay(dr,snare(),T+s*b)
        if k%8==0:lay(dr,cym(),T,1,-.3)
        if k%8==7:
            for q in range(8):lay(dr,(snare(.7+.04*q) if q<4 else tom([190,190,140,100][q-4])),T+(2+q*.25)*b,.8,.4-q*.1)
        if ch or k%16>=4:
            for s,d,n in lead[(k%8)//2 if not ch else 4+(k%8)//2 if len(lead)>4 else (k%8)//2]:
                if (k%2)==int(s>=4):
                    x=ks(M(n),d*b*1.1,.9985,.8);v=t_(len(x)/SR);x=np.interp(np.arange(len(x))+14*np.sin(2*np.pi*5.6*v)*np.minimum(1,v/.3),np.arange(len(x)),x);lay(ld,x,T+(s%4)*b,1 if ch else .6)
    dist=lambda x,g:cab(np.tanh(flt(x,120)/np.percentile(np.abs(x),99)*g))
    gl,gr=dist(gl,7+heavy*5),dist(gr,7.5+heavy*5);bs=flt(np.tanh(flt(bs,hi=900)/np.percentile(np.abs(bs),99)*2.2),45,2600);ld=cab(np.tanh(ld/np.percentile(np.abs(ld)+1e-9,99.5)*5));dl=int(.75*b*SR);ld=ld+np.roll(ld,dl)*.32+np.roll(ld,2*dl)*.13
    n=lambda x:x/np.percentile(np.abs(x),99.5)
    x=np.stack([n(gl)*.5+n(gr)*.1,n(gr)*.5+n(gl)*.1],1)+n(bs)[:,None]*.46+n(ld)[:,None]*np.array([.24,.3])+room(dr,.35,.22)*.92;loopout(name,master(x,1.35),112)
E4,D4=40,38
la=[[(0,1.5,64),(1.5,.5,66),(2,2,68),(4,1.5,66),(5.5,.5,64),(6,2,63)],[(0,1.5,61),(1.5,.5,64),(2,2,68),(4,2,64),(6,2,61)],[(0,1.5,64),(1.5,.5,66),(2,2,68),(4,1,71),(5,1,70),(6,2,66)],[(0,1,68),(1,1,66),(2,2,64),(4,4,64)],
 [(0,1,76),(1,1,75),(2,2,71),(4,1,75),(5,1,73),(6,2,71)],[(0,1,73),(1,1,71),(2,2,68),(4,1,69),(5,1,71),(6,2,73)],[(0,1,76),(1,1,75),(2,2,71),(4,1,78),(5,1,76),(6,2,75)],[(0,1.5,73),(1.5,1.5,76),(3,1,78),(4,4,76)]]
rock('prova',166,[40,47,49,45],1,la)
lb=[[(0,1,62),(1,1,65),(2,2,69),(4,1,67),(5,1,65),(6,2,64)],[(0,1,60),(1,1,64),(2,2,67),(4,2,65),(6,2,62)],[(0,1,62),(1,1,65),(2,1,69),(3,1,72),(4,3,70),(7,1,69)],[(0,2,67),(2,2,65),(4,4,62)],
 [(0,.5,74),(.5,.5,72),(1,1,69),(2,2,74),(4,.5,77),(4.5,.5,76),(5,1,74),(6,2,72)],[(0,.5,70),(.5,.5,69),(1,1,67),(2,2,70),(4,2,72),(6,2,69)],[(0,.5,74),(.5,.5,72),(1,1,69),(2,2,74),(4,1,79),(5,1,77),(6,2,76)],[(0,1,74),(1,1,72),(2,1,70),(3,1,69),(4,4,74)]]
rock('final',148,[38,41,36,43],2,lb,1)
# ---------- 3: menu, boom bap com tamborim ----------
def ep(n,d,p=1):t=t_(d);f=M(n);return (np.sin(2*np.pi*f*t+1.5*np.exp(-t/.25)*np.sin(2*np.pi*f*t))+.25*np.sin(2*np.pi*f*14*t)*np.exp(-t/.03))*np.exp(-t/1.1)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)*.16*p
def menu():
    b=60/90;bars=16;L=int(bars*4*b*SR);x=np.zeros((L,2));dr=np.zeros((L,2));bs=np.zeros(L);sw=.09*b;C=[([57,64,67,71,72],33),([50,60,64,66,69],38),([55,62,66,69,71],31),([52,60,64,67,71],36)];r=np.random.RandomState(5)
    mel=[[(0,76),(.75,74),(1.5,72),(2.5,71)],[(0,69),(1,71),(2,72),(3,66)],[(.5,74),(1.25,71),(2,69),(3,67)],[(0,64),(1,67),(2,71),(2.75,72)]]
    for k in range(bars):
        T=k*4*b;ns,ro=C[k%4]
        for s,p in((0,1),(1.5,.6),(2.75,.75)):
            for i,n in enumerate(ns):lay(x,ep(n,1.7*b,p),T+s*b+i*.012,1,(i-2)*.2)
        for s,n in((0,ro),(.75,ro),(1.5,ro+7),(2.5,ro+12),(3.25,ro+7)):lay(bs,flt(ks(M(n+(12 if n<34 else 0)),.6*b,.992,.25),hi=700),T+s*b)
        for s in((0,1.75,2.5) if k%2 else(0,.75,2.5)):lay(dr,flt(kick(),hi=3500),T+s*b+(sw if s%1 in(.75,) else 0))
        for s in(1,3):lay(dr,flt(snare(),hi=6000),T+s*b+.008,.85)
        for e in range(8):lay(dr,hat(.8 if e%2==0 else .5),T+e*.5*b+(sw if e%2 else 0),.8,.3)
        for e in(0,2,3,5,7,8,10,12,13,15):t=t_(.05);lay(dr,(np.sin(2*np.pi*1150*t)*.5+flt(nz(.05),2500,8000)*.4)*np.exp(-t/.012),T+e*.25*b+(sw*.6 if e%2 else 0),.2+.08*(e%4==0),-.5)
        if k%8>=4:
            for s,n in mel[k%4]:lay(x,ep(n,1.1*b,1.3),T+s*b,1,.15)
    vin=np.zeros(L)
    for _ in range(260):vin[r.randint(L)]=r.randn()*.5
    vin=flt(vin,1500,7000);bs/=np.percentile(np.abs(bs),99.5);x=x/np.percentile(np.abs(x),99.5)
    loopout('menu',master(room(flt(x,60)*.5,.6,.25)+bs[:,None]*.42+room(dr,.25,.15)*.62+vin[:,None]*.25,1.05),96)
menu()
# ---------- 4: treino, batida pesada ----------
def gym():
    b=60/142;bars=16;L=int(bars*4*b*SR);x=np.zeros((L,2));dr=np.zeros((L,2));bs=np.zeros(L);ro=[29,29,32,27]
    cb=lambda n:(lambda t,f:flt(np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.482*t)),500,5000)*np.exp(-t/.09)*.2)(t_(.3),M(n))
    me=[[0,None,0,3,None,0,7,None,5,None,3,None,0,None,-2,None],[0,None,0,3,None,7,None,8,7,None,5,None,3,None,5,None]]
    for k in range(bars):
        T=k*4*b;n=ro[(k//2)%4]
        for s,d in((0,1.4),(1.5,.9),(2.75,1.2)):
            t=t_(d*b);f=M(n+(0 if s<2.5 else(12 if k%4==3 else 0)))*(1+1.6*np.exp(-t/.018));lay(bs,np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*2.6)*np.minimum(1,(d*b-t)/.03)*np.exp(-t/.7),T+s*b)
        for s in(0,1.5,2.75):lay(dr,kick(),T+s*b,.8)
        lay(dr,snare(),T+2*b,1.1)
        for h in range(3):lay(dr,flt(nz(.12),900,6000)*np.exp(-t_(.12)/.03),T+2*b+h*.011,.35)
        for e in range(16):
            lay(dr,hat(.9 if e%4==0 else .55,.02),T+e*.25*b,.9,.35*np.sin(e))
        if k%4==3:
            for e in range(12):lay(dr,hat(.4+.05*e,.014),T+(3+e/12)*b,.9,-.3)
        if k%8==0:lay(dr,cym(),T,.7)
        for e,q in enumerate(me[k%2]):
            if q is not None and k>=0:lay(x,cb(53+q+(n-29)),T+e*.25*b,2.4 if k%8>=4 else 1.6,.2)
        for q in(0,3,7):t=t_(4*b);lay(x,flt(sum(((t*M(41+q+(n-29))*(1+dd))%1-.5) for dd in(-.004,.003)),hi=600+500*(k%8)/8)*np.minimum(1,(4*b-t)/.05)*np.minimum(1,t/.05)*.09,T,1,(q-3)*.12)
    loopout('treino',master(room(x,.7,.35)*1.1+(np.tanh(bs*1.4)*.34+flt(np.tanh(bs*7),140,1400)*.3)[:,None]+room(dr,.3,.12)*.75,1.3),96)
gym()
# ---------- efeitos ----------
S={};fx=[];pos=0
def add(n,x,g=.9,fade=True):
    global pos
    x=np.asarray(x,float);x=x/np.abs(x).max()*g
    if fade:k=min(len(x)//4,300);x[-k:]*=np.linspace(1,0,k)
    fx.append(np.concatenate([x,np.zeros(int(.09*SR))]));S[n]=[round(pos/SR,4),round(len(x)/SR,4)];pos+=len(fx[-1])
def mixl(d,*it):
    o=np.zeros(int(d*SR))
    for x,t,g in it:i=int(t*SR);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*g
    return o
def modal(fs,ds,d,am=None):t=t_(d);return sum(a*np.sin(2*np.pi*f*t+R.rand()*6)*np.exp(-t/q) for f,q,a in zip(fs,ds,am or[1]*len(fs)))
clank=lambda f=1,d=.5:modal([412*f,863*f,1510*f,2330*f,3480*f,5210*f],[.09,.12,.1,.06,.05,.03],d,[.6,1,.8,.6,.4,.3])
thud=lambda f=70,d=.3:(lambda t:np.sin(2*np.pi*np.cumsum(f*(1+1.2*np.exp(-t/.02)))/SR)*np.exp(-t/.07)+flt(nz(d),hi=700)*np.exp(-t/.035)*1.1)(t_(d))
add('pouso',mixl(.6,(thud(62),0,1),(flt(nz(.25),500,3500)*np.exp(-t_(.25)/.05),.004,.45),(clank(.9),.012,.10),(clank(1.4,.3),.05,.07),(thud(95,.2),.075,.35),(flt(nz(.4),300,1800)*env(.4,.03,.12),.03,.3)))
add('decola',mixl(.45,(flt(nz(.45),400,2600)*env(.45,.05,.1),0,.8),(clank(1.6,.25),0,.06),(thud(110,.15),0,.4)),.7)
t=t_(.7);add('giro',flt(nz(.7),250,1500)*np.sin(np.pi*t/.7)**2*(1+.5*np.sin(2*np.pi*5*t)),.6)
add('queda',mixl(1.6,(thud(55,.4),.0,1),(clank(.8,.7),.01,.45),(clank(1.25,.6),.13,.4),(thud(80,.3),.2,.7),(clank(1.0,.7),.34,.35),(flt(nz(.9),400,3200)*env(.9,.05,.28),.1,.5),(clank(1.5,.5),.62,.22),(clank(.95,.6),.9,.14)))
add('raspa',flt(nz(.5),700,4200)*env(.5,.06,.14),.5)
add('clique',mixl(.09,(modal([1900,3100],[.012,.008],.09),0,1),(thud(300,.05),0,.3)),.45)
add('moeda',mixl(.5,(modal([2093,4186,6280],[.07,.05,.03],.3,[1,.4,.2]),0,.8),(modal([2794,5588,8370],[.16,.1,.05],.42,[1,.4,.2]),.07,1)),.4)
add('nivel',mixl(1.1,*[(modal([M(n),M(n)*2,M(n)*3.01],[.35,.2,.1],.8,[1,.35,.15]),i*.085,.7) for i,n in enumerate((72,76,79,84,88))]),.5)
add('compra',mixl(.55,(clank(2.1,.3),0,.35),(modal([1568,3136],[.1,.06],.3),.08,.7),(modal([2349,4698],[.2,.1],.4),.16,.8)),.45)
add('bip',modal([880,1760],[.09,.05],.2,[1,.3]),.5);add('vai',modal([1318,2637,3950],[.28,.16,.08],.6,[1,.5,.2]),.6)
t=t_(1.25);bz=sum(np.sign(np.sin(2*np.pi*f*t))for f in(466,587,698));add('corneta',flt(bz,350,4200)*np.minimum(1,t/.02)*np.minimum(1,(1.25-t)/.12),.5)
# torcida: vozes com formantes + palmas
def crowd(d,n,pitch,vow,ex,seed):
    r=np.random.RandomState(seed);T=t_(d);o=np.zeros(len(T))
    for i in range(n):
        f0=r.choice([130,155,185,230,275,320])*r.uniform(.9,1.15)*pitch;gl=1+ex*np.interp(T/d,[0,.15,.5,1],[-.18,.12,.08,-.12])*r.uniform(.5,1.4);ph=np.cumsum(f0*gl*(1+.012*np.sin(2*np.pi*r.uniform(4,7)*T+r.rand()*6)))/SR;s=2*(ph%1)-1+r.randn(len(T))*.25;fm=vow[r.randint(len(vow))];k=r.uniform(.9,1.15);y=sum(flt(s,f*k*.88,f*k*1.12,1)*a for f,a in zip(fm,(1,.75,.35)));a=r.uniform(0,.18*d);e=np.clip((T-a)/.12,0,1)*np.clip((d-T-r.uniform(0,.3)*d)/(.35*d),0,1);o+=y*e*r.uniform(.4,1)
    return o/np.abs(o).max()
def claps(d,rate,seed):
    r=np.random.RandomState(seed);o=np.zeros(int(d*SR));k=[flt(r.randn(1400),700+r.rand()*500,2600+r.rand()*2500)*np.exp(-np.arange(1400)/SR/.007) for _ in range(12)]
    for _ in range(int(d*rate)):i=r.randint(len(o)-1500);o[i:i+1400]+=k[r.randint(12)]*r.uniform(.2,1)
    return o/np.abs(o).max()
A_=(780,1250,2600);E_=(560,1850,2550);O_=(480,900,2500);I_=(320,2300,3000)
def rv(x,d=.9,m=.5):ir=R.randn(int(d*SR))*np.exp(-t_(d)/(d/5));y=fftconvolve(x,flt(ir,250,5000))[:len(x)];return x+y/np.abs(y).max()*m
T=2.6;e=np.minimum(1,(T-t_(T))/1.1);add('torcida',rv(crowd(T,42,1.05,[E_,A_,E_],1.2,1)*1+claps(T,120,2)*.55)*e,.85)
T=1.5;add('ohh',rv(crowd(T,34,.95,[O_,O_,(600,1000,2500)],-.9,3)),.75)
T=3.4;e=np.minimum(1,(T-t_(T))/1.5);add('campeao',rv(crowd(T,60,1.12,[E_,A_,I_,E_],1.3,5)+claps(T,200,6)*.7)*e,.9)
# laços
def lp(n,x,g,d):
    k=int(.12*SR);x=x[:int((d+.12)*SR)].copy();w=np.linspace(0,1,k);y=x[:-k].copy();y[:k]=y[:k]*np.sqrt(w)+x[-k:]*np.sqrt(1-w);y=y/np.abs(y).max()*g;global pos;q=int(.1*SR);fx.append(np.concatenate([y[-q:],y,y[:q],np.zeros(int(.09*SR))]));S[n]=[round((pos+q)/SR,4),round(len(y)/SR,4),1];pos+=len(fx[-1])
d=2.0;grit=np.zeros(int(2.12*SR));
for _ in range(900):i=R.randint(len(grit)-200);grit[i:i+160]+=R.randn(160)*np.exp(-np.arange(160)/28)*R.rand()**3
lp('pneu_terra',flt(nz(2.12),90,900)*.8+flt(grit,900,6000)*1.6,.7,d);lp('pneu_duro',flt(nz(2.12),160,520)*1+flt(nz(2.12),1200,2600)*.12,.6,d)
fh=np.zeros(int(1.12*SR));
for i in range(int(1.12*44)):j=int(i/44*SR);c=modal([3900,5600,7600],[.004,.003,.002],.02)*(.8+.2*(i%3==0));fh[j:j+len(c)]+=c[:max(0,len(fh)-j)]
lp('catraca',fh,.35,1.0);lp('vento',flt(nz(2.12),180,1100)*(1+.25*np.sin(2*np.pi*1.0*t_(2.12))),.6,2.0)
lp('publico',rv(crowd(5.12,46,.85,[O_,A_,E_],.05,9)*0+sum(crowd(5.12,14,.8+.1*i,[O_,A_,E_],.15,20+i)*(.6+.4*np.sin(2*np.pi*t_(5.12)/5+i*1.6)) for i in range(4))+claps(5.12,14,8)*.12,.9,.8),.6,5.0)
# academia
add('anilha',mixl(.7,(clank(.62,.6),0,.8),(clank(.71,.5),.035,.6),(thud(60,.3),0,.5)),.7);add('barra',mixl(.6,(clank(.9,.5),0,.5),(thud(48,.4),0,1),(clank(1.1,.4),.05,.35)),.8)
add('passo',mixl(.22,(thud(85,.18),0,1),(flt(nz(.12),900,3000)*env(.12,.004,.02),0,.35)),.55);t=t_(.7);add('mola',np.sin(2*np.pi*np.cumsum(95+60*np.exp(-t/.08)+18*np.sin(2*np.pi*9*t)*np.exp(-t/.3))/SR)*np.exp(-t/.2)+modal([1200,1900,2700],[.12,.09,.06],.7)*.09,.6)
lp('motor',sum(np.sin(2*np.pi*f*t_(1.12)+i)*a for i,(f,a) in enumerate(((100,.5),(200,.35),(300,.2),(600,.08))))+flt(nz(1.12),200,900)*.5,.4,1.0);lp('volante',flt(nz(1.12),500,2400)*(1+.6*np.sin(2*np.pi*4*t_(1.12)))+modal([240],[9],1.12)*.12,.35,1.0)
x=np.concatenate(fx);mp3('fx',np.concatenate([np.zeros(int(.1*SR)),x]),112);print(json.dumps({'fx':S,'loops':LOOPS}))
json.dump({'fx':S,'loops':LOOPS},open('/home/claude/bmx/tool/audio.json','w'))
