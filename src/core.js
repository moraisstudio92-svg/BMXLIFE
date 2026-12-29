const $=i=>document.getElementById(i),cv=$('cv');
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,pick=(A,r=Math.random)=>A[r()*A.length|0];
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt()+';');
const fmt=n=>Math.floor(n).toLocaleString('pt-BR');
const fT=s=>s<60?Math.ceil(s)+' s':s<3600?Math.floor(s/60)+' min '+Math.floor(s%60)+' s':Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min';
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,INK='#1d1548';
const GD='<svg class="g" viewBox="0 0 38 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="guidões"><path d="M3 5h7l6 11h6l6-11h7M12 10h14M19 16v11"/></svg>';

/* ---------- dados ---------- */
const STAGES=[
 {n:'Copa do Terrão',lugar:'Terrão do bairro',ref:3,heats:3,fee:50,prize:400,gd:6,bike:3,sp:['Padaria do Seu Jorge',6],ob:7,h:[1,1.4],gap:[1.8,2.6],sky:['#1fb3bd','#ffe9a8'],sun:'#fff6d6',far:'#5fb9a5',mid:'casas',g:['#c4532b','#a13e22','#ffb545']},
 {n:'Aberto Municipal',lugar:'Skatepark da cidade',ref:8,heats:3,fee:200,prize:1500,gd:12,bike:4,sp:['Loja Pedal Livre',25],ob:7,h:[1.2,1.7],gap:[2.4,3.4],sky:['#3d7ff0','#c4ecff'],sun:'#ffffff',far:'#7fa8e8',mid:'cidade',g:['#7d78a8','#615b8e','#f4f1ff']},
 {n:'Estadual de Praia',lugar:'Arena da orla',ref:15,heats:4,fee:800,prize:5000,gd:25,bike:5,sp:['Suco Trovão',80],ob:8,h:[1.4,2],gap:[3.2,4.6],sky:['#ff7a59','#ffe08a'],sun:'#fff3b8',far:'#c95f7c',mid:'praia',g:['#e8b76a','#cf9548','#fff0bd']},
 {n:'Brasileiro',lugar:'Ginásio, à noite',ref:24,heats:4,fee:2500,prize:16000,gd:50,bike:6,sp:['Rádio Rampa FM',240],ob:8,h:[1.6,2.4],gap:[4,5.8],sky:['#1a1050','#6b2fa0'],sun:'#f4e8ff',far:'#33206f',mid:'arena',g:['#d9753b','#b25526','#ffe14d']},
 {n:'Mundial',lugar:'Estádio nas montanhas',ref:34,heats:4,fee:8000,prize:60000,gd:120,bike:7,sp:['Kairo Bikes',800],ob:9,h:[1.8,2.9],gap:[5,7.4],sky:['#0c7bb8','#ffd7e4'],sun:'#fffdf0',far:'#8fb7dd',mid:'arena',g:['#2b8f72','#1d6d58','#fff']}];
const AT=[['for','Força','Mais velocidade e altura'],['fol','Fôlego','Cansa menos no fim e entre as provas'],['tec','Técnica','Libera manobras e combos'],['equ','Equilíbrio','Cai menos'],['est','Estilo','Cada manobra vale mais pontos']];
const TR=[
 {k:'nh',n:'Sem mãos',t:.6,p:140,r:.1,tec:1,c:0},{k:'nf',n:'Sem pés',t:.6,p:180,r:.12,tec:1,c:0},{k:'bs',n:'Barspin',t:.55,p:240,r:.14,tec:1,c:0},{k:'sm',n:'Superman',t:.8,p:320,r:.17,tec:1,c:0},
 {k:'bf',n:'Mortal',fl:1,t:.95,p:420,r:.2,tec:5,c:500},{k:'tw',n:'Tailwhip',t:.65,p:520,r:.22,tec:8,c:2000},{k:'ff',n:'Mortal de frente',fl:-1,t:1.05,p:680,r:.28,tec:12,c:5000},
 {k:'sg',n:'Superman no banco',t:.85,p:640,r:.24,tec:16,c:10000},{k:'t2',n:'Tailwhip duplo',t:.95,p:1000,r:.32,tec:22,c:22000},{k:'b2',n:'Mortal duplo',fl:2,t:1.5,p:1500,r:.4,tec:28,c:45000}];
