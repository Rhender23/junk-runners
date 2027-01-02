const STEP=1/60,STN1={x:-1340,y:60,z:330,name:'FFL1 Station',at:0},STN2={x:0,y:0,z:0,name:'Crossroads',at:1},STNS=[STN1,STN2];
// both stations float in open space; this is the nearer one
const stn=()=>!Z.space?null:vlen(delta(P.p,STN1))<vlen(delta(P.p,STN2))?STN1:STN2;
const WORLDS={ffl1:{name:'FFL1',p:V(-2250,-160,700),r:430,good:'ingot',spec:'shard'},safari:{name:'Safari planet',p:V(1500,210,1750),r:470,good:'fruit',spec:'seed'},desert:{name:'Desert planet',p:V(1950,-120,-1350),r:450,good:'relic',spec:'idol'},coast:{name:'Castle coast',p:V(-900,260,-2250),r:440,good:'glass',spec:'pearl'}};
// goods: what each station pays, FFL1 first and Crossroads second
const GOODS={ingot:{name:'Refined ingots',one:'refined ingot',at:[28,62],from:'FFL1 crane loads'},fruit:{name:'Honey fruit',one:'honey fruit',at:[64,40],from:'poachers’ trucks on the safari planet'},relic:{name:'Old relics',one:'old relic',at:[70,52],from:'sealed jars on the desert planet'},glass:{name:'Sea glass',one:'sea glass',at:[60,76],from:'raider ships on the castle coast'}};
const SPECS={shard:{name:'Core shards',one:'core shard',col:'#7dffe6',c:[1,1,1]},seed:{name:'Sun seeds',one:'sun seed',col:'#ffd34d',c:[1.6,.8,.15]},idol:{name:'Gold idols',one:'gold idol',col:'#ffb347',c:[1.8,.6,.25]},pearl:{name:'Moon pearls',one:'moon pearl',col:'#f0dcff',c:[1.7,.9,1.1]}};
const UP={ // each level: price in credits, then the special items it needs
  missiles:{name:'Missile salvos',max:2,cost:[[300,{shard:1}],[750,{shard:2,seed:1}]],text:['Four seekers per salvo.','Six seekers, and they reload faster.']},
  cannons:{name:'Longer cannons',max:2,cost:[[220,{}],[600,{idol:2}]],text:['Longer barrels: bolts fly faster and reach further.','Hotter bolts that hit harder.']},
  drone:{name:'Drone sidekick',max:2,cost:[[450,{seed:1}],[900,{seed:2,pearl:1}]],text:['Flies beside you and picks its own targets.','Fires twice as fast.']},
  hull:{name:'Stronger hull',max:2,cost:[[200,{}],[550,{pearl:2}]],text:['Half as much hull again, and hits hurt less.','Double hull, and hits hurt much less.']}};
const G={mode:'title',t:0,score:0,high:store.get('high',0),credits:store.get('credits',0),spec:Object.assign({shard:store.get('shards',0),seed:0,idol:0,pearl:0},store.get('spec',{})),goods:{ingot:0,fruit:0,relic:0,glass:0},home:STN1,visits:0,animals:[],seen:{},storm:0,veil:0,up:Object.assign({missiles:0,cannons:0,drone:0,hull:0},store.get('up',{})),
  scrap:0,chain:0,mult:1,chainT:0,quests:store.get('quests',[]).filter(q=>q.ev!=='pad'||q.z),offers:[],price:{scrap:5},cam:1,camW:[0,1,0],msg:'',msgT:0,shake:0,flash:0,
  bolts:[],missiles:[],rocks:[],mines:[],turrets:[],fighters:[],loot:[],parts:[],decals:[],tosses:[],arms:[],timers:[],near:[],low:matchMedia('(prefers-reduced-motion: reduce)').matches};
const P={p:V(250,30,1500),yaw:0,pitch:0,bank:0,speed:60,throttle:.5,steerX:0,steerY:0,mode:'fly',hull:100,maxHull:100,heat:0,lock:false,cool:0,gunT:0,misT:0,rollT:0,rollDir:1,inv:0,noDock:0,boosting:false,b:basis(0,0,0),vb:basis(0,0,0),v:V(),yr:0,pr:0,jaw:0,stuck:0,dr:V(),drT:0};
const In={x:0,y:0,boost:false,fire:false,missile:false};
const face=new Portrait(store.get('pilot','lion'));if(!HEADS[face.id])face.id='lion';
const ship=()=>SHIPS[face.id];
const cannonSpeed=()=>[430,560,600][G.up.cannons],cannonLife=()=>[.75,.95,1.05][G.up.cannons],cannonHit=()=>[1,1,1.8][G.up.cannons]*(ship().hit||1);
const say=(s,t=3.5)=>{G.msg=s;G.msgT=t};
const save=()=>{for(const k of['credits','spec','up','quests'])store.set(k,G[k]);if(G.score>G.high){G.high=G.score;store.set('high',G.high)}};
const setHull=()=>{P.maxHull=Math.round([100,150,200][G.up.hull]*ship().hull)};
const far=p=>vlen(delta(P.p,p));
const later=(t,f)=>G.timers.push({t,f,z:Z.kind});

