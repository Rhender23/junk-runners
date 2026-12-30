// the four pilots; only those with ready:true can be picked so far
const PILOTS=[
  {id:'lion',name:'Lion man',ready:true,back:'#7a2f3a'},
  {id:'elf',name:'Elf princess',back:'#2c5a52'},{id:'panda',name:'Panda bear',back:'#4a3f6b'},{id:'hawk',name:'Hawk man',back:'#3b4f7a'}];
// what the face is doing in each state; the live face eases between them
const FACE={
  idle:{eye:1,brow:0,mouth:.05,smile:.5,wind:0,red:0,gog:0,sq:0,puff:0},
  boost:{eye:1.15,brow:-.5,mouth:.55,smile:1,wind:1,red:0,gog:1,sq:0,puff:0},
  hit:{eye:.1,brow:1,mouth:1,smile:-1,wind:-.35,red:.15,gog:0,sq:1,puff:0},
  hot:{eye:.7,brow:.8,mouth:.12,smile:-.6,wind:.1,red:1,gog:0,sq:0,puff:1},
  roll:{eye:1.35,brow:-.8,mouth:.4,smile:.2,wind:.5,red:0,gog:1,sq:0,puff:0},
  kill:{eye:.65,brow:.35,mouth:.45,smile:1,wind:0,red:0,gog:0,sq:0,puff:0},
  hurt:{eye:.85,brow:.75,mouth:.2,smile:-.7,wind:0,red:.25,gog:0,sq:0,puff:0},
  dock:{eye:.35,brow:-.4,mouth:.1,smile:.9,wind:0,red:0,gog:0,sq:0,puff:0},
  dead:{eye:.05,brow:.6,mouth:.8,smile:-1,wind:-.2,red:.2,gog:0,sq:1,puff:0}};