const BK=[{n:'Sucata Street',ty:0,v:0,j:0,e:1,p:0},{n:'Terra Dirt',ty:1,v:0,j:1,e:0,p:0},{n:'Vento Race',ty:2,v:1,j:0,e:0,p:0},
 {n:'Poeira de Ouro',c:['#ffc21a','#8a4a12'],ty:1,v:2,j:2,e:1,win:0},{n:'Cromada',c:['#c9d3e6','#ff4b36'],ty:0,v:2,j:3,e:4,win:1},{n:'Maré Alta',c:['#19b5d8','#ffffff'],ty:1,v:4,j:6,e:4,win:2},{n:'Relâmpago',c:['#ffe01a','#1d1a2e'],ty:2,v:9,j:6,e:5,win:3},{n:'Lenda Mundial',c:['#1d1a2e','#ffc21a'],ty:0,v:10,j:10,e:10,win:4},
 {n:'Aro Firme',c:['#ff4b36','#ffffff'],ty:0,v:1,j:1,e:2,p:900},{n:'Voadora',c:['#ff9d1c','#7b3ff2'],ty:1,v:2,j:5,e:2,p:6000},{n:'Flecha',c:['#7b3ff2','#7ac943'],ty:2,v:7,j:3,e:3,p:28000},{n:'Edição Guidão',c:['#e0438f','#12a5ad'],ty:1,v:5,j:5,e:5,gd:80}];
