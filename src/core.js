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
const AT=[['for','Força','Mais velocidade e altura'],['fol','Fôlego','Cansa menos no fim e entre as provas'],['tec','Técnica','Manobra firme, sem tremer. Libera manobras'],['equ','Perfeição','Bike reta no ar e no pouso. Cai menos'],['est','Beleza','Manobra bonita vale mais pontos'],['ela','Elástico','Estica o corpo até o fim da manobra'],['rap','Rapidez','Faz a manobra mais depressa e cabe mais']];
const TR=[
 {k:'nh',n:'Sem mãos',t:.6,p:140,r:.1,tec:1,c:0},{k:'nf',n:'Sem pés',t:.6,p:180,r:.12,tec:1,c:0},{k:'bs',n:'Barspin',t:.55,p:240,r:.14,tec:1,c:0},{k:'sm',n:'Superman',t:.8,p:320,r:.17,tec:1,c:0},
 {k:'bf',n:'Mortal',fl:1,t:.95,p:420,r:.2,tec:5,c:500},{k:'tw',n:'Tailwhip',t:.65,p:520,r:.22,tec:8,c:2000},{k:'ff',n:'Mortal de frente',fl:-1,t:1.05,p:680,r:.28,tec:12,c:5000},
 {k:'sg',n:'Superman no banco',t:.85,p:640,r:.24,tec:16,c:10000},{k:'t2',n:'Tailwhip duplo',t:.95,p:1000,r:.32,tec:22,c:22000},{k:'b2',n:'Mortal duplo',fl:2,t:1.5,p:1500,r:.4,tec:28,c:45000}];
const BK=[{n:'Sucata Street',ty:0,v:0,j:0,e:1,p:0},{n:'Terra Dirt',ty:1,v:0,j:1,e:0,p:0},{n:'Vento Race',ty:2,v:1,j:0,e:0,p:0},
 {n:'Poeira de Ouro',c:['#ffc21a','#8a4a12'],ty:1,v:2,j:2,e:1,win:0},{n:'Cromada',c:['#c9d3e6','#ff4b36'],ty:0,v:2,j:3,e:4,win:1},{n:'Maré Alta',c:['#19b5d8','#ffffff'],ty:1,v:4,j:6,e:4,win:2},{n:'Relâmpago',c:['#ffe01a','#1d1a2e'],ty:2,v:9,j:6,e:5,win:3},{n:'Lenda Mundial',c:['#1d1a2e','#ffc21a'],ty:0,v:10,j:10,e:10,win:4},
 {n:'Aro Firme',c:['#ff4b36','#ffffff'],ty:0,v:1,j:1,e:2,p:900},{n:'Voadora',c:['#ff9d1c','#7b3ff2'],ty:1,v:2,j:5,e:2,p:6000},{n:'Flecha',c:['#7b3ff2','#7ac943'],ty:2,v:7,j:3,e:3,p:28000},{n:'Edição Guidão',c:['#e0438f','#12a5ad'],ty:1,v:5,j:5,e:5,gd:80}];
