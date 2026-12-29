// ===================== MODELS: flat-shaded, built from bent boxes, cones and tubes =====================
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const K={red:hex('#A8281E'),dred:hex('#7A2E22'),yel:hex('#E0A82E'),ivory:hex('#EFE3C2'),steel:hex('#5C5860'),dark:hex('#2A2530'),black:hex('#1B1618'),orc:hex('#5E8C3A'),dorc:hex('#41662B'),slag:hex('#FF6A1A'),glow:hex('#FFB45A'),brass:hex('#E0B050'),iron:hex('#5A4A4E'),srust:hex('#9A4628'),velvet:hex('#5E2A4E'),lamp:hex('#A8F03A'),throat:hex('#FF8A2A'),soot:hex('#17121A'),tag:hex('#F2E2BE'),acid:hex('#B8FF3C'),leather:hex('#6B4A2C'),rock:hex('#5C4A48'),blue:hex('#3B4FA0'),cream:hex('#F3EAD6'),ink:hex('#23202A'),bamboo:hex('#C8A85A'),dbam:hex('#94743A'),copper:hex('#A8623A'),lcop:hex('#C98050'),scarf:hex('#D8432B'),teal:hex('#3E7F86'),rope:hex('#DCC790')};
class Mesh{
  constructor(){this.v=[]}
  tri(a,b,c,col,f=0,ctr){let n=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])];const l=hypot(...n)||1;n=n.map(x=>x/l);
    if(ctr&&(a[0]-ctr[0])*n[0]+(a[1]-ctr[1])*n[1]+(a[2]-ctr[2])*n[2]<0)n=n.map(x=>-x);
    for(const p of[a,b,c])this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0],col[1],col[2],f/4)}
  quad(a,b,c,d,col,f,ctr){this.tri(a,b,c,col,f,ctr);this.tri(a,c,d,col,f,ctr)}
  // eight corners: back face then front face, each counter-clockwise
  hexa(p,col,f=0,cols={}){const c=[0,1,2].map(i=>p.reduce((s,q)=>s+q[i],0)/8);[['b',0,1,2,3],['f',4,5,6,7],['d',0,1,5,4],['r',1,2,6,5],['u',2,3,7,6],['l',3,0,4,7]].forEach(([k,a,b,d,e])=>this.quad(p[a],p[b],p[d],p[e],cols[k]||col,f,c));return this}
  // box from back z0 to front z1, with its own size and centre at each end
  loft(z0,x0,y0,w0,h0,z1,x1,y1,w1,h1,col,f,cols){return this.hexa([[x0-w0,y0-h0,z0],[x0+w0,y0-h0,z0],[x0+w0,y0+h0,z0],[x0-w0,y0+h0,z0],[x1-w1,y1-h1,z1],[x1+w1,y1-h1,z1],[x1+w1,y1+h1,z1],[x1-w1,y1+h1,z1]],col,f,cols)}
  box(x,y,z,w,h,d,col,f,cols){return this.loft(z-d,x,y,w,h,z+d,x,y,w,h,col,f,cols)}
  tube(a,b,r0,r1,n,col,f=0,cap=col,capf=f,alt){const d=[0,1,2].map(i=>b[i]-a[i]),l=hypot(...d)||1,w=d.map(x=>x/l),t=abs(w[1])>.9?[1,0,0]:[0,1,0];let u=[w[1]*t[2]-w[2]*t[1],w[2]*t[0]-w[0]*t[2],w[0]*t[1]-w[1]*t[0]];const m=hypot(...u);u=u.map(x=>x/m);const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],c=[0,1,2].map(i=>(a[i]+b[i])/2);
    const P=(o,r,i)=>{const q=i/n*TAU;return[0,1,2].map(k=>o[k]+(u[k]*cos(q)+v[k]*sin(q))*r)};
    for(let i=0;i<n;i++){this.quad(P(a,r0,i),P(a,r0,i+1),P(b,r1,i+1),P(b,r1,i),alt&&i%2?alt:col,f,c);if(r0>.01)this.tri(a,P(a,r0,i),P(a,r0,i+1),cap,capf,c);if(r1>.01)this.tri(b,P(b,r1,i),P(b,r1,i+1),cap,capf,c)}return this}
  blob(x,y,z,rx,ry,rz,n,m,col,f=0,jit=0,alt){let s=7;const j=(a,b)=>{if(!jit)return 1;const h=sin(a*12.98+b*78.2+x)*43758.5;return 1+jit*((h-floor(h))-.5)*2};const P=(i,k)=>{const t=i%n/n*TAU,p=k/m*PI,r=j(k==0||k==m?0:i%n,k);return[x+sin(p)*cos(t)*rx*r,y+cos(p)*ry*r,z+sin(p)*sin(t)*rz*r]};
    for(let k=0;k<m;k++)for(let i=0;i<n;i++)this.quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),alt&&(i+k)%3==0?alt:col,f,[x,y,z]);return this}
  // checkerboard on a flat four-sided panel
  check(a,b,c,d,n,m,ctr,A=K.ivory,B=K.black){const L=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=(u,v)=>L(L(a,b,u),L(d,c,u),v);this.quad(q(i/n,j/m),q((i+1)/n,j/m),q((i+1)/n,(j+1)/m),q(i/n,(j+1)/m),(i+j)&1?A:B,0,ctr)}return this}
}
for(const k in UNGA)if(UNGA[k][0]==='#')K['u_'+k]=hex(UNGA[k]);
const MODELS={};
function buildModels(){
  let m;const UN=MODELS.unga={},BO=MODELS.panda={};
  // three visible steps for each upgrade
  const up=(f)=>[1,2,3].map(l=>{m=new Mesh();const own=f(l);return mkModel((own||m).v)});
  buildUnga(UN,up);
  buildPanda(BO,up);
  // ---- enemies and scenery
  m=new Mesh();m.tube([0,0,0],[0,3.2,0],5.4,4.4,8,K.steel,1);m.blob(0,4.2,0,4.2,3.2,4.2,8,5,K.red);m.box(0,4.6,3.2,1.6,1.2,1.4,K.yel);for(const x of[-1.5,1.5]){m.tube([x,4.6,3],[x,4.6,11.5],.62,.5,6,K.dark,1,K.black);m.tube([x,4.6,10.4],[x,4.6,11.8],.85,.85,6,K.yel)}MODELS.turret=mkModel(m.v);
  m=new Mesh();m.blob(0,4.7,3.6,1.1,1.1,1.1,6,4,K.slag,3);MODELS.eye=mkModel(m.v);
  m=new Mesh();m.blob(0,0,0,4,4,4,8,6,K.dark,1,0,K.dred);for(const d of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.6,.6,.6],[-.6,.6,-.6],[.6,-.6,-.6],[-.6,-.6,.6]])m.tube(d.map(x=>x*3.4),d.map(x=>x*6.2),.7,.05,4,K.yel);m.blob(0,0,0,4.3,1.0,4.3,8,4,K.slag,3);MODELS.mine=mkModel(m.v);
  MODELS.rock=[1,2,3].map(i=>{m=new Mesh();m.blob(i,0,0,9+i,7+i,9,7,5,K.rock,0,.24,K.dred);const v=m.v;for(let k=0;k<v.length;k+=10)v[k]-=i;return mkModel(v)});
  m=new Mesh();m.box(0,0,0,1.6,.2,1.1,K.steel,1);MODELS.scrap=mkModel(m.v);
  // the Repo Crane
  m=new Mesh();const lat=(a,b,w,c)=>{const d=[0,1,2].map(i=>b[i]-a[i]),L=hypot(...d),n=max(2,round(L/(w*3)));const ax=abs(d[1])>L*.7?[[1,0,0],[0,0,1]]:abs(d[0])>L*.7?[[0,1,0],[0,0,1]]:[[1,0,0],[0,1,0]];for(const s of[-1,1])for(const t of[-1,1]){const o=[0,1,2].map(i=>ax[0][i]*s*w+ax[1][i]*t*w);m.tube(a.map((x,i)=>x+o[i]),b.map((x,i)=>x+o[i]),w*.22,w*.22,4,c)}
    for(let i=0;i<n;i++){const p=a.map((x,k)=>x+d[k]*i/n),q=a.map((x,k)=>x+d[k]*(i+1)/n),s=i&1?1:-1;for(const t of[-1,1]){m.tube(p.map((x,k)=>x+ax[0][k]*s*w+ax[1][k]*t*w),q.map((x,k)=>x-ax[0][k]*s*w+ax[1][k]*t*w),w*.15,w*.15,4,c);m.tube(p.map((x,k)=>x+ax[1][k]*s*w+ax[0][k]*t*w),q.map((x,k)=>x-ax[1][k]*s*w+ax[0][k]*t*w),w*.15,w*.15,4,c)}}};
  lat([-88,0,0],[88,0,0],6,K.yel);m.box(0,2,0,18,14,15,K.red,0,{f:K.yel});m.check([-17,-9,15.2],[17,-9,15.2],[17,-3,15.2],[-17,-3,15.2],10,2,[0,0,0]);m.box(-8,7,15.5,5,3.5,1,K.slag,3);m.box(8,7,15.5,5,3.5,1,K.slag,3);m.box(0,20,-2,9,5,8,K.steel,1);m.tube([6,24,-4],[6,40,-4],2,1.6,6,K.dark);for(const s of[-1,1])m.box(s*88,0,0,11,10,13,K.dred,0,{f:K.yel});MODELS.crane=mkModel(m.v);
  m=new Mesh();lat([0,0,0],[0,-52,0],4.5,K.yel);m.blob(0,0,0,8,8,8,8,5,K.steel,1);MODELS.leg=mkModel(m.v);
  m=new Mesh();lat([0,0,0],[0,-50,0],3.6,K.srust);m.blob(0,0,0,6.5,6.5,6.5,8,5,K.steel,1);m.box(0,-52,0,10,3,13,K.dark,1);MODELS.shin=mkModel(m.v);
  m=new Mesh();m.tube([0,8,0],[0,0,0],3,7,8,K.steel,1);for(let i=0;i<4;i++){const a=i*PI/2,c=cos(a),s=sin(a);m.tube([c*6,0,s*6],[c*13,-9,s*13],1.8,1.5,5,K.yel);m.tube([c*13,-9,s*13],[c*6,-19,s*6],1.5,.1,5,K.ivory)}MODELS.claw=mkModel(m.v);
  // ---- the Pawnjaw. Mouth faces -z, hinge at +z
  const jaw=(up)=>{m=new Mesh();const s=up?1:-1,y=up?0:0;const c=up?K.srust:K.iron,c2=up?K.iron:K.srust;
    const W=up?92:104;m.loft(-150,0,s*34,W*.86,20,-20,0,s*52,W,34,c,0,{d:up?K.velvet:K.dark,u:up?c:K.dark});m.loft(-20,0,s*52,W,34,110,0,s*40,W*.8,30,c2,0,up?{d:K.velvet}:{u:K.soot});
    for(let i=0;i<10;i++){const x=-W*.8+i*W*.178;m.box(x,s*16,-152,W*.089,5,3,i&1?K.soot:K.yel);const q=(i*7)%5;m.hexa([[x-6,s*16,-150],[x+6,s*16,-150],[x+6,s*16,-142],[x-6,s*16,-142],[x-2-q%2,s*(up?-8:4)-q*s,-149],[x+3,s*(up?-8:4)-q*s,-149],[x+3,s*(up?-8:4)-q*s,-145],[x-2,s*(up?-8:4)-q*s,-145]],[K.steel,K.tag,K.red,K.iron,K.brass][q],1)}
    for(const e of[-1,1])for(let i=0;i<6;i++){const z=-128+i*21;m.tube([e*W*.86,s*16,z],[e*W*.8,s*(up?-6:0),z+2],6,1,5,[K.tag,K.steel,K.brass][i%3],1)}
    for(let i=0;i<7;i++)m.box(-70+i*23,s*(74+(i*13)%17),-60+((i*47)%140),9+i%3*4,8+(i*5)%9,9,[K.srust,K.iron,K.soot,K.velvet][i%4]);
    for(let i=0;i<9;i++)m.box(-60+i*15,s*(66+(i*13)%17),-71+((i*47)%130),2,2,1,K.throat,3);return m};
  m=jaw(true);m.tube([-50,85,20],[-50,140,20],3,2,6,K.steel,1);m.tube([-50,140,20],[-5,128,-20],2,2,5,K.yel);m.tube([-5,128,-20],[-5,108,-20],.7,.7,4,K.steel);m.box(-5,103,-20,6,5,6,K.red);m.tube([40,85,40],[40,170,40],2,1,5,K.steel,1);MODELS.jawU=mkModel(m.v);
  m=jaw(false);m.box(0,-11,-35,17,3,112,K.velvet);for(let i=0;i<9;i++)m.box(0,-7.8,-128+i*22,13,.4,1.4,i&1?K.yel:K.soot);for(let i=0;i<9;i++)for(const e of[-1,1])m.box(e*19,-8,-138+i*22,1.6,1.2,1.6,K.lamp,3);m.box(0,-2,88,70,40,4,K.soot);m.box(0,-4,82,26,16,2,K.throat,3);MODELS.jawL=mkModel(m.v);
  m=new Mesh();m.box(0,0,135,60,48,45,K.iron,1);for(let i=0;i<4;i++){m.tube([-45+i*30,44,120],[-45+i*30,82,130],11,11,8,K.steel,1,K.dark);m.tube([-45+i*30,-44,120],[-45+i*30,-66,140],9,7,8,K.srust,0,K.throat,3)}for(const e of[-1,1]){m.tube([e*92,0,96],[e*70,0,96],26,26,10,K.brass,1,K.steel,1);m.box(e*118,-20,60,26,3,50,K.srust);m.box(e*122,-6,80,12,12,14,K.iron);m.box(e*132,-9,40,9,8,9,K.velvet);m.box(e*122,-4,65,3,3,1,K.throat,3)}MODELS.hinge=mkModel(m.v);
  // JUNK sign, one lit box per letter dot
  const L={J:['0011','0001','0001','1001','0110'],U:['1001','1001','1001','1001','0110'],N:['1001','1101','1011','1001','1001'],K:['1001','1010','1100','1010','1001']};MODELS.sign=['J','U','N','K'].map((ch,ci)=>{m=new Mesh();L[ch].forEach((r,j)=>[...r].forEach((b,i)=>{if(b=='1')m.box(-66+(ci*36+i*7),112-j*7+(ci&1?3:0),-22,3,3,2,ci==1?K.lamp:K.throat,3)}));return mkModel(m.v)});
  m=new Mesh();m.box(0,112-14,-19,82,24,1.5,K.soot);for(const x of[-60,60])m.box(x,80,-16,3,20,3,K.iron);MODELS.signBack=mkModel(m.v);
  // a tramp freighter
  m=new Mesh();m.loft(-60,0,0,12,9,50,0,0,10,8,K.iron,1);for(let i=0;i<5;i++)m.box(i%2*3-1,3,-42+i*19,16,12,8,[K.srust,K.steel,K.yel,K.dred,K.velvet][i]);m.box(0,14,46,8,7,9,K.steel,1);m.box(0,16,55.5,6,2,1,K.throat,3);m.tube([-6,0,-66],[-6,0,-58],5,5,7,K.slag,3);m.tube([6,0,-66],[6,0,-58],5,5,7,K.slag,3);MODELS.freighter=mkModel(m.v);
}