const PT=[['quadro','Quadro','salto','j'],['rodas','Rodas','velocidade','v'],['guidao','Guidão','equilíbrio','e'],['corrente','Corrente','fôlego','f']];
const pCost=l=>Math.round(60*1.62**l);
const PAL=['#ff4b36','#ff9d1c','#ffd02e','#7ac943','#1f9d55','#12a5ad','#2f6bff','#7b3ff2','#e0438f','#ffffff','#8b90a8','#1d1a2e'];
const SKINS=['#fbdcc0','#eebd92','#d99a68','#b9774a','#8a5231','#5c3622'],HAIRC=['#1b1412','#4a2a17','#8a5a2b','#e2b04a','#c4461f','#d9d9e3','#e0438f','#2f6bff'];
const OPT={g:['Masculino','Feminino'],face:['Rosto 1','Rosto 2','Rosto 3','Rosto 4','Rosto 5'],iris:['Castanhos','Azuis','Verdes'],hair:['Careca','Curto','Cacheado','Longo','Tranças','Raspado','Black power','Rabo de cavalo','Bagunçado','Franja','Chanel','Coque'],head:['Capacete aberto','Capacete fechado','Boné','Gorro','Bandana','Nada'],eye:['Nada','Óculos escuros','Óculos de pista'],beard:['Sem barba','Bigode','Barba'],body:['Magro','Médio','Forte'],top:['Lisa','Faixa','Listras','Metade'],sleeve:['Camiseta','Manga longa','Regata','Jaqueta','Cropped'],leg:['Jeans','Bermuda','Legging','Short'],style:['Voador','Técnico','Veloz']};
const FM=['Léo','Tuca','Nando','Rafa','Jota','Caio','Beto','Davi','Igor','Téo'],FF=['Bia','Kika','Duda','Mel','Nina','Lari','Tati','Malu','Ju','Isa'],FN=[...FM,...FF],SN=['Faísca','Rampa','Motta','Voador','Prado','Trilha','Zica','Pedal','Serra','Vento','Pires','Barro'];
const rlF=(L,r)=>{if(!L.g&&[3,4,7,10,11].includes(L.hair))L.hair=[1,2,5,6,8][r()*5|0];if(L.g){L.beard=0;if(L.hair==0||L.hair==5)L.hair=7}return L};
const rl=(r=Math.random)=>rlF({g:r()<.42?1:0,face:r()*5|0,iris:r()<.7?0:1+(r()*2|0),skin:pick(SKINS,r),hair:r()*12|0,hairC:pick(HAIRC.slice(0,5),r),head:[0,0,0,1,2,3,4,5][r()*8|0],headC:pick(PAL,r),eye:r()<.6?0:1+(r()*2|0),beard:r()<.6?0:1+(r()*2|0),body:r()*3|0,top:r()*4|0,topC:pick(PAL,r),topC2:pick(PAL,r),sleeve:r()*3|0,leg:r()*2|0,legC:pick(PAL,r),shoeC:pick(PAL,r),gloveC:pick(PAL,r)},r);
const nm=L=>pick(L.g?FF:FM)+' '+pick(SN);
const rb=(r=Math.random)=>({frame:pick(PAL,r),rim:pick(PAL,r),tire:r()<.6?'#17123a':pick(PAL,r),bar:pick(PAL,r),grip:pick(PAL,r),seat:pick(PAL,r)});
const mkA=(o={})=>Object.assign({name:'',look:{skin:SKINS[2],hair:2,hairC:HAIRC[0],head:0,headC:'#ffd02e',eye:0,beard:0,body:1,top:1,topC:'#ff4b36',topC2:'#ffffff',sleeve:0,leg:0,legC:'#1d1a2e',shoeC:'#ffffff',gloveC:'#1d1a2e'},paint:{frame:'#12a5ad',rim:'#ffd02e',tire:'#17123a',bar:'#1d1a2e',grip:'#ff4b36',seat:'#1d1a2e'},style:0,bike:0,own:[0],parts:{quadro:0,rodas:0,guidao:0,corrente:0},at:{for:2,fol:2,tec:2,equ:2,est:2},tr:'for',tp:0,tricks:['nh','nf','bs','sm'],pot:1,paints:{},tl:1,tx:0,ex:{},pp:{}},o);
const NEW=()=>({v:2,me:null,on:false,ath:[mkA()],cur:0,money:100,gd:5,xp:0,lvl:1,open:0,spons:[],med:[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],champ:false,day:'',dUsed:0,dStars:0,streak:0,rate:.3,last:0,mute:false,mus:true,auto:false,cam:0,low:false,sp:1,cand:null});
let S=NEW();const KEY='bmx-vida-atleta-2',A=()=>S.ath[S.cur];
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const SPEC=[['Lenda do salto','Sua equipe treina força 30% mais rápido.','for'],['Mestre da técnica','Sua equipe treina técnica 30% mais rápido.','tec'],['Caça-talentos','Procurar e contratar custa 30% menos.','']];
const learn=(a,k=a.tr)=>a.pot*(S.me&&SPEC[S.me.style][2]==k?1.3:1),off=()=>S.me&&S.me.style==2?.7:1,slots=()=>Math.min(6,2+(S.lvl/3|0));
const need=l=>12*1.22**(l-2),xpN=()=>Math.round(60*S.lvl**1.45);
function eff(a){const b=BK[a.bike],p=a.parts,s=a.style;return{v:a.at.for+b.v+p.rodas*.8+(s==2?3:0),j:a.at.for*.8+b.j+p.quadro*.8+(s==0?3:0),f:a.at.fol+p.corrente,t:a.at.tec+(s==1?2:0),e:a.at.equ+b.e+p.guidao*.8+(s==1?1:0),s:a.at.est}}
const paintOf=(a,i)=>i==a.bike?a.paint:a.paints[i]||{...a.paint,...(BK[i].c?{frame:BK[i].c[0],rim:BK[i].c[1]}:{})};
const today=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function addXp(n){S.xp+=n;let up=0;while(S.xp>=xpN()){S.xp-=xpN();S.lvl++;S.gd+=2;up=1}return up}
/* treino por toque: cada exercício tem limite de séries e depois descansa */
const REST=5*60e3,TLMAX=12,tSets=l=>3+((l-1)>>1),tReps=l=>15+5*((l-1)%2),tNext=l=>24*l,rNeed=l=>Math.round(15*1.2**(l-2));
function exS(a,k){const e=a.ex[k]||(a.ex[k]={n:0,t:0});if(e.t&&Date.now()>=e.t){e.n=0;e.t=0}return e}
/* termina uma série: devolve o que mudou */
function endSet(a,at,k,reps){const e=exS(a,k),mx=tSets(a.tl);e.n++;if(e.n>=mx)e.t=Date.now()+REST;let pts=reps*learn(a,at)*(1+.35*(a.tl-1))*3/EX[at].length,up=0;a.pp[at]=(a.pp[at]||0)+pts;while(a.at[at]<50&&a.pp[at]>=rNeed(a.at[at])){a.pp[at]-=rNeed(a.at[at]);a.at[at]++;up++}if(a.at[at]>=50)a.pp[at]=0;
 let tl=0;a.tx++;if(a.tl<TLMAX&&a.tx>=tNext(a.tl)){a.tx=0;a.tl++;tl=1}return{up,tl,rest:!!e.t}}