const PT=[['quadro','Quadro','salto','j'],['rodas','Rodas','velocidade','v'],['guidao','Guidão','equilíbrio','e'],['corrente','Corrente','fôlego','f']];
const pCost=l=>Math.round(60*1.62**l);
const PAL=['#ff4b36','#ff9d1c','#ffd02e','#c6f135','#7ac943','#1f9d55','#12a5ad','#2f6bff','#7b3ff2','#e0438f','#ffffff','#8b90a8','#1d1a2e'];
const SKINS=['#fbdcc0','#eebd92','#d99a68','#b9774a','#8a5231','#5c3622'],HAIRC=['#1b1412','#4a2a17','#8a5a2b','#e2b04a','#c4461f','#d9d9e3','#e0438f','#2f6bff'];
const OPT={g:['Masculino','Feminino'],face:['Rosto 1','Rosto 2','Rosto 3','Rosto 4','Rosto 5'],iris:['Castanhos','Azuis','Verdes'],hair:['Careca','Curto','Cacheado','Longo','Tranças','Raspado','Black power','Rabo de cavalo','Bagunçado','Franja','Chanel','Coque'],head:['Urbano','Downhill','Boné','Gorro','Bandana','Nada','Trilha','Motocross','Urbano com aba','Race'],headG:['Lisa','Faixa','Raio','Bicolor','Chamas','Camuflado','Xadrez','Pista','Estilhaço','Tinta'],headF:['Brilhante','Fosco'],eye:['Nada','Óculos escuros','MX Clássico','MX Visão larga','MX Sem moldura','MX Retrô','MX Com nariz'],eyeL:['Transparente','Fumê','Azul','Vermelha','Dourada','Verde','Roxa','Rosa','Prata'],beard:['Sem barba','Bigode','Barba'],body:['Magro','Médio','Forte'],top:['Lisa','Faixa','Listras','Metade','Racing','Degradê','Raio','Logo grande'],sleeve:['Camiseta','Manga longa','Regata','Jaqueta','Cropped'],leg:['Jeans','Bermuda','Legging','Short','Calça de corrida'],prot:['Nada','Colete','Joelheiras','Cotoveleiras','Completo'],style:['Voador','Técnico','Veloz']};
const FM=['Léo','Tuca','Nando','Rafa','Jota','Caio','Beto','Davi','Igor','Téo'],FF=['Bia','Kika','Duda','Mel','Nina','Lari','Tati','Malu','Ju','Isa'],FN=[...FM,...FF],SN=['Faísca','Rampa','Motta','Voador','Prado','Trilha','Zica','Pedal','Serra','Vento','Pires','Barro'];
const rlF=(L,r)=>{if(!L.g&&[3,4,7,10,11].includes(L.hair))L.hair=[1,2,5,6,8][r()*5|0];if(L.g){L.beard=0;if(L.hair==0||L.hair==5)L.hair=7}return L};
const rl=(r=Math.random)=>rlF({g:r()<.42?1:0,face:r()*5|0,iris:r()<.7?0:1+(r()*2|0),skin:pick(SKINS,r),hair:r()*12|0,hairC:pick(HAIRC.slice(0,5),r),head:[0,0,8,6,9,1,7,1,7,2][r()*10|0],headC:pick(PAL,r),headC2:pick(PAL,r),headG:r()*10|0,headF:r()*2|0,eye:r()<.35?0:1+(r()*6|0),eyeC:pick(PAL,r),eyeC2:pick(PAL,r),eyeL:1+(r()*8|0),beard:r()<.6?0:1+(r()*2|0),body:r()*3|0,top:r()*8|0,topC:pick(PAL,r),topC2:pick(PAL,r),topC3:pick(PAL,r),sleeve:[1,1,1,0,2][r()*5|0],leg:[4,4,4,0,1][r()*5|0],prot:[0,0,0,1,2,2,4][r()*7|0],protC:pick(['#ffffff','#1d1a2e','#8b90a8'],r),protC2:pick(PAL,r),legC:pick(PAL,r),shoeC:pick(PAL,r),gloveC:pick(PAL,r)},r);
const nm=L=>pick(L.g?FF:FM)+' '+pick(SN);
const rb=(r=Math.random)=>({frame:pick(PAL,r),rim:pick(PAL,r),tire:r()<.6?'#17123a':pick(PAL,r),bar:pick(PAL,r),grip:pick(PAL,r),seat:pick(PAL,r)});
const mkA=(o={})=>Object.assign({name:'',look:{skin:SKINS[2],hair:2,hairC:HAIRC[0],head:0,headC:'#ffd02e',headC2:'#1d1a2e',headG:0,headF:0,eye:0,beard:0,body:1,top:4,topC:'#ff4b36',topC2:'#ff9d1c',topC3:'#c6f135',sleeve:1,leg:4,prot:0,protC:'#ffffff',protC2:'#e0438f',legC:'#1d1a2e',shoeC:'#ffffff',gloveC:'#1d1a2e'},paint:{frame:'#12a5ad',rim:'#ffd02e',tire:'#17123a',bar:'#1d1a2e',grip:'#ff4b36',seat:'#1d1a2e'},style:0,bike:0,own:[0],parts:{quadro:0,rodas:0,guidao:0,corrente:0},at:{for:2,fol:2,tec:2,equ:2,est:2,ela:2,rap:2},tr:'for',tp:0,tricks:['nh','nf','bs','sm'],pot:1,paints:{},tl:1,tx:0,ex:{},pp:{}},o,o.at?{at:{ela:Math.max(1,Math.min(o.at.est||1,o.at.tec||1)),rap:Math.max(1,Math.min(o.at.for||1,o.at.tec||1)),...o.at}}:{});
/* qualidade da manobra, de 0 (feia e torta) a 1 (perfeita): cada treino melhora uma parte */
const qu=x=>1-Math.exp(-Math.max(0,(x||1)-1)/15),QL=[['ela','Elasticidade'],['tec','Técnica'],['equ','Perfeição'],['est','Beleza'],['rap','Rapidez']],qAll=a=>QL.reduce((s,k)=>s+qu(a.at[k[0]]),0)/5,QN=q=>q<.16?'feia e torta':q<.34?'sem jeito':q<.52?'razoável':q<.7?'limpa':q<.86?'bonita':'perfeita';
const NEW=()=>({v:2,me:null,on:false,ath:[mkA()],cur:0,money:100,gd:5,xp:0,lvl:1,open:0,spons:[],team:null,fans:0,seen:0,med:[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],champ:false,day:'',dUsed:0,dStars:0,streak:0,rate:.3,last:0,mute:false,mus:true,auto:false,cam:0,low:false,sp:1,cand:null});
/* barra de mesa: ?bar no endereço ou o app do Mac */
const BARM=/[?&]bar\b/.test(location.search)||/BMXBar/.test(navigator.userAgent),BH=196,BL=226,BR_=438;let S=NEW();const KEY='bmx-vida-atleta-3',A=()=>S.ath[S.cur];
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const SPEC=[['Lenda do salto','Sua equipe treina força 30% mais rápido.','for'],['Mestre da técnica','Sua equipe treina técnica 30% mais rápido.','tec'],['Caça-talentos','Procurar e contratar custa 30% menos.','']];
const learn=(a,k=a.tr)=>a.pot*(S.me&&SPEC[S.me.style][2]==k?1.3:1),off=()=>S.me&&S.me.style==2?.7:1,slots=()=>Math.min(6,2+(S.lvl/3|0));
const need=l=>12*1.22**(l-2),xpN=()=>Math.round(60*S.lvl**1.45);
function eff(a){const b=BK[a.bike],p=a.parts,s=a.style;return{v:a.at.for+b.v+p.rodas*.8+(s==2?3:0),j:a.at.for*.8+b.j+p.quadro*.8+(s==0?3:0),f:a.at.fol+p.corrente,t:a.at.tec+(s==1?2:0),e:a.at.equ+b.e+p.guidao*.8+(s==1?1:0),s:a.at.est,q:{el:qu(a.at.ela),te:qu(a.at.tec),pe:qu(a.at.equ),be:qu(a.at.est),ra:qu(a.at.rap)},Q:qAll(a)}}
/* tempo de cada manobra: a rapidez encurta */
const dur=(g,q)=>q.t*lerp(1.16,.8,g.e.q.ra);
const paintOf=(a,i)=>i==a.bike?a.paint:a.paints[i]||{...a.paint,...(BK[i].c?{frame:BK[i].c[0],rim:BK[i].c[1]}:{})};
const today=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function addXp(n){S.xp+=n;let up=0;while(S.xp>=xpN()){S.xp-=xpN();S.lvl++;S.gd+=2;up=1}return up}
/* treino por toque: cada exercício tem limite de séries e depois descansa */
const REST=5*60e3,TLMAX=12,tSets=l=>3+((l-1)>>1),tReps=l=>15+5*((l-1)%2),tNext=l=>24*l,rNeed=l=>Math.round(15*1.2**(l-2));
function exS(a,k){const e=a.ex[k]||(a.ex[k]={n:0,t:0});if(e.t&&Date.now()>=e.t){e.n=0;e.t=0}return e}
/* termina uma série: devolve o que mudou */
function endSet(a,at,k,reps){const e=exS(a,k),mx=tSets(a.tl);e.n++;if(e.n>=mx)e.t=Date.now()+REST;let pts=reps*learn(a,at)*(1+.35*(a.tl-1))*3/EX[at].length,up=0;a.pp[at]=(a.pp[at]||0)+pts;while(a.at[at]<50&&a.pp[at]>=rNeed(a.at[at])){a.pp[at]-=rNeed(a.at[at]);a.at[at]++;up++}if(a.at[at]>=50)a.pp[at]=0;
 let tl=0;a.tx++;if(a.tl<TLMAX&&a.tx>=tNext(a.tl)){a.tx=0;a.tl++;tl=1}return{up,tl,rest:!!e.t}}

