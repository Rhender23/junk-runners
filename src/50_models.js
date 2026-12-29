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
Object.assign(K,{kHull:hex(UNGA.hull),kDark:hex(UNGA.hullDark),kPanel:hex(UNGA.panel),kTusk:hex(UNGA.tusk),kMetal:hex(UNGA.metal),kBelly:hex(UNGA.belly),kSkin:hex(UNGA.skin),kCap:hex(UNGA.cap),kPaint:hex(UNGA.paint)});
const MODELS={};
function buildModels(){
  let m;const KR=MODELS.unga={},BO=MODELS.panda={};
  // ---- the Scrapjaw: two ships' worth of parts, no two sides alike
  m=new Mesh();
  m.loft(-6,0,.1,1.7,1.25,1,0,.1,1.9,1.35,K.kHull,0,{d:K.kMetal});m.loft(1,0,.1,1.9,1.35,5.6,0,.05,1.45,1.0,K.kHull,0,{d:K.kMetal,u:K.kPanel});
  m.loft(-6.2,0,1.5,.9,.35,-1.6,0,1.75,1.0,.55,K.kMetal,1);                                   // spine behind the seat
  for(const s of[-1,1]){m.loft(-1.9,s*1.05,1.75,.16,.5,1.6,s*1.0,1.5,.14,.3,K.kDark)}m.box(0,1.3,-.2,.9,.14,1.6,K.black); // open cockpit
  m.hexa([[-.9,1.5,1.4],[.9,1.5,1.4],[.8,1.5,1.7],[-.8,1.5,1.7],[-.75,2.25,1.0],[.75,2.25,1.0],[.7,2.25,1.12],[-.7,2.25,1.12]],K.blue,1);
  // grinning jaw
  m.loft(5.0,0,.35,1.6,.62,8.2,0,.15,1.05,.42,K.kPanel,0,{d:K.black,f:K.kMetal});m.loft(4.6,0,-1.0,1.5,.34,8.5,0,-1.25,1.15,.25,K.kMetal,1,{u:K.black});
  for(let i=0;i<5;i++){const x=-1.0+i*.5;m.tube([x,-.25,8.05],[x*1.02,-.85-.12*(i%2),8.25],.2,.01,4,K.kTusk);m.tube([x+.25,-1.05,8.3],[x+.25,-.5+.1*(i%2),8.45],.18,.01,4,K.kTusk)}
  for(const s of[-1,1])for(let i=0;i<4;i++)m.tube([s*(1.45-.1*i),-.75,5.2+i*.8],[s*(1.45-.1*i),-.15,5.3+i*.8],.2,.01,4,K.kTusk);
  for(const s of[-1,1]){m.box(s*1.35,.75,6.0,.1,.2,.35,K.kPanel,3)}
  // left wing: big, red, yellow panel. Right wing: stolen, steel, shorter
  const wing=(s,span,z0,z1,tz0,tz1,ty,c1,c2)=>{const a=[s*1.6,.35,z0],b=[s*1.6,.35,z1],c=[s*span,ty,tz1],d=[s*span,ty,tz0],lo=p=>[p[0],p[1]-.38,p[2]],mid=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),ab=mid(a,d,.5),bc=mid(b,c,.5);
    m.hexa([lo(a),lo(ab),ab,a,lo(b),lo(bc),bc,b],c1,0,{d:K.kMetal});m.hexa([lo(ab),lo(d),d,ab,lo(bc),lo(c),c,bc],c2,0,{d:K.kMetal})};
  wing(-1,8.4,-4.6,2.2,-4.9,-1.6,.95,K.kHull,K.kPanel);wing(1,7.4,-5.2,1.2,-5.0,-2.4,.75,K.kMetal,K.kHull);
  m.check([3.0,.63,-4.2],[4.6,.70,-4.4],[4.6,.70,-1.6],[3.0,.62,-1.2],4,6,[3.8,-3,-2.8]);
  // hazard stripes: slanted black bars on the yellow panel, and yellow ones down the nose
  for(let i=0;i<4;i++){const x=-5.35-i*.8;m.hexa([[x-.35,.80,-4.5],[x+.05,.80,-4.5],[x+.05,1.0,-4.5],[x-.35,1.0,-4.5],[x+.35,.80,-1.4],[x+.75,.80,-1.4],[x+.75,1.0,-1.4],[x+.35,1.0,-1.4]],K.black)}
  for(const s of[-1,1])m.box(s*1.0,1.39,-4.6,.16,.06,1.2,K.kPanel);
  // tusks
  for(const[s,x,y]of[[-1,-8.4,.85],[1,7.4,.65]]){const p=[[x,y,-4.4],[x+s*.8,y+.3,-1.6],[x+s*1.0,y+1.2,1.1],[x+s*.5,y+2.5,2.9]],r=[.62,.55,.38,.02];for(let i=0;i<3;i++)m.tube(p[i],p[i+1],r[i],r[i+1],6,i?K.kTusk:K.kTusk);m.tube([x,y,-4.7],[x,y,-4.1],.8,.75,6,K.kMetal,1)}
  // engines and pipes
  m.tube([-1.75,.1,-7.6],[-1.75,.1,-2.6],1.32,1.1,10,K.kMetal,1,K.dark,0);m.tube([-1.75,.1,-7.9],[-1.75,.1,-6.9],1.5,1.42,10,K.kPanel,0,K.dark,0,K.black);m.tube([-1.75,.1,-7.98],[-1.75,.1,-7.7],1.08,1.05,10,K.slag,3);m.tube([-1.75,.1,-8.06],[-1.75,.1,-7.9],.62,.7,8,K.glow,4);
  m.tube([1.8,-.05,-7.2],[1.8,-.05,-2.6],1.1,1.25,8,K.kDark,0,K.dark,0);m.tube([1.8,-.05,-7.5],[1.8,-.05,-6.8],1.26,1.2,8,K.kMetal,1,K.dark,0);m.tube([1.8,-.05,-7.6],[1.8,-.05,-7.3],.88,.85,8,K.slag,3);m.tube([1.8,-.05,-7.68],[1.8,-.05,-7.5],.48,.6,8,K.glow,4);
  for(let i=0;i<3;i++){const z=-1.0-i*1.25;m.tube([1.9,.7,z],[2.6,1.5+.1*i,z-.6],.26,.26,6,K.kMetal,1);m.tube([2.6,1.5+.1*i,z-.6],[2.8,1.9+.1*i,z-2.0],.26,.32,6,K.kBelly,0,K.black)}
  // fin, guns, loose wiring
  m.hexa([[-.75,1.5,-6.4],[-.45,1.5,-6.4],[-.45,1.5,-3.4],[-.75,1.5,-3.4],[-1.1,4.3,-7.4],[-.95,4.3,-7.4],[-.95,4.3,-5.6],[-1.1,4.3,-5.6]],K.kHull);
  m.check([-.42,1.9,-6.3],[-.42,1.9,-4.0],[-.88,4.0,-5.7],[-.88,4.0,-7.2],4,4,[-3,3,-5.6]);m.check([-.80,1.9,-6.3],[-.80,1.9,-4.0],[-1.14,4.0,-5.7],[-1.14,4.0,-7.2],4,4,[3,3,-5.6]);
  for(const x of[-3.4,3.2]){m.box(x,-.35,-.6,.42,.42,1.5,K.kMetal,1);m.tube([x,-.35,.8],[x,-.35,4.0],.2,.17,6,K.dark,1,K.black);m.tube([x,-.35,3.5],[x,-.35,4.2],.3,.3,6,K.kPanel)}
  m.tube([.9,1.4,-5.5],[1.8,1.0,-4.6],.09,.09,4,K.kPanel);m.tube([-.9,1.6,-5],[-1.7,1.2,-4.2],.09,.09,4,K.kPanel);
  KR.ship=mkModel(m.v);
  // Unga in the seat, seen mostly from behind
  m=new Mesh();m.loft(-1.3,0,1.75,.72,.5,.3,0,1.6,.62,.45,K.kCap);m.blob(0,2.75,-.45,.72,.66,.70,8,6,K.kSkin);m.blob(0,2.95,-.55,.76,.56,.74,8,5,K.kCap);m.box(0,2.72,.12,.62,.2,.2,K.glow,1);m.box(0,2.72,-.5,.78,.08,.75,K.black);
  for(const s of[-1,1]){m.tube([s*.65,2.75,-.5],[s*1.45,3.05,-.75],.22,.02,5,K.kSkin);m.box(s*.48,2.42,.16,.16,.05,.12,K.kPaint);m.tube([s*.25,2.35,.2],[s*.34,s<0?2.85:2.6,.4],.1,.01,4,K.kTusk)}KR.pilot=mkModel(m.v);
  // plates that tear off as the hull goes, in order
  KR.plates=[()=>{m.box(-3.6,.72,-.9,1.1,.07,.9,K.kMetal,1)},()=>{m.box(1.0,1.62,-3.5,.7,.07,1.2,K.kHull)},()=>{m.box(5.6,.95,-3.6,1.0,.08,.8,K.kPanel)},()=>{m.loft(1.6,0,1.55,1.2,.08,4.8,0,1.25,.95,.08,K.kDark)}].map(f=>{m=new Mesh();f();return mkModel(m.v)});
  KR.platePos=[[-3.6,.7,-.9],[1,1.6,-3.5],[5.6,.9,-3.6],[0,1.4,3.2]];
  // three visible steps for each upgrade
  const up=(f)=>[1,2,3].map(l=>{m=new Mesh();const own=f(l);return mkModel((own||m).v)});
  KR.up={
    hull:up(l=>{for(const s of[-1,1])for(let i=0;i<l;i++)m.box(s*(2.0+.06*i),.35,3.2-i*2.0,.14,.75,.9,i&1?K.kPanel:K.kMetal,1)}),
    hold:up(l=>{m.loft(-4.2,0,-1.7,1.2+.2*l,.4+.12*l,2.2,0,-1.6,1.0+.2*l,.35+.1*l,K.kBelly,0,{f:K.kPanel});for(let i=0;i<l;i++)m.box(0,-1.7,-3.4+i*2,1.3+.2*l,.5+.12*l,.12,K.kMetal,1)}),
    patch:up(l=>{for(let i=0;i<l;i++){m.box(-1.3+i*.5,1.75,-5.2,.16,.35,.3,K.kSkin);m.box(-1.3+i*.5,2.2,-5.2,.2,.14,.24,K.kPanel)}}),
    seal:up(l=>{for(let i=0;i<l;i++)m.tube([-1.95,-.2+i*.45,-1.5],[-1.75,-.2+i*.45,4],.12,.12,4,K.glow)}),
    bolts:up(l=>{for(const x of[-3.4,3.2]){m.tube([x,-.35,3.9],[x,-.35,4.6+.4*l],.30+.07*l,.36+.07*l,6,K.brass,1,K.black)}}),
    cool:up(l=>{for(const x of[-3.4,3.2])for(let i=0;i<l+1;i++)m.box(x,.0,.4-i*.55,.62,.5,.09,K.blue,1)}),
    boost:up(l=>{for(let i=0;i<l;i++)m.tube([0,1.1-i*.75,-7.4],[0,1.1-i*.75,-5.4],.42,.34,6,K.brass,1,K.slag,4)})
  };
  m=new Mesh();for(let i=0;i<9;i++){const a=i*2.4;m.box(sin(a)*.8,-1.9+cos(a*1.7)*.35,-2.8+i*.62,.55,.45,.5,[K.kMetal,K.kBelly,K.kPanel,K.kDark][i%4])}m.blob(0,-1.8,-.8,1.5,.8,3.2,8,5,K.kCap,0,.15);KR.loot=mkModel(m.v);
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
