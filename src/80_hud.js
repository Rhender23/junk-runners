const F='"Avenir Next Condensed","Arial Narrow","Roboto Condensed",Arial,sans-serif';
const text=(s,x,y,z,col='#f6ead7',al='left',w=800)=>{X.font=`${w} ${z}px ${F}`;X.textAlign=al;X.textBaseline='alphabetic';X.lineWidth=Math.max(2,z*.2);X.strokeStyle='#120a1cc0';X.lineJoin='round';X.strokeText(s,x,y);X.fillStyle=col;X.fillText(s,x,y)};
const rr=(x,y,w,h,r,c)=>{X.beginPath();X.roundRect(x,y,w,h,r);X.fillStyle=c;X.fill()};
const DIRS=['N','NE','E','SE','S','SW','W','NW'];
function heatBar(x,y,w,h){const g=h*.22,c=(w-g*7)/8,n=P.heat;for(let i=0;i<8;i++){const f=clamp(n-i,0,1),bx=x+i*(c+g);rr(bx,y,c,h,h*.2,'#160d22d0');if(f>0)rr(bx,y+h*(1-f),c,h*f,h*.2,P.lock?(G.t*8%2<1?'#ff3b3b':'#7a1f2a'):i<4?'#ffcf3f':i<6?'#ff8a3c':'#ff4a35')}}
function hullBar(x,y,w,h){const f=clamp(P.hull/P.maxHull,0,1);rr(x,y,w,h,h*.3,'#160d22d0');if(f>0)rr(x+2,y+2,(w-4)*f,h-4,h*.2,f<.3?(G.t*4%2<1?'#ff3b3b':'#a02035'):f<.6?'#ffcf3f':'#6fe7d2')}
function compass(cx,y,w){
  X.save();X.beginPath();X.rect(cx-w/2,y-2,w,26);X.clip();const hd=P.yaw/TAU*8;for(let i=Math.floor(hd)-3;i<=hd+3;i++){const x=cx+(i-hd)*w*.24;text(DIRS[mod(i,8)],x,y+17,i%2?13:17,i%2?'#c3b3d6':'#ffcf3f','center');X.fillStyle='#c3b3d6';X.fillRect(x+w*.12-1,y+7,2,8)}X.restore();
  X.beginPath();X.moveTo(cx-5,y+28);X.lineTo(cx+5,y+28);X.lineTo(cx,y+21);X.fillStyle='#ff8a3c';X.fill()}
function radar(cx,cy,r){
  X.save();X.beginPath();X.arc(cx,cy,r,0,TAU);X.fillStyle='#1a1028cc';X.fill();X.clip();const up=G.cam===0?0:P.yaw,c=Math.cos(up),s=Math.sin(up),k=r/(Z.space?2600:430),pt=(p)=>{const x=wd(p.x-P.p.x),z=wd(p.z-P.p.z);return[cx+(x*c+z*s)*k,cy+(-x*s+z*c)*k]};
  X.strokeStyle='#6fe7d24d';X.lineWidth=Math.max(2,42*k);for(const t of Z.TX){const[a,b]=pt({x:t,z:P.p.z-600}),[d,e]=pt({x:t,z:P.p.z+600});X.beginPath();X.moveTo(a,b);X.lineTo(d,e);X.stroke()}for(const t of Z.TZ){const[a,b]=pt({x:P.p.x-600,z:t}),[d,e]=pt({x:P.p.x+600,z:t});X.beginPath();X.moveTo(a,b);X.lineTo(d,e);X.stroke()}
  const dot=(p,col,q)=>{const[x,y]=pt(p);X.fillStyle=col;X.fillRect(x-q/2,y-q/2,q,q)};
  for(const e of G.near)dot(e.p,e.kind==='rock'?'#a58bb8':e.wake===0?'#c99a6a':'#ff4d6a',e.kind==='rock'?2.5:e.kind==='fighter'?6:4);for(const o of G.loot)if(o.k!=='scrap')dot(o.p,o.k==='spec'?'#7dffe6':'#ffd76a',5);for(const a of G.pets)dot(a.p,'#9be36a',2.5);
  const edge=(p,col)=>{let[x,y]=pt(p);const d=Math.hypot(x-cx,y-cy);if(d>r-6){x=cx+(x-cx)/d*(r-6);y=cy+(y-cy)/d*(r-6)}X.fillStyle=col;X.beginPath();X.arc(x,y,5,0,TAU);X.fill();X.lineWidth=2;X.strokeStyle='#120a1c';X.stroke()};
  if(stn())edge(stn(),'#6fe7d2');if(Z.space)for(const k in WORLDS)edge(WORLDS[k].p,PCOL[k]);const q=padJob();if(q)edge(Z.pads[q.pad],'#ffcf3f');
  X.translate(cx,cy);X.rotate(P.yaw-up);X.fillStyle='#fff';X.beginPath();X.moveTo(0,-6);X.lineTo(4.5,5);X.lineTo(-4.5,5);X.fill();X.restore();X.beginPath();X.arc(cx,cy,r,0,TAU);X.lineWidth=3;X.strokeStyle='#d9dde8';X.stroke()}
