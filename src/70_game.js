// ===================== GAME: fixed 90 steps a second, no drawing in here =====================
const RAW=(()=>{try{return JSON.parse(store.get('save'))||{}}catch(e){return{}}})();
const SAVE=Object.assign({rv:0,junk:{ore:0},parts:{},ups:{},ship:'unga',best:{junk:0,time:0,level:0,parts:0},price:{ore:1},runs:0,method:-1},RAW);
{const o='rust';for(const k of['junk','price'])if(SAVE[k]&&SAVE[k][o]!==undefined){SAVE[k].ore=SAVE[k][o];delete SAVE[k][o]}} // saves from before the refinery moon
for(const u of UPS){SAVE.ups[u.k]=clamp(SAVE.ups[u.k]|0,0,3);SAVE.parts[u.p]=SAVE.parts[u.p]||[0,0,0]}
const saveNow=()=>store.set('save',JSON.stringify(SAVE));
if(!SHIPS[SAVE.ship])SAVE.ship='unga';
const ship=()=>SHIPS[SAVE.ship];
const statAt=(k,l)=>{const v=UPS.find(u=>u.k===k).v[l],m=ship()[k==='cool'?'fire':k]||1;return m===1?v:k==='cool'?v*m:round(v*m)};
const stat=k=>statAt(k,SAVE.ups[k]);
function setShip(k){if(!SHIPS[k])return;SAVE.ship=k;G.s.hull=stat('hull');G.plates=4;G.face='idle';G.calm=0;saveNow()} // money, junk and upgrades stay put
function bark(k,c=C.gold){const t=ship().say[k];if(!t||G.time<(G.barkT||0))return;G.barkT=G.time+(k==='crash'?0:6);say(t,c,2.6)}
const G={mode:'title',scene:'planet',W:null,time:0,
  s:{p:[1000,60,600],h:0,pt:0,bank:0,roll:0,rollT:0,rollDir:1,rollCd:0,v:128,kick:[0,0,0],hull:100,heat:0,locked:0,inv:0,hurt:0,boost:0,shootCd:0},
  in:{x:0,y:0,boost:0,fire:0,idle:0},st:{x:0,y:0},
  run:null,bolts:[],shots:[],junk:[],loose:[],parts:[],near:[],nearT:0,geys:[],geyT:0,warden:null,parters:[],
  combo:0,comboT:0,msg:[],flash:[0,0,0,0],shake:0,face:'idle',faceT:0,target:null,cloud:0,glance:0,view:1,vw:[0,1,0],sp:null,hint:0,groanT:5,plates:4,tally:null};
const rel=(e,p=G.s.p)=>G.scene==='planet'?[wrapD(e[0]-p[0]),e[1]-p[1],wrapD(e[2]-p[2])]:[e[0]-p[0],e[1]-p[1],e[2]-p[2]];
const fwdOf=(h,p)=>[sin(h)*cos(p),sin(p),cos(h)*cos(p)];
function say(t,c=C.ivory,d=2.2,big=0){G.msg=G.msg.filter(m=>m.t!==t);G.msg.push({t,c,d,big});if(G.msg.length>3)G.msg.shift()}
function face(f,t=1.2){if(G.face==='nap'&&f!=='nap')G.calm=0;G.face=f;G.faceT=t}

// ---- the world as physics sees it: the same heights and the same shapes as the picture
function groundH(x,z){const H=G.W.H;x/=6;z/=6;const i=floor(x),j=floor(z),a=x-i,b=z-j,k=(p,q)=>H[((q&1023)<<10)+(p&1023)];return(k(i,j)*(1-a)+k(i+1,j)*a)*(1-b)+(k(i,j+1)*(1-a)+k(i+1,j+1)*a)*b}
const HITN=[0,1,0];
function solid(x,y,z,r,shot){ // -1 free, -2 ground, else shape number. Sets HITN
  const W=G.W;if(y>420)return-1;
  const g=groundH(x,z);if(y-r<g){const e=4,a=groundH(x-e,z)-groundH(x+e,z),b=groundH(x,z-e)-groundH(x,z+e),l=hypot(a,2*e,b);HITN[0]=a/l;HITN[1]=2*e/l;HITN[2]=b/l;return-2}
  const c=(((floor(z/48)&127)<<7)+(floor(x/48)&127))*4;if(y-r>W.cells[c+3])return-1;
  const n=W.cells[c+1],o=W.cells[c],s=W.shapes;
  for(let j=0;j<n;j++){
    const id=W.list[o+j],q=id*8,k=s[q+3]&7;if(k===7||(shot&&k===5))continue;
    const py=y-s[q+1],h=s[q+5];if(py<-r||py>h+r)continue;
    const dx=wrapD(x-s[q]),dz=wrapD(z-s[q+2]),cs=cos(s[q+7]),sn=sin(s[q+7]),lx=cs*dx-sn*dz,lz=sn*dx+cs*dz,a=s[q+4],b=s[q+6];let nx=0,ny=0,nz=0,hit=0;
    if(k===0||k===5){if(abs(lx)<a+r&&abs(lz)<b+r){hit=1;const ex=a+r-abs(lx),ez=b+r-abs(lz),ey=min(h+r-py,py+r);if(ey<ex&&ey<ez)ny=py>h/2?1:-1;else if(ex<ez)nx=sign1(lx);else nz=sign1(lz)}}
    else if(k===4){const cy=py-a,d=hypot(lx,cy);if(d<a+r&&abs(lz)<b+r){hit=1;if(b+r-abs(lz)<a+r-d)nz=sign1(lz);else{nx=lx/(d||1);ny=cy/(d||1)}}}
    else{let R=a;if(k===3)R=a+(b-a)*clamp(py/h);if(k===2)R=a*sqrt(max(0,1-(py/h)**2));const d=hypot(lx,lz);if(d<R+r){hit=1;if(h+r-py<R+r-d)ny=1;else{nx=lx/(d||1);nz=lz/(d||1);if(k===2)ny=.5}}}
    if(hit){const l=hypot(nx,ny,nz)||1;HITN[0]=(cs*nx+sn*nz)/l;HITN[1]=ny/l;HITN[2]=(-sn*nx+cs*nz)/l;return id}
  }
  return-1;
}
const sign1=x=>x<0?-1:1;
function clearLine(a,d,skip){const L=hypot(...d),n=ceil1(L/7);for(let i=2;i<n;i++){const t=i/n;if(solid(a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t,0,true)!==-1)return false}return true}
const ceil1=x=>Math.ceil(x);
function trenchNear(x,z){let b=1e9,r=null;for(const t of MOON.trenches){const d=trenchDist(t,x,z);if(abs(d)<abs(b)){b=d;r=t}}return[r,b]}
function trenchHeading(t,s,h){const d=trenchAt(t,s)[1];let a=t.ax?atan2(1,d):atan2(d,1);if(cos(a-h)<0)a+=PI;return a}

