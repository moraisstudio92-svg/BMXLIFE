/* ================= poses do piloto na bike ================= */
/* h: quadril z,y | n: inclinação do tronco | k: cabeça | gL/gR 1=segurando | hL/hR alvo livre | fL/fR pé livre (peso w) */
const PZ={
 ride:{z:-.31,y:.97,n:.86},sit:{z:-.235,y:.735,n:.62},sprint:{z:-.2,y:1.0,n:.8},air:{z:-.4,y:.86,n:1.02},pull:{z:-.36,y:.82,n:.92},land:{z:-.42,y:.78,n:1.08},
 nh:{z:-.3,y:.86,n:.1,hL:[.72,1.62,-.1],hR:[-.72,1.62,-.1],gr:0},nf:{z:-.33,y:.93,n:.72,fL:[.62,.52,.32],fR:[-.62,.52,.32]},bs:{z:-.33,y:.86,n:.5,hL:[.34,1.12,.12],hR:[-.34,1.12,.12],gr:0,cu:.5},
 sm:{z:-.72,y:1.07,n:1.36,fL:[.13,1.16,-1.56],fR:[-.1,1.02,-1.55]},sg:{z:-.74,y:1.0,n:1.3,hR:[-.05,.66,-.2],gR:0,fL:[.13,1.14,-1.56],fR:[-.1,1.0,-1.55]},
 tw:{z:-.27,y:1.1,n:.82,fL:[.13,.66,-.12],fR:[-.13,.7,-.16]},win:{z:-.3,y:.78,n:.12,hL:[.42,1.95,.1],hR:[-.42,1.95,.12],gr:0,cu:1.05}};
PZ.t2=PZ.tw;
const A3=a=>V(a[0],a[1],a[2]);
function flat(p){const g=p.gr??1;return{z:p.z,y:p.y,n:p.n,cu:p.cu??(g?1.05:.25),gL:p.gL??g,gR:p.gR??g,hL:A3(p.hL||[.3,.93,.3]),hR:A3(p.hR||[-.3,.93,.3]),w:p.fL?1:0,fL:A3(p.fL||[.13,.35,0]),fR:A3(p.fR||[-.13,.35,0])}}
for(const k in PZ)PZ[k]=flat(PZ[k]);
function mixP(a,b,t){if(t<=0)return a;const o={};for(const k in a)o[k]=a[k].isVector3?a[k].clone().lerp(b[k],t):lerp(a[k],b[k],t);if(a.w<.5&&b.w>.5){o.fL=b.fL;o.fR=b.fR}else if(a.w>.5&&b.w<.5){o.fL=a.fL;o.fR=a.fR}if(a.gL>.5&&b.gL<.5)o.hL=b.hL;if(a.gR>.5&&b.gR<.5)o.hR=b.hR;return o}
/* aplica: h humano, b bike (mesma raiz) */
function ridePose(h,b,p,o={}){const n=p.n,sw=o.sway||0,sc=h.R.hips.y-h.floor,ky=(sc-.93)*.35,P={hip:V(sw*.05,p.y+ky,p.z),pel:rx(n*.62).multiply(rz(-sw*.06)),sa:rx(n*.8),sb:rx(n*.98),ch:rx(n*1.12).multiply(rz(sw*.05)),nk:rx(n*.62),hd:rx(cl(n*.18+(o.look||0),-.5,1)).multiply(ry(o.turn||0))};
 const spin=b.K.quaternion,whip=b.F.quaternion;
 for(const s of'LR'){const g=s=='L'?1:-1,w=p['g'+s],gp=b.grip(s).sub(HT).applyQuaternion(spin).add(HT),free=p['h'+s],t=free.clone().lerp(gp,w);const gd=V(-g*.12,-.42,.9),gn=V(0,-.9,-.42),fd=free.clone().sub(V(g*.2,1.35,-.05)).normalize(),fn=V(-g*.15,-.5,.85);
  P['h'+s]={p:t,dir:fd.lerp(gd,w).normalize(),palm:fn.lerp(gn,w).normalize(),pole:V(g*.9,.25+.2*(1-w),-.75),curl:lerp(p.cu*.6,1.12,w)};
  const c=o.crank||0,pd=b.pedal(s,c).add(V(0,.011,0)).sub(HT).applyQuaternion(whip).add(HT),ph=o.pedalling?Math.sin(c+(g<0?Math.PI:0)):0,pt=lerp(.06+.16*ph,p['f'+s].z<-.8?1.35:.35,p.w);P['f'+s]={p:pd.lerp(p['f'+s],p.w),q:rx(pt).multiply(ry(g*.1)),sole:.04,pole:V(g*(.28+.25*p.w*(p['f'+s].z>0?1:0)),.15,1).applyQuaternion(rx(cl(n-.75,0,.75)*2.2*p.w))}}
 h.pose(P)}
function fallPose(h,t){const y=0,s=Math.sin(t*7)*.25,P={hip:V(0,0,0),pel:rx(.3),sa:rx(.5),sb:rx(.7),ch:rx(.85),nk:rx(.9),hd:rx(.8)};for(const k of'LR'){const g=k=='L'?1:-1;P['h'+k]={p:V(g*.42,.42+s*g,.62-s*.3),dir:V(g*.2,.3,.9),palm:V(0,-.6,.6),pole:V(g,-.2,0),curl:.35};P['f'+k]={p:V(g*.22,-.52+s*g*.5,.18-s*g),q:rx(.5+s),sole:.04,pole:V(g*.4,.2,1)}}h.pose(P)}
