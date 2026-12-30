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
  X.save();X.beginPath();X.arc(cx,cy,r,0,TAU);X.fillStyle='#1a1028cc';X.fill();X.clip();const up=G.cam===0?0:P.yaw,c=Math.cos(up),s=Math.sin(up),k=r/430,pt=(p)=>{const x=wd(p.x-P.p.x),z=wd(p.z-P.p.z);return[cx+(x*c+z*s)*k,cy+(-x*s+z*c)*k]};
  X.strokeStyle='#6fe7d24d';X.lineWidth=Math.max(2,42*k);for(const t of Z.TX){const[a,b]=pt({x:t,z:P.p.z-600}),[d,e]=pt({x:t,z:P.p.z+600});X.beginPath();X.moveTo(a,b);X.lineTo(d,e);X.stroke()}for(const t of Z.TZ){const[a,b]=pt({x:P.p.x-600,z:t}),[d,e]=pt({x:P.p.x+600,z:t});X.beginPath();X.moveTo(a,b);X.lineTo(d,e);X.stroke()}
  const dot=(p,col,q)=>{const[x,y]=pt(p);X.fillStyle=col;X.fillRect(x-q/2,y-q/2,q,q)};
  for(const e of G.near)dot(e.p,e.kind==='rock'?'#a58bb8':'#ff4d6a',e.kind==='rock'?2.5:e.kind==='fighter'?6:4);for(const o of G.loot)if(o.k!=='scrap')dot(o.p,o.k==='shard'?'#7dffe6':'#ffd76a',5);
  const edge=(p,col)=>{let[x,y]=pt(p);const d=Math.hypot(x-cx,y-cy);if(d>r-6){x=cx+(x-cx)/d*(r-6);y=cy+(y-cy)/d*(r-6)}X.fillStyle=col;X.beginPath();X.arc(x,y,5,0,TAU);X.fill();X.lineWidth=2;X.strokeStyle='#120a1c';X.stroke()};
  edge(STN,'#6fe7d2');const q=padJob();if(q)edge(Z.pads[q.pad],'#ffcf3f');
  X.translate(cx,cy);X.rotate(P.yaw-up);X.fillStyle='#fff';X.beginPath();X.moveTo(0,-6);X.lineTo(4.5,5);X.lineTo(-4.5,5);X.fill();X.restore();X.beginPath();X.arc(cx,cy,r,0,TAU);X.lineWidth=3;X.strokeStyle='#d9dde8';X.stroke()}
