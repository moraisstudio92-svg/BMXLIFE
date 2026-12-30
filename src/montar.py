"""Junta o jogo e carimba a versão. Uso: python3 montar.py [pasta de saída]"""
import hashlib,json,os,sys
D=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(D)
s='\n'.join(open(os.path.join(D,f),encoding='utf-8').read().rstrip('\n') for f in('head.html core.js snd.js human.js look.js helmet.js gear.js bike.js pose.js world.js weather.js gym.js road.js view.js crew.js team.js event.js ui.js').split())+'\n'
h=hashlib.sha1();G=os.path.join(O,'g')
for r,d,fs in sorted(os.walk(G,followlinks=True)):
    for f in sorted(fs):h.update(f.encode()+open(os.path.join(r,f),'rb').read())
a=h.hexdigest()[:8];v=hashlib.sha1((s+a).encode()).hexdigest()[:8]
open(os.path.join(O,'index.html'),'w',encoding='utf-8').write(s.replace('__VER__',v).replace('__AVER__',a));json.dump({'v':v},open(os.path.join(O,'version.json'),'w'));print('versão',v,'arquivos',a)