/* ---------- pista ---------- */
const DX=.2;
/* descida: plataforma no alto, rampas em sequência e a maior no fim */
const SLP=[.27,.25,.24,.25,.29,0],base=(st,x)=>-SLP[st]*Math.max(0,x-10),PLT=[4.5,5,5.5,6,7.5],WB=.475,
 /* distância dos saltos por pista e a rampa final [altura, distância, inclinação do lábio] */
 JD=[[6,7.4],[7,8.8],[8,10.2],[9,11.6],[10.2,13.2]],FIN=[[3.4,10.5,1],[4,12,1],[4.6,14,1.05],[5.4,16,1.05],[6.6,19,1.05]];
/* rampa única dos eventos: altura, distância, inclinação */const EVR=[8,38,1.0];
/* salto balístico: sai na inclinação th, com impulso p das pernas, e tem de passar por (X,Y). devolve a velocidade e a inclinação da chegada */
function hop_(th,p,X,Y){const a=Math.atan(th),c=Math.cos(a),n=Math.sin(a);let lo=1.5,hi=30,vx,t;for(let i=0;i<30;i++){const v=(lo+hi)/2;vx=v*c-p*n;t=X/Math.max(.1,vx);const y=(v*n+p*c)*t-4.9*t*t;y<Y?lo=v:hi=v}const v=(lo+hi)/2;vx=v*c-p*n;t=X/vx;return{v,t,m:-(v*n+p*c-9.8*t)/vx}}
/* descida: plataforma no alto, rampas em sequência e a maior no fim. cada pouso é desenhado na curva do salto */
function course(st,seed,flat){const s=STAGES[st],r=rng(seed),Q=[],o={st,lands:[],pits:[],signs:[],crowd:[],cps:[],plat:0},sl=SLP[st];
 const add=(len,f)=>{const n=Math.max(1,Math.round(len/DX));for(let i=1;i<=n;i++)Q.push(f(i/n))},X=()=>Q.length*DX;
 /* lábio em (lx,h), alvo do pouso a D metros, na altura kt*h */
 const landing=(lx,h,th,D,ht,p0,table,info,mx=1.22)=>{const tx=lx+WB,ty=h+base(st,lx)+WB*th,T=lx+D,q=hop_(th,p0,T-tx,ht+base(st,T)-ty),m=cl(q.m*(mx>1.5?.8:.93),.35,mx)-sl,kb=mx>1.5?2.8:1.15,hk=ht+m*kb,xk=T-kb,a=lx+DX;
  if(table){const n=Math.round((xk-lx)/DX)-1;for(let i=1;i<=n;i++)Q.push(lerp(h,hk,i/(n+1))-.12*Math.sin(Math.min(1,i/3)*1.57)*(i<n-1?1:.4))}
  else{const w=Math.max(1.2,xk-lx-1.3);add(.4,t=>h*(1-t));add(w,()=>0);add(.4,t=>hk*t);o.pits.push([a+.1,X()+.1]);while(X()<xk-.01)Q.push(hk)}
  const hq=hk*.42;add((hk-hq)/m,t=>lerp(hk,hq,t));add(2*hq/m,t=>hq*(1-t)*(1-t));o.lands.push([a,xk,X(),{...info,tx,ty,th,T,lx}]);o.cps.push(X()+.4);return xk};
 const jump=(h,D,th,table,info={},mx=1.22,hk_=0)=>{const up=2*h/(th+sl);add(up,t=>h*t*t);const lx=X()-DX;landing(lx,h,th,D,h*(hk_||(mx>1.5?.45:.6)),mx>1.5?1.3:.75,table,{h,up,...info},mx);return lx};
 if(flat=='yard'){o.yard=1;add(8.4,()=>0);jump(.62,4,.62,true);add(5.4,()=>0);o.fin=X();add(12,()=>0);o.crowd=[]}
 else if(flat&&flat!='bt'&&flat!='bw'){add(120,()=>0);o.fin=999;o.crowd=[5,12]}else{
 const p=PLT[st]*lerp(.92,1.12,r());add(9,()=>p);o.plat=X();{const lx=X()-DX,q=p-.75;add(.2,()=>q);landing(lx,p,0,4.0+st*.2,p-1.75,1.6,true,{h:p,up:0,drop:1},1.35);const L=o.lands[0],n0=Math.round((lx+DX)/DX);for(let i=n0;i*DX<L[1]&&i<Q.length;i++)Q[i]=Math.min(q,Math.max(Q[i],lerp(q,L[3].h-1.75+.9,cl((i*DX-lx)/(L[1]-lx),0,1))))}
 o.crowd.push(X()-1);add(3.6,()=>0);
 if(flat)o.ev=flat;else{/* cada corrida sorteia o ritmo, o tamanho e o tipo de cada rampa: mesa, vão, sobe, desce e costelas */
  const N=Math.max(4,s.ob-1+(r()*3|0)),pt=r()*6|0,wob=r(),ty=()=>{const q=r();return q<.36?0:q<.66?1:q<.83?2:3};let run=ty(),prev=-1;o.sig=st+'p'+pt+':';
  for(let i=0;i<N&&X()<232;i++){const a=i/(N-1),u=cl([a*.85+r()*.2,(1-a)*.85+r()*.2,i%2?.7+r()*.3:r()*.3,Math.sin(a*Math.PI)*.9+r()*.12,(i>>1)%2?.75+r()*.2:r()*.35,r()][pt],0,1),h=lerp(s.h[0],s.h[1],u)*lerp(.9,1.1,r()),D=lerp(...JD[st],u)*lerp(.92,1.13,r());
   if(pt!=4||i%2==0)run=ty();if(run==prev&&r()<.5)run=(run+1)%4;prev=run;o.sig+=run;if(i%2==0)o.signs.push(X()-1.5);
   const lx=jump(h,D,lerp(.7,.96,r()),run==0||run==2,{ty:run},1.22,[.6,.6,.9,.34][run]);o.crowd.push(lx+D*.7);add(2.6+h+r()*1.5,()=>0);
   if(i<N-1&&r()<.3){const n=2+(r()*3|0),L=lerp(2.8,3.8,r()),b=lerp(.22,.42,r());for(let k=0;k<n;k++)add(L,t=>b*Math.sin(t*Math.PI)**2);add(3+h*.6,()=>0)}else if(r()<.2)add(3+r()*5,()=>0)}}
 /* rampa final */const F_=o.ev?EVR:FIN[st],h=F_[0]*lerp(.92,1.1,r()),D=F_[1]*lerp(.93,1.1,r()),th=F_[2]*lerp(.94,1.07,r());o.fh=h;add(o.ev?15:6,()=>0);o.signs.push(X()-3);o.fs=X();const lx=jump(h,D,th,false,{final:1},o.ev?1.75:1.22),L=o.lands[o.lands.length-1];o.fa=lx+DX;o.fb=L[1]-1.2;o.fe=X();o.crowd.push(lx-6,lx,lx+6,L[1]+3,L[1]+9);add(9,()=>0);o.fin=X()+2;o.crowd.push(o.fin-1.5,o.fin+4);add(60,()=>0)}
 const H=o.H=Q.map((v,i)=>v+base(st,i*DX));o.l=x=>{const f=cl(x/DX,0,Q.length-2),i=f|0;return lerp(Q[i],Q[i+1],f-i)};
 o.h=x=>{const f=cl(x/DX,0,H.length-2),i=f|0;return lerp(H[i],H[i+1],f-i)};
 /* chão para as rodas: passando do lábio, a roda da frente segue reta no ar */
 o.r=x=>{for(const l of o.lands){const q=l[3];if(x>q.lx&&x<q.lx+1.3)return H[Math.round(q.lx/DX)]+(x-q.lx)*q.th}return o.h(x)};return o}