const padJob=()=>G.quests.find(q=>q.ev==='pad'&&q.have<q.need);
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
  const key=w+'x'+h;if(key===frameKey)return;frameKey=key;frame=document.createElement('canvas');frame.width=hud.width;frame.height=hud.height;const c=frame.getContext('2d'),D=dashH(),t=h-D,pw=Math.min(w*.075,80);c.scale(Gfx.hk,Gfx.hk);
  const poly=(p,f)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill()};
  const L=[[0,0],[pw*1.7,0],[pw*.75,t+20],[0,t+20]],R=L.map(([x,y])=>[w-x,y]);
  poly(L,'#d9481a');poly(R,'#2f8f8b');
  c.save();c.beginPath();L.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.clip();for(const[s,col]of[[1,'#ffc41f'],[.55,'#fff0b0']])for(let i=0;i<4;i++){const x=pw*(.12+i*.36);poly([[x-pw*.2*s,t+20],[x+pw*.24*s,t+20],[x+pw*.17,t-(t*(.3+(i*37%5)*.09))*s]],col)}c.restore();
  c.save();c.beginPath();R.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.clip();for(let y=-60;y<t+60;y+=38){poly([[w-pw*2,y+50],[w,y],[w,y+19],[w-pw*2,y+69]],'#1b1722');poly([[w-pw*2,y+69],[w,y+19],[w,y+38],[w-pw*2,y+88]],'#ffc41f')}c.restore();
  poly([[0,0],[w,0],[w,9],[w*.5,20],[0,9]],'#2a1a38');
  // dashboard
  c.beginPath();c.moveTo(0,t+10);c.quadraticCurveTo(w*.2,t-10,w*.5,t-16);c.quadraticCurveTo(w*.8,t-10,w,t+10);c.lineTo(w,h);c.lineTo(0,h);c.closePath();const g=c.createLinearGradient(0,t,0,h);g.addColorStop(0,'#e2531f');g.addColorStop(.09,'#c23f18');g.addColorStop(.1,'#3a2338');g.addColorStop(1,'#1d1226');c.fillStyle=g;c.fill();
  c.fillStyle='#d9dde8';for(let i=0;i<=16;i++){const x=w*(i+.5)/17,q=(x/w-.5)*2;c.beginPath();c.arc(x,t+4+q*q*17,2.6,0,TAU);c.fill()}
}
function dice(x,y,s){
  const D=G.dice||{a:0,b:0};for(const[o,l,k]of[[-.5,1.25,1],[.5,1.6,.93]]){const a=D.a*k,L=s*l*2*(1-Math.abs(D.b)*.12),px=x+o*s*.4+Math.sin(a)*L,py=y+Math.cos(a)*L-D.b*s*.5;X.beginPath();X.moveTo(x,y);X.lineTo(px,py-s*.4);X.lineWidth=2;X.strokeStyle='#f6ead7';X.stroke();
    X.save();X.translate(px,py);X.rotate(-a+o*.5);rr(-s*.5,-s*.5,s,s,s*.2,'#f6ead7');rr(-s*.5,s*.28,s,s*.22,s*.1,'#d8c8a8');X.fillStyle='#d8283a';for(const[u,v]of o<0?[[-.24,-.24],[.24,.24],[0,0]]:[[-.24,-.24],[.24,.24],[-.24,.24],[.24,-.24]]){X.beginPath();X.arc(u*s,v*s,s*.1,0,TAU);X.fill()}X.restore()}}
function marker(p,name,col,off=0){
  const w=Gfx.vw,h=Gfx.vh,c=Gfx.cam,q=rel(p),x=dot(c.r,q),y=dot(c.u,q),z=dot(c.f,q),s=project(V(p.x,p.y+off,p.z)),mx=62,t=G.cam===2?110:h<520?150:h>w?235:205,b=G.cam===2?dashH()+30:h*.24;let sx,sy,out=!s||s.x<mx||s.x>w-mx||s.y<t||s.y>h-b;
  if(out){const l=Math.hypot(x,y)||1,k=Math.min((w/2-mx)/Math.abs(x/l||1e-6),(h/2-Math.max(t,b))/Math.abs(y/l||1e-6));sx=w/2+x/l*k;sy=h/2-y/l*k+(t-b)/4;X.save();X.translate(sx,sy);X.rotate(Math.atan2(-y,x));X.beginPath();X.moveTo(15,0);X.lineTo(-7,-10);X.lineTo(-3,0);X.lineTo(-7,10);X.closePath();X.fillStyle=col;X.fill();X.lineWidth=2;X.strokeStyle='#120a1c';X.stroke();X.restore();text(name,sx,sy+27,13,col,'center')}
  else{X.beginPath();X.moveTo(s.x,s.y-8);X.lineTo(s.x+8,s.y);X.lineTo(s.x,s.y+8);X.lineTo(s.x-8,s.y);X.closePath();X.lineWidth=2.5;X.strokeStyle=col;X.stroke();text(name,s.x,s.y-14,13,col,'center')}}
