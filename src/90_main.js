const Key={},Ptr={l:0,r:0,down:0,held:false,touch:null,tap:0};let isTouch=false;
const poses=[{},{},{}];const Cam={yaw:0,pitch:0,dist:23};
function setCam(i){G.cam=i;if(isTouch)padsUp()}
const padsUp=()=>{$('pads').style.transform=G.cam===2?`translateY(${-Math.max(0,dashH()-84)}px)`:''};
function roll(){if(P.mode==='fly'&&P.rollT<=0&&G.mode==='play'){P.rollT=.62;P.rollDir=(P.steerX||rnd(-1,1))>=0?1:-1;face.event('roll',.62);sfx('roll');G.swing=(G.swing||0)+P.rollDir*4}}
function dockKey(){if(P.mode==='fly'&&G.sd<430)dockPull();else if(P.mode==='docked')dockAct('leave')}
function start(){if(G.mode!=='title'||!Z)return;G.mode='play';P.inv=3;P.hull=P.maxHull;$('title').classList.add('gone');document.body.classList.add('play');document.activeElement&&document.activeElement.blur();say(G.high?'Shoot debris, grab scrap, sell it at the station.':'Shoot debris, grab the scrap, sell it at the station.',5);sfx('boost');if(isTouch)$('pads').style.display='block'}
function camera(dt){
  const b=P.vb||P.b,want=[0,0,0];want[G.cam]=1;const sp=G.low?14:5.5;for(let i=0;i<3;i++)G.camW[i]=damp(G.camW[i],want[i],sp,dt);
  let sum=G.camW[0]+G.camW[1]+G.camW[2];const cam=Gfx.cam;cam.ship=P.mode==='dead'||P.mode==='docked'?null:P.p;cam.clip=0;
  if(P.mode==='docked'){const a=.95+Math.sin(G.t*.11)*.35,wide=Gfx.vw>800,s=delta(P.p,STN),c=V(P.p.x+s.x,STN.y+8,P.p.z+s.z),o=wide?48:0,q=V(c.x+Math.sin(a)*135,c.y+34,c.z+Math.cos(a)*135),f=norm(V(c.x-q.x,c.y-q.y,c.z-q.z)),B=lookBasis(f);cam.p=V(q.x-B.r.x*o,q.y,q.z-B.r.z*o);Object.assign(cam,B);cam.fov=1.05;return}
  // 1 overhead, north up
  const A=poses[0];A.f=V(0,-1,0);A.u=V(0,0,-1);A.p=V(P.p.x+P.v.x*.28,P.p.y+128,P.p.z+P.v.z*.28);A.fov=1.0;
  // 2 behind the ship
  Cam.yaw+=wa(P.yaw-Cam.yaw)*(1-Math.exp(-5.2*dt));Cam.pitch=damp(Cam.pitch,P.pitch,4.2,dt);const orbit=G.mode==='title'?Math.sin(G.t*.13)*1.1+.5:P.mode==='dead'?P.deadT*.25:0,C=poses[1];
  C.f=dirOf(Cam.yaw+orbit,Cam.pitch*.86-.13);const cb=lookBasis(C.f),far=(G.mode==='title'?25:22)+(P.boosting?3.5:0)+(P.mode==='dead'?16:0)+(Gfx.vh>Gfx.vw?11:0);Cam.dist=damp(Cam.dist,far,4,dt);
  const focus=V(P.p.x+cb.u.x*5.2,P.p.y+cb.u.y*5.2,P.p.z+cb.u.z*5.2),back=V(-C.f.x,-C.f.y,-C.f.z),h=raycast(focus,back,Cam.dist+1.5),d=h?Math.max(3,h.t-1.6):Cam.dist;C.p=V(focus.x+back.x*d,focus.y+back.y*d,focus.z+back.z*d);pushOut(C.p,1);
  C.u=norm(V(cb.u.x+cb.r.x*Math.sin(P.bank)*.22,cb.u.y+cb.r.y*Math.sin(P.bank)*.22,cb.u.z+cb.r.z*Math.sin(P.bank)*.22));C.fov=1.13+(P.boosting&&!G.low?.16:0);
  // 3 in the seat
  const K=poses[2];K.p=at(P.p,b,0,3.75,1.5);K.f=b.f;K.u=b.u;K.fov=1.2+(P.boosting&&!G.low?.12:0);
  let p=V(),f=V(),u=V(),fv=0;for(let i=0;i<3;i++){const w=G.camW[i]/sum,q=poses[i];if(w<.002)continue;p=V(p.x+q.p.x*w,p.y+q.p.y*w,p.z+q.p.z*w);f=V(f.x+q.f.x*w,f.y+q.f.y*w,f.z+q.f.z*w);u=V(u.x+q.u.x*w,u.y+q.u.y*w,u.z+q.u.z*w);fv+=q.fov*w}
  if(vlen(f)<.05)f=P.b.f;f=norm(f);let r=norm(cross(f,u));u=cross(r,f);cam.fovS=damp(cam.fovS||fv,fv,6,dt);cam.fov=cam.fovS*(Gfx.vh>Gfx.vw?1.12:1);
  if(G.shake>0&&!G.low){const s=G.shake*G.shake*1.6;p=V(p.x+rnd(-s,s),p.y+rnd(-s,s),p.z+rnd(-s,s))}
  cam.p=p;cam.f=f;cam.r=r;cam.u=u;
  if(G.camW[0]/sum>.9&&P.p.y<Z.top&&raycast(V(P.p.x,P.p.y+4,P.p.z),V(0,1,0),110))cam.clip=P.p.y+8; // look through a roof
}
const ID={r:V(1),u:V(0,1),f:V(0,0,-1)},spin=(y,x)=>basis(y,x,0);
function scene(){
  const c=Gfx.cam;
  // sky: the broken world, far behind everything
  const D=3300,O=norm(V(-.5,.33,-.78)),o=V(O.x*D,O.y*D,O.z*D),R=620,tilt=basis(.5,.38,.42),T=G.low?0:G.t;
  const skyO={s:1};put(M.halo,o,tilt,R,R,R,skyO);
  for(const w of M.world){const k=w.k-1+.72*1.0,b=basis(w.ax.x*T*w.sp*3+w.ax.y*.35,w.ax.z*.4+T*w.sp,w.ax.x*.3),d=w.d,e=.72*(1.3+(w.k-1)*1.7)*R*.86,q=V(o.x+(tilt.r.x*d[0]+tilt.u.x*d[1]-tilt.f.x*d[2])*e,o.y+(tilt.r.y*d[0]+tilt.u.y*d[1]-tilt.f.y*d[2])*e,o.z+(tilt.r.z*d[0]+tilt.u.z*d[1]-tilt.f.z*d[2])*e);const B=basis(.5+b.f.x*.25,.38+b.f.y*.25,.42);put(w.m,q,B,R*.86,R*.86,R*.86,skyO)}
  // station
  draw(M.hub,STN,ID);draw(M.wheel,V(STN.x,STN.y+31,STN.z),basis(G.t*.07,0,0));
  for(const r of G.rocks)draw(r.m,r.p,spin(r.y,r.x),r.r,{w:(r.fl||0)*.5});
  for(const m of G.mines)draw(M.mine,m.p,basis(m.ph+G.t*.4,G.t*.3,0),1,{w:m.fuse>0?.6*(G.t*14%2|0):0,e:G.t%1.2<.15?.8:0});
  for(const e of G.turrets)draw(M.turret,V(e.p.x,e.p.y-1.8,e.p.z),basis(e.yaw,e.pitch*.5,0),1,{w:(e.fl||0)*.6});
  for(const e of G.fighters)draw(M.fighter,e.p,basis(e.yaw,e.pitch,e.bank),1.15,{w:(e.fl||0)*.6});
  for(const o of G.loot){const b=basis(o.a,o.k==='shard'?0:.4,0);if(o.t<4&&G.t*8%2<1)continue;draw(o.k==='scrap'?M.scrap:o.k==='ingot'?M.ingot:M.shard,o.p,b,o.k==='shard'?1.7:1.35);if(o.k==='shard'&&far(o.p)<330)draw(M.beam,V(o.p.x,o.p.y-1,o.p.z),{r:V(.16),u:V(0,46),f:V(0,0,-.16)},1,{c:[.5,1,.9],a:.3,e:1})}
  const pj=padJob();if(pj){const p=Z.pads[pj.pad];draw(M.beam,V(p.x,p.y,p.z),{r:V(6),u:V(0,150),f:V(0,0,-6)},1,{c:[1,.8,.3],a:.28,e:1})}
  // arms
  for(const a of G.arms){if(far(a)>1000||!a.j.length)continue;const sd=a.side,seg=(m,p,q)=>{const l=delta(p,q),u=norm(l);draw(m,p,{r:sd,u,f:cross(u,sd)})};
    draw(M.armBase,V(a.x,GROUND-.5,a.z),ID);draw(M.armYoke,V(a.x,GROUND+9,a.z),{r:sd,u:V(0,1),f:cross(V(0,1),sd)});seg(M.armUpper,a.j[0],a.j[1]);seg(M.armFore,a.j[1],a.j[2]);seg(M.claw,a.j[2],a.j[3]);if(a.has)draw(a.held,V(a.j[3].x,a.j[3].y,a.j[3].z),spin(a.t*.2,0),6.5);
    for(let i=0;i<6;i++)draw(M.rock[i%4],V(a.pile.x+Math.cos(i*1.9)*6*(i?1:0),GROUND+2+(i===0?4:0),a.pile.z+Math.sin(i*1.9)*6*(i?1:0)),spin(i,i),5)}
  for(const o of G.tosses)draw(o.m,o.p,spin(o.a,o.a*.7),6.5);
  for(const o of G.falls||[]){draw(pick(M.rock),o.p,ID,1.3,{c:[1,.7,.4],e:.6});draw(M.plume,o.p,lookBasis(o.d),1,{c:[1,.8,.6]});const b=lookBasis(o.d);put(M.plume,rel(o.p),b,1.5,1.5,22,{c:[1,.6,.35],a:.7,e:1})}
  for(const o of G.parts){const k=o.t/o.l;if(o.m==='puff'){const i=Math.min(2.99,k*3),j=i|0,f=i-j,a=o.c[j],b=o.c[j+1];draw(M.puff,o.p,ID,o.s+o.g*k,{c:[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)],a:1.1-k*1.05,e:o.glow*(1-k*.7)})}
    else if(o.m==='ring'){const s=o.s+o.g*k;draw(M.ring,o.p,ID,s,{c:o.c[1],a:1-k,e:1})}
    else if(o.m==='bolt'){const p=rel(o.p),l=vlen(o.v);put(M.bolt,p,lookBasis(l>.1?o.v:V(0,1)),.5,.5,.35,{c:o.col,a:1.2-k,e:1})}
    else draw(M.frag,o.p,spin(o.a,o.x+o.a*.6),o.s,{c:o.col,a:k>.75?(1-k)*4:1.1})}
  for(const d of G.decals){const u=d.n,r=norm(cross(u,Math.abs(u.x)>.8?V(0,1,0):V(1,0,0))),hot=clamp(1-d.t*.9,0,1);draw(M.decal,d.p,{r,u,f:cross(u,r)},d.s,{c:[.13+hot*.9,.08+hot*.4,.12+hot*.05],e:.3+hot*.7})}
  for(const b of G.bolts){const p=rel(b.p);if(vlen(p)<900)put(M.bolt,p,lookBasis(b.d),b.mine?1:1.7,b.mine?1:1.7,b.mine?1.1:.75,{c:b.c,e:1})}
  for(const m of G.missiles){const b=lookBasis(m.d);draw(M.missile,m.p,b,1.1);draw(M.plume,at(m.p,b,0,0,1.3),b,.5+rnd(.2))}
  if(P.mode==='dead'||P.mode==='docked')return;
  const b=P.vb||P.b,seat=G.camW[2]>.85,w=P.inv>0&&P.inv<.35?.5:0,opt={w};if(P.inv>.8&&G.mode==='play'&&G.t*10%2<1&&!seat)opt.w=.35;
  draw(M.ship,P.p,b,1,opt);if(!seat)draw(M.driver,P.p,b,1);draw(G.up.cannons?M.gunsLong:M.guns,P.p,b,1,{w:P.lock?.0:0,c:P.lock?[2.4,.7,.5]:undefined,e:P.lock?.5:0});if(G.up.hull)draw(M.armor,P.p,b);if(G.up.missiles)draw(M.racks,P.p,b);
  const j=.12+P.jaw*.62,jb={r:b.r,u:V(b.u.x*Math.cos(j)+b.f.x*Math.sin(j),b.u.y*Math.cos(j)+b.f.y*Math.sin(j),b.u.z*Math.cos(j)+b.f.z*Math.sin(j)),f:V(b.f.x*Math.cos(j)-b.u.x*Math.sin(j),b.f.y*Math.cos(j)-b.u.y*Math.sin(j),b.f.z*Math.cos(j)-b.u.z*Math.sin(j))};draw(M.jaw,at(P.p,b,0,.05,-5.3),jb,1,opt);
  const l=(P.boosting?11:2.2+P.speed*.03)*rnd(.85,1.15);for(const[x,s,z]of[[-2.75,1.1,6.9],[2.65,.9,6.7]])put(M.plume,rel(at(P.p,b,x,.1,z)),b,s,s,l,{a:1,e:1,c:P.boosting?[1,.95,.9]:[1,.8,.7]});
  if(P.boosting)for(const s of[-1,1])for(let i=0;i<4;i++)put(M.plume,rel(at(P.p,b,s*1.75,2.25,-3.55+i*.68)),{r:b.f,u:cross(b.f,b.r),f:norm(V(-b.r.x*s*.6-b.u.x*.6+b.f.x*.6,-b.r.y*s*.6-b.u.y*.6+b.f.y*.6,-b.r.z*s*.6-b.u.z*.6+b.f.z*.6))},.2,.2,rnd(.5,1.1),{e:1});
  if(P.muz>0)for(const s of[-1,1])draw(M.puff,at(P.p,b,s*2.35,-.35,G.up.cannons?-9.1:-6.4),b,rnd(.5,.9),{c:[1,.9,.5],e:1});
  if(G.up.drone&&P.drOn){const f=P.drE&&!P.drE.dead&&P.drD?lookBasis(P.drD):b;draw(M.drone,P.dr,f,1.15)}
}
// ---------- input
function input(){
  if(!Ptr.touch&&Ptr.seen){const w=Gfx.vw,h=Gfx.vh,s=Math.min(w,h)*.42,dz=v=>{const a=Math.abs(v);return a<.05?0:Math.sign(v)*Math.pow(Math.min(1,(a-.05)/.95),1.35)};In.x=dz(clamp((Ptr.x-w/2)/s,-1,1));In.y=dz(clamp((h/2-Ptr.y)/s,-1,1))}
  const kx=(Key.ArrowRight?1:0)-(Key.ArrowLeft?1:0),ky=(Key.ArrowUp?1:0)-(Key.ArrowDown?1:0);if(kx||ky||Ptr.keys){In.x=kx;In.y=ky;Ptr.keys=true}
  if(Key.KeyW)P.throttle=Math.min(1,P.throttle+.02);if(Key.KeyS)P.throttle=Math.max(0,P.throttle-.02);
  if(Ptr.l&&performance.now()-Ptr.down>170)Ptr.held=true;
  In.boost=!!(Ptr.l&&Ptr.held||Key.ShiftLeft||Key.ShiftRight||Ptr.boost);In.fire=!!(Ptr.r||Key.KeyF||Ptr.guns);
}
function bind(){
  const btn=e=>{Ptr.r=e.buttons&2;const l=e.buttons&1;if(l&&!Ptr.l){Ptr.down=performance.now();Ptr.held=false}if(!l&&Ptr.l&&!Ptr.held)roll();Ptr.l=l};
  view.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){if(!isTouch){isTouch=true;if(G.mode==='play')$('pads').style.display='block';padsUp()}if(Ptr.touch===null||Ptr.touch===undefined||!Ptr.touch){Ptr.touch={id:e.pointerId,x:e.clientX,y:e.clientY};Ptr.seen=false;const t=performance.now();if(t-Ptr.tap<300)roll();Ptr.tap=t}}else{Ptr.seen=true;Ptr.keys=false;Ptr.x=e.clientX;Ptr.y=e.clientY;if(e.button===1){e.preventDefault();In.missile=true}btn(e)}});
  addEventListener('pointermove',e=>{if(e.pointerType==='touch'){const t=Ptr.touch;if(t&&t.id===e.pointerId){const r=Math.min(80,Gfx.vw*.2);let x=(e.clientX-t.x)/r,y=(t.y-e.clientY)/r;if(Math.abs(x)>1.25)t.x=e.clientX-Math.sign(x)*r*1.25;if(Math.abs(y)>1.25)t.y=e.clientY+Math.sign(y)*r*1.25;In.x=clamp(x,-1,1);In.y=clamp(y,-1,1)}}else{Ptr.seen=true;if(Math.abs(e.movementX)+Math.abs(e.movementY)>0)Ptr.keys=false;Ptr.x=e.clientX;Ptr.y=e.clientY;if(e.target===view)btn(e)}});
  const up=e=>{if(e.pointerType==='touch'){if(Ptr.touch&&Ptr.touch.id===e.pointerId){Ptr.touch=null;In.x=In.y=0}}else btn(e)};addEventListener('pointerup',up);addEventListener('pointercancel',e=>{up(e);Ptr.l=Ptr.r=0});
  document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){Ptr.seen=false;In.x=In.y=0;Ptr.l=Ptr.r=0}});
  addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',()=>{for(const k in Key)Key[k]=0;Ptr.l=Ptr.r=Ptr.boost=Ptr.guns=0});for(const n of['touchmove','gesturestart'])view.addEventListener(n,e=>e.preventDefault(),{passive:false});
  addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code;if(k==='KeyM'&&!e.repeat)return Snd.toggle();if(e.target.tagName==='BUTTON'&&(k==='Space'||k==='Enter'))return;if(/^(Arrow|Space)/.test(k)&&P.mode!=='docked')e.preventDefault();if(e.repeat)return;Key[k]=1;
    if(G.mode==='title'){if(k==='Enter')start();return}if(P.mode==='dead'&&k==='Enter')again();
    if(k==='Space')setCam((G.cam+1)%3);if(/^Digit[123]$/.test(k))setCam(+k[5]-1);if(k==='KeyR')roll();if(k==='KeyE')dockKey();if(k==='KeyQ')In.missile=true});
  addEventListener('keyup',e=>{Key[e.code]=0});
  const hold=(id,k)=>{const b=$(id);const on=e=>{e.preventDefault();Ptr[k]=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(q){}},off=()=>{Ptr[k]=0;b.classList.remove('on')};b.addEventListener('pointerdown',on);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off)};hold('bBoost','boost');hold('bGuns','guns');
  $('bView').addEventListener('click',()=>setCam((G.cam+1)%3));$('bDock').addEventListener('click',dockKey);$('bMis').addEventListener('pointerdown',()=>In.missile=true);
  $('mute').addEventListener('click',e=>{Snd.toggle();e.currentTarget.blur()});$('start').addEventListener('pointerdown',e=>{if(e.pointerType==='touch')isTouch=true});$('start').addEventListener('click',start);
  for(const i of['dock','dead'])$(i).addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;b.dataset.a==='again'?again():dockAct(b.dataset.a)});
  addEventListener('resize',()=>{resize();padsUp()});
}
// ---------- loop
let last=0,acc=0,slow=0,fast=0,rest=4,dockOn=null;
function frameTick(now){
  requestAnimationFrame(frameTick);const raw=(now-last)/1000;last=now;if(raw>.5||raw<=0)return;const dt=Math.min(raw,.07);
  // drop internal resolution when frames run long, and try again later
  if(raw>.0225){slow+=raw;fast=0}else{fast+=raw;slow=Math.max(0,slow-raw*2)}if(slow>.7&&Gfx.scale>.5){Gfx.scale=Math.max(.5,Gfx.scale-.1);slow=0;rest*=1.6;fast=0}else if(fast>rest&&Gfx.scale<1){Gfx.scale=Math.min(1,Gfx.scale+.1);fast=0}
  input();acc+=dt;while(acc>=STEP){step(STEP);acc-=STEP}
  render(dt,now);
}
function render(dt,now){
  camera(dt);scene();const d=P.mode==='dead'?clamp((P.deadT-1)*.4,0,.45):0;present(now/1000,[G.flash,P.boosting&&!G.low&&G.cam?1:0,d,0]);drawHud();Snd.engine(P.speed,P.boosting,P.mode==='docked'||P.mode==='dead'||G.mode==='title');
  const s=P.mode==='fly'&&G.mode==='play'&&G.sd<430;if(s!==dockOn){dockOn=s;$('bDock').classList.toggle('hide',!s)}
}
function boot(){
  document.documentElement.classList.toggle('reduced',G.low);matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{G.low=e.matches;document.documentElement.classList.toggle('reduced',G.low)});
  $('pick').innerHTML=PILOTS.map(p=>`<div class="pcard ${p.ready?'sel':'off'}"><canvas width="200" height="200" id="c-${p.id}"></canvas>${p.name}<br>${p.ready?'Ready':'Still to come'}</div>`).join('');
  for(const p of PILOTS){const c=$('c-'+p.id).getContext('2d');if(p.ready)new Portrait().draw(c,0,0,200,true);else{c.fillStyle=p.back;c.fillRect(0,0,200,200);c.fillStyle='#1a1028';c.beginPath();
    if(p.id==='elf'){c.ellipse(100,112,42,54,0,0,TAU);c.moveTo(70,100);c.lineTo(8,62);c.lineTo(68,132);c.moveTo(130,100);c.lineTo(192,62);c.lineTo(132,132);c.moveTo(66,66);c.lineTo(70,24);c.lineTo(86,48);c.lineTo(100,16);c.lineTo(114,48);c.lineTo(130,24);c.lineTo(134,66)}
    if(p.id==='panda'){c.ellipse(100,112,64,58,0,0,TAU);c.moveTo(70,58);c.arc(48,58,24,0,TAU);c.moveTo(176,58);c.arc(152,58,24,0,TAU)}
    if(p.id==='hawk'){c.ellipse(96,104,50,58,0,0,TAU);c.moveTo(130,78);c.quadraticCurveTo(190,92,176,142);c.lineTo(128,124);c.moveTo(50,90);c.lineTo(18,36);c.lineTo(66,58);c.lineTo(62,14);c.lineTo(96,50);c.lineTo(112,18);c.lineTo(124,60)}c.fill();c.beginPath();c.ellipse(100,204,70,34,0,0,TAU);c.fill()}}
  $('keys').innerHTML=matchMedia('(pointer:coarse)').matches?'Drag to steer, double-tap to roll. Hold Boost and Guns together.':'Steer with the mouse. Click to roll, hold left to boost, hold right to fire.<br>Space or 1 2 3 change the view. E docks, Q fires missiles, W and S set the throttle, M is sound.';
  if(!gl){$('start').textContent='This browser has no WebGL 2';return}
  setHull();P.hull=P.maxHull;$('bMis').classList.toggle('hide',!G.up.missiles);resize();bind();
  view.addEventListener('webglcontextlost',e=>{e.preventDefault();save();setTimeout(()=>location.reload(),600)});
  try{glInit();models()}catch(e){console.error(e);$('start').textContent='Graphics failed to start';return}
  loadZone(77031,z=>{Z=z;glZone();populate();Cam.yaw=P.yaw;P.p=V(Z.TX[1],70,1480);$('start').disabled=false;$('start').textContent='Start';last=performance.now();requestAnimationFrame(frameTick)});
}
boot();
</script>
</body>
</html>