const income=()=>S.spons.reduce((t,i)=>t+STAGES[i].sp[1],0)/60+S.ath.reduce((t,a,i)=>i==S.cur?t:t+AT.reduce((q,k)=>q+a.at[k[0]],0)*.35/60,0);

/* ---------- pista ---------- */
const DX=.2;
/* descida: plataforma no alto, rampas em sequência e a maior no fim */
const SLP=[.32,.28,.26,.28,.34],base=(st,x)=>-SLP[st]*Math.max(0,x-10),PLT=[4.5,5,5.5,6,7.5],FIN=[[3.8,4],[4.4,5],[5,6.2],[5.8,7.6],[7,9.5]];
function course(st,seed,flat){const s=STAGES[st],r=rng(seed),Q=[],o={st,lands:[],pits:[],signs:[],crowd:[],cps:[],plat:0};
 const add=(len,f)=>{const n=Math.max(1,Math.round(len/DX));for(let i=1;i<=n;i++)Q.push(f(i/n))},X=()=>Q.length*DX,ld=(a,b,i)=>o.lands.push([a,X(),X()+b,i]);
 if(flat){add(120,()=>0);o.fin=999;o.crowd=[5,12]}else{
 const p=PLT[st],q=p-1.1;add(9,()=>p);const e=o.plat=X();add(.2,()=>q);add(.8,()=>q);ld(e,q*2.1,{h:p,up:0,drop:1});add(q*2.1,t=>q*(1-t)**1.6);o.cps.push(X()+.4);o.crowd.push(X()-1);add(4.5,()=>0);
 for(let i=0;i<s.ob;i++){const h=lerp(s.h[0],s.h[1],cl(i/(s.ob-1)*.8+r()*.2,0,1)),up=h*1.65,n={h,up};if(i%2==0)o.signs.push(X()-1.5);add(up,t=>h*t**1.8);const a=X();
  if(r()<.45){add(1.6+h*1.3+r()*1.2,()=>h);o.crowd.push(X());ld(a,h*2.7,n)}
  else{add(.4,t=>h*(1-t));add(lerp(s.gap[0],s.gap[1],r()),()=>0);add(.4,t=>h*t);o.pits.push([a+.1,X()+.1]);o.crowd.push(X()+1);add(.6,()=>h);ld(a,h*2.7,n)}
  add(h*2.7,t=>h*(1-t)**1.5);o.cps.push(X()+.4);add(3.2+h*.9+r()*1.5,()=>0)}
 /* rampa final */const[h,g]=FIN[st],up=h*1.6,k=h*.9;add(6,()=>0);o.signs.push(X()-3);o.fs=X();add(up,t=>h*t*t);const a=o.fa=X();add(.4,t=>h*(1-t));add(g,()=>0);o.fb=X();add(.4,t=>k*t);o.pits.push([a+.1,X()+.1]);add(1.4,()=>k);ld(a,k*2,{h,up,final:1});o.crowd.push(a-6,a,a+6,X()+3,X()+9);add(k*2,t=>k*(1-t)**1.5);o.fe=X();o.cps.push(X()+.4);add(9,()=>0);o.fin=X()+2;o.crowd.push(o.fin-1.5,o.fin+4);add(60,()=>0)}
 const H=o.H=Q.map((v,i)=>v+base(st,i*DX));o.l=x=>{const f=cl(x/DX,0,Q.length-2),i=f|0;return lerp(Q[i],Q[i+1],f-i)};
 o.h=x=>{const f=cl(x/DX,0,H.length-2),i=f|0;return lerp(H[i],H[i+1],f-i)};return o}