const LISTS=['rocks','mines','turrets','loot','arms','animals','decals'];
// swap worlds; each one is left as it was and picked up again later
function enterZone(kind){
  if(Z){for(const k of LISTS)Z.st[k]=G[k];G.timers=G.timers.filter(t=>t.z!==Z.kind||t.t>.8)}
  Z=kind==='space'?SPACE:Zones[kind];WR=Z.space?1e9:W;for(const k of['bolts','missiles','fighters','parts','tosses','near'])G[k]=[];G.falls=[];Gfx.lights=[];G.aim=null;P.drOn=0;G.spawnT=7;G.storm=0;G.stormT=rnd(18,30);G.warned=0;setEnv(kind);
  if(Z.st)for(const k of LISTS)G[k]=Z.st[k];else{Z.st={};for(const k of LISTS)G[k]=[];populate()}
}
const SPACE={kind:'space',space:true,top:-1e6,TX:[],TZ:[],pads:[]};
function populate(){
  if(Z.space){for(let i=0;i<90;i++)spaceRock(rnd(200,1400));return}
  const ff=Z.kind==='ffl1';for(let i=0;i<(ff?130:46);i++)addRock(rnd(W),ff?rnd(85,310):rnd(190,340),rnd(W),rnd()<.25?rnd(8,13):rnd(3.2,7));
  G.mines=Z.mines.map(m=>({kind:'mine',p:V(m.x,m.y,m.z),r:3,hp:1,base:m.y,ph:rnd(TAU),fuse:0}));
  G.turrets=Z.turrets.map(m=>({kind:'turret',p:V(m.x,m.y+1.8,m.z),r:4.2,hp:4,yaw:rnd(TAU),pitch:0,cd:rnd(2),burst:0,see:0,g:m.g,wake:Z.kind==='desert'?0:1}));
  G.arms=Z.arms.map((a,i)=>({...a,t:i*1.7,yaw:0,held:pick(M.rock),j:[]}));
  for(let i=0;i<(ff?12:7);i++)placeShard();for(const q of Z.specials)G.loot.push({k:'spec',p:V(q.x,q.y,q.z),v:V(),t:1e9,a:0});
  Z.herds.forEach((h,i)=>{h.id=i;for(let k=0;k<h.n;k++){const x=h.x+rnd(-24,24),z=h.z+rnd(-24,24);addAnimal(h.k,x,h.k==='bird'?h.y:height(x,z),z,h)}});
}
function addAnimal(k,x,y,z,h){const o={k,p:V(x,y,z),yaw:rnd(TAU),dir:rnd(TAU),ph:rnd(TAU),s:rnd(.8,1.12)*(rnd()<.18?.62:1),fear:0,tum:0,h,ox:rnd(-12,12),oy:rnd(-5,5),oz:rnd(-12,12),bank:0,pitch:0};G.animals.push(o);return o}
function spaceRock(d){const a=rnd(TAU),b=rnd(-.5,.5),q=V(P.p.x+Math.cos(a)*d,P.p.y+Math.sin(b)*d,P.p.z+Math.sin(a)*d);for(const k in WORLDS)if(vlen(delta(q,WORLDS[k].p))<WORLDS[k].r+230)return;if(STNS.some(s=>vlen(delta(q,s))<190))return;addRock(q.x,q.y,q.z,rnd()<.3?rnd(10,22):rnd(4,9))}
function addRock(x,y,z,r,v){const o={kind:'rock',p:V(x,y,z),r,hp:Math.max(1,Math.round(r*.6)),m:pick(M.rock),v:v||V(rnd(-3,3),0,rnd(-3,3)),y:rnd(TAU),x:rnd(TAU),s:rnd(-.6,.6),fl:0};G.rocks.push(o);return o}
// shards wait in the tunnels and trenches, where getting them takes some flying
function placeShard(){const a=rnd()<.5,t=pick(a?Z.TZ:Z.TX),l=rnd(W);for(let k=0;k<20;k++){const q=V(a?l+k*7:t+rnd(-9,9),rnd(12,36),a?t+rnd(-9,9):l+k*7),c=V(q.x,q.y,q.z);if(!pushOut(c,5)){G.loot.push({k:'spec',p:q,v:V(),t:1e9,a:0});return}}}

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
    if(e.r>7){for(let i=0;i<3;i++)addRock(e.p.x+rnd(-4,4),e.p.y+rnd(-4,4),e.p.z+rnd(-4,4),e.r*.42,V(rnd(-16,16),rnd(-6,10),rnd(-16,16)));if(Z.kind==='ffl1'&&rnd()<.3)drop(e.p,'spec',1)}
    if(e.r>3)if(!Z.space)later(rnd(12,25),()=>{if(G.rocks.length<(Z.kind==='ffl1'?150:50)){const a=rnd(TAU),q=rnd(560,900);addRock(P.p.x+Math.cos(a)*q,Z.kind==='ffl1'?rnd(90,310):rnd(190,340),P.p.z+Math.sin(a)*q,rnd()<.25?rnd(8,13):rnd(3.2,7))}});
  }else if(e.kind==='mine'){blast(e.p,16,24,e);burst(e.p,9,'pink');sfx('boom',1,d);pay(75,'mine');later(70,()=>{e.dead=false;e.hp=1;e.fuse=0;G.mines.push(e)})}
  else if(e.kind==='turret'){burst(e.p,8);frags(e.p,12,3,[.42,.39,.5]);sfx('boom',1,d);drop(e.p,'scrap',4);pay(150,'turret');const back=()=>{if(far(e.p)<420)return later(10,back);e.dead=false;e.hp=4;G.turrets.push(e)};later(80,back);if(rnd()<.12)drop(e.p,'spec',1)}
  else if(e.kind==='fighter'){burst(e.p,7,'pink');frags(e.p,12,2.6,[[.86,.84,.92],[.49,.3,.62]],V(e.f.x*40,0,e.f.z*40));sfx('boom',.9,d);drop(e.p,'scrap',3);pay(250,'fighter')}
}
function hurt(e,n,byP){if(e.dead)return;e.hp-=n;e.fl=1;if(e.kind==='turret')e.see=3;if(e.hp<=0)kill(e,byP);else sfx('clang',.35,far(e.p))}
function hurtBox(id,n,byP){
  const gi=Z.boxGroup[id];if(gi<0)return;const g=Z.groups[gi];if(g.gone)return;g.hp-=n;if(g.hp>0)return;
  g.gone=true;for(const b of g.boxes)boxShow(b,false);const p=V(g.x,g.y,g.z);const soft=g.type==='cage'||g.type==='jar';burst(p,soft?6:12);frags(p,soft?9:16,soft?2.4:4,{tank:[[.82,.23,.17],[.86,.82,.86]],load:[[.16,.4,.7],[.85,.42,.16]],truck:[[.55,.56,.32],[.6,.4,.2]],cage:[[.25,.24,.3],[.6,.4,.24]],jar:[[.8,.55,.38],[.16,.5,.55]],ship:[[.6,.4,.24],[.9,.25,.25],[.95,.9,.8]]}[g.type]);sfx(soft?'pop':'boom',1,far(p));
  if(g.type==='cage'){const k=pick(['zebra','gazelle','lion','giraffe','rhino']);for(let i=0;i<3;i++){const a=addAnimal(k,p.x+rnd(-5,5),height(p.x,p.z),p.z+rnd(-5,5),{id:-1});a.fear=5;a.dir=rnd(TAU)}say('Animals freed!',2);sfx('shard')}
  else{const n={load:3,truck:2,ship:3,jar:rnd()<.45?1:0,tank:rnd()<.35?1:0}[g.type];drop(p,'good',n);drop(p,'scrap',g.type==='jar'?1:4)}
  for(const e of G.turrets)if(e.g===gi&&!e.dead){e.dead=true;const up=()=>{if(g.gone)return later(5,up);e.dead=false;e.hp=4;G.turrets.push(e)};later(20,up)}
  if(byP){points(g.type==='cage'?300:g.type==='ship'?250:g.type==='jar'?60:120,p);chain();quest(g.type)}if(!soft)blast(p,20,20);
  const back=()=>{if(far(p)<450)return later(15,back);g.gone=false;g.hp={ship:6,truck:4,jar:2}[g.type]||3;for(const b of g.boxes)boxShow(b,true)};later(90,back);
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
  P.hull=0;P.mode='dead';P.deadT=0;face.event('dead',99);burst(P.p,14);burst(P.p,9);frags(P.p,34,3.4,ship().frag,V(P.b.f.x*P.speed,8,P.b.f.z*P.speed));sfx('death');
  G.lost=G.scrap;G.scrap=0;for(const k in G.goods)G.goods[k]=0;G.storm=0;G.best=G.score>G.high;save();
}
function respawn(){
  if(!Z.space)enterZone('space');const STN=G.home;G.veil=0;P.leave=P.arrive=0;say('Fly at a planet to land on it.',4);
  Object.assign(P,{p:V(STN.x,STN.y,STN.z+40),mode:'fly',hull:P.maxHull,heat:0,lock:false,inv:3,noDock:1,launch:3,yaw:Math.PI,pitch:0,bank:0,speed:80,rollT:0});
  G.score=0;G.chain=0;G.mult=1;G.seen={};G.fighters.length=0;G.bolts.length=0;face.hold=0;face.state='idle';In.boost=In.fire=false;
}