/* as duas rodas no chão: altura do meio da bike e inclinação */
const rest=(w,x,f=w.r)=>{const a=f(x-WB),b=f(x+WB);return{y:(a+b)/2,a:Math.atan2(b-a,2*WB)}};

/* ---------- corrida automática ---------- */
let G=null,mode='home',cam={x:4,y:0},T=0;
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
function newRun(a,w,st=1,fx=false){const e=eff(a);return{a,w,st:w.st,e,fx,x:3,y:w.h(3),v:w.plat?.2:w.yard?3:1,dir:1,tt:0,aoff:0,imp:0,vx:0,vy:0,ang:0,air:false,at:0,state:'go',t:0,score:0,falls:0,combo:0,sta:st,gas:3,boost:0,hot:0,crank:0,wheel:0,squash:0,parts:[],best:0,plan:null,seen:{},q:[],man:false,lastK:'',vm:7.4+e.v*.115,P:5.6+e.v*.12,J:1.7+e.j*.06,am:{},ph:{}}}
const YR=1.2;
const slope=(w,x,d=.5)=>{const b=Math.atan2(w.h(x)-w.h(x-d),d),f=Math.atan2(w.h(x+d)-w.h(x),d);return f<b?b:(b+f)/2};
function fly(g,vy){let x=g.x,y=g.y,t=0;const d=1/120,f=g.w.h;while(t<5){vy-=9.8*d;x+=g.vx*d;y+=vy*d;t+=d;if(t>.12&&y<=rest(g.w,x,f).y)break}return{t,x,vy,s:rest(g.w,x,f).a}}
/* rampa à frente, impulso das pernas e velocidade certa na ponta para cair no alvo */
const nextL=(g,b=.4)=>g.w.lands.find(l=>l[3].tx>g.x-b&&l[0]<g.x+34),popV=(g,L)=>g.w.yard?1.5:(.5+g.e.j*.034+g.e.v*.012)*(.85+.15*g.sta)+(g.boost>0?.7:0)+(L[3].drop?1.1:0);
function lipV(g,L){const m=g.lv||(g.lv=new Map),k=g.boost>0?1:0;let c=m.get(L);if(!c)m.set(L,c=[]);if(c[k])return c[k];const q=L[3];return c[k]=hop_(q.th,popV(g,L),q.T-q.tx,rest(g.w,q.T,g.w.h).y-q.ty)}
const w_=g=>!!g.w.ev&&!!g.plan.fin;
function takeoff(g,L){const e=g.e=eff(g.a),q=L[3],a=Math.atan(q.th),p0=popV(g,L),v=cl(lipV(g,L).v,g.v*(g.w.ev?.8:.92),g.v*(g.w.ev?1.25:1.08));g.vx=v*Math.cos(a)-p0*Math.sin(a);g.vy=v*Math.sin(a)+p0*Math.cos(a);
 const f=fly(g,g.vy);g.air=true;g.at=0;const p=g.plan={tl:f.t,a0:g.ang,t0:Math.atan2(g.vy,g.vx),t1:Math.atan2(f.vy,g.vx),fin:!!q.final,drop:!!q.drop,a1:f.s+.05,r0:0,r1:f.t*lerp(.93,.74,e.q.ra),L:[],pose:[],fail:0};
 if(w_(g)){evStart(g);if(g.fx)play('decola',.8);return}if(g.fx)play('decola',mode=='run'?.6:.12);if(f.t<.5)return;if(g.man){const q=g.q;g.q=[];let no='';for(const k of q)if(!doTrick(g,k))no=TR.find(t=>t.k==k).n;if(no&&g.fx)say('Faltou altura para '+no,1.6);return}
 const own=TR.filter(t=>g.a.tricks.includes(t.k)),cb=cl(.12+e.t*.03+(g.boost>0?.4:0),0,.95),w=q=>q.p*(g.seen[q.k]?1/(1+g.seen[q.k]*.5):1.4),R=Math.random;
 const ch=l=>{if(l.length>1)l=l.filter(q=>q.k!=g.lastK);let s=l.reduce((a,q)=>a+w(q),0)*R();for(const q of l)if((s-=w(q))<=0)return q;return l[0]};
 const fl=own.filter(t=>t.fl&&!p.drop&&dur(g,t)<=f.t*1.08);let risk=0;
 if(fl.length&&R()<.35+e.t*.015){const q=ch(fl);p.L.push(q);p.a1+=q.fl*TAU;risk+=q.r}
 let t=.12,ps=own.filter(q=>!q.fl);while(ps.length){const fit=ps.filter(q=>dur(g,q)+t<=f.t-.12);if(!fit.length||(p.L.length&&R()>cb))break;const q=ch(fit);g.lastK=q.k;{const D=dur(g,q);p.pose.push({k:q.k,t:D,a:t,b:t+D});p.L.push(q);t+=D+.06}risk+=q.r;ps=ps.filter(z=>z!=q)}
 layP(p,0);risk*=(g.w.sl||1)*11/(9+e.e*.95+e.t*.35)*(1+(1-g.sta)*.6)*(g.boost>0?.6:1);if(!g.w.yard&&!g.safe&&(g.doom||R()<cl(risk,0,.55))){p.fail=1;if(R()<.6)p.a1+=(R()<.5?-1:1)*1.05;else if(p.pose.length)p.pose[p.pose.length-1].b=f.t+1}}
