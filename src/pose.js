/* ================= poses do piloto na bike ================= */
/* h: quadril z,y | n: inclinação do tronco | k: cabeça | gL/gR 1=segurando | hL/hR alvo livre | fL/fR pé livre (peso w) */
const PZ={
 ride:{z:-.31,y:.97,n:.86},sit:{z:-.235,y:.735,n:.62},sprint:{z:-.2,y:1.0,n:.8},air:{z:-.4,y:.86,n:1.02},pull:{z:-.36,y:.82,n:.92},land:{z:-.42,y:.78,n:1.08},
 nh:{z:-.3,y:.86,n:.1,hL:[.72,1.62,-.1],hR:[-.72,1.62,-.1],gr:0},nf:{z:-.33,y:.93,n:.72,fL:[.62,.52,.32],fR:[-.62,.52,.32]},bs:{z:-.33,y:.86,n:.5,hL:[.34,1.12,.12],hR:[-.34,1.12,.12],gr:0,cu:.5},
 sm:{z:-.72,y:1.07,n:1.36,fL:[.13,1.16,-1.56],fR:[-.1,1.02,-1.55]},sg:{z:-.74,y:1.0,n:1.3,hR:[-.05,.66,-.2],gR:0,fL:[.13,1.14,-1.56],fR:[-.1,1.0,-1.55]},
 tw:{z:-.27,y:1.1,n:.82,fL:[.13,.66,-.12],fR:[-.13,.7,-.16]},win:{z:-.3,y:.78,n:.12,hL:[.42,1.95,.1],hR:[-.42,1.95,.12],gr:0,cu:1.05}};
