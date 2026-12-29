/* ================= corpo humano (dados CC0 do MakeHuman) ================= */
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion;
let HD=null;const TX={};
const texL=new THREE.TextureLoader;
function tex(n,srgb=true,rep){const k=n+(srgb?'':'~');if(TX[k])return TX[k];const t=texL.load('g/t/'+n+'.webp?'+AVER);t.flipY=true;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return TX[k]=t}
async function gunz(buf){return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
function readHuman(b){const n=new DataView(b).getUint32(0,true),m=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,A={},K={Uint16Array,Int16Array,Uint8Array,Float32Array};for(const[k,t,off,l]of m.arrays)A[k]=new K[t](b.slice(o+off,o+off+l*K[t].BYTES_PER_ELEMENT));HD={m,A,bi:Object.fromEntries(m.bones.map((b,i)=>[b,i]))}}
/* L.g 0 masc 1 fem; L.body 0..2; L.face 0..4; L.old */
function basePos(L){const g=L.g?'f':'m',s=HD.A['s:'+(L.old?'o':'')+g+L.body],n=s.length,p=new Float32Array(n);for(let i=0;i<n;i++)p[i]=s[i]/25000;const f=HD.A['f:'+g+(L.face||0)],v=HD.A.fv;for(let i=0;i<v.length;i++)for(let k=0;k<3;k++)p[v[i]*3+k]+=f[i*3+k]/80000;return p}
function fit(id,p){const A=HD.A,M=HD.m.meshes[id],r=A[id+':refs'],w=A[id+':ws'],o=A[id+':off'],q=new Float32Array(M.n*3),sc=M.scale.map(([a,b,d],k)=>Math.abs(p[a*3+k]-p[b*3+k])/d/10*10);for(let i=0;i<M.n;i++)for(let k=0;k<3;k++)q[i*3+k]=p[r[i*3]*3+k]*w[i*3]/4096+p[r[i*3+1]*3+k]*w[i*3+1]/4096+p[r[i*3+2]*3+k]*w[i*3+2]/4096+o[i*3+k]/8e4*sc[k]*10;return q}
function geo(src,rv,uv,tri,si,sw,hide){if(hide){const t=[];for(let i=0;i<tri.length;i+=3)if(!(hide[rv[tri[i]]]&&hide[rv[tri[i+1]]]&&hide[rv[tri[i+2]]]))t.push(tri[i],tri[i+1],tri[i+2]);tri=new Uint16Array(t)}
 const nn=new Float32Array(src.length),n=rv.length,P=new Float32Array(n*3),N=new Float32Array(n*3),I=new Uint8Array(n*4),W=new Uint8Array(n*4);
 for(let i=0;i<tri.length;i+=3){const a=rv[tri[i]]*3,b=rv[tri[i+1]]*3,d=rv[tri[i+2]]*3,ux=src[b]-src[a],uy=src[b+1]-src[a+1],uz=src[b+2]-src[a+2],vx=src[d]-src[a],vy=src[d+1]-src[a+1],vz=src[d+2]-src[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const e of[a,b,d]){nn[e]+=x;nn[e+1]+=y;nn[e+2]+=z}}
 for(let i=0;i<n;i++){const s=rv[i],l=Math.hypot(nn[s*3],nn[s*3+1],nn[s*3+2])||1;for(let k=0;k<3;k++){P[i*3+k]=src[s*3+k];N[i*3+k]=nn[s*3+k]/l}for(let k=0;k<4;k++){I[i*4+k]=si[s*4+k];W[i*4+k]=sw[s*4+k]}}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));g.setIndex(new THREE.BufferAttribute(tri,1));return g}