/* ---------- corrida automática ---------- */
let G=null,mode='home',cam={x:4,y:0},T=0;
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
function newRun(a,w,st=1,fx=false){const e=eff(a);return{a,w,st:w.st,e,fx,x:3,y:w.h(3),v:w.plat?.2:1,vx:0,vy:0,ang:0,air:false,at:0,state:'go',t:0,score:0,falls:0,combo:0,sta:st,gas:3,boost:0,hot:0,crank:0,wheel:0,squash:0,parts:[],best:0,plan:null,seen:{},q:[],man:false,lastK:'',vm:7.4+e.v*.115,P:5.6+e.v*.12,J:1.7+e.j*.06,am:{},ph:{}}}
const slope=(w,x,d=.5)=>{const b=Math.atan2(w.h(x)-w.h(x-d),d),f=Math.atan2(w.h(x+d)-w.h(x),d);return f<b?b:(b+f)/2};
function fly(g,vy){let x=g.x,y=g.y,t=0;const d=1/60;while(t<4){vy-=9.8*d;x+=g.vx*d;y+=vy*d;t+=d;if(t>.05&&y<=g.w.h(x))break}return{t,x,s:cl(slope(g.w,x),-1.15,.5)}}
/* rampa à frente, ponto de pouso e velocidade certa para chegar nele */
const nextL=(g,b=.4)=>g.w.lands.find(l=>l[0]>g.x-b&&l[0]<g.x+30),aimX=(g,L)=>L[1]+(L[2]-L[1])*cl(.24+g.e.j*.004,.24,.42);
const jp=(g,L)=>g.J*(.85+.15*g.sta)+(L&&L[3].drop?1.5:0);
function lipV(g,L){const m=g.lv||(g.lv=new Map);if(m.has(L))return m.get(L);const w=g.w,x=L[0]-DX,y=w.h(x),a=Math.atan2(y-w.h(x-.5),.5),tg=aimX(g,L),yt=w.h(tg);let lo=2,hi=22;for(let i=0;i<22;i++){const v=(lo+hi)/2,vy=v*Math.sin(a)+jp(g,L),q=vy*vy-19.6*(yt-y),t=q>0?(vy+Math.sqrt(q))/9.8:0;v*Math.cos(a)*t<tg-x?lo=v:hi=v}const r=[lo,y];m.set(L,r);return r}
function takeoff(g,sl){const e=g.e,L=nextL(g,1.6),ramp=!!L;g.vx=g.v*Math.cos(sl);g.vy=g.v*Math.sin(sl);if(ramp){g.vy+=jp(g,L)*(g.boost>0?1.3:1);/* salto proporcional: a força dá altura, e a bike sempre mira a descida */{const tg=aimX(g,L),yh=g.w.h(tg),yk=g.w.h(L[1])+.3;for(let k=0;k<90;k++){const q=g.vy*g.vy-19.6*(yh-g.y),t=q>0?(g.vy+Math.sqrt(q))/9.8:0,vx=t?(tg-g.x)/t:99,t1=(L[1]-g.x)/vx,y1=g.y+g.vy*t1-4.9*t1*t1;if(vx<=Math.max(g.vx*1.3,3.6)&&y1>=yk){g.vx=vx;break}g.vy+=.1}}}
 let f=fly(g,g.vy),n=0;while(n++<40&&g.w.pits.some(p=>f.x>p[0]-.4&&f.x<p[1]+.3)){g.vy+=.35;g.vx+=.12;f=fly(g,g.vy)}
 g.air=true;g.at=0;const p=g.plan={tl:f.t,a0:g.ang,fin:!!(L&&L[3].final),a1:f.s,r0:f.t*.04,r1:f.t*.88,L:[],pose:[],fail:0};
 if(g.fx&&ramp)play('decola',mode=='run'?.6:.12);if(!ramp||f.t<.5)return;if(g.man){const q=g.q;g.q=[];let no='';for(const k of q)if(!doTrick(g,k))no=TR.find(t=>t.k==k).n;if(no&&g.fx)say('Faltou altura para '+no,1.6);return}
 const own=TR.filter(t=>g.a.tricks.includes(t.k)),cb=cl(.12+e.t*.03+(g.boost>0?.4:0),0,.95),w=q=>q.p*(g.seen[q.k]?1/(1+g.seen[q.k]*.5):1.4),R=Math.random;
 const ch=l=>{if(l.length>1)l=l.filter(q=>q.k!=g.lastK);let s=l.reduce((a,q)=>a+w(q),0)*R();for(const q of l)if((s-=w(q))<=0)return q;return l[0]};
 const fl=own.filter(t=>t.fl&&t.t<=f.t);let risk=0;
 if(fl.length&&R()<.35+e.t*.015){const q=ch(fl);p.L.push(q);p.a1+=q.fl*TAU;risk+=q.r}
 let t=.12,ps=own.filter(q=>!q.fl);while(ps.length){const fit=ps.filter(q=>q.t+t<=f.t-.12);if(!fit.length||(p.L.length&&R()>cb))break;const q=ch(fit);g.lastK=q.k;p.pose.push({k:q.k,t:q.t,a:t,b:t+q.t});p.L.push(q);t+=q.t+.06;risk+=q.r;ps=ps.filter(z=>z!=q)}
 layP(p,0);risk*=11/(9+e.e*.95+e.t*.35)*(1+(1-g.sta)*.6)*(g.boost>0?.6:1);if(R()<cl(risk,0,.55)){p.fail=1;if(R()<.6)p.a1+=(R()<.5?-1:1)*1.05;else if(p.pose.length)p.pose[p.pose.length-1].b=f.t+1}}