PZ.t2=PZ.tw;PZ.wp={z:-.45,y:.92,n:.98};PZ.tb={z:-.38,y:.84,n:1.0};PZ.iv={z:-.47,y:.9,n:1.08};PZ.wait={z:-.2,y:.83,n:.5,fR:[-.36,0,.06]};PZ.load={z:-.4,y:.74,n:1.12};PZ.pop={z:-.4,y:1.03,n:.74};PZ.tuck={z:-.43,y:.8,n:1.06};PZ.reach={z:-.34,y:.99,n:.92};PZ.coast={z:-.35,y:.95,n:.93};
const A3=a=>V(a[0],a[1],a[2]);
function flat(p){const g=p.gr??1;return{z:p.z,y:p.y,n:p.n,cu:p.cu??(g?1.05:.25),gL:p.gL??g,gR:p.gR??g,hL:A3(p.hL||[.3,.93,.3]),hR:A3(p.hR||[-.3,.93,.3]),wL:p.fL?1:0,wR:p.fR?1:0,fL:A3(p.fL||[.13,.35,0]),fR:A3(p.fR||[-.13,.35,0])}}
for(const k in PZ)PZ[k]=flat(PZ[k]);
function mixP(a,b,t){if(t<=0)return a;const o={};for(const k in a)o[k]=a[k].isVector3?a[k].clone().lerp(b[k],t):lerp(a[k],b[k],t);for(const s of'LR'){const w='w'+s,f='f'+s;if(a[w]<.5&&b[w]>.5)o[f]=b[f];else if(a[w]>.5&&b[w]<.5)o[f]=a[f]}if(a.gL>.5&&b.gL<.5)o.hL=b.hL;if(a.gR>.5&&b.gR<.5)o.hR=b.hR;return o}
/* mola: o corpo tem peso, passa um pouco do ponto e assenta */
const SPR={z:[13,.72],y:[14,.66],n:[12,.7],cu:[14,1],gL:[21,1],gR:[17,1],wL:[21,1],wR:[17,1]};
function springP(c,v,t,dt){const n=Math.max(1,Math.ceil(dt*120)),d=dt/n;for(const k in t){if(t[k].isVector3){const s=k[1],on=k[0]=='h'?t['g'+s]<.5:t['w'+s]>.5;if(!on&&(k[0]=='h'?c['g'+s]<.96:c['w'+s]>.04))continue;c[k].lerp(t[k],1-Math.exp(-dt*18));continue}const[w,z]=SPR[k];for(let i=0;i<n;i++){v[k]=(v[k]||0)+((t[k]-c[k])*w*w-2*z*w*(v[k]||0))*d;c[k]+=v[k]*d}}for(const s of'LR'){c['g'+s]=cl(c['g'+s],0,1);c['w'+s]=cl(c['w'+s],0,1);if(c['g'+s]>.97&&t['g'+s]>.5)c['h'+s].copy(t['h'+s]);if(c['w'+s]<.03)c['f'+s].copy(t['f'+s])}return c}
const cloneP=p=>{const o={};for(const k in p)o[k]=p[k].isVector3?p[k].clone():p[k];return o};
/* aplica: h humano, b bike (mesma raiz) */
function ridePose(h,b,p,o={}){const n=p.n,sw=o.sway||0,tw=o.twist||0,be=o.bend||0,sc=h.R.hips.y-h.floor,ky=(sc-.93)*.35,P={hip:V(sw*.06+(o.hx||0),p.y+ky,p.z),pel:ry(tw*.35).multiply(rx(n*.62+be*.2)).multiply(rz(-sw*.09)),sa:ry(tw*.1).multiply(rx(n*.8+be*.5)),sb:ry(-tw*.3).multiply(rx(n*.98+be*.8)).multiply(rz(sw*.03)),ch:ry(-tw*.6).multiply(rx(n*1.12+be)).multiply(rz(sw*.08)),nk:rx(n*.62),hd:rx(cl(n*.18+(o.look||0),-.5,1)).multiply(ry(o.turn||0))};
 const spin=b.K.quaternion,whip=b.F.quaternion;
 for(const s of'LR'){const g=s=='L'?1:-1,w=p['g'+s],gp=b.grip(s).sub(HT).applyQuaternion(spin).add(HT),free=p['h'+s],t=free.clone().lerp(gp,w);const gd=V(-g*.12,-.42,.9),gn=V(0,-.9,-.42),fd=free.clone().sub(V(g*.2,1.35,-.05)).normalize(),fn=V(-g*.15,-.5,.85);
  P['h'+s]={p:t,dir:fd.lerp(gd,w).normalize(),palm:fn.lerp(gn,w).normalize(),pole:V(g*.9,.25+.2*(1-w),-.75),curl:lerp(p.cu*.6,1.12,w)};
  const c=o.crank||0,pd=b.pedal(s,c).add(V(0,.011,0)).sub(HT).applyQuaternion(whip).add(HT),ph=o.pedalling?Math.sin(c+(g<0?Math.PI:0)):0,pt=lerp(.06+.16*ph,p['f'+s].z<-.8?1.35:p['f'+s].y<.1?0:.35,p['w'+s])+(o.ank||0);P['f'+s]={p:pd.lerp(p['f'+s],p['w'+s]),q:rx(pt).multiply(ry(g*.1)),sole:.04,pole:V(g*(.28+(o.knee||0)+.25*p['w'+s]*(p['f'+s].z>0?1:0)),.15,1).applyQuaternion(rx(cl(n-.75,0,.75)*2.2*p['w'+s]))}}
 h.pose(P);h.last=P}
function fallPose(h,t){const y=0,s=Math.sin(t*7)*.25,P={hip:V(0,0,0),pel:rx(.3),sa:rx(.5),sb:rx(.7),ch:rx(.85),nk:rx(.9),hd:rx(.8)};for(const k of'LR'){const g=k=='L'?1:-1;P['h'+k]={p:V(g*.42,.42+s*g,.62-s*.3),dir:V(g*.2,.3,.9),palm:V(0,-.6,.6),pole:V(g,-.2,0),curl:.35};P['f'+k]={p:V(g*.22,-.52+s*g*.5,.18-s*g),q:rx(.5+s),sole:.04,pole:V(g*.4,.2,1)}}/* começa na pose em que estava e vai caindo */const L=h.last,u=cl(t/.32,0,1),w=u*u*(3-2*u);if(L&&w<1){for(const k of['pel','sa','sb','ch','nk','hd'])P[k]=L[k].clone().slerp(P[k],w);for(const k of['hL','hR','fL','fR']){P[k].p.lerp(L[k].p.clone().sub(L.hip),1-w);if(P[k].q)P[k].q=L[k].q.clone().slerp(P[k].q,w);else{P[k].dir.lerp(L[k].dir,1-w).normalize();P[k].palm.lerp(L[k].palm,1-w).normalize();P[k].curl=lerp(L[k].curl,.35,w)}P[k].pole.lerp(L[k].pole,1-w)}}h.pose(P)}
