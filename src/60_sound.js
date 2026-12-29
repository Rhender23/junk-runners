// ===================== SOUND: everything synthesised, starts muted =====================
const SND={ctx:null,on:false};
function soundInit(){
  if(SND.ctx)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=SND.ctx=new A();
  const g=SND.master=c.createGain();g.gain.value=0;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;g.connect(lim);lim.connect(c.destination);
  const nb=SND.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;
  const osc=(t,f,v,dst)=>{const o=c.createOscillator(),a=c.createGain();o.type=t;o.frequency.value=f;a.gain.value=v;o.connect(a);a.connect(dst||g);o.start();return{o,a}};
  const nz=(type,f,q,v)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.value=v;s.connect(b);b.connect(a);a.connect(g);s.start();return{b,a}};
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;lp.connect(g);
  SND.eng={a:osc('sawtooth',46,.16,lp),b:osc('square',31,.10,lp),lp,whine:osc('triangle',820,.012),roar:nz('bandpass',320,.7,.05),wind:nz('highpass',2600,.4,.01)};
  SND.mach={hum:osc('sawtooth',55,0,lp),grind:nz('bandpass',140,2.5,.03),alarm:osc('square',392,0)};
}
function soundToggle(v){soundInit();SND.on=v===undefined?!SND.on:v;if(!SND.ctx)return;SND.ctx.resume&&SND.ctx.resume();SND.master.gain.setTargetAtTime(SND.on?.75:0,SND.ctx.currentTime,.05)}
function soundTick(o){ // o: speed 0..1, boost, danger 0..5, planet, paused, warn
  if(!SND.on||!SND.ctx)return;const t=SND.ctx.currentTime,e=SND.eng,m=SND.mach,k=(p,v,s=.12)=>p.setTargetAtTime(v,t,s),q=o.paused?.12:1;
  k(e.a.o.frequency,42+o.speed*44);k(e.b.o.frequency,29+o.speed*27);k(e.lp.frequency,220+o.speed*300+o.boost*600);k(e.whine.o.frequency,620+o.speed*900);k(e.whine.a.gain,(.008+.012*o.boost)*q);
  if(o.panda){ // a boiling pot that chugs, and a kettle that whistles for boost and for hot guns
    const chug=pow01(t*(4.2+o.speed*4.5)),wh=max(o.boost,smooth(.55,1,o.heat)*.8);k(e.a.o.frequency,36+o.speed*20);k(e.b.o.frequency,24+o.speed*14);k(e.lp.frequency,170+o.speed*160+chug*150,.02);k(e.a.a.gain,(.05+.17*chug)*q,.02);k(e.b.a.gain,(.04+.12*chug)*q,.02);
    k(e.whine.o.frequency,1500+wh*700+sin(t*34)*22,.03);k(e.whine.a.gain,.045*wh*wh*q);k(e.roar.a.gain,(.03+.10*o.boost)*q);if(random()<.10)tone('sine',rnd(170,320),rnd(380,560),.07,.05*q);k(e.wind.a.gain,(o.planet?.012*o.speed:0)*q);
  }else{
  
  k(e.a.a.gain,.16*q);k(e.b.a.gain,.1*q);k(e.roar.a.gain,(.04+.20*o.boost)*q);k(e.roar.b.frequency,260+o.boost*500);k(e.wind.a.gain,(o.planet?.012*o.speed:0)*q)}
  k(m.hum.a.gain,o.planet?.02+.02*o.danger:0);k(m.hum.o.frequency,48+o.danger*6+sin(t*(.4+o.danger*.5))*4);k(m.grind.a.gain,o.planet?(.02+.03*o.danger)*(1+sin(t*(1+o.danger))):0);k(m.alarm.a.gain,o.warn&&t%.5<.25?.03:0,.01);
}
const pow01=x=>{x-=floor(x);return(1-x)*(1-x)};
function tone(type,f0,f1,dur,vol,delay=0){if(!SND.on||!SND.ctx)return;const c=SND.ctx,t=c.currentTime+delay,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(8,f1),t+dur);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(a);a.connect(SND.master);o.start(t);o.stop(t+dur+.02)}
function hiss(type,f0,f1,dur,vol,delay=0,q=1){if(!SND.on||!SND.ctx)return;const c=SND.ctx,t=c.currentTime+delay,s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();s.buffer=SND.noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(max(20,f1),t+dur);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(b);b.connect(a);a.connect(SND.master);s.start(t,random());s.stop(t+dur+.02)}
const SFX={
  saw(){tone('sawtooth',620,1500,.28,.12);tone('sawtooth',1500,540,.4,.1,.24);hiss('bandpass',5200,2600,.5,.2,.04,3)},
  cracker(){hiss('bandpass',2400,700,.05,.4);tone('square',420,90,.05,.13);hiss('highpass',3200,5200,.16,.07,.03)},
  burst(k=1){for(let i=0;i<4;i++)hiss('bandpass',1800+random()*2600,900,.05,.32*k,i*.035+random()*.02);tone('sine',150,45,.16,.35*k);hiss('highpass',4200,2200,.3,.08*k,.06)},
  kettle(){tone('triangle',900,2300,.45,.09);tone('sine',1350,2320,.6,.05,.1);hiss('highpass',2500,6500,.5,.14)},
  gun(){hiss('lowpass',2600,300,.09,.34);tone('square',170,50,.07,.16)},
  pop(){hiss('lowpass',1900,300,.09,.22);tone('square',150,60,.07,.10)},
  boom(k=1){hiss('lowpass',900*k,50,.9*k,.75*min(1,k));tone('sine',95,24,.7*k,.6);hiss('bandpass',2600,500,.3,.16,.03)},
  hit(){hiss('bandpass',1500,300,.16,.5);tone('triangle',330,90,.22,.32);tone('square',517,180,.12,.08)},
  clank(){tone('triangle',620+random()*500,240,.12,.10);hiss('bandpass',3800,1800,.05,.08)},
  boost(){hiss('lowpass',300,3000,.5,.5);tone('sawtooth',50,170,.5,.22)},
  roll(){hiss('bandpass',500,2400,.42,.2)},
  lock(){tone('square',210,70,.5,.2);hiss('highpass',5000,1500,.8,.2)},
  warn(){tone('square',880,880,.09,.07);tone('square',660,660,.09,.07,.13)},
  skull(){tone('sawtooth',98,49,1.2,.3);tone('square',196,98,.5,.12);tone('sawtooth',73,55,1.6,.2,.12)},
  part(){[523,659,784,1047].forEach((f,i)=>tone('square',f,f,.12,.08,i*.06))},
  coin(){for(let i=0;i<5;i++)tone('triangle',1500+random()*900,1300,.09,.12,i*.045)},
  clang(){tone('triangle',110,38,1.8,.7);tone('square',233,60,.9,.16);hiss('lowpass',1500,60,.8,.7);tone('triangle',587,290,1.4,.14)},
  click(){tone('square',420,300,.04,.07)}, no(){tone('square',150,110,.16,.12)},
  groan(d){tone('sawtooth',58+random()*30,38,1.8+random(),.05+.02*d);tone('triangle',210+random()*120,120,1.5,.03+.012*d,.2)},
  pull(){tone('sine',90,240,1.6,.3);tone('triangle',180,480,1.6,.12);tone('sine',240,120,2.4,.14,1.5)}, geyser(){hiss('lowpass',300,1800,.7,.5)}, claw(){tone('sawtooth',70,210,.6,.24);tone('square',930,400,.4,.06)}
};