const PCOL={ffl1:'#c79bff',safari:'#a5d64a',desert:'#ffa04a',coast:'#6cc8ff'};
const padJob=()=>G.quests.find(q=>q.ev==='pad'&&q.z===Z.kind&&q.have<q.need);
function dial(cx,cy,r,v,max,name,num){
  const g=X.createRadialGradient(cx,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,'#fbf1dc');g.addColorStop(1,'#d8c8a8');X.beginPath();X.arc(cx,cy,r,0,TAU);X.fillStyle=g;X.fill();X.lineWidth=r*.11;X.strokeStyle='#aeb4c6';X.stroke();X.lineWidth=r*.04;X.strokeStyle='#f6f8ff';X.stroke();
  const A=q=>Math.PI*.75+q*Math.PI*1.5;for(let i=0;i<=10;i++){const a=A(i/10),q=i%5?.78:.7;X.beginPath();X.moveTo(cx+Math.cos(a)*r*q,cy+Math.sin(a)*r*q);X.lineTo(cx+Math.cos(a)*r*.88,cy+Math.sin(a)*r*.88);X.lineWidth=r*.05;X.strokeStyle=i>7?'#d8283a':'#2a1016';X.stroke()}
  X.font=`800 ${r*.24}px ${F}`;X.textAlign='center';X.fillStyle='#2a1016';X.fillText(name,cx,cy-r*.26);X.font=`900 ${r*.36}px ${F}`;X.fillText(num,cx,cy+r*.62);
  const a=A(clamp(v/max,0,1));X.beginPath();X.moveTo(cx-Math.cos(a)*r*.18,cy-Math.sin(a)*r*.18);X.lineTo(cx+Math.cos(a)*r*.74,cy+Math.sin(a)*r*.74);X.lineWidth=r*.08;X.strokeStyle='#e2531f';X.lineCap='round';X.stroke();X.beginPath();X.arc(cx,cy,r*.11,0,TAU);X.fillStyle='#2a1016';X.fill()}
function horizon(cx,cy,r){
  X.save();X.beginPath();X.arc(cx,cy,r,0,TAU);X.clip();X.translate(cx,cy);X.rotate(-P.bank);const y=P.pitch*r*1.1;X.fillStyle='#7c4d9e';X.fillRect(-r*2,-r*3+y,r*4,r*3);X.fillStyle='#e2531f';X.fillRect(-r*2,y,r*4,r*3);X.fillStyle='#fff';X.fillRect(-r*2,y-1.5,r*4,3);for(const i of[-2,-1,1,2])X.fillRect(-r*.22,y+i*r*.3-1,r*.44,2);X.restore();
  X.strokeStyle='#ffcf3f';X.lineWidth=r*.09;X.beginPath();X.moveTo(cx-r*.6,cy);X.lineTo(cx-r*.2,cy);X.lineTo(cx,cy+r*.15);X.lineTo(cx+r*.2,cy);X.lineTo(cx+r*.6,cy);X.stroke();X.beginPath();X.arc(cx,cy,r,0,TAU);X.lineWidth=r*.1;X.strokeStyle='#aeb4c6';X.stroke()}