/* manobra escolhida pelo jogador: antes da rampa entra na fila, no ar sai na hora se der tempo */
function layP(p,at){const c=p.pose.filter(q=>q.a<at),f=p.pose.filter(q=>q.a>=at);if(!f.length)return true;const e=c[c.length-1],s0=Math.max(at+.03,.1,e?e.b+.03:0),D=f.reduce((a,q)=>a+q.t,0),av=p.tl-.1-s0-.03*(f.length-1);if(av<D*.8)return false;const k=Math.min(1.45,av/D);let s=s0+(e?0:(av-k*D)*.45);for(const q of f){q.a=s;q.b=s+k*q.t;s=q.b+.03}return true}
function doTrick(g,k){const p=g.plan,q=TR.find(t=>t.k==k);if(!g.air||!p||p.tl<.5||!q||!g.a.tricks.includes(k))return false;
 if(q.fl){if(p.drop)return false;const a1=p.a1+q.fl*TAU,r0=Math.max(g.at,p.tl*.04);if(p.L.some(t=>t.fl&&Math.sign(t.fl)!=Math.sign(q.fl))||Math.abs(a1-g.ang)/TAU*.6>p.r1-r0)return false;p.a0=g.ang;p.t0=Math.atan2(g.vy,g.vx);p.a1=a1;p.r0=r0}
 else{const old=p.pose.map(z=>({...z})),e=p.pose.find(z=>z.a<g.at&&z.b>g.at);if(e)e.b=Math.min(e.b,Math.max(g.at+.18,e.a+e.t));p.pose.push({k,t:dur(g,q),a:99,b:99});if(!layP(p,g.at)){p.pose=old;return false}}
 p.L.push(q);if(Math.random()<cl(q.r*11/(9+g.e.e*.95+g.e.t*.35)*(1+(1-g.sta)*.6)*(g.boost>0?.6:1)*.9,0,.5)&&!p.fail){p.fail=1;p.a0=g.ang;p.t0=Math.atan2(g.vy,g.vx);p.r0=Math.max(g.at,p.tl*.04);p.a1+=(Math.random()<.5?-1:1)*1.05}return true}