// ---------- weapons
function target(cone,range,skip=[]){
  let best=null,bs=1e9;const f=P.b.f;
  for(const e of G.near){if(e.dead||skip.includes(e))continue;const d=delta(P.p,e.p),l=vlen(d);if(l>range||l<4)continue;const a=Math.acos(clamp(dot(d,f)/l,-1,1)),lim=cone+e.r/l;if(a<lim){const s=a*3+l/range*.7-(e.kind==='rock'?0:.12);if(s<bs){bs=s;best=e}}}
  return best;
}
function fire(){
  P.gunT=.112;P.side=(P.side||0)+1;P.heat+=.19/(ship().cool||1);P.cool=.28;
  const S0=ship(),S=S0.quad&&P.side%2?[S0.gun[0],S0.quad,S0.gun[2]]:S0.gun,z=S[2]-(G.up.cannons?5.6:2.9),sp=cannonSpeed()+(Z.space?P.speed:0),aim=G.aim;let goal;
  if(aim&&!aim.dead){const d=delta(P.p,aim.p),t=vlen(d)/sp,v=aim.v||V();goal=V(P.p.x+d.x+v.x*t,P.p.y+d.y+v.y*t,P.p.z+d.z+v.z*t)}else goal=at(P.p,P.b,0,0,-260);
  for(const s of[-1,1]){const m=at(P.p,P.b,s*S[0],S[1],z),d=norm(V(goal.x-m.x,goal.y-m.y,goal.z-m.z));G.bolts.push({p:m,o:at(P.p,P.b,s*S[0],S[1],-2),d,s:sp,t:cannonLife(),mine:1,h:cannonHit(),c:G.up.cannons>1?[.55,1,.9]:[1,.82,.3]})}
  P.muz=.05;sfx('gun');
  if(P.heat>=8){P.heat=8;P.lock=true;say('Guns overheated',1.6);sfx('lock')}
}
function salvo(){
  if(!G.up.missiles||P.misT>0||P.lock&&false)return;const n=[0,4,6][G.up.missiles],used=[];P.misT=[0,6,4.2][G.up.missiles];P.misMax=P.misT;
  for(let i=0;i<n;i++)later(i*.07,()=>{if(P.mode!=='fly')return;let e=target(.75,480,used);if(e)used.push(e);else if(used.length)e=used[i%used.length];const s=i%2?1:-1,R=ship().rack,p=at(P.p,P.b,s*R[0],R[1],R[2]),d=norm(V(P.b.f.x+P.b.r.x*s*.35+P.b.u.x*rnd(-.1,.3),P.b.f.y+P.b.u.y*rnd(0,.25),P.b.f.z+P.b.r.z*s*.35));G.missiles.push({p,d,s:P.speed+50,top:Z.space?520:260,t:3.6,e,puff:0});sfx('missile')});
}
function segHit(o,d,l,c,r){const q=delta(o,c),t=clamp(dot(q,d),0,l);const x=q.x-d.x*t,y=q.y-d.y*t,z=q.z-d.z*t;return x*x+y*y+z*z<r*r?t:-1}
function armHit(p,r){for(const a of G.arms){if(!a.j.length||Math.abs(wd(p.x-a.x))>120||Math.abs(wd(p.z-a.z))>120)continue;const J=[V(a.x,GROUND,a.z),...a.j],R=[11,5,4.5,5];for(let i=0;i<J.length-1;i++){const d=delta(J[i],J[i+1]),l=vlen(d)||1,u=V(d.x/l,d.y/l,d.z/l),q=delta(J[i],p),t=clamp(dot(q,u),0,l),e=V(q.x-u.x*t,q.y-u.y*t,q.z-u.z*t),m=vlen(e);if(m<r+R[i])return{n:m>.01?V(e.x/m,e.y/m,e.z/m):V(0,1,0),d:r+R[i]-m}}}return null}
function shots(dt){
  for(const b of G.bolts){
    b.t-=dt;let l=b.s*dt,o=b.o||b.p;if(b.o){const d=delta(b.o,b.p);l+=vlen(d);b.o=null} // first step starts inside the ship so point-blank walls count
    let t=l,hit=null;const w=raycast(o,b.d,l);if(w){t=w.t;hit=w}
    if(b.mine){for(const e of G.near)if(!e.dead){const h=segHit(o,b.d,t,e.p,e.r+.7);if(h>=0&&h<t){t=h;hit=e}}}
    else if(P.mode==='fly'){const h=segHit(o,b.d,t,P.p,3);if(h>=0){if(P.rollT>0){if(!b.def){b.def=1;b.mine=1;b.d=norm(V(-b.d.x+rnd(-.3,.3),-b.d.y+.1,-b.d.z+rnd(-.3,.3)));b.p=V(P.p.x+b.d.x*5,P.p.y+b.d.y*5,P.p.z+b.d.z*5);b.t=1;b.h=1;points(20);sfx('clang');continue}}else{t=h;hit=P}}}
    if(b.mine&&b.s!==330&&G.pets.length)for(const a of G.pets){const K=ANIMALS[a.k],h=segHit(o,b.d,t,V(a.p.x,a.p.y+K.r*.6*(a.k==='bird'?0:1),a.p.z),K.r*.8);if(h>=0&&h<t&&a.tum<=0){t=h;hit={n:V(0,1,0),arm:1};hitAnimal(a)}}
    const q=V(o.x+b.d.x*t,o.y+b.d.y*t,o.z+b.d.z*t);
    if(!hit&&l<20){const a=armHit(q,.4);if(a)hit={n:a.n,arm:1}}
    if(hit){b.t=0;if(hit===P)damage(9);else if(hit.kind){hurt(hit,b.h||1,b.mine);sparks(q,V(-b.d.x,-b.d.y,-b.d.z));if(b.mine)G.hitT=.12}
      else{sparks(q,hit.n);if(!hit.arm){const m=matAt(q.x,q.z);if(hit.box>=0||m!==3)scorch(hit,q);if(hit.box>=0&&b.mine)hurtBox(hit.box,b.h||1,true)}if(b.mine)sfx('clang',.25,far(q));Gfx.lights.push({p:q,r:22,i:.7,c:[1,.7,.3],d:.12,t:0})}}
    b.p=q;
  }
  G.bolts=G.bolts.filter(b=>b.t>0);
  for(const m of G.missiles){
    m.t-=dt;m.s=Math.min(m.s+(m.top>300?420:190)*dt,m.top);if(m.e&&m.e.dead)m.e=null;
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
    if(e.wake<1){if(l<185){if(!e.wake)sfx('warn',1,l);e.wake=Math.min(1,e.wake+dt*1.3)}continue}
    e.scan=(e.scan||0)-dt;if(e.scan<0){e.scan=.3;const o=V(e.p.x,e.p.y+4,e.p.z),q=norm(V(d.x,d.y-4,d.z));e.los=l<270&&!raycast(o,q,l-4)}
    const t=l/125,a=V(d.x+P.v.x*t,d.y+P.v.y*t,d.z+P.v.z*t),yw=Math.atan2(a.x,-a.z),pt=clamp(Math.atan2(a.y,Math.hypot(a.x,a.z)),-.25,1.4),dy=wa(yw-e.yaw);
    e.yaw+=clamp(dy,-1.5*dt,1.5*dt);e.pitch=damp(e.pitch,pt,3,dt);e.cd-=dt;
    if(e.los&&e.cd<0&&Math.abs(dy)<.12){const b={r:V(Math.cos(e.yaw),0,Math.sin(e.yaw)),f:dirOf(e.yaw,e.pitch)};b.u=cross(b.r,b.f);const s=e.burst%2?1:-1;G.bolts.push({p:at(V(e.p.x,e.p.y+.2,e.p.z),b,s,0,-7.5),d:b.f,s:125,t:2.6,c:[1,.3,.5]});sfx('enemy',.8,l);if(++e.burst%6===0)e.cd=rnd(1.9,3);else e.cd=.17}
  }
  // the moon answers high scores with more interceptors
  const sd=G.sd,want=live&&(Z.space||P.p.y<230)&&P.noDock<=0&&sd>500&&!(Gfx.air[3]>.25&&Z.space)?Z.space?Math.min(3,Math.floor(G.score/2000)):Math.min(6,1+Math.floor(G.score/2500)):0;G.spawnT=(G.spawnT||9)-dt;
  if(want>G.fighters.length&&G.spawnT<0){G.spawnT=rnd(5,9);const a=P.yaw+rnd(-1,1),q=rnd(380,460);G.fighters.push({kind:'fighter',p:V(P.p.x+Math.sin(a)*q,(Z.space?P.p.y-20:Math.max(P.p.y,95))+rnd(10,40),P.p.z-Math.cos(a)*q),r:3.6,hp:3,yaw:a+Math.PI,pitch:0,bank:0,cd:rnd(1,3),f:V(),v:V(),side:rnd(-1,1),t:0,run:0});if(!G.warned){G.warned=1;say({ffl1:'Interceptors! The moon defends itself',safari:'Poachers’ gyros coming in!',desert:'The scarabs are awake!',coast:'Castle dragons in the air!',space:'Pirates!'}[Z.kind],3)}}
  for(const e of G.fighters){
    e.t+=dt;e.fl=Math.max(0,(e.fl||0)-dt*6);const d=delta(e.p,P.p),l=vlen(d);if(l>1000||!live&&G.mode==='play'&&P.mode!=='dead'){e.dead=true;continue}
    if(l<38)e.run=1.8;e.run-=dt;let g=e.run>0?V(-d.x+e.side*80,40,-d.z):V(d.x+Math.sin(e.t*.9)*30*e.side,d.y+6,d.z+Math.cos(e.t*.7)*30*e.side);
    let yw=Math.atan2(g.x,-g.z),pt=Math.atan2(g.y,Math.hypot(g.x,g.z));const a=raycast(e.p,dirOf(e.yaw,e.pitch-.05),75);if(a||e.p.y<height(e.p.x,e.p.z)+12)pt=1.1;
    const dy=wa(yw-e.yaw);e.yaw+=clamp(dy,-1.35*dt,1.35*dt);e.pitch=damp(e.pitch,clamp(pt,-.7,1.2),a?6:2.2,dt);e.spin=(e.spin||0)+dt*22;e.bank=damp(e.bank,clamp(dy*1.3,-1,1),4,dt);
    e.f=dirOf(e.yaw,e.pitch);const s=(l>200?98:64)*(Z.space?2.5:1);e.v=V(e.f.x*s,e.f.y*s,e.f.z*s);e.p.x+=e.v.x*dt;e.p.y+=e.v.y*dt;e.p.z+=e.v.z*dt;pushOut(e.p,2.5);
    e.cd-=dt;if(live&&e.cd<0&&e.run<=0&&l<230&&dot(e.f,d)/l>.965){e.n=(e.n||0)+1;e.cd=e.n%4?.2:rnd(1.6,2.8);const q=norm(V(d.x+P.v.x*l/170+rnd(-5,5),d.y+P.v.y*l/170+rnd(-5,5),d.z+P.v.z*l/170+rnd(-5,5)));G.bolts.push({p:V(e.p.x+e.f.x*5,e.p.y+e.f.y*5,e.p.z+e.f.z*5),d:q,s:Z.space?380:170,t:1.8,c:[1,.3,.5]});sfx('enemy',.7,l)}
  }
  for(const k of['rocks','mines','turrets','fighters'])if(G[k].some(e=>e.dead))G[k]=G[k].filter(e=>!e.dead);
  if(Z.space&&live){for(const r of G.rocks)if(vlen(delta(P.p,r.p))>1500)r.dead=true;if(G.rocks.length<90)spaceRock(rnd(900,1400))}
  const R=Z.space?1100:720;G.near=[];for(const l of[G.rocks,G.mines,G.turrets,G.fighters])for(const e of l){if(Math.abs(wd(e.p.x-P.p.x))<R&&Math.abs(wd(e.p.z-P.p.z))<R)G.near.push(e)}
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
  G.rain=(G.rain||0)-dt;if(G.rain<0&&Z.kind==='ffl1'){G.rain=rnd(.25,.7);const a=rnd(TAU),q=rnd(60,560),x=P.p.x+Math.cos(a)*q+P.b.f.x*150,z=P.p.z+Math.sin(a)*q+P.b.f.z*150,h=raycast(V(x+90,300,z+50),norm(V(-90,-255,-50)),420);if(h){const d=norm(V(-90,-255,-50)),T=1.3,s=h.t/T;G.falls=G.falls||[];G.falls.push({p:V(x+90,300,z+50),d,s,t:T,h})}}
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
    if(Z.space){o.v.x*=1-dt;o.v.y*=1-dt;o.v.z*=1-dt}else if(o.k!=='spec'||o.t<1e8){o.v.y-=14*dt;o.v.x*=1-dt*.8;o.v.z*=1-dt*.8;const h=height(o.p.x,o.p.z)+2.4;if(o.p.y<h){o.p.y=h;o.v.y=Math.max(0,o.v.y)}}
    if(live&&l<(Z.space?90:46)&&(o.k!=='spec'||l<22)){const k=(P.speed+70)*(1-l/60)/l*dt;o.p.x+=d.x*k;o.p.y+=d.y*k;o.p.z+=d.z*k}else{o.p.x+=o.v.x*dt;o.p.y+=o.v.y*dt;o.p.z+=o.v.z*dt}
    if(live&&l<(Z.space?12:7)){o.t=0;if(o.k==='scrap'){G.scrap+=G.mult;points(5);quest('scrap',G.mult);sfx('get')}else if(o.k==='good'){const g=(WORLDS[Z.kind]||WORLDS.ffl1).good;G.goods[g]++;points(25);sfx('get');say('Picked up '+GOODS[g].one+'. Sell it at a station.',2.5)}else{const g=(WORLDS[Z.kind]||WORLDS.ffl1).spec;G.spec[g]++;save();points(200,o.p);quest('spec-'+g);sfx('shard');say('Found a '+SPECS[g].one+'! Upgrades need these.',3);later(40,placeShard)}}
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
  if(G.storm>.05){P.v.x+=Math.sin(G.t*.7)*15*G.storm;P.v.z+=11*G.storm}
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
  const top=(boost?128:lerp(38,84,P.throttle))*ship().speed*(Z.space?1+1.5*ss(60,480,nearWorld().a):1);P.speed=damp(P.speed,top,boost?3.2:1.7,dt);
  const y0=P.yaw,p0=P.pitch,ax=Math.abs(P.steerX);
  P.yaw+=P.steerX*(1.05+ax*.65)*ship().turn*(boost?.8:1)*dt;P.pitch=damp(P.pitch,P.leave?P.hold:P.arrive?Math.min(P.steerY*1.02,-.42):P.steerY*1.02,3.6*ship().turn,dt);
  if(!Z.space&&G.mode==='title'&&P.p.y>335)P.pitch=Math.min(P.pitch,-(P.p.y-335)*.02);
  // soft pull to the middle of a trench, only when flying along it
  P.trench=null;if(!Z.space&&P.p.y<GROUND-1&&height(P.p.x,P.p.z)<GROUND-20){const f=P.b.f;for(const[l,a]of[[Z.TX,0],[Z.TZ,1]])for(const t of l){const o=wd((a?P.p.z:P.p.x)-t);if(Math.abs(o)<30&&Math.abs(a?f.x:f.z)>.8){const dirn=a?(f.x>0?Math.PI/2:-Math.PI/2):(f.z>0?Math.PI:0),sgn=a?(f.x>0?-1:1):(f.z>0?1:-1);const w=wa(dirn+sgn*clamp(o*.022,-.35,.35)-P.yaw);P.yaw+=w*(1-clamp(ax*1.6,0,1))*2.2*dt;P.trench=a?'z':'x'}}}
  if(P.trench&&G.mode==='play'){G.trT=(G.trT||0)+dt;if(G.trT>1){G.trT=0;points(10)}}
  P.yr=(P.yaw-y0)/dt;P.pr=(P.pitch-p0)/dt;P.bank=damp(P.bank,P.steerX*.95,6,dt);
  if(P.rollT>0)P.rollT=Math.max(0,P.rollT-dt);const rl=P.rollT>0?(1-ss(0,1,P.rollT/.62))*TAU*P.rollDir:0;
  P.b=basis(P.yaw,P.pitch,P.bank);move(dt);if(P.mode!=='fly')return;P.b=basis(P.yaw,P.pitch,P.bank);P.vb=basis(P.yaw,P.pitch,P.bank+rl);
  // guns and heat
  G.aim=target(.085,cannonSpeed()*cannonLife());P.gunT-=dt;P.misT=Math.max(0,P.misT-dt);P.cool-=dt;P.muz=(P.muz||0)-dt;
  if(P.cool<0)P.heat=Math.max(0,P.heat-dt*(P.lock?2.1:2.4));if(P.lock&&P.heat<2.5){P.lock=false;sfx('cool')}
  if(fireOn&&!P.lock&&P.gunT<=0)fire();if(In.missile){In.missile=false;salvo()}
  P.fold=damp(P.fold||0,P.boosting?1:0,6,dt);
  // drone sidekick
  if(G.up.drone){const a=G.t*1.3,g=at(P.p,P.b,Math.cos(a)*7.5,3.6+Math.sin(a*1.7),3+Math.sin(a)*4);if(!P.drOn||vlen(delta(P.dr,g))>80){P.dr=g;P.drOn=1}P.dr=mixv(P.dr,g,1-Math.exp(-9*dt));P.drT-=dt;if(P.drT<0&&G.mode==='play'){P.drT=.12;let e=null,bd=Z.space?420:200;for(const o of G.near){if(o.dead||o.kind==='rock'&&o.r<4)continue;const l=vlen(delta(P.dr,o.p))*(o.kind==='rock'?1.7:1);if(l<bd){const d=norm(delta(P.dr,o.p));if(!raycast(P.dr,d,Math.max(1,l/(o.kind==='rock'?1.7:1)-o.r-2))){bd=l;e=o}}}
      P.drE=e;if(e){const d=delta(P.dr,e.p),l=vlen(d),v=e.v||V(),q=norm(V(d.x+v.x*l/330,d.y+v.y*l/330,d.z+v.z*l/330));P.drD=q;G.bolts.push({p:V(P.dr.x+q.x*2,P.dr.y+q.y*2,P.dr.z+q.z*2),d:q,s:330,t:Z.space?1.4:.7,mine:1,h:.6,c:[.4,1,.85]});P.drT=G.up.drone>1?.24:.48;sfx('drone',.7)}}}
  // station
  const STN=stn(),sd=STN?vlen(delta(P.p,STN)):1e9,pullR=230;P.launch=Math.max(0,(P.launch||0)-dt);if(P.noDock>0){P.noDock-=dt;if(sd<pullR+60)P.noDock=Math.max(P.noDock,.2)}
  if(P.launch<=0&&sd<72){const d=delta(STN,P.p),n=V(d.x/sd,d.y/sd,d.z/sd);P.p.x+=n.x*(72-sd);P.p.y+=n.y*(72-sd);P.p.z+=n.z*(72-sd);crash(n,0)}
  G.sd=sd;if(G.mode!=='play'||G.auto)return;if(P.noDock<=0&&sd<pullR)dockPull();
  skies(dt);
  if(G.mode==='play')for(const q of G.quests)if(q.ev==='pad'&&q.z===Z.kind&&q.have<q.need){const p=Z.pads[q.pad];if(Math.hypot(wd(P.p.x-p.x),wd(P.p.z-p.z))<24&&P.p.y<p.y+34){quest('pad');burst(V(p.x,p.y+3,p.z),5,'teal');points(150)}}
}
function dockPull(){
  const STN=stn();if(!STN||P.mode!=='fly'||G.mode!=='play')return;P.mode='pull';P.pt=0;P.from=V(P.p.x,P.p.y,P.p.z);const d=delta(P.p,STN);P.goal=V(P.p.x+d.x,P.p.y+d.y,P.p.z+d.z);P.f0=P.b.f;P.pl=clamp(vlen(d)/(Z.space?110:62),2.6,6);P.lock=false;P.boosting=false;P.rollT=0;G.fighters.length=0;
  say('Easy now. Hands off the guns, we have you.',4);sfx('dock');
}
function pull(dt){
  if(P.pt<P.pl-1&&In.boost&&!P.wasB){P.mode='fly';P.noDock=6;say('Breaking away',1.5);return}P.wasB=In.boost;
  P.pt+=dt;const t=clamp(P.pt/P.pl,0,1),k=t*t*(3-2*t),a=P.from,s=P.goal,b=V(a.x+P.f0.x*50,a.y+P.f0.y*50,a.z+P.f0.z*50),c=V(s.x,s.y,s.z+150),e=V(s.x,s.y,s.z+22),B=q=>{const w=[(1-q)**3,3*q*(1-q)**2,3*q*q*(1-q),q**3];return V(a.x*w[0]+b.x*w[1]+c.x*w[2]+e.x*w[3],a.y*w[0]+b.y*w[1]+c.y*w[2]+e.y*w[3],a.z*w[0]+b.z*w[1]+c.z*w[2]+e.z*w[3])};
  const p=B(k),q=B(Math.min(1,k+.02));if(k<.97){const d=norm(V(q.x-p.x,q.y-p.y,q.z-p.z)),y=Math.atan2(d.x,-d.z),dy=wa(y-P.yaw);P.yaw+=dy*Math.min(1,dt*5);P.pitch=damp(P.pitch,Math.asin(clamp(d.y,-1,1)),5,dt);P.bank=damp(P.bank,clamp(dy,-.8,.8),4,dt)}
  P.yr=0;P.p=p;P.speed=lerp(70,12,t);P.heat=Math.max(0,P.heat-dt*3);P.b=P.vb=basis(P.yaw,P.pitch,P.bank);P.v=V();P.fold=0;
  if(t>=1){P.mode='docked';P.hull=P.maxHull;P.speed=0;P.yaw=0;G.home=stn();save();sfx('dock');openDock()}
}
function undock(){const STN=stn();P.mode='fly';const s=delta(P.p,STN);P.p=V(P.p.x+s.x,STN.y,P.p.z+s.z+44);P.yaw=Math.PI;P.pitch=0;P.bank=0;P.speed=95;P.noDock=2;P.launch=3;P.inv=2;P.b=P.vb=basis(P.yaw,0,0);G.fighters.length=0;save();say('Pick a planet and fly straight at it.',4);sfx('boost')}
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
  const due=G.timers.filter(q=>q.z===Z.kind&&(q.t-=dt)<=0);if(due.length){G.timers=G.timers.filter(q=>!due.includes(q));due.forEach(q=>q.f())}
  if(P.mode==='fly')fly(dt);else if(P.mode==='pull')pull(dt);else if(P.mode==='dead'){P.deadT+=dt;P.speed=0;P.v=V();if(P.deadT>1.9&&!G.deadUI){G.deadUI=1;openDead()}}else P.v=V();
  foes(dt);arms(dt);fauna(dt);weather(dt);shots(dt);drift(dt);face.step(dt,P);if(G.score>G.high)G.high=G.score;
  // hanging dice in the cockpit: a damped pendulum pushed by turns
  const D=G.dice=G.dice||{a:0,v:0,b:0,w:0};D.v+=(-D.a*34-D.v*1.5-P.yr*9*Math.min(1,P.speed/60)+(G.swing||0)*4)*dt;D.a=clamp(D.a+D.v*dt,-1.35,1.35);D.w+=(-D.b*34-D.w*1.5+P.pr*8-(P.kick||0)*14)*dt;D.b=clamp(D.b+D.w*dt,-1,1);G.swing=0;
}
// ---------- between worlds: one flight, up through the clouds and out, or down through them and in
// Every spot on the ground has its place on the globe seen from space. The change of world happens in the thick of the cloud.
const SKYTOP=462,SHELL=70;
function nearWorld(){let b=null;for(const k in WORLDS){const w=WORLDS[k],d=delta(w.p,P.p),l=vlen(d),a=l-w.r;if(!b||a<b.a)b={k,w,a,n:V(d.x/l,d.y/l,d.z/l)}}return b}
function globe(k){const w=WORLDS[k],t=k==='ffl1'?STN1:STN2;return{x0:k==='ffl1'?Zones.ffl1.TX[1]:W/2,lon0:Math.atan2(t.x-w.p.x,-(t.z-w.p.z))}}
function axes(lon,lat){const c=Math.cos(lon),s=Math.sin(lon),C=Math.cos(lat),S=Math.sin(lat);return{n:V(s*C,S,-c*C),e:V(-c,0,-s),h:V(-s*S,C,c*S)}}
function turnTo(yaw,pitch){const y=yaw-P.yaw,p=pitch-P.pitch;P.yaw=yaw;P.pitch=pitch;Cam.yaw+=y;Cam.pitch+=p;P.b=P.vb=basis(P.yaw,P.pitch,P.bank)}
function passOut(){
  const k=Z.kind,w=WORLDS[k],g=globe(k),A=axes(g.lon0-wd(P.p.x-g.x0)/W*TAU,.25+(.5-mod(P.p.z,W)/W)*.7),f=P.b.f,y=Math.max(f.y,.3),d=norm(V(A.e.x*f.x+A.n.x*y-A.h.x*f.z,A.e.y*f.x+A.n.y*y-A.h.y*f.z,A.e.z*f.x+A.n.z*y-A.h.z*f.z));
  enterZone('space');const r=w.r+SHELL+2;P.p=V(w.p.x+A.n.x*r,w.p.y+A.n.y*r,w.p.z+A.n.z*r);turnTo(Math.atan2(d.x,-d.z),Math.asin(clamp(d.y,-1,1)));P.leave=1;P.arrive=0;P.hold=P.pitch;P.inv=Math.max(P.inv,1);
  say(G.seen.space?'Open space':'Open space. The stations are out here.',3.5);G.seen.space=1;foes(0)}
