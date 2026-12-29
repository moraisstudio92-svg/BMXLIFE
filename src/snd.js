/* ---------- som ---------- */
let ac,noiseB;
function audio(){if(ac)return ac.resume();try{ac=new(window.AudioContext||webkitAudioContext)();noiseB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
function tone(f,t=.12,type='square',v=.06,to=f,at=0){if(!ac||S.mute)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}
function hiss(t,v,f,q=1){if(!ac||S.mute)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;s.buffer=noiseB;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+t*.2);g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(b).connect(g).connect(ac.destination);s.start();s.stop(n+t)}
const cheer=v=>{hiss(1.4,.1*v,1100,.7);hiss(1.1,.05*v,2300,1)};