// ---- setting up a planet
function planetReady(W){
  G.arms=W.arms.map(a=>{const y0=atan2(a[4],a[6]),dy=wrapA(atan2(a[7],a[9])-y0);return{p:[a[0],a[1],a[2]],k:a[3],low:a[5],fire:[a[7],a[8],a[9]],y0,dy:abs(dy)<.01?PI:dy,ph:a[10],per:9+a[10]*3}});G.falls=[];G.fallT=1;
  G.W=W;W.orig=W.shapes.slice();W.owner=new Map();
  G.tg=W.targets.map(t=>({type:t.type,p:[t.x,t.y,t.z],r:t.r,shapes:t.shapes,hp:0,dead:0,cd:rnd(1,3),warn:0,aim:0,wake:random(),bob:0}));
  G.tg.forEach(t=>t.shapes.forEach(i=>W.owner.set(i,t)));
  for(const t of MOON.trenches)for(let s=120;s<MAP;s+=205){const[c,d]=trenchAt(t,s),o=rnd(-26,26),n=sqrt(1+d*d),p=t.ax?[s-o*d/n,rnd(24,50),c+o/n]:[c+o/n,rnd(24,50),s-o*d/n];if(abs(s%410)<205)G.tg.push({type:'mine',p,r:6,shapes:[],hp:0,dead:0,bob:rnd(9)});}
  for(let i=0;i<190;i++)G.tg.push({type:'rock',p:[rnd(MAP),rnd(125,230),rnd(MAP)],r:9,shapes:[],hp:0,dead:0,bob:rnd(9),m:i%3});
  G.tg=G.tg.filter(t=>t.shapes.length||solid(t.p[0],t.p[1],t.p[2],9)===-1);healPlanet(false);
}
function healPlanet(push=true){const W=G.W;for(const t of G.tg){if(t.dead)for(const i of t.shapes){W.shapes.set(W.orig.subarray(i*8,i*8+8),i*8);if(push)pushShape(W,i)}t.dead=0;t.hp=T.hp[t.type];t.warn=0;t.cd=rnd(.5,3)}}
function onTrench(i,s,y){const t=MOON.trenches[i],[c,d]=trenchAt(t,s);return{p:t.ax?[s,y,c]:[c,y,s],h:t.ax?atan2(1,d):atan2(d,1)}}

// ---- runs
const newRun=()=>({t:0,level:1,top:1,junk:0,parts:[],kills:0,warned:0});
function resetShip(){const s=G.s;G.marks=[];G.gulp=0;G.calm=0;s.hull=stat('hull');s.heat=0;s.locked=0;s.inv=1;s.kick=[0,0,0];s.rollT=0;G.plates=4;G.combo=0;G.shots=[];G.bolts=[];G.junk=[];G.loose=[];G.geys=[];G.warden=null}
function startGame(){ // from the title: straight into the clouds above the moon
  G.mode='fly';resetShip();G.run=newRun();dropIn(0,3000);G.hint=0;
}
function dropIn(ti,s){
  const o=onTrench(ti,s,T.dropAlt),q=G.s;G.scene='planet';G.mode='fly';G.parters=[];G.target=null;q.p=o.p;q.h=o.h;q.pt=-.62;q.bank=0;q.v=190;q.kick=[0,0,0];G.st.x=G.st.y=0;G.in.idle=9;G.assist=1;G.assistT=1.3;IN.mouse=null;G.near=[];G.nearT=0;G.warden=null;G.geys=[];G.falls=[];
  healPlanet();if(!G.run)G.run=newRun();q.inv=1.5;say(MOON_NAME,C.gold,3.2,1);say(MOON_LINE,C.ivory,3.2);SFX.boost();G.snap=1;
}
function enterSpace(){
  const q=G.s;G.scene='space';G.mode='fly';G.assist=0;G.near=[];G.loose=[];G.parters=[];G.target=null;q.p=[0,0,2450];q.h=.04;q.pt=0;q.bank=0;q.v=stat('boost');q.kick=[0,0,0];G.glance=2.4;G.shots=[];G.junk=[];G.bolts=[];G.geys=[];G.warden=null;G.snap=1;G.st.x=G.st.y=0;
  G.left=1;makeSpace();say('CLEAR OF THE CLOUDS',C.green,2.6);
}
const STATION=[240,110,6350];
function makeSpace(){
  G.rocks=[];for(let i=0;i<46;i++)G.rocks.push({type:'rock',p:[rnd(-900,900),rnd(-420,460),rnd(2900,5500)],r:9,hp:T.hp.rock,dead:0,bob:rnd(9),m:i%3,shapes:[]});
  G.rocks=G.rocks.filter(r=>hypot(r.p[0],r.p[1])>90);
}
const BALLS=[0,0,0,1800,-13000,1600,9000,1300,13500,-900,8000,1200];

