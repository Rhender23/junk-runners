const STEP=1/60,STN={x:1080,y:292,z:470};
const UP={ // each level: price in credits, and shards needed
  missiles:{name:'Missile salvos',max:2,cost:[[300,1],[750,2]],text:['Four seekers per salvo.','Six seekers, and they reload faster.']},
  cannons:{name:'Longer cannons',max:2,cost:[[220,0],[600,1]],text:['Longer barrels: bolts fly faster and reach further.','Hotter bolts that hit harder.']},
  drone:{name:'Drone sidekick',max:2,cost:[[450,2],[900,2]],text:['Flies beside you and picks its own targets.','Fires twice as fast.']},
  hull:{name:'Stronger hull',max:2,cost:[[200,0],[550,1]],text:['Half as much hull again, and hits hurt less.','Double hull, and hits hurt much less.']}};
const G={mode:'title',t:0,score:0,high:store.get('high',0),credits:store.get('credits',0),shards:store.get('shards',0),up:Object.assign({missiles:0,cannons:0,drone:0,hull:0},store.get('up',{})),
  scrap:0,ingots:0,chain:0,mult:1,chainT:0,quests:store.get('quests',[]),offers:[],price:{scrap:5,ingot:45,shard:150},cam:1,camW:[0,1,0],msg:'',msgT:0,shake:0,flash:0,
  bolts:[],missiles:[],rocks:[],mines:[],turrets:[],fighters:[],loot:[],parts:[],decals:[],tosses:[],arms:[],timers:[],near:[],low:matchMedia('(prefers-reduced-motion: reduce)').matches};
const P={p:V(250,30,1500),yaw:0,pitch:0,bank:0,speed:60,throttle:.5,steerX:0,steerY:0,mode:'fly',hull:100,maxHull:100,heat:0,lock:false,cool:0,gunT:0,misT:0,rollT:0,rollDir:1,inv:0,noDock:0,boosting:false,b:basis(0,0,0),vb:basis(0,0,0),v:V(),yr:0,pr:0,jaw:0,stuck:0,dr:V(),drT:0};
const In={x:0,y:0,boost:false,fire:false,missile:false};
const face=new Portrait();
const cannonSpeed=()=>[430,560,600][G.up.cannons],cannonLife=()=>[.75,.95,1.05][G.up.cannons],cannonHit=()=>[1,1,1.8][G.up.cannons];
const say=(s,t=3.5)=>{G.msg=s;G.msgT=t};
const save=()=>{for(const k of['credits','shards','up','quests'])store.set(k,G[k]);if(G.score>G.high){G.high=G.score;store.set('high',G.high)}};
const setHull=()=>{P.maxHull=[100,150,200][G.up.hull]};
const far=p=>vlen(delta(P.p,p));
const later=(t,f)=>G.timers.push({t,f});

function populate(){
  for(let i=0;i<130;i++)addRock(rnd(W),rnd(85,310),rnd(W),rnd()<.25?rnd(8,13):rnd(3.2,7));
  G.mines=Z.mines.map(m=>({kind:'mine',p:V(m.x,m.y,m.z),r:3,hp:1,base:m.y,ph:rnd(TAU),fuse:0}));
  G.turrets=Z.turrets.map(m=>({kind:'turret',p:V(m.x,m.y+1.8,m.z),r:4.2,hp:4,yaw:rnd(TAU),pitch:0,cd:rnd(2),burst:0,see:0}));
  G.arms=Z.arms.map((a,i)=>({...a,t:i*1.7,yaw:0,held:pick(M.rock),j:[]}));
  for(let i=0;i<12;i++)placeShard();
}
function addRock(x,y,z,r,v){const o={kind:'rock',p:V(x,y,z),r,hp:Math.max(1,Math.round(r*.6)),m:pick(M.rock),v:v||V(rnd(-3,3),0,rnd(-3,3)),y:rnd(TAU),x:rnd(TAU),s:rnd(-.6,.6),fl:0};G.rocks.push(o);return o}
// shards wait in the tunnels and trenches, where getting them takes some flying
function placeShard(){const a=rnd()<.5,t=pick(a?Z.TZ:Z.TX),l=rnd(W);for(let k=0;k<20;k++){const q=V(a?l+k*7:t+rnd(-9,9),rnd(12,36),a?t+rnd(-9,9):l+k*7),c=V(q.x,q.y,q.z);if(!pushOut(c,5)){G.loot.push({k:'shard',p:q,v:V(),t:1e9,a:0});return}}}

// ---------- effects
const add=(o)=>{if(G.parts.length<330)G.parts.push(o)};
const cols={fire:[[1,.95,.7],[1,.65,.2],[.95,.3,.08],[.28,.16,.24]],teal:[[.9,1,.95],[.4,1,.85],[.15,.6,.6],[.1,.2,.3]],pink:[[1,.9,.95],[1,.4,.6],[.7,.15,.4],[.25,.1,.25]]};
function burst(p,s,kind='fire',n=1){
  const c=cols[kind],k=Math.min(9,Math.ceil((3+s*.5)*n));
  for(let i=0;i<k;i++)add({m:'puff',p:V(p.x+rnd(-s,s)*.35,p.y+rnd(-s,s)*.35,p.z+rnd(-s,s)*.35),v:V(rnd(-s,s),rnd(-s*.4,s*1.3),rnd(-s,s)),s:s*rnd(.3,.6),g:s*rnd(.5,1.1),t:0,l:rnd(.45,.95),c,glow:1});
  if(s>4)add({m:'ring',p:V(p.x,p.y,p.z),v:V(),s:s*.5,g:s*6,t:0,l:.45,c,glow:1,flat:1});
  Gfx.lights.push({p:V(p.x,p.y,p.z),r:s*14,i:1.6,c:kind==='fire'?[1,.55,.2]:kind==='teal'?[.3,1,.85]:[1,.35,.6],d:.55,t:0});
}
function frags(p,n,s,col,v=V()){for(let i=0;i<n;i++)add({m:'frag',p:V(p.x,p.y,p.z),v:V(v.x*.5+rnd(-1,1)*s*5,v.y*.3+rnd(-.3,1.2)*s*5,v.z*.5+rnd(-1,1)*s*5),s:s*rnd(.25,.7),g:0,t:0,l:rnd(1.2,2.8),col:Array.isArray(col[0])?pick(col):col,ph:1,a:rnd(TAU),w:rnd(-9,9),x:rnd(TAU)})}
function sparks(p,n){for(let i=0;i<5;i++)add({m:'bolt',p:V(p.x,p.y,p.z),v:V(n.x*22+rnd(-20,20),n.y*22+rnd(-20,20),n.z*22+rnd(-20,20)),s:.22,g:0,t:0,l:rnd(.15,.4),col:[1,.8,.35],glow:1,along:1})}
function scorch(h,p){if(!h||!h.n)return;G.decals.push({p:V(p.x+h.n.x*.06,p.y+h.n.y*.06,p.z+h.n.z*.06),n:h.n,s:rnd(1.3,2.4),t:0,a:rnd(TAU)});if(G.decals.length>90)G.decals.shift()}
function drop(p,k,n,v=V()){for(let i=0;i<n;i++)G.loot.push({k,p:V(p.x+rnd(-3,3),p.y+rnd(-2,3),p.z+rnd(-3,3)),v:V(v.x*.3+rnd(-14,14),rnd(2,14),v.z*.3+rnd(-14,14)),t:26,a:rnd(TAU)})}