const dashH=()=>Math.min(Gfx.vh*.31,Gfx.vw*.42,250);
let frame=null,frameKey='';
function cockpitFrame(w,h){
  const key=w+'x'+h+face.id,DC={lion:['#ff7a2a','#c23f18','#3a2338'],elf:['#f0c04a','#c4cfe4','#46558a'],panda:['#e0303c','#b5793a','#4a2c1a'],hawk:['#ffc41f','#23427f','#17233f']}[face.id];if(key===frameKey)return;frameKey=key;frame=document.createElement('canvas');frame.width=hud.width;frame.height=hud.height;const c=frame.getContext('2d'),D=dashH(),t=h-D,pw=Math.min(w*.075,80);c.scale(Gfx.hk,Gfx.hk);
  const poly=(p,f)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill()};
  const L=[[0,0],[pw*1.7,0],[pw*.75,t+20],[0,t+20]],R=L.map(([x,y])=>[w-x,y]);
  const clip=(Q,f)=>{c.save();c.beginPath();Q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.clip();f();c.restore()},id=face.id;
  if(id==='lion'){poly(L,'#d9481a');poly(R,'#2f8f8b');
  c.save();c.beginPath();L.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.clip();for(const[s,col]of[[1,'#ffc41f'],[.55,'#fff0b0']])for(let i=0;i<4;i++){const x=pw*(.12+i*.36);poly([[x-pw*.2*s,t+20],[x+pw*.24*s,t+20],[x+pw*.17,t-(t*(.3+(i*37%5)*.09))*s]],col)}c.restore();
  c.save();c.beginPath();R.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.clip();for(let y=-60;y<t+60;y+=38){poly([[w-pw*2,y+50],[w,y],[w,y+19],[w-pw*2,y+69]],'#1b1722');poly([[w-pw*2,y+69],[w,y+19],[w,y+38],[w-pw*2,y+88]],'#ffc41f')}c.restore();
  }
  if(id==='elf')for(const[Q,e]of[[L,0],[R,1]]){poly(Q,'#eef2fb');clip(Q,()=>{const col=['#54e0e6','#a98bff','#ff9ad0','#8ff0c0'];for(let i=0;i<9;i++){const y=t*i/8,x=e?w-pw*.6:pw*.6;poly([[x,y-t*.075],[x+pw*.42,y],[x,y+t*.055],[x-pw*.42,y]],col[i%4]);c.strokeStyle='#d9a93a';c.lineWidth=3;c.stroke()}})}
  if(id==='hawk')for(const[Q,e]of[[L,0],[R,1]]){poly(Q,'#23427f');clip(Q,()=>{for(let i=0;i<14;i++){const y=t*i/12,x=e?w-pw*.5:pw*.5;poly([[x-pw,y-pw*.5],[x,y],[x+pw,y-pw*.5],[x+pw,y-pw*.5+13],[x,y+13],[x-pw,y-pw*.5+13]],['#f7f3e6','#a8522a','#ffc41f'][i%3])}})}
  if(id==='panda')for(const[Q,e]of[[L,0],[R,1]]){poly(Q,'#7fae45');clip(Q,()=>{for(let i=0;i<5;i++){const x=e?w-pw*1.6+i*pw*.36:i*pw*.36;c.fillStyle=i%2?'#7fae45':'#93c254';c.fillRect(x,0,pw*.36,t+20);c.fillStyle='#5f8d34';for(let y=20+i*31;y<t+20;y+=96)c.fillRect(x,y,pw*.36,6)}})}
  poly([[0,0],[w,0],[w,9],[w*.5,20],[0,9]],'#2a1a38');
  // dashboard
  c.beginPath();c.moveTo(0,t+10);c.quadraticCurveTo(w*.2,t-10,w*.5,t-16);c.quadraticCurveTo(w*.8,t-10,w,t+10);c.lineTo(w,h);c.lineTo(0,h);c.closePath();const g=c.createLinearGradient(0,t,0,h);g.addColorStop(0,DC[0]);g.addColorStop(.09,DC[1]);g.addColorStop(.1,DC[2]);g.addColorStop(1,'#1d1226');c.fillStyle=g;c.fill();
  c.fillStyle='#d9dde8';for(let i=0;i<=16;i++){const x=w*(i+.5)/17,q=(x/w-.5)*2;c.beginPath();c.arc(x,t+4+q*q*17,2.6,0,TAU);c.fill()}
}
function charm(x,y,s){
  const D=G.dice||{a:0,b:0},id=face.id;if(id==='lion')return dice(x,y,s);
  const L=s*(id==='panda'?2:2.6),px=x+Math.sin(D.a)*L,py=y+Math.cos(D.a)*L-D.b*s*.5;X.beginPath();X.moveTo(x,y);X.lineTo(px,py);X.lineWidth=2;X.strokeStyle=id==='elf'?'#f0c04a':'#2b2430';X.stroke();X.save();X.translate(px,py);X.rotate(-D.a*1.2);X.lineWidth=2;X.strokeStyle='#22131c';
  const P=(p,c)=>{X.beginPath();p.forEach(([a,b],i)=>i?X.lineTo(a*s,b*s):X.moveTo(a*s,b*s));X.closePath();X.fillStyle=c;X.fill()};
  if(id==='elf'){P([[0,-.1],[.45,.4],[0,1.3],[-.45,.4]],'#54e0e6');X.stroke();P([[0,-.1],[.45,.4],[0,.5]],'#c8fbff');P([[-.45,.4],[0,.5],[0,1.3]],'#2fa8c0')}
  if(id==='panda'){X.beginPath();X.ellipse(0,s*.55,s*.62,s*.55,0,0,TAU);X.fillStyle='#ff4a3a';X.fill();X.stroke();for(const k of[-.3,0,.3]){X.beginPath();X.ellipse(0,s*.55,Math.abs(k)*s,s*.55,0,0,TAU);X.strokeStyle='#ffb347';X.stroke()}rr(-s*.3,-s*.06,s*.6,s*.14,2,'#f2b63c');rr(-s*.3,s*1.02,s*.6,s*.14,2,'#f2b63c');P([[-.06,1.15],[.06,1.15],[.12,1.8],[-.12,1.8]],'#f2b63c')}
  if(id==='hawk')for(const[k,c]of[[-.35,'#a8522a'],[.35,'#f7f3e6'],[0,'#23427f']]){X.save();X.rotate(-k+D.b*k);P([[0,0],[.2,.7],[0,1.6],[-.2,.7]],c);X.stroke();X.restore()}
  X.restore()}