// ---- hurting and dying
function hurt(n,why,by){
  const s=G.s;if(s.inv>0||G.mode!=='fly')return;if(by)n*=T.hitMul[min(5,G.run.level)-1];
  s.hull-=n;s.hurt=T.patchPause;s.inv=.35;G.flash=[1,.35,.16,.9];G.shake=max(G.shake,.9);face('wince',1);SFX.hit();if(why==='FLEW INTO THE SCENERY'&&s.hull>0)bark('wall');
  for(let i=0;i<10;i++)puff(3,[s.p[0]+rnd(-4,4),s.p[1]+rnd(-2,2),s.p[2]+rnd(-4,4)],.35,.5,[1,.7,.35],[rnd(-50,50),rnd(-20,60),rnd(-50,50)],1);
  if(s.hull<=0)wreckShip(why);
}
function wreckShip(why){
  const s=G.s;s.hull=0;G.mode='crash';G.crashT=0;G.why=why;boom(s.p,1.7);face('betrayed',5);G.barkT=0;bark('crash');
  const lost=round(SAVE.junk.ore*T.wreckLoss);SAVE.junk.ore-=lost;G.run.lost=lost;G.run.lostParts=G.run.parts.length;G.run.parts=[];G.run.wrecked=1;saveNow();
}
function finishRun(){
  const r=G.run;if(!r){G.tally=null;return}for(const p of r.parts)SAVE.parts[p.k][p.g]++;
  const b=SAVE.best;r.best={...b};if(!r.wrecked){b.junk=max(b.junk,r.junk)}b.time=max(b.time,r.t);b.level=max(b.level,r.top);b.parts=max(b.parts,r.parts.length);
  SAVE.runs++;SAVE.price.ore=clamp(.75+random()*.5,.75,1.25);G.tally=r;G.run=null;saveNow();
}
// ---- effects
function puff(kind,p,size,life,col,v=[0,0,0],grav=0,stretch=0,grow=0){if(G.parters.length<1100)G.parters.push({k:kind,p:[...p],s:size,t:0,l:life,c:col,v,g:grav,st:stretch,gr:grow,sd:random()})}
function boom(p,k=1){
  const n=round(9*k);for(let i=0;i<n;i++)puff(0,[p[0]+rnd(-8,8)*k,p[1]+rnd(-5,8)*k,p[2]+rnd(-8,8)*k],rnd(7,13)*k,rnd(.6,1.15),[1,1,1],[rnd(-26,26)*k,rnd(0,34)*k,rnd(-26,26)*k],0,0,8);
  for(let i=0;i<5*k;i++)puff(1,[p[0]+rnd(-9,9)*k,p[1]+rnd(0,12)*k,p[2]+rnd(-9,9)*k],rnd(9,15)*k,rnd(1.8,3.2),[.17,.14,.19],[rnd(-6,6),rnd(9,20),rnd(-6,6)],0,0,7);
  puff(2,p,7*k,.5,[1,.84,.55],[0,0,0],0,0,95*k);
  for(let i=0;i<14*k;i++)puff(3,p,.55,rnd(.4,.9),[1,.62,.2],[rnd(-95,95),rnd(0,115),rnd(-95,95)],90,1);
  for(let i=0;i<7*k;i++)puff(4,p,rnd(1,2.6)*k,rnd(.9,1.6),pick([K.slate,K.bone,K.trim,K.dark]),[rnd(-60,60),rnd(10,85),rnd(-60,60)],85);
  const d=hypot(...rel(p));SFX.boom(clamp(k*(1-d/1300),.12,1.6));if(d<240)G.shake=max(G.shake,.65*k*(1-d/240));
}
// ---- kills, junk and parts
function kill(t){
  const s=G.s,sp=G.scene==='space';t.dead=1;
  if(t.shapes.length){const S=G.W.shapes;t.shapes.forEach((i,n)=>{const o=i*8;if(n){S[o+3]=7+8*7}else{S[o+3]=0+8*7;S[o+5]=min(4,S[o+5]*.2);S[o+4]*=.9;if(S[o+6]<1)S[o+6]=S[o+4]}pushShape(G.W,i)})}
  boom(t.p,{tank:1.1,battery:1.2,furnace:2.1,hauler:1.7,mine:.8,rock:.8,warden:3.2}[t.type]);
  G.combo=G.comboT>0?min(T.comboMax,G.combo+1):1;G.comboT=T.comboTime;G.run&&G.run.kills++;
  const lv=G.run?min(5,G.run.level):1,mul=T.junkMul[lv-1]*(1+T.comboJunk*(G.combo-1)),tot=round(T.junk[t.type]*mul),n=clamp(round(tot/14),3,22);
  for(let i=0;i<n;i++)G.junk.push({p:[t.p[0]+rnd(-6,6),t.p[1]+rnd(0,8),t.p[2]+rnd(-6,6)],v:[rnd(-34,34),rnd(8,46),rnd(-34,34)],n:tot/n,t:0,r:random(),c:pick([K.ore,K.ore,K.slate,K.band1])});
  if(!sp){const ch=T.partChance[t.type]||0,cnt=t.type==='warden'?3:random()<ch?1:0;for(let i=0;i<cnt;i++){const g=t.type==='warden'?2:pick(T.partGrades[lv-1]);G.loose.push({p:[t.p[0]+rnd(-9,9)*cnt,t.type==='warden'?max(groundH(t.p[0],t.p[2])+25,45):t.p[1]+14,t.p[2]+rnd(-9,9)*cnt],k:random()<.5?'bulkhead':'winch',g,t:26})}}
  // tanks set their neighbours off
  if(t.type==='tank')for(const o of G.near)if(!o.dead&&o!==t&&o.type!=='battery'&&hypot(...rel(o.p,t.p))<27)o.fuse=.12+random()*.18;
  face('grin',1.5);
}
function hitTarget(t,p,k=1){if(t.dead)return;t.hp-=k*T.hp.battery/stat('bolts');t.lit=.12;for(let i=0;i<4;i++)puff(3,p,.4,.3,[1,.85,.5],[rnd(-45,45),rnd(0,55),rnd(-45,45)],60,1);SFX.clank();if(t.hp<=0.001)kill(t)}
function gainJunk(n){
  const cap=stat('hold'),a=SAVE.junk.ore;SAVE.junk.ore=max(a,min(cap,a+n));G.gulp=.5;const got=SAVE.junk.ore-a;if(G.run)G.run.junk+=got;
  if(a<cap&&SAVE.junk.ore>=cap){say('HOLD FULL',C.gold,3,1);G.barkT=0;bark('full');say('STAY FOR PARTS, OR GET OUT?',C.ivory,3);SFX.part()}
}
// ---- one step of the world
function step(dt){
  const s=G.s;G.time+=dt;G.faceT-=dt;G.gulp=max(0,(G.gulp||0)-dt);
  if(G.faceT<0){G.calm=(G.calm||0)+dt;if(G.in.fire||G.in.boost||G.mode!=='fly')G.calm=0;G.face=G.calm>14&&SAVE.ship==='panda'?'nap':'idle'}
  for(const m of G.marks||[])m.t+=dt;if(G.marks&&G.marks.length&&G.marks[0].t>9)G.marks.shift();
  for(const m of G.msg)m.d-=dt;G.msg=G.msg.filter(m=>m.d>0);
  G.flash[3]=max(0,G.flash[3]-dt*2.4);G.shake=max(0,G.shake-dt*2.2);if(G.glance>0)G.glance-=dt;
  stepParticles(dt);
  if(G.mode==='trade')return;
  if(G.mode==='dock'||G.mode==='undock'){stepDock(dt);return}
  if(G.mode==='crash'){stepCrash(dt);return}
  if(!G.W&&G.scene==='planet')return;
  const planet=G.scene==='planet',title=G.mode==='title',I=G.in;
  // steering
  let tx=clamp(I.x,-1,1),ty=clamp(I.y,-1,1);const idle=abs(tx)<.06&&abs(ty)<.06;I.idle=idle?I.idle+dt:0;
  G.assistT=(G.assistT||0)-dt;if(G.assist&&!idle&&G.assistT<=0)G.assist=0; // the first second out of the clouds always points down
  if(title||(G.assist&&planet)){[tx,ty]=autoSteer(title?34:44);if(G.assist&&s.p[1]<75&&abs(s.pt)<.12)G.assist=0}
  else if(!planet&&idle&&I.idle>.7){const goal=G.left?STATION:[0,0,0],d=rel(goal),e=wrapA(atan2(d[0],d[2])-s.h),v=atan2(d[1],hypot(d[0],d[2]))-s.pt;tx=clamp(e*1.6,-1,1)*T.drift*1.6;ty=clamp(v*2,-1,1)*T.drift*1.6}
  const st=G.st,k=min(1,dt*9);st.x+=(tx-st.x)*k;st.y+=(ty-st.y)*k;
  const bo=(I.boost&&!title)?1:0;if(bo&&!s.boostOn)SFX[SAVE.ship==='panda'?'kettle':'boost']();s.boostOn=bo;s.boost+=(bo-s.boost)*min(1,dt*4);if(bo&&G.faceT<0)G.face='bellow';
  const tr=lerp(T.turn,T.turnBoost,s.boost)*ship().turn;let yaw=st.x*tr,pit=st.y*T.pitch*ship().turn;
  if(planet&&!title){
    if(abs(st.y)<.08&&!G.assist)pit-=clamp(s.pt*1.5,-.8,.8);
    // a gentle nudge back to the middle of the trench
    if(s.p[1]<62&&abs(tx)<.35&&!G.assist){const[t,d]=trenchNear(s.p[0],s.p[2]);if(abs(d)<64){const along=t.ax?s.p[0]:s.p[2],a=trenchHeading(t,along+(cos(s.h-(t.ax?PI/2:0))>0?90:-90),s.h),side=t.ax?-1:1,off=d*side*(cos(a-(t.ax?PI/2:0))>0?1:-1);yaw+=clamp(wrapA(a-s.h)*1.7-off*.012,-.75,.75)*(1-abs(tx)/.35)*.9}}
  }
  s.h=wrapA(s.h+yaw*dt);s.pt=clamp(s.pt+pit*dt,-T.maxPitch,T.maxPitch);
  s.bank+=(clamp(st.x*.95+yaw*.15,-1.15,1.15)-s.bank)*min(1,dt*6);
  // barrel roll
  s.rollCd-=dt;if(I.roll){I.roll=0;if(s.rollT<=0&&s.rollCd<=0&&!title){s.rollT=T.rollTime;s.rollDir=st.x<-.1?-1:st.x>.1?1:random()<.5?-1:1;SFX.roll()}}
  if(s.rollT>0){s.rollT-=dt;s.roll=s.rollDir*TAU*smooth(0,1,1-s.rollT/T.rollTime);if(s.rollT<=0){s.roll=0;s.rollCd=T.rollCool}}
  if(s.rollT>0)G.suck=.9;G.suck=max(0,(G.suck||0)-dt);const top=lerp(T.cruise,stat('boost'),bo)*(G.grab>0?.35:1);G.grab=max(0,(G.grab||0)-dt);s.v+=(top-s.v)*min(1,dt*T.accel*(bo?1.5:1));
  // move in short steps
  const f=fwdOf(s.h,s.pt),mv=[0,1,2].map(i=>(f[i]*s.v+s.kick[i])*dt+(i===0?cos(s.h)*(s.rollT>0?s.rollDir*34:0)*dt:i===2?-sin(s.h)*(s.rollT>0?s.rollDir*34:0)*dt:0));
  for(let i=0;i<3;i++)s.kick[i]*=1-min(1,dt*3.2);
  const len=hypot(...mv),n=max(1,Math.ceil(len/1.8));
  for(let i=0;i<n;i++){
    const p=s.p;p[0]+=mv[0]/n;p[1]+=mv[1]/n;p[2]+=mv[2]/n;
    const hitId=planet?solid(p[0],p[1],p[2],T.shipRadius*.62):-1;if(hitId!==-1){
      const ow=hitId>=0&&s.rollT>0&&ship().ram&&!title&&G.W.owner.get(hitId);if(ow&&!ow.dead&&ow.hp<=T.hp.battery){kill(ow);say('SAWN UP',C.gold,1);SFX.saw();continue} // the buzz saw goes through it
      let g=0;const N=[...HITN];while(solid(p[0],p[1],p[2],T.shipRadius*.62)!==-1&&g++<14){p[0]+=HITN[0]*1.2;p[1]+=HITN[1]*1.2+.15;p[2]+=HITN[2]*1.2}
      if(g>=14)p[1]=max(p[1],groundH(p[0],p[2])+8)+6;
      const into=-(f[0]*N[0]+f[1]*N[1]+f[2]*N[2]);if(into>0){const d=f.map((x,j)=>x+N[j]*into*1.25),l=hypot(...d);s.h=atan2(d[0],d[2]);s.pt=clamp(Math.asin(clamp(d[1]/l,-1,1)),-.9,.9)}
      s.kick=N.map(x=>x*52);s.v*=.72;if(!title){hurt(T.dmg.crash*(.6+.7*clamp(into)),'FLEW INTO THE SCENERY');if(G.mode==='crash')return}break;
    }
  }
  if(planet){s.p[0]=((s.p[0]%MAP)+MAP)%MAP;s.p[2]=((s.p[2]%MAP)+MAP)%MAP}
  s.inv=max(0,s.inv-dt);s.hurt=max(0,s.hurt-dt);G.comboT-=dt;if(G.comboT<=0)G.combo=0;
  guns(dt,title);
  if(planet){
    G.cloud=smooth(T.cloudLow,T.cloudTop-40,s.p[1]);
    if(!title){clock(dt);if(G.mode!=='fly')return;if(s.p[1]>T.cloudTop&&(s.pt>0||I.idle>1)){enterSpace();return}if(s.p[1]>T.cloudTop+60){enterSpace();return}}
    foes(dt,title);
  }else spaceStep(dt);
  pickups(dt);
  if(!title&&SAVE.ups)deco(dt);
}
function autoSteer(y){ // follow the nearest trench
  const s=G.s,[t]=trenchNear(s.p[0],s.p[2]),al=t.ax?s.p[0]:s.p[2],dir=(t.ax?sin(s.h):cos(s.h))>=0?1:-1,look=al+dir*(95+s.v*.35),c=trenchAt(t,look)[0],d=t.ax?[look-s.p[0],wrapD(c-s.p[2])]:[wrapD(c-s.p[0]),look-s.p[2]];
  const e=wrapA(atan2(d[0],d[1])-s.h),dy=y+7*sin(G.time*.5)-s.p[1],want=clamp(dy/95,-.62,.5);return[clamp(e*2.6,-1,1),clamp((want-s.pt)*3.2,-1,1)];
}
function clock(dt){
  const r=G.run,s=G.s;if(!r)return;const a=r.t;r.t+=dt;const lv=1+floor(r.t/T.dangerStep),b=1+floor(a/T.dangerStep);r.level=min(5,lv);r.top=max(r.top,r.level);
  const left=T.dangerStep-(r.t%T.dangerStep);r.warn=lv<5&&left<T.dangerWarn;if(r.warn&&floor(left*2)!==floor((left+dt)*2))SFX.warn();
  if(lv!==b&&lv<=5){SFX.skull();G.shake=max(G.shake,.5);say('DANGER '+lv,C.hot,3,1);say(['','MORE GUNS ARE AWAKE','THE FURNACES OVERFLOW','THE HULL IS COMING APART','THE REPO ARM IS HERE'][lv-1],C.ivory,3)}
  const w=(T.wear[r.level-1]+(lv>5?(lv-5)*T.wearAfter:0))*ROUGH.moon*(1-stat('seal')/100);r.wear=w;
  if(s.p[1]<T.cloudLow)s.hull-=w*dt;if(s.hurt<=0)s.hull=min(stat('hull'),s.hull+stat('patch')*dt);
  if(s.hull<=0){wreckShip('SHAKEN TO BITS');return}
  G.groanT-=dt;if(G.groanT<0){G.groanT=rnd(3,8)/(1+r.level*.35);SFX.groan(r.level)}
  // slag geysers from level 3
  if(r.level>=3){G.geyT-=dt;if(G.geyT<=0){G.geyT=rnd(.8,1.7)/(r.level-2+.4);const d=rnd(230,430)+s.boost*150,o=rnd(-34,34),x=s.p[0]+sin(s.h)*d+cos(s.h)*o,z=s.p[2]+cos(s.h)*d-sin(s.h)*o;G.geys.push({p:[x,groundH(x,z),z],t:0,hit:0})}}
  if(r.level>=5&&!G.warden&&!r.warden&&s.p[1]<260){r.warden=1;const x=s.p[0]+sin(s.h)*760,z=s.p[2]+cos(s.h)*760;G.warden={type:'warden',p:[x,groundH(x,z)+118,z],r:30,hp:T.hp.warden,dead:0,shapes:[],h:s.h+PI,step:0,claw:0,cT:0,cp:null,wt:0}}
}
function guns(dt,title){
  const s=G.s,I=G.in;if(!s.locked&&I.fire&&!title&&(G.scene==='planet'||rel(STATION)[2]>1200||hypot(...rel(STATION))>1300)){
    s.heat+=dt/stat('cool');s.shootCd-=dt;
    if(s.shootCd<=0){const g=ship().gun;s.shootCd=1/g.rate;const f=fwdOf(s.h,s.pt),t=G.target;let d=f;if(t){const v=rel(t.p),l=hypot(...v);d=v.map(x=>x/l)}
      G.bolts.push({p:[...s.p],v:d.map((x,i)=>x*(g.speed+s.v)),t:g.life,g,sd:s.gunSide=-(s.gunSide||1)});SFX[g.blast?'cracker':'gun']();G.muz=.06;
      if(g.blast)for(const q of[-1,1])for(let i=0;i<3;i++)puff(4,[s.p[0]+cos(s.h)*2.4*q,s.p[1]+2,s.p[2]-sin(s.h)*2.4*q],rnd(.25,.5),rnd(.7,1.3),pick([K.scarf,K.yel,K.cream]),[f[0]*s.v*.8+rnd(-16,16),rnd(6,20),f[2]*s.v*.8+rnd(-16,16)],26); // paper streamers
      else 
      puff(4,[s.p[0]+cos(s.h)*3*s.gunSide,s.p[1]-.4,s.p[2]-sin(s.h)*3*s.gunSide],.35,.6,K.brass,[f[0]*s.v+rnd(-9,9),12,f[2]*s.v+rnd(-9,9)],70)}
    if(s.heat>=1){s.heat=1;s.locked=1;SFX.lock();say('GUNS LOCKED',C.hot,1.6);bark('lock');face('betrayed',2)}
  }else s.heat=max(0,s.heat-dt*(s.locked?1/T.lockCool:T.coolRate));if(s.locked&&s.heat<=0)s.locked=0;
  G.muz=(G.muz||0)-dt;
  // help the aim a little: the target nearest the sights
  let bt=null,bs=.075;const f=fwdOf(s.h,s.pt),pool=G.scene==='planet'?(G.warden&&!G.warden.dead?G.near.concat(G.warden):G.near):G.rocks||[];
  if(!title)for(const t of pool){if(t.dead)continue;const d=rel(t.p),l=hypot(...d);if(l>850||l<20)continue;const c=(d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/l;if(c<.97)continue;const a=Math.acos(min(1,c))-min(.05,t.r/l);if(a<bs+(t===G.target?.02:0)){bs=a;bt=t}}
  if(bt&&G.scene==='planet'&&!clearSight(bt))bt=null;
  G.target=bt;
  for(const b of G.bolts){
    b.t-=dt;const n=4;
    for(let i=0;i<n&&b.t>0;i++){
      for(let k=0;k<3;k++)b.p[k]+=b.v[k]*dt/n;
      for(const t of pool)if(!t.dead){const d=rel(t.p,b.p);if(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]<(t.r+(b.g.blast?6:3))**2){b.t=0;if(b.g.blast)burst(b,pool,t);hitTarget(t,b.p,b.g.dmg);break}}
      if(b.t>0&&G.scene==='planet'){const h=solid(b.p[0],b.p[1],b.p[2],.3,true);if(h!==-1){b.t=0;const o=h>=0&&G.W.owner.get(h);if(b.g.blast){if(!o||o.dead)pawMark(b.p,HITN);burst(b,pool,o)}if(o&&!o.dead)hitTarget(o,b.p,b.g.dmg);else if(!b.g.blast){for(let q=0;q<4;q++)puff(3,b.p,.4,.3,[1,.7,.3],[HITN[0]*50+rnd(-30,30),HITN[1]*50+rnd(-10,40),HITN[2]*50+rnd(-30,30)],70,1);puff(1,b.p,2.2,.8,[.1,.08,.1],[0,5,0])}}}
    }
  }
  G.bolts=G.bolts.filter(b=>b.t>0);
}
function burst(b,pool,hit){ // a firecracker shell: small, red and gold, and everything close by feels it
  const p=[...b.p];puff(2,p,2,.28,[1,.8,.3],[0,0,0],0,0,34);for(let i=0;i<4;i++)puff(0,[p[0]+rnd(-3,3),p[1]+rnd(-3,3),p[2]+rnd(-3,3)],rnd(3,5.5),rnd(.25,.45),[1,1,1],[rnd(-9,9),rnd(0,14),rnd(-9,9)],0,0,6);
  for(let i=0;i<9;i++)puff(3,p,.45,rnd(.3,.6),i&1?[1,.26,.14]:[1,.82,.3],[rnd(-80,80),rnd(-30,80),rnd(-80,80)],70,1);SFX.burst(clamp(1-hypot(...rel(p))/900,.15,1));
  for(const t of pool)if(!t.dead&&t!==hit&&hypot(...rel(t.p,p))<t.r+b.g.blast)hitTarget(t,t.p,b.g.dmg*b.g.splash);
}
function pawMark(p,n){G.marks=G.marks||[];G.marks.push({p:p.map((x,i)=>x+n[i]*.7),n:[...n],t:0,a:random()*TAU});if(G.marks.length>16)G.marks.shift()}
function clearSight(t){const d=rel(t.p),l=hypot(...d),k=max(0,1-(t.r+5)/l);return clearLine(G.s.p,d.map(x=>x*k))}
function foes(dt,title){
  const s=G.s;G.nearT-=dt;if(G.nearT<=0){G.nearT=.25;G.near=G.tg.filter(t=>!t.dead&&abs(wrapD(t.p[0]-s.p[0]))<950&&abs(wrapD(t.p[2]-s.p[2]))<950)}
  const lv=G.run?G.run.level:1,awake=T.gunsAwake[lv-1];
  for(const t of G.near){
    if(t.dead)continue;if(t.lit>0)t.lit-=dt;if(t.fuse!==undefined){t.fuse-=dt;if(t.fuse<=0){t.fuse=undefined;kill(t);continue}}
    if(title)continue;
    if(t.type==='mine'||t.type==='rock'){const d=hypot(...rel(t.p));if(d<t.r+4.5){const ram=s.rollT>0&&ship().ram;kill(t);if(ram){say('SAWN UP',C.gold,1);SFX.saw();continue}hurt(T.dmg[t.type],t.type==='mine'?'HIT A MINE':'HIT PLANET DEBRIS',true);if(G.mode!=='fly')return}continue}
    if(t.type!=='battery'||t.wake>awake)continue;
    const d=rel(s.p,t.p),l=hypot(...d);t.aim=atan2(d[0],d[2]);t.el=Math.asin(clamp(d[1]/l,-1,1));
    if(t.warn>0){t.warn-=dt;if(t.warn<=0){ // fire, leading the ship
      const f=fwdOf(s.h,s.pt);let q=l/T.shotSpeed;for(let i=0;i<3;i++)q=hypot(d[0]+f[0]*s.v*q,d[1]+f[1]*s.v*q,d[2]+f[2]*s.v*q)/T.shotSpeed;q=min(q,3.2);
      const e=l*.035,a=[d[0]+f[0]*s.v*q+rnd(-e,e),d[1]+f[1]*s.v*q+rnd(-e,e),d[2]+f[2]*s.v*q+rnd(-e,e)],m=hypot(...a);G.shots.push({p:[t.p[0]+a[0]/m*12,t.p[1]+3+a[1]/m*12,t.p[2]+a[2]/m*12],v:a.map(x=>x/m*T.shotSpeed),t:4,o:t});SFX.gun();t.cd=T.shotEvery*rnd(.8,1.3)*(lv>=4?.75:1)}}
    else{t.cd-=dt;if(t.cd<=0&&l<T.gunRange&&l>40&&G.near.reduce((n,o)=>n+(o.warn>0?1:0),0)<T.gunsAtOnce[lv-1]){if(s.p[1]<T.cloudLow&&clearLine([t.p[0],t.p[1]+4,t.p[2]],[d[0],d[1]-4,d[2]])){t.warn=T.shotWarn;if(l<400)SFX.click()}else t.cd=.4}}
  }
  for(const b of G.shots){
    b.t-=dt;for(let i=0;i<2&&b.t>0;i++){for(let k=0;k<3;k++)b.p[k]+=b.v[k]*dt/2;
      if(b.back){if(b.o&&!b.o.dead&&hypot(...rel(b.o.p,b.p))<14){b.o.hp-=3;b.t=0;if(b.o.hp<=0)kill(b.o)}}
      else{const d=hypot(...rel(b.p));if(s.rollT>0&&d<17){b.back=1;const v=rel(b.o.p,b.p),m=hypot(...v)||1;b.v=v.map(x=>x/m*T.shotSpeed*2);SFX.clank();say('DEFLECTED',C.green,.9)}else if(d<19&&!b.near){b.near=1;if(G.face==='nap')face('wake',1.6);G.calm=0}else if(d<5.2){b.t=0;hurt(T.dmg.shot,'SHOT DOWN BY A BATTERY',true);if(G.mode!=='fly')return}}
      if(solid(b.p[0],b.p[1],b.p[2],.2,true)!==-1&&b.t<3.9)b.t=0}
  }
  G.shots=G.shots.filter(b=>b.t>0);
  for(const g of G.geys){g.t+=dt;if(g.t<1)puff(6,[g.p[0]+rnd(-6,6),g.p[1]+1,g.p[2]+rnd(-6,6)],1,.5,[1,.42,.1],[0,rnd(20,50),0],30);
    else if(g.t<2.5){if(!g.on){g.on=1;const l=hypot(...rel(g.p));if(l<420)SFX.geyser()}for(let i=0;i<2;i++)puff(0,[g.p[0]+rnd(-4,4),g.p[1],g.p[2]+rnd(-4,4)],rnd(5,9),rnd(.7,1.1),[1,1,1],[rnd(-9,9),rnd(95,150),rnd(-9,9)],80,0,5);
      const d=rel(g.p);if(!g.hit&&hypot(d[0],d[2])<13&&-d[1]<85){g.hit=1;hurt(T.dmg.geyser,'COOKED BY A SLAG GEYSER',true);if(G.mode!=='fly')return}}}
  G.geys=G.geys.filter(g=>g.t<2.6);
  if(G.warden)wardenStep(dt);
}
function wardenStep(dt){
  const w=G.warden,s=G.s;if(w.lit>0)w.lit-=dt;if(w.dead){G.warden=null;say('REPO ARM REPOSSESSED',C.gold,3,1);return}
  const d=rel(s.p,w.p),l=hypot(d[0],d[2]);w.h+=clamp(wrapA(atan2(d[0],d[2])-w.h),-1,1)*dt*.5;const sp=l>90?34:0;w.p[0]+=sin(w.h)*sp*dt;w.p[2]+=cos(w.h)*sp*dt;w.step+=dt*(sp?2.2:.4);w.p[1]=lerp(w.p[1],groundH(w.p[0],w.p[2])+118,dt*1.5);
  if(floor(w.step/PI)!==floor((w.step-dt*2.2)/PI)&&l<700){SFX.boom(.25);G.shake=max(G.shake,.25)}
  if(l>1700){const x=s.p[0]+sin(s.h)*800,z=s.p[2]+cos(s.h)*800;w.p[0]=x;w.p[2]=z}
  // claw: hangs, twitches as a warning, then grabs
  const home=[w.p[0]+sin(w.h)*80,w.p[1]-18,w.p[2]+cos(w.h)*80];w.cp=w.cp||[...home];w.cT-=dt;const D=hypot(...rel(s.p,w.p));
  if(w.claw===0){w.cp=w.cp.map((x,i)=>x+(home[i]-x)*min(1,dt*4));if(w.cT<0&&D<270){w.claw=1;w.cT=.75;SFX.claw();say('CLAW! ROLL!',C.hot,.9)}}
  else if(w.claw===1){w.cp[1]+=sin(w.cT*40)*.8;if(w.cT<0){w.claw=2;w.cT=1.0}}
  else{const f=fwdOf(s.h,s.pt),a=rel(s.p,w.cp).map((x,i)=>x+f[i]*s.v*.22),m=hypot(...a)||1,v=min(330*dt,m);for(let i=0;i<3;i++)w.cp[i]+=a[i]/m*v;
    if(hypot(...rel(s.p,w.cp))<15){w.claw=0;w.cT=3;if(s.rollT>0)say('SLIPPED THE CLAW',C.green,1.2);else{G.grab=1.1;hurt(T.dmg.claw,'REPOSSESSED',true);say('GRABBED!',C.hot,1.4);if(G.mode!=='fly')return}}else if(w.cT<0){w.claw=0;w.cT=2.6}}
  if(D<27){hurt(T.dmg.crash*1.5,'FLEW INTO THE REPO ARM');s.kick=d.map(x=>x/D*90)}
}
// ---- the robot arms: every one runs the same stiff routine on its own clock, so nothing has to be stored
// keys: time, turn from pile (0) to fire (1), reach, height above or below the shoulder, holding
const ARMK=[[0,0,52,-6,0],[.07,0,52,-6,0],[.15,0,52,-22,0],[.20,0,52,-22,1],[.29,0,46,14,1],[.34,0,46,14,1],[.54,1,46,14,1],[.60,1,30,26,1],[.66,1,30,26,1],[.70,1,66,16,1],[.71,1,70,10,0],[.80,1,70,8,0],[.86,1,46,8,0],[.98,0,52,-6,0],[1,0,52,-6,0]];
const ARM1=44,ARM2=40,ARMFLY=.095;
function armLinks(yaw,x,y,k){ // two links to a point x out and y up from the shoulder, elbow upward
  const a=ARM1*k,b=ARM2*k,d=clamp(hypot(x,y),abs(a-b)+2,(a+b)*.995),q=atan2(y,x)+Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),ex=cos(q)*a,ey=sin(q)*a,t=atan2(y,x),cx=cos(t)*d,cy=sin(t)*d;
  return{yaw,p1:q,p2:atan2(cy-ey,cx-ex),elbow:[sin(yaw)*ex,ey,cos(yaw)*ex],claw:[sin(yaw)*cx,cy,cos(yaw)*cx]}}