// ---- the Second Breakfast: a fat cargo tub of bamboo, cooking pots and rope
function buildPanda(BO,up){
  let m=new Mesh();
  const ring=(z,r,y,w=.16,n=12,c=K.rope,sx=1.12)=>{for(let i=0;i<n;i++){const P=q=>[cos(q/n*TAU)*r*sx,y+sin(q/n*TAU)*r,z];m.tube(P(i),P(i+1),w,w,4,c)}};
  const cane=(a,b,r=.2)=>{const n=4;for(let i=0;i<n;i++){const L=t=>a.map((x,k)=>x+(b[k]-x)*t);m.tube(L(i/n),L((i+1)/n),r,r*.92,6,K.bamboo);m.tube(L((i+1)/n-.012),L((i+1)/n+.012),r*1.25,r*1.25,6,K.dbam)}};
  // deck: patched canvas over a round tub
  m.loft(-5.6,0,.9,1.9,.75,-1.2,0,1.0,2.35,.9,K.cream,0,{u:K.cream,l:K.copper,r:K.copper});m.loft(-1.2,0,1.0,2.35,.9,3.8,0,.8,1.9,.8,K.copper,0,{u:K.cream});
  m.box(-.95,1.88,-3.6,.75,.06,.9,K.teal);m.box(1.15,1.86,-2.4,.6,.06,.7,K.scarf);m.box(.9,1.66,2.7,.6,.08,.6,K.bamboo);
  m.box(0,1.86,-.1,1.15,.12,1.35,K.ink);for(const s of[-1,1])m.tube([s*1.2,1.95,-1.5],[s*1.1,1.9,1.2],.2,.2,6,K.bamboo);m.tube([-1.2,1.95,1.2],[1.2,1.95,1.2],.2,.2,6,K.bamboo); // cockpit rim
  // the nose is the biggest cooking pot anyone would sell him
  m.tube([0,.35,3.2],[0,.35,6.3],2.35,2.15,12,K.copper,1,K.copper,1,K.lcop);m.tube([0,.35,6.2],[0,.35,6.55],2.4,2.4,12,K.lcop,1);m.tube([0,.35,6.55],[.12,.42,7.15],2.2,1.0,10,K.steel,1);m.tube([.12,.42,7.1],[.14,.44,7.6],.3,.42,7,K.ink);
  for(const s of[-1,1]){m.tube([s*2.3,1.0,4.4],[s*3.0,1.0,4.6],.16,.16,5,K.ink);m.tube([s*3.0,1.0,4.6],[s*3.0,1.0,5.6],.16,.16,5,K.ink);m.tube([s*3.0,1.0,5.6],[s*2.3,1.0,5.7],.16,.16,5,K.ink)}
  // bamboo scaffolding, lashed
  for(const s of[-1,1]){cane([s*2.75,1.15,-6.2],[s*2.75,1.15,3.6]);cane([s*3.25,-.7,-5.6],[s*3.05,-.7,3.9]);cane([s*2.75,1.15,-3.4],[s*3.25,-.8,-3.2],.16);cane([s*2.75,1.15,2.2],[s*3.1,-.8,2.2],.16);for(const z of[-3.4,2.2])m.blob(s*2.75,1.15,z,.36,.36,.36,6,4,K.rope)}
  for(const z of[-4.8,3.0])ring(z,2.45,-.05);
  // stubby wings, tied on with rope
  for(const s of[-1,1]){const x0=s*2.5,x1=s*6.4;m.hexa([[x0,-.1,-3.6],[x1,.25,-3.4],[x1,.45,-3.4],[x0,.45,-3.6],[x0,-.1,1.6],[x1,.25,.3],[x1,.45,.3],[x0,.45,1.6]],K.cream,0,{d:K.teal});
    cane([x0,.45,1.6],[x1*1.03,.42,.35],.24);cane([x0,.45,-3.6],[x1*1.03,.42,-3.4],.22);cane([x1,.4,-3.8],[x1,.4,.8],.24);for(const q of[.3,.62]){const x=x0+(x1-x0)*q;m.box(x,.36,-1.3,.13,.2,2.35,K.rope)}m.box(s*5.4,.5,-1.7,.62,.04,.9,s<0?K.scarf:K.teal);
    cane([s*2.7,1.2,-.6],[s*4.6,.5,-1.2],.13)}
  // the steamer basket turret, and two firecracker launchers as big as his patience
  m.tube([0,1.6,-3.4],[0,2.35,-3.4],1.5,1.5,12,K.bamboo,0,K.dbam,0,K.dbam);m.tube([0,2.35,-3.4],[0,3.0,-3.4],1.42,1.42,12,K.bamboo,0,K.cream);m.tube([0,2.95,-3.4],[0,3.3,-3.4],1.55,.5,12,K.dbam,0);m.blob(0,3.4,-3.4,.28,.22,.28,6,4,K.scarf);
  for(const s of[-1,1]){m.box(s*1.75,1.95,-2.6,.5,.25,.5,K.dbam);m.tube([s*2.1,2.15,-2.9],[s*2.1,2.15,2.7],.52,.52,8,K.scarf,0,K.ink,0);for(const z of[-2.5,-.4,1.8])m.tube([s*2.1,2.15,z],[s*2.1,2.15,z+.45],.6,.6,8,K.yel,1);m.tube([s*2.1,2.15,2.6],[s*2.1,2.15,3.1],.62,.66,8,K.bamboo,0,K.ink)}
  // one very good engine, tied on twice
  m.tube([0,.35,-8.2],[0,.35,-4.6],1.95,1.6,12,K.steel,1,K.dark);m.tube([0,.35,-8.8],[0,.35,-7.9],2.15,2.05,12,K.copper,1,K.dark,0,K.lcop);m.tube([0,.35,-8.9],[0,.35,-8.6],1.72,1.68,12,K.throat,3);m.tube([0,.35,-9.0],[0,.35,-8.8],1.1,1.2,10,K.glow,4);
  for(const z of[-7.2,-5.7])ring(z,2.0,.35,.2,10,K.rope,1);for(const s of[-1,1]){m.tube([s*1.9,1.2,-7.2],[s*2.75,1.15,-5.2],.14,.14,4,K.rope);m.tube([s*2.0,-.3,-7.2],[s*3.2,-.7,-5],.14,.14,4,K.rope)}
  // a kettle for a chimney
  m.blob(-1.55,2.25,-5.1,.62,.55,.62,8,5,K.teal,1);m.tube([-1.55,2.7,-5.1],[-1.55,3.0,-5.1],.3,.12,6,K.ink);m.tube([-1.75,2.3,-5.6],[-1.9,2.75,-6.2],.18,.1,5,K.teal,1);
  // holes that the saucepan lids cover
  for(const[x,y,z]of[[-4.4,.49,-2.4],[1.1,1.83,-4.9],[4.4,.49,-.6]])m.tube([x,y,z],[x,y+.03,z],.62,.62,8,K.ink);
  BO.ship=mkModel(m.v);
  // the pot belly swells with the load, and its lid drops open to swallow
  m=new Mesh();m.blob(0,0,0,3.0,2.1,4.9,12,8,K.copper,1,.03,K.lcop);for(const z of[-2.4,0,2.4])ring(z,2.12*sqrt(1-z*z/24)+.05,0,.14,12,K.rope,1.42);m.blob(0,-.55,3.9,1.5,.95,.9,8,5,K.ink);BO.belly=mkModel(m.v);
  m=new Mesh();m.tube([0,-1.1,.9],[0,-1.1,1.15],1.5,1.35,10,K.steel,1);m.tube([0,-1.1,1.15],[0,-1.1,1.5],.25,.32,6,K.ink);BO.hatch=mkModel(m.v);
  // Bo: a very large panda in a very small cap
  m=new Mesh();m.blob(0,1.75,-.35,1.25,.95,1.0,9,6,K.ink);m.blob(0,3.05,-.25,1.12,.98,1.02,10,7,K.cream);for(const s of[-1,1]){m.blob(s*.86,3.92,-.3,.38,.38,.24,7,5,K.ink);m.blob(s*.42,3.15,.62,.30,.34,.22,6,4,K.ink)}
  m.blob(0,3.62,-.42,.78,.45,.74,8,5,K.leather);m.box(0,3.62,.32,.62,.15,.16,K.brass,1);for(const s of[-1,1])m.tube([s*.3,3.62,.4],[s*.3,3.62,.56],.22,.22,7,K.blue,1);m.blob(0,2.75,.72,.42,.3,.28,6,4,K.cream);m.blob(0,2.88,.96,.14,.1,.1,5,3,K.ink);
  m.tube([0,2.18,-.3],[0,2.5,-.3],1.12,1.0,9,K.scarf);BO.pilot=mkModel(m.v);
  m=new Mesh();for(let i=0;i<4;i++)m.loft(-1.5*(i+1),sin(i+1)*.18,-.05*i,.34,.07,-1.5*i,sin(i)*.18,-.05*(i-1),.34,.07,i&1?K.dred:K.scarf);m.box(sin(4)*.18,-.2,-6.2,.34,.05,.18,K.yel);BO.scarf=mkModel(m.v);
  // saucepan lids and one length of cladding, torn off in order
  const lid=(x,y,z,r=.85)=>()=>{m.tube([x,y,z],[x+.05,y+.22,z],r,r*.45,9,K.steel,1);m.tube([x+.05,y+.2,z],[x+.05,y+.42,z],.14,.2,5,K.ink)};
  BO.plates=[lid(-4.4,.52,-2.4),lid(1.1,1.86,-4.9),lid(4.4,.52,-.6),()=>{m.loft(1.4,0,1.95,1.5,.09,3.7,0,1.75,1.35,.09,K.copper,1);m.tube([0,1.9,2.5],[0,2.2,2.5],.2,.28,6,K.ink)}].map(f=>{m=new Mesh();f();return mkModel(m.v)});
  BO.platePos=[[-4.4,.5,-2.4],[1.1,1.9,-4.9],[4.4,.5,-.6],[0,1.9,2.5]];
  const U3=f=>up(l=>{m=new Mesh();f(l);return m});
  BO.up={
    hull:U3(l=>{for(const s of[-1,1])for(let i=0;i<l;i++)m.tube([s*3.15,.35,2.6-i*2.3],[s*3.5,.35,2.6-i*2.3],1.0,.55,9,i&1?K.lcop:K.steel,1)}),       // woks along the sides
    hold:U3(l=>{for(const s of[-1,1])for(let i=0;i<l;i++){m.tube([s*3.5,-1.5,-4.2+i*2.5],[s*3.5,-1.5,-2.2+i*2.5],.8,.8,8,K.bamboo,0,K.dbam,0,K.dbam)}}), // steamer baskets for the overflow
    patch:U3(l=>{for(let i=0;i<l;i++)m.box([-1.4,1.3,-.2][i],1.93,[-1.9,-1.0,-5.2][i],.5,.07,.5,[K.orc,K.yel,K.cream][i])}),
    seal:U3(l=>{for(let i=0;i<l;i++)m.tube([0,.35,4.0+i*.75],[0,.35,4.25+i*.75],2.42,2.42,12,K.teal)}),
    bolts:U3(l=>{for(const s of[-1,1])m.tube([s*2.1,2.15,3.0],[s*2.1,2.15,3.5+.4*l],.66+.06*l,.8+.1*l,8,K.brass,1,K.ink)}),
    cool:U3(l=>{for(const s of[-1,1])for(let i=0;i<l+1;i++)m.box(s*2.1,2.75,1.3-i*.7,.1,.4,.24,K.cream)}),                                             // paper fans
    boost:U3(l=>{for(let i=0;i<l;i++){const a=PI/2+(i-(l-1)/2)*1.1;m.tube([cos(a)*2.3,.35+sin(a)*2.3,-8.3],[cos(a)*2.2,.35+sin(a)*2.2,-6.3],.5,.38,7,K.teal,1,K.throat,4)}})
  };
  m=new Mesh();for(let i=0;i<9;i++){const a=i*2.4;m.box(sin(a)*.9,.25+(i%3)*.4,cos(a)*.75,.5,.4,.45,[K.steel,K.srust,K.yel,K.dred][i%4])}m.tube([0,-.3,0],[0,.35,0],1.0,1.35,10,K.bamboo,0,K.dbam,0,K.dbam);BO.loot=mkModel(m.v);
  m=new Mesh();const pad=(x,z,r)=>m.tube([x,0,z],[x,.12,z],r,r*.9,7,K.soot);pad(0,-.8,2.3);pad(-1.0,-1.5,1.3);pad(1.0,-1.5,1.3);for(const[x,z]of[[-2.5,1.6],[-.9,2.7],[.9,2.7],[2.5,1.6]])pad(x,z,.85);MODELS.paw=mkModel(m.v);
}

