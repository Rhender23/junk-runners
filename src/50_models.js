// ===================== MODELS: flat-shaded, built from bent boxes, cones and tubes =====================
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const K={red:hex('#A8281E'),dred:hex('#7A2E22'),yel:hex('#E0A82E'),ivory:hex('#EFE3C2'),steel:hex('#5C5860'),dark:hex('#2A2530'),black:hex('#1B1618'),orc:hex('#5E8C3A'),dorc:hex('#41662B'),slag:hex('#FF6A1A'),glow:hex('#FFB45A'),brass:hex('#E0B050'),iron:hex('#5A4A4E'),clay:hex('#9A4628'),velvet:hex('#5E2A4E'),lamp:hex('#A8F03A'),throat:hex('#FF8A2A'),soot:hex('#17121A'),tag:hex('#F2E2BE'),acid:hex('#B8FF3C'),leather:hex('#6B4A2C'),rock:hex('#5A4C56'),band1:hex('#DCBE86'),band2:hex('#B08258'),band3:hex('#8E6A58'),slate:hex('#5A6072'),dslate:hex('#363A4A'),bone:hex('#C2BEB6'),trim:hex('#5E4A86'),ore:hex('#AEB8CC'),blue:hex('#3B4FA0'),cream:hex('#F3EAD6'),ink:hex('#23202A'),bamboo:hex('#C8A85A'),dbam:hex('#94743A'),copper:hex('#A8623A'),lcop:hex('#C98050'),scarf:hex('#D8432B'),teal:hex('#3E7F86'),rope:hex('#DCC790')};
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
  m=new Mesh();m.tube([0,0,0],[0,3.2,0],5.4,4.4,8,K.dslate,1);m.blob(0,4.2,0,4.2,3.2,4.2,8,5,K.bone);m.box(0,4.6,3.2,1.6,1.2,1.4,K.trim);for(const x of[-1.5,1.5]){m.tube([x,4.6,3],[x,4.6,11.5],.62,.5,6,K.dark,1,K.black);m.tube([x,4.6,10.4],[x,4.6,11.8],.85,.85,6,K.trim)}MODELS.turret=mkModel(m.v);
  m=new Mesh();m.blob(0,4.7,3.6,1.1,1.1,1.1,6,4,K.slag,3);MODELS.eye=mkModel(m.v);
  m=new Mesh();m.blob(0,0,0,4,4,4,8,6,K.dark,1,0,K.trim);for(const d of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.6,.6,.6],[-.6,.6,-.6],[.6,-.6,-.6],[-.6,-.6,.6]])m.tube(d.map(x=>x*3.4),d.map(x=>x*6.2),.7,.05,4,K.bone);m.blob(0,0,0,4.3,1.0,4.3,8,4,K.slag,3);MODELS.mine=mkModel(m.v);
  // pieces of the planet: curved, banded crust outside, flat broken rock inside
  MODELS.rock=[1,2,3].map(i=>{m=new Mesh();const n=6,N=4,R=(a,b)=>1+.22*sin(a*5.1+b*3.7+i*2.3),P=(a,k)=>{const q=k/N*1.25,w=a%n/n*TAU,z=R(a%n,k);return[sin(q)*cos(w)*10*z,cos(q)*11-4.5,sin(q)*sin(w)*(8+i)*z]};
    for(let k=0;k<N;k++)for(let a=0;a<n;a++)m.quad(P(a,k),P(a+1,k),P(a+1,k+1),P(a,k+1),[K.band1,K.band2,K.band1,K.band3][(k+i)%4],0,[0,-4,0]);
    const T=[1.5*sin(i*2),-8-i,1.5*cos(i*3)],E=a=>P(a,N),M=a=>{const e=E(a),r=.62+.15*sin(a%n*4+i);return[e[0]*r,-6.5-sin(a%n*2.6+i)*1.2,e[2]*r]};for(let a=0;a<n;a++){m.quad(E(a),E(a+1),M(a+1),M(a),a&1?K.rock:K.band3,0,[0,-2,0]);m.tri(M(a),M(a+1),T,K.rock,0,[0,-2,0])}return mkModel(m.v)});
  m=new Mesh();m.box(0,0,0,1.6,.2,1.1,K.steel,1);MODELS.scrap=mkModel(m.v);
  // robot arms: a stiff three-part arm, never a body. Links run along +z from their joint
  m=new Mesh();m.tube([0,-6,0],[0,-1,0],10,10,12,K.dslate,1,K.slate);for(const s of[-1,1])m.loft(-5,s*7,-1,1.6,3,5,s*7,0,1.6,7,K.bone,0,{u:K.slate});m.box(0,0,-9,5,5,4,K.dslate,1);m.box(0,3,-13.2,2.5,1,.4,K.slag,3);MODELS.armBase=mkModel(m.v);
  m=new Mesh();m.tube([-6,0,0],[6,0,0],6.2,6.2,10,K.trim,1,K.dslate);m.loft(2,0,0,4.6,5.4,40,0,0,3.2,3.8,K.bone,0,{u:K.slate,d:K.slate});m.tube([0,-6.4,4],[0,-4.8,30],1.5,1.5,6,K.dslate,1);m.tube([0,-5.6,16],[0,-4.4,34],.9,.9,6,K.ore,1);for(const z of[12,24])m.box(0,0,z,4.4,4.6,1,K.dslate);m.tube([-5,0,44],[5,0,44],5,5,10,K.trim,1,K.dslate);MODELS.armUp=mkModel(m.v);
  m=new Mesh();m.loft(3,0,0,3.4,4.0,34,0,0,2.1,2.4,K.slate,1,{u:K.bone});m.box(0,0,-4,3.6,4,4,K.dslate,1);for(const z of[13,22])m.box(0,0,z,3.1,3.6,.9,K.dslate);m.tube([-3.4,0,40],[3.4,0,40],3.4,3.4,8,K.trim,1,K.dslate);m.box(0,4.4,18,.8,.6,9,K.slag,3);MODELS.armFore=mkModel(m.v);
  m=new Mesh();m.tube([0,3,0],[0,-4,0],3.2,4.4,8,K.dslate,1);for(let i=0;i<4;i++){const a=i*PI/2+.4,c=cos(a),s=sin(a);m.tube([c*3.6,-3,s*3.6],[c*8.2,-8,s*8.2],1.3,1.2,4,K.bone);m.tube([c*8.2,-8,s*8.2],[c*4.6,-15,s*4.6],1.2,.5,4,K.slate,1)}MODELS.claw=mkModel(m.v);
  // the Repo Arm rides a crawler: a wide base on four tracks, and a column up to the shoulder
  m=new Mesh();for(const a of[-1,1])for(const b of[-1,1]){m.loft(b*34-20,a*36,-112,9,8,b*34+20,a*36,-112,9,8,K.dark,1);for(let i=0;i<5;i++)m.box(a*36,-103.6,b*34-16+i*8,9.4,.8,1.6,K.slate)}
  m.box(0,-98,0,44,8,48,K.slate,1,{u:K.dslate});m.box(0,-92,50,30,5,3,K.bone);for(const x of[-22,22])m.box(x,-92,53.4,5,3,.5,K.slag,3);m.tube([0,-92,0],[0,-24,0],24,17,10,K.bone,0,K.slate,0,K.slate);for(const y of[-70,-46])m.tube([0,y,0],[0,y+5,0],23,22,10,K.trim);m.tube([0,-24,0],[0,-15,0],22,24,12,K.dslate,1);MODELS.crawler=mkModel(m.v);
  // ---- the Pawnjaw. Mouth faces -z, hinge at +z
  const jaw=(up)=>{m=new Mesh();const s=up?1:-1,y=up?0:0;const c=up?K.clay:K.iron,c2=up?K.iron:K.clay;
    const W=up?92:104;m.loft(-150,0,s*34,W*.86,20,-20,0,s*52,W,34,c,0,{d:up?K.velvet:K.dark,u:up?c:K.dark});m.loft(-20,0,s*52,W,34,110,0,s*40,W*.8,30,c2,0,up?{d:K.velvet}:{u:K.soot});
    for(let i=0;i<10;i++){const x=-W*.8+i*W*.178;m.box(x,s*16,-152,W*.089,5,3,i&1?K.soot:K.yel);const q=(i*7)%5;m.hexa([[x-6,s*16,-150],[x+6,s*16,-150],[x+6,s*16,-142],[x-6,s*16,-142],[x-2-q%2,s*(up?-8:4)-q*s,-149],[x+3,s*(up?-8:4)-q*s,-149],[x+3,s*(up?-8:4)-q*s,-145],[x-2,s*(up?-8:4)-q*s,-145]],[K.steel,K.tag,K.red,K.iron,K.brass][q],1)}
    for(const e of[-1,1])for(let i=0;i<6;i++){const z=-128+i*21;m.tube([e*W*.86,s*16,z],[e*W*.8,s*(up?-6:0),z+2],6,1,5,[K.tag,K.steel,K.brass][i%3],1)}
    for(let i=0;i<7;i++)m.box(-70+i*23,s*(74+(i*13)%17),-60+((i*47)%140),9+i%3*4,8+(i*5)%9,9,[K.clay,K.iron,K.soot,K.velvet][i%4]);
    for(let i=0;i<9;i++)m.box(-60+i*15,s*(66+(i*13)%17),-71+((i*47)%130),2,2,1,K.throat,3);return m};
  m=jaw(true);m.tube([-50,85,20],[-50,140,20],3,2,6,K.steel,1);m.tube([-50,140,20],[-5,128,-20],2,2,5,K.yel);m.tube([-5,128,-20],[-5,108,-20],.7,.7,4,K.steel);m.box(-5,103,-20,6,5,6,K.red);m.tube([40,85,40],[40,170,40],2,1,5,K.steel,1);MODELS.jawU=mkModel(m.v);
  m=jaw(false);m.box(0,-11,-35,17,3,112,K.velvet);for(let i=0;i<9;i++)m.box(0,-7.8,-128+i*22,13,.4,1.4,i&1?K.yel:K.soot);for(let i=0;i<9;i++)for(const e of[-1,1])m.box(e*19,-8,-138+i*22,1.6,1.2,1.6,K.lamp,3);m.box(0,-2,88,70,40,4,K.soot);m.box(0,-4,82,26,16,2,K.throat,3);MODELS.jawL=mkModel(m.v);
  m=new Mesh();m.box(0,0,135,60,48,45,K.iron,1);for(let i=0;i<4;i++){m.tube([-45+i*30,44,120],[-45+i*30,82,130],11,11,8,K.steel,1,K.dark);m.tube([-45+i*30,-44,120],[-45+i*30,-66,140],9,7,8,K.clay,0,K.throat,3)}for(const e of[-1,1]){m.tube([e*92,0,96],[e*70,0,96],26,26,10,K.brass,1,K.steel,1);m.box(e*118,-20,60,26,3,50,K.clay);m.box(e*122,-6,80,12,12,14,K.iron);m.box(e*132,-9,40,9,8,9,K.velvet);m.box(e*122,-4,65,3,3,1,K.throat,3)}MODELS.hinge=mkModel(m.v);
  // JUNK sign, one lit box per letter dot
  const L={J:['0011','0001','0001','1001','0110'],U:['1001','1001','1001','1001','0110'],N:['1001','1101','1011','1001','1001'],K:['1001','1010','1100','1010','1001']};MODELS.sign=['J','U','N','K'].map((ch,ci)=>{m=new Mesh();L[ch].forEach((r,j)=>[...r].forEach((b,i)=>{if(b=='1')m.box(-66+(ci*36+i*7),112-j*7+(ci&1?3:0),-22,3,3,2,ci==1?K.lamp:K.throat,3)}));return mkModel(m.v)});
  m=new Mesh();m.box(0,112-14,-19,82,24,1.5,K.soot);for(const x of[-60,60])m.box(x,80,-16,3,20,3,K.iron);MODELS.signBack=mkModel(m.v);
  // a tramp freighter
  m=new Mesh();m.loft(-60,0,0,12,9,50,0,0,10,8,K.iron,1);for(let i=0;i<5;i++)m.box(i%2*3-1,3,-42+i*19,16,12,8,[K.band2,K.slate,K.bone,K.band3,K.trim][i]);m.box(0,14,46,8,7,9,K.steel,1);m.box(0,16,55.5,6,2,1,K.throat,3);m.tube([-6,0,-66],[-6,0,-58],5,5,7,K.slag,3);m.tube([6,0,-66],[6,0,-58],5,5,7,K.slag,3);MODELS.freighter=mkModel(m.v);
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
  m=new Mesh();for(let i=0;i<9;i++){const a=i*2.4;m.box(sin(a)*.9,.25+(i%3)*.4,cos(a)*.75,.5,.4,.45,[K.steel,K.clay,K.yel,K.dred][i%4])}m.tube([0,-.3,0],[0,.35,0],1.0,1.35,10,K.bamboo,0,K.dbam,0,K.dbam);BO.loot=mkModel(m.v);
  m=new Mesh();const pad=(x,z,r)=>m.tube([x,0,z],[x,.12,z],r,r*.9,7,K.soot);pad(0,-.8,2.3);pad(-1.0,-1.5,1.3);pad(1.0,-1.5,1.3);for(const[x,z]of[[-2.5,1.6],[-.9,2.7],[.9,2.7],[2.5,1.6]])pad(x,z,.85);MODELS.paw=mkModel(m.v);
}