/* manobra escolhida pelo jogador: antes da rampa entra na fila, no ar sai na hora se der tempo */
function layP(p,at){const c=p.pose.filter(q=>q.a<at),f=p.pose.filter(q=>q.a>=at);if(!f.length)return true;const e=c[c.length-1],s0=Math.max(at+.03,.1,e?e.b+.03:0),D=f.reduce((a,q)=>a+q.t,0),av=p.tl-.1-s0-.03*(f.length-1);if(av<D*.8)return false;const k=Math.min(1.45,av/D);let s=s0+(e?0:(av-k*D)*.45);for(const q of f){q.a=s;q.b=s+k*q.t;s=q.b+.03}return true}
function doTrick(g,k){const p=g.plan,q=TR.find(t=>t.k==k);if(!g.air||!p||p.tl<.5||!q||!g.a.tricks.includes(k))return false;
 if(q.fl){const a1=p.a1+q.fl*TAU,r0=Math.max(g.at,p.tl*.04);if(p.L.some(t=>t.fl&&Math.sign(t.fl)!=Math.sign(q.fl))||Math.abs(a1-g.ang)/TAU*.6>p.r1-r0)return false;p.a0=g.ang;p.a1=a1;p.r0=r0}
 else{const old=p.pose.map(z=>({...z})),e=p.pose.find(z=>z.a<g.at&&z.b>g.at);if(e)e.b=Math.min(e.b,Math.max(g.at+.18,e.a+e.t));p.pose.push({k,t:q.t,a:99,b:99});if(!layP(p,g.at)){p.pose=old;return false}}
 p.L.push(q);if(Math.random()<cl(q.r*11/(9+g.e.e*.95+g.e.t*.35)*(1+(1-g.sta)*.6)*(g.boost>0?.6:1)*.9,0,.5)&&!p.fail){p.fail=1;p.a0=g.ang;p.r0=Math.max(g.at,p.tl*.04);p.a1+=(Math.random()<.5?-1:1)*1.05}return true}