function passIn(k){
  const o=nearWorld(),g=globe(k),lat=clamp(Math.asin(clamp(o.n.y,-1,1)),-.09,.59),lon=Math.atan2(o.n.x,-o.n.z),A=axes(lon,lat),f=P.b.f;
  enterZone(k);P.p=V(mod(g.x0-wa(lon-g.lon0)/TAU*W,W),SKYTOP,mod((.5-(lat-.25)/.7)*W,W));turnTo(Math.atan2(dot(f,A.e),dot(f,A.h)),clamp(Math.asin(clamp(dot(f,A.n),-1,1)),-.8,-.42));P.arrive=1;P.leave=0;P.inv=Math.max(P.inv,1);P.speed=Math.min(P.speed,135);
  say(WORLDS[k].name,3);if(!G.seen[k]){G.seen[k]=1;points(500)}foes(0)}
// called every step in flight: when to change worlds, and the wind and fire on the way
function skies(dt){
  const m=Gfx.mist[3]/.028;
  if(Z.space){const o=nearWorld(),into=-dot(P.b.f,o.n);
    if(P.leave&&(o.a>260||o.a>110&&into>0))P.leave=0;
    if(o.a<900&&into>.5)wantZone(o.k,true);
    if(o.a<SHELL){if(into>0){if(Zones[o.k])return passIn(o.k);say('Coming in through the clouds',.3)}const r=o.w.r+SHELL;P.p=V(o.w.p.x+o.n.x*r,o.w.p.y+o.n.y*r,o.w.p.z+o.n.z*r)}
    // the nose glows on the way down
    if(into>.3&&o.a<330&&m<.8&&P.speed>70){if(!G.low)G.shake=Math.max(G.shake,.22);for(let i=0;i<2;i++){const a=rnd(TAU),q=rnd(2,6.5);add({m:'bolt',p:at(P.p,P.b,Math.cos(a)*q,Math.sin(a)*q*.7,-9),v:V(P.v.x*.45,P.v.y*.45,P.v.z*.45),s:.3,g:0,t:0,l:.38,col:pick([[1,.55,.2],[1,.8,.45],[1,.4,.15]]),glow:1,along:1})}}
  }else{
    if(P.arrive&&P.p.y<345)P.arrive=0;
    if(P.p.y>300&&P.pitch>.1&&G.msgT<=0)say('Keep climbing to leave '+(Z.kind==='ffl1'?'FFL1':'the planet'),1.2);
    if(P.p.y>SKYTOP){if(P.b.f.y>0)return passOut();P.p.y=SKYTOP}
  }
  // wisps rushing past
  if(m>.12&&rnd()<.55){const c=(Z.space?ENV[nearWorld().k]:Gfx.env).cloud,a=rnd(TAU),q=rnd(5,22);add({m:'puff',p:at(P.p,P.b,Math.cos(a)*q,Math.sin(a)*q*.7,-rnd(50,90)),v:V(),s:rnd(.8,2.2),g:1.5,t:0,l:rnd(.7,1.1),c:[c,c,c,c],glow:.5})}
}
// how much cloud and air is around the ship, for the renderer
function atmos(){
  let c,a,m,k;if(Z.space){const o=nearWorld(),e=ENV[o.k];c=e.cloud;a=e.air;m=1-ss(SHELL+6,210,o.a);k=.92*(1-ss(110,620,o.a))}else{c=Gfx.env.cloud;a=Gfx.env.air;m=ss(372,SKYTOP-8,P.p.y);k=.9*ss(170,430,P.p.y)}
  Gfx.mist=[c[0],c[1],c[2],.028*m];Gfx.air=[a[0],a[1],a[2],k];Gfx.cloudy=m}
