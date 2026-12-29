// ===================== INPUT, CAMERA, DRAWING AND THE MAIN LOOP =====================
const CALM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const IN={keys:{},steer:null,ptr:{},mouse:null,lastTap:0,mdown:0};
const $=id=>document.getElementById(id);
function uiMode(){return U.screen!=='play'||G.mode==='title'||G.mode==='trade'}
function uiHit(x,y){const p=6;let best=null,bd=1e9;for(const b of U.btns){if(x>=b.x-p&&x<=b.x+b.w+p&&y>=b.y-p&&y<=b.y+b.h+p){const d=max(b.x-x,x-b.x-b.w,0)+max(b.y-y,y-b.y-b.h,0);if(d<bd){bd=d;best=b}}}return best}
function press(b){if(b){if(b.off)SFX.no();else b.fn()}}
function beginPlay(){if(G.mode!=='title'||U.fading||!G.W)return;if(!PILOTS[U.pilot||0].built){SFX.no();return}U.fading=1;U.fade=0;soundInit()}
function setupInput(){
  const h=$('hud'),pos=e=>[e.clientX,e.clientY];
  h.addEventListener('contextmenu',e=>e.preventDefault());
  for(const t of['touchstart','touchmove','touchend','gesturestart','dblclick'])document.addEventListener(t,e=>{if(e.cancelable&&!$('err').contains(e.target))e.preventDefault()},{passive:false});
  h.addEventListener('pointerdown',e=>{
    e.preventDefault();U.keys=0;const[x,y]=pos(e),lx=x/U.css,ly=y/U.css;U.touch=e.pointerType!=='mouse';try{h.setPointerCapture(e.pointerId)}catch(_){}
    if(uiMode()){IN.ptr[e.pointerId]={ui:1,b:uiHit(lx,ly),x,title:G.mode==='title'&&U.screen==='play'};return}
    if(!U.touch){const b=uiHit(lx,ly);if(b&&e.button===0){press(b);return}IN.ptr.m=1;if(e.button===2)IN.mfire=1;else if(e.button===0){IN.mboost=1;IN.mdown=performance.now()}return}
    const near=(p,k=1.25)=>hypot(lx-p.x,ly-p.y)<p.r*k;padLayout();
    if(G.canDock&&G.scene==='space'&&near(PAD.dock,1.5)){G.in.dock=1;return}
    if(near(PAD.view)){cycleView();return}if(near(PAD.snd,1.4)){soundToggle();return}
    const g=padKeys(lx,ly);if(g){IN.ptr[e.pointerId]=g;return}
    const now=e.timeStamp||performance.now();if(now-IN.lastTap<380){G.in.roll=1;IN.lastTap=0}else IN.lastTap=now;
    if(!IN.steer||!IN.ptr[IN.steer.id]){IN.steer={id:e.pointerId,x0:x,y0:y,x,y};IN.ptr[e.pointerId]={steer:1}}
  });
  h.addEventListener('pointermove',e=>{
    const[x,y]=pos(e),p=IN.ptr[e.pointerId];if(e.pointerType==='mouse'){IN.mouse=[x,y];return}
    if(!p)return;if(p.steer){const s=IN.steer,R0=62;s.x=x;s.y=y;const dx=x-s.x0,dy=y-s.y0,l=hypot(dx,dy);if(l>R0){s.x0=x-dx/l*R0;s.y0=y-dy/l*R0}}else if(p.pad){const g=padKeys(x/U.css,y/U.css,1);if(g)IN.ptr[e.pointerId]=g}
  });
  const up=e=>{
    const p=IN.ptr[e.pointerId];delete IN.ptr[e.pointerId];
    if(p&&p.ui&&e.type==='pointerup'){const[x,y]=pos(e),b=uiHit(x/U.css,y/U.css);if(p.title&&abs(x-p.x)>45)pickPilot((U.pilot||0)+(x<p.x?1:-1)); // flick through the pilots
      else if(b&&p.b&&b.id===p.b.id)press(b);return}
    if(e.pointerType==='mouse'){if(e.button===2)IN.mfire=0;if(e.button===0&&IN.mboost){IN.mboost=0;if(performance.now()-IN.mdown<190)G.in.roll=1}return}
    if(p&&p.steer)IN.steer=null;
  };
  h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
  h.addEventListener('mouseleave',()=>{IN.mouse=null});
  addEventListener('blur',()=>{IN.keys={};IN.mfire=IN.mboost=0;IN.ptr={};IN.steer=null});
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code;if(/^(Arrow|Space|Tab)/.test(k))e.preventDefault();if(e.repeat&&!uiMode())return;
    if(k==='KeyM'){soundToggle();return}
    if(uiMode()){
      if(G.mode==='title'&&U.screen==='play'){if(/^(ArrowLeft|KeyA)$/.test(k))pickPilot((U.pilot||0)-1);else if(/^(ArrowRight|KeyD)$/.test(k))pickPilot((U.pilot||0)+1);else if(/^(Enter|Space|KeyE|KeyF)$/.test(k))beginPlay();return}
      U.keys=1;const n=U.btns.length;if(!n)return;const cur=U.btns[min(U.focus,n-1)];
      if(k==='Enter'||k==='Space'||k==='KeyE'){press(cur);return}
      if(k==='Escape'&&U.screen==='fix'){U.screen='play';return}
      if(k==='Tab'){U.focus=(U.focus+(e.shiftKey?n-1:1))%n;return}
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[k];if(!d)return;
      const cx=cur.x+cur.w/2,cy=cur.y+cur.h/2;let bi=-1,bs=1e9;U.btns.forEach((b,i)=>{const dx=b.x+b.w/2-cx,dy=b.y+b.h/2-cy,a=dx*d[0]+dy*d[1],o=abs(dx*d[1])+abs(dy*d[0]);if(a>2){const s=a+o*2;if(s<bs){bs=s;bi=i}}});if(bi>=0)U.focus=bi;return;
    }
    IN.keys[k]=1;U.touch=false;
    if(k==='Space')cycleView();if(k==='Digit1')G.view=0;if(k==='Digit2')G.view=1;if(k==='Digit3')G.view=2;if(k==='KeyR')G.in.roll=1;if(k==='KeyE')G.in.dock=1;
  });
  addEventListener('keyup',e=>{delete IN.keys[e.code]});
}
const cycleView=()=>{G.view=G.view===1?2:G.view===2?0:1;SFX.click()};
function padKeys(x,y,held){const a=PAD.guns,b=PAD.boost,da=hypot(x-a.x,y-a.y)/a.r,db=hypot(x-b.x,y-b.y)/b.r,m=held?2.2:1.3;if(min(da,db)>m)return null;return{pad:1,fire:da<1.05||da<=db||da-db<.45,boost:db<1.05||db<=da||db-da<.45}}
function readInput(){
  const I=G.in,k=IN.keys;let x=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);let f=k.KeyF||IN.mfire,b=k.ShiftLeft||k.ShiftRight||IN.mboost&&performance.now()-IN.mdown>120;
  if(IN.steer){const s=IN.steer,q=v=>{v=clamp(v/52,-1,1);return abs(v)<.09?0:sign1(v)*(abs(v)-.09)/.91*(.55+.45*abs(v))};x+=q(s.x-s.x0);y-=q(s.y-s.y0)}
  else if(IN.mouse&&!x&&!y&&!U.touch){const m=min(innerWidth,innerHeight)*.42,q=v=>{v=clamp(v/m,-1,1);return abs(v)<.07?0:sign1(v)*(abs(v)-.07)/.93*(.4+.6*abs(v))};x=q(IN.mouse[0]-innerWidth/2);y=-q(IN.mouse[1]-innerHeight/2)}
  for(const i in IN.ptr){const p=IN.ptr[i];if(p.pad){f=f||p.fire;b=b||p.boost}}
  I.x=clamp(x,-1,1);I.y=clamp(y,-1,1);I.fire=f?1:0;I.boost=b?1:0;if(!(G.scene==='space'))I.dock=0;
}
// ---- camera
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)},mix3=(a,b,c,w)=>a.map((x,i)=>x*w[0]+b[i]*w[1]+c[i]*w[2]);
const CAM={h:0,p:0,off:[0,0,0]};
function shipBasis(){const s=G.s,f=fwdOf(s.h,s.pt),r0=[cos(s.h),0,-sin(s.h)],u0=cross(f,r0),b=s.bank+s.roll,c=cos(b),q=sin(b);return{f,r:r0.map((x,i)=>x*c-u0[i]*q),u:u0.map((x,i)=>x*c+r0[i]*q)}}
function camera(dt){
  const s=G.s,k=G.snap?1:1-Math.exp(-dt*5.5);G.snap=0;CAM.h=wrapA(CAM.h+wrapA(s.h-CAM.h)*k);CAM.p+=(s.pt-CAM.p)*k;
  const tw=[0,0,0];tw[G.mode==='title'||G.mode==='crash'||G.mode==='dock'||G.mode==='undock'||G.glance>0?1:G.view]=1;for(let i=0;i<3;i++)G.vw[i]+=(tw[i]-G.vw[i])*min(1,dt*5);const S=G.vw[0]+G.vw[1]+G.vw[2],w=G.vw.map(v=>v/S);
  let ch=CAM.h,cp=CAM.p*.8-.07,D=23-3*s.boost;if(G.mode==='title'){ch+=.32*sin(G.time*.13);D=24;cp-=X.w>X.h?.27:.02}
  if(G.glance>0){const q=smooth(0,.6,min(G.glance,2.4-G.glance));ch+=PI*q;cp=lerp(cp,-.03,q)}
  if(G.mode==='dock'||G.mode==='undock'){D=34;cp-=.12}D+=ship().back||0;if(X.w<X.h)D*=1.3;
  const f=fwdOf(ch,cp),chasePos=[-f[0]*D,-f[1]*D+5.6,-f[2]*D],bas=shipBasis(),roll=s.bank*.30,r0=[cos(ch),0,-sin(ch)],u0=cross(f,r0),cu=u0.map((x,i)=>x*cos(roll)+r0[i]*sin(roll));
  if(G.scene==='planet'&&G.W){let q=1;for(;q>.25;q-=.12){const p=[0,1,2].map(i=>s.p[i]+chasePos[i]*q);if(solid(p[0],p[1],p[2],1.6)===-1)break}CAM.q=lerp(CAM.q||1,q,q<(CAM.q||1)?.5:min(1,dt*3));for(let i=0;i<3;i++)chasePos[i]*=CAM.q}
  const seat=[0,1,2].map(i=>bas.u[i]*2.9+bas.f[i]*.4);
  let pos=mix3([0,250,0],chasePos,seat,w),F=norm(mix3([0,-1,0],f,bas.f,w)),Up=mix3([0,0,1],cu,bas.u,w);
  if(!CALM&&(G.shake>0||(G.run&&G.scene==='planet'&&G.run.level>=3))){const a=G.shake*1.1+(G.run&&G.run.level>=3&&G.mode==='fly'?.02*(G.run.level-2):0);F=norm(F.map(x=>x+rnd(-.018,.018)*a));pos=pos.map(x=>x+rnd(-.5,.5)*a)}
  const r=norm(cross(Up,F)),u=cross(F,r),asp=X.w/X.h,fv=asp>=1?37.5:lerp(37.5,45,clamp((1-asp)*1.8)),t=Math.tan((fv+s.boost*(CALM?0:3.5))*PI/180);
  const abs3=s.p.map((x,i)=>x+pos[i]);
  return{p:G.scene==='planet'?[((abs3[0]%MAP)+MAP)%MAP,abs3[1],((abs3[2]%MAP)+MAP)%MAP]:abs3,abs:abs3,f:F,r,u,tan:[t*asp,t]};
}
// ---- models into the picture
const M4=(b,p,k=1)=>[b.r[0]*k,b.r[1]*k,b.r[2]*k,0,b.u[0]*k,b.u[1]*k,b.u[2]*k,0,b.f[0]*k,b.f[1]*k,b.f[2]*k,0,p[0],p[1],p[2],1];
const yawB=(h,p=0,b=0)=>{const f=fwdOf(h,p),r=[cos(h),0,-sin(h)],u=cross(f,r);return b?{f,r:r.map((x,i)=>x*cos(b)-u[i]*sin(b)),u:u.map((x,i)=>x*cos(b)+r[i]*sin(b))}:{f,r,u}};
const HOTTINT=[1,.95,.8,.7],WARN=[1,.35,.16,.85];
let pc=0;
function part(p,size,ax,kind,life,c,sd){if(pc>=PMAX)return;const o=pc++*12;PBUF[o]=p[0];PBUF[o+1]=p[1];PBUF[o+2]=p[2];PBUF[o+3]=size;PBUF[o+4]=ax?ax[0]:0;PBUF[o+5]=ax?ax[1]:0;PBUF[o+6]=ax?ax[2]:0;PBUF[o+7]=kind+clamp(life,0,.99);PBUF[o+8]=c[0];PBUF[o+9]=c[1];PBUF[o+10]=c[2];PBUF[o+11]=sd}
function drawThings(t,cam,time){
  const s=G.s,sp=G.scene==='space',at=p=>rel(p,cam.abs),see=(d,r)=>d[0]*cam.f[0]+d[1]*cam.f[1]+d[2]*cam.f[2]>-r;beginModels(t,cam,time,sp);pc=0;
  // targets
  const pool=sp?G.rocks||[]:G.near;for(const e of pool){if(e.dead)continue;const d=at(e.p);if(!see(d,20))continue;const o={ship:-1,tint:e.lit>0?HOTTINT:NOTINT};
    if(e.type==='rock')drawModel(MODELS.rock[e.m],M4(yawB(time*.2+e.bob,time*.13+e.bob),[d[0],d[1]+2*sin(time+e.bob),d[2]]),o);
    else if(e.type==='mine')drawModel(MODELS.mine,M4(yawB(time*.7+e.bob,.4*sin(time+e.bob)),d),o);
    else if(e.type==='battery'){const b=yawB(e.aim||0),m=[d[0],d[1]-3,d[2]];drawModel(MODELS.turret,M4(b,m),o);drawModel(MODELS.eye,M4(b,m,1),{ship:-1,tint:e.warn>0&&time%.12<.06?[1,1,.9,1]:e.wake>T.gunsAwake[(G.run?G.run.level:1)-1]?[.16,.13,.18,1]:NOTINT})}}
  const armDraw=(d,o,k,op,heldM)=>{const add=v=>d.map((x,i)=>x+v[i]);drawModel(MODELS.armBase,M4(yawB(o.yaw),d,k),op);drawModel(MODELS.armUp,M4(yawB(o.yaw,o.p1),d,k),op);drawModel(MODELS.armFore,M4(yawB(o.yaw,o.p2),add(o.elbow),k),op);drawModel(MODELS.claw,M4(yawB(o.yaw),add(o.claw),k),o.warn||op);if(o.held)drawModel(MODELS.rock[heldM],M4(yawB(o.yaw+1),add([o.claw[0],o.claw[1]-12*k,o.claw[2]]),.62*k),op)};
  if(!sp)for(const a of G.arms||[]){const d=at(a.p);if(hypot(d[0],d[2])>1500||!see(d,110))continue;const o=armPose(a,time),op={ship:-1},m=floor(a.ph*97)%3;armDraw(d,o,a.k,op,m);if(o.fly){const q=o.fly.map((x,i)=>x+d[i]);drawModel(MODELS.rock[m],M4(yawB(time*5,time*4),q,.62*a.k),op)}}
  if(!sp)for(const f of G.falls||[]){const d=at(f.p);if(!see(d,30))continue;drawModel(MODELS.rock[f.m],M4(yawB(f.r+f.t*4,f.t*3),d,f.k),{ship:-1});const v=norm(f.v);part(d.map((x,i)=>x-v[i]*30*f.k),f.k*2.8,v.map(x=>x*30*f.k),3,0,[1,.55,.2],0)}
  if(!sp&&G.warden&&!G.warden.dead){const w=G.warden,d=at(w.p),op={ship:-1,tint:w.lit>0?HOTTINT:NOTINT},c=w.cp?rel(w.cp,w.p):[0,-18,80],o=armLinks(atan2(c[0],c[2]),hypot(c[0],c[2]),c[1],2.7);drawModel(MODELS.crawler,M4(yawB(w.h),d),op);if(w.claw===1&&time%.12<.06)o.warn={ship:-1,tint:WARN};armDraw(d,o,2.7,op,0)}
  if(sp){
    const d=at(STATION);if(see(d,300)){const j=1-(G.jaw||0),b=yawB(0),o={ship:-1};const open=(m,a)=>{const q=yawB(0,a),pv=[d[0],d[1],d[2]+100];const P=pv.map((x,i)=>x-q.f[i]*100);drawModel(m,M4(q,P),o)};
      G.jawA=j;open(MODELS.jawU,-(.03+.36*(G.jaw===undefined?1:1-G.jaw))*1);open(MODELS.jawL,.03+.10*(G.jaw===undefined?1:1-G.jaw));drawModel(MODELS.hinge,M4(b,d),o);
      const q=yawB(0),lift=[d[0],d[1]+34,d[2]-20];drawModel(MODELS.signBack,M4(q,lift),o);MODELS.sign.forEach((m,i)=>{const off=i===1?sin(time*13)*sin(time*3.1)>.35:i===3&&time%7<.4;drawModel(m,M4(q,lift),{ship:-1,tint:off?[.16,.12,.16,1]:NOTINT})})}
    // the pull: green bands running from the jaw to the ship
    if(G.mode==='dock'&&G.jaw<.5){const a=at(s.p),q=[d[0],d[1]-8,d[2]-60],L=hypot(...q.map((x,i)=>x-a[i]));if(L>90)for(let i=0;i<30;i++){const k=floor(i/5),u=1-((k/6+time*.6)%1),q2=u*u*min(L-60,520)+14,v=q.map((x,j)=>(x-a[j])/L),z=(i%5)/5*TAU+k+time*.8,w=8+u*20,lx=cos(z)*w,ly=sin(z)*w;part([a[0]+v[0]*q2+lx,a[1]+v[1]*q2+ly,a[2]+v[2]*q2],.35+u*1.5,v.map(x=>x*(5+u*26)),3,0,[.72,1,.24],0)}}
    for(let i=0;i<4;i++){const p=[STATION[0]+(i-1.5)*150+40*sin(time*.05+i),STATION[1]-60+i*46,STATION[2]+420+i*170];const e=at(p);if(see(e,80))drawModel(MODELS.freighter,M4(yawB(.5-i*.33,0,.05*sin(time*.3+i)),e,1.1),{ship:-1})}
  }else{ // far traffic
    for(let i=0;i<3;i++){const a=time*.006*(i+1)+i*2.1,e=[sin(a)*1500,330+i*70-cam.p[1]*.4,cos(a)*1500];if(see(e,100))drawModel(MODELS.freighter,M4(yawB(a+PI/2),e,1.5),{ship:-1})}}
  for(const l of G.loose){const d=at(l.p);if(see(d,10)){drawModel(MODELS.scrap,M4(yawB(time*3,time*2),d,2.2),{ship:-1,tint:[.72,1,.24,.55]});part(d,8+1.5*sin(time*7),null,5,(time*.25)%1,[.72,1,.24],0)}}
  // the ship
  const b=shipBasis(),d=at(s.p),hide=G.vw[2]>.72||(G.mode==='crash'&&G.blew),lit=sp?1:.75;
  if(!hide){const shake=G.run&&G.run.level>=3&&!CALM?rnd(-.05,.05)*(G.run.level-2):0,m=M4(b,d.map(x=>x+shake)),fl=s.inv>0&&s.hurt>3.6&&time%.1<.05?[1,.9,.8,.8]:NOTINT,o={ship:1,lit,tint:fl};
    const H=ship(),Z=MODELS[SAVE.ship],loc=(x,y,z)=>d.map((v,i)=>v+b.r[i]*x+b.u[i]*y+b.f[i]*z),sc=(q,z=q)=>({r:b.r.map(x=>x*q),u:b.u.map(x=>x*q),f:b.f.map(x=>x*z)}),hf=clamp(SAVE.junk.ore/stat('hold'));
    drawModel(Z.ship,m,o);drawModel(Z.pilot,m,o);for(let i=0;i<G.plates;i++)drawModel(Z.plates[i],m,o);for(const u of UPS){const l=SAVE.ups[u.k];if(l)drawModel(Z.up[u.k][l-1],m,o)}
    if(Z.belly){ // the pot belly swells, its lid flaps at every mouthful, and the scarf streams
      const g=G.gulp>0?abs(sin(G.gulp*14)):0,q=1+.42*sqrt(hf)+.05*g,a=.15+1.0*g,c=cos(a),e=sin(a);drawModel(Z.belly,M4(sc(q,1+.1*hf),loc(0,-.75-.5*hf,-.6)),o);
      drawModel(Z.hatch,M4({r:b.r,f:b.f.map((x,i)=>x*c-b.u[i]*e),u:b.u.map((x,i)=>x*c+b.f[i]*e)},loc(0,-.5-.3*hf,3.5+.5*hf)),o);
      const w=.12*sin(time*7)-s.bank*.25,v=.10*sin(time*5.3)-.05,cw=cos(w),sw=sin(w);drawModel(Z.scarf,M4({r:b.r.map((x,i)=>x*cw-b.f[i]*sw),u:b.u,f:norm(b.f.map((x,i)=>x*cw+b.r[i]*sw-b.u[i]*v))},loc(.7,2.55,-1.0)),o);
      if(hf>.03){const k=.45+.75*sqrt(hf);drawModel(Z.loot,M4(sc(k),loc(1.35,2.0,-5.6)),o)}
    }else{ // the junk heaps up in the truck bed, the saw spins, and a loose end of tape flaps
      if(hf>.03)drawModel(Z.loot,M4({r:b.r.map(x=>x*(.8+.4*hf)),u:b.u.map(x=>x*(.35+1.05*hf)),f:b.f.map(x=>x*(.85+.2*hf))},loc(0,1.1,-4.8)),o);
      const z=time*(CALM?2:s.rollT>0?31:13)%TAU,cz=cos(z),sz=sin(z),u1=norm(b.u.map((x,i)=>x-b.f[i]*.10)),r1=b.r,f1=cross(r1,u1); // lying flat, tipped back a touch
      drawModel(Z.saw,M4({r:r1.map((x,i)=>x*cz+f1[i]*sz),u:u1,f:f1.map((x,i)=>x*cz-r1[i]*sz)},loc(0,-.35,9.6)),o);
      const w=.3+.22*sin(time*9),cw=cos(w),sw=sin(w);drawModel(Z.tail,M4({r:b.r.map((x,i)=>x*cw+b.f[i]*sw),u:b.u,f:b.f.map((x,i)=>x*cw-b.r[i]*sw)},loc(1.25,-.1,1.7)),o)}
    const on=G.mode==='crash'?.15:1,col=H.plume[0].map((x,i)=>lerp(x,H.plume[1][i],s.boost));
    for(const[x,y,z,w]of H.eng){const L=(3.4+s.boost*6.5+s.v*.006)*(CALM?1:rnd(.85,1.12))*on*(w<.9?.8:w>1.2?1.15:1),a=b.f.map(v=>-v*L);part(loc(x,y,z).map((v,i)=>v+a[i]/2),w*(1+.25*s.boost),a,7,0,col,w*9);if(H.core){const e=a.map(v=>v*.42);part(loc(x,y,z-.3).map((v,i)=>v+e[i]/2),w*.62,e,7,0,[.45,.78,1],w*5)}}
    if(G.muz>0)for(const q of H.muz){part(loc(...q),H.flash||1.3,null,0,.12,[1,1,1],time%1);if(H.flash){part(loc(q[0],q[1],q[2]+.6),H.flash*1.7,null,5,time*9%1,[1,.76,.2],0);const a=b.f.map(v=>v*4.6);part(loc(q[0],q[1],q[2]+2.6),.8,a,3,0,[1,.86,.4],0)}}}
  else if(G.muz>0)for(const[x]of ship().muz)part([0,1,2].map(i=>d[i]+b.r[i]*x-b.u[i]*.6+b.f[i]*8),.8,null,0,.12,[1,1,1],time%1);
  for(const q of G.marks||[]){const e=at(q.p);if(!see(e,8)||hypot(...e)>700)continue;const t0=abs(q.n[1])>.9?[1,0,0]:[0,1,0],r0=norm(cross(t0,q.n)),f0=cross(r0,q.n),c=cos(q.a),z=sin(q.a),k=q.t>8?max(.01,9-q.t):1;drawModel(MODELS.paw,M4({r:r0.map((x,i)=>x*c+f0[i]*z),u:q.n,f:f0.map((x,i)=>x*c-r0[i]*z)},e,k),{ship:-1})}
  // shots, junk, sparks
  for(const q of G.bolts){const e=at(q.p),v=norm(q.v),sh=q.g.blast,L=v.map(x=>x*(sh?7:17));for(const x of[-2.1,2.1]){const p=e.map((z,i)=>z+b.r[i]*x*clamp(q.t/q.g.life+.15));part(p,sh?.95:.55,L,3,0,sh?[1,.24,.13]:[1,.72,.22],0);if(sh){part(p.map((z,i)=>z-v[i]*6),.6,v.map(z=>z*rnd(5,9)),3,0,[1,.82,.35],0);part(p.map((z,i)=>z-v[i]*9),rnd(.7,1.3),null,6,.3,[1,.8,.35],time%1)}}}
  for(const q of G.shots){const e=at(q.p);part(e,3.1,null,5,(time*2)%1,[.08,.05,.07],0);part(e.map((x,i)=>x-cam.f[i]*.4),2.3,null,5,(time*2)%1,q.back?[.72,1,.24]:[1,.35,.16],0);part(e.map((x,i)=>x-norm(q.v)[i]*6),.7,norm(q.v).map(x=>x*11),3,0,q.back?[.72,1,.24]:[1,.35,.16],0)}
  for(const j of G.junk){const e=at(j.p);if(see(e,2))part(e,1.25,null,4,j.r%1,(j.r*3)%1<.13?[1,.95,.75]:j.c,0)}
  for(const p of G.parters){const e=at(p.p);if(!see(e,p.s)||(p.k<3&&hypot(...e)<14+p.s*(p.k===2?2.2:1.3)))continue;let a=null; // never blind the pilot with smoke
    if(p.st){const L=.05;a=p.v.map(x=>x*L);if(hypot(...a)<.4)a=[0,.5,0]}part(e,p.s,a,p.k,p.k===4?(p.t*2+p.sd)%1:p.t/p.l,p.c,p.sd)}
  drawParts(t,cam,time,pc);
}
// ---- sizes and quality
function resize(){
  const w=max(1,innerWidth),h=max(1,innerHeight),dpr=min(4,devicePixelRatio||1),m=min(w,h);let k=max(round(dpr*1.7),round(m*dpr/330),1);U.css=k/dpr;U.w=Math.ceil(w/U.css);U.h=Math.ceil(h/U.css);
  if(U.w<200){U.css=w/200;U.w=200;U.h=Math.ceil(h/U.css)}
  U.c.width=U.w;U.c.height=U.h;U.c.style.width=U.w*U.css+'px';U.c.style.height=U.h*U.css+'px';U.x=U.c.getContext('2d');U.x.imageSmoothingEnabled=false;for(const q in PORT)if(q.startsWith('cock'))delete PORT[q];
  const asp=w/h,base=(asp>=1?340:min(500,340*(1+(1-asp)*.75)))*X.q,H=round(min(base,sqrt(230000*X.q*X.q/asp))),W=max(16,round(H*asp));if(X.t&&X.w===W&&X.h===H)return;
  const cv=$('gl');cv.width=W;cv.height=H;if(X.t)freeTargets(X.t);X.t=mkTargets(W,H);X.w=W;X.h=H;
}
const Q={n:0,sum:0,hold:0,slow:0,capped:0};
function quality(ms){ // judge once a second; 30 steady frames may just be a power-saving phone
  if(ms>250||U.screen!=='play')return;Q.n++;Q.sum+=ms;if(Q.sum<1200)return;const a=Q.sum/Q.n;Q.n=Q.sum=0;if(Q.hold>0){Q.hold--;return}
  if(Q.try!==undefined){const gain=Q.try/a;if(gain<1.12&&a<37&&a>30){Q.capped=1;X.q=Q.was;resize()}Q.try=undefined;return}
  if(a>24&&!(Q.capped&&a<37)&&X.q>.62){Q.was=X.q;Q.try=a;X.q=max(.6,X.q*.87);Q.hold=1;resize()}
  else if(a>38&&X.q<=.62&&X.method<2&&SAVE.method<0){if(++Q.slow>2){METHOD_PROGS[2].forEach(p=>startProg(...p));X.want=2;Q.slow=0;Q.hold=3}}
  else if(a<17.5&&X.q<1&&!Q.capped){if(++Q.good>8){Q.good=0;X.q=min(1,X.q*1.1);Q.hold=1;resize()}}else Q.good=0;
}
// ---- starting up
async function tryMethod(m){METHOD_PROGS[m].forEach(a=>startProg(...a));for(const a of METHOD_PROGS[m])while(!progReady(a[0]))await frame();return digest(testPixels(G.W,m))}
const frame=()=>new Promise(r=>requestAnimationFrame(r));
async function chooseMethod(){
  const errs=[];if(SAVE.method>=0){try{await tryMethod(SAVE.method);X.method=SAVE.method;return}catch(e){errs.push(e)}}
  let ok=-1;for(let m=0;m<3;m++){try{const d=await tryMethod(m);X.log+=' '+METHODS[m];if(m===2||matches(d)){X.method=m;return}if(ok<0)ok=m}catch(e){errs.push(e);X.log+=' '+METHODS[m]+' failed'}}
  if(ok>=0){X.method=ok;return}throw errs[0]||new Error('No drawing method worked');
}
async function boot(){
  U.c=$('hud');initGL($('gl'));resize();addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));setupInput();drawHud();
  BASE.concat(METHOD_PROGS[0]).forEach(a=>startProg(...a));
  const tick=async v=>{U.load=v;drawHud();await frame()};await tick(.05);
  const W=await makePlanet();await tick(.4);let i=0;for(const _ of uploadPlanet(W)){await tick(.4+.3*++i/16)}
  buildModels();U.pilot=max(0,PILOTS.findIndex(p=>p.id===SAVE.ship));planetReady(W);await tick(.75);
  for(const a of BASE)while(!progReady(a[0]))await tick(min(.95,U.load+.002));
  await chooseMethod();
  const o=onTrench(0,2000,40);Object.assign(G.s,{p:o.p,h:o.h,pt:0});G.snap=1;G.mode='title';U.screen='play';last=performance.now();requestAnimationFrame(loop);
}
let last=0,acc=0;
function advance(sec){acc+=sec;const dt=1/T.stepHz;let n=0;while(acc>=dt&&n++<12){acc-=dt;step(dt)}if(n>=12)acc=0}
function loop(now){
  requestAnimationFrame(loop);const ms=now-last;last=now;if(JR.stop)return;
  try{quality(ms);readInput();const sec=min(.12,ms/1000);
    if(U.fading){U.fade=min(1,U.fade+sec*2.4);if(U.fade>=1){U.fading=0;U.fade=0;startGame()}}
    if(X.want!==undefined&&METHOD_PROGS[X.want].every(a=>progReady(a[0]))){X.method=X.want;X.want=undefined}
    if(U.screen!=='fix')advance(sec);render(sec);
  }catch(e){showError(e);JR.stop=1}
}
function render(sec){
  const s=G.s;let cam=null;if(G.mode!=='trade'){
    cam=camera(sec);const lv=G.run&&G.scene==='planet'?G.run.level:1,dg=clamp((lv-1)/4);G.dg=lerp(G.dg||0,dg,min(1,sec));
    if(G.scene==='planet')drawWorld(X.t,G.W,cam,X.method,G.time,G.dg,G.cloud,G.dg*.9+(G.run&&G.run.warn?.35:0));else drawSpace(X.t,cam,G.time,G.cloud,BALLS);
    drawThings(X.t,cam,G.time);
    drawPost(X.t,G.time,G.flash,[.28+.3*G.dg,CALM?0:s.boost*.55,0,0]);
  }
  drawHud(cam);
  soundTick({speed:clamp(s.v/300),boost:s.boost,panda:SAVE.ship==='panda',heat:s.heat,danger:G.run&&G.scene==='planet'?G.run.level:0,planet:G.scene==='planet'&&G.mode!=='trade',paused:G.mode==='trade',warn:G.run&&G.run.warn&&G.scene==='planet'});
}
window.JR={G,SAVE,SHIPS,setShip,X,U,T,Shop,UPS,step,render,stop:0};
boot().catch(showError);
</script>
</body>
</html>