function armPose(a,time){
  const u=(time/a.per+a.ph)%1;let i=1;while(ARMK[i][0]<u)i++;const A=ARMK[i-1],B=ARMK[i],q=smooth(A[0],B[0],u),m=j=>lerp(A[j],B[j],q),o=armLinks(a.y0+a.dy*m(1),m(2)*a.k,m(1)<.02&&m(3)<0?lerp(-6,min(-6,a.low/a.k),clamp((-6-m(3))/16))*a.k:m(3)*a.k,a.k);
  o.u=u;o.held=A[4]&&B[4];const f=(u-.705)/ARMFLY;if(f>=0&&f<1){const s=armLinks(a.y0+a.dy,68*a.k,13*a.k,a.k).claw;o.fly=s.map((x,j)=>lerp(x,a.fire[j],f)+(j===1?26*a.k*4*f*(1-f)*.5:0))}
  return o}
function arms(dt){
  const s=G.s;for(const a of G.arms){
    const d=rel(a.p),l=hypot(d[0],d[2]);if(l>900)continue;const u=(G.time/a.per+a.ph)%1,v=u-dt/a.per,hit=.705+ARMFLY;
    if(v<hit&&u>=hit){const p=a.p.map((x,i)=>x+a.fire[i]);for(let i=0;i<7;i++)puff(0,[p[0]+rnd(-6,6),p[1]+2,p[2]+rnd(-6,6)],rnd(4,8),rnd(.5,.9),[1,1,1],[rnd(-10,10),rnd(24,62),rnd(-10,10)],50,0,5);for(let i=0;i<9;i++)puff(3,p,.6,rnd(.5,1),[1,.62,.2],[rnd(-45,45),rnd(40,105),rnd(-45,45)],90,1);if(l<500)SFX.boom(.3*(1-l/520))}
    if(l<130*a.k&&G.mode==='fly'&&s.inv<=0){ // the arm is solid
      const o=armPose(a,G.time),q=rel(s.p,a.p);for(const[A,B]of[[[0,0,0],o.elbow],[o.elbow,o.claw]]){const e=B.map((x,i)=>x-A[i]),w=q.map((x,i)=>x-A[i]),t=clamp((w[0]*e[0]+w[1]*e[1]+w[2]*e[2])/(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]||1)),n=w.map((x,i)=>x-e[i]*t),D=hypot(...n);
        if(D<4.6*a.k+3){hurt(T.dmg.crash,'HIT BY A ROBOT ARM');s.kick=n.map(x=>x/(D||1)*70);break}}}
  }
}
// ---- wreckage of the planet, still raining down. Harmless, but it lands with a bang
function debrisFall(dt){
  const s=G.s,lv=G.run?G.run.level:1;G.fallT-=dt;
  if(G.fallT<=0&&G.falls.length<18){G.fallT=rnd(.14,.5)/(1+lv*.18);const d=rnd(150,820),o=rnd(-.75,.75)*d,x=s.p[0]+sin(s.h)*d+cos(s.h)*o,z=s.p[2]+cos(s.h)*d-sin(s.h)*o,y=groundH(x,z),n=rnd(420,520),v=rnd(210,300),dir=GIANT.map((g,i)=>g+(i===1?.35:0)),L=hypot(...dir);
    G.falls.push({p:dir.map((g,i)=>[x,y,z][i]+g/L*n),v:dir.map(g=>-g/L*v),k:rnd(.45,1.15),m:floor(random()*3),r:rnd(9),t:0})}
  for(const f of G.falls){f.t+=dt;for(let i=0;i<3;i++)f.p[i]+=f.v[i]*dt;f.e=(f.e||0)-dt;if(f.e<0){f.e=.045;puff(6,[f.p[0]+rnd(-1,1),f.p[1],f.p[2]+rnd(-1,1)],f.k*2.2,.8,pick([[1,.5,.15],[1,.75,.4]]),[0,8,0]);if(random()<.3)puff(1,f.p,f.k*3,.7,[.30,.25,.34],[0,3,0],0,0,2)}
    if(f.t>4||solid(f.p[0],f.p[1],f.p[2],.5,true)!==-1){f.t=9;tinyBoom(f.p,f.k)}}
  G.falls=G.falls.filter(f=>f.t<9);
}
function tinyBoom(p,k){
  for(let i=0;i<4;i++)puff(0,[p[0]+rnd(-2,2),p[1]+rnd(0,3),p[2]+rnd(-2,2)],rnd(3,6)*(k+.6),rnd(.4,.7),[1,1,1],[rnd(-10,10),rnd(6,20),rnd(-10,10)],0,0,7);
  puff(2,[p[0],p[1]+1.5,p[2]],2,.3,[1,.84,.55],[0,0,0],0,0,34*(k+.4));puff(1,[p[0],p[1]+3,p[2]],5*(k+.6),1.6,[.42,.39,.44],[rnd(-3,3),9,rnd(-3,3)],0,0,5);
  for(let i=0;i<6;i++)puff(3,p,.4,rnd(.3,.6),[1,.66,.25],[rnd(-50,50),rnd(20,70),rnd(-50,50)],90,1);for(let i=0;i<3;i++)puff(4,p,rnd(.6,1.4),rnd(.5,1),pick([K.band1,K.band2,K.rock]),[rnd(-26,26),rnd(18,46),rnd(-26,26)],80);
  const l=hypot(...rel(p));if(l<420)SFX.boom(.24*(1-l/430)+.03);
}
function pickups(dt){
  const s=G.s,f=fwdOf(s.h,s.pt),suck=G.suck>0&&ship().suck||0; // the Second Breakfast rolls to swallow everything nearby
  for(const j of G.junk){
    j.t+=dt;j.r+=dt*1.3;const d=rel(s.p,j.p),l=hypot(...d);
    if(j.t>(suck?.1:.35)&&l<max(430,suck)){const q=suck?1:min(1,(j.t-.35)*1.6),sp=(s.v+(suck?420:170))*q;for(let i=0;i<3;i++)j.v[i]+=(d[i]/l*sp+0-j.v[i])*min(1,dt*7*q)}else j.v[1]-=60*dt;
    for(let i=0;i<3;i++)j.p[i]+=j.v[i]*dt;if(G.scene==='planet'&&j.t<.6){const g=groundH(j.p[0],j.p[2])+1;if(j.p[1]<g){j.p[1]=g;j.v[1]=abs(j.v[1])*.4}}
    if(l<9){j.t=99;gainJunk(j.n);G.clat=(G.clat||0)-1;SFX.clank()}
  }
  G.junk=G.junk.filter(j=>j.t<7);if(G.junk.length>200)G.junk.splice(0,G.junk.length-200);
  for(const p of G.loose){p.t-=dt;const d=rel(s.p,p.p),l=hypot(...d);if(l<(suck?300:62))for(let i=0;i<3;i++)p.p[i]+=d[i]/l*min(l,(s.v+(suck?200:60))*dt);
    if(l<11){p.t=-1;if(G.run)G.run.parts.push({k:p.k,g:p.g});say('+ '+GRADES[p.g]+' '+PARTS[p.k],C.green,2.4);SFX.part();face('grin',2)}}
  G.loose=G.loose.filter(p=>p.t>0);
}
function deco(dt){ // smoke, embers, torn plates
  const s=G.s,h=s.hull/stat('hull'),f=fwdOf(s.h,s.pt);
  if(SAVE.ship==='panda'){G.ringT=(G.ringT||0)-dt;if(G.ringT<0){G.ringT=s.boost>.5?.2:.42;puff(2,[s.p[0]-f[0]*13,s.p[1]-f[1]*13+.3,s.p[2]-f[2]*13],.6,.75,s.boost>.5?[.45,.8,1]:[1,.80,.58],[f[0]*s.v*.45,3,f[2]*s.v*.45],0,0,4.6)}} // smoke rings
  if(ship().core&&s.boost>.5&&G.mode==='fly'){G.pop=(G.pop===undefined?1:G.pop)-dt;if(G.pop<0){G.pop=rnd(.18,.9);const e=pick(ship().eng),r=[cos(s.h),0,-sin(s.h)],p=s.p.map((x,i)=>x+r[i]*e[0]+f[i]*(e[2]-3));for(let i=0;i<4;i++)puff(0,p.map(x=>x+rnd(-1,1)),rnd(1.2,2.4),rnd(.2,.4),[1,1,1],f.map(x=>x*s.v*.7+rnd(-12,12)),0,0,5);for(let i=0;i<5;i++)puff(3,p,.35,rnd(.2,.4),[1,.7,.25],f.map(x=>x*s.v*.6+rnd(-40,40)),30,1);SFX.pop()}} // the backfire
  const want=h>.75?4:h>.55?3:h>.36?2:h>.18?1:0;if(want<G.plates){G.plates--;const o=MODELS[SAVE.ship]?MODELS[SAVE.ship].platePos[G.plates]:[0,1,0];SFX.clank();SFX.hit();for(let i=0;i<4;i++)puff(4,[s.p[0]+o[0]*cos(s.h),s.p[1]+o[1],s.p[2]-o[0]*sin(s.h)],1.6,1.3,pick(SAVE.ship==='panda'?[K.steel,K.copper,K.bamboo]:[K.u_metal,K.u_hull,K.u_cream]),[f[0]*s.v*.5+rnd(-20,20),rnd(10,40),f[2]*s.v*.5+rnd(-20,20)],60)}else if(want>G.plates&&h>.9)G.plates=4;
  if(h<.55&&random()<dt*(1-h)*42)puff(1,[s.p[0]-f[0]*6,s.p[1]+1.5,s.p[2]-f[2]*6],.9,.9,h<.3?[.12,.09,.12]:[.34,.30,.34],[f[0]*s.v*.55,14,f[2]*s.v*.55],0,0,3);
  if(h<.3&&random()<dt*22)puff(6,[s.p[0]-f[0]*4,s.p[1]+1,s.p[2]-f[2]*4],.45,.6,[1,.5,.15],[f[0]*s.v*.6+rnd(-12,12),rnd(5,25),f[2]*s.v*.6+rnd(-12,12)],20);
  if(G.scene!=='planet')return;arms(dt);debrisFall(dt);
  const lv=G.run?G.run.level:1;
  if(s.p[1]<150&&random()<dt*(14+lv*8)){const d=rnd(50,330),o=rnd(-60,60),x=s.p[0]+sin(s.h)*d+cos(s.h)*o,z=s.p[2]+cos(s.h)*d-sin(s.h)*o;puff(6,[x,groundH(x,z)+1,z],.6,2.2,pick([[1,.42,.1],[1,.7,.35]]),[rnd(-5,5),rnd(12,34),rnd(-5,5)])}
  if(lv>=3&&random()<dt*30*(lv-2)){const d=rnd(20,130);puff(8,[s.p[0]+f[0]*d+rnd(-50,50),s.p[1]+f[1]*d+rnd(-10,40),s.p[2]+f[2]*d+rnd(-50,50)],.4,1.4,pick([[.77,.34,.18],[.36,.34,.37]]),[rnd(-20,20),-14,rnd(-20,20)])}
}
function stepParticles(dt){
  for(const p of G.parters){p.t+=dt;p.v[1]-=p.g*dt;for(let i=0;i<3;i++)p.p[i]+=p.v[i]*dt;p.s+=p.gr*dt}G.parters=G.parters.filter(p=>p.t<p.l);
  if(G.scene==='planet'&&G.W&&random()<dt*16){const s=G.W.smokes,q=pick(s),d=hypot(wrapD(q[0]-G.s.p[0]),wrapD(q[2]-G.s.p[2]));if(d<1100)puff(1,[q[0],q[1]+2,q[2]],7,4.2,[.30,.22,.26],[rnd(2,7),rnd(13,20),rnd(-3,3)],0,0,4.5)}
}
function spaceStep(dt){
  const s=G.s,r=hypot(...s.p),d=rel(STATION),D=hypot(...d);
  G.cloud=1-smooth(1960,2380,r);
  for(const t of G.rocks){if(t.dead)continue;if(t.lit>0)t.lit-=dt;if(hypot(...rel(t.p))<t.r+4.5){kill(t);hurt(T.dmg.rock,'HIT PLANET DEBRIS')}if(G.mode!=='fly')return}
  if(r<1985){const o=floor(random()*MOON.trenches.length);dropIn(o,rnd(MAP));return}
  if(r<2100)G.left=0;
  G.awayT=(G.awayT||0)-dt;G.canDock=D<T.pullRange&&G.awayT<=0;
  // the Pawnjaw takes hold by itself: always on the way home, and otherwise when the ship heads for it
  const f=fwdOf(s.h,s.pt),to=(d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/(D||1);
  if(G.canDock&&(G.left||to>.6||D<400||G.in.dock)){G.in.dock=0;startDock();return}G.in.dock=0;
  // the far side of the sky is not open yet: turn the ship round gently
  if(r>8600){const e=wrapA(atan2(-s.p[0],-s.p[2])-s.h);s.h+=clamp(e,-1,1)*dt*1.6;s.pt+=(atan2(-s.p[1],hypot(s.p[0],s.p[2]))-s.pt)*dt;if(!G.farT||G.time-G.farT>6){G.farT=G.time;say('NO ROUTE OUT THERE YET',C.hot,2.5)}}
}
// ---- the Pawnjaw's autopilot
function startDock(){if(G.mode!=='fly')return;G.mode='dock';G.dk={t:0,a:[...G.s.p],h:G.s.h,pt:G.s.pt,c:0};G.bolts=[];G.target=null;G.canDock=0;G.left=0;G.glance=0;G.msg=[];G.magSays=pick(MAG.pull);face('idle',0);SFX.pull()}
const bez=(a,b,c,d,t)=>a.map((x,i)=>{const u=1-t;return u*u*u*x+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i]});
function stepDock(dt){
  const k=G.dk,s=G.s;k.t+=dt;s.boost*=1-dt*2;s.roll=0;s.rollT=0;
  if(G.mode==='dock'){
    const f=fwdOf(k.h,k.pt),L=hypot(...rel(STATION,k.a)),dur=clamp(L/T.pullSpeed,3.4,8),q=smooth(0,1,k.t/dur),b=k.a.map((x,i)=>x+f[i]*L*.35),c=[STATION[0],STATION[1]-4,STATION[2]-L*.45-80],d=[STATION[0],STATION[1]-8,STATION[2]+15];
    const p=bez(k.a,b,c,d,q),e=bez(k.a,b,c,d,min(1,q+.02)),v=e.map((x,i)=>x-p[i]);if(hypot(...v)>.2){s.bank+=(clamp(wrapA(atan2(v[0],v[2])-s.h)*6,-1,1)-s.bank)*dt*3;s.h=atan2(v[0],v[2]);s.pt=atan2(v[1],hypot(v[0],v[2]))}
    s.v=hypot(...p.map((x,i)=>x-s.p[i]))/dt;s.p=p;for(const r of G.rocks)if(!r.dead&&hypot(...rel(r.p))<38){r.dead=1;boom(r.p,.6)}G.jaw=smooth(dur-.25,dur+.12,k.t); // 0 open, 1 shut
    
    if(k.t>dur+.12&&!k.c){k.c=1;SFX.clang();G.shake=1.4;for(let i=0;i<26;i++)puff(3,[p[0]+rnd(-70,70),p[1]+rnd(-6,18),STATION[2]-140],.6,.8,[1,.7,.3],[rnd(-40,40),rnd(-20,60),rnd(-60,10)],70,1)}
    if(k.t>dur+1.1){finishRun();resetShip();G.mode='trade';openTrade()}
  }else{ // spat out at full boost, facing the planet
    const q=k.t;if(q<.55){G.jaw=1-smooth(0,.5,q);s.v=0;return}if(!k.c){k.c=1;SFX.boost();SFX.clang();G.shake=1}
    s.boost=1;s.v=min(stat('boost'),s.v+dt*700);const f=fwdOf(s.h,s.pt);for(let i=0;i<3;i++)s.p[i]+=f[i]*s.v*dt;if(q>1.9){G.mode='fly';G.left=0;G.awayT=9;G.in.idle=9;say(MOON_NAME+' AHEAD',C.gold,2.5);say('DIVE INTO IT',C.ivory,2.5)}
  }
}
function undock(){const s=G.s;resetShip();G.scene='space';makeSpace();G.mode='undock';G.dk={t:0,c:0};s.p=[STATION[0],STATION[1]-8,STATION[2]+15];const d=rel([0,0,0]);s.h=atan2(d[0],d[2]);s.pt=atan2(d[1]+30,hypot(d[0],d[2]));s.bank=0;s.v=0;G.run=null;G.jaw=1;G.snap=1;G.cloud=0;saveNow()}
function stepCrash(dt){
  const s=G.s;G.crashT+=dt;const t=G.crashT;if(t<2.4){s.v*=1-dt*.6;s.pt=max(-.7,s.pt-dt*.5);s.roll+=dt*7;const f=fwdOf(s.h,s.pt);for(let i=0;i<3;i++)s.p[i]+=f[i]*s.v*dt*.6;if(G.scene==='planet')s.p[1]=max(s.p[1],groundH(s.p[0],s.p[2])+4);if(random()<dt*26)puff(0,s.p,rnd(4,8),.8,[1,1,1],[rnd(-15,15),rnd(5,25),rnd(-15,15)],0,0,6)}
  else if(!G.blew){G.blew=1;boom(s.p,2.4);G.flash=[1,.8,.5,1]}
  if(t>4){G.blew=0;s.roll=0;finishRun();G.scene='space';makeSpace();G.cloud=0;s.p=[STATION[0],STATION[1]-8,STATION[2]+15];s.h=PI;s.pt=0;G.jaw=0;resetShip();G.mode='trade';openTrade();SFX.clang()}
}
// ---- trading rules
const Shop={
  price:()=>JUNK[0].pay*SAVE.price.ore, charge:()=>JUNK[0].charge*SAVE.price.ore,
  sell(n){n=min(n,floor(SAVE.junk.ore));if(n<=0)return 0;const r=round(n*this.price());SAVE.junk.ore-=n;if(SAVE.junk.ore<1)SAVE.junk.ore=0;SAVE.rv+=r;saveNow();return r},
  buy(n){n=min(n,floor(stat('hold')-SAVE.junk.ore),floor(SAVE.rv/this.charge()));if(n<=0)return 0;const r=Math.ceil(n*this.charge());SAVE.rv=max(0,SAVE.rv-r);SAVE.junk.ore+=n;saveNow();return r},
  why(u){const l=SAVE.ups[u.k];if(l>=3)return'FITTED';const c=UPCOST[l],have=this.count(u,l);if(have<c.n)return'PARTS';if(SAVE.rv<c.r)return'RIVETS';return''},
  count(u,l){const a=SAVE.parts[u.p];let n=0;for(let g=UPCOST[l].g;g<3;g++)n+=a[g];return n}, // a better part always does the job
  fit(u){if(this.why(u))return false;const l=SAVE.ups[u.k],c=UPCOST[l];SAVE.rv-=c.r;let n=c.n;const a=SAVE.parts[u.p];for(let g=c.g;g<3;g++){const k=min(n,a[g]);a[g]-=k;n-=k}SAVE.ups[u.k]++;G.s.hull=stat('hull');saveNow();return true}
};