class Portrait{
  constructor(){this.f={...FACE.idle};this.state='idle';this.hold=0;this.t=0;this.blink=2;this.look=0}
  // events win for a moment, then the ship's condition decides
  event(s,time){const rank={kill:1,roll:2,hit:4,dead:5};if((rank[s]||0)>=(this.hold>0?rank[this.state]||0:0)){this.state=s;this.hold=time}}
  step(dt,p){
    this.t+=dt;this.hold-=dt;if(this.hold<=0)this.state=p.mode==='dead'?'dead':p.lock?'hot':p.boosting?'boost':p.mode==='docked'||p.mode==='pull'?'dock':p.hull<p.maxHull*.3?'hurt':'idle';
    const T=FACE[this.state],k=this.state==='hit'?26:9;for(const q in T)this.f[q]=damp(this.f[q],T[q],k,dt);
    this.blink-=dt;if(this.blink<-.13)this.blink=rnd(1.5,4.5);this.look=damp(this.look,p.steerX||0,7,dt);
  }
  draw(c,x,y,s,still){
    const f=this.f,t=this.t,red=f.red;c.save();c.beginPath();c.roundRect(x,y,s,s,s*.09);c.clip();
    const g={idle:'#5a3a78',boost:'#ff7a2a',hit:'#d8283a',hot:'#b5301e',roll:'#2f8f8b',kill:'#e0a021',hurt:'#8a2438',dock:'#2f7f78',dead:'#1b1722'}[this.state];
    c.fillStyle=g;c.fillRect(x,y,s,s);c.translate(x+s/2,y+s*.56);c.scale(s/100,s/100);c.lineJoin=c.lineCap='round';
    if(f.wind>.1&&!still){c.strokeStyle='#ffd98a';c.lineWidth=2.4;for(let i=0;i<9;i++){const q=(t*2.4+i*.37)%1,yy=-50+i*12;c.beginPath();c.moveTo(60-q*130,yy);c.lineTo(60-q*130+24*f.wind,yy);c.stroke()}}
    if(!still)c.translate(f.sq*Math.sin(t*70)*2.4+red*Math.sin(t*50)*.7,f.sq*Math.cos(t*61)*2);
    c.rotate((still?0:Math.sin(t*1.7)*.025)+this.look*.13);
    const line=(w=2.6)=>{c.lineWidth=w;c.strokeStyle='#2a1016';c.stroke()};
    // mane: two rings of locks that stream with speed and jolt on a hit
    const mane=(n,r0,r1,col,ph)=>{c.beginPath();for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU+ph,tip=i%2,w=still?0:Math.sin(t*(3+f.wind*16)+i*1.7)*(1+f.wind*3),r=tip?r1+w+f.sq*7:r0;let px=Math.cos(a)*r,py=Math.sin(a)*r*.98-3;if(tip){px*=1+f.wind*.12;px-=f.wind*13*(1+Math.sin(a)*-.2);py-=f.wind*5}c.lineTo(px,py)}c.closePath();c.fillStyle=col;c.fill();line()};
    mane(15,36,52,'#8c3312',.1);mane(13,31,44,'#c9581b',.3);
    for(const e of[-1,1]){c.beginPath();c.ellipse(e*25,-29+f.sq*4,8.5,9,0,0,TAU);c.fillStyle='#d98d2b';c.fill();line();c.beginPath();c.ellipse(e*25,-28+f.sq*4,4,4.6,0,0,TAU);c.fillStyle='#7a2f3a';c.fill()}
    const skin=`rgb(${lerp(240,236,red)|0},${lerp(176,96,red)|0},${lerp(74,60,red)|0})`;
    c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(26,-34,31,-12,28+f.puff*5,8);c.bezierCurveTo(25+f.puff*7,27,11,35,0,35);c.bezierCurveTo(-11,35,-25-f.puff*7,27,-28-f.puff*5,8);c.bezierCurveTo(-31,-12,-26,-34,0,-34);c.fillStyle=skin;c.fill();line(3);
    c.beginPath();c.moveTo(-6,-12);c.lineTo(6,-12);c.lineTo(9,10);c.lineTo(-9,10);c.fillStyle=red>.5?'#f28a58':'#f8cd7c';c.fill();
    // mouth
    const m=f.mouth*(still?1:1+Math.sin(t*19)*.08*f.mouth),sm=f.smile*6,mw=14+f.mouth*4;
    c.beginPath();c.ellipse(0,26+m*9,12+m*3,6+m*10,0,0,TAU);c.fillStyle='#f6dfae';c.fill();line(2);
    c.beginPath();c.moveTo(-mw,18-sm*.5);c.quadraticCurveTo(0,18+sm,mw,18-sm*.5);c.quadraticCurveTo(mw*.8,20+m*25,0,21+m*27);c.quadraticCurveTo(-mw*.8,20+m*25,-mw,18-sm*.5);c.fillStyle='#5c1420';c.fill();line(2.4);
    if(m>.16){c.save();c.clip();c.beginPath();c.ellipse(0,20+m*25,9,7*m+2,0,0,TAU);c.fillStyle='#f0607a';c.fill();c.fillStyle='#fffbe8';for(const e of[-1,1]){c.beginPath();c.moveTo(e*6,14+sm*.3);c.lineTo(e*13,14);c.lineTo(e*9.3,18+m*13);c.fill();c.beginPath();c.moveTo(e*4,24+m*27);c.lineTo(e*10,24+m*22);c.lineTo(e*7,21+m*12);c.fill()}c.restore()}
    for(const e of[-1,1]){c.beginPath();c.ellipse(e*8.5,13,10+f.puff*2,7.5+f.puff*2,e*.2,0,TAU);c.fillStyle='#fdeac0';c.fill();line(2);c.strokeStyle='#2a1016';c.lineWidth=1.3;for(const k of[-2,2]){c.beginPath();c.moveTo(e*13,13+k);c.lineTo(e*(31+f.wind*3),10+k*3);c.stroke()}}
    c.beginPath();c.moveTo(-8,2);c.quadraticCurveTo(0,-2,8,2);c.quadraticCurveTo(5,9,0,10);c.quadraticCurveTo(-5,9,-8,2);c.fillStyle='#8a2438';c.fill();line(2);
    // eyes and brows
    const open=Math.max(.04,f.eye*(this.blink<0&&!still?.06:1));
    for(const e of[-1,1]){c.beginPath();c.ellipse(e*13,-10,8.6,9*open,0,0,TAU);c.fillStyle=red>.6?'#ffe0c8':'#fffdf2';c.fill();line(2.6);if(open>.2){c.save();c.clip();c.beginPath();c.arc(e*13+this.look*4,-10,5,0,TAU);c.fillStyle='#3d9a3a';c.fill();c.beginPath();c.arc(e*13+this.look*4.6,-10,2.7,0,TAU);c.fillStyle='#160a10';c.fill();c.beginPath();c.arc(e*13+this.look*4-1.8,-12,1.5,0,TAU);c.fillStyle='#fff';c.fill();c.restore()}
      c.beginPath();c.moveTo(e*4,-20+f.brow*7);c.lineTo(e*22,-22-f.brow*4);c.lineWidth=5.5;c.strokeStyle='#8c3312';c.stroke()}
    // goggles: pushed up, or pulled down at speed
    const gy=lerp(-31,-10,f.gog);c.beginPath();c.moveTo(-30,gy+1);c.lineTo(30,gy+1);c.lineWidth=5;c.strokeStyle='#3a2430';c.stroke();
    for(const e of[-1,1]){c.beginPath();c.ellipse(e*13,gy,12.5,lerp(8,12,f.gog),0,0,TAU);c.fillStyle=f.gog>.5?'#8ff0ff40':'#8ff0ffcc';c.fill();c.lineWidth=4;c.strokeStyle='#e8b23a';c.stroke();c.beginPath();c.moveTo(e*13-6,gy+3);c.lineTo(e*13+1,gy-5);c.lineWidth=2.4;c.strokeStyle='#ffffffd0';c.stroke()}
    if(red>.3&&!still){c.fillStyle='#bfeaff';for(let i=0;i<3;i++){const q=(t*1.1+i*.33)%1;c.beginPath();c.ellipse((i-1)*23+4,-26+q*36,2.4,4,0,0,TAU);c.fill()}c.fillStyle='#fff0e0b0';for(let i=0;i<4;i++){const q=(t*.9+i*.25)%1;for(const e of[-1,1]){c.beginPath();c.arc(e*(30+q*16),-24-q*24,3+q*6,0,TAU);c.fill()}}}
    c.restore();
  }
}