function dust(g,n,x,y,p=2){return;for(let i=0;i<n;i++)g.parts.push({x,y,vx:(Math.random()-.6)*p*1.6,vy:Math.random()*p,l:1,r:.05+Math.random()*.12,col:STAGES[g.st].g[2]})}
function crash(g){g.state='crash';g.ct=0;g.falls++;g.combo=0;g.am={};g.ph={};const vx=cl(g.vx,1,7);g.bk={x:g.x,y:g.y+.1,vx:vx*.5,vy:2.5,a:g.ang,w:3};g.bd={x:g.x,y:g.y+.9,vx:vx*.85,vy:3.6,a:g.ang,w:-6};
 if(g.fx){say('Caiu!',2);dust(g,14,g.x,g.y,3);play('queda',mode=='run'?1:.2);if(mode=='run')play('ohh',.8,{at:.12})}}
function land(g){const p=g.plan,sl=slope(g.w,g.x);g.air=false;g.am={};g.ph={};g.y=g.w.h(g.x);if(p.fail)return crash(g);
 const vn=g.vy;g.v=Math.max(4.6,g.vx*Math.cos(sl)+Math.max(g.vy,-6)*Math.sin(sl));{const o=g.ang;g.ang=cl(sl,-1.15,1);g.aoff=cl(wrap(o-g.ang),-.5,.5)}g.imp=cl(-vn-(-g.vx*Math.tan(sl)),0,9);if(p.tl<.3)return;g.squash=cl(-vn/9,.2,1);dust(g,6,g.x-.4,g.y,1.6);
 if(g.fx)play('pouso',(mode=='run'?.9:.2)*(.45+.55*g.squash));if(!p.L.length){if(g.man&&p.tl>.5){g.score+=50;if(g.fx)say('Salto simples +50. Escolha uma manobra!',2)}return}
 const perf=Math.random()<.12+g.e.e*.012;let q=0;for(const t of p.L){const n=g.seen[t.k]=(g.seen[t.k]||0)+1;q+=t.p*Math.max(.55,1-.1*(n-1))}
 q*=(1+(p.L.length-1)*.5)*(1+g.e.s*.035)*(perf?1.25:1)*(p.fin?1.5:1)*(1+Math.min(g.combo,8)*.06)*(g.boost>0?1.4:1);g.boost=0;q=Math.round(q/10)*10;g.combo++;g.score+=q;g.best=Math.max(g.best,q);
 if(g.fx)onJump(g,q,p.L,perf)}