// ---- Unga's ship: whatever was lying around, off at least six other ships
function buildUnga(UN,up){
  let m=new Mesh();const c=k=>K['u_'+k],pow=Math.pow,mid=[0,0,3];
  // caution tape: a strip from a to b, w wide, in slanted black and yellow
  const tape=(a,b,w,n,ctr=mid)=>{const P=(t,s)=>a.map((x,i)=>x+(b[i]-x)*clamp(t)+w[i]*s),sl=.6/n;for(let i=-1;i<n;i++)m.quad(P(i/n,0),P((i+1)/n,0),P((i+1)/n+sl,1),P(i/n+sl,1),i&1?c('black'):c('tape'),0,ctr)};
  // painted flames on a flat panel. P(u,v): u runs from the front edge back, v across the panel
  const flames=(P,tips)=>[['flameOut',1,1],['flameMid',.78,.66],['flameIn',.5,.34]].forEach(([k,L,W],h)=>tips.forEach(([v,w,u,t],n)=>{const N=7,at=(i,e)=>{const q=i/N,W2=w*W*.62*pow(1-q,.75);return P(q*u*L,clamp(v+t*q+.085*sin(q*7.5+n*2.1)*min(1,q*2.5)+e*W2),h)};for(let i=0;i<N;i++)m.quad(at(i,-1),at(i,1),at(i+1,1),at(i+1,-1),c(k),0,mid)}));
  // 1: the tub of a dredger, with a nose welded on from something longer
  m.loft(-5.6,0,-.1,1.8,1.1,2.2,0,-.1,2.05,1.05,c('hull'),0,{d:c('hullDark'),l:c('rust')});m.loft(2.1,0,-.1,1.1,.9,6.4,0,-.1,.95,.62,c('hullLight'),0,{d:c('hullDark')});
  m.box(-.35,.86,3.5,.5,.05,.7,c('metal'),1);m.box(.4,.75,5.2,.4,.05,.45,c('rust'));for(const z of[2.3,4.4])m.box(0,.84-(z-2)*.05,z,1.05,.07,.09,c('black'));
  // 2: the left front, off a racer. Black, with flames
  m.box(-1.9,.1,4.6,.82,1.0,2.5,c('black'));m.box(-1.9,.1,7.14,.9,1.06,.12,c('metal'),1);
  flames((u,v,h)=>[-2.75-h*.03,-.85+v*1.9,7.0-u*4.8],[[.16,.36,.72,.10],[.50,.42,1.0,-.06],[.84,.34,.80,.06]]);
  flames((u,v,h)=>[-2.68+v*1.55,1.13+h*.03,7.0-u*4.8],[[.18,.38,.86,.05],[.52,.40,1.0,.10],[.85,.32,.66,-.05]]);
  flames((u,v,h)=>[-2.7+v*1.6,-.9+u*1.75,7.29+h*.03],[[.2,.42,.85,-.04],[.55,.42,1,.05],[.86,.32,.7,.02]]);
  // 3: the right front, off a road roller. Held on with caution tape
  m.loft(2.1,1.9,.05,.85,.95,7.1,1.8,.05,.78,.88,c('hull'),0,{u:c('hullLight'),r:c('hull'),d:c('hullDark')});m.box(1.85,.05,7.15,.86,.96,.1,c('rust'));
  tape([2.80,-.15,2.3],[2.66,.35,7.05],[0,.5,0],11);tape([2.82,.75,2.6],[2.68,-.75,6.6],[0,.42,0],9);
  tape([1.05,1.06,3.1],[2.76,1.06,4.1],[0,0,.75],5);tape([1.05,1.02,6.4],[2.70,1.04,5.3],[0,0,.75],5);tape([1.02,-.35,7.29],[2.7,.55,7.29],[0,.5,0],5);
  // 4: an open cab from a cargo truck, roll cage and all
  m.box(0,.98,-.1,1.35,.08,1.8,c('black'));for(const s of[-1,1])m.loft(-1.9,s*1.42,1.35,.13,.55,1.7,s*1.36,1.25,.13,.42,s<0?c('cream'):c('blue'));m.loft(1.7,0,1.35,1.4,.5,2.15,0,1.15,1.35,.3,c('cream'),0,{f:c('metal')});
  m.hexa([[-1.2,1.85,1.75],[1.2,1.85,1.75],[1.2,1.85,1.88],[-1.2,1.85,1.88],[-1.05,2.55,1.35],[1.05,2.55,1.35],[1.05,2.55,1.46],[-1.05,2.55,1.46]],c('blue'),1);
  for(const s of[-1,1])m.tube([s*1.42,1.7,-1.7],[s*1.25,3.9,-1.9],.15,.15,6,c('tape'));m.tube([-1.32,3.9,-1.9],[1.32,3.9,-1.9],.16,.16,6,c('tape'));
  // 5: a truck bed for the junk
  for(const s of[-1,1])m.box(s*1.85,1.35,-3.8,.14,.6,1.75,s<0?c('rust'):c('olive'));m.box(0,1.35,-5.6,1.95,.6,.13,c('hull'));m.box(0,1.0,-3.8,1.75,.05,1.7,c('black'));m.box(-.5,1.4,-5.76,.7,.35,.04,c('metal'),1);
  // 6: left wing, three lengths of three different wings, none quite in line
  const slab=(x0,x1,y0,y1,b0,f0,b1,f1,k,d,h=.2)=>m.hexa([[x0,y0-h,b0],[x1,y1-h,b1],[x1,y1+h,b1],[x0,y0+h,b0],[x0,y0-h,f0],[x1,y1-h,f1],[x1,y1+h,f1],[x0,y0+h,f0]],c(k),0,{d:c(d)});
  slab(-1.9,-4.2,-.05,.15,-4.4,2.0,-4.7,.9,'hull','hullDark',.26);slab(-4.0,-6.3,.28,.42,-5.2,.6,-5.3,-.7,'metal','rust',.17);slab(-6.1,-8.3,.30,.62,-4.6,-1.0,-5.4,-2.6,'hullLight','hullDark',.2);
  m.box(-3.1,.36,-1.5,.75,.07,1.0,c('blue'));m.box(-5.1,.6,-2.6,.6,.05,.8,c('hull'));m.box(-7.1,.72,-3.2,.35,.05,1.0,c('cream'));for(const x of[-4.1,-6.2])m.box(x,.5,-2.3,.09,.1,2.5,c('black'));
  // 7: right wing, two short planks off a crop duster, with a barrel on the end
  slab(1.9,6.7,1.05,1.25,-3.6,-.6,-3.5,-.9,'hullLight','rust',.14);slab(1.9,6.9,-.85,-.75,-3.9,.4,-3.8,-.2,'olive','hullDark',.16);m.box(4.2,1.32,-2.1,.7,.05,1.3,c('rust'));m.box(5.6,1.38,-2.2,.3,.05,1.25,c('cream'));
  for(const x of[3.4,5.6]){m.tube([x,-.75,-.7],[x+.4,1.1,-1.1],.1,.1,5,c('metal'),1);m.tube([x+.4,-.75,-3.3],[x,1.1,-3.2],.1,.1,5,c('metal'),1)}
  m.tube([7.2,.2,-4.6],[7.2,.2,.6],.85,.85,9,c('blue'),0,c('metal'));for(const z of[-3.6,-.6])m.tube([7.2,.2,z],[7.2,.2,z+.35],.93,.93,9,c('rust'));m.tube([7.2,.2,.6],[7.2,.2,1.3],.7,.2,8,c('hull'));
  // 8: one engine off a freighter, and two little ones to make up the difference
  m.tube([-1.75,.25,-8.6],[-1.75,.25,-4.4],1.6,1.45,11,c('metal'),1,c('black'),0);m.tube([-1.75,.25,-6.6],[-1.75,.25,-5.6],1.72,1.72,11,c('hull'));m.tube([-1.75,.25,-9.1],[-1.75,.25,-8.4],1.78,1.68,11,c('rust'),0,c('black'));m.tube([-1.75,.25,-9.18],[-1.75,.25,-8.9],1.3,1.28,11,K.slag,3);m.tube([-1.75,.25,-9.26],[-1.75,.25,-9.1],.75,.85,9,K.glow,4);
  for(const y of[1.0,-.7]){m.tube([1.95,y,-7.4],[1.95,y,-4.6],.8,.74,8,y>0?c('blue'):c('cream'),0,c('black'));m.tube([1.95,y,-7.7],[1.95,y,-7.2],.9,.84,8,c('hullDark'));m.tube([1.95,y,-7.78],[1.95,y,-7.5],.6,.6,8,K.slag,3);m.tube([1.95,y,-7.84],[1.95,y,-7.7],.34,.4,7,K.glow,4)}
  // a tail fin off a mail plane, and half of another
  m.hexa([[-.85,1.2,-6.6],[-.6,1.2,-6.6],[-.6,1.2,-4.6],[-.85,1.2,-4.6],[-1.35,4.1,-7.9],[-1.2,4.1,-7.9],[-1.2,4.1,-6.3],[-1.35,4.1,-6.3]],c('cream'));m.hexa([[-.93,2.0,-6.9],[-.72,2.0,-6.9],[-.72,2.0,-5.2],[-.93,2.0,-5.2],[-1.06,2.6,-7.2],[-.84,2.6,-7.2],[-.84,2.6,-5.5],[-1.06,2.6,-5.5]],c('hull'));
  m.hexa([[1.0,1.5,-6.4],[1.2,1.5,-6.4],[1.2,1.5,-5.0],[1.0,1.5,-5.0],[1.5,2.9,-7.0],[1.65,2.9,-7.0],[1.65,2.5,-5.9],[1.5,2.5,-5.9]],c('olive'));
  // rivet guns: a long one and a fat one
  m.box(-4.4,-.5,-.6,.4,.4,1.5,c('metal'),1);m.tube([-4.4,-.55,.8],[-4.4,-.55,3.9],.22,.2,6,c('black'));m.tube([-4.4,-.55,3.2],[-4.4,-.55,3.9],.34,.34,6,c('rust'));m.box(4.7,-1.25,-.8,.5,.4,1.3,c('hull'));m.tube([4.7,-1.25,.4],[4.7,-1.25,2.5],.42,.42,8,c('metal'),1,c('black'));m.tube([4.7,-1.95,-.6],[4.7,-1.95,.4],.55,.55,8,c('olive'));
  // the arms that hold the saw
  for(const s of[-1,1]){m.loft(5.6,s*.75,0,.2,.26,8.9,s*.62,.5,.16,.2,c('metal'),1);m.box(s*.75,.05,6.4,.26,.36,.3,c('black'))}m.box(-.05,.75,6.0,.5,.35,.6,c('tape'));
  UN.ship=mkModel(m.v);
  // the buzz saw, spun about its own middle
  m=new Mesh();const n=16,R0=2.35,R1=3.05;for(let i=0;i<n;i++){const A=i/n*TAU,B=(i+1)/n*TAU,p=(a,r,y)=>[cos(a)*r,y,sin(a)*r];for(const y of[-.12,.12]){m.quad(p(A,1.2,y),p(B,1.2,y),p(B,R0,y),p(A,R0,y),i%4?c('saw'):c('metal'),0,[0,0,0]);m.tri([0,y,0],p(A,1.2,y),p(B,1.2,y),c('hull'),0,[0,0,0]);m.tri(p(A,R0-.05,y),p(B,R0-.05,y),p(B+.05,R1,0),i&1?c('maskLight'):c('mask'),0,[0,0,0])}}
  m.tube([0,-.34,0],[0,.34,0],.62,.62,8,c('hullDark'));m.tube([0,-.46,0],[0,.46,0],.28,.28,6,c('tape'));UN.saw=mkModel(m.v);
  // a loose end of tape
  m=new Mesh();for(let i=0;i<6;i++)m.loft(-1.0*(i+1),sin((i+1)*.8)*.22,-.07*(i+1),.05,.26,-1.0*i,sin(i*.8)*.22,-.07*i,.05,.26,i&1?c('black'):c('tape'));UN.tail=mkModel(m.v);
  // Unga: square, wide, and in no hurry to turn his head
  m=new Mesh();m.loft(-1.3,0,1.75,1.15,.75,.5,0,1.7,1.05,.7,c('apron'));for(const s of[-1,1])m.box(s*1.08,1.95,-.35,.32,.42,.6,c('skin'));m.box(0,2.95,-.35,.74,.66,.66,c('skin'));m.box(0,2.62,-.38,.8,.3,.6,c('skinDark'));for(const s of[-1,1])m.box(s*.84,2.95,-.35,.12,.18,.16,c('skin'));
  m.loft(.1,0,2.35,.58,.42,.75,0,2.0,.34,.55,c('beard'));for(const y of[2.35,1.95])m.box(.12,y,.78,.13,.09,.08,c('metal'),1);m.box(0,3.42,-.4,.79,.09,.72,c('black'));                 // the strap
  m.hexa([[-.78,3.45,-.1],[.78,3.45,-.1],[.7,3.5,.55],[-.7,3.5,.55],[-.68,4.3,-.35],[.68,4.3,-.35],[.6,4.35,.2],[-.6,4.35,.2]],c('mask'),1);m.box(0,4.0,.42,.42,.14,.12,c('black'));m.box(.4,4.3,-.05,.18,.06,.16,c('maskDark'));UN.pilot=mkModel(m.v);
  // plates that come off as the hull goes, in order
  UN.plates=[()=>m.box(-7.2,.80,-3.4,.8,.06,.7,c('rust')),()=>m.box(3.2,1.36,-1.6,.8,.07,.8,c('blue')),()=>m.box(-2.9,.5,.4,.7,.08,.7,c('metal'),1),()=>m.box(0,.98,3.1,.8,.08,.85,c('hull'))].map(f=>{m=new Mesh();f();return mkModel(m.v)});
  UN.platePos=[[-7.2,.8,-3.4],[3.2,1.4,-1.6],[-2.9,.5,.4],[0,1,3.1]];
  const U3=f=>up(l=>{m=new Mesh();f(l);return m});
  UN.up={
    hull:U3(l=>{for(let i=0;i<l;i++){m.box(-2.2,-.1,.9-i*1.9,.12,.8,.8,c(['metal','cream','blue'][i]),i?0:1);m.box(2.2,.1,.2-i*1.9,.12,.75,.85,c(['olive','metal','hullLight'][i]))}}),         // doors off three more ships
    hold:U3(l=>{m.loft(-5.2,0,-1.5,1.5,.25+.17*l,1.6,0,-1.4,1.3,.22+.15*l,c('rust'),0,{f:c('metal')});for(let i=0;i<l;i++)tape([-1.6,-1.2-.2*l,-4.2+i*2.2],[1.6,-1.2-.2*l,-4.2+i*2.2],[0,-.1,.5],6,[0,0,0])}),
    patch:U3(l=>{for(let i=0;i<l;i++)m.tube([-1.15+i*.55,1.5,-2.2],[-1.15+i*.55,2.75,-2.2],.24,.24,7,c(['olive','blue','hull'][i]),0,c('metal'))}),                                              // welding bottles behind the cab
    seal:U3(l=>{for(let i=0;i<l;i++)m.box(0,.92-i*.03,2.9+i*1.2,1.08,.09,.16,c('olive'))}),
    bolts:U3(l=>{m.tube([-4.4,-.55,3.8],[-4.4,-.55,4.2+.35*l],.34+.07*l,.34+.07*l,6,c('tape'),0,c('black'));m.tube([4.7,-1.25,2.4],[4.7,-1.25,2.8+.35*l],.5+.08*l,.5+.08*l,8,c('tape'),0,c('black'))}),
    cool:U3(l=>{for(const x of[-4.4,4.7])for(let i=0;i<l+1;i++)m.box(x,x<0?-.05:-.75,.2-i*.5,.55,.22,.08,c('saw'),1)}),
    boost:U3(l=>{for(let i=0;i<l;i++){const x=-3.0+i*.05,y=1.75-i*.95;m.tube([x-.5,y,-7.6],[x-.5,y,-4.9],.4,.36,7,c(['hullLight','cream','olive'][i]),0,K.slag,4)}})                          // bottles of something flammable
  };
  m=new Mesh();for(let i=0;i<14;i++){const a=i*2.4;m.box(sin(a)*1.05,.35+(i%4)*.32,cos(a*1.3)*1.15,.42,.32,.42,[c('metal'),c('rust'),c('blue'),c('cream'),c('hull')][i%5])}m.tube([.4,.6,-.4],[-.5,1.9,.3],.12,.12,5,c('metal'),1);UN.loot=mkModel(m.v);
}