function dust(g,n,x,y,p=2){return;for(let i=0;i<n;i++)g.parts.push({x,y,vx:(Math.random()-.6)*p*1.6,vy:Math.random()*p,l:1,r:.05+Math.random()*.12,col:STAGES[g.st].g[2]})}
function crash(g){g.state='crash';g.ct=0;g.falls++;g.combo=0;g.am={};g.ph={};const vx=cl(g.vx,1,7);g.bk={x:g.x,y:g.y+.1,vx:vx*.5,vy:2.5,a:g.ang,w:3};g.bd={x:g.x,y:g.y+.9,vx:vx*.85,vy:3.6,a:g.ang,w:-6};
 if(g.fx){say('Caiu!',2);dust(g,14,g.x,g.y,3);play('queda',mode=='run'?1:.2);if(mode=='run')play('ohh',.8,{at:.12})}}
function land(g){const p=g.plan,rs=rest(g.w,g.x,g.w.h),sl=rs.a;let evv=0;if(p.log){evv=evLand(g);if(evv<0)p.fail=1}if(p.fail){g.air=false;g.am={};g.ph={};g.y=Math.max(g.y,g.w.h(g.x));return crash(g)}g.air=false;g.am={};g.ph={};g.y=rs.y;
 /* a velocidade ao longo da rampa continua; só a que bate no chão vira impacto */const hit=Math.max(0,g.vx*Math.sin(sl)-g.vy*Math.cos(sl)),vn=-hit;g.v=Math.max(2,g.vx*Math.cos(sl)+g.vy*Math.sin(sl));g.aoff=cl(wrap(g.ang-sl),-.6,.6);g.ang=sl;g.hit=hit;g.imp=cl(hit*1.25,.8,8);if(p.tl<.3)return;if(g.w.ev&&!p.log){g.boost=0;if(g.fx)play('pouso',.6);return}g.squash=cl(hit/5,.2,1);dust(g,6,g.x-.4,g.y,1.6);
 if(g.fx)play('pouso',(mode=='run'?.9:.2)*(.45+.55*g.squash));if(!p.L.length){if(p.log){g.score=0;return}if(g.man&&p.tl>.5){g.score+=50;if(g.fx)say('Salto simples +50. Escolha uma manobra!',2)}return}
 const perf=Math.random()<.12+g.e.e*.012;if(p.log){const q=Math.round(evv*(perf?1.2:1)/10)*10;g.score+=q;g.best=q;if(g.fx)onJump(g,q,p.L,perf);return}let q=0;for(const t of p.L){const n=g.seen[t.k]=(g.seen[t.k]||0)+1;q+=t.p*Math.max(.55,1-.1*(n-1))}
 q*=(1+(p.L.length-1)*.5)*lerp(.6,1.35,g.e.Q)*(1+g.e.s*.028)*(perf?1.25:1)*(p.fin?1.5:1)*(1+Math.min(g.combo,8)*.06)*(g.boost>0?1.4:1);g.boost=0;q=Math.round(q/10)*10;g.combo++;g.score+=q;g.best=Math.max(g.best,q);
 if(g.fx)onJump(g,q,p.L,perf)}