function dice(x,y,s){
  const D=G.dice||{a:0,b:0};for(const[o,l,k]of[[-.5,1.25,1],[.5,1.6,.93]]){const a=D.a*k,L=s*l*2*(1-Math.abs(D.b)*.12),px=x+o*s*.4+Math.sin(a)*L,py=y+Math.cos(a)*L-D.b*s*.5;X.beginPath();X.moveTo(x,y);X.lineTo(px,py-s*.4);X.lineWidth=2;X.strokeStyle='#f6ead7';X.stroke();
    X.save();X.translate(px,py);X.rotate(-a+o*.5);rr(-s*.5,-s*.5,s,s,s*.2,'#f6ead7');rr(-s*.5,s*.28,s,s*.22,s*.1,'#d8c8a8');X.fillStyle='#d8283a';for(const[u,v]of o<0?[[-.24,-.24],[.24,.24],[0,0]]:[[-.24,-.24],[.24,.24],[-.24,.24],[.24,-.24]]){X.beginPath();X.arc(u*s,v*s,s*.1,0,TAU);X.fill()}X.restore()}}
let tags=[];const tagY=(x,y,n)=>{const w=n.length*4+6;for(let i=0;i<7&&tags.some(t=>Math.abs(t.x-x)<t.w+w&&Math.abs(t.y-y)<38);i++)y+=13;tags.push({x,y,w});return y};
function marker(p,name,col,off=0){
  const w=Gfx.vw,h=Gfx.vh,c=Gfx.cam,q=rel(p),x=dot(c.r,q),y=dot(c.u,q),z=dot(c.f,q),s=project(V(p.x,p.y+off,p.z)),mx=62,t=G.cam===2?110:h<520?150:h>w?235:205,b=G.cam===2?dashH()+30:h*.24;let sx,sy,out=!s||s.x<mx||s.x>w-mx||s.y<t||s.y>h-b;
  if(out){const l=Math.hypot(x,y)||1,k=Math.min((w/2-mx)/Math.abs(x/l||1e-6),(h/2-Math.max(t,b))/Math.abs(y/l||1e-6));sx=w/2+x/l*k;sy=tagY(sx,h/2-y/l*k+(t-b)/4,name);X.save();X.translate(sx,sy);X.rotate(Math.atan2(-y,x));X.beginPath();X.moveTo(15,0);X.lineTo(-7,-10);X.lineTo(-3,0);X.lineTo(-7,10);X.closePath();X.fillStyle=col;X.fill();X.lineWidth=2;X.strokeStyle='#120a1c';X.stroke();X.restore();text(name,sx,sy+27,13,col,'center')}
  else{X.beginPath();X.moveTo(s.x,s.y-8);X.lineTo(s.x+8,s.y);X.lineTo(s.x,s.y+8);X.lineTo(s.x-8,s.y);X.closePath();X.lineWidth=2.5;X.strokeStyle=col;X.stroke();text(name,s.x,tagY(s.x,s.y-14,name),13,col,'center')}}