function drawHud(){
  const w=Gfx.vw,h=Gfx.vh;X.setTransform(Gfx.hk,0,0,Gfx.hk,0,0);X.clearRect(0,0,w,h);if(G.mode!=='play'||P.mode==='docked')return;
  const sm=Math.min(w,h)<520,pad=12,top=8+(sm?0:4),cock=G.camW[2]>.6,D=dashH();
  // sights
  if(P.mode==='fly'){
    if(G.cam===0){const s=project(P.p);if(s&&Gfx.cam.clip){X.beginPath();X.arc(s.x,s.y,24,0,TAU);X.lineWidth=2;X.strokeStyle='#ffffff90';X.stroke()}}
    for(const d of[90,240]){const s=project(at(P.p,P.b,0,G.cam===2?1:0,-d));if(s){const r=d<100?15:8;X.lineWidth=2.5;X.strokeStyle=P.lock?'#ff4a35':G.hitT>0?'#fff':'#6fe7d2';X.beginPath();for(let i=0;i<4;i++){const a=i*TAU/4+.35;X.moveTo(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r);X.arc(s.x,s.y,r,a,a+.87)}X.stroke()}}
    const e=G.aim;if(e&&!e.dead){const s=project(e.p),l=far(e.p),R=cannonSpeed()*cannonLife();if(s){const r=clamp(e.r/s.d*h*1.1,13,90),c=e.kind==='rock'?'#ffcf3f':'#ff4d6a';X.strokeStyle=c;X.lineWidth=3;for(const a of[-1,1])for(const b of[-1,1]){X.beginPath();X.moveTo(s.x+a*r,s.y+b*r*.5);X.lineTo(s.x+a*r,s.y+b*r);X.lineTo(s.x+a*r*.5,s.y+b*r);X.stroke()}
      rr(s.x-r,s.y+r+6,r*2,5,2,'#160d22c0');rr(s.x-r,s.y+r+6,r*2*clamp(1-l/R,.04,1),5,2,c)}}
    if(G.up.missiles&&P.misT<=0){let n=0;for(const e of G.near){if(n>=4||e.dead||e===G.aim||e.kind==='rock')continue;const s=project(e.p);if(!s||s.d>480||Math.hypot(s.x-w/2,s.y-h/2)>h*.4)continue;n++;X.strokeStyle='#c79bff';X.lineWidth=2;X.beginPath();X.arc(s.x,s.y,11,0,TAU);X.stroke()}}
    marker(STN,'Station','#6fe7d2',45);const q=padJob();if(q)marker(Z.pads[q.pad],'Pad '+(q.pad+1),'#ffcf3f',10);
  }
  if(G.pop){const s=project(G.pop.p);if(s){X.globalAlpha=clamp(G.pop.t*2,0,1);text(G.pop.s,s.x,s.y-20-(1-G.pop.t)*30,24,'#ffcf3f','center',900);X.globalAlpha=1}}
  if(cock){cockpitFrame(w,h);X.globalAlpha=clamp((G.camW[2]-.6)/.4,0,1);X.setTransform(1,0,0,1,0,0);X.drawImage(frame,0,0);X.setTransform(Gfx.hk,0,0,Gfx.hk,0,0);
    const u=Math.min(D*.66,w/5.5),cy=h-u*.62,g=u*1.05,x0=w/2;dice(w*.5-Math.min(w*.2,220),14,sm?22:34);
    face.draw(X,x0-g*2-u*.5,cy-u*.5,u);X.lineWidth=3;X.strokeStyle='#d9dde8';X.strokeRect(x0-g*2-u*.5,cy-u*.5,u,u);
    dial(x0-g,cy,u*.46,P.speed,140,'SPEED',P.speed|0);horizon(x0,cy,u*.46);dial(x0+g,cy,u*.46,P.p.y,420,'HEIGHT',Math.max(0,P.p.y-4)|0);radar(x0+g*2,cy,u*.47);
    const by=h-D+Math.min(20,D*.1),bh=Math.max(10,D*.09);heatBar(x0-g*1.4,by,g*2.8,bh);hullBar(x0-g*2.5,by,g*1,bh);
    const e=G.aim;rr(x0+g*1.5,by,g,bh,3,'#160d22d0');if(e)rr(x0+g*1.5+2,by+2,(g-4)*clamp(1-far(e.p)/(cannonSpeed()*cannonLife()),.03,1),bh-4,2,'#ff4d6a');X.globalAlpha=1;
  }else{
    const s=sm?78:104;face.draw(X,pad,top,s);hullBar(pad,top+s+5,s,13);const r=sm?42:56;radar(w-pad-r,top+r+(sm?46:54),r);
    const gw=Math.min(250,w*.5),by=h-30;heatBar(w/2-gw/2,by,gw,17);text(P.speed|0,w/2-gw/2-12,by+17,24,P.boosting?'#ff8a3c':'#f6ead7','right',900);text('Speed',w/2-gw/2-12,by-5,13,'#c3b3d6','right');text(Math.max(0,P.p.y-4)|0,w/2+gw/2+12,by+17,24,'#f6ead7','left',900);text('Height',w/2+gw/2+12,by-5,13,'#c3b3d6');text(P.lock?'Overheated':'Heat',w/2,by-6,13,P.lock?'#ff4a35':'#c3b3d6','center');
  }
  compass(w/2,top,Math.min(240,w*.36));
  text(G.score.toLocaleString('en'),w-pad,top+(sm?24:30),sm?26:34,'#ffcf3f','right',900);text((G.mult>1?'×'+G.mult+'   ':'')+'Best '+G.high.toLocaleString('en'),w-pad,top+(sm?39:47),13,G.mult>1?'#ff8a3c':'#c3b3d6','right');
  let y=cock?top+18:top+(sm?78:104)+38;text('Scrap '+G.scrap+(G.ingots?'   Ingots '+G.ingots:''),cock?pad+w*.09:pad,y,16);y+=19;if(G.shards){text('Core shards '+G.shards,cock?pad+w*.09:pad,y,14,'#7dffe6');y+=18}
  for(const q of G.quests){const d=q.have>=q.need;text((d?'✓ ':'')+(d?'Paid at the station':q.name+(q.need>1?`  ${q.have}/${q.need}`:'')),cock?pad+w*.09:pad,y,sm?12:14,d?'#6fe7d2':'#ffe9a0');y+=17}
  if(G.up.missiles&&!cock){const f=1-P.misT/(P.misMax||1);text(P.misT>0?'Missiles loading':'Missiles ready',w-pad,top+(sm?150:186),13,P.misT>0?'#c3b3d6':'#c79bff','right');if(P.misT>0){rr(w-pad-90,top+(sm?156:192),90,5,2,'#160d22c0');rr(w-pad-90,top+(sm?156:192),90*f,5,2,'#c79bff')}}
  if(G.msgT>0){X.globalAlpha=clamp(G.msgT*2,0,1);const z=clamp(w*.038,16,27);X.font=`800 ${z}px ${F}`;const words=G.msg.split(' '),lines=[''];for(const q of words){const t=lines[lines.length-1]+q+' ';if(X.measureText(t).width>w*.62&&lines[lines.length-1])lines.push(q+' ');else lines[lines.length-1]=t}lines.forEach((l,i)=>text(l.trim(),w/2,h*.25+i*z*1.15,z,'#fff3d6','center'));X.globalAlpha=1}
}
// ---------- screens
const $=i=>document.getElementById(i);let tab='jobs';
const purse=()=>`<div class="purse"><span>${G.credits} credits</span><span>${G.scrap} scrap</span><span>${G.ingots} ingots</span><span style="color:#7dffe6">${G.shards} core shard${G.shards===1?'':'s'}</span></div>`;
function openDock(){for(const k in G.price)G.price[k]={scrap:()=>rnd(4,8)|0,ingot:()=>rnd(36,62)|0,shard:()=>rnd(120,190)|0}[k]();if(!G.offers.length||G.offerT!==G.visits){offers();G.offerT=G.visits=(G.visits||0)+1}tab=G.quests.some(q=>q.have>=q.need)||!G.scrap?'jobs':'trade';$('dock').classList.remove('gone');document.body.classList.remove('play');drawDock();$('dockp').scrollTop=0}
function drawDock(){
  const row=(t,s,b,act,off)=>`<div class="row"><div><b>${t}</b><small>${s}</small></div>${b?`<button data-a="${act}" ${off?'disabled':''}>${b}</button>`:''}</div>`;let r='';
  if(tab==='trade')r=row('Scrap',`${G.price.scrap} credits each today`,G.scrap?`Sell for ${G.scrap*G.price.scrap}`:'None','sell-scrap',!G.scrap)+row('Refined ingots',`${G.price.ingot} each. Found in hanging crane loads and storage tanks.`,G.ingots?`Sell for ${G.ingots*G.price.ingot}`:'None','sell-ingot',!G.ingots)+row('Core shard',`${G.price.shard} each, but upgrades need them.`,G.shards?`Sell one`:'None','sell-shard',!G.shards)+row('Buy an ingot','Ingots count towards ingot jobs.',`Pay ${Math.round(G.price.ingot*1.3)}`,'buy-ingot',G.credits<Math.round(G.price.ingot*1.3));
  if(tab==='shop')for(const k in UP){const u=UP[k],l=G.up[k];if(l>=u.max)r+=row(u.name,'Fully upgraded.','','');else{const[c,s]=u.cost[l];r+=row(u.name+(l?` ${l+1}`:''),u.text[l]+(s?` Needs ${s} core shard${s>1?'s':''}.`:''),`${c} credits`,'up-'+k,G.credits<c||G.shards<s)}}
  if(tab==='jobs'){G.quests.forEach((q,i)=>{const d=q.have>=q.need;r+=row(q.name,d?'Done. Your pay is ready.':`${q.have} of ${q.need} so far`,d?`Collect ${q.pay}`:'Drop job',(d?'turn-':'quit-')+i)});G.offers.forEach((q,i)=>r+=row(q.name,`Pays ${q.pay} credits and ${q.pts} points`,G.quests.length>2?'3 jobs max':'Take job','take-'+i,G.quests.length>2))}
  $('dockp').innerHTML=`<h2>FFL1 Station</h2><p>Hull patched up, no charge. Scrap you haven’t sold is lost if you crash for good.</p>${purse()}<div class="tabs">${[['jobs','Jobs'],['trade','Trade'],['shop','Upgrades']].map(([k,n])=>`<button data-a="tab-${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${r}<button class="go" data-a="leave">Launch</button>`;
}
function dockAct(a){
  if(P.mode!=='docked')return;const[k,v]=a.split('-');let s='click';
  if(k==='tab')tab=v;
  if(k==='sell'){if(v==='scrap'&&G.scrap){G.credits+=G.scrap*G.price.scrap;points(G.scrap*2);G.scrap=0;s='buy'}if(v==='ingot'&&G.ingots){G.credits+=G.ingots*G.price.ingot;quest('ingot',G.ingots);points(G.ingots*20);G.ingots=0;s='buy'}if(v==='shard'&&G.shards){G.shards--;G.credits+=G.price.shard;s='buy'}}
  if(k==='buy'){const c=Math.round(G.price.ingot*1.3);if(G.credits>=c){G.credits-=c;G.ingots++;s='buy'}else s='no'}
  if(k==='up'){const u=UP[v],l=G.up[v];if(u&&l<u.max&&G.credits>=u.cost[l][0]&&G.shards>=u.cost[l][1]){G.credits-=u.cost[l][0];G.shards-=u.cost[l][1];G.up[v]++;setHull();P.hull=P.maxHull;$('bMis').classList.toggle('hide',!G.up.missiles);s='buy'}else s='no'}
  if(k==='take'&&G.offers[v]&&G.quests.length<3){G.quests.push(G.offers.splice(v,1)[0])}
  if(k==='quit')G.quests.splice(v,1);
  if(k==='turn'){const q=G.quests[v];if(q&&q.have>=q.need){G.credits+=q.pay;points(q.pts);G.quests.splice(v,1);s='shard'}}
  sfx(s);save();if(k==='leave'){$('dock').classList.add('gone');document.body.classList.add('play');undock();return}drawDock();
}
function openDead(){$('deadp').innerHTML=`<h2>${G.best?'New high score':'Ship lost'}</h2><div class="big">${G.score.toLocaleString('en')}</div><p>Best ${G.high.toLocaleString('en')}. ${G.lost?`${G.lost} scrap went down with the ship. `:''}Your upgrades are safe.</p><button class="go" data-a="again">Fly again</button>`;$('dead').classList.remove('gone');document.body.classList.remove('play')}
function again(){if(!G.deadUI)return;G.deadUI=0;$('dead').classList.add('gone');document.body.classList.add('play');respawn();sfx('boost')}