class Human{constructor(L,parent){this.root=new THREE.Group;this.bones=HD.m.bones.map(n=>{const b=new THREE.Bone;b.name=n;this.root.add(b);return b});this.b=Object.fromEntries(this.bones.map(b=>[b.name,b]));this.ms=[];if(parent)parent.add(this.root);this.dress(L)}
 dress(L){for(const m of this.ms){this.root.remove(m);m.geometry.dispose();m.material.dispose()}this.ms=[];this.L=L;const A=HD.A,p=basePos(L);this.p=p;
  const R=this.R={};for(const k in HD.m.joints){const l=HD.m.joints[k],v=V();for(const i of l)v.add(V(p[i*3],p[i*3+1],p[i*3+2]));R[k]=v.divideScalar(l.length)}
  let lo=9;for(let i=0;i<13380;i++)lo=Math.min(lo,p[i*3+1]);this.floor=lo;
  this.inv=HD.m.bones.map(n=>new THREE.Matrix4().makeTranslation(-R[n].x,-R[n].y,-R[n].z));this.skel=new THREE.Skeleton(this.bones,this.inv);
  this.head=headFit(p);CUR=this;const hide=new Uint8Array(p.length/3),W=wear(L),mid=R.spA.y;for(const w of W){for(const v of A[w.id+':del']){const x=p[v*3],y=p[v*3+1];if(w.only=='top'&&y<mid-.02||w.only=='bot'&&y>mid)continue;if(w.unhide&&w.unhide(x,y))continue;hide[v]=1}}
  this.add(geo(p,A['body:rv'],A['body:uv'],A['body:tri'],A['body:si'],A['body:sw'],hide),skinMat(L));
  for(const w of W){const q=fit(w.id,p);for(const s of w.parts||HD.m.meshes[w.id].parts)this.add(geo(q,A[w.id+':rv'+s],A[w.id+':uv'+s],A[w.id+':tri'+s],A[w.id+':si'],A[w.id+':sw']),w.mat(s))}
  extras(this,L);this.setup()}
 add(g,m){const s=new THREE.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=true;s.receiveShadow=true;s.bind(this.skel,new THREE.Matrix4);this.root.add(s);this.ms.push(s);return s}
 setup(){const R=this.R,S=this.S={};for(const s of'LR'){const sg=s=='L'?1:-1,d1=R['fa'+s].clone().sub(R['ua'+s]),d2=R['hand'+s].clone().sub(R['fa'+s]);const n=d1.clone().cross(V(0,0,1)).normalize();const hd=R['f31'+s].clone().sub(R['hand'+s]).normalize(),lat=R['f51'+s].clone().sub(R['f21'+s]);let pn=hd.clone().cross(lat).normalize();if(pn.dot(V(-sg*.5,-1,0))<0)pn.negate();
   S[s]={l1:d1.length(),l2:d2.length(),d1:d1.normalize(),d2:d2.normalize(),n,hd,pn,t1:R['shin'+s].clone().sub(R['thigh'+s]),t2:R['foot'+s].clone().sub(R['shin'+s]),ball:R['toe'+s].clone().sub(R['foot'+s])};S[s].tl1=S[s].t1.length();S[s].tl2=S[s].t2.length();S[s].t1.normalize();S[s].t2.normalize()}
  this.fold=V();this.pose(standPose(this))}
 put(n,pos,q){const b=this.b[n];b.position.copy(pos);b.quaternion.copy(q)}
 kill(){for(const m of this.ms){m.geometry.dispose();m.material.dispose()}this.skel.dispose();this.root.removeFromParent()}
 child(par,n,q){const a=this.b[par],p=this.R[n].clone().sub(this.R[par]).applyQuaternion(a.quaternion).add(a.position);this.put(n,p,q||a.quaternion);return p}
 pose(P){const R=this.R,S=this.S,b=this.b;this.put('hips',P.hip,P.pel);this.child('hips','spA',P.sa);this.child('spA','spB',P.sb);this.child('spB','chest',P.ch);this.child('chest','neck',P.nk);this.child('neck','head',P.hd);
  for(const s of'LR'){const H=P['h'+s],F=P['f'+s],k=S[s],sg=s=='L'?1:-1;
   /* braço */const cq=P['c'+s]||P.ch;const c0=this.child('chest','clav'+s,cq),a=this.child('clav'+s,'ua'+s,cq).clone();const hq=fr(H.dir,H.palm).multiply(fr(k.hd,k.pn).invert());
   const knk=R['f31'+s].clone().sub(R['hand'+s]).applyQuaternion(hq);const w=H.wrist?H.p.clone():H.p.clone().sub(knk).addScaledVector(H.palm,-.022);const e=two(a,w,k.l1,k.l2,H.pole);
   const n=e.e.clone().sub(a).cross(w.clone().sub(e.e)).normalize(),q1=fr(e.e.clone().sub(a),n).multiply(fr(k.d1,k.n).invert()),q2=fr(e.t.clone().sub(e.e),n).multiply(fr(k.d2,k.n).invert());
   this.put('ua'+s,a,q1);this.put('fa'+s,e.e,q2);const ax=e.t.clone().sub(e.e).normalize(),tw=twist(hq.clone().multiply(q2.clone().invert()),ax);this.child('fa'+s,'fb'+s,QT().slerp(tw,.55).multiply(q2));this.put('hand'+s,e.t,hq);
   const crl=H.curl??1.05;for(let i=1;i<6;i++){const d=R[`f${i}4${s}`].clone().sub(R[`f${i}1${s}`]).normalize(),ax0=d.clone().cross(k.pn).normalize();let ac=0,pr='hand'+s;for(let j=1;j<4;j++){ac+=crl*(i==1?[.25,.35,.5][j-1]:[1.05,1.25,.75][j-1]);const q=hq.clone().multiply(QT().setFromAxisAngle(ax0,ac));this.child(pr,`f${i}${j}${s}`,q);pr=`f${i}${j}${s}`}}
   /* perna */const h0=this.child('hips','thigh'+s).clone(),fq=F.q,an=F.ankle?F.p.clone():F.p.clone().sub(k.ball.clone().applyQuaternion(fq)).add(V(0,F.sole??.05,0).applyQuaternion(fq));const g=two(h0,an,k.tl1,k.tl2,F.pole||V(sg*.12,.1,1)),X=V(1,0,0),kn=g.e.clone().sub(h0).cross(g.t.clone().sub(g.e));if(kn.lengthSq()<1e-6)kn.copy(X);kn.normalize();const kn0=t=>X.clone().addScaledVector(t,-X.dot(t)).normalize();
   this.put('thigh'+s,h0,fr(g.e.clone().sub(h0),kn).multiply(fr(k.t1,kn0(k.t1)).invert()));this.put('shin'+s,g.e,fr(g.t.clone().sub(g.e),kn).multiply(fr(k.t2,kn0(k.t2)).invert()));this.put('foot'+s,g.t,fq);this.child('foot'+s,'toe'+s,F.tq||fq)}
 }}