// ---------- animals and weather
function hitAnimal(a){if(a.tum>0||G.mode!=='play')return;a.tum=1.2;a.fear=4;breakChain();G.score=Math.max(0,G.score-150);G.pop={p:V(a.p.x,a.p.y+4,a.p.z),s:'−150',t:1};say('Don’t hurt the animals! That cost you points.',2.5);sfx('no');for(let i=0;i<4;i++)add({m:'puff',p:V(a.p.x,a.p.y+1,a.p.z),v:V(rnd(-6,6),rnd(1,5),rnd(-6,6)),s:1,g:2.5,t:0,l:.8,c:[[.85,.75,.55],[.8,.7,.5],[.7,.6,.45],[.6,.5,.4]],glow:0})}
G.pets=[];
function fauna(dt){
  G.pets=[];const live=G.mode==='play'&&P.mode==='fly';
  for(const a of G.animals){
    const d=delta(P.p,a.p),l=vlen(d);if(l>850)continue;const K=ANIMALS[a.k];if(l<420)G.pets.push(a);a.tum=Math.max(0,a.tum-dt);a.fear=Math.max(0,a.fear-dt);
    if(a.k==='bird'){const t=G.t*.16+a.h.id*2,cx=a.h.x+Math.cos(t)*120,cz=a.h.z+Math.sin(t)*120;if(live&&l<95)a.fear=2.2;const k=a.fear>0?5:1,gx=cx+a.ox*k,gy=a.h.y+a.oy*k+Math.sin(G.t+a.ph)*2,gz=cz+a.oz*k,q=V(wd(gx-a.p.x),gy-a.p.y,wd(gz-a.p.z)),m=vlen(q)||1,s=clamp(m*1.2,6,K.v*(a.fear>0?2.2:1.3));a.p.x+=q.x/m*s*dt;a.p.y+=q.y/m*s*dt;a.p.z+=q.z/m*s*dt;a.yaw+=wa(Math.atan2(-Math.sin(t)*(1)+q.x*.05,-(Math.cos(t)+q.z*.05))-a.yaw)*Math.min(1,dt*3);a.ph+=dt*(a.fear>0?16:8)}
    else if(a.k==='dolphin'){const t=G.t*.22+a.h.id,r=46+a.ox;a.p.x=a.h.x+Math.cos(t+a.oz*.03)*r;a.p.z=a.h.z+Math.sin(t+a.oz*.03)*r;const u=G.t*1.5+a.ph;a.p.y=3.5+Math.sin(u)*5.5;a.pitch=Math.cos(u)*.75;a.yaw=Math.atan2(-Math.sin(t+a.oz*.03),-Math.cos(t+a.oz*.03));if(Math.abs(a.p.y-6)<.35&&l<300&&rnd()<.4)add({m:'puff',p:V(a.p.x,6.3,a.p.z),v:V(rnd(-3,3),5,rnd(-3,3)),s:.4,g:1.4,t:0,l:.5,c:[[1,1,1],[1,1,1],[.85,.95,1],[.7,.9,1]],glow:.3})}
    else{
      if(live&&l<120&&P.p.y<a.p.y+80&&a.fear<=.2){if(a.fear<=0&&a.h.id>=0&&!G.seen['h'+Z.kind+a.h.id]){G.seen['h'+Z.kind+a.h.id]=1;points(100,a.p);quest('herd');say('Herd spotted: '+{elephant:'elephants',giraffe:'giraffes',zebra:'zebras',gazelle:'gazelles',lion:'lions',rhino:'rhinos'}[a.k],2)}a.fear=rnd(2,3.6);a.dir=Math.atan2(d.x,-d.z)+rnd(-.6,.6)}
      if(rnd()<dt*.25&&a.fear<=0){a.walk=rnd()<.55;a.dir=a.h.x!==undefined&&Math.hypot(wd(a.p.x-a.h.x),wd(a.p.z-a.h.z))>55?Math.atan2(wd(a.h.x-a.p.x),-wd(a.h.z-a.p.z)):rnd(TAU)}
      const s=a.tum>0?6:a.fear>0?K.v:a.walk?3.2:0;a.sp=damp(a.sp||0,s,4,dt);a.yaw+=clamp(wa(a.dir-a.yaw),-3.4*dt,3.4*dt);
      if(a.sp>.2){const fx=Math.sin(a.yaw),fz=-Math.cos(a.yaw),h=height(a.p.x+fx*5,a.p.z+fz*5),m=matAt(a.p.x+fx*7,a.p.z+fz*7);if(Math.abs(h-a.p.y)>4.5||m===7)a.dir=a.yaw+1.6+rnd(.8);else{a.p.x+=fx*a.sp*dt;a.p.z+=fz*a.sp*dt}a.ph+=dt*(2+a.sp*.5)}
      a.p.y=damp(a.p.y,height(a.p.x,a.p.z),9,dt);
      if(a.fear>0&&a.sp>12&&l<260&&rnd()<dt*3)add({m:'puff',p:V(a.p.x,a.p.y+.6,a.p.z),v:V(0,2,0),s:.7,g:2.2,t:0,l:.8,c:[[.85,.72,.5],[.85,.72,.5],[.8,.68,.48],[.75,.62,.45]],glow:0})}
    if(live&&l<K.r+2.6&&P.rollT<=0)hitAnimal(a)}
}
function weather(dt){
  if(Z.kind==='desert'){G.stormT-=dt;if(G.stormT<0){G.stormOn=!G.stormOn;G.stormT=G.stormOn?rnd(14,19):rnd(35,55);if(G.stormOn)say('Sandstorm! Hold it steady',3)}
    G.storm=damp(G.storm,G.stormOn&&P.p.y<330?1:0,.8,dt);
    if(G.storm>.2&&rnd()<G.storm*.8){const q=at(P.p,P.b,rnd(-40,40),rnd(-12,22),-rnd(30,110));add({m:'bolt',p:q,v:V(70,rnd(-3,6),45),s:.4,g:0,t:0,l:.7,col:[1,.78,.5],glow:.4})}}
  else G.storm=0;Gfx.far=lerp(Gfx.env.far,210,G.storm);
}
// ---------- jobs
function offers(){
  const at=stn().at,world=pick(['ffl1','safari','desert','coast']),wn=k=>k==='ffl1'?'FFL1':'the '+WORLDS[k].name.toLowerCase(),n=(a,b)=>a+Math.floor(rnd(b-a+1)),J=(ev,need,name,pay,pts,x)=>({ev,need,name,pay,pts,have:0,...x});
  const mk=[()=>{const q=n(3,5);return J('turret',q,`Knock out ${q} gun batteries`,q*45,q*100)},()=>{const q=n(2,4);return J('fighter',q,`Shoot down ${q} fighters`,q*60,q*120)},()=>{const k=WORLDS[world].spec;return J('spec-'+k,1,`Find a ${SPECS[k].one} on ${wn(world)}`,world==='ffl1'?140:230,300)},
    ()=>{const p=rnd(8)|0;return J('pad',1,`Drop a parcel on pad ${p+1} on ${wn(world)}`,world==='ffl1'&&!at?130:260,400,{pad:p,z:world})},()=>{const q=pick([30,50,80]);return J('scrap',q,`Collect ${q} scrap`,q*2,q*5)},()=>{const g=pick(Object.keys(GOODS)),q=n(2,3);return J('sell-'+g+'-'+at,q,`Bring ${q} ${q>1&&g==='ingot'?'refined ingots':q>1&&g==='relic'?'old relics':GOODS[g].one} to ${at?'Crossroads':'FFL1 Station'}`,q*48,q*110)},
    ()=>{const q=n(2,3);return J('cage',q,`Free the animals from ${q} poachers’ cages`,q*90,q*200)},()=>{const q=n(3,5);return J('herd',q,`Safari: fly low past ${q} herds`,q*45,q*120)},()=>{const q=n(2,3);return J('ship',q,`Sink ${q} raider ships off the castle coast`,q*85,q*180)},()=>{const q=n(4,6);return J('jar',q,`Crack ${q} relic jars on the desert planet`,q*35,q*70)},()=>{const q=n(4,6);return J('mine',q,`Clear ${q} floating mines`,q*28,q*70)}];
  G.offers=[];while(G.offers.length<4){const o=pick(mk)();if(!G.offers.concat(G.quests).some(q=>q.ev===o.ev))G.offers.push(o)}
}