let step=function(g,dt){const w=g.w;g.squash=Math.max(0,g.squash-dt*4);
 if(g.state=='crash'){g.ct+=dt;g.t+=dt;for(const b of[g.bk,g.bd]){b.vy-=11*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;const h=w.h(b.x)+(b==g.bd?.34:.05);if(b.y<h){b.y=h;b.vy=Math.abs(b.vy)*.35;b.vx*=.6;b.w*=.55}}
  if(g.ct>1.7){const x=w.cps.find(q=>q>g.x-1)||g.x;Object.assign(g,{x:Math.max(g.x,Math.min(x,w.fin-3)),v:5,aoff:0,state:'go'});const q=rest(w,g.x);g.y=q.y;g.ang=q.a}return}
 if(g.state=='turn'){/* meia-volta no quintal */g.tt+=dt*3/YR;g.wheel-=3*dt/.3;if(g.tt>=Math.PI){g.dir*=-1;g.x=3;g.v=3;g.tt=0;g.state='go';g.sta=1;g.seen={};const q=rest(w,3);g.y=q.y;g.ang=q.a}return}
 if(g.state=='go'){g.t+=dt;g.sta=Math.max(0,g.sta-dt*.02/(1+g.e.f*.09))}
 if(!g.air){const go=g.state=='go',L=go&&nextL(g,0);let acc=-9.8*Math.sin(g.ang)-g.v*.04,c=0;
  if(L){/* dosa pedal e freio aos poucos para chegar no lábio na velocidade exata */const q=L[3],d=Math.max(.6,q.tx-g.x),vl=lipV(g,L).v,e=(vl*vl+19.6*(q.ty-g.y)-g.v*g.v)/(2*d);c=q.drop?/* plataforma: arranca pedalando forte até a velocidade do salto */cl((vl+.15-g.v)*5,-6,7.5)-acc:cl(e,-10,d<9?9:w.yard?6:g.P)}
  else if(go){const vt=w.yard?3:6.5;c=cl((vt*vt-g.v*g.v)/(2*Math.max(1,w.fin-g.x))-acc,-6,5)}else c=-4.5-acc*(g.v<1.5?1:.6);
  g.v=cl(g.v+(acc+c)*dt,0,24);if(go&&g.v<.8)g.v+=2.2*dt;g.ctl=c;if(go)g.crank-=dt*(3+g.v*.9);
  g.x+=g.v*Math.cos(g.ang)*dt;const q=rest(w,g.x);g.y=q.y;g.ang=q.a;const T=go&&w.lands.find(l=>g.x>=l[3].tx&&g.x<l[3].tx+.6);if(T)takeoff(g,T)}
 else{const p=g.plan;g.at+=dt;g.vy-=9.8*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;const u=cl((g.at-p.r0)/Math.max(.05,p.r1-p.r0),0,1);/* a bike acompanha a curva do voo */g.ang=Math.atan2(g.vy,g.vx)+lerp(p.a0-p.t0,p.a1-p.t1,u*u*u*(u*(u*6-15)+10)*.55+u*u*(3-2*u)*.45)+(p.rot||0);
  if(p.log)evAir(g,dt);else{g.am={};g.ph={}}for(const q of p.pose)if(g.at>q.a&&g.at<q.b){const D=q.b-q.a,rt=lerp(.44,.17,g.e.q.ra),m=Math.min(1,(g.at-q.a)/Math.min(rt,D*.47),(q.b-g.at)/Math.min(rt+.03,D*.47));g.am[q.k]=m;{const u=(g.at-q.a)/(Math.min(q.b,p.tl+.3)-q.a);g.ph[q.k]=u+(1-g.e.q.te)*.055*Math.sin(u*TAU*2)}}
  if(g.at>.16){const sl=rest(w,g.x,w.h).a,k=Math.abs(wrap(g.ang-sl))<.8,c=Math.cos(g.ang)*WB,n=Math.sin(g.ang)*WB;if(g.y<=w.h(g.x)||k&&(g.y-n<=w.h(g.x-c)||g.y+n<=w.h(g.x+c))||g.at>6)land(g)}}
 g.wheel-=(g.air?Math.max(3,g.vx):g.v)*dt/.3;
 if(g.state=='go'&&g.x>w.fin&&!g.air&&w.yard){g.state='turn';g.tt=0;return}if(g.state=='go'&&g.x>w.fin&&!g.air){g.state='end';g.et=0}if(g.state=='end')g.et+=dt}
const total=g=>g.w.ev?g.score:g.score+Math.max(0,Math.round((g.w.fin/5-g.t)*1.8)*10);
function sim(a,w,st=1){const g=newRun(a,w,st);let n=0;while(g.state!='end'&&n++<20000)step(g,1/90);return g}
const ref=(l,r=Math.random)=>{const q=()=>Math.max(1,l*(.85+r()*.3)),a=mkA({at:{for:q(),fol:q(),tec:q(),equ:q(),est:q(),ela:q(),rap:q()},style:r()*3|0});a.parts={quadro:l*.15,rodas:l*.15,guidao:l*.15,corrente:l*.15};a.tricks=TR.filter(t=>t.tec<=Math.max(1,a.at.tec)).map(t=>t.k);return a};