// ---- Unga's ship: whatever was lying around, off at least six other ships
function buildUnga(UN,up){
  let m=new Mesh();const c=k=>K['u_'+k],pow=Math.pow,mid=[0,-.2,3];
  // caution tape: a strip from a to b, w wide, in slanted black and yellow
  const tape=(a,b,w,n,ctr=mid)=>{const P=(t,s)=>a.map((x,i)=>x+(b[i]-x)*clamp(t)+w[i]*s),sl=.6/n;for(let i=-1;i<n;i++)m.quad(P(i/n,0),P((i+1)/n,0),P((i+1)/n+sl,1),P(i/n+sl,1),i&1?c('black'):c('tape'),0,ctr)};
  // painted flames on a flat panel. P(u,v): u runs from the front edge back, v across the panel
  const flames=(P,tips)=>[['flameOut',1,1],['flameMid',.78,.66],['flameIn',.5,.34]].forEach(([k,L,W],h)=>tips.forEach(([v,w,u,t],n)=>{const N=7,at=(i,e)=>{const q=i/N,W2=w*W*.62*pow(1-q,.75);return P(q*u*L,clamp(v+t*q+.085*sin(q*7.5+n*2.1)*min(1,q*2.5)+e*W2),h)};for(let i=0;i<N;i++)m.quad(at(i,-1),at(i,1),at(i+1,1),at(i+1,-1),c(k),0,mid)}));
  // ---- the body: one long, low, glossy shape. Rings of panels through these sections: z, y, half width, half height
  const SEC=[[-8.4,.35,.75,.55],[-6.4,.2,1.75,1.05],[-3.4,.05,2.0,1.15],[-.8,-.05,1.65,1.02],[1.8,-.12,1.45,.92],[4.8,-.22,1.2,.80],[7.2,-.34,.78,.52]],n=12;
  const at=(z,a,k=1)=>{let i=1;while(i<SEC.length-1&&SEC[i][0]<z)i++;const A=SEC[i-1],B=SEC[i],t=(z-A[0])/(B[0]-A[0]),L=q=>lerp(A[q],B[q],t),e=v=>(v<0?-1:1)*pow(abs(v),.72);return[e(cos(a))*L(2)*k,L(1)+e(sin(a))*L(3)*k,z]};
  for(let i=1;i<SEC.length;i++)for(let j=0;j<n;j++){const z0=SEC[i-1][0],z1=SEC[i][0],a=j/n*TAU,b=(j+1)/n*TAU,m2=(a+b)/2,left=cos(m2)<0,up2=sin(m2);
    m.quad(at(z0,a),at(z0,b),at(z1,b),at(z1,a),up2<-.5?c('hullDark'):i>=5&&left?c('black'):up2>.85?c('hullLight'):c('hull'),1,[0,lerp(SEC[i-1][1],SEC[i][1],.5),(z0+z1)/2])}
  for(let j=0;j<n;j++)for(const[z,q]of[[-8.4,'chromeDark'],[7.2,'chrome']])m.tri([0,at(z,0)[1],z+(z<0?-.3:.5)],at(z,j/n*TAU),at(z,(j+1)/n*TAU),c(q),1,[0,at(z,0)[1],z-sign1(z)]);
  // left front: flames over black, licking back across the orange
  flames((u,v,h)=>at(7.1-u*7.6,PI*.5+v*PI*.72,1.025+h*.014),[[.14,.24,.78,.05],[.45,.25,1.0,-.05],[.78,.24,.84,.05]]);
  // right front: caution tape wound round it
  for(const[z,d]of[[6.3,-1.1],[4.2,1.3],[2.5,-1.2]]){const N=12;for(let i=0;i<N;i++){const A=lerp(PI*.46,-PI*.36,i/N),B=lerp(PI*.46,-PI*.36,(i+1)/N),zz=q=>z+d*(q/N-.5),s=.16;m.quad(at(zz(i)-.36,A,1.03),at(zz(i)+.36,A+s,1.03),at(zz(i+1)+.36,B+s,1.03),at(zz(i+1)-.36,B,1.03),i&1?c('black'):c('tape'),0,[0,-.2,z])}}
  // one bolted-on panel each from two other ships
  m.hexa([[.2,1.17,-.9],[1.25,.98,-.9],[1.25,1.04,-.9],[.2,1.24,-.9],[.2,.90,1.4],[1.0,.74,1.4],[1.0,.80,1.4],[.2,.97,1.4]],c('cream'));
  // ---- the engine, out in the open: block, heads, blower and a scoop
  m.box(0,.75,2.9,.75,.5,1.25,c('chromeDark'),1);for(const s of[-1,1]){m.hexa([[s*.35,1.15,1.6],[s*1.15,.85,1.6],[s*1.3,1.2,1.6],[s*.5,1.55,1.6],[s*.35,1.15,4.2],[s*1.15,.85,4.2],[s*1.3,1.2,4.2],[s*.5,1.55,4.2]],s<0?c('hull'):c('blue'),1);for(let i=0;i<3;i++)m.box(s*.85,1.42,2.0+i*.85,.12,.08,.2,c('chrome'),1)}
  m.box(0,1.62,2.9,.55,.32,1.05,c('chrome'),1);for(let i=0;i<4;i++)m.box(0,1.97,2.15+i*.5,.58,.05,.1,c('chromeDark'),1);m.tube([0,1.3,4.15],[0,1.3,4.4],.62,.62,10,c('black'));m.tube([0,1.3,4.4],[0,1.3,4.46],.3,.3,8,c('chrome'),1);
  m.box(0,2.05,2.8,.42,.2,.6,c('chromeDark'),1);m.loft(1.8,0,2.3,.5,.28,3.6,0,2.5,.72,.42,c('hull'),1,{f:c('black'),u:c('hullLight')});m.box(0,2.5,3.62,.06,.36,.05,c('chrome'),1);m.box(0,2.94,3.5,.76,.05,.1,c('chrome'),1);
  // four pipes a side, down into one long shiny side pipe that flares at the end
  for(const s of[-1,1]){for(let i=0;i<4;i++){const z=1.75+i*.72;m.tube([s*1.05,.95,z],[s*1.75,.55,z-.35],.2,.2,6,c('chrome'),1);m.tube([s*1.75,.55,z-.35],[s*2.15,-.35,z-1.0],.2,.22,6,c('chrome'),1)}
    m.tube([s*2.15,-.42,3.0],[s*2.3,-.5,-2.6],.34,.36,8,c('chrome'),1);m.tube([s*2.3,-.5,-2.6],[s*4.55,-.55,-5.6],.36,.42,8,c('chrome'),1);m.tube([s*4.55,-.55,-5.6],[s*4.95,-.45,-6.5],.42,.66,8,c('chrome'),1,c('black'),0);for(const z of[1.6,-.9])m.tube([s*2.2,-.45,z],[s*2.21,-.45,z-.25],.42,.42,8,c('chromeDark'),1)}
  // ---- the cockpit, set right back behind the engine, with a chopped screen
  m.box(0,.98,-1.9,1.05,.16,1.3,c('black'));for(const s of[-1,1])m.loft(-3.2,s*1.2,1.25,.18,.32,-.5,s*1.1,1.02,.16,.22,c('hull'),1,{u:c('chrome')});m.box(0,1.75,-3.15,.95,.75,.2,c('cream'));for(const x of[-.5,0,.5])m.box(x,1.75,-2.92,.05,.7,.05,c('hullDark'));
  m.hexa([[-1.1,1.0,-.1],[1.1,1.0,-.1],[1.1,1.0,0],[-1.1,1.0,0],[-.95,1.75,-.75],[.95,1.75,-.75],[.95,1.75,-.65],[-.95,1.75,-.65]],c('blue'),1);m.tube([-.98,1.76,-.7],[.98,1.76,-.7],.07,.07,5,c('chrome'),1);
  // the open boot, for the junk
  for(const s of[-1,1])m.box(s*1.3,1.2,-4.8,.12,.35,1.35,c('hullDark'));m.box(0,1.2,-6.2,1.4,.35,.12,c('hullDark'));m.box(0,1.1,-4.8,1.2,.08,1.3,c('black'));
  // ---- the fat rear: two big engines that came off two different ships
  const jet=(x,y,z0,z1,r,a,b,g)=>{m.tube([x,y,z1],[x,y,z1+1.5],r,r*.62,12,c(a),1,c('black'),0);m.tube([x,y,z0+1.6],[x,y,z1],r*1.02,r,12,c(a),1);m.tube([x,y,z1-1.0],[x,y,z1-.4],r*1.08,r*1.08,12,c(b),1);m.tube([x,y,z0],[x,y,z0+1.6],r*.86,r*1.04,12,c('chrome'),1,c('black'),0,c(g));m.tube([x,y,z0-.08],[x,y,z0+.2],r*.74,r*.74,12,K.slag,3);m.tube([x,y,z0-.16],[x,y,z0],r*.52,r*.52,10,hex('#8FD0FF'),3);m.tube([x,y,z0-.22],[x,y,z0],r*.3,r*.3,10,hex('#F2FAFF'),3)};
  jet(-2.75,.05,-8.9,-4.2,1.85,'hull','cream','chromeDark');jet(2.7,.1,-8.4,-4.4,1.6,'blue','hull','chrome');
  // ---- tail wings: big, swept, and not a pair. fin: root front, root back, tip back, tip front, thickness
  const fin=(a,b,d,e,t,k,f=1)=>m.hexa([a,b,b,a].map((p,i)=>p.map((x,j)=>x+t[j]*(i>1?1:-1))).concat([e,d,d,e].map((p,i)=>p.map((x,j)=>x+t[j]*(i>1?.5:-.5)))),c(k),f);
  fin([-2.9,1.5,-3.6],[-2.9,1.6,-8.2],[-4.3,6.3,-10.9],[-4.1,5.9,-8.9],[.17,.05,0],'hull');fin([-3.33,2.75,-5.2],[-3.35,2.95,-8.7],[-3.75,4.1,-9.5],[-3.7,3.85,-7.1],[.22,.06,0],'cream');fin([-4.12,5.75,-8.7],[-4.2,6.0,-10.7],[-4.32,6.5,-11.1],[-4.2,6.3,-9.1],[.24,.06,0],'chrome');
  fin([3.1,1.3,-3.8],[3.1,1.4,-7.9],[7.3,4.3,-10.4],[7.0,4.2,-7.6],[-.09,.15,0],'blue');fin([4.6,2.4,-5.2],[4.6,2.5,-8.7],[5.5,3.1,-9.3],[5.5,3.05,-6.1],[-.12,.20,0],'olive');fin([7.1,3.1,-7.2],[7.3,3.0,-10.2],[7.5,5.6,-11.0],[7.3,5.5,-9.2],[.13,.03,0],'hullLight');
  // short swept wings, low down
  fin([-2.6,-.2,.6],[-3.6,-.2,-4.4],[-7.6,-.55,-5.4],[-7.2,-.55,-3.0],[0,.16,0],'hullLight');fin([-5.2,-.36,-1.7],[-5.4,-.36,-4.85],[-6.2,-.44,-5.05],[-6.0,-.44,-2.2],[0,.20,0],'black');
  fin([2.6,-.2,.4],[3.5,-.2,-4.4],[7.0,-.5,-4.9],[6.6,-.5,-2.2],[0,.16,0],'cream');fin([4.6,-.3,-1.0],[4.8,-.3,-4.6],[5.7,-.4,-4.75],[5.5,-.4,-1.6],[0,.20,0],'hull');
  // two cannons under them, one long, one fat
  for(const s of[-1,1]){m.box(s*4.65,-.55,-1.2,.34,.3,1.2,c('black'));const L=s<0?4.2:2.4,q=s<0?.2:.42;m.tube([s*4.65,-.42,0],[s*4.65,-.42,L],q,q,8,c(s<0?'chromeDark':'hull'),1);m.tube([s*4.65,-.42,L-(s<0?1:.6)],[s*4.65,-.42,L+.1],q*1.6,q*1.6,8,c('chrome'),1,c('black'),0)}
  // the front axle, and the fork that holds the saw
  m.tube([-2.7,-.55,5.6],[2.7,-.55,5.6],.16,.16,6,c('chrome'),1);fin([-2.1,-.55,6.3],[-2.1,-.55,4.9],[-3.7,-.4,4.2],[-3.6,-.4,5.0],[0,.12,0],'hull');fin([2.1,-.55,6.3],[2.1,-.55,4.9],[3.6,-.4,4.2],[3.5,-.4,5.0],[0,.12,0],'olive');
  for(const y of[-.72,.02])m.loft(6.6,0,y+(y<0?.1:-.25),.42,.1,10.0,0,y,.3,.09,c('chrome'),1);
  UN.ship=mkModel(m.v);
  // the buzz saw lies flat and spins about its own middle
  m=new Mesh();const N2=16,R0=2.1,R1=2.8;for(let i=0;i<N2;i++){const A=i/N2*TAU,B=(i+1)/N2*TAU,p=(a,r,y)=>[cos(a)*r,y,sin(a)*r];for(const y of[-.09,.09]){m.quad(p(A,1.0,y),p(B,1.0,y),p(B,R0,y),p(A,R0,y),i%4?c('saw'):c('metal'),0,[0,0,0]);m.tri([0,y,0],p(A,1.0,y),p(B,1.0,y),c('hull'),0,[0,0,0]);m.tri(p(A,R0-.05,y),p(B,R0-.05,y),p(B+.07,R1,0),i&1?c('chrome'):c('chromeDark'),0,[0,0,0])}}
  m.tube([0,-.24,0],[0,.24,0],.5,.5,8,c('hullDark'));UN.saw=mkModel(m.v);
  // a loose end of tape
  m=new Mesh();for(let i=0;i<6;i++)m.loft(-.9*(i+1),sin((i+1)*.8)*.2,-.06*(i+1),.05,.24,-.9*i,sin(i*.8)*.2,-.06*i,.05,.24,i&1?c('black'):c('tape'));UN.tail=mkModel(m.v);
  // Unga: big jaw, bigger goggles, two tusks
  m=new Mesh();const Z=-1.95;m.loft(Z-.9,0,1.6,1.05,.6,Z+.75,0,1.5,.95,.55,c('apron'));for(const s of[-1,1]){m.box(s*1.0,1.8,Z,.32,.4,.5,c('skin'));m.tube([s*1.05,1.7,Z+.3],[s*.4,1.6,Z+1.15],.2,.17,6,c('skinLight'))}m.tube([-.5,1.62,Z+1.2],[.5,1.62,Z+1.2],.09,.09,5,c('chrome'),1);
  m.loft(Z-.6,0,2.95,.68,.66,Z+.5,0,2.9,.66,.6,c('skin'),0,{u:c('skinLight')});m.loft(Z-.4,0,2.5,.78,.3,Z+.72,0,2.45,.7,.27,c('skin'));for(const s of[-1,1])m.hexa([[s*.6,2.8,Z-.2],[s*.6,3.2,Z-.2],[s*.6,3.2,Z],[s*.6,2.8,Z],[s*1.5,3.15,Z-.55],[s*1.5,3.25,Z-.55],[s*1.5,3.25,Z-.45],[s*1.5,3.15,Z-.45]],c('skinLight'));
  m.box(0,3.12,Z-.05,.74,.13,.68,c('black'));for(const s of[-1,1]){m.tube([s*.36,3.12,Z+.45],[s*.36,3.12,Z+.82],.4,.42,10,c('rim'),1);m.tube([s*.36,3.12,Z+.82],[s*.36,3.12,Z+.85],.31,.31,10,c('eye'),3);m.tube([s*.33,3.1,Z+.85],[s*.33,3.1,Z+.88],.15,.15,8,c('iris'));m.tube([s*.33,3.1,Z+.88],[s*.33,3.1,Z+.9],.07,.07,6,c('black'));
    m.tube([s*.46,2.42,Z+.72],[s*.6,2.72,Z+.92],.13,.11,6,c('tusk'));m.tube([s*.6,2.72,Z+.92],[s*.64,3.0,Z+.9],.11,.02,6,c('tusk'))}m.box(0,2.52,Z+.73,.36,.05,.03,c('black'));UN.pilot=mkModel(m.v);
  // plates that come off as the hull goes, in order
  UN.plates=[()=>m.box(-6.6,-.28,-4.1,.5,.06,.7,c('cream')),()=>m.box(6.0,-.22,-3.5,.45,.06,.8,c('blue')),()=>m.box(-1.0,1.12,.4,.4,.06,.8,c('chrome'),1),()=>m.box(0,.52,5.6,.34,.06,.8,c('hullLight'),1)].map(f=>{m=new Mesh();f();return mkModel(m.v)});
  UN.platePos=[[-6.6,-.3,-4.1],[6,-.2,-3.5],[-1,1.1,.4],[0,.5,5.6]];
  const U3=f=>up(l=>{m=new Mesh();f(l);return m});
  UN.up={
    hull:U3(l=>{for(let i=0;i<l;i++)for(const s of[-1,1])m.box(s*(1.62+.1*i),.35,1.0-i*1.35,.1,.42,.6,c(s<0?['chrome','cream','blue'][i]:['olive','chrome','hullLight'][i]),1)}),
    hold:U3(l=>{for(const s of[-1,1])m.box(s*1.3,1.6+.13*l,-4.8,.1,.1+.14*l,1.35,c('chrome'),1);m.box(0,1.6+.13*l,-6.2,1.4,.1+.14*l,.1,c('hull'),1)}),            // a deeper boot
    patch:U3(l=>{for(let i=0;i<l;i++)m.tube([-.75+i*.75,1.2,-3.55],[-.75+i*.75,2.75,-3.6],.24,.24,8,c(['olive','blue','hull'][i]),0,c('chrome'))}),
    seal:U3(l=>{for(let i=0;i<l;i++)m.tube([0,-.2,1.2-i*.8],[0,-.2,1.0-i*.8],1.62,1.62,10,c('olive'))}),
    bolts:U3(l=>{for(const s of[-1,1])m.tube([s*4.65,-.42,s<0?4.2:2.4],[s*4.65,-.42,(s<0?4.5:2.7)+.3*l],(s<0?.32:.62)+.06*l,(s<0?.32:.62)+.06*l,8,c('tape'),0,c('black'))}),
    cool:U3(l=>{for(const s of[-1,1])for(let i=0;i<l+1;i++)m.box(s*4.65,-.12,-.4-i*.45,.45,.22,.08,c('chrome'),1)}),
    boost:U3(l=>{for(let i=0;i<l;i++){const x=(i-1)*.62;m.tube([x,1.0-abs(i-1)*.18,-8.8],[x,1.0-abs(i-1)*.18,-6.6],.3,.27,8,c(['hullLight','chrome','olive'][i]),1,K.slag,4)}})
  };
  m=new Mesh();for(let i=0;i<14;i++){const a=i*2.4;m.box(sin(a)*1.05,.35+(i%4)*.32,cos(a*1.3)*1.15,.42,.32,.42,[c('metal'),c('worn'),c('blue'),c('cream'),c('hull')][i%5])}m.tube([.4,.6,-.4],[-.5,1.9,.3],.12,.12,5,c('metal'),1);UN.loot=mkModel(m.v);
}
