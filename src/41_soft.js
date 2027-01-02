// ---------- the same picture without WebGL: every dot worked out on the processor, at a lower resolution
const Soft={on:false,X2:null,w:0,h:0,SW:512,SH:256,
  start(){this.on=true;Gfx.scale=.6;this.X2=view.getContext('2d',{alpha:false});this.sky=new Float32Array(this.SW*this.SH*3);return!!this.X2},
  hash(x,y){const s=Math.sin(x*12.98+y*78.23)*43758.5;return s-Math.floor(s)},
  env(e,sun){
    this.kept=this.kept||{};const key=Z.kind;if(this.kept[key]){this.sky=this.kept[key];return}this.sky=this.kept[key]=new Float32Array(this.SW*this.SH*3);
    // sky map, same recipe as the shader
    const R=new Float32Array(4096),r=srand(9);for(let i=0;i<4096;i++)R[i]=r();
    const ns=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);const g=(a,b,c)=>R[(i+a)*57+(j+b)*113+(k+c)*271&4095],l=(c)=>{const p=g(0,0,c),q=g(1,0,c),s=g(0,1,c),t=g(1,1,c);return(p+(q-p)*x)*(1-y)+(s+(t-s)*x)*y},a=l(0);return a+(l(1)-a)*z};
    const fbm=(x,y,z)=>{let a=.5,s=0;for(let i=0;i<4;i++){s+=a*ns(x,y,z);x=x*2.03+7.1;y=y*2.03+7.1;z=z*2.03+7.1;a*=.5}return s+.03},ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},S=this.sky,SW=this.SW,SH=this.SH,mix=(c,d,k)=>{for(let i=0;i<3;i++)c[i]+=(d[i]-c[i])*k};
    for(let j=0,o=0;j<SH;j++){const b=((j+.5)/SH-.5)*Math.PI,cb=Math.cos(b),dy=Math.sin(b);for(let i=0;i<SW;i++,o+=3){
      const a=((i+.5)/SW-.5)*TAU,dx=Math.sin(a)*cb,dz=-Math.cos(a)*cb,s=Math.max(dx*sun[0]+dy*sun[1]+dz*sun[2],0);let c;
      if(e.mode){c=e.sky[1].slice();mix(c,e.sky[0],Math.pow(Math.max(dy,0),.4));if(dy>0){const k=1.3/(dy+.18),q=fbm(dx*k*.7+4,5.4,dz*k*.7+4)*1.2,n=fbm(dx*k+q,2+q,dz*k+q),m=fbm(dx*k+.12+q,2+q,dz*k+.08+q),h=ss(-.03,.06,m-n+.03),C=e.sky[2];mix(c,[C[0]*(1-.3*h),C[1]*(1-.3*h),C[2]*(1-.2*h)],ss(.5,.62,n)*ss(.02,.2,dy))}
        const g=(s>.997?1.5:0)+Math.pow(s,60)*.35+Math.pow(s,8)*.12;c[0]+=g;c[1]+=.86*g;c[2]+=.6*g}
      else{const wx=fbm(dx*2.2+3,dy*2.2+3,dz*2.2+3)*2.2,wy=fbm(dx*2.2+9,dy*2.2+9,dz*2.2+9)*2.2,n=fbm(dx*2.6+wx,dy*2.6+wy,dz*2.6+wx),k=fbm(dx*5+wy+31,dy*5+wx+31,dz*5+wy+31);c=[.045,.02,.09];mix(c,[.3,.1,.46],ss(.36,.72,n));mix(c,[.66,.25,.74],ss(.52,.8,n)*ss(.35,.65,k));mix(c,[.98,.55,.78],ss(.66,.86,n)*ss(.5,.7,k)*.75);
        const st=this.hash(i*1.7,j*2.3);if(st>.996){const g=.4+(st-.996)*200;c[0]+=g;c[1]+=g*.9;c[2]+=g*.9}const g=(s>.998?2:0)+Math.pow(s,90)*.6+Math.pow(s,12)*.16;c[0]+=g;c[1]+=.72*g;c[2]+=.45*g}
      S[o]=c[0];S[o+1]=c[1];S[o+2]=c[2]}}
  },
  size(w,h){this.w=w;this.h=h;view.width=w;view.height=h;this.img=this.X2.createImageData(w,h);this.z=new Float32Array(w*h);this.c=new Float32Array(w*h*3)},
  // plain colours for the box kinds: colour, glow
  BOX:[[.27,.25,.36],[.66,.61,.72],[.92,.62,.13],[.35,1,.86,1],[.9,.68,.16],[.29,.57,.59],[.43,.37,.53],[1,.5,.14,1],[.48,.44,.58],[.86,.6,.62],[.4,.4,.4],[1,.33,.62,1],[.55,.53,.5],[.62,.41,.23],0,0,0,[.53,.39,.29],[.9,.87,.8],[1,.74,.26,1],[.7,.46,.4],[.4,.42,.5],[.6,.58,.35],[.2,.19,.24],0],
  // colour of the ground or a box; fills K with r,g,b and the glow part
  K:new Float64Array(6),
  paint(m,wall,x,y,z,nx,ny,nz,seed,near,e,t,shore){
    const K=this.K,H=this.hash,F=Math.floor,pal=e.pal,set=(c,k)=>{K[0]=c[0]*k;K[1]=c[1]*k;K[2]=c[2]*k},mx=(a,b,f,k)=>{K[0]=(a[0]+(b[0]-a[0])*f)*k;K[1]=(a[1]+(b[1]-a[1])*f)*k;K[2]=(a[2]+(b[2]-a[2])*f)*k},em=(r,g,b)=>{K[3]=r;K[4]=g;K[5]=b};K[3]=K[4]=K[5]=0;
    let u,v;if(m>=32||wall){if(Math.abs(nx)>.5&&Math.abs(nx)>=Math.abs(nz)){u=z;v=y}else if(m>=32&&Math.abs(ny)>.5){u=x;v=z}else{u=x;v=y}}else{u=x;v=z}
    const edge=(g,h)=>near&&(Math.abs(u/g-F(u/g)-.5)>.45||Math.abs(v/h-F(v/h)-.5)>.45);
    if(m===0)mx([.36,.31,.47],[.6,.53,.7],clamp((y-48)/92,0,1),.92+.16*H(F(x/32),F(z/32)));
    else if(m===1)set([.4,.36,.5],(.88+.2*H(F(u/16),F(v/16)))*(edge(16,16)?.7:1));
    else if(m===2){const a=wall?12:14,b=wall?11:14,h=H(F(u/a),F(v/b));mx([.27,.26,.4],[.38,.35,.5],h,edge(a,b)?.65:1);if(wall&&h>.9&&Math.abs(v/b-F(v/b)-.5)<.15)em(.25,.85,.78)}
    else if(m===3){set([0,0,0],0);const a=Math.sin(x*.21+t*1.1+Math.sin(z*.13+t*.6)*2)+Math.sin(z*.19-t*.8+Math.sin(x*.11)*2);if(a<-1.25)em(.45,.09,.08);else{const f=clamp((a+.3)/1.9,0,1);em(.93+.07*f,.27+.45*f,.05+.15*f)}}
    else if(m===4||m===36){const q=(u+v)/7;set(q-F(q)<.5?[.93,.7,.16]:[.17,.13,.22],1)}
    else if(m===5)set([.72,.67,.8],1);
    else if(m===6){const h=H(F(x/11),F(z/11));mx(pal[0],pal[1],clamp(H(F(x/47)+3,F(z/47)+3)*.75+h*.4,0,1),.93+.14*h)}
    else if(m===7){const a=Math.sin(x*.23+t*1.3+Math.sin(z*.17+t)*1.6)+Math.sin(z*.29-t*1.1+Math.sin(x*.13)*2);if(shore>.4&&shore<.46)set([.8,.86,.84],1);else{set(pal[4],1.1-.44*clamp((shore-.35)/.6,0,1));const k=.22+(a>1.72?.14:0);em(e.hz[1][0]*k,e.hz[1][1]*k,e.hz[1][2]*k)}}
    else if(m===8)set(pal[2],(.95+.06*Math.sin(x*.55+z*.3+Math.sin(z*.12)*2.5))*(.96+.08*H(F(x/32),F(z/32))));
    else if(m===9||m===44)set(pal?pal[3]:[.5,.44,.58],.78+.42*H(F((y+Math.sin(x*.09)*2+Math.sin(z*.11)*2)/4.2),3));
    else if(m===11)mx([.5,.36,.23],[.6,.45,.28],H(F(x/9),F(z/9)),1);
    else if(m===12)set([.8,.74,.66],(.86+.18*H(F(u/7),F(v/7)))*(edge(7,7)?.8:1));
    else if(m===10||m===46||m===47||m===50){const g=m===50?6:8,h=m===50?3.6:4.5,ro=F(v/h),q=u/g+(ro&1)*.5;set(m===50?[.9,.87,.8]:pal?pal[3]:[.5,.45,.5],(m===46?1.12:.94)*(.86+.2*H(F(q)+seed*9,ro))*(near&&(q-F(q)>.93||v/h-ro>.9)?.72:1));if(m===47&&Math.abs(ny)<.5){const f=y/12-F(y/12);if(f<.16)set([.16,.5,.55],1);else if(f<.24)set([.86,.58,.2],1)}}
    else{const b=m-32,B=this.BOX[b],h=H(F(u/6)+seed*91,F(v/6)+seed*91);
      if(b===16){mx(pal[0],pal[1],seed,1);const k=.85+.3*H(F(u/2.2)+seed*20,F(v/2.2));K[0]*=.62*k;K[1]*=.82*k;K[2]*=.5*k}
      else if(b===24)set(e.id===3?[.92,.88,.8]:pal?pal[3]:[.6,.5,.5],.95+.09*h);
      else if(b===10)set(seed>.5?[.85,.42,.16]:[.16,.4,.7],u/2.4-F(u/2.4)<.5?.84:1.1);
      else if(b===20)set(seed<.33?[.88,.24,.25]:seed<.66?[.95,.72,.22]:[.24,.42,.78],.95);
      else if(b===21)set(seed<.5?[.2,.38,.68]:seed<.8?[.84,.38,.3]:[.26,.56,.55],v/1.6-F(v/1.6)<.5?.84:1.06);
      else if(b===9)set(y/20-F(y/20)<.35?[.82,.23,.17]:[.86,.82,.86],1);
      else if(B){if(B[3]){set([.1,.1,.1],1);em(B[0],B[1],B[2])}else set(B,.9+.14*h)}else set([.5,.46,.55],1);
      if((b===6||b===24)&&Math.abs(ny)<.5){const gv=b===6?6:8,q=u/5-F(u/5),w=v/gv-F(v/gv),s=H(F(u/5)+seed*37,F(v/gv)+seed*37);if(s>.6&&q>.28&&q<.72&&w>.32&&w<.7){if(b===24&&s<.8)set([.13,.11,.2],1);else s>.8?em(1,.72,.33):em(.45,.85,.95)}}}
  },
  present(t,fx){
    const s=Gfx.scale,c=Gfx.cam,e=Gfx.env,h=Math.round(200*s*(Gfx.vh>Gfx.vw?1.3:1)),w=Math.max(48,Math.round(h*Gfx.vw/Gfx.vh));if(w!==this.w||h!==this.h)this.size(w,h);
    const ty=Math.tan(c.fov/2),tx=ty*w/h;Gfx.tan=[tx,ty];this.t=t%600;
    Gfx.lights.sort((a,b)=>b.i-a.i);const L=Gfx.lights.slice(0,4).map(l=>{const p=rel(l.p);return[p.x,p.y,p.z,l.r,l.c[0]*l.i,l.c[1]*l.i,l.c[2]*l.i]});
    this.world(w,h,tx,ty,c,e,L);for(const m of Gfx.meshes){if(m.k)this.mesh(m,w,h,tx,ty,c,e,L);m.k=0}
    // colour steps and dither, then up to the page
    const D=this.img.data,C=this.c,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],V=Gfx.veilC||e.veil,f=clamp(fx[3]*1.1,0,1),red=fx[0],dim=1-fx[2];
    if(!this.gm){this.gm=new Uint8Array(1025);for(let i=0;i<1025;i++)this.gm[i]=Math.round(Math.pow(i/1024,.88)*255)}
    for(let y=0,i=0;y<h;y++){const o=(h-1-y)*w;for(let x=0;x<w;x++,i++){const k=i*3,d=(o+x)*4,ex=(x/w-.5),ey=(y/h-.5),q=ex*ex+ey*ey,g=(1-q*.45)*dim,b=(B[(y&3)*4+(x&3)]-7.5)*.9,rk=red*clamp(q*2.4-.15,0,1);
      for(let j=0;j<3;j++){let v=C[k+j];v+=((j?.2:1)-v)*rk;v=v*g;v+=(V[j]-v)*f;v=v<=0?0:v>=1?255:this.gm[v*1024|0];v=(v+b)/14.17;D[d+j]=Math.round(v)*14.17}D[d+3]=255}}
    this.X2.putImageData(this.img,0,0);
  },
  mist(o,t){const M=Gfx.mist;if(!M[3])return;const q=t*M[3],k=1-Math.exp(-q*q),C=this.c;for(let j=0;j<3;j++)C[o+j]+=(M[j]-C[o+j])*k},
  skyAt(x,y,z,o){const S=this.sky,i=Math.min(this.SW-1,(Math.atan2(x,-z)/TAU+.5)*this.SW|0),j=Math.min(this.SH-1,(Math.asin(clamp(y,-1,1))/Math.PI+.5)*this.SH|0),k=(i+j*this.SW)*3,C=this.c;C[o]=S[k];C[o+1]=S[k+1];C[o+2]=S[k+2]},
  // light and haze for one point; n normal, p from the camera, writes to colour slot o
  shade(o,T,dx,dy,dz,nx,ny,nz,wx,wy,wz,bias,e,L){
    const K=this.K,C=this.c,s=Gfx.sun,sp=e.space;let d=nx*s[0]+ny*s[1]+nz*s[2];if(d>0&&!sp){const k=wy/s[1],i=(wx-k*s[0])&2047,j=(wz-k*s[2])&2047;if(wy+bias<Z.S[i+j*2048])d=0;else{const q=Gfx.cam.ship;if(q&&bias<4){const ax=dx*T-this.sx,ay=dy*T-this.sy,az=dz*T-this.sz,a=-(ax*s[0]+ay*s[1]+az*s[2]);if(a>0){const u=ax+s[0]*a,v=ay+s[1]*a,r=az+s[2]*a;if(u*u+v*v+r*r<11.5)d=0}}}}else if(d<0)d=0;
    const up=ny*.5+.5,low=!sp&&e.id!==3?.6+.4*clamp(wy/50,0,1):1,g=!sp&&e.id===0?Z.glow[((wx&2047)>>3)+((wz&2047)>>3)*256]/255*Math.exp(-Math.max(wy-34,0)*.035):0,f=clamp((T/Gfx.far-.28)/.69,0,1),fg=sp?0:f*f*(3-2*f),hy=clamp(dy*2.5+.3,0,1),hs=Math.pow(Math.max(dx*s[0]+dy*s[1]+dz*s[2],0),8);
    let l0=0,l1=0,l2=0;for(const q of L){const a=q[0]-dx*T,b=q[1]-dy*T,c=q[2]-dz*T,r=Math.sqrt(a*a+b*b+c*c);if(r<q[3]){const k=(1-r/q[3])*(.45+.55*Math.max((nx*a+ny*b+nz*c)/r,0));l0+=q[4]*k;l1+=q[5]*k;l2+=q[6]*k}}
    const GL=[1.7,.55,.12];let r=K[0]*((e.amb0[0]+(e.amb1[0]-e.amb0[0])*up)*low+e.sunC[0]*d+GL[0]*g+l0),G=K[1]*((e.amb0[1]+(e.amb1[1]-e.amb0[1])*up)*low+e.sunC[1]*d+GL[1]*g+l1),b=K[2]*((e.amb0[2]+(e.amb1[2]-e.amb0[2])*up)*low+e.sunC[2]*d+GL[2]*g+l2);
    const m=Math.max(r,G,b);if(m>.95){const k=.95/m;r*=k;G*=k;b*=k}r+=K[3];G+=K[4];b+=K[5];
    C[o]=r+(e.hz[0][0]+(e.hz[1][0]-e.hz[0][0])*hy+e.hz[2][0]*hs-r)*fg;C[o+1]=G+(e.hz[0][1]+(e.hz[1][1]-e.hz[0][1])*hy+e.hz[2][1]*hs-G)*fg;C[o+2]=b+(e.hz[0][2]+(e.hz[1][2]-e.hz[0][2])*hy+e.hz[2][2]*hs-b)*fg;
  },
  T:0,nx:0,ny:0,nz:0,m:0,seed:0,
  // walk the grid, march the ground, test the boxes, as the shader does
  trace(ox,oy,oz,dx,dy,dz,t,far){
    const H=Z.H,cells=Z.cells,E=Z.ent,top=Z.top+.5;if(Math.abs(dx)<1e-7)dx=1e-7;if(Math.abs(dy)<1e-7)dy=1e-7;if(Math.abs(dz)<1e-7)dz=1e-7;
    const ix=1/dx,iy=1/dy,iz=1/dz,sx=dx>0?1:-1,sz=dz>0?1:-1;let cx=Math.floor((ox+dx*t)/16),cz=Math.floor((oz+dz*t)/16),tx=((cx+(sx>0?1:0))*16-ox)*ix,tz=((cz+(sz>0?1:0))*16-oz)*iz;const ax=Math.abs(16*ix),az=Math.abs(16*iz);
    for(let g=0;g<170;g++){
      if(t>far)return false;const wx=cx&127,wz=cz&127,c=(wx+wz*128)*4,t1=tx<tz?tx:tz,ya=oy+dy*t,yb=oy+dy*t1,lo=ya<yb?ya:yb;let best=1e9;
      if(lo<cells[c+3]){const fx=(cx-wx)*16-ox,fz=(cz-wz)*16-oz;
        for(let k=cells[c]*8,end=k+cells[c+1]*8;k<end;k+=8){let a=(E[k]+fx)*ix,b=(E[k+4]+fx)*ix,q;if(a>b){q=a;a=b;b=q}let a1=(E[k+1]-oy)*iy,b1=(E[k+5]-oy)*iy;if(a1>b1){q=a1;a1=b1;b1=q}let a2=(E[k+2]+fz)*iz,b2=(E[k+6]+fz)*iz;if(a2>b2){q=a2;a2=b2;b2=q}
          const ta=a>a1?(a>a2?a:a2):(a1>a2?a1:a2),tb=b<b1?(b<b2?b:b2):(b1<b2?b1:b2);if(ta<tb&&ta>=t-.01&&ta<best&&ta<=t1+.01){best=ta;this.m=(E[k+3]|0)+32;this.seed=E[k+7];this.nx=this.ny=this.nz=0;if(ta===a)this.nx=-sx;else if(ta===a1)this.ny=dy>0?-1:1;else this.nz=-sz}}}
      if(lo<cells[c+2]){const end=t1<best?t1:best,n=Math.max(1,Math.min(8,Math.ceil((end-t)/(2+t*.012)))),dt=(end-t)/n;let p=t;
        for(let k=0;k<=n;k++){const q=t+dt*k;if(oy+dy*q<H[((ox+dx*q)/2&1023)+((oz+dz*q)/2&1023)*1024]){let a=p,b=q;for(let i=0;i<4;i++){const m=(a+b)/2;if(oy+dy*m<height(ox+dx*m,oz+dz*m))b=m;else a=m}const x=ox+dx*b,z=oz+dz*b;let nx=height(x-1,z)-height(x+1,z),nz=height(x,z-1)-height(x,z+1);const l=1/Math.sqrt(nx*nx+4+nz*nz);this.nx=nx*l;this.ny=2*l;this.nz=nz*l;this.T=b;this.m=Z.M[(x/2&1023)+(z/2&1023)*1024];this.seed=0;return true}p=q}}
      if(best<1e8){this.T=best;return true}if(dy>0&&yb>top)return false;t=t1;if(tx<tz){tx+=ax;cx+=sx}else{tz+=az;cz+=sz}}
    return false},
  world(w,h,tx,ty,c,e,L){
    const zb=this.z,C=this.c,ox=mod(c.p.x,W),oy=c.p.y,oz=mod(c.p.z,W),R=c.r,U=c.u,F=c.f,far=Gfx.far,top=Z.top+.5,clip=c.clip||999;const q=c.ship?rel(c.ship):V(0,1e5,0);this.sx=q.x;this.sy=q.y;this.sz=q.z;
    for(let y=0,i=0;y<h;y++){const vy=((y+.5)/h*2-1)*ty;for(let x=0;x<w;x++,i++){const vx=((x+.5)/w*2-1)*tx;let dx=F.x+R.x*vx+U.x*vy,dy=F.y+R.y*vx+U.y*vy,dz=F.z+R.z*vx+U.z*vy;const zc=1/Math.sqrt(dx*dx+dy*dy+dz*dz),o=i*3;dx*=zc;dy*=zc;dz*=zc;let t=0,hit=false;
      if(!e.space){if(clip<oy&&dy<0)t=(clip-oy)/dy;else if(oy>top)t=dy<-.001?(top-oy)/dy:1e9;if(t<far)hit=this.trace(ox,oy,oz,dx,dy,dz,t,far)}
      if(!hit){zb[i]=1e9;this.skyAt(dx,dy,dz,o);const A=Gfx.air,ak=A[3]*(e.space?1:clamp((dy-.05)/.65,0,1));if(ak)for(let j=0;j<3;j++)C[o+j]+=(A[j]-C[o+j])*ak;if(e.space)this.mist(o,600);else{let f=clamp((.22-dy)/.25,0,1);f=f*f*(3-2*f)*(dy<0?1:.92);const hy=clamp(dy*2.5+.3,0,1);for(let j=0;j<3;j++)C[o+j]+=(e.hz[0][j]+(e.hz[1][j]-e.hz[0][j])*hy-C[o+j])*f;this.mist(o,600)}continue}
      const T=this.T;zb[i]=T*zc;if(T<=t+.02&&t>0&&clip<900){C[o]=.09;C[o+1]=.06;C[o+2]=.14;continue}
      const nx=this.nx,ny=this.ny,nz=this.nz,X=ox+dx*T,Y=oy+dy*T,z=oz+dz*T,wall=ny<.55;let m=this.m;if(m===4&&wall)m=2;if(wall&&(m===6||m===8||m===11||m===12||m===7&&e.id===3))m=9;
      this.paint(m,wall,X,Y,z,nx,ny,nz,this.seed,T<200,e,this.t,m===7?Z.glow[((X&2047)>>3)+((z&2047)>>3)*256]/255:0);this.shade(o,T,dx,dy,dz,nx,ny,nz,X+nx*.9,Y+ny*.9,z+nz*.9,m<32?2.6:1.1,e,L);this.mist(o,T)}}
  },
  mesh(m,w,h,tx,ty,c,e,L){
    const v=m.v,N=m.n,I=m.inst,zb=this.z,C=this.c,R=c.r,U=c.u,F=c.f,K=this.K,P=this.P&&this.P.length>=N*3?this.P:this.P=new Float32Array(Math.max(N*3,9000)),s=Gfx.sun,ox=mod(c.p.x,W),oy=c.p.y,oz=mod(c.p.z,W),bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    if(m.rad===undefined){let r=0;for(let i=0;i<N;i++)r=Math.max(r,Math.hypot(v[i*10],v[i*10+1],v[i*10+2]));m.rad=r}
    for(let q=0;q<m.k;q++){const a=q*INST,px=I[a+3],py=I[a+7],pz=I[a+11],big=m.rad*Math.max(Math.hypot(I[a],I[a+4],I[a+8]),Math.hypot(I[a+1],I[a+5],I[a+9]),Math.hypot(I[a+2],I[a+6],I[a+10])),dF=F.x*px+F.y*py+F.z*pz;if(dF<-big)continue;const near=Math.max(dF-big,.4);if(Math.abs(R.x*px+R.y*py+R.z*pz)-big>(dF+big)*tx*1.05||Math.abs(U.x*px+U.y*py+U.z*pz)-big>(dF+big)*ty*1.05||big/near*h/ty<.7)continue;
      const al=I[a+15],glow=I[a+16],wh=I[a+17],sp=I[a+18];if(al<=.03)continue;
      for(let i=0;i<N;i++){const j=i*10,x=v[j],y=v[j+1],z=v[j+2],X=I[a]*x+I[a+1]*y+I[a+2]*z+px,Y=I[a+4]*x+I[a+5]*y+I[a+6]*z+py,Zz=I[a+8]*x+I[a+9]*y+I[a+10]*z+pz;P[i*3]=R.x*X+R.y*Y+R.z*Zz;P[i*3+1]=U.x*X+U.y*Y+U.z*Zz;P[i*3+2]=F.x*X+F.y*Y+F.z*Zz}
      for(let i=0;i<N;i+=3){const d0=P[i*3+2],d1=P[i*3+5],d2=P[i*3+8];if(d0<.4||d1<.4||d2<.4)continue;
        const x0=(P[i*3]/d0/tx*.5+.5)*w,y0=(P[i*3+1]/d0/ty*.5+.5)*h,x1=(P[i*3+3]/d1/tx*.5+.5)*w,y1=(P[i*3+4]/d1/ty*.5+.5)*h,x2=(P[i*3+6]/d2/tx*.5+.5)*w,y2=(P[i*3+7]/d2/ty*.5+.5)*h;
        const X0=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),X1=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5)),Y0=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),Y1=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));if(X0>X1||Y0>Y1)continue;
        const A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(A)<1e-6)continue;const iA=1/A,w0=1/d0,w1=1/d1,w2=1/d2;let col=null;
        for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const fx=x+.5,fy=y+.5,b1=((fx-x0)*(y2-y0)-(x2-x0)*(fy-y0))*iA,b2=((x1-x0)*(fy-y0)-(fx-x0)*(y1-y0))*iA,b0=1-b1-b2;if(b0<0||b1<0||b2<0)continue;const d=1/(b0*w0+b1*w1+b2*w2),k=x+y*w;if(d>=zb[k])continue;if(al<1&&al<(bay[(y&3)*4+(x&3)]+.5)/16)continue;
          const o=k*3;if(!col){ // one colour for the whole flat face
            const j=i*10,nx0=v[j+3],ny0=v[j+4],nz0=v[j+5];let nx=I[a]*nx0+I[a+1]*ny0+I[a+2]*nz0,ny=I[a+4]*nx0+I[a+5]*ny0+I[a+6]*nz0,nz=I[a+8]*nx0+I[a+9]*ny0+I[a+10]*nz0;const l=1/(Math.hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l;const r=v[j+6]*I[a+12],g=v[j+7]*I[a+13],b=v[j+8]*I[a+14],em=clamp(Math.max(v[j+9],0)+glow,0,1);
            if(sp>.5){const u=Math.max(nx*s[0]+ny*s[1]+nz*s[2],0);col=[r,g,b].map((q,n)=>{const lit=q*(e.amb0[n]*1.25+e.sunC[n]*u);return lit+(q-lit)*em})}
            else{const cx=px+I[a]*v[j]+I[a+1]*v[j+1]+I[a+2]*v[j+2],cy=py+I[a+4]*v[j]+I[a+5]*v[j+1]+I[a+6]*v[j+2],cz=pz+I[a+8]*v[j]+I[a+9]*v[j+1]+I[a+10]*v[j+2],T=Math.hypot(cx,cy,cz)||1;K[0]=r;K[1]=g;K[2]=b;K[3]=K[4]=K[5]=0;this.shade(o,T,cx/T,cy/T,cz/T,nx,ny,nz,ox+cx+nx*.4,oy+cy+ny*.4,oz+cz+nz*.4,4,e,L);col=[C[o]+(r*1.15-C[o])*em,C[o+1]+(g*1.15-C[o+1])*em,C[o+2]+(b*1.15-C[o+2])*em]}
            const tt=Math.hypot(px,py,pz),A=Gfx.air,M=Gfx.mist,ak=sp>.5?A[3]*.75*clamp((tt-90)/710,0,1):0,mk=1-Math.exp(-tt*tt*M[3]*M[3]);for(let n=0;n<3;n++){col[n]+=(1-col[n])*wh;col[n]+=(A[n]-col[n])*ak;col[n]+=(M[n]-col[n])*mk}}
          zb[k]=d;C[o]=col[0];C[o+1]=col[1];C[o+2]=col[2]}}}
  }
};
