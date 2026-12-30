"""Escultura dos capacetes e óculos por volume (campo de distância) -> malha. medidas em mm.
origem: topo da cabeça; x lado, y cima, z frente"""
import numpy as np, numba as nb, sys, time
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes
import fast_simplification as fs
H=float(__import__('os').environ.get('RES','1.6'))
class Grid:
    def __init__(s,x1,y0,y1,z0,z1,h=H):
        s.h=h;s.x=np.arange(-3*h,x1,h,dtype=np.float32);s.y=np.arange(y0,y1,h,dtype=np.float32);s.z=np.arange(z0,z1,h,dtype=np.float32)
        s.X=np.abs(s.x)[:,None,None];s.Y=s.y[None,:,None];s.Z=s.z[None,None,:]
        s.y2,s.z2=np.meshgrid(s.y,s.z,indexing='ij')
def spl(P,n=14,closed=True):
    P=np.array(P,float);m=len(P);o=[]
    for i in range(m if closed else m-1):
        g=lambda k:P[k%m] if closed else P[min(max(k,0),m-1)]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.arange(n)/n:o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:o.append(P[-1])
    return np.array(o)
@nb.njit(parallel=True,fastmath=True,cache=True)
def _sd(U,V,P):
    o=np.empty(U.shape,np.float32);n=len(P)
    for i in nb.prange(U.shape[0]):
        for j in range(U.shape[1]):
            px=U[i,j];py=V[i,j];d=1e18;ins=False
            for k in range(n):
                ax,ay=P[k];bx,by=P[(k+1)%n];ex=bx-ax;ey=by-ay;wx=px-ax;wy=py-ay
                t=(wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12);t=min(1.,max(0.,t));qx=wx-ex*t;qy=wy-ey*t;d=min(d,qx*qx+qy*qy)
                if (ay>py)!=(by>py) and px<(bx-ax)*(py-ay)/(by-ay)+ax:ins=not ins
            o[i,j]=-np.sqrt(d) if ins else np.sqrt(d)
    return o
def poly(U,V,P,r=0,smooth=0):
    """distância com sinal a um polígono (negativa dentro); r arredonda os cantos"""
    P=spl(P,smooth) if smooth else np.array(P,float)
    if r:
        d=_sd(U.astype(float),V.astype(float),P)+r
        # encolhe e volta: cantos redondos
        h=abs(float(U[1,0]-U[0,0]))+abs(float(U[0,1]-U[0,0])) or 1
        return gaussian_filter(d,r*.45/h)-r
    return _sd(U.astype(float),V.astype(float),P)
def smax(a,b,k):
    h=np.clip(.5+.5*(a-b)/k,0,1);return b+(a-b)*h+k*h*(1-h)
def smin(a,b,k):return -smax(-a,-b,k)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def norm(F,h):
    g=np.gradient(F,h);return F/np.maximum(np.sqrt(g[0]**2+g[1]**2+g[2]**2),1e-6)
def inflate(G,sil,W,R,p,blur=5.,n=14):
    """volume com a silhueta lateral sil e meia-largura W(y,z); incha da borda para dentro no raio R"""
    d=-gaussian_filter(_sd(G.z2.astype(float),G.y2.astype(float),spl(sil,n)),blur/G.h)
    k=np.maximum(0,1-d/R)
    F=(G.X/W[None])**p+(k**p)[None]-1
    F=np.sign(F)*0+F
    return norm(F.astype(np.float32),G.h)
def mesh(G,F,tris,keepx=False,sm=.6):
    F=np.pad(F.astype(np.float32),1,constant_values=9.)
    # espelha: a grade começa em -3h
    m=4
    half=F[m:];full=np.concatenate([half[:0:-1],half],0)
    if sm:full=gaussian_filter(full,sm)
    if full.min()>=0:return None
    v,f,_,_=marching_cubes(full,0.)
    n0=len(half)-1;gr=np.gradient(gaussian_filter(full,.7))
    r=max(.02,1-tris/len(f))
    if r>.03:
        v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=min(r,.985),agg=7)
        for a_ in(8,9):
            if len(f2)>tris*1.35:v2,f2=fs.simplify(v2,f2,target_reduction=1-tris/len(f2),agg=a_)
    else:v2,f2=v,f
    N=np.stack([map_coordinates(g,v2.T,order=1) for g in gr],1);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    P=np.stack([(v2[:,0]-n0)*G.h,(v2[:,1]-1)*G.h+G.y[0],(v2[:,2]-1)*G.h+G.z[0]],1)
    # orienta para fora
    a,b,c=P[f2[:,0]],P[f2[:,1]],P[f2[:,2]];fn=np.cross(b-a,c-a);s=(fn*(N[f2].sum(1))).sum(1)
    f2=f2.copy();bad=s<0;f2[bad]=f2[bad][:,[0,2,1]]
    return P.astype(np.float32),N.astype(np.float32),f2.astype(np.int32)
def join(parts):
    P=[];N=[];I=[];M=[];o=0
    for m,i in parts:
        if m is None:continue
        P.append(m[0]);N.append(m[1]);I.append(m[2]+o);M.append(np.full(len(m[0]),i,np.uint8));o+=len(m[0])
    return np.concatenate(P),np.concatenate(N),np.concatenate(I),np.concatenate(M)
def lin(x,X,Y):return np.interp(x,X,Y).astype(np.float32)
def smlin(x,X,Y,s=8.):
    q=np.arange(min(X)-60,max(X)+60,1.);v=gaussian_filter(np.interp(q,X,Y),s,mode='nearest');return np.interp(x,q,v).astype(np.float32)
def seg(G,a,b,r):
    """cápsula no espaço (com |x|)"""
    a=np.array(a,float);b=np.array(b,float);d=b-a;L=(d*d).sum()
    px,py,pz=G.X-a[0],G.Y-a[1],G.Z-a[2];t=np.clip((px*d[0]+py*d[1]+pz*d[2])/L,0,1)
    return np.sqrt((px-d[0]*t)**2+(py-d[1]*t)**2+(pz-d[2]*t)**2)-r
def box(G,c,R,b,r=2.):
    """caixa orientada: R linhas = eixos locais"""
    p=[G.X-c[0],G.Y-c[1],G.Z-c[2]];q=[np.abs(R[i][0]*p[0]+R[i][1]*p[1]+R[i][2]*p[2])-b[i]+r for i in range(3)]
    return np.sqrt(np.maximum(q[0],0)**2+np.maximum(q[1],0)**2+np.maximum(q[2],0)**2)+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def frame(n,up=(0,1,0)):
    """eixos: lado, comprimento, normal n (para fora)"""
    n=np.array(n,float);n/=np.linalg.norm(n);u=np.array(up,float);u-=n*(u@n);u/=np.linalg.norm(u);return [np.cross(u,n),u,n]
