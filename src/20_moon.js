// ===================== FFL1, THE REFINERY MOON: layout rules. Pure functions, so they can run in a worker =====================
const MOON={
  // Winding trenches. ax 0 runs north-south (x follows z), ax 1 runs east-west. Every k is whole, so the map repeats.
  trenches:[
    {ax:0,at:1000,w:[[230,2,0.3],[72,5,1.1]],slag:1},
    {ax:0,at:3050,w:[[260,1,2.0],[95,4,0.2]],slag:1},
    {ax:0,at:5080,w:[[190,2,4.0],[80,5,2.6]],slag:1},
    {ax:1,at:1500,w:[[210,2,1.0],[60,5,0.4]],slag:1},
    {ax:1,at:4500,w:[[240,2,3.4],[70,4,2.2]],slag:1}
  ],
  sunAz:3.58, sunEl:0.192, giantAz:0.40, giantEl:0.401
};
function trenchAt(t,s){ // centre offset and slope at s along a trench
  let c=t.at,d=0;const q=6.283185307/6144;
  for(const [a,k,p] of t.w){c+=a*Math.sin(s*q*k+p);d+=a*q*k*Math.cos(s*q*k+p)}
  return [c,d];
}
function trenchDist(t,x,z){ // signed distance to the centre line
  const s=t.ax?x:z,o=t.ax?z:x,[c,d]=trenchAt(t,s);let e=o-c;e-=6144*Math.round(e/6144);
  return e/Math.sqrt(1+d*d);
}
function genMoon(R,seed){
  const N=1024,S=6,M=6144,NC=128,CS=48;
  let sd=seed>>>0;const rng=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const hash=(x,y,k)=>{let h=Math.imul(x*374761393+y*668265263+k*1274126177+seed,1103515245);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
  const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
  const H=new Float32Array(N*N),info=new Uint8Array(N*N*4);
  const pits=[];for(let i=0;i<26;i++)pits.push([rng()*M,rng()*M,70+rng()*70]);
  const near=(x,z)=>{let b=1e9,bt=0;for(let i=0;i<R.trenches.length;i++){const d=Math.abs(trenchDist(R.trenches[i],x,z));if(d<b){b=d;bt=i}}return[b,bt]};
  // the same distances from per-row tables, because this runs a million times
  const tabs=R.trenches.map(t=>{const c=new Float32Array(N),n=new Float32Array(N);for(let i=0;i<N;i++){const[a,d]=trenchAt(t,i*S);c[i]=a;n[i]=1/Math.sqrt(1+d*d)}return{ax:t.ax,c,n}});
  const wd=d=>d-M*Math.round(d/M);
  const levels=[];for(let b=0;b<32;b++)for(let a=0;a<32;a++)levels.push(Math.floor(hash(a,b,1)*3)*9);
  const plateau=(x,z)=>{ // stepped factory blocks with sunken service roads
    const B=192,bx=Math.floor(x/B),bz=Math.floor(z/B),n=M/B,m=i=>((i%n)+n)%n;
    const fx=x-bx*B,fz=z-bz*B,e=Math.min(fx,B-fx,fz,B-fz),lv=levels[m(bz)*32+m(bx)];
    return 58+(8+lv)*ss(9,19,e);
  };
  const height=(x,z,dn)=>{
    let h=plateau(x,z);
    for(const p of pits){let a=x-p[0],b=z-p[1];if(a>3072)a-=M;else if(a<-3072)a+=M;if(b>3072)b-=M;else if(b<-3072)b+=M;const r2=a*a+b*b,R2=p[2]+14;if(r2<R2*R2){const u=4*(1-ss(p[2]*.3,R2,Math.sqrt(r2))),f=Math.floor(u);h=Math.min(h,h-12*(f+ss(.55,1,u-f)))} // terraced extraction pits
    }
    const w=30*ss(33,44,dn)+(h-30)*ss(54,66,dn);
    return dn<70?Math.min(w,h):h;
  };
  const slagAt=(t,x,z)=>{const s=t.ax?x:z;return t.slag?ss(-.45,-.15,Math.sin(s*6.283185307/M*3+t.at)):0};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=i*S,z=j*S,k=j*N+i;let d=1e9,ti=0;
    for(let q=0;q<5;q++){const t=tabs[q],s=t.ax?i:j;let e=(t.ax?z:x)-t.c[s];if(e>3072)e-=M;else if(e<-3072)e+=M;e=(e<0?-e:e)*t.n[s];if(e<d){d=e;ti=q}}
    H[k]=height(x,z,d);
    const sl=d<120?slagAt(R.trenches[ti],x,z):0;
    info[k*4]=sl*255;info[k*4+1]=sl*Math.max(0,1-d/85)*255;info[k*4+3]=Math.min(255,d*2);
  }
  // ---- shapes: 8 floats each: x, base, z, kind+8*material, half x, height, half z, yaw
  const sh=[],targets=[],smokes=[],arms=[];
  const hAt=(x,z)=>H[(((Math.round(z/S)%N)+N)%N)*N+((Math.round(x/S)%N)+N)%N];
  const mod=x=>((x%M)+M)%M;
  const add=(kind,mat,x,y,z,hx,h,hz,yaw=0)=>{sh.push(mod(x),y,mod(z),kind+8*mat,hx,h,hz,yaw);return sh.length/8-1};
  const BOX=0,CYL=1,DOME=2,CONE=3,LOG=4,LAT=5;
  const STEEL=1,BONE=2,TRIM=3,STONE=4,LAMP=5,FURN=6,DARK=7,GIRD=8,TANK=9,WIN=10,HOT=11,BELTX=12,BELTZ=13;
  const off=(x,z,yaw,a,b)=>[x+Math.cos(yaw)*a+Math.sin(yaw)*b,z-Math.sin(yaw)*a+Math.cos(yaw)*b];
  const target=(type,x,y,z,r,shapes)=>targets.push({type,x:mod(x),y,z:mod(z),r,shapes});
  const paint=()=>{const r=rng();return r<.76?STEEL:r<.91?BONE:TRIM};
  const glow=(x,z,R,k)=>{const m=Math.ceil(R/S);for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){const d=Math.hypot(i,j)*S;if(d<R){const q=(((Math.round(z/S)+j)%N+N)%N)*N+((Math.round(x/S)+i)%N+N)%N;info[q*4+1]=Math.max(info[q*4+1],k*(1-d/R))}}};
  const battery=(x,z,yaw)=>{const y=hAt(x,z);const a=add(CONE,LAMP,x,y-6,z,9,16,6.5,yaw);target('battery',x,y+13,z,10,[a])};
  const tank=(x,z,big)=>{const y=hAt(x,z)-3,r=big?11:7,h=big?20:15;const a=add(CYL,TANK,x,y,z,r,h,r),b=add(DOME,TANK,x,y+h,z,r,r*.5,r);target('tank',x,y+h*.6,z,r+3,[a,b])};
  const tower=(x,z,yaw,tall)=>{
    const y=hAt(x,z)-4,w=11+rng()*9,d=11+rng()*9,h=tall*(.7+rng()*.6);
    add(BOX,WIN,x,y,z,w,h,d,yaw);
    add(BOX,paint(),x,y+h,z,w+2,4,d+2,yaw);
    if(rng()<.7){const h2=h*(.2+rng()*.3);add(BOX,STEEL,x,y+h+4,z,w*.6,h2,d*.6,yaw);if(rng()<.6)add(CYL,DARK,x,y+h+4+h2,z,.9,16+rng()*18,.9)}
    if(rng()<.5){const[a,b]=off(x,z,yaw,w+4,0);add(BOX,DARK,a,y,b,5,h*.55,d*.7,yaw)}
  };
  // a giant robot arm on a pillar. It picks debris off a pile and throws it into a fire. The arm itself moves, so the game draws it
  const arm=(x,z,yaw,k,fire)=>{
    const y=hAt(x,z)-3;add(CYL,STEEL,x,y,z,13*k,9,13*k);add(CYL,LAMP,x,y+9,z,8.5*k,30*k,8.5*k);
    const[a,b]=off(x,z,yaw,0,-52*k),py=hAt(a,b);heap(a,b,5,26*k);
    let f=fire;if(!f){const[c,d]=off(x,z,yaw,0,58*k),fy=Math.max(hAt(c,d),hAt(c-14,d),hAt(c+14,d),hAt(c,d-14),hAt(c,d+14))-3;add(CYL,DARK,c,fy-24,d,15,24,15);add(CONE,DARK,c,fy,d,15,20,19);add(CYL,LAMP,c,fy+20,d,20,3,20);add(CYL,HOT,c,fy+22.4,d,17,1.2,17);glow(c,d,84,170);f=[c,fy+24,d]}
    arms.push([mod(x),y+9+33*k,mod(z),k,wd(a-x),py+7-(y+9+33*k),wd(b-z),wd(f[0]-x),f[1]-(y+9+33*k),wd(f[2]-z),rng()]);
  };
  const furnace=(x,z,yaw)=>{
    const y=hAt(x,z)-4,a=add(CONE,FURN,x,y,z,24,38,15,yaw),b=add(CYL,LAMP,x,y+38,z,16,4,16,yaw),c=add(CYL,HOT,x,y+42,z,12,1.2,12,yaw);
    const[p,q]=off(x,z,yaw,30,0);add(CONE,DARK,p,y,q,6,74,4.5);add(CYL,LAMP,p,y+74,q,5.2,4,5.2);
    const[u,v]=off(x,z,yaw,-29,4);add(BOX,STEEL,u,y,v,9,16,14,yaw);
    target('furnace',x,y+24,z,25,[a,b,c]);smokes.push([mod(p),y+80,mod(q)]);
    glow(x,z,92,190);
  };
  const hall=(x,z,yaw)=>{ // assembly hall with a stepped roof of lit windows
    const y=hAt(x,z)-4,r=17+rng()*6,l=28+rng()*10;add(BOX,STEEL,x,y,z,r,17,l,yaw);
    for(let i=-1;i<2;i++){const[a,b]=off(x,z,yaw,0,i*l*.62);add(BOX,i?BONE:paint(),a,y+17,b,r-2,6,l*.2,yaw)}
    const[a,b]=off(x,z,yaw,0,l);add(BOX,LAMP,a,y,b,r*.6,14,1.6,yaw)};
  const heap=(x,z,n,sp)=>{for(let i=0;i<n;i++){const a=x+(rng()-.5)*sp,b=z+(rng()-.5)*sp,s=2.5+rng()*6;add(BOX,rng()<.86?STONE:DARK,a,hAt(a,b)-2,b,s,3+rng()*9,s*(.5+rng()),rng()*3)}}; // raw debris, waiting its turn
  const hauler=(x,z,yaw)=>{const y=hAt(x,z)-2,a=add(BOX,DARK,x,y,z,10,9,30,yaw),[p,q]=off(x,z,yaw,0,23),b=add(BOX,BONE,p,y+9,q,8,10,6,yaw),[u,v]=off(x,z,yaw,0,-7),c=add(BOX,STONE,u,y+9,v,8,6,20,yaw),[e,f]=off(x,z,yaw,1,-9),g=add(BOX,STONE,e,y+15,f,5,5,11,yaw+.3);target('hauler',x,y+12,z,22,[a,b,c,g])};
  const refinery=(x,z,yaw)=>{ // tall columns joined by pipes
    const y=hAt(x,z)-4,m=3+Math.floor(rng()*2);let px,pz,ph;
    for(let i=0;i<m;i++){const[a,b]=off(x,z,yaw,(i-(m-1)/2)*17,(i&1?7:-7)),h=42+rng()*52,r=4+rng()*2.5;add(CYL,i&1?BONE:STEEL,a,y,b,r,h,r);add(CYL,LAMP,a,y+h,b,r+1,3,r+1);
      if(i){const L=Math.hypot(a-px,b-pz)/2;add(LOG,BONE,(a+px)/2,y+Math.min(h,ph)*.62,(b+pz)/2,1.4,2.8,L,Math.atan2(a-px,b-pz))}px=a;pz=b;ph=h}
    const[a,b]=off(x,z,yaw,0,24);add(DOME,TANK,a,y,b,11,12,11)};
  const line=(x,z,side)=>{ // a production line: debris in at one end, glowing bars out at the other
    const y=hAt(x,z)-3,w=side?1.5708:0,P=o=>side?[x+o,z]:[x,z+o],[a,b]=P(-38),[c,d]=P(38),[e,f]=P(-8),[g,q]=P(12);
    add(BOX,WIN,a,y,b,13,26,10,w);add(BOX,STONE,a,y+26,b,9,6,7,w+.2);add(BOX,side?BELTX:BELTZ,x,y,z,5,10,30,w);
    add(BOX,BONE,e,y+15,f,9,13,6,w);add(BOX,DARK,g,y+15,q,8,9,4,w);add(BOX,FURN,c,y,d,14,22,10,w);add(CYL,LAMP,c,y+22,d,4,20,4)};
  // trench furniture
  for(let ti=0;ti<R.trenches.length;ti++){
    const t=R.trenches[ti];
    const at=(s,o)=>{const[c,d]=trenchAt(t,s),n=Math.sqrt(1+d*d);return t.ax?[s-o*d/n,c+o/n]:[c+o/n,s-o*d/n]};
    const yawAt=s=>{const d=trenchAt(t,s)[1];return t.ax?Math.atan2(1,d):Math.atan2(d,1)};
    const cross=(x,z)=>{let n=0;for(const q of R.trenches)if(Math.abs(trenchDist(q,x,z))<120)n++;return n>1};
    let s=0,n=0;
    while(s<M-60){
      const[cx,cz]=at(s,0),yaw=yawAt(s);
      if(!cross(cx,cz)){
        const k=n%7;
        if(k==1){ // bridge
          add(BOX,rng()<.4?BONE:STEEL,cx,60,cz,76,7,8+rng()*6,yaw);add(BOX,LAMP,cx,66,cz,76,3,1.5,yaw);add(LOG,BONE,cx,67,cz,3,6,76,yaw+1.5708);
          for(const o of[-1,1]){const[a,b]=at(s,o*49);add(BOX,DARK,a,24,b,5,37,5,yaw)}
        }else if(k==3||k==6){ // robot arm on the rim, throwing debris down into the molten channel
          const o=n&1?84:-84,[a,b]=at(s,o),[p,q]=at(s,0),mol=slagAt(t,p,q)>.6,face=Math.atan2(p-a,q-b);
          arm(a,b,face,1.12+rng()*.3,mol?[p,3,q]:[at(s,o*.52)[0],38,at(s,o*.52)[1]]);
          if(!mol){const[c,d]=at(s,o*.52);add(CONE,DARK,c,28,d,10,9,13);add(CYL,HOT,c,36.4,d,11.5,1.2,11.5);glow(c,d,70,170)}
                }else if(k==5){for(const o of[-1,1]){const[a,b]=at(s,o*76);tower(a+rng()*4,b,yaw,62)}}
        else if(k==2){const[a,b]=at(s,(rng()<.5?-1:1)*82);furnace(a+0,b,yaw)}
        else if(k==4){const o=rng()<.5?-1:1;const[a,b]=at(s,o*78);hauler(a,b,yaw+.1)}
        // guns and tanks along the ledges and rims
        for(const o of[-1,1]){
          const s2=s+30+rng()*50;
          if(rng()<.62){const[a,b]=at(s2,o*(rng()<.5?49:74));battery(a,b,yaw)}
          for(let i=0,m=rng()<.6?2+Math.floor(rng()*2):0;i<m;i++){const[a,b]=at(s2+34+i*17,o*(rng()<.8?48.5:27));tank(a,b,0)}
          if(rng()<.7){const L=40+rng()*30,[a,b]=at(s+75,o*41);add(LOG,rng()<.3?BONE:STEEL,a,31+rng()*4,b,2.2,4.4,L,yawAt(s+75))}
          if(rng()<.8){const[a,b]=at(s2+60,o*88);tower(a,b,yaw,34+rng()*26)}
        }
      }
      s+=128+rng()*34;n++;
    }
  }
  // the yards between the trenches
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
    const x=i*96+48+(rng()-.5)*22,z=j*96+48+(rng()-.5)*22,d=near(x,z)[0];if(d<128)continue;
    let inPit=0;for(const p of pits)if(Math.hypot(wd(x-p[0]),wd(z-p[1]))<p[2]+10)inPit=1;
    const zone=hash(i>>3,j>>3,5),r=rng(),yaw=(hash(i>>2,j>>2,7)-.5)*.5;
    if(inPit){heap(x,z,5,80);continue}
    if(r<.16)continue;
    if(r<.23)arm(x,z,yaw+Math.floor(rng()*4)*1.5708,.95+rng()*.55);
    else if(r<.28)hall(x,z,yaw);
    else if(r<.32){const y=hAt(x,z)-5,q=18+rng()*12;add(DOME,rng()<.4?BONE:STEEL,x,y,z,q,q*.8,q);add(CYL,LAMP,x,y,z,q+1.5,7,q+1.5)}
    else if(r<.36)refinery(x,z,yaw);
    else if(r<.40)battery(x,z,yaw);
    else if(r<.48){for(let k=0;k<4;k++)tank(x+(k&1?15:-15),z+(k&2?15:-15),1)}
    else if(r<.52)furnace(x,z,yaw);
    else if(r<.545)hauler(x,z,yaw);
    else if(r<.61)heap(x,z,5,66);
    else if(r<.70)line(x,z,rng()<.5?1:0);
    else if(r<.75)refinery(x,z,yaw);
    else tower(x,z,yaw,zone<.35?90+rng()*70:32+rng()*30);
  }
  // ---- grid
  const n=sh.length/8,shapes=new Float32Array(sh),cells=new Float32Array(NC*NC*4),bk=[];for(let i=0;i<NC*NC;i++)bk.push([]);
  for(let j=0;j<NC;j++)for(let i=0;i<NC;i++){let m=0;for(let b=0;b<=8;b++)for(let a=0;a<=8;a++)m=Math.max(m,H[((j*8+b)&1023)*N+((i*8+a)&1023)]);cells[(j*NC+i)*4+2]=m;cells[(j*NC+i)*4+3]=m}
  const top=Float32Array.from(H);
  for(let i=0;i<n;i++){
    const o=i*8,k=shapes[o+3]&7,x=shapes[o],y=shapes[o+1],z=shapes[o+2],hx=shapes[o+4],h=shapes[o+5],hz=k==CYL||k==DOME||k==CONE?hx:shapes[o+6],c=Math.abs(Math.cos(shapes[o+7])),s=Math.abs(Math.sin(shapes[o+7]));
    const ex=hx*c+hz*s+.5,ez=hx*s+hz*c+.5;
    for(let b=Math.floor((z-ez)/CS);b<=Math.floor((z+ez)/CS);b++)for(let a=Math.floor((x-ex)/CS);a<=Math.floor((x+ex)/CS);a++){const q=((b%NC+NC)%NC)*NC+(a%NC+NC)%NC;bk[q].push(i);cells[q*4+3]=Math.max(cells[q*4+3],y+h+.2)}
    if(k!=LAT&&y<hAt(x,z)+4&&hx>2)for(let b=Math.ceil((z-ez)/S);b<=(z+ez)/S;b++)for(let a=Math.ceil((x-ex)/S);a<=(x+ex)/S;a++){
      const dx=a*S-x,dz=b*S-z,cc=Math.cos(shapes[o+7]),sn=Math.sin(shapes[o+7]);if(Math.abs(cc*dx-sn*dz)<=hx&&Math.abs(sn*dx+cc*dz)<=hz){const q=((b%N+N)%N)*N+(a%N+N)%N;top[q]=Math.max(top[q],y+h)}}
  }
  let tot=0;for(const b of bk)tot+=b.length;
  const list=new Uint16Array(Math.ceil((tot+1)/256)*256);let p=0,most=0;
  for(let q=0;q<bk.length;q++){cells[q*4]=p;cells[q*4+1]=bk[q].length;most=Math.max(most,bk[q].length);for(const i of bk[q])list[p++]=i}
  // ---- long low shadows: the height below which a point is in shade
  const sx=Math.sin(R.sunAz),sz=Math.cos(R.sunAz),tn=Math.tan(R.sunEl);
  const ox=[],oz=[],od=[];for(let d=2;d<90;d+=d<20?1:2){ox.push(Math.round(sx*d)+N);oz.push(Math.round(sz*d)+N);od.push(d*S*tn)}
  const steps=od.length;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let m=0;for(let k=0;k<steps;k++){const q=top[((j+oz[k])&1023)*N+((i+ox[k])&1023)]-od[k];if(q>m)m=q}info[(j*N+i)*4+2]=m>255?255:m}
  return{H,info,shapes,cells,list,targets,smokes,arms,n,most};
}
function makePlanet(){ // worker first, main thread if workers are blocked
  const run=()=>genMoon(MOON,7);
  return new Promise(res=>{
    let done=0;const fall=()=>{if(!done){done=1;setTimeout(()=>res(run()),30)}};
    try{
      const src='const MOON='+JSON.stringify(MOON)+';'+trenchAt+trenchDist+genMoon+';const w=genMoon(MOON,7);postMessage(w,[w.H.buffer,w.info.buffer,w.shapes.buffer,w.cells.buffer,w.list.buffer])';
      const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(u);
      w.onmessage=e=>{if(!done){done=1;res(e.data)}w.terminate();URL.revokeObjectURL(u)};w.onerror=e=>{e.preventDefault&&e.preventDefault();fall()};
      setTimeout(fall,20000);
    }catch(e){fall()}
  });
}
