// every shape in the game is built here from flat faces
class Build{
  constructor(){this.v=[];this.j=0}
  tri(a,b,c,col,e=0,ctr){
    let n=norm(cross(V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),V(c[0]-a[0],c[1]-a[1],c[2]-a[2])));
    if(ctr&&n.x*((a[0]+b[0]+c[0])/3-ctr[0])+n.y*((a[1]+b[1]+c[1])/3-ctr[1])+n.z*((a[2]+b[2]+c[2])/3-ctr[2])<0)n=V(-n.x,-n.y,-n.z);
    const k=typeof col==='number'?hex(col):col;for(const p of[a,b,c])this.v.push(p[0],p[1],p[2],n.x,n.y,n.z,k[0],k[1],k[2],e);return this}
  quad(a,b,c,d,col,e,ctr){return this.tri(a,b,c,col,e,ctr).tri(a,c,d,col,e,ctr)}
  // solid between two rectangles facing along z; colours: one, or [front,back,left,right,top,bottom]
  loft(z0,A,z1,B,col,e=0){
    const q=(z,[x,y,w,h])=>[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],a=q(z0,A),b=q(z1,B),c=Array.isArray(col)?col:Array(6).fill(col);
    const m=[(A[0]+B[0])/2,(A[1]+B[1])/2,(z0+z1)/2];
    return this.quad(a[0],a[1],a[2],a[3],c[0],e,m).quad(b[0],b[1],b[2],b[3],c[1],e,m).quad(a[0],a[3],b[3],b[0],c[2],e,m).quad(a[1],a[2],b[2],b[1],c[3],e,m).quad(a[3],a[2],b[2],b[3],c[4],e,m).quad(a[0],a[1],b[1],b[0],c[5],e,m)}
  box(x,y,z,w,h,d,col,e){return this.loft(z-d/2,[x,y,w,h],z+d/2,[x,y,w,h],col,e)}
  tube(p,q,r0,r1,n,col,e=0,cap=Array.isArray(col)&&col[0]>1?col[0]:col,ce=e){
    const A=V(...p),B=V(...q),d=norm(V(B.x-A.x,B.y-A.y,B.z-A.z)),s=norm(cross(d,Math.abs(d.y)>.9?V(1,0,0):V(0,1,0))),t=cross(s,d);
    const at=(C,r,i)=>{const a=(i+.5)/n*TAU,c=Math.cos(a)*r,k=Math.sin(a)*r;return[C.x+s.x*c+t.x*k,C.y+s.y*c+t.y*k,C.z+s.z*c+t.z*k]},m=[(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2];
    for(let i=0;i<n;i++){this.quad(at(A,r0,i),at(A,r0,i+1),at(B,r1,i+1),at(B,r1,i),Array.isArray(col)&&col[0]>1?col[i%col.length]:col,e,m);if(r0>0)this.tri(p,at(A,r0,i),at(A,r0,i+1),cap,ce,m);if(r1>0)this.tri(q,at(B,r1,i),at(B,r1,i+1),cap,ce,m)}
    return this}
  plate(a,b,c,d,th,col,edge=col){
    const n=norm(cross(V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),V(d[0]-a[0],d[1]-a[1],d[2]-a[2]))),o=(p,s)=>[p[0]+n.x*th*s/2,p[1]+n.y*th*s/2,p[2]+n.z*th*s/2],P=[a,b,c,d],m=[0,1,2].map(i=>(a[i]+b[i]+c[i]+d[i])/4);
    this.quad(...P.map(p=>o(p,1)),col,0,m).quad(...P.map(p=>o(p,-1)),col,0,m);
    for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4];this.quad(o(p,1),o(q,1),o(q,-1),o(p,-1),edge,0,m)}return this}
  // rounded lump; f(x,y,z) reshapes each corner, k(x,y,z) colours each face
  ball(x,y,z,r,sub,col,f,e=0){
    const g=(1+Math.sqrt(5))/2,P=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(a=>a/l)});
    let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(t=>t.map(i=>P[i]));
    const mid=(a,b)=>{const m=[a[0]+b[0],a[1]+b[1],a[2]+b[2]],l=Math.hypot(...m);return m.map(q=>q/l)};
    for(let s=0;s<sub;s++)F=F.flatMap(([a,b,c])=>{const p=mid(a,b),q=mid(b,c),w=mid(c,a);return[[a,p,w],[b,q,p],[c,w,q],[p,q,w]]});
    const sc=Array.isArray(r)?r:[r,r,r];
    for(const t of F){const q=t.map(p=>{const s=f?f(...p):1;return[x+p[0]*sc[0]*s,y+p[1]*sc[1]*s,z+p[2]*sc[2]*s]});this.tri(...q,typeof col==='function'?col((t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3,(t[0][2]+t[1][2]+t[2][2])/3):col,e,[x,y,z])}
    return this}
}
const srand=s=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return((s^s>>>13)>>>0)/4294967296};
const M={};
function models(){
  const one=(k,f)=>{const b=new Build();f(b);M[k]=mesh(b)};
  ships(one);life(one);
  one('plume',b=>b.tube([0,0,0],[0,0,1],.8,.02,7,0xff9a2e,1).tube([0,0,0],[0,0,.55],.5,.01,6,0xfff3bf,1));
  one('plumeW',b=>b.tube([0,0,0],[0,0,1],.8,.02,7,0xffffff,1).tube([0,0,0],[0,0,.55],.5,.01,6,0xffffff,1));
  one('drone',b=>{b.ball(0,0,0,[.9,.6,1],1,0xf0dfb8).tube([0,-.2,-.6],[0,-.2,-1.9],.16,.13,5,0x4c4a5c).box(0,.15,-.85,.7,.25,.3,0x6fe7d2,1);for(const s of[-1,1])b.tube([s*.8,.2,-.4],[s*.8,.2,.5],.42,.36,6,0xe2531f,0,0x6fe7d2,.8)});
  one('turret',b=>b.loft(-2.4,[0,1.8,3.4,2.2],2.6,[0,2,4.4,2.8],[0x4c4a5c,0x3a3648,0x6a6480,0x6a6480,0x8d86a6,0x3a3648]).tube([-1,1.9,-2.4],[-1,1.9,-7],.45,.35,6,0x2b2636,0,0xff4d6a,1).tube([1,1.9,-2.4],[1,1.9,-7],.45,.35,6,0x2b2636,0,0xff4d6a,1).box(0,3.6,-.6,1.4,.7,1.4,0xff4d6a,1));
  one('fighter',b=>{b.loft(-4.6,[0,0,.5,.3],1.6,[0,.2,2.2,1.4],0xdcd6ea).loft(1.6,[0,.2,2.2,1.4],3,[0,.2,1.3,.9],[0x443c58,0xff4d6a,0x443c58,0x443c58,0x443c58,0x443c58]).box(0,.75,-.9,.9,.4,1.4,0xff4d6a,.9);for(const s of[-1,1]){b.plate([s*.9,.1,-1.4],[s*.9,.1,2],[s*3.6,1.9,2.9],[s*3.5,1.9,1],.22,0x443c58);b.plate([s*.9,.1,-.6],[s*.9,.1,2],[s*3.6,-1.7,2.9],[s*3.5,-1.7,1],.22,0x7c4d9e)}b.tube([0,.2,3],[0,.2,3.4],.45,.3,6,0xff4d6a,1)});
  one('mine',b=>{b.ball(0,0,0,1.7,1,0x3b3550);for(const p of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.6,.6,.6],[-.6,.6,-.6],[.6,-.6,-.6],[-.6,-.6,.6]])b.tube(p.map(a=>a*1.6),p.map(a=>a*2.7),.36,.05,5,0xff4d6a,.75)});
  // debris: chunks of the broken world, banded skin outside and hot rock inside
  M.rock=[1,2,3,4].map(s=>{const R=srand(s*77),q=new Map(),b=new Build();b.ball(0,0,0,[1,.8,.95],1,(x,y,z)=>x+z*.4>.35?[0xe8c48c,0xd39a63,0xf3dcb0][Math.floor((y+1)*4)%3]:R()<.18?0xb8543a:R()<.5?0x7b6386:0x695479,(x,y,z)=>{const k=[x,y,z].map(a=>a.toFixed(2)).join();if(!q.has(k))q.set(k,.72+R()*.42);return q.get(k)});return mesh(b)});
  one('frag',b=>b.tri([0,.7,0],[.6,-.4,.3],[-.5,-.4,.4],0xffffff,0,[0,0,0]).tri([0,.7,0],[-.5,-.4,.4],[0,-.3,-.7],0xdddddd,0,[0,0,0]).tri([0,.7,0],[0,-.3,-.7],[.6,-.4,.3],0xbbbbbb,0,[0,0,0]).tri([.6,-.4,.3],[-.5,-.4,.4],[0,-.3,-.7],0x999999,0,[0,0,0]));
  one('puff',b=>b.ball(0,0,0,1,1,0xffffff));one('ring',b=>{for(let i=0;i<20;i++){const a=i/20*TAU,c=(i+1)/20*TAU;b.quad([Math.cos(a),0,Math.sin(a)],[Math.cos(c),0,Math.sin(c)],[Math.cos(c)*.86,0,Math.sin(c)*.86],[Math.cos(a)*.86,0,Math.sin(a)*.86],0xffffff,1)}});
  one('cloud',b=>{for(const[x,y,z,r]of Soft.on?[[0,0,0,1],[.8,-.1,.2,.7],[-.85,-.08,-.1,.66]]:[[0,0,0,1],[.95,-.12,.2,.74],[-.95,-.1,-.15,.7],[.35,-.05,-.75,.66],[-.3,-.1,.8,.62],[1.6,-.22,-.1,.42]])b.ball(x,y,z,[r,r*.56,r*.9],1,(a,c)=>c>.1?0xffffff:c>-.45?0xe9e4ee:0xc9c0d6)});
  one('limb',b=>{for(let i=0;i<48;i++){const a=i/48*TAU,c=(i+1)/48*TAU,p=(q,r)=>[Math.cos(q)*r,Math.sin(q)*r,0];b.quad(p(a,.97),p(c,.97),p(c,1),p(a,1),0xffffff,1)}});
  one('bolt',b=>b.box(0,0,0,.34,.34,6,0xffffff,1));
  one('missile',b=>{b.tube([0,0,-1.4],[0,0,1.2],.26,.26,6,0xf0dfb8).tube([0,0,-1.4],[0,0,-2.1],.26,.02,6,0xe2531f);for(let i=0;i<4;i++){const a=i*TAU/4,c=Math.cos(a),s=Math.sin(a);b.plate([c*.2,s*.2,.4],[c*.2,s*.2,1.2],[c*.8,s*.8,1.4],[c*.8,s*.8,1],.08,0xe2531f)}});
  one('scrap',b=>{const p=0xc8cbd8;for(let i=0;i<8;i++){const a=i*TAU/8;b.box(Math.cos(a)*.95,Math.sin(a)*.95,0,.4,.4,.45,p)}b.tube([0,0,-.22],[0,0,.22],.85,.85,8,0xffc41f,.35,0x4c4a5c,0)});
  one('ingot',b=>b.loft(-1.1,[0,0,1,.7],1.1,[0,0,1,.7],[0xffd76a,0xffd76a,0xe0962e,0xe0962e,0xffe9a0,0xb87420],.35));
  one('shard',b=>b.tube([0,0,0],[0,1.9,0],.85,.02,6,[0x7dffe6,0x3fd8c4,0xc9fff5],.8).tube([0,0,0],[0,-1.4,0],.85,.02,6,[0x3fd8c4,0x7dffe6,0x24a596],.8));
  one('decal',b=>{for(let i=0;i<9;i++){const a=i/9*TAU,c=(i+1)/9*TAU,r=.7+(i*7%5)*.12,s=.7+((i+1)%9*7%5)*.12;b.tri([0,.02,0],[Math.cos(a)*r,.02,Math.sin(a)*r],[Math.cos(c)*s,.02,Math.sin(c)*s],0xffffff,0,[0,-1,0])}});
  one('beam',b=>b.tube([0,0,0],[0,1,0],1,1,8,0xffffff,1));
  // throwing arms; each part runs up +y from its joint
  one('armBase',b=>b.tube([0,0,0],[0,5,0],15,13,8,0x6a6480).tube([0,5,0],[0,9,0],9,8.4,8,0xf0a81e).tube([0,2,0],[0,3.4,0],15.2,14.6,8,0x2b2636));
  one('armYoke',b=>{for(const s of[-1,1])b.box(s*5,5,0,2.4,12,9,0xf0a81e).box(s*6.4,8,0,.8,4,4,0x2b2636);b.box(0,1,0,14,3,12,0x3a3648).tube([-7,9,0],[7,9,0],1.8,1.8,8,0xb8bfd0)});
  one('armUpper',b=>{b.box(-2.2,23,0,1.6,46,5,0xf0a81e).box(2.2,23,0,1.6,46,5,0xf0a81e);for(let y=6;y<44;y+=9)b.box(0,y,0,5,2,3.4,0x3a3648);b.tube([0,4,4.4],[0,30,4.4],1.3,1.3,6,0x4c4a5c).tube([0,22,4.4],[0,44,3],.7,.7,6,0xd9dde8).tube([-4.5,46,0],[4.5,46,0],3.4,3.4,8,0x6a6480)});
  one('armFore',b=>{b.loft(-2.4,[0,20,4,40],2.4,[0,20,4,40],[0xe89c1c,0xe89c1c,0xf0a81e,0xf0a81e,0xf0a81e,0xf0a81e]);for(let y=6;y<38;y+=8)b.box(0,y,0,4.4,2.6,5.2,0x2b2636);b.tube([-3.4,41,0],[3.4,41,0],2.6,2.6,8,0x6a6480)});
  one('claw',b=>{b.tube([0,0,0],[0,4,0],2.6,3.6,6,0x3a3648);for(let i=0;i<3;i++){const a=i*TAU/3,c=Math.cos(a),s=Math.sin(a);b.plate([c*3-s*1.2,3,s*3+c*1.2],[c*3+s*1.2,3,s*3-c*1.2],[c*7+s,9,s*7-c],[c*7-s,9,s*7+c],1.2,0xd9dde8,0x6a6480).plate([c*7-s,9,s*7+c],[c*7+s,9,s*7-c],[c*4.4+s*.4,15,s*4.4-c*.4],[c*4.4-s*.4,15,s*4.4+c*.4],1,0xb8bfd0,0x6a6480)}});
  // the station: a still hub with a bay on its south side, inside a turning ring
  one('hub',b=>{b.tube([0,-26,0],[0,26,0],15,15,10,[0xb8b0cc,0x8d86a6,0xa59dbb]).tube([0,26,0],[0,38,0],15,6,10,0x5b5372).tube([0,-26,0],[0,-40,0],15,5,10,0x5b5372).tube([0,38,0],[0,62,0],1.2,.4,5,0xd9dde8).box(0,62,0,2,2,2,0xff5599,1).tube([0,12,0],[0,14,0],15.6,15.6,10,0x6fe7d2,.9).tube([0,-14,0],[0,-12,0],15.6,15.6,10,0xffb347,.9);
    b.box(0,-9.5,22,24,2,20,0x4c4a5c).box(0,9.5,22,24,2,20,0x6a6480).box(-12,0,22,2,21,20,0x6a6480).box(12,0,22,2,21,20,0x6a6480).box(0,0,14.6,20,17,.6,0x2b2636).box(0,6,15,16,1,.4,0x6fe7d2,1).box(0,-6,15,16,1,.4,0x6fe7d2,1);
    for(let i=0;i<5;i++)b.box(-8+i*4,-8.3,24+i%2*3,1,.3,3,0xffd34d,1);for(const s of[-1,1])b.box(s*12,0,32.4,2.6,22,1,0xffc41f,.3).box(0,s*10,32.4,26,1.6,1,0x6fe7d2,1)});
  one('wheel',b=>{const n=14,r=46;for(let i=0;i<n;i++){const a=i/n*TAU,c=(i+1)/n*TAU,p=[Math.cos(a)*r,0,Math.sin(a)*r],q=[Math.cos(c)*r,0,Math.sin(c)*r];b.tube(p,q,6,6,6,i%3?0xa59dbb:0x7c4d9e,0);b.tube(p.map(k=>k*1.135),q.map(k=>k*1.135),.8,.8,4,i%2?0xffd9a0:0x6fe7d2,1)}
    for(let i=0;i<4;i++){const a=i/4*TAU+.4;b.tube([Math.cos(a)*14,0,Math.sin(a)*14],[Math.cos(a)*42,0,Math.sin(a)*42],2.4,2.4,6,0x6a6480)}
    for(let i=0;i<4;i++){const a=i/4*TAU+1.18,c=Math.cos(a),s=Math.sin(a);b.plate([c*54-s*9,-13,s*54+c*9],[c*54+s*9,-13,s*54-c*9],[c*54+s*9,13,s*54-c*9],[c*54-s*9,13,s*54+c*9],.8,0x2b5fa8,0xd9dde8)}});
  // the broken ringed world that hangs in the sky
  const R=srand(4242),S=[];for(let i=0;i<30;i++){const y=1-2*(i+.5)/30,a=i*2.399+R()*.7,r=Math.sqrt(1-y*y);S.push([Math.cos(a)*r,y+R()*.12,Math.sin(a)*r])}
  const parts=S.map(()=>new Build()),mids=S.map(s=>{const l=Math.hypot(...s);return s.map(a=>a/l)}),bands=[0xf2ddb0,0xe0ad72,0xf7e8c8,0xc98a5e,0xeccb94,0xd89a78,0xf5e2bb,0xb9785c];
  const g=new Build();g.ball(0,0,0,1,3,0);const own=[],F=[];for(let i=0;i<g.v.length;i+=30){const f=[0,10,20].map(o=>[g.v[i+o],g.v[i+o+1],g.v[i+o+2]]),m=[0,1,2].map(k=>(f[0][k]+f[1][k]+f[2][k])/3);let b=0,bd=-9;mids.forEach((s,k)=>{const d=s[0]*m[0]+s[1]*m[1]+s[2]*m[2]+Math.sin(m[0]*9+m[2]*7)*.02;if(d>bd){bd=d;b=k}});F.push(f);own.push(b)}
  const key=p=>p.map(a=>a.toFixed(3)).join(),E=new Map();
  F.forEach((f,i)=>{for(let k=0;k<3;k++){const a=key(f[k]),b=key(f[(k+1)%3]),e=a<b?a+b:b+a;(E.get(e)||E.set(e,[]).get(e)).push([i,f[k],f[(k+1)%3]])}});
  F.forEach((f,i)=>{const s=mids[own[i]],q=f.map(p=>p.map((a,k)=>a-s[k]*.72)),y=(f[0][1]+f[1][1]+f[2][1])/3,c=[0,0,0];parts[own[i]].tri(...q,bands[Math.floor((y+1)*7.6)%8],0,s.map(a=>-a*.72+0))});
  for(const e of E.values())if(e.length===2&&own[e[0][0]]!==own[e[1][0]])for(const[i,p,q]of e){const s=mids[own[i]],o=a=>a.map((v,k)=>v-s[k]*.72),j=.42+R()*.12,k=o(p.map(v=>v*j)),l=o(q.map(v=>v*j)),B=parts[own[i]],P=o(p),Q=o(q),mm=[0,0,0].map((_,n)=>0);const hot=R()<.3;B.quad(P,Q,l,k,hot?0xa84a34:0x6b4456,0,mm).tri(k,l,s.map(v=>-v*.5),hot?0xffa040:0x84404a,hot?.9:0,mm)}
  M.world=parts.map((b,i)=>({m:mesh(b),d:mids[i],k:1.02+R()*R()*.75,ax:norm(V(R()-.5,R()-.5,R()-.5)),sp:(R()-.5)*.02}));
  one('halo',b=>{for(let i=0;i<1900;i++){const a=R()*TAU,q=R(),gap=Math.sin(a*2+1.3)*.5+Math.sin(a*5)*.3;if(gap+R()*.9<.05)continue;const r=1.55+q*.95+(R()<.12?R()*.7:0),y=(R()-.5)*(.02+Math.max(0,-gap+.6)*.16),s=.011+R()*R()*.045,x=Math.cos(a)*r,z=Math.sin(a)*r,c=[0xf2ddb0,0xc9a2c8,0xe0ad72,0x9a7bb0][Math.floor(q*7)%4];b.tri([x-s,y,z-s],[x+s*1.6,y+s*.4,z],[x-s*.3,y,z+s*1.4],c,.45)}});
}