let step=function(g,dt){const w=g.w;g.squash=Math.max(0,g.squash-dt*4);
 if(g.state=='crash'){g.ct+=dt;g.t+=dt;for(const b of[g.bk,g.bd]){b.vy-=11*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;const h=w.h(b.x)+(b==g.bd?.34:.05);if(b.y<h){b.y=h;b.vy=Math.abs(b.vy)*.35;b.vx*=.6;b.w*=.55}}
  if(g.ct>1.7){const x=w.cps.find(q=>q>g.x-1)||g.x;Object.assign(g,{x:Math.max(g.x,Math.min(x,w.fin-3)),v:5,ang:0,state:'go'});g.y=w.h(g.x)}return}
 if(g.state=='go'){g.t+=dt;g.sta=Math.max(0,g.sta-dt*.02/(1+g.e.f*.09))}
 if(!g.air){const sl=slope(w,g.x),go=g.state=='go';let acc=-9.4*Math.sin(sl)-g.v*.04;
  if(go)acc+=g.P*(.7+.3*g.sta)*(g.boost>0?1.5:1)*Math.max(0,1-g.v/(g.vm*(g.boost>0?1.2:1)));else acc-=7;const L=go&&nextL(g,0);if(L){const[vl,yl]=lipV(g,L),cap=Math.sqrt(vl*vl+18.8*Math.max(0,yl-w.h(g.x)))*1.02;di=L[0]-L[3].up-g.x;if(di<7&&g.v>cap)acc-=Math.min(11,(g.v-cap)*6);else if(di<8+L[3].h&&g.v<cap*.98)acc+=Math.min(L[3].final?13:8,(cap*.98-g.v)*6)}
  g.v+=acc*dt;g.v=cl(g.v,go?(sl>.1?4:1):0,19);if(go)g.crank-=dt*(3+g.v*.9);
  const vx=g.v*Math.cos(sl),vy=g.v*Math.sin(sl),nx=g.x+vx*dt,py=g.y+vy*dt-4.7*dt*dt,h=w.h(nx);
  if(py-h>.005&&g.v>1&&go&&g.w.lands.some(l=>Math.abs(l[0]-g.x)<.6)){g.x=nx;g.y=py;takeoff(g,sl)}else{g.x=nx;g.y=h;g.ang+=wrap(sl-g.ang)*Math.min(1,dt*18)}
  if(g.fx&&go&&Math.random()<dt*g.v*.6)dust(g,1,g.x-.5,g.y,.7)}
 else{const p=g.plan;g.at+=dt;g.vy-=9.8*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;const u=cl((g.at-p.r0)/Math.max(.05,p.r1-p.r0),0,1);g.ang=lerp(p.a0,p.a1,u*u*u*(u*(u*6-15)+10)*.55+u*u*(3-2*u)*.45);
  g.am={};g.ph={};for(const q of p.pose)if(g.at>q.a&&g.at<q.b){const D=q.b-q.a,m=Math.min(1,(g.at-q.a)/Math.min(.26,D*.45),(q.b-g.at)/Math.min(.3,D*.45));g.am[q.k]=m;g.ph[q.k]=(g.at-q.a)/(Math.min(q.b,p.tl+.3)-q.a)}
  if((g.at>.05&&g.y<=w.h(g.x))||g.at>5)land(g)}
 g.wheel-=(g.air?Math.max(3,g.vx):g.v)*dt/.3;
 if(g.state=='go'&&g.x>w.fin&&!g.air){g.state='end';g.et=0}if(g.state=='end')g.et+=dt}
const total=g=>g.score+Math.max(0,Math.round((g.w.fin/5-g.t)*1.8)*10);
function sim(a,w,st=1){const g=newRun(a,w,st);let n=0;while(g.state!='end'&&n++<20000)step(g,1/90);return g}
const ref=(l,r=Math.random)=>{const q=()=>Math.max(1,l*(.85+r()*.3)),a=mkA({at:{for:q(),fol:q(),tec:q(),equ:q(),est:q()},style:r()*3|0});a.parts={quadro:l*.15,rodas:l*.15,guidao:l*.15,corrente:l*.15};a.tricks=TR.filter(t=>t.tec<=Math.max(1,a.at.tec)).map(t=>t.k);return a};
