const Snd={on:false,ctx:null};
Snd.init=function(){
  if(Snd.ctx)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  const c=Snd.ctx=new A(),m=Snd.master=c.createGain(),k=c.createDynamicsCompressor();m.gain.value=0;m.connect(k);k.connect(c.destination);
  const n=Snd.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const osc=(type,f,g,to=m)=>{const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.value=f;v.gain.value=g;o.connect(v);v.connect(to);o.start();return{o,v}};
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=190;lp.connect(m);
  Snd.rum=[osc('sawtooth',42,.22,lp),osc('sawtooth',43.4,.2,lp),osc('square',21,.13,lp)];
  Snd.whine=osc('triangle',500,.012);Snd.whine2=osc('sine',760,.008);
  const s=c.createBufferSource(),f=Snd.air=c.createBiquadFilter(),v=Snd.airG=c.createGain();s.buffer=n;s.loop=true;f.type='bandpass';f.frequency.value=500;f.Q.value=.6;v.gain.value=.03;s.connect(f);f.connect(v);v.connect(m);s.start();
};
Snd.toggle=function(){Snd.init();Snd.on=!Snd.on;if(Snd.ctx){if(Snd.on)Snd.ctx.resume();Snd.master.gain.setTargetAtTime(Snd.on?.55:0,Snd.ctx.currentTime,.05)}const b=document.getElementById('mute');b.textContent=Snd.on?'Sound on':'Sound off';b.setAttribute('aria-pressed',Snd.on)};
Snd.engine=function(speed,boost,quiet){if(!Snd.on)return;const t=Snd.ctx.currentTime,k=clamp(speed/125,0,1.2),q=quiet?.25:1;
  Snd.rum.forEach((r,i)=>r.o.frequency.setTargetAtTime([38,39.3,19][i]*(1+k*.95),t,.08));Snd.whine.o.frequency.setTargetAtTime(320+k*980,t,.1);Snd.whine2.o.frequency.setTargetAtTime(481+k*1475,t,.1);
  Snd.whine.v.gain.setTargetAtTime((.008+k*.014)*q,t,.1);Snd.whine2.v.gain.setTargetAtTime((.004+k*.008)*q,t,.1);Snd.airG.gain.setTargetAtTime((.015+(boost?.13:k*.03))*q,t,.12);Snd.air.frequency.setTargetAtTime(300+k*900,t,.1)};
let sndLast={};
function sfx(name,vol=1,far=0){
  if(!Snd.on||!Snd.ctx)return;const c=Snd.ctx,t=c.currentTime;vol*=clamp(1-far/520,0,1);if(vol<.03||t-(sndLast[name]||0)<.035)return;sndLast[name]=t;
  const tone=(type,f0,f1,len,g,at=0)=>{const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+at);o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+at+len);v.gain.setValueAtTime(g*vol,t+at);v.gain.exponentialRampToValueAtTime(.0008,t+at+len);o.connect(v);v.connect(Snd.master);o.start(t+at);o.stop(t+at+len+.02)};
  const hiss=(type,f0,f1,len,g,q=1)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=Snd.noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);v.gain.setValueAtTime(g*vol,t);v.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f);f.connect(v);v.connect(Snd.master);s.start(t,Math.random());s.stop(t+len)};
  switch(name){
    case'gun':tone('square',210,60,.07,.17);hiss('highpass',1500,700,.06,.2);break;
    case'drone':tone('triangle',1300,480,.08,.12);break;
    case'enemy':tone('sawtooth',620,170,.16,.09);break;
    case'missile':hiss('bandpass',400,2400,.6,.4,.8);tone('sawtooth',90,260,.4,.12);break;
    case'boost':hiss('lowpass',300,3600,.5,.6);tone('sawtooth',60,190,.45,.22);break;
    case'roll':hiss('bandpass',500,2600,.35,.3,1.4);break;
    case'clang':for(const f of[320,517,871,1340])tone('square',f,f*.94,.22,.05);hiss('highpass',2200,900,.09,.35);break;
    case'hurt':tone('sawtooth',170,45,.28,.35);hiss('lowpass',1500,200,.22,.5);break;
    case'boom':hiss('lowpass',1100,45,.85,.9);tone('sine',105,26,.75,.75);break;
    case'pop':hiss('lowpass',1700,130,.25,.45);tone('sine',160,50,.18,.3);break;
    case'death':hiss('lowpass',1800,30,2.2,1.1);tone('sine',120,18,1.9,.9);tone('sawtooth',420,40,1.4,.2);break;
    case'get':tone('triangle',760,1150,.08,.16);tone('triangle',1150,1500,.09,.12,.06);break;
    case'shard':[660,880,1320,1760].forEach((f,i)=>tone('sine',f,f,.3,.14,i*.07));break;
    case'dock':[330,440,550].forEach((f,i)=>tone('triangle',f,f,.35,.16,i*.14));break;
    case'click':tone('triangle',620,700,.06,.14);break;
    case'buy':[523,659,784,1047].forEach((f,i)=>tone('square',f,f,.12,.06,i*.07));break;
    case'no':tone('square',190,130,.18,.09);break;
    case'lock':tone('sawtooth',900,190,.5,.14);hiss('highpass',3200,1200,.7,.25);break;
    case'cool':tone('triangle',500,980,.12,.14);break;
    case'warn':tone('square',980,980,.05,.06);break;
  }
}
