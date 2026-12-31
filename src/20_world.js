// Builds the ground of one world. Runs in a worker, so it uses nothing from outside itself.
function buildZone({seed,kind}){
  const W=2048,N=1024,CN=128,C=16,G=48;
  let s=seed>>>0;
  const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const rr=(a,b)=>a+R()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1)),mod=(a,n)=>((a%n)+n)%n;
  const wd=d=>mod(d+W/2,W)-W/2,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  const FF=kind==='ffl1',SA=kind==='safari',DE=kind==='desert',CO=kind==='coast';
  const[TX,TZ,TW]={ffl1:[[250,900,1500],[300,1000,1650],21],safari:[[420,1430],[820,1780],23],desert:[[300,1050,1700],[520,1400],22],coast:[[520,1500],[700,1640],24]}[kind];
  const canalX=z=>1215+45*Math.sin(3*2*Math.PI*z/W),canalZ=x=>650+45*Math.sin(2*2*Math.PI*x/W+1);
  const pits=[];
  if(FF){for(const z of[150,480,820,1330,1880])pits.push({x:canalX(z),z,r:44});
  for(const x of[90,560,1760])pits.push({x,z:canalZ(x),r:44})}
  // natural ground: facets on a 32 unit lattice
  const L=64,lat=new Float32Array(L*L);
  const oct=(p)=>{const g=[];for(let i=0;i<p*p;i++)g.push(R());return(x,z)=>{x*=p/L;z*=p/L;const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(m,n)=>g[mod(m,p)+mod(n,p)*p];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}};
  const o1=oct(7),o2=oct(16),o3=oct(32);
  const trenchD=(x,z)=>{let d=1e9;for(const t of TX)d=Math.min(d,Math.abs(wd(x-t)));for(const t of TZ)d=Math.min(d,Math.abs(wd(z-t)));return d};
  const canalD=(x,z)=>!FF?1e9:Math.min(Math.abs(wd(x-canalX(z))),Math.abs(wd(z-canalZ(x))));
  const pitD=(x,z)=>{let d=1e9;for(const p of pits)d=Math.min(d,Math.hypot(wd(x-p.x),wd(z-p.z)));return d};
  for(let j=0;j<L;j++)for(let i=0;i<L;i++){
    const x=i*32,z=j*32,m=ss(.5,.78,o1(i,j));
    const clear=ss(48,150,trenchD(x,z))*ss(24,100,canalD(x,z))*ss(130,210,pitD(x,z));
    const td=trenchD(x,z);
    if(FF)lat[i+j*L]=G+clear*m*(20+o2(i,j)*105+o3(i,j)*26);
    // savanna: gentle swells, a few high ridges, and hollows that hold water
    if(SA){const w=ss(.36,.24,o1(i,j))*ss(60,120,td);lat[i+j*L]=G+ss(34,110,td)*(o2(i,j)*16+ss(.62,.85,o1(i,j))*(18+o3(i,j)*80))*(1-w)-w*14}
    // dunes: long ridges, steep on one side
    if(DE){const u=(i*.62+j*.24)+o2(i,j)*2.6,f=u*.36%1,ridge=f<.7?f/.7:(1-f)/.3;lat[i+j*L]=G+ss(30,120,td)*(ridge*(10+o1(i,j)*46)+o3(i,j)*4)}
    // coast: raised land that runs down over wide beaches into the sea
    if(CO){const a=o1(i,j)*.75+o2(i,j)*.25,land=ss(.38,.56,a),near=ss(110,60,td)*ss(.30,.46,a);lat[i+j*L]=5+43*Math.max(land,near)+ss(.64,.86,a)*ss(40,130,td)*(20+o3(i,j)*60)}
  }
  const H=new Float32Array(N*N),M=new Uint8Array(N*N);
  const natural=(x,z)=>{x/=32;z/=32;const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,q=(m,n)=>lat[mod(m,L)+mod(n,L)*L];
    return a>b?q(i,j)+(q(i+1,j)-q(i,j))*a+(q(i+1,j+1)-q(i+1,j))*b:q(i,j)+(q(i+1,j+1)-q(i,j+1))*a+(q(i,j+1)-q(i,j))*b};
  const texel=(i,j)=>{
    const x=i*2+1,z=j*2+1,k=i+j*N;let h=natural(x,z),m=h>G+1.5?0:1;
    if(!FF){
      const st=Math.abs(natural(x+3,z)-natural(x-3,z))+Math.abs(natural(x,z+3)-natural(x,z-3)),n=o3(x/32+7,z/32+3);
      if(SA){m=h<G-7?7:h<G-3.5?11:st>5.5?9:n>.68?11:6;if(m===7)h=G-8}
      if(DE)m=8;
      if(CO){m=h<7.2?7:h<G-4?8:st>5.5?9:n>.72?12:6;if(m===7)h=6}
      for(let a=0;a<2;a++)for(const t of(a?TZ:TX)){
        const al=a?x:z,d=Math.abs(wd((a?z:x)-t)),P=2*Math.PI/W;
        const wob=DE?(mod(al+t*3,340)<70?9:0):6*Math.sin(al*P*9+t)+3*Math.sin(al*P*23+t);
        if(d<TW+wob){const river=SA?d<9+wob*.4:CO;const f=river?6:SA?5+Math.min(6,(d-9)*.4):4;if(h>f){h=f}m=river?7:DE?10:11}
        else if(d<TW+wob+4&&h>G-3&&!CO)m=DE?10:9;
      }
      H[k]=h;M[k]=m;return;
    }
    const cd=canalD(x,z),pd=pitD(x,z);
    if(pd<52){m=4;h=G}
    if(cd<14&&h<G+1){m=4}
    if(cd<10){h=Math.min(h,G-8);m=3}
    if(pd<44){h=G-8;m=3}
    // trenches, with wider bays along the way
    for(let a=0;a<2;a++)for(const t of(a?TZ:TX)){
      const along=a?x:z,d=Math.abs(wd((a?z:x)-t)),bay=mod(along+t*3,340)<70?9:0;
      if(d<TW+bay){h=Math.min(h,4);m=cd<8?3:2}
      else if(d<TW+bay+4&&h>G-1&&m!==3)m=4;
    }
    H[k]=h;M[k]=m;
  };
  (()=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++)texel(i,j)})();
  const boxes=[],groups=[],turrets=[],mines=[],pads=[],arms=[],used=[];
  const box=(x,y,z,w,h,d,mat,g=-1)=>{boxes.push([x-w/2,y,z-d/2,mat,x+w/2,y+h,z+d/2,R(),g]);return boxes.length-1};
  const group=(type,x,y,z,r,hp)=>{groups.push({type,x,y,z,r,hp,boxes:[]});return groups.length-1};
  const free=(x,z,w,d,keep=0)=>{
    const r=Math.max(w,d)/2;
    if(trenchD(x,z)<r+34+keep||canalD(x,z)<r+20||pitD(x,z)<r+64)return false;
    for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])if(natural(x+a*w/2,z+b*d/2)>G+.6)return false;
    for(const u of used)if(Math.abs(wd(x-u[0]))<(w+u[2])/2+5&&Math.abs(wd(z-u[1]))<(d+u[3])/2+5)return false;
    return true;
  };
  const site=(w,d,keep)=>{for(let k=0;k<400;k++){const x=rr(0,W),z=rr(0,W);if(free(x,z,w,d,keep)){used.push([x,z,w,d]);return{x,z}}}return null};
  // building blocks shared by several worlds
  const siteAny=(w,d,ok)=>{for(let k=0;k<300;k++){const x=rr(0,W),z=rr(0,W);if(trenchD(x,z)<Math.max(w,d)/2+36||!ok(natural(x,z),x,z))continue;let hit=false;for(const u of used)if(Math.abs(wd(x-u[0]))<(w+u[2])/2+4&&Math.abs(wd(z-u[1]))<(d+u[3])/2+4){hit=true;break}if(!hit){used.push([x,z,w,d]);return{x,z,y:natural(x,z)}}}return null};
  const herds=[],specials=[];
  // the throwing arms, one beside each molten pit
  for(const p of pits){
    let best=null;
    for(let k=0;k<32;k++){const a=k/32*6.2832,x=p.x+Math.cos(a)*76,z=p.z+Math.sin(a)*76;const q=Math.min(trenchD(x,z)-34,canalD(x,z)-24);if(natural(x,z)<G+8&&(!best||q>best.q))best={x,z,q,a}}
    if(best&&best.q>0){arms.push({x:best.x,z:best.z,px:p.x,pz:p.z});used.push([best.x,best.z,60,60])}
  }
  // the pads quests deliver to
  for(let i=0;i<8;i++){const p=site(34,34)||siteAny(34,34,h=>h>G-3&&h<G+14);if(!p)continue;const G0=natural(p.x,p.z);if(!FF){box(p.x,G0-12,p.z,28,13.6,28,SA?13:DE?14:18);box(p.x,G0+1.6,p.z,20,.6,20,8);for(const a of[-1,1])for(const b of[-1,1])box(p.x+a*13,G0,p.z+b*13,1.6,7,1.6,19);pads.push({x:p.x,y:G0+2,z:p.z});continue}
    box(p.x,G,p.z,28,1.6,28,4);box(p.x,G+1.6,p.z,20,.6,20,8);for(const a of[-1,1])for(const b of[-1,1])box(p.x+a*13,G,p.z+b*13,1.6,7,1.6,3);pads.push({x:p.x,y:G+2,z:p.z})}
  // hollow cranes: legs, rings, jib and a hanging load, with real gaps
  for(let i=0;i<(FF?17:SA?0:5);i++){
    const p=site(30,30);if(!p)continue;
    const h=rr(62,98),t=9,ax=R()<.5,dir=R()<.5?-1:1,len=ri(6,8)*8;
    for(const a of[-1,1])for(const b of[-1,1])box(p.x+a*t/2,G,p.z+b*t/2,1.1,h,1.1,2);
    for(let y=G+8;y<G+h;y+=13){for(const a of[-1,1]){box(p.x,y,p.z+a*t/2,t,.9,.9,2);box(p.x+a*t/2,y,p.z,.9,.9,t,2)}}
    box(p.x,G,p.z,15,4,15,8);const y=G+h;box(p.x,y,p.z,11,7,11,2);box(p.x,y+7,p.z,2,5,2,3);
    const J=(o,q,yy,l,th,m)=>ax?box(p.x+dir*o,yy,p.z+q,l,th,th,m):box(p.x+q,yy,p.z+dir*o,th,th,l,m);
    for(const q of[-3,3])for(const yy of[y+.5,y+5.5])J(len/2+5,q,yy,len,1,2);
    for(let o=9;o<=len+5;o+=8){for(const yy of[y+.6,y+5.6])ax?box(p.x+dir*o,yy,p.z,.8,.8,6,2):box(p.x,yy,p.z+dir*o,6,.8,.8,2);for(const q of[-3,3])ax?box(p.x+dir*o,y+1,p.z+q,.8,5,.8,2):box(p.x+q,y+1,p.z+dir*o,.8,5,.8,2)}
    ax?box(p.x-dir*13,y,p.z,14,8,8,8):box(p.x,y,p.z-dir*13,8,8,14,8);
    const o=len*rr(.6,1),drop=rr(20,h-26),lx=ax?p.x+dir*o:p.x,lz=ax?p.z:p.z+dir*o,g=group('load',lx,y-drop-4,lz,8,5);
    for(const b of[box(lx,y-drop,lz,.7,drop+1,.7,0,g),box(lx,y-drop-8,lz,ax?14:8,8,ax?8:14,FF?10:13,g)])groups[g].boxes.push(b);
  }
  if(FF){
  // hangars you can fly through
  for(let i=0;i<20;i++){
    const ax=R()<.5,w=rr(34,42),l=rr(50,84),h=rr(22,28),p=site(ax?l:w,ax?w:l);if(!p)continue;
    const B=(a,y,b,sa,sy,sb,m)=>ax?box(p.x+b,y,p.z+a,sb,sy,sa,m):box(p.x+a,y,p.z+b,sa,sy,sb,m);
    B(-w/2,G,0,3,h,l,1);B(w/2,G,0,3,h,l,1);B(0,G+h,0,w+5,3,l+2,0);B(0,G+h+3,0,w*.6,3,l,1);
    B(-w/2+1.8,G+h-5,0,.6,1,l-4,3);B(w/2-1.8,G+h-5,0,.6,1,l-4,3);
    for(const e of[-1,1]){B(-w/2,G,e*l/2,4.5,h+4,3,4);B(w/2,G,e*l/2,4.5,h+4,3,4)}
    if(R()<.6)mines.push({x:p.x,y:G+13,z:p.z});
  }
  // weapon batteries
  for(let i=0;i<30;i++){const p=site(16,16);if(!p)continue;const h=pickH();box(p.x,G,p.z,15,h,15,8);box(p.x,G+h,p.z,11,3,11,4);turrets.push({x:p.x,y:G+h+3,z:p.z})}
  // storage tanks, which blow up
  for(let i=0;i<26;i++){const p=site(34,34);if(!p)continue;for(const a of[-1,1])for(const b of[-1,1]){if(R()<.15)continue;const h=rr(12,20),x=p.x+a*8.5,z=p.z+b*8.5,g=group('tank',x,G+h/2,z,8,3);groups[g].boxes.push(box(x,G,z,12,h,8,9,g),box(x,G,z,8,h,12,9,g),box(x,G+h,z,5,2,5,3,g))}box(p.x,G+4,p.z,30,1.4,1.4,5);box(p.x,G+4,p.z,1.4,1.4,30,5)}
  // domes are part of the ground itself
  for(let i=0;i<22;i++){const r=rr(15,25),p=site(r*2,r*2);if(!p)continue;const n=Math.ceil(r/2)+1,ci=Math.floor(p.x/2),cj=Math.floor(p.z/2);
    for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){const d=Math.hypot((ci+a)*2+1-p.x,(cj+b)*2+1-p.z);if(d<r){const k=mod(ci+a,N)+mod(cj+b,N)*N;H[k]=G+2+Math.sqrt(r*r-d*d)*.86;M[k]=5}}
    box(p.x,G+r*.84,p.z,3,7,3,1);box(p.x,G+r*.84+7,p.z,1,4,1,11)}
  // raised pipes
  for(let i=0;i<46;i++){const ax=R()<.5,l=rr(60,130),p=site(ax?l:12,ax?12:l);if(!p)continue;const h=rr(8,17);for(const o of[-3,3])ax?box(p.x,G+h,p.z+o,l,3,3,5):box(p.x+o,G+h,p.z,3,3,l,5);for(let o=-l/2+4;o<l/2;o+=24)ax?box(p.x+o,G,p.z,2,h+4,11,0):box(p.x,G,p.z+o,11,h+4,2,0)}
  // towers and works buildings
  for(let i=0;i<300;i++){
    const big=R()<.3,w=big?rr(18,30):rr(9,18),d=big?rr(18,30):rr(9,18),p=site(w,d);if(!p)continue;
    let h=big?rr(22,46):rr(10,34),y=G,ww=w,dd=d;const n=ri(1,big?4:2);
    for(let k=0;k<n;k++){box(p.x,y,p.z,ww,h,dd,R()<.72?6:k?1:8);y+=h;if(k<n-1&&R()<.6)box(p.x,y-1.6,p.z,ww+.8,1,dd+.8,R()<.6?3:11);ww*=rr(.5,.8);dd*=rr(.5,.8);h*=rr(.4,.8)}
    if(R()<.55)box(p.x,y,p.z,1,rr(6,18),1,2);
    if(R()<.35){box(p.x+w*.3,y-2,p.z,3,rr(6,12),3,0);box(p.x+w*.3,y+4,p.z,3.6,1.5,3.6,7)}
    if(R()<.4)box(p.x+(R()<.5?-1:1)*(w/2+2),G,p.z,4,rr(4,9),d*.6,1);
  }
  }
  function pickH(){return R()<.6?rr(5,10):rr(20,34)}
  if(SA)(()=>{
    // poachers' camps: tents, a truck, cages with animals inside, a gun tower
    for(let i=0;i<15;i++){const p=siteAny(64,64,(h,x,z)=>h>G-3&&h<G+16);if(!p)continue;const y=p.y;
      const flat=(x,z)=>natural(x,z);
      for(const[a,b]of[[-20,-18],[-4,-22],[-22,2]]){const h=flat(p.x+a,p.z+b);box(p.x+a,h-3,p.z+b,11,7,9,22);box(p.x+a,h+4,p.z+b,8,2.4,9.6,22);box(p.x+a,h+6.4,p.z+b,4,1.8,9.6,22)}
      const g=group('truck',p.x+20,flat(p.x+20,p.z-14)+4,p.z-14,8,4),th=flat(p.x+20,p.z-14);groups[g].boxes.push(box(p.x+20,th+1.4,p.z-14,7,4,15,22,g),box(p.x+20,th+5.4,p.z-9.5,6.4,3.6,5,1,g),box(p.x+20,th+5.4,p.z-17,6.4,4.4,8,13,g),box(p.x+20,th-1,p.z-18,8.2,3,3,0,g),box(p.x+20,th-1,p.z-9,8.2,3,3,0,g));
      for(const[a,b]of[[14,14],[0,20]]){const x=p.x+a,z=p.z+b,h=flat(x,z),c=group('cage',x,h+5,z,8,3);const B=groups[c].boxes;B.push(box(x,h-2,z,12,3.2,12,13,c),box(x,h+9,z,12,1.2,12,23,c));for(let q=-5;q<=5;q+=2.5)for(const e of[-5.5,5.5])B.push(box(x+q,h+1,z+e,.6,8,.6,23,c),box(x+e,h+1,z+q,.6,8,.6,23,c))}
      const tx=p.x-18,tz=p.z+20,h=flat(tx,tz);for(const a of[-1,1])for(const b of[-1,1])box(tx+a*4,h-3,tz+b*4,1.1,25,1.1,17);box(tx,h+22,tz,12,1.6,12,13);for(const q of[8,15])for(const b of[-1,1]){box(tx,h+q,tz+b*4,8,.7,.7,17);box(tx+b*4,h+q,tz,.7,.7,8,17)}turrets.push({x:tx,y:h+23.6,z:tz});
      box(p.x,flat(p.x,p.z)-1,p.z,3.4,2.6,3.4,7);
    }
    // great baobabs; a sun seed rests in some crowns
    for(let i=0;i<30;i++){const p=siteAny(22,22,h=>h>G-3&&h<G+34);if(!p)continue;const h=rr(20,30),y=p.y-3;box(p.x,y,p.z,8,h,8,17);box(p.x,y,p.z,11,h*.35,6,17);box(p.x,y,p.z,6,h*.35,11,17);for(const[a,b]of[[-8,-3],[8,3],[3,-8],[-3,8]]){box(p.x+a*.55,y+h-3,p.z+b*.55,Math.abs(a)+3,2.4,Math.abs(b)+3,17);box(p.x+a*1.1,y+h-1,p.z+b*1.1,9,3.4,9,16);box(p.x+a*1.1,y+h+2.4,p.z+b*1.1,5.5,1.8,5.5,16)}if(i%3===0)specials.push({x:p.x,y:y+h+5,z:p.z})}
    // natural arches to fly under
    for(let i=0;i<11;i++){const ax=R()<.5,p=siteAny(66,66,h=>h>G-3&&h<G+22);if(!p)continue;const y=p.y-8,h=rr(34,48),B=(o,yy,w,hh,d)=>ax?box(p.x+o,yy,p.z,w,hh,d,12):box(p.x,yy,p.z+o,d,hh,w,12);for(const e of[-1,1]){B(e*25,y,16,h*.55,18);B(e*23,y+h*.55,13,h*.3,15);B(e*18,y+h*.85,14,h*.25,13)}B(0,y+h*.97,40,7,12);B(rr(-8,8),y+h*.97+7,20,4,10)}
    for(let i=0;i<46;i++){const p=siteAny(20,20,h=>h>G-4);if(!p)continue;let y=p.y-3,w=rr(8,16),d=rr(8,16);for(let k=ri(2,4);k--;){const h=rr(5,11);box(p.x+rr(-2,2),y,p.z+rr(-2,2),w,h,d,12);y+=h;w*=rr(.55,.85);d*=rr(.55,.85)}}
    // flat-topped acacias, thick in some places and thin in others
    for(let i=0;i<620;i++){const x=rr(0,W),z=rr(0,W),h0=natural(x,z);if(h0<G-3||trenchD(x,z)<40||o2(x/32+3,z/32+9)<.42)continue;if(used.some(u=>Math.abs(wd(x-u[0]))<u[2]/2+7&&Math.abs(wd(z-u[1]))<u[3]/2+7))continue;const h=rr(9,16),w=rr(10,17);box(x,h0-2,z,1.7,h+2,1.7,17);box(x,h0+h-1,z,w,1.7,w*rr(.7,1),16);box(x+rr(-2,2),h0+h+.7,z+rr(-2,2),w*.62,1.6,w*.6,16)}
    const K=['elephant','giraffe','zebra','gazelle','lion','rhino'];for(let i=0;i<32;i++){for(let k=0;k<60;k++){const x=rr(0,W),z=rr(0,W);if(natural(x,z)>G-3&&natural(x,z)<G+26&&trenchD(x,z)>70){herds.push({x,z,k:K[i%6],n:[5,4,8,11,4,3][i%6]});break}}}
    for(let i=0;i<14;i++)herds.push({x:rr(0,W),z:rr(0,W),y:rr(66,120),k:'bird',n:11});
  })();
  if(DE)(()=>{
    // stepped pyramids with a passage straight through
    for(let i=0;i<10;i++){const ax=R()<.5,w=rr(74,104),p=siteAny(w,w,h=>h<G+26);if(!p)continue;let y=G-6,ww=w;const n=ri(5,7);for(let k=0;k<n;k++){const h=k?rr(9,12):14,m=k%2?15:14;
        if(y<G+24&&ww>44)for(const e of[-1,1]){const s=(ww-30)/2,o=e*(15+s/2);ax?box(p.x,y,p.z+o,ww,h,s,m):box(p.x+o,y,p.z,s,h,ww,m)}else box(p.x,y,p.z,ww,h,ww,m);y+=h;ww-=w/(n+.6)}
      box(p.x,y,p.z,5,7,5,19);if(i%2===0)specials.push({x:p.x,y:G+13,z:p.z})}
    // the top floors of a buried city
    for(let i=0;i<270;i++){const w=rr(12,28),d=rr(12,28),p=siteAny(w,d,h=>h<G+32);if(!p)continue;let y=G-8,ww=w,dd=d;for(let k=ri(1,3);k--;){const h=rr(14,24);box(p.x,y,p.z,ww,h,dd,R()<.65?24:14);box(p.x,y+h,p.z,ww+1.6,1.6,dd+1.6,15);y+=h+1.6;ww*=rr(.5,.8);dd*=rr(.5,.8)}if(R()<.25){box(p.x,y,p.z,4,rr(4,10),4,14)}}
    for(let i=0;i<40;i++){const p=siteAny(12,12,h=>h<G+40);if(!p)continue;const h=rr(44,80);box(p.x,G-6,p.z,7,h,7,24);box(p.x,G-6+h,p.z,10,2,10,15);box(p.x,G-4+h,p.z,4.6,8,4.6,14);box(p.x,G+4+h,p.z,2,5,2,19)}
    // colonnades and long aqueducts
    for(let i=0;i<18;i++){const ax=R()<.5,l=rr(80,140),p=siteAny(ax?l:34,ax?34:l,h=>h<G+16);if(!p)continue;for(let o=-l/2+3;o<l/2;o+=15)for(const e of[-13,13]){ax?box(p.x+o,G-5,p.z+e,3.6,33,3.6,15):box(p.x+e,G-5,p.z+o,3.6,33,3.6,15)}for(const e of[-13,13])ax?box(p.x,G+28,p.z+e,l,3.4,5,14):box(p.x+e,G+28,p.z,5,3.4,l,14);for(let o=-l/2+3;o<l/2;o+=30)ax?box(p.x+o,G+31,p.z,4,2.4,32,14):box(p.x,G+31,p.z+o,32,2.4,4,14)}
    for(const t of[760,1180,1880]){const z0=rr(0,W);for(let o=0;o<520;o+=26){const z=z0+o;if(trenchD(t,z)<44&&TZ.every(q=>Math.abs(wd(q-z))>44))continue;box(t,G-6,z,5,52,5,14);box(t,G+34,z,8,6,12,15)}for(let o=0;o<520;o+=64)box(t,G+40,z0+o+32,9,7,64.02,14)}
    // colossal heads, half swallowed
    for(let i=0;i<9;i++){const p=siteAny(38,38,h=>h<G+24);if(!p)continue;const e=R()<.5?-1:1,y=G-4;box(p.x,y,p.z,24,34,24,14);box(p.x,y,p.z-e*3,36,30,17,15);box(p.x,y+34,p.z,28,6,26,15);box(p.x,y+40,p.z,16,5,16,14);box(p.x,y+16,p.z+e*13,4,9,5,14);box(p.x,y+9,p.z+e*12.5,11,2.6,2,15);for(const s of[-1,1])box(p.x+s*6,y+24,p.z+e*12.2,5,2.6,1,19)}
    // temple guns sleep on their plinths
    for(let i=0;i<40;i++){const p=siteAny(16,16,h=>h<G+22);if(!p)continue;const y=Math.max(p.y,G)+rr(4,16);box(p.x,G-8,p.z,13,y-G+8,13,15);box(p.x,y,p.z,15,2.4,15,14);turrets.push({x:p.x,y:y+2.4,z:p.z})}
    // sealed jars full of relics
    for(let i=0;i<30;i++){const p=siteAny(30,30,h=>h<G+16);if(!p)continue;for(const a of[-1,1])for(const b of[-1,1]){const x=p.x+a*7,z=p.z+b*7,y=natural(x,z),g=group('jar',x,y+7,z,6,2);groups[g].boxes.push(box(x,y-2,z,8,11,8,15,g),box(x,y+9,z,5,2.4,5,14,g),box(x,y+11.4,z,7,1.6,7,19,g))}}
  })();
  if(CO)(()=>{
    const roof=(x,y,z,w,m=21)=>{for(let k=0;k<5;k++){box(x,y,z,w,w*.27,w,m);y+=w*.27;w*=.72}return y};
    const flag=(x,y,z)=>{box(x,y,z,.7,9,.7,17);box(x+3.2,y+5.4,z,6,3.4,.5,20)};
    const tower=(x,z,w,h,y0,lit=24)=>{box(x,y0,z,w,h,w,lit);box(x,y0+h,z,w+2.6,2.4,w+2.6,18);return y0+h+2.4};
    // castles: four towers, walls with a gate, and a tall keep
    for(let i=0;i<14;i++){const p=siteAny(96,96,(h,x,z)=>h>G-3&&[[-44,-44],[44,-44],[-44,44],[44,44]].every(([a,b])=>natural(x+a,z+b)>G-16))||siteAny(96,96,h=>h>G-10);if(!p)continue;const y=p.y-18;
      const c=[[-36,-36],[36,-36],[-36,36],[36,36]];c.forEach(([a,b],k)=>{const h=rr(44,60),t=tower(p.x+a,p.z+b,13,h,y);if(k%3===0){turrets.push({x:p.x+a,y:t,z:p.z+b})}else flag(p.x+a,roof(p.x+a,t,p.z+b,15),p.z+b)});
      for(const e of[-1,1]){box(p.x+e*36,y,p.z,6,40,60,18);box(p.x+e*22,y,p.z+e*36,18,40,6,18);box(p.x-e*22,y,p.z+e*36,18,40,6,18);box(p.x,y+40,p.z+e*36,60,7,7,18);for(let o=-26;o<=26;o+=6.5){box(p.x+e*36,y+40,p.z+o,7,3,3.4,18);box(p.x+o,y+47,p.z+e*36,3.4,3,7.4,18)}}
      let t=tower(p.x,p.z,26,52,y);t=tower(p.x,p.z,18,24,t);const q=roof(p.x,t,p.z,21,21);flag(p.x,q,p.z);for(const a of[-1,1]){const h=rr(54,72);flag(p.x+a*15,roof(p.x+a*15,tower(p.x+a*15,p.z+a*9,9,h,y),p.z+a*9,11,21),p.z+a*9)}
      if(i%2===0)specials.push({x:p.x+20,y:p.y+16,z:p.z-20})}
    for(let i=0;i<150;i++){const w=rr(10,17),d=rr(10,17),p=siteAny(w,d,h=>h>G-12&&h<G+30);if(!p)continue;const h=rr(9,17);box(p.x,p.y-8,p.z,w,h+8,d,24);let y=p.y+h,a=w+2,b=d+2;for(let k=0;k<3;k++){box(p.x,y,p.z,a,2.6,b,21);y+=2.6;a*=.66;b*=.9}if(R()<.3)box(p.x+w*.3,p.y+h,p.z,2,9,2,18)}
    for(let i=0;i<560;i++){const x=rr(0,W),z=rr(0,W),y=natural(x,z);if(y<9||y>G+8||trenchD(x,z)<44||o2(x/32+2,z/32+5)<.38||used.some(u=>Math.abs(wd(x-u[0]))<u[2]/2+6&&Math.abs(wd(z-u[1]))<u[3]/2+6))continue;const h=rr(11,19);box(x,y-2,z,1.3,h*.6+2,1.3,17);box(x+.7,y+h*.6,z+.3,1.2,h*.4,1.2,17);box(x+.7,y+h,z+.3,13,.8,2.4,16);box(x+.7,y+h+.2,z+.3,2.4,.8,13,16);box(x+.7,y+h+1,z+.3,6,.9,6,16)}
    // sea stacks and arches, lighthouses, raider ships
    for(let i=0;i<34;i++){const p=siteAny(34,34,h=>h<8);if(!p)continue;let y=-2,w=rr(12,26),d=rr(12,26);for(let k=ri(3,5);k--;){const h=rr(9,17);box(p.x+rr(-2,2),y,p.z+rr(-2,2),w,h,d,12);y+=h;w*=rr(.7,.92);d*=rr(.7,.92)}if(R()<.5)box(p.x,y,p.z,w*1.1,2,d*1.1,16)}
    for(let i=0;i<9;i++){const p=siteAny(20,20,h=>h>7&&h<34);if(!p)continue;let y=p.y-4;for(let k=0;k<4;k++){box(p.x,y,p.z,12-k*1.6,14,12-k*1.6,k%2?20:18);y+=14}box(p.x,y,p.z,9,1.6,9,18);box(p.x,y+1.6,p.z,5,5,5,19);roof(p.x,y+6.6,p.z,8)}
    for(let i=0;i<34;i++){const ax=R()<.5,p=siteAny(46,46,h=>h<6.5);if(!p)continue;const g=group('ship',p.x,16,p.z,13,6),B=(o,y,l,h,w,m)=>groups[g].boxes.push(ax?box(p.x+o,y,p.z,l,h,w,m,g):box(p.x,y,p.z+o,w,h,l,m,g));B(0,4,30,5,9,13);B(0,9,34,2.4,11,13);B(-13,11,7,6,11,13);B(17,9,7,2,3,13);for(const o of[-5,8]){B(o,11,1.2,28,1.2,17);B(o+.8,17,.8,14,15,20);B(o+.8,32,.7,7,9,20)}if(i%2===0)turrets.push({x:p.x+(ax?-13:0),y:17,z:p.z+(ax?0:-13),g})}
    for(let i=0;i<10;i++)herds.push({x:rr(0,W),z:rr(0,W),y:rr(60,110),k:'bird',n:10});
    for(let i=0;i<14;i++)for(let k=0;k<60;k++){const x=rr(0,W),z=rr(0,W);if([[0,0],[60,0],[-60,0],[0,60],[0,-60]].every(([a,b])=>natural(x+a,z+b)<7)){herds.push({x,z,k:'dolphin',n:5});break}}
  })();
  // trench furniture: bridges, tunnels, pipes, pillars, rim guns
  const T={ffl1:[0,8,3,11,1,4,8,4,0,5,1,6,3,1,11],safari:[12,16,16,16,12,12,13,13,17,17,16,12,16,12,16],desert:[14,15,19,19,14,15,14,15,14,14,15,15,19,14,19],coast:[18,21,19,19,18,18,18,18,18,13,20,24,21,18,20]}[kind];
  for(let a=0;a<2;a++)for(const t of(a?TZ:TX)){
    const cross=a?TX:TZ,B=(o,y,l,so,sy,sl,m,g)=>a?box(l,y,t+o,sl,sy,so,m,g):box(t+o,y,l,so,sy,sl,m,g),P=(o,y,l)=>a?{x:l,y,z:t+o}:{x:t+o,y,z:l};
    const near=l=>{let d=1e9;for(const c of cross)d=Math.min(d,Math.abs(wd(l-c)));return d};
    let l=20;
    while(l<W-40){
      const k=R();
      if(near(l)<70){l+=25;continue}
      if(k<.26){ // tunnel
        let len=rr(120,250);while(near(l+len)<62||near(l+len/2)<62+len/2)len-=20;
        if(len>80&&l+len<W-20){
          for(let q=0;q<len;q+=32){const e=Math.min(32,len-q),m=l+q+e/2;B(0,G-5,m,64,6,e+.02,T[0]);B(0,G+1,m,40,2,e*.7,T[1]);B(-19.5,26,m,1,1.2,e*.7,q/32%2?T[2]:T[3]);B(19.5,26,m,1,1.2,e*.7,q/32%2?T[2]:T[3]);B(-19,4,m,3,39,3,T[4]);B(19,4,m,3,39,3,T[4])}
          for(const e of[l,l+len])B(0,G-6,e,66,11,4,T[5]);
          if(R()<.7)mines.push(P(rr(-8,8),rr(12,32),l+len*rr(.3,.7)));
          l+=len+rr(40,80);continue}
      }
      if(k<.5){const w=rr(9,18);B(0,G,l,68,2.5,w,T[6]);for(const e of[-1,1])B(0,G+2.5,l+e*w/2,68,1.6,.8,T[7]);for(const e of[-1,1])B(e*20,4,l,3,G-4,w*.5,T[8]);l+=rr(50,90)}
      else if(k<.66){const y=rr(14,38);B(0,y,l,60,3.4,3.4,T[9]);B(0,y+6,l,60,1.4,1.4,T[10]);l+=rr(40,80)}
      else if(k<.78){const o=rr(-9,9);B(o,4,l,5,G-2,5,T[11]);B(o,G+2,l,6,3,6,T[12]);l+=rr(60,100)}
      else if(k<.9){const e=R()<.5?-1:1;B(e*13,4,l,18,rr(18,40),7,T[13]);B(e*4.2,8,l,.8,22,7.4,T[14]);l+=rr(60,110)}
      else{for(let q=0;q<3;q++)mines.push(P(rr(-12,12),rr(12,38),l+q*26));l+=100}
      if(R()<.4&&near(l)>70){const e=R()<.5?-1:1,p=P(e*40,G,l);if(canalD(p.x,p.z)>18&&pitD(p.x,p.z)>60&&natural(p.x,p.z)<G+1&&natural(p.x,p.z)>G-9){B(e*40,G-10,l,10,15,10,T[6]);turrets.push({x:p.x,y:G+5,z:p.z})}}
    }
  }
  for(let i=0;i<(FF?34:16);i++)mines.push({x:rr(0,W),y:rr(130,230),z:rr(0,W)});
  // spatial grid: every cell keeps its own copy of the boxes that touch it
  const lists=Array.from({length:CN*CN},()=>[]);
  boxes.forEach((b,i)=>{for(let j=Math.floor(b[2]/C);j<=Math.floor(b[6]/C);j++)for(let k=Math.floor(b[0]/C);k<=Math.floor(b[4]/C);k++)lists[mod(k,CN)+mod(j,CN)*CN].push([i,Math.floor(k/CN)*W,Math.floor(j/CN)*W])});
  let total=0,most=0;for(const l of lists){total+=l.length;most=Math.max(most,l.length)}
  const rows=Math.ceil(total/512),ent=new Float32Array(rows*512*8),owner=new Int32Array(total),cells=new Float32Array(CN*CN*4),places=boxes.map(()=>[]);
  let e=0,top=0;
  const fill=c=>{
    const ci=c%CN,cj=c/CN|0;let tm=0,bm=0;cells[c*4]=e;cells[c*4+1]=lists[c].length;
    for(let j=-1;j<=8;j++)for(let i=-1;i<=8;i++)tm=Math.max(tm,H[mod(ci*8+i,N)+mod(cj*8+j,N)*N]);
    for(const[i,ox,oz]of lists[c]){const b=boxes[i];ent.set([b[0]-ox,b[1],b[2]-oz,b[3],b[4]-ox,b[5],b[6]-oz,b[7]],e*8);owner[e]=i;places[i].push(e);bm=Math.max(bm,b[5]);e++}
    cells[c*4+2]=tm;cells[c*4+3]=bm;top=Math.max(top,tm,bm);
  };for(let c=0;c<CN*CN;c++)fill(c);
  // baked sun shadow: for each sun ray, the height of the first thing it meets
  const SN=2048,sun={ffl1:[.52,.7,.38],safari:[.42,.8,.3],desert:[.72,.5,.34],coast:[.36,.78,.46]}[kind],kx=sun[0]/sun[1],kz=sun[2]/sun[1],S=new Float32Array(SN*SN);
  (()=>{let tt=0;for(let i=0;i<N*N;i++)if(H[i]>tt)tt=H[i];
  for(let j=0;j<SN;j++)for(let i=0;i<SN;i++){
    let y=tt;for(;y>0;y-=2){const x=i+.5+y*kx,z=j+.5+y*kz,h=H[(x>>1&1023)+(z>>1&1023)*N];if(h>=y){y=Math.min(h,y+2);break}}
    S[i+j*SN]=y;
  }})();
  const shade=b=>{
    const x0=Math.floor(b[0]-b[5]*kx),x1=Math.ceil(b[4]-b[1]*kx),z0=Math.floor(b[2]-b[5]*kz),z1=Math.ceil(b[6]-b[1]*kz);
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const u=i+.5,v=j+.5,hi=Math.min(b[5],(b[4]+.3-u)/kx,(b[6]+.3-v)/kz),lo=Math.max(b[1],(b[0]-.3-u)/kx,(b[2]-.3-v)/kz);
      if(hi>lo){const k=mod(i,SN)+mod(j,SN)*SN;if(hi>S[k])S[k]=hi}
    }
  };for(const b of boxes)shade(b);
  // light spilled by the molten channels
  const Q=256,glow=(()=>{let gl=new Float32Array(Q*Q);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(M[i+j*N]===(FF?3:7))gl[(i>>2)+(j>>2)*Q]+=1/16;
  for(let p=0;p<3;p++)for(const st of[1,Q]){const o=new Float32Array(Q*Q);for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){let a=0;for(let k=-2;k<=2;k++)a+=st===1?gl[((i+k)&255)+j*Q]:gl[i+((j+k)&255)*Q];o[i+j*Q]=a/5}gl=o}
  const glow=new Uint8Array(Q*Q);for(let i=0;i<Q*Q;i++)glow[i]=Math.min(255,gl[i]*(FF?420:255));return glow})();
  return{kind,herds,specials,H,M,S,glow,cells,ent,rows,owner,places,groups,turrets,mines,pads,arms,pits,top,sun,TX,TZ,TW,boxCount:boxes.length,boxGroup:boxes.map(b=>b[8]),most};
}
let Z=null,WR=W; // the world we are in, and how far it runs before it repeats
const Zones={},Queue=[];let building=false;
// builds worlds one at a time, away from the main thread when the browser allows it
function wantZone(kind,first){if(Zones[kind]||kind==='space')return;const i=Queue.indexOf(kind);if(i>=0)Queue.splice(i,1);first?Queue.unshift(kind):Queue.push(kind);nextZone()}
function nextZone(){
  if(building||!Queue.length)return;building=true;const kind=Queue.shift(),arg={seed:{ffl1:77031,safari:4107,desert:90210,coast:3318}[kind],kind};
  let ended=false;const fin=z=>{if(ended)return;ended=true;building=false;Zones[kind]=z;glZone(z);if(z.ready)z.ready();if(Zones.onready)Zones.onready(kind);setTimeout(nextZone,200)},local=()=>setTimeout(()=>fin(buildZone(arg)),30);
  try{
    const url=URL.createObjectURL(new Blob([buildZone.toString()+';onmessage=e=>{const z=buildZone(e.data);postMessage(z,[z.H.buffer,z.M.buffer,z.S.buffer,z.cells.buffer,z.ent.buffer])}'],{type:'text/javascript'}));
    const w=new Worker(url);w.onmessage=e=>{fin(e.data);w.terminate();URL.revokeObjectURL(url)};w.onerror=e=>{e.preventDefault&&e.preventDefault();local()};w.postMessage(arg);
  }catch(e){local()}
}
function height(x,z){
  if(Z.space)return-1e6;
  x=x/2-.5;z=z/2-.5;const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,H=Z.H,i0=i&1023,i1=i+1&1023,j0=(j&1023)*HN,j1=(j+1&1023)*HN;
  return(H[i0+j0]*(1-a)+H[i1+j0]*a)*(1-b)+(H[i0+j1]*(1-a)+H[i1+j1]*a)*b;
}
const matAt=(x,z)=>Z.space?0:Z.M[(Math.floor(x/2)&1023)+(Math.floor(z/2)&1023)*HN];
// exact line test against ground and boxes; open gaps stay open
function raycast(o,d,max){
  if(Z.space)return null;
  let t=0,cx=Math.floor(o.x/CELL),cz=Math.floor(o.z/CELL);
  const sx=d.x>=0?1:-1,sz=d.z>=0?1:-1,ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9);
  let tx=((cx+(sx>0?1:0))*CELL-o.x)*ix,tz=((cz+(sz>0?1:0))*CELL-o.z)*iz;const dx=Math.abs(CELL*ix),dz=Math.abs(CELL*iz);
  for(let g=0;g<400&&t<=max;g++){
    const c=((cx&127)+(cz&127)*CN)*4,t1=Math.min(tx,tz,max),lo=Math.min(o.y+d.y*t,o.y+d.y*t1),C=Z.cells;
    let best=1e9,n=null,id=-1;
    if(lo<C[c+3]){
      const ox=Math.floor(cx/CN)*W,oz=Math.floor(cz/CN)*W,E=Z.ent;
      for(let k=C[c],end=k+C[c+1];k<end;k++){
        const e=k*8;if(E[e+5]<=E[e+1])continue;
        const ax=(E[e]+ox-o.x)*ix,bx=(E[e+4]+ox-o.x)*ix,ay=(E[e+1]-o.y)*iy,by=(E[e+5]-o.y)*iy,az=(E[e+2]+oz-o.z)*iz,bz=(E[e+6]+oz-o.z)*iz;
        const nx=Math.min(ax,bx),ny=Math.min(ay,by),nz=Math.min(az,bz),a=Math.max(nx,ny,nz),b=Math.min(Math.max(ax,bx),Math.max(ay,by),Math.max(az,bz));
        if(a<=b&&b>=0&&a<best&&a<=t1+.001){best=Math.max(a,0);id=Z.owner[k];n=a===nx?V(-Math.sign(d.x),0,0):a===ny?V(0,-Math.sign(d.y),0):V(0,0,-Math.sign(d.z))}
      }
    }
    if(lo<C[c+2]){
      const e=Math.min(t1,best);let p=t;
      for(let q=t;;q=Math.min(q+1.5,e)){
        const y=o.y+d.y*q;
        if(y<height(o.x+d.x*q,o.z+d.z*q)){let a=p,b=q;for(let k=0;k<5;k++){const m=(a+b)/2;if(o.y+d.y*m<height(o.x+d.x*m,o.z+d.z*m))b=m;else a=m}
          const x=o.x+d.x*b,z=o.z+d.z*b;return{t:b,n:norm(V(height(x-1,z)-height(x+1,z),2,height(x,z-1)-height(x,z+1))),box:-1}}
        p=q;if(q>=e)break;
      }
    }
    if(best<=t1+.001&&best<=max)return{t:best,n,box:id};
    if(d.y>0&&o.y+d.y*t1>Z.top)break;
    t=t1;if(tx<tz){tx+=dx;cx+=sx}else{tz+=dz;cz+=sz}
  }
  return null;
}
// push a ball out of the world; returns the contact direction, or null
const RING=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
function pushOut(p,r){
  if(Z.space)return null;
  let hx=0,hy=0,hz=0,hit=false;
  const add=(x,y,z,d)=>{p.x+=x*d;p.y+=y*d;p.z+=z*d;hx+=x;hy+=y;hz+=z;hit=true};
  for(let pass=0;pass<3;pass++){
    let any=false;
    if(p.y-r<Z.top){
      const cx0=Math.floor((p.x-r)/CELL),cx1=Math.floor((p.x+r)/CELL),cz0=Math.floor((p.z-r)/CELL),cz1=Math.floor((p.z+r)/CELL);
      for(let cz=cz0;cz<=cz1;cz++)for(let cx=cx0;cx<=cx1;cx++){
        const c=((cx&127)+(cz&127)*CN)*4;if(p.y-r>Z.cells[c+3])continue;
        const ox=Math.floor(cx/CN)*W,oz=Math.floor(cz/CN)*W,E=Z.ent;
        for(let k=Z.cells[c],end=k+Z.cells[c+1];k<end;k++){
          const e=k*8,x0=E[e]+ox,x1=E[e+4]+ox,y0=E[e+1],y1=E[e+5],z0=E[e+2]+oz,z1=E[e+6]+oz;if(y1<=y0)continue;
          const qx=clamp(p.x,x0,x1),qy=clamp(p.y,y0,y1),qz=clamp(p.z,z0,z1),dx=p.x-qx,dy=p.y-qy,dz=p.z-qz,d2=dx*dx+dy*dy+dz*dz;
          if(d2>=r*r)continue;any=true;
          if(d2>1e-8){const d=Math.sqrt(d2);add(dx/d,dy/d,dz/d,r-d+.01)}
          else{const o=[[p.x-x0,-1,0,0],[x1-p.x,1,0,0],[p.y-y0,0,-1,0],[y1-p.y,0,1,0],[p.z-z0,0,0,-1],[z1-p.z,0,0,1]].sort((a,b)=>a[0]-b[0])[0];add(o[1],o[2],o[3],o[0]+r+.01)}
        }
      }
      for(const[a,b]of RING)if(height(p.x+a*r,p.z+b*r)>p.y+r*.35){any=true;add(-a,0,-b,height(p.x+a*r*.5,p.z+b*r*.5)>p.y?r*.6:.35)}
      const h=height(p.x,p.z);if(p.y-r<h){any=true;add(0,1,0,h+r-p.y+.01)}
    }
    if(!any)break;
  }
  return hit?norm(V(hx,hy,hz)):null;
}
