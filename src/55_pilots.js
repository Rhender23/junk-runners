// the four pilots; only those with ready:true can be picked so far
const PILOTS=[{id:'lion',name:'Captain Evers'},{id:'elf',name:'Elf princess'},{id:'panda',name:'Panda bear'},{id:'hawk',name:'Steve'}];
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
  constructor(id='lion'){this.id=id;this.f={...FACE.idle};this.state='idle';this.hold=0;this.t=0;this.blink=2;this.look=0}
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
    if(this.id!=='lion'){HEADS[this.id](c,f,t,still,this,line);c.restore();return}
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

const oval=(c,x,y,a,b,col,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=col;c.fill()};
const poly=(c,p,col)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()};
// shared by all three: eyes that blink and look where the ship is turning
function eyes(c,P,f,still,o){
  const open=Math.max(.05,f.eye*(P.blink<0&&!still?.06:1));
  for(const e of[-1,1]){oval(c,e*o.x,o.y,o.w,o.h*open,'#fffdf4');c.lineWidth=2.4;c.strokeStyle='#22131c';c.stroke();
    if(open>.2){c.save();c.clip();oval(c,e*o.x+P.look*o.w*.45,o.y+(o.dy||0),o.p,o.p*1.1,o.col);oval(c,e*o.x+P.look*o.w*.5,o.y+(o.dy||0),o.p*.55,o.p*.6,'#14090f');oval(c,e*o.x+P.look*o.w*.45-o.p*.35,o.y-o.p*.4,o.p*.32,o.p*.32,'#fff');c.restore()}
    if(o.lash){c.beginPath();c.moveTo(e*(o.x-o.w),o.y-o.h*open*.4);c.quadraticCurveTo(e*o.x,o.y-o.h*open*1.35-1,e*(o.x+o.w+4),o.y-o.h*open*.7-3);c.lineWidth=3.4;c.strokeStyle='#3b1f3a';c.stroke()}
    if(o.brow){c.beginPath();c.moveTo(e*(o.x-o.w*.8),o.y-o.h-5+f.brow*6);c.lineTo(e*(o.x+o.w),o.y-o.h-7-f.brow*4);c.lineWidth=o.bw||4;c.strokeStyle=o.brow;c.stroke()}}
}
function mouth(c,f,t,still,x,y,w,o){
  const m=f.mouth*(still?1:1+Math.sin(t*19)*.08*f.mouth),s=f.smile*5;c.beginPath();c.moveTo(x-w,y-s*.5);c.quadraticCurveTo(x,y+s,x+w,y-s*.5);
  if(m<.09){c.lineWidth=2.8;c.strokeStyle=o.lip||'#22131c';c.stroke();return}
  c.quadraticCurveTo(x+w*.8,y+m*20,x,y+2+m*24);c.quadraticCurveTo(x-w*.8,y+m*20,x-w,y-s*.5);c.fillStyle='#5c1420';c.fill();c.lineWidth=2.4;c.strokeStyle=o.lip||'#22131c';c.stroke();c.save();c.clip();oval(c,x,y+m*24,w*.6,6*m+1,'#f0607a');if(o.teeth){c.fillStyle='#fffbf0';c.fillRect(x-w,y-6,w*2,6+m*5)}c.restore();
}
const sweat=(c,f,t,still)=>{if(f.red<.3||still)return;c.fillStyle='#bfeaff';for(let i=0;i<3;i++){const q=(t*1.1+i*.33)%1;oval(c,(i-1)*25+4,-22+q*36,2.4,4,'#bfeaff')}for(let i=0;i<4;i++){const q=(t*.9+i*.25)%1;for(const e of[-1,1])oval(c,e*(34+q*14),-22-q*24,3+q*6,3+q*6,'#fff0e0a0')}};
const HEADS={
  elf(c,f,t,still,P,line){
    const w=still?0:Math.sin(t*(2+f.wind*13))*(2+f.wind*4),H='#7fdcc8',H2='#4fb3a8',skin=f.red>.5?'#ff9a80':'#fbd3b4';
    // long hair that lifts and streams
    const L=f.wind*26;for(const e of[-1,1]){c.beginPath();c.moveTo(e*6,-40);c.bezierCurveTo(e*48,-40,e*(42+L*.4)+w,4,e*(38+L)+w,40-L*1.3);c.quadraticCurveTo(e*(30+L*.7),56-L*1.2,e*(20+L*.3)-w,50-L*.4);c.bezierCurveTo(e*28,24,e*26,0,e*4,-20);c.closePath();c.fillStyle=e<0?H2:H;c.fill();line()}
    // ears droop when hurt and spring up at speed
    const up=f.wind*9-f.sq*15-(f.smile<0?5:0);for(const e of[-1,1]){c.save();c.lineJoin='miter';c.miterLimit=12;c.beginPath();c.moveTo(e*21,-12);c.quadraticCurveTo(e*32,-20-up*.5,e*46.5,-44-up*.7);c.quadraticCurveTo(e*43,-8-up*.4,e*23,9);c.closePath();c.fillStyle=skin;c.fill();line();c.restore();c.beginPath();c.moveTo(e*27,-3);c.quadraticCurveTo(e*35,-12-up*.4,e*42,-30-up*.6);c.lineWidth=2;c.strokeStyle='#e08c86';c.stroke();oval(c,e*30,6-up*.1,2.6,3.6,'#54e0e6')}
    c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(27,-34,28,-8,25+f.puff*6,6);c.bezierCurveTo(22+f.puff*5,22,9,33,0,34);c.bezierCurveTo(-9,33,-22-f.puff*5,22,-25-f.puff*6,6);c.bezierCurveTo(-28,-8,-27,-34,0,-34);c.fillStyle=skin;c.fill();line(2.8);
    for(const e of[-1,1])oval(c,e*17,9,5.5,3.4,f.red>.4?'#ff5a4a':'#ff9a9a90');
    c.beginPath();c.moveTo(-28,-4);c.bezierCurveTo(-30,-38,-8,-46,4,-38);c.bezierCurveTo(26,-40,30,-20,28,-4);c.bezierCurveTo(22,-22,12,-24,4,-27);c.bezierCurveTo(-8,-20,-20,-18,-28,-4);c.fillStyle=H;c.fill();line(2.6);
    eyes(c,P,f,still,{x:11.5,y:-3,w:7.4,h:9.4,p:5.4,col:'#7a4ad0',lash:1,brow:'#3f978c',bw:2.8});
    c.beginPath();c.moveTo(-1.5,8);c.quadraticCurveTo(1.5,11,3,8);c.lineWidth=2;c.strokeStyle='#c9786a';c.stroke();mouth(c,f,t,still,0,18,7+f.mouth*3,{lip:'#a82a4a',teeth:1});
    // tiara, knocked crooked by a hit
    c.save();c.rotate(f.sq*.3);c.translate(0,-f.sq*5);poly(c,[[-23,-25],[-22,-38],[-13,-33],[-8,-46],[0,-37],[8,-46],[13,-33],[22,-38],[23,-25],[0,-31]],'#ffcf4a');line(2.4);oval(c,0,-34,3.4,4,'#ff5a9a');oval(c,-13,-30,2.2,2.6,'#54e0e6');oval(c,13,-30,2.2,2.6,'#54e0e6');c.restore();sweat(c,f,t,still)},
  panda(c,f,t,still,P,line){
    const W=f.red>.5?'#ffd9c8':'#fbf7ee',K='#2b2430',j=f.sq*5;
    for(const e of[-1,1]){const y=-34+j-f.wind*2,x=e*(29+f.wind*2);oval(c,x,y,13,13-f.wind*3,K,e*f.wind*.4);line();oval(c,x,y+1,6,6-f.wind,'#5c4a5e')}
    c.beginPath();c.moveTo(-40,50);c.quadraticCurveTo(0,22,40,50);c.lineTo(40,60);c.lineTo(-40,60);c.fillStyle=K;c.fill();
    c.beginPath();c.ellipse(0,1,38+f.puff*6,35,0,0,TAU);c.fillStyle=W;c.fill();line(3);
    for(const e of[-1,1]){oval(c,e*15,-4,11.5,13.5,K,e*.45);if(f.puff>.2||f.red>.4)oval(c,e*25,13,8,6,'#ff7a6a')}
    eyes(c,P,f,still,{x:14,y:-5,w:6.6,h:7.4,p:4.6,col:'#7a4a26'});
    for(const e of[-1,1]){c.beginPath();c.moveTo(e*7,-21+f.brow*7);c.lineTo(e*21,-23-f.brow*4);c.lineWidth=4.4;c.strokeStyle=K;c.stroke()}
    oval(c,0,15,14,10,'#fff');oval(c,0,9,6.4,4.4,K);oval(c,-2,7.6,1.8,1.1,'#fff');mouth(c,f,t,still,0,16.5,9+f.mouth*4,{teeth:1});
    // red headband with tails that fly
    c.beginPath();c.moveTo(-36,-17);c.quadraticCurveTo(0,-34,36,-17);c.lineTo(35,-25);c.quadraticCurveTo(0,-43,-35,-25);c.closePath();c.fillStyle='#e0303c';c.fill();line(2.4);oval(c,0,-32,5,5,'#ffcf4a');line(1.6);
    const w=still?0:Math.sin(t*(3+f.wind*15))*4;for(const q of[0,9]){c.beginPath();c.moveTo(-34,-21);c.quadraticCurveTo(-46-f.wind*8,-20+q+w,-48-f.wind*9,4+q-f.wind*22+w);c.lineTo(-40-f.wind*10,3+q-f.wind*18+w);c.quadraticCurveTo(-40,-12+q,-33,-16);c.closePath();c.fillStyle='#c01f30';c.fill();line(1.8)}
    // a noodle always on the go when things are calm
    if(P.state==='idle'||P.state==='dock'||still){c.beginPath();c.moveTo(3,20);c.bezierCurveTo(4,30,-3,32,1+(still?0:Math.sin(t*3)*3),42);c.lineWidth=3;c.strokeStyle='#ffd97a';c.stroke()}sweat(c,f,t,still)},
  hawk(c,f,t,still,P,line){
    const B='#a8522a',N='#23427f',W='#f9f4e6',w=still?0:Math.sin(t*(3+f.wind*16))*(1+f.wind*2);
    // a crest that stands up in alarm and lies flat at speed
    for(let i=0;i<7;i++){const a=(i-3)*.25,flat=f.wind,h=46+(3-Math.abs(i-3))*4+f.sq*12-f.puff*4,x=Math.sin(a)*h*(1+flat*.35)-flat*20,y=-Math.cos(a)*h*(1-flat*.42)+w*(i%2?1:-1);c.beginPath();c.moveTo(Math.sin(a)*18-5,-16);c.quadraticCurveTo(x*.7-6,y*.75,x,y);c.quadraticCurveTo(x*.7+7,y*.7,Math.sin(a)*18+7,-14);c.closePath();c.fillStyle=i%2?N:B;c.fill();line(2.2)}
    for(const e of[-1,1])for(let i=0;i<3;i++){const x=e*(33+i*2-f.puff*-5),y=2+i*13;poly(c,[[e*20,y-10],[x+e*(6+f.sq*7),y+3+w*.4],[e*18,y+11]],i%2?W:B);line(2)}
    c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(26,-34,30,-12,27+f.puff*6,8);c.bezierCurveTo(22+f.puff*4,30,10,42,0,44);c.bezierCurveTo(-10,42,-22-f.puff*4,30,-27-f.puff*6,8);c.bezierCurveTo(-30,-12,-26,-34,0,-34);c.fillStyle=W;c.fill();line(2.8);
    poly(c,[[-24,-20],[0,-35],[24,-20],[17,-13],[4,-17],[0,-8],[-4,-17],[-17,-13]],f.red>.5?'#e0532a':B);line(2);
    for(const e of[-1,1])poly(c,[[e*4,-13],[e*27,-14],[e*24,0],[e*17,17],[e*13,2]],N);
    eyes(c,P,f,still,{x:13,y:-6,w:7.6,h:7.2,p:5.6,col:'#ffc21a',brow:'#141a2c',bw:5.4});
    // the beak opens for a shriek
    const m=f.mouth*(still?1:1+Math.sin(t*21)*.1);poly(c,[[-7,14],[7,14],[4,20+m*22],[0,25+m*24],[-4,20+m*22]],'#d98a10');line(2.2);if(m>.12)poly(c,[[-6,12],[6,12],[3,17+m*16],[-3,17+m*16]],'#7a1c2a');
    c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(10,-3,12,8,9,14);c.quadraticCurveTo(5,17,2,27);c.quadraticCurveTo(0,31,-2,27);c.quadraticCurveTo(-5,17,-9,14);c.bezierCurveTo(-12,8,-10,-3,0,-7);c.fillStyle=f.red>.5?'#ff8a2a':'#ffc52e';c.fill();line(2.6);for(const e of[-1,1])oval(c,e*4,5,1.4,2,'#8a5a10');
    if(f.gog>.3){c.globalAlpha=f.gog;for(const e of[-1,1]){oval(c,e*13,-6,11.5,10,'#8ff0ff50');c.lineWidth=3.4;c.strokeStyle='#ffc52e';c.stroke()}c.globalAlpha=1}sweat(c,f,t,still)}
};