/* quadro ortonormal a partir de direção d e normal aproximada n */
const _m=new THREE.Matrix4;function fr(d,n){const x=d.clone().normalize(),z=x.clone().cross(n).normalize(),y=z.clone().cross(x);return QT().setFromRotationMatrix(_m.makeBasis(x,y,z))}
function two(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=d.length();const mx=(l1+l2)*.998,mn=Math.abs(l1-l2)+.02;t=t.clone();if(L>mx){t=a.clone().addScaledVector(d,mx/L);L=mx}if(L<mn){t=a.clone().addScaledVector(d,mn/L);L=mn}d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(1e-6,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return{e:a.clone().addScaledVector(d,x).addScaledVector(p,h),t}}
function twist(q,ax){const d=q.x*ax.x+q.y*ax.y+q.z*ax.z,r=QT().set(ax.x*d,ax.y*d,ax.z*d,q.w);const l=r.length();if(l<1e-5)return QT();r.normalize();if(r.w<0)r.set(-r.x,-r.y,-r.z,-r.w);return r}
const rx=a=>QT().setFromAxisAngle(V(1,0,0),a),ry=a=>QT().setFromAxisAngle(V(0,1,0),a),rz=a=>QT().setFromAxisAngle(V(0,0,1),a);
function standPose(h,t=0,o={}){const y=-h.floor,H=V(0,h.R.hips.y+y-.012,0),br=Math.sin(t*1.6)*.012,q=a=>rx(a),R=h.R,wd=.12;const P={hip:H,pel:q(0),sa:q(.01),sb:q(.02),ch:q(-.02+br),nk:q(.06),hd:ry(o.look||0).multiply(q(-.02+(o.nod||0)))};
 for(const s of'LR'){const g=s=='L'?1:-1;P['h'+s]={p:V(g*.27,H.y-.09,.05+br),dir:V(g*-.06,-1,.12),palm:V(-g,0,-.15),pole:V(g*.5,0,-1),curl:.35};P['f'+s]={p:V(g*wd,.0,.09+(g<0?.05:-.03)),q:ry(g*.18),sole:.055+(h.sole||0),pole:V(g*.15,0,1)}}return P}
function headFit(p){/* caixa da cabeça para capacetes */let t=-9,yb=0;for(let i=0;i<13380;i++)t=Math.max(t,p[i*3+1]);let x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<13380;i++){const y=p[i*3+1];if(y>t-.092&&y<t-.05){x0=Math.min(x0,p[i*3]);x1=Math.max(x1,p[i*3]);z0=Math.min(z0,p[i*3+2]);z1=Math.max(z1,p[i*3+2])}}return{top:t,rx:(x1-x0)/2,rz:(z1-z0)/2,cz:(z0+z1)/2}}