function drawHud(){
  const w=Gfx.vw,h=Gfx.vh;X.setTransform(Gfx.hk,0,0,Gfx.hk,0,0);X.clearRect(0,0,w,h);if(G.mode!=='play'||P.mode==='docked')return;tags=[];if(G.storm>.02){X.fillStyle=`rgba(226,140,84,${.34*G.storm})`;X.fillRect(0,0,w,h)}
  const sm=Math.min(w,h)<520,pad=12,top=8+(sm?0:4),cock=G.camW[2]>.6,D=dashH();
  // sights
  if(P.mode==='fly'){
    if(G.cam===0){const s=project(P.p);if(s&&Gfx.cam.clip){X.beginPath();X.arc(s.x,s.y,24,0,TAU);X.lineWidth=2;X.strokeStyle='#ffffff90';X.stroke()}}
    for(const d of[90,240]){const s=project(at(P.p,P.b,0,G.cam===2?1:0,-d));if(s){const r=d<100?15:8;X.lineWidth=2.5;X.strokeStyle=P.lock?'#ff4a35':G.hitT>0?'#fff':'#6fe7d2';X.beginPath();for(let i=0;i<4;i++){const a=i*TAU/4+.35;X.moveTo(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r);X.arc(s.x,s.y,r,a,a+.87)}X.stroke()}}
    const e=G.aim;if(e&&!e.dead){const s=project(e.p),l=far(e.p),R=cannonSpeed()*cannonLife();if(s){const r=clamp(e.r/s.d*h*1.1,13,90),c=e.kind==='rock'?'#ffcf3f':'#ff4d6a';X.strokeStyle=c;X.lineWidth=3;for(const a of[-1,1])for(const b of[-1,1]){X.beginPath();X.moveTo(s.x+a*r,s.y+b*r*.5);X.lineTo(s.x+a*r,s.y+b*r);X.lineTo(s.x+a*r*.5,s.y+b*r);X.stroke()}
      rr(s.x-r,s.y+r+6,r*2,5,2,'#160d22c0');rr(s.x-r,s.y+r+6,r*2*clamp(1-l/R,.04,1),5,2,c)}}
    if(G.up.missiles&&P.misT<=0){let n=0;for(const e of G.near){if(n>=4||e.dead||e===G.aim||e.kind==='rock')continue;const s=project(e.p);if(!s||s.d>480||Math.hypot(s.x-w/2,s.y-h/2)>h*.4)continue;n++;X.strokeStyle='#c79bff';X.lineWidth=2;X.beginPath();X.arc(s.x,s.y,11,0,TAU);X.stroke()}}
    if(stn())marker(stn(),Z.space?'Crossroads':'Station','#6fe7d2',45);if(Z.space)for(const k in WORLDS)marker(WORLDS[k].p,WORLDS[k].name,PCOL[k]);const q=padJob();if(q)marker(Z.pads[q.pad],'Pad '+(q.pad+1),'#ffcf3f',10);
  }
  if(G.pop){const s=project(G.pop.p);if(s){X.globalAlpha=clamp(G.pop.t*2,0,1);text(G.pop.s,s.x,s.y-20-(1-G.pop.t)*30,24,'#ffcf3f','center',900);X.globalAlpha=1}}
  if(cock){cockpitFrame(w,h);X.globalAlpha=clamp((G.camW[2]-.6)/.4,0,1);X.setTransform(1,0,0,1,0,0);X.drawImage(frame,0,0);X.setTransform(Gfx.hk,0,0,Gfx.hk,0,0);
    const u=Math.min(D*.66,w/5.5),cy=h-u*.62,g=u*1.05,x0=w/2;charm(w*.5-Math.min(w*.2,220),14,sm?22:34);
    face.draw(X,x0-g*2-u*.5,cy-u*.5,u);X.lineWidth=3;X.strokeStyle='#d9dde8';X.strokeRect(x0-g*2-u*.5,cy-u*.5,u,u);
    dial(x0-g,cy,u*.46,P.speed,Z.space?380:150,'SPEED',P.speed|0);horizon(x0,cy,u*.46);dial(x0+g,cy,u*.46,Z.space?0:P.p.y,430,'HEIGHT',Z.space?'—':Math.max(0,P.p.y-4)|0);radar(x0+g*2,cy,u*.47);
    const by=h-D+Math.min(20,D*.1),bh=Math.max(10,D*.09);heatBar(x0-g*1.4,by,g*2.8,bh);hullBar(x0-g*2.5,by,g*1,bh);
    const e=G.aim;rr(x0+g*1.5,by,g,bh,3,'#160d22d0');if(e)rr(x0+g*1.5+2,by+2,(g-4)*clamp(1-far(e.p)/(cannonSpeed()*cannonLife()),.03,1),bh-4,2,'#ff4d6a');X.globalAlpha=1;
  }else{
    const s=sm?78:104;face.draw(X,pad,top,s);hullBar(pad,top+s+5,s,13);const r=sm?42:56;radar(w-pad-r,top+r+(sm?46:54),r);
    const gw=Math.min(250,w*.5),by=h-30;heatBar(w/2-gw/2,by,gw,17);text(P.speed|0,w/2-gw/2-12,by+17,24,P.boosting?'#ff8a3c':'#f6ead7','right',900);text('Speed',w/2-gw/2-12,by-5,13,'#c3b3d6','right');if(!Z.space){text(Math.max(0,P.p.y-4)|0,w/2+gw/2+12,by+17,24,'#f6ead7','left',900);text('Height',w/2+gw/2+12,by-5,13,'#c3b3d6')}text(P.lock?'Overheated':'Heat',w/2,by-6,13,P.lock?'#ff4a35':'#c3b3d6','center');
  }
  compass(w/2,top,Math.min(240,w*.36));
  text(G.score.toLocaleString('en'),w-pad,top+(sm?24:30),sm?26:34,'#ffcf3f','right',900);text((G.mult>1?'×'+G.mult+'   ':'')+'Best '+G.high.toLocaleString('en'),w-pad,top+(sm?39:47),13,G.mult>1?'#ff8a3c':'#c3b3d6','right');
  let y=cock?top+18:top+(sm?78:104)+38;const lx=cock?pad+w*.09:pad;text('Scrap '+G.scrap,lx,y,16);y+=18;for(const k in GOODS)if(G.goods[k]){text(GOODS[k].name+' '+G.goods[k],lx,y,sm?12:14,'#ffd76a');y+=17}for(const k in SPECS)if(G.spec[k]){text(SPECS[k].name+' '+G.spec[k],lx,y,sm?12:14,SPECS[k].col);y+=17}
  for(const q of G.quests){const d=q.have>=q.need;text((d?'✓ ':'')+(d?'Paid at the station':q.name+(q.need>1?`  ${q.have}/${q.need}`:'')),cock?pad+w*.09:pad,y,sm?12:14,d?'#6fe7d2':'#ffe9a0');y+=17}
  if(G.up.missiles&&!cock){const f=1-P.misT/(P.misMax||1);text(P.misT>0?'Missiles loading':'Missiles ready',w-pad,top+(sm?150:186),13,P.misT>0?'#c3b3d6':'#c79bff','right');if(P.misT>0){rr(w-pad-90,top+(sm?156:192),90,5,2,'#160d22c0');rr(w-pad-90,top+(sm?156:192),90*f,5,2,'#c79bff')}}
  if(G.msgT>0&&G.veil<.9){X.globalAlpha=clamp(G.msgT*2,0,1);const z=clamp(w*.038,16,27);X.font=`800 ${z}px ${F}`;const words=G.msg.split(' '),lines=[''];for(const q of words){const t=lines[lines.length-1]+q+' ';if(X.measureText(t).width>w*.62&&lines[lines.length-1])lines.push(q+' ');else lines[lines.length-1]=t}lines.forEach((l,i)=>text(l.trim(),w/2,h*.25+i*z*1.15,z,'#fff3d6','center'));X.globalAlpha=1}
}
// ---------- screens
const $=i=>document.getElementById(i);let tab='jobs';
const cap=t=>t[0].toUpperCase()+t.slice(1);
const purse=()=>`<div class="purse"><span>${G.credits} credits</span><span>${G.scrap} scrap</span>${Object.keys(GOODS).filter(k=>G.goods[k]).map(k=>`<span>${GOODS[k].name} ${G.goods[k]}</span>`).join('')}${Object.keys(SPECS).map(k=>`<span style="color:${SPECS[k].col}">${SPECS[k].name} ${G.spec[k]}</span>`).join('')}</div>`;
const buyAt=k=>Math.ceil(G.price[k]*1.12);
function openDock(){const at=Z.space?1:0;G.price={scrap:rnd(4,8)|0};for(const k in GOODS)G.price[k]=Math.round(GOODS[k].at[at]*rnd(.88,1.14));offers();G.visits++;tab=G.quests.some(q=>q.have>=q.need)||!G.scrap?'jobs':'trade';$('dock').classList.remove('gone');document.body.classList.remove('play');drawDock();$('dockp').scrollTop=0}
function drawDock(){
  const row=(t,s,b)=>`<div class="row"><div><b>${t}</b><small>${s}</small></div><div class="acts">${b.map(([n,a,off])=>`<button data-a="${a}" ${off?'disabled':''}>${n}</button>`).join('')}</div></div>`;let r='';
  if(tab==='trade'){r=row('Scrap',`${G.price.scrap} credits each today`,[[G.scrap?`Sell for ${G.scrap*G.price.scrap}`:'None','sell-scrap',!G.scrap]]);for(const k in GOODS){const g=GOODS[k],n=G.goods[k];r+=row(g.name,`You have ${n}. From ${g.from}.`,[[`Buy ${buyAt(k)}`,'buy-'+k,G.credits<buyAt(k)],[n?`Sell ${n>1?'all ':''}${n*G.price[k]}`:`Sells ${G.price[k]}`,'sell-'+k,!n]])}}
  if(tab==='shop')for(const k in UP){const u=UP[k],l=G.up[k];if(l>=u.max)r+=row(u.name,'Fully upgraded.',[]);else{const[c,s]=u.cost[l],need=Object.keys(s).map(q=>s[q]>1?`${s[q]} ${SPECS[q].name.toLowerCase()}`:`1 ${SPECS[q].one}`).join(' and ');r+=row(u.name+(l?` ${l+1}`:''),u.text[l]+(need?` Needs ${need}.`:''),[[`${c} credits`,'up-'+k,!canUp(k)]])}}
  if(tab==='jobs'){G.quests.forEach((q,i)=>{const d=q.have>=q.need;r+=row(q.name,d?'Done. Your pay is ready.':`${q.have} of ${q.need} so far`,[d?[`Collect ${q.pay}`,'turn-'+i]:['Drop job','quit-'+i]])});G.offers.forEach((q,i)=>r+=row(q.name,`Pays ${q.pay} credits and ${q.pts} points`,[[G.quests.length>2?'3 jobs max':'Take job','take-'+i,G.quests.length>2]]))}
  $('dockp').innerHTML=`<h2>${Z.space?'Crossroads Station':'FFL1 Station'}</h2><p>Hull patched up, no charge. Scrap and goods you haven’t sold are lost if you crash for good.</p>${purse()}<div class="tabs">${[['jobs','Jobs'],['trade','Trade'],['shop','Upgrades']].map(([k,n])=>`<button data-a="tab-${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${r}<button class="go" data-a="leave">Launch</button>`;
}
const canUp=k=>{const u=UP[k],l=G.up[k];if(!u||l>=u.max)return false;const[c,s]=u.cost[l];return G.credits>=c&&Object.keys(s).every(q=>G.spec[q]>=s[q])};
function dockAct(a){
  if(P.mode!=='docked')return;const[k,v]=a.split('-'),at=Z.space?1:0;let s='click';
  if(k==='tab')tab=v;
  if(k==='sell'){if(v==='scrap'&&G.scrap){G.credits+=G.scrap*G.price.scrap;points(G.scrap*2);G.scrap=0;s='buy'}if(GOODS[v]&&G.goods[v]){const n=G.goods[v];G.credits+=n*G.price[v];quest('sell-'+v+'-'+at,n);points(n*20);G.goods[v]=0;s='buy'}}
  if(k==='buy'&&GOODS[v]){if(G.credits>=buyAt(v)){G.credits-=buyAt(v);G.goods[v]++;s='buy'}else s='no'}
  if(k==='up'){if(canUp(v)){const[c,q]=UP[v].cost[G.up[v]];G.credits-=c;for(const n in q)G.spec[n]-=q[n];G.up[v]++;setHull();P.hull=P.maxHull;$('bMis').classList.toggle('hide',!G.up.missiles);s='buy'}else s='no'}
  if(k==='take'&&G.offers[v]&&G.quests.length<3){G.quests.push(G.offers.splice(v,1)[0])}
  if(k==='quit')G.quests.splice(v,1);
  if(k==='turn'){const q=G.quests[v];if(q&&q.have>=q.need){G.credits+=q.pay;points(q.pts);G.quests.splice(v,1);s='shard'}}
  sfx(s);save();if(k==='leave'){$('dock').classList.add('gone');document.body.classList.add('play');undock();return}drawDock();
}
function openDead(){$('deadp').innerHTML=`<h2>${G.best?'New high score':'Ship lost'}</h2><div class="big">${G.score.toLocaleString('en')}</div><p>Best ${G.high.toLocaleString('en')}. ${G.lost?`${G.lost} scrap went down with the ship. `:''}Your upgrades are safe.</p><button class="go" data-a="again">Fly again</button><button class="alt" data-a="swap">Change pilot</button>`;$('dead').classList.remove('gone');document.body.classList.remove('play')}
function again(){if(!G.deadUI)return;G.deadUI=0;$('dead').classList.add('gone');document.body.classList.add('play');respawn();sfx('boost')}