// ---------- scoring
function points(n,p){const v=n*G.mult;if(G.mode!=='play')return;G.score+=v;if(p&&p.length!==0)G.pop={p:V(p.x,p.y,p.z),s:'+'+v,t:1}}
function chain(n=1){if(G.mode!=='play')return;G.chain+=n;G.chainT=5;const m=Math.min(5,1+Math.floor(G.chain/4));if(m>G.mult){G.mult=m;say('Chain ×'+m+': points and scrap ×'+m,2)}}
function breakChain(){if(G.mult>1)say('Crash! Chain lost',2);G.chain=0;G.mult=1}
function quest(ev,n=1){let ch=false;for(const q of G.quests)if(q.ev===ev&&q.have<q.need){q.have=Math.min(q.need,q.have+n);ch=true;if(q.have>=q.need){say('Job done: '+q.name+'. Collect your pay at the station.',5);sfx('buy')}}if(ch)store.set('quests',G.quests)}

function kill(e,byP){
  e.dead=true;const d=far(e.p);
  const pay=(pts,ev)=>{if(!byP)return;points(pts,e.p);chain();quest(ev);if(d<260)face.event('kill',.7)};
  if(e.kind==='rock'){
    burst(e.p,e.r*.8);frags(e.p,6+e.r|0,e.r*.45,[[.91,.72,.5],[.48,.36,.52],[.75,.35,.25]],e.v);sfx(e.r>6?'boom':'pop',.9,d);drop(e.p,'scrap',1+(e.r/3|0),e.v);pay(Math.round(e.r)*10,'rock');
    if(e.r>7){for(let i=0;i<3;i++)addRock(e.p.x+rnd(-4,4),e.p.y+rnd(-4,4),e.p.z+rnd(-4,4),e.r*.42,V(rnd(-16,16),rnd(-6,10),rnd(-16,16)));if(rnd()<.3)drop(e.p,'shard',1)}
    if(e.r>3)later(rnd(12,25),()=>{if(G.rocks.length<150){const a=rnd(TAU),q=rnd(560,900);addRock(P.p.x+Math.cos(a)*q,rnd(90,310),P.p.z+Math.sin(a)*q,rnd()<.25?rnd(8,13):rnd(3.2,7))}});
  }else if(e.kind==='mine'){blast(e.p,16,24,e);burst(e.p,9,'pink');sfx('boom',1,d);pay(75,'mine');later(70,()=>{e.dead=false;e.hp=1;e.fuse=0;G.mines.push(e)})}
  else if(e.kind==='turret'){burst(e.p,8);frags(e.p,12,3,[.42,.39,.5]);sfx('boom',1,d);drop(e.p,'scrap',4);pay(150,'turret');const back=()=>{if(far(e.p)<420)return later(10,back);e.dead=false;e.hp=4;G.turrets.push(e)};later(80,back)}
  else if(e.kind==='fighter'){burst(e.p,7,'pink');frags(e.p,12,2.6,[[.86,.84,.92],[.49,.3,.62]],V(e.f.x*40,0,e.f.z*40));sfx('boom',.9,d);drop(e.p,'scrap',3);pay(250,'fighter')}
}
function hurt(e,n,byP){if(e.dead)return;e.hp-=n;e.fl=1;if(e.kind==='turret')e.see=3;if(e.hp<=0)kill(e,byP);else sfx('clang',.35,far(e.p))}
function hurtBox(id,n,byP){
  const gi=Z.boxGroup[id];if(gi<0)return;const g=Z.groups[gi];if(g.gone)return;g.hp-=n;if(g.hp>0)return;
  g.gone=true;for(const b of g.boxes)boxShow(b,false);const p=V(g.x,g.y,g.z);burst(p,12);frags(p,16,4,g.type==='tank'?[[.82,.23,.17],[.86,.82,.86]]:[[.16,.4,.7],[.85,.42,.16]]);sfx('boom',1,far(p));
  drop(p,g.type==='load'?'ingot':'scrap',g.type==='load'?3:4);if(rnd()<.35)drop(p,'ingot',1);if(byP){points(120,p);chain();quest('works')}blast(p,20,20);
  const back=()=>{if(far(p)<450)return later(15,back);g.gone=false;g.hp=3;for(const b of g.boxes)boxShow(b,true)};later(90,back);
}
function blast(p,r,dmg,skip){
  for(const l of[G.rocks,G.mines,G.turrets,G.fighters])for(const e of l)if(e!==skip&&!e.dead){const d=vlen(delta(p,e.p));if(d<r+e.r){if(e.kind==='mine')later(.12,()=>!e.dead&&hurt(e,9,true));else hurt(e,3,true)}}
  const d=far(p);if(d<r)damage(dmg*(1-d/r*.6),p);
}
function damage(n,from){
  if(G.mode!=='play'||P.mode!=='fly'||P.inv>0||P.rollT>0)return;
  P.hull-=n*[1,.8,.62][G.up.hull];P.inv=.35;G.flash=Math.min(1,.45+n*.02);G.shake=Math.min(1,.35+n*.025);face.event('hit',.75);sfx('hurt');G.swing=(G.swing||0)+rnd(-3,3);
  if(P.hull<=0)die();
}
function die(){
  P.hull=0;P.mode='dead';P.deadT=0;face.event('dead',99);burst(P.p,14);burst(P.p,9);frags(P.p,34,3.4,[[.89,.33,.12],[.94,.87,.72],[.18,.56,.54],[1,.77,.12]],V(P.b.f.x*P.speed,8,P.b.f.z*P.speed));sfx('death');
  G.lost=G.scrap;G.scrap=0;G.ingots=0;G.best=G.score>G.high;save();
}
function respawn(){
  Object.assign(P,{p:V(STN.x,STN.y,STN.z+40),mode:'fly',hull:P.maxHull,heat:0,lock:false,inv:3,noDock:1,launch:3,yaw:Math.PI,pitch:0,bank:0,speed:80,rollT:0});
  G.score=0;G.chain=0;G.mult=1;G.fighters.length=0;G.bolts.length=0;face.hold=0;face.state='idle';In.boost=In.fire=false;
}

// ---------- weapons
function target(cone,range,skip=[]){
  let best=null,bs=1e9;const f=P.b.f;
  for(const e of G.near){if(e.dead||skip.includes(e))continue;const d=delta(P.p,e.p),l=vlen(d);if(l>range||l<4)continue;const a=Math.acos(clamp(dot(d,f)/l,-1,1)),lim=cone+e.r/l;if(a<lim){const s=a*3+l/range*.7-(e.kind==='rock'?0:.12);if(s<bs){bs=s;best=e}}}
  return best;
}
function fire(){
  P.gunT=.112;P.side=(P.side||0)+1;P.heat+=.19;P.cool=.28;
  const z=G.up.cannons?-8.8:-6,sp=cannonSpeed(),aim=G.aim;let goal;
  if(aim&&!aim.dead){const d=delta(P.p,aim.p),t=vlen(d)/sp,v=aim.v||V();goal=V(P.p.x+d.x+v.x*t,P.p.y+d.y+v.y*t,P.p.z+d.z+v.z*t)}else goal=at(P.p,P.b,0,0,-260);
  for(const s of[-1,1]){const m=at(P.p,P.b,s*2.35,-.35,z),d=norm(V(goal.x-m.x,goal.y-m.y,goal.z-m.z));G.bolts.push({p:m,o:at(P.p,P.b,s*2.35,-.35,-2),d,s:sp,t:cannonLife(),mine:1,h:cannonHit(),c:G.up.cannons>1?[.55,1,.9]:[1,.82,.3]})}
  P.muz=.05;P.jaw=1;sfx('gun');
  if(P.heat>=8){P.heat=8;P.lock=true;say('Guns overheated',1.6);sfx('lock')}
}
function salvo(){
  if(!G.up.missiles||P.misT>0||P.lock&&false)return;const n=[0,4,6][G.up.missiles],used=[];P.misT=[0,6,4.2][G.up.missiles];P.misMax=P.misT;
  for(let i=0;i<n;i++)later(i*.07,()=>{if(P.mode!=='fly')return;let e=target(.75,480,used);if(e)used.push(e);else if(used.length)e=used[i%used.length];const s=i%2?1:-1,p=at(P.p,P.b,s*3.7,-1,1),d=norm(V(P.b.f.x+P.b.r.x*s*.35+P.b.u.x*rnd(-.1,.3),P.b.f.y+P.b.u.y*rnd(0,.25),P.b.f.z+P.b.r.z*s*.35));G.missiles.push({p,d,s:P.speed+50,t:3.6,e,puff:0});sfx('missile')});
}
function segHit(o,d,l,c,r){const q=delta(o,c),t=clamp(dot(q,d),0,l);const x=q.x-d.x*t,y=q.y-d.y*t,z=q.z-d.z*t;return x*x+y*y+z*z<r*r?t:-1}
function armHit(p,r){for(const a of G.arms){if(!a.j.length||Math.abs(wd(p.x-a.x))>120||Math.abs(wd(p.z-a.z))>120)continue;const J=[V(a.x,GROUND,a.z),...a.j],R=[11,5,4.5,5];for(let i=0;i<J.length-1;i++){const d=delta(J[i],J[i+1]),l=vlen(d)||1,u=V(d.x/l,d.y/l,d.z/l),q=delta(J[i],p),t=clamp(dot(q,u),0,l),e=V(q.x-u.x*t,q.y-u.y*t,q.z-u.z*t),m=vlen(e);if(m<r+R[i])return{n:m>.01?V(e.x/m,e.y/m,e.z/m):V(0,1,0),d:r+R[i]-m}}}return null}
function shots(dt){
  for(const b of G.bolts){
    b.t-=dt;let l=b.s*dt,o=b.o||b.p;if(b.o){const d=delta(b.o,b.p);l+=vlen(d);b.o=null} // first step starts inside the ship so point-blank walls count
    let t=l,hit=null;const w=raycast(o,b.d,l);if(w){t=w.t;hit=w}
    if(b.mine){for(const e of G.near)if(!e.dead){const h=segHit(o,b.d,t,e.p,e.r+.7);if(h>=0&&h<t){t=h;hit=e}}}
    else if(P.mode==='fly'){const h=segHit(o,b.d,t,P.p,3);if(h>=0){if(P.rollT>0){if(!b.def){b.def=1;b.mine=1;b.d=norm(V(-b.d.x+rnd(-.3,.3),-b.d.y+.1,-b.d.z+rnd(-.3,.3)));b.p=V(P.p.x+b.d.x*5,P.p.y+b.d.y*5,P.p.z+b.d.z*5);b.t=1;b.h=1;points(20);sfx('clang');continue}}else{t=h;hit=P}}}
    const q=V(o.x+b.d.x*t,o.y+b.d.y*t,o.z+b.d.z*t);
    if(!hit&&l<20){const a=armHit(q,.4);if(a)hit={n:a.n,arm:1}}
    if(hit){b.t=0;if(hit===P)damage(9);else if(hit.kind){hurt(hit,b.h||1,b.mine);sparks(q,V(-b.d.x,-b.d.y,-b.d.z));if(b.mine)G.hitT=.12}
      else{sparks(q,hit.n);if(!hit.arm){const m=matAt(q.x,q.z);if(hit.box>=0||m!==3)scorch(hit,q);if(hit.box>=0&&b.mine)hurtBox(hit.box,b.h||1,true)}if(b.mine)sfx('clang',.25,far(q));Gfx.lights.push({p:q,r:22,i:.7,c:[1,.7,.3],d:.12,t:0})}}
    b.p=q;
  }
  G.bolts=G.bolts.filter(b=>b.t>0);
  for(const m of G.missiles){
    m.t-=dt;m.s=Math.min(m.s+190*dt,260);if(m.e&&m.e.dead)m.e=null;
    if(m.e){const d=norm(delta(m.p,m.e.p)),k=1-Math.exp(-dt*(m.t<3?7:1.5));m.d=norm(mixv(m.d,d,k))}
    const w=raycast(m.p,m.d,m.s*dt);m.p=V(m.p.x+m.d.x*m.s*dt,m.p.y+m.d.y*m.s*dt,m.p.z+m.d.z*m.s*dt);
    if((m.puff-=dt)<0){m.puff=.03;add({m:'puff',p:m.p,v:V(rnd(-1,1),rnd(-1,1),rnd(-1,1)),s:.35,g:1.8,t:0,l:.5,c:cols.fire,glow:.6})}
    let boom=m.t<=0;if(w){boom=true;scorch(w,m.p);if(w.box>=0)hurtBox(w.box,5,true)}
    for(const e of G.near)if(!e.dead&&vlen(delta(m.p,e.p))<e.r+4){boom=true;hurt(e,5,true);break}
    if(boom){m.t=0;burst(m.p,5);sfx('pop',1,far(m.p))}
  }
  G.missiles=G.missiles.filter(m=>m.t>0);
}
// ---------- everything else that moves
function foes(dt){
  const live=G.mode==='play'&&P.mode==='fly';
  for(const r of G.rocks){r.y+=r.s*dt;r.x+=r.s*.7*dt;r.fl=Math.max(0,(r.fl||0)-dt*6);r.p.x+=r.v.x*dt;r.p.y+=r.v.y*dt;r.p.z+=r.v.z*dt;if(r.r<6){r.v.x*=1-dt*.4;r.v.y*=1-dt;r.v.z*=1-dt*.4}
    if(live&&!r.dead){const d=delta(r.p,P.p),l=vlen(d);if(l<r.r*.9+2.6){const n=V(d.x/l,d.y/l,d.z/l);crash(n,16+r.r);hurt(r,4,true);r.v=V(-n.x*20,-n.y*8,-n.z*20)}}}
  for(const m of G.mines){m.p.y=m.base+Math.sin(G.t*1.2+m.ph)*1.6;m.fl=Math.max(0,(m.fl||0)-dt*6);if(!live)continue;const d=far(m.p);if(d<17&&P.rollT<=0){m.fuse+=dt;if(m.fuse*8%1<.2)sfx('warn');if(m.fuse>.38||d<6)hurt(m,9,false)}else m.fuse=Math.max(0,m.fuse-dt)}
  for(const e of G.turrets){
    e.fl=Math.max(0,(e.fl||0)-dt*6);if(!live)continue;const d=delta(e.p,P.p),l=vlen(d);if(l>300)continue;
    e.scan=(e.scan||0)-dt;if(e.scan<0){e.scan=.3;const o=V(e.p.x,e.p.y+4,e.p.z),q=norm(V(d.x,d.y-4,d.z));e.los=l<270&&!raycast(o,q,l-4)}
    const t=l/125,a=V(d.x+P.v.x*t,d.y+P.v.y*t,d.z+P.v.z*t),yw=Math.atan2(a.x,-a.z),pt=clamp(Math.atan2(a.y,Math.hypot(a.x,a.z)),-.25,1.4),dy=wa(yw-e.yaw);
    e.yaw+=clamp(dy,-1.5*dt,1.5*dt);e.pitch=damp(e.pitch,pt,3,dt);e.cd-=dt;
    if(e.los&&e.cd<0&&Math.abs(dy)<.12){const b={r:V(Math.cos(e.yaw),0,Math.sin(e.yaw)),f:dirOf(e.yaw,e.pitch)};b.u=cross(b.r,b.f);const s=e.burst%2?1:-1;G.bolts.push({p:at(V(e.p.x,e.p.y+.2,e.p.z),b,s,0,-7.5),d:b.f,s:125,t:2.6,c:[1,.3,.5]});sfx('enemy',.8,l);if(++e.burst%6===0)e.cd=rnd(1.9,3);else e.cd=.17}
  }
  // the moon answers high scores with more interceptors
  const want=live&&P.p.y<230&&P.noDock<=0&&vlen(delta(P.p,STN))>260?Math.min(6,1+Math.floor(G.score/2500)):0;G.spawnT=(G.spawnT||9)-dt;
  if(want>G.fighters.length&&G.spawnT<0){G.spawnT=rnd(5,9);const a=P.yaw+rnd(-1,1),q=rnd(380,460);G.fighters.push({kind:'fighter',p:V(P.p.x+Math.sin(a)*q,Math.max(P.p.y,95)+rnd(10,40),P.p.z-Math.cos(a)*q),r:3.6,hp:3,yaw:a+Math.PI,pitch:0,bank:0,cd:rnd(1,3),f:V(),v:V(),side:rnd(-1,1),t:0,run:0});if(!G.warned){G.warned=1;say('Interceptors! The moon defends itself',3)}}
  for(const e of G.fighters){
    e.t+=dt;e.fl=Math.max(0,(e.fl||0)-dt*6);const d=delta(e.p,P.p),l=vlen(d);if(l>800||!live&&G.mode==='play'&&P.mode!=='dead'){e.dead=true;continue}
    if(l<38)e.run=1.8;e.run-=dt;let g=e.run>0?V(-d.x+e.side*80,40,-d.z):V(d.x+Math.sin(e.t*.9)*30*e.side,d.y+6,d.z+Math.cos(e.t*.7)*30*e.side);
    let yw=Math.atan2(g.x,-g.z),pt=Math.atan2(g.y,Math.hypot(g.x,g.z));const a=raycast(e.p,dirOf(e.yaw,e.pitch-.05),75);if(a||e.p.y<height(e.p.x,e.p.z)+12)pt=1.1;
    const dy=wa(yw-e.yaw);e.yaw+=clamp(dy,-1.35*dt,1.35*dt);e.pitch=damp(e.pitch,clamp(pt,-.7,1.2),a?6:2.2,dt);e.bank=damp(e.bank,clamp(dy*1.3,-1,1),4,dt);
    e.f=dirOf(e.yaw,e.pitch);const s=l>200?98:64;e.v=V(e.f.x*s,e.f.y*s,e.f.z*s);e.p.x+=e.v.x*dt;e.p.y+=e.v.y*dt;e.p.z+=e.v.z*dt;pushOut(e.p,2.5);
    e.cd-=dt;if(live&&e.cd<0&&e.run<=0&&l<230&&dot(e.f,d)/l>.965){e.n=(e.n||0)+1;e.cd=e.n%4?.2:rnd(1.6,2.8);const q=norm(V(d.x+P.v.x*l/170+rnd(-5,5),d.y+P.v.y*l/170+rnd(-5,5),d.z+P.v.z*l/170+rnd(-5,5)));G.bolts.push({p:V(e.p.x+e.f.x*5,e.p.y+e.f.y*5,e.p.z+e.f.z*5),d:q,s:170,t:1.8,c:[1,.3,.5]});sfx('enemy',.7,l)}
  }
  for(const k of['rocks','mines','turrets','fighters'])if(G[k].some(e=>e.dead))G[k]=G[k].filter(e=>!e.dead);
  G.near=[];for(const l of[G.rocks,G.mines,G.turrets,G.fighters])for(const e of l){if(Math.abs(wd(e.p.x-P.p.x))<720&&Math.abs(wd(e.p.z-P.p.z))<720)G.near.push(e)}
}
// throwing arms: hard moves between fixed poses. [time, turn, upper, fore, claw]
const POSE=[[0,1,55,15,10],[1.1,1,80,20,-60],[2.6,0,80,-20,-90],[3.7,0,50,-62,-90],[4.3,0,50,-62,-90],[5.5,0,92,10,-90],[7,1,92,10,-90],[7.7,1,118,82,60],[8.1,1,118,82,60],[8.4,1,55,15,10],[9.6,1,55,15,10]];
function arms(dt){
  for(const a of G.arms){
    const was=a.t;a.t=(a.t+dt)%9.6;let i=0;while(POSE[i+1][0]<=a.t)i++;const p=POSE[i],q=POSE[i+1],k=ss(.08,.9,(a.t-p[0])/(q[0]-p[0])),g=n=>lerp(p[n],q[n],k)*Math.PI/180;
    const pit=Math.atan2(wd(a.pz-a.z),wd(a.px-a.x)),yw=pit+2.3*(1-lerp(p[1],q[1],k)),h=V(Math.cos(yw),0,Math.sin(yw));a.h=h;a.side=V(-h.z,0,h.x);a.pile=V(a.x+Math.cos(pit+2.3)*49,GROUND,a.z+Math.sin(pit+2.3)*49);
    const go=(o,t,l)=>V(o.x+h.x*Math.cos(t)*l,o.y+Math.sin(t)*l,o.z+h.z*Math.cos(t)*l),s=V(a.x,GROUND+18,a.z),e=go(s,g(2),46),w=go(e,g(3),41),c=go(w,g(4),14);a.j=[s,e,w,c];
    a.has=a.t>4.1&&a.t<8.3;
    if(was<8.3&&a.t>=8.3){const d=far(a);if(d<900){const T=1.75,tx=a.px+rnd(-16,16),tz=a.pz+rnd(-16,16);G.tosses.push({p:V(c.x,c.y,c.z),v:V(wd(tx-c.x)/T,(GROUND-9-c.y)/T+.5*42*T,wd(tz-c.z)/T),t:T,m:a.held,a:0});sfx('clang',.7,d)}a.held=pick(M.rock)}
  }
  for(const o of G.tosses){o.t-=dt;o.a+=dt*4;o.v.y-=42*dt;o.p.x+=o.v.x*dt;o.p.y+=o.v.y*dt;o.p.z+=o.v.z*dt;if(o.t<=0){burst(o.p,11);frags(o.p,10,3,[1,.55,.15],V(0,60,0));sfx('boom',.8,far(o.p))}}
  G.tosses=G.tosses.filter(o=>o.t>0);
  // debris rain: small pieces that burst where they land
  G.rain=(G.rain||0)-dt;if(G.rain<0){G.rain=rnd(.25,.7);const a=rnd(TAU),q=rnd(60,560),x=P.p.x+Math.cos(a)*q+P.b.f.x*150,z=P.p.z+Math.sin(a)*q+P.b.f.z*150,h=raycast(V(x+90,300,z+50),norm(V(-90,-255,-50)),420);if(h){const d=norm(V(-90,-255,-50)),T=1.3,s=h.t/T;G.falls=G.falls||[];G.falls.push({p:V(x+90,300,z+50),d,s,t:T,h})}}
  for(const o of G.falls||[]){o.t-=dt;o.p.x+=o.d.x*o.s*dt;o.p.y+=o.d.y*o.s*dt;o.p.z+=o.d.z*o.s*dt;if(o.t<=0){burst(o.p,2.6,'fire',.7);frags(o.p,3,1,[.75,.45,.35]);scorch(o.h,o.p);sfx('pop',.5,far(o.p))}}
  if(G.falls)G.falls=G.falls.filter(o=>o.t>0);
}
function drift(dt){
  for(const o of G.parts){o.t+=dt;o.p.x+=o.v.x*dt;o.p.y+=o.v.y*dt;o.p.z+=o.v.z*dt;if(o.ph){o.v.y-=26*dt;o.a+=o.w*dt;const h=height(o.p.x,o.p.z);if(o.p.y<h+.3&&o.p.y>h-6){o.p.y=h+.3;o.v.y=Math.abs(o.v.y)*.4;o.v.x*=.6;o.v.z*=.6;o.w*=.5}}else{const k=1-dt*2;o.v.x*=k;o.v.y*=k;o.v.z*=k}}
  G.parts=G.parts.filter(o=>o.t<o.l);for(const d of G.decals)d.t+=dt;
  for(const l of Gfx.lights){l.t+=dt;l.i0=l.i0||l.i;l.i=l.i0*(1-l.t/l.d)}Gfx.lights=Gfx.lights.filter(l=>l.t<l.d);
  const live=G.mode==='play'&&P.mode==='fly';
  for(const o of G.loot){
    o.t-=dt;o.a+=dt*2.6;const d=delta(o.p,P.p),l=vlen(d);
    if(o.k!=='shard'||o.t<1e8){o.v.y-=14*dt;o.v.x*=1-dt*.8;o.v.z*=1-dt*.8;const h=height(o.p.x,o.p.z)+2.4;if(o.p.y<h){o.p.y=h;o.v.y=Math.max(0,o.v.y)}}
    if(live&&l<46&&(o.k!=='shard'||l<22)){const k=(P.speed+70)*(1-l/60)/l*dt;o.p.x+=d.x*k;o.p.y+=d.y*k;o.p.z+=d.z*k}else{o.p.x+=o.v.x*dt;o.p.y+=o.v.y*dt;o.p.z+=o.v.z*dt}
    if(live&&l<7){o.t=0;if(o.k==='scrap'){G.scrap+=G.mult;points(5);quest('scrap',G.mult);sfx('get')}else if(o.k==='ingot'){G.ingots++;points(25);sfx('get');say('Refined ingot. The station pays well for these.',2.5)}else{G.shards++;save();points(200,o.p);quest('shard');sfx('shard');say('Core shard! Upgrades need these.',3);later(40,placeShard)}}
  }
  G.loot=G.loot.filter(o=>o.t>0);
}
// ---------- the ship
function crash(n,force){
  const f=P.b.f,into=-dot(f,n);
  if(into>0){let g=V(f.x+n.x*into*1.25,f.y+n.y*into*1.25,f.z+n.z*into*1.25);if(vlen(g)<.4){const s=cross(n,V(0,1,0));g=vlen(s)>.3?V(s.x*(P.steerX<0?-1:1)+n.x*.3,.5,s.z*(P.steerX<0?-1:1)+n.z*.3):V(P.b.r.x+n.x,.4,P.b.r.z+n.z)}
    g=norm(g);P.yaw=Math.atan2(g.x,-g.z);P.pitch=clamp(Math.asin(clamp(g.y,-1,1)),-1.1,1.1)}
  if(force>11&&P.inv<=0&&G.mode==='play'){const i=P.rollT;P.rollT=0;breakChain();damage(clamp(force*.24,3,20));P.inv=.7;P.rollT=i;P.speed*=.62;sfx('clang')}
}
function move(dt){
  P.v=V(P.b.f.x*P.speed,P.b.f.y*P.speed,P.b.f.z*P.speed);
  if(P.rollT>0){const s=Math.sin(P.rollT/.62*Math.PI)*36*P.rollDir;P.v.x+=Math.cos(P.yaw)*s;P.v.z+=Math.sin(P.yaw)*s}
  const l=vlen(P.v)*dt,n=Math.max(1,Math.ceil(l)),h=dt/n,from=V(P.p.x,P.p.y,P.p.z),parts=[[0,0,0,2.3],[0,.2,-6.5,1.5],[-4.8,1.4,4.6,1.4],[4,1.6,4.4,1.4],[0,.2,4.6,1.8]];
  for(let i=0;i<n;i++){
    P.p.x+=P.v.x*h;P.p.y+=P.v.y*h;P.p.z+=P.v.z*h;let c=null,sx=0,sy=0,sz=0;
    for(const[x,y,z,r]of parts){const q=at(P.p,P.b,x,y,z),o=V(q.x,q.y,q.z);let k=pushOut(q,r);const a=armHit(q,r);if(a){q.x+=a.n.x*a.d;q.y+=a.n.y*a.d;q.z+=a.n.z*a.d;k=a.n}if(k){c=k;P.p.x+=q.x-o.x;P.p.y+=q.y-o.y;P.p.z+=q.z-o.z}}
    if(c){const v=-dot(P.v,c);if(v>0){crash(c,v);sparks(at(P.p,P.b,0,-1,-3),c);P.v.x+=c.x*v;P.v.y+=c.y*v;P.v.z+=c.z*v;P.b=basis(P.yaw,P.pitch,P.bank)}if(P.mode!=='fly')return}
  }
  // the hull must end outside solid ground whatever happened above
  const q=V(P.p.x,P.p.y,P.p.z);if(pushOut(q,1.6)){P.p=q}
  // wedged in: ease the ship up and out
  const m=Math.hypot(P.p.x-from.x,P.p.y-from.y,P.p.z-from.z);P.stuck=m<l*.25?P.stuck+dt:Math.max(0,P.stuck-dt*2);
  if(P.stuck>.9){P.stuck=0;for(let k=0;k<60;k++){const o=V(P.p.x,P.p.y+k*2.5,P.p.z);if(!pushOut(V(o.x,o.y,o.z),4)&&!raycast(o,V(0,1,0),6)){P.p=o;break}}P.pitch=.5;P.yaw+=.8}
}
function fly(dt){
  let sx=In.x,sy=In.y,boost=In.boost,fireOn=In.fire;
  if(G.mode==='title'||G.auto){const a=autopilot(dt);sx=a.x;sy=a.y;boost=a.boost;fireOn=false}
  P.steerX=damp(P.steerX,sx,11,dt);P.steerY=damp(P.steerY,sy,11,dt);
  if(boost&&!P.boosting){sfx('boost');P.kick=1}P.boosting=boost;P.kick=Math.max(0,(P.kick||0)-dt*2);
  const top=boost?128:lerp(38,84,P.throttle);P.speed=damp(P.speed,top,boost?3.2:1.7,dt);
  const y0=P.yaw,p0=P.pitch,ax=Math.abs(P.steerX);
  P.yaw+=P.steerX*(1.05+ax*.65)*(boost?.8:1)*dt;P.pitch=damp(P.pitch,P.steerY*1.02,3.6,dt);
  if(P.p.y>395)P.pitch=Math.min(P.pitch,-(P.p.y-395)*.02);
  // soft pull to the middle of a trench, only when flying along it
  P.trench=null;if(P.p.y<GROUND-1){const f=P.b.f;for(const[l,a]of[[Z.TX,0],[Z.TZ,1]])for(const t of l){const o=wd((a?P.p.z:P.p.x)-t);if(Math.abs(o)<30&&Math.abs(a?f.x:f.z)>.8){const dirn=a?(f.x>0?Math.PI/2:-Math.PI/2):(f.z>0?Math.PI:0),sgn=a?(f.x>0?-1:1):(f.z>0?1:-1);const w=wa(dirn+sgn*clamp(o*.022,-.35,.35)-P.yaw);P.yaw+=w*(1-clamp(ax*1.6,0,1))*2.2*dt;P.trench=a?'z':'x'}}}
  if(P.trench&&G.mode==='play'){G.trT=(G.trT||0)+dt;if(G.trT>1){G.trT=0;points(10)}}
  P.yr=(P.yaw-y0)/dt;P.pr=(P.pitch-p0)/dt;P.bank=damp(P.bank,P.steerX*.95,6,dt);
  if(P.rollT>0)P.rollT=Math.max(0,P.rollT-dt);const rl=P.rollT>0?(1-ss(0,1,P.rollT/.62))*TAU*P.rollDir:0;
  P.b=basis(P.yaw,P.pitch,P.bank);move(dt);if(P.mode!=='fly')return;P.b=basis(P.yaw,P.pitch,P.bank);P.vb=basis(P.yaw,P.pitch,P.bank+rl);
  // guns and heat
  G.aim=target(.085,cannonSpeed()*cannonLife());P.gunT-=dt;P.misT=Math.max(0,P.misT-dt);P.cool-=dt;P.muz=(P.muz||0)-dt;
  if(P.cool<0)P.heat=Math.max(0,P.heat-dt*(P.lock?2.1:2.4));if(P.lock&&P.heat<2.5){P.lock=false;sfx('cool')}
  if(fireOn&&!P.lock&&P.gunT<=0)fire();if(In.missile){In.missile=false;salvo()}
  P.jaw=damp(P.jaw,P.boosting?.55:0,fireOn&&!P.lock?3:9,dt);
  // drone sidekick
  if(G.up.drone){const a=G.t*1.3,g=at(P.p,P.b,Math.cos(a)*7.5,3.6+Math.sin(a*1.7),3+Math.sin(a)*4);if(!P.drOn||vlen(delta(P.dr,g))>80){P.dr=g;P.drOn=1}P.dr=mixv(P.dr,g,1-Math.exp(-9*dt));P.drT-=dt;if(P.drT<0&&G.mode==='play'){P.drT=.12;let e=null,bd=200;for(const o of G.near){if(o.dead||o.kind==='rock'&&o.r<4)continue;const l=vlen(delta(P.dr,o.p))*(o.kind==='rock'?1.7:1);if(l<bd){const d=norm(delta(P.dr,o.p));if(!raycast(P.dr,d,Math.max(1,l/(o.kind==='rock'?1.7:1)-o.r-2))){bd=l;e=o}}}
      P.drE=e;if(e){const d=delta(P.dr,e.p),l=vlen(d),v=e.v||V(),q=norm(V(d.x+v.x*l/330,d.y+v.y*l/330,d.z+v.z*l/330));P.drD=q;G.bolts.push({p:V(P.dr.x+q.x*2,P.dr.y+q.y*2,P.dr.z+q.z*2),d:q,s:330,t:.7,mine:1,h:.6,c:[.4,1,.85]});P.drT=G.up.drone>1?.24:.48;sfx('drone',.7)}}}
  // station
  const sd=vlen(delta(P.p,STN));P.launch=Math.max(0,(P.launch||0)-dt);if(P.noDock>0){P.noDock-=dt;if(sd<235)P.noDock=Math.max(P.noDock,.2)}
  if(P.launch<=0&&sd<72){const d=delta(STN,P.p),n=V(d.x/sd,d.y/sd,d.z/sd);P.p.x+=n.x*(72-sd);P.p.y+=n.y*(72-sd);P.p.z+=n.z*(72-sd);crash(n,0)}
  G.sd=sd;if(G.mode==='play'&&!G.auto&&P.noDock<=0&&sd<175)dockPull();
  if(G.mode==='play')for(const q of G.quests)if(q.ev==='pad'&&q.have<q.need){const p=Z.pads[q.pad];if(Math.hypot(wd(P.p.x-p.x),wd(P.p.z-p.z))<24&&P.p.y<p.y+34){quest('pad');burst(V(p.x,p.y+3,p.z),5,'teal');points(150)}}
}
function dockPull(){
  if(P.mode!=='fly'||G.mode!=='play')return;P.mode='pull';P.pt=0;P.from=V(P.p.x,P.p.y,P.p.z);const d=delta(P.p,STN);P.goal=V(P.p.x+d.x,P.p.y+d.y,P.p.z+d.z);P.f0=P.b.f;P.pl=clamp(vlen(d)/62,2.6,6);P.lock=false;P.boosting=false;P.rollT=0;G.fighters.length=0;
  say('Easy now. Hands off the guns, we have you.',4);sfx('dock');
}
function pull(dt){
  if(P.pt<P.pl-1&&In.boost&&!P.wasB){P.mode='fly';P.noDock=6;say('Breaking away',1.5);return}P.wasB=In.boost;
  P.pt+=dt;const t=clamp(P.pt/P.pl,0,1),k=t*t*(3-2*t),a=P.from,s=P.goal,b=V(a.x+P.f0.x*50,a.y+P.f0.y*50,a.z+P.f0.z*50),c=V(s.x,s.y,s.z+150),e=V(s.x,s.y,s.z+22),B=q=>{const w=[(1-q)**3,3*q*(1-q)**2,3*q*q*(1-q),q**3];return V(a.x*w[0]+b.x*w[1]+c.x*w[2]+e.x*w[3],a.y*w[0]+b.y*w[1]+c.y*w[2]+e.y*w[3],a.z*w[0]+b.z*w[1]+c.z*w[2]+e.z*w[3])};
  const p=B(k),q=B(Math.min(1,k+.02));if(k<.97){const d=norm(V(q.x-p.x,q.y-p.y,q.z-p.z)),y=Math.atan2(d.x,-d.z),dy=wa(y-P.yaw);P.yaw+=dy*Math.min(1,dt*5);P.pitch=damp(P.pitch,Math.asin(clamp(d.y,-1,1)),5,dt);P.bank=damp(P.bank,clamp(dy,-.8,.8),4,dt)}
  P.yr=0;P.p=p;P.speed=lerp(70,12,t);P.heat=Math.max(0,P.heat-dt*3);P.b=P.vb=basis(P.yaw,P.pitch,P.bank);P.v=V();P.jaw=damp(P.jaw,0,5,dt);
  if(t>=1){P.mode='docked';P.hull=P.maxHull;P.speed=0;P.yaw=0;save();sfx('dock');openDock()}
}
function undock(){P.mode='fly';const s=delta(P.p,STN);P.p=V(P.p.x+s.x,STN.y,P.p.z+s.z+44);P.yaw=Math.PI;P.pitch=0;P.bank=0;P.speed=95;P.noDock=2;P.launch=3;P.inv=2;P.b=P.vb=basis(P.yaw,0,0);G.fighters.length=0;save();say('Clear of the station. Good hunting.',2.5);sfx('boost')}
// finds its own way: tries nine directions and takes the clearest one near the goal
const Auto={i:0,x:0,y:0,t:0,go:null,hold:0};
function autopilot(dt){
  const f=P.b.f;Auto.hold-=dt;
  if(!Auto.go||vlen(delta(P.p,Auto.go))<55||Auto.hold<0){Auto.hold=16;const k=Auto.i++%4;
    if(k<2){const t=Z.TX.reduce((a,b)=>Math.abs(wd(b-P.p.x))<Math.abs(wd(a-P.p.x))?b:a),s=P.b.f.z>0?1:-1;Auto.go=V(t,26,P.p.z+s*(k?420:260))}
    else if(k===2){const a=pick(G.arms);Auto.go=V(a.x+70,118,a.z+70)}else{const t=pick(Z.TX);Auto.go=V(t,95,P.p.z+(f.z>0?300:-300))}}
  if((Auto.t-=dt)<0){Auto.t=.09;const d=delta(P.p,Auto.go),yw=wa(Math.atan2(d.x,-d.z)-P.yaw),pt=clamp(Math.atan2(d.y,Math.hypot(d.x,d.z)),-.5,.6);let b=-1e9;
    for(const a of[0,-.22,.22,-.5,.5,-.95,.95])for(const c of[0,-.25,.3,.75]){const y=P.yaw+a,p=clamp(P.pitch*.4+pt*.6+c,-.8,1),dr=dirOf(y,p);let l=170;for(const o of[-3.4,3.4]){const h=raycast(V(P.p.x+Math.cos(y)*o,P.p.y,P.p.z+Math.sin(y)*o),dr,170);if(h)l=Math.min(l,h.t)}
      const s=Math.min(l,120)*(l<45?3:1)-Math.abs(wa(yw-a))*48-Math.abs(c)*34-Math.abs(a)*12;if(s>b){b=s;Auto.a=a;Auto.p=p;Auto.l=l}}}
  return{x:clamp(Auto.a*1.7,-1,1),y:clamp(Auto.p/1.02,-1,1),boost:Auto.l>165&&Math.abs(Auto.a)<.1&&G.t%14>9};
}
function step(dt){
  G.t+=dt;G.msgT-=dt;G.hitT=(G.hitT||0)-dt;P.inv-=dt;G.flash=Math.max(0,G.flash-dt*2.2);G.shake=Math.max(0,G.shake-dt*2.4);if(G.pop&&(G.pop.t-=dt)<0)G.pop=null;
  if(G.mult>1||G.chain){G.chainT-=dt;if(G.chainT<0){G.mult=Math.max(1,G.mult-1);G.chain=(G.mult-1)*4;G.chainT=2.5}}
  const due=G.timers.filter(q=>(q.t-=dt)<=0);if(due.length){G.timers=G.timers.filter(q=>q.t>0);due.forEach(q=>q.f())}
  if(P.mode==='fly')fly(dt);else if(P.mode==='pull')pull(dt);else if(P.mode==='dead'){P.deadT+=dt;P.speed=0;P.v=V();if(P.deadT>1.9&&!G.deadUI){G.deadUI=1;openDead()}}else P.v=V();
  foes(dt);arms(dt);shots(dt);drift(dt);face.step(dt,P);if(G.score>G.high)G.high=G.score;
  // hanging dice in the cockpit: a damped pendulum pushed by turns
  const D=G.dice=G.dice||{a:0,v:0,b:0,w:0};D.v+=(-D.a*34-D.v*1.5-P.yr*9*Math.min(1,P.speed/60)+(G.swing||0)*4)*dt;D.a=clamp(D.a+D.v*dt,-1.35,1.35);D.w+=(-D.b*34-D.w*1.5+P.pr*8-(P.kick||0)*14)*dt;D.b=clamp(D.b+D.w*dt,-1,1);G.swing=0;
}
// ---------- jobs
function offers(){
  const mk=[()=>{const n=pick([3,4,5]);return{ev:'turret',need:n,name:`Knock out ${n} gun batteries`,pay:n*45,pts:n*100}},()=>{const n=pick([2,3,4]);return{ev:'fighter',need:n,name:`Shoot down ${n} interceptors`,pay:n*60,pts:n*120}},()=>{const n=pick([1,2]);return{ev:'shard',need:n,name:`Find ${n} core shard${n>1?'s':''}`,pay:n*140,pts:n*250}},
    ()=>{const p=rnd(Z.pads.length)|0;return{ev:'pad',need:1,pad:p,name:`Fly a parcel to pad ${p+1}, low and slow`,pay:130,pts:300}},()=>{const n=pick([30,50,80]);return{ev:'scrap',need:n,name:`Collect ${n} scrap`,pay:n*2,pts:n*5}},()=>{const n=pick([2,4]);return{ev:'ingot',need:n,name:`Sell ${n} refined ingots here`,pay:n*40,pts:n*100}},()=>{const n=pick([4,6]);return{ev:'mine',need:n,name:`Clear ${n} floating mines`,pay:n*28,pts:n*70}}];
  G.offers=[];while(G.offers.length<3){const o=pick(mk)();if(!G.offers.concat(G.quests).some(q=>q.ev===o.ev))G.offers.push({...o,have:0})}
}
