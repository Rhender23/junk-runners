const view=document.getElementById('view'),hud=document.getElementById('hud');
// ask for WebGL 2 a few ways, plainest last; some browsers turn down the first
const goSoft=()=>{location.hash='soft';location.reload()};
const gl=(()=>{if(/soft/.test(location.hash))return null;for(const o of[{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'},{antialias:false,alpha:false,depth:false},undefined])try{const g=view.getContext('webgl2',o);if(g&&!g.isContextLost())return g}catch(e){}return null})();
const X=hud.getContext('2d');
const hex=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255];
const INST=20,MAXI=420;
const Gfx={meshes:[],w:0,h:0,scale:1,cam:{p:V(),r:V(1),u:V(0,1),f:V(0,0,-1)},lights:[],far:900,mist:[0,0,0,0],air:[0,0,0,0]};
function program(vs,fs){
  const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}
  return{p,u};
}
function texture(unit,ifmt,w,h,fmt,type,data,filter,wrapS=gl.REPEAT,wrapT=gl.REPEAT){
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,wrapS],[gl.TEXTURE_WRAP_T,wrapT]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  return t;
}
function mesh(b){
  if(Soft.on){const m={n:b.v.length/10,v:new Float32Array(b.v),inst:new Float32Array(INST*MAXI),k:0};Gfx.meshes.push(m);return m}
  const m={n:b.v.length/10,inst:new Float32Array(INST*MAXI),k:0,vao:gl.createVertexArray(),ib:gl.createBuffer()};
  gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.v),gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,4,24]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,40,o)});
  gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,m.inst.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<5;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(3+i,1)}
  gl.bindVertexArray(null);Gfx.meshes.push(m);return m;
}
// queue one copy of a mesh; the position is relative to the camera already
function put(m,p,b,sx,sy,sz,o){
  if(m.k>=MAXI)return;const a=m.inst;let i=m.k++*INST;
  a[i]=b.r.x*sx;a[i+1]=b.u.x*sy;a[i+2]=-b.f.x*sz;a[i+3]=p.x;a[i+4]=b.r.y*sx;a[i+5]=b.u.y*sy;a[i+6]=-b.f.y*sz;a[i+7]=p.y;a[i+8]=b.r.z*sx;a[i+9]=b.u.z*sy;a[i+10]=-b.f.z*sz;a[i+11]=p.z;
  const c=o&&o.c;a[i+12]=c?c[0]:1;a[i+13]=c?c[1]:1;a[i+14]=c?c[2]:1;a[i+15]=o&&o.a!==undefined?o.a:1.1;a[i+16]=o&&o.e||0;a[i+17]=o&&o.w||0;a[i+18]=o&&o.s||0;
}
const rel=q=>{const c=Gfx.cam.p;return V(wd(q.x-c.x),q.y-c.y,wd(q.z-c.z))};
function draw(m,q,b,s=1,o){const p=rel(q);if(p.x*p.x+p.y*p.y+p.z*p.z>(Gfx.far+80)**2)return;put(m,p,b,s,s,s,o)}
function glInit(){
  Gfx.world=program(VS_QUAD,FS_WORLD);Gfx.mesh=program(VS_MESH,FS_MESH);Gfx.post=program(VS_QUAD,FS_POST);Gfx.copy=program(VS_QUAD,FS_COPY);Gfx.quad=gl.createVertexArray();
  // the sky is painted once
  const SW=2048,SH=1024,t=texture(6,gl.RGBA8,SW,SH,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR,gl.REPEAT,gl.CLAMP_TO_EDGE);
  Gfx.sk=program(VS_QUAD,FS_SKY);Gfx.skF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,Gfx.skF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
}
// each world's light, air and colours
const ENV={
  ffl1:{cloud:[0.5, 0.37, 0.6],air:[0.24, 0.11, 0.36],id:0,far:900,mode:0,veil:[.34,.16,.44],amb0:[.20,.13,.30],amb1:[.42,.33,.58],sunC:[1,.86,.70],hz:[[.30,.13,.36],[.16,.08,.27],[.42,.2,.12]],ruin:1},
  safari:{cloud:[.90,.84,.72],air:[0.3, 0.52, 0.74],id:1,far:980,mode:1,sky:[[.18,.47,.78],[.98,.80,.50],[1,.95,.86]],veil:[.95,.82,.58],amb0:[.30,.24,.20],amb1:[.44,.50,.52],sunC:[.95,.82,.58],hz:[[.93,.77,.50],[.62,.74,.74],[.3,.2,.05]],pal:[[.80,.66,.28],[.46,.60,.22],[.86,.70,.44],[.72,.42,.26],[.16,.48,.52]]},
  desert:{cloud:[.92,.70,.52],air:[0.56, 0.34, 0.46],id:2,far:1000,mode:1,sky:[[.24,.30,.56],[1,.60,.34],[1,.74,.56]],veil:[1,.66,.40],amb0:[.34,.20,.26],amb1:[.42,.36,.50],sunC:[1.05,.74,.44],hz:[[.98,.60,.38],[.70,.45,.50],[.35,.2,.02]],pal:[[.4,.5,.3],[.5,.5,.3],[.95,.68,.40],[.80,.55,.38],[.2,.5,.6]],ruin:.8},
  coast:{cloud:[.80,.87,.93],air:[0.16, 0.44, 0.84],id:3,far:1050,mode:1,sky:[[.10,.38,.80],[.66,.88,.96],[1,1,1]],veil:[.80,.93,.98],amb0:[.30,.32,.42],amb1:[.44,.52,.64],sunC:[.92,.84,.66],hz:[[.68,.86,.93],[.40,.68,.90],[.25,.2,.1]],pal:[[.42,.66,.30],[.28,.54,.30],[.96,.86,.64],[.78,.68,.58],[.08,.55,.66]]},
  space:{id:0,far:1500,mode:0,space:1,sun:[.52,.5,.38],veil:[.2,.1,.3],amb0:[.27,.22,.36],amb1:[.36,.31,.46],sunC:[1,.88,.74],hz:[[.1,.05,.15],[.1,.05,.15],[0,0,0]],ruin:1}};
function setEnv(kind){
  const e=Gfx.env=ENV[kind],s=e.sun||Z.sun,l=Math.hypot(...s),k=Gfx.sk;Gfx.sun=s.map(a=>a/l);Gfx.far=e.far;if(Soft.on)return Soft.env(e,Gfx.sun);
  if(Z.tex)Z.tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  gl.bindFramebuffer(gl.FRAMEBUFFER,Gfx.skF);gl.viewport(0,0,2048,1024);gl.useProgram(k.p);gl.uniform2f(k.u.uRes,2048,1024);gl.uniform3fv(k.u.uSun,s);gl.uniform1i(k.u.uMode,e.mode);if(e.sky)[k.u.uA,k.u.uB,k.u.uC].forEach((u,i)=>gl.uniform3fv(u,e.sky[i]));
  gl.bindVertexArray(Gfx.quad);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,3);
}
function glZone(Z){
  if(Soft.on)return;
  const T=Z.tex=[];T[0]=texture(0,gl.R16F,HN,HN,gl.RED,gl.FLOAT,Z.H,gl.LINEAR);T[1]=texture(1,gl.R8UI,HN,HN,gl.RED_INTEGER,gl.UNSIGNED_BYTE,Z.M,gl.NEAREST);
  T[2]=texture(2,gl.RGBA32F,CN,CN,gl.RGBA,gl.FLOAT,Z.cells,gl.NEAREST);T[3]=texture(3,gl.RGBA32F,1024,Z.rows,gl.RGBA,gl.FLOAT,Z.ent,gl.NEAREST);
  T[4]=texture(4,gl.R16F,2048,2048,gl.RED,gl.FLOAT,Z.S,gl.NEAREST);T[5]=texture(5,gl.R8,256,256,gl.RED,gl.UNSIGNED_BYTE,Z.glow,gl.LINEAR);
  Z.S=null;rebind();
}
function rebind(){if(Z&&Z.tex)Z.tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)})}
// hide or restore one box everywhere it is stored
function boxShow(id,on){
  Z.saved=Z.saved||{};if(!Soft.on)gl.activeTexture(gl.TEXTURE3);if(!Soft.on)gl.bindTexture(gl.TEXTURE_2D,Z.tex[3]);
  for(const e of Z.places[id]){const k=e*8;if(!on){Z.saved[e]=Z.ent.slice(k,k+8);Z.ent[k+1]=-900;Z.ent[k+5]=-901}else if(Z.saved[e])Z.ent.set(Z.saved[e],k);if(!Soft.on)gl.texSubImage2D(gl.TEXTURE_2D,0,(e&511)*2,e>>9,2,1,gl.RGBA,gl.FLOAT,Z.ent.subarray(k,k+8))}
}
function targets(w,h){
  if(Gfx.fb){gl.deleteFramebuffer(Gfx.fb);gl.deleteFramebuffer(Gfx.fb2);gl.deleteTexture(Gfx.ct);gl.deleteTexture(Gfx.ct2);gl.deleteRenderbuffer(Gfx.db)}
  Gfx.w=w;Gfx.h=h;Gfx.fb=gl.createFramebuffer();Gfx.fb2=gl.createFramebuffer();
  Gfx.ct=texture(7,gl.RGBA8,w,h,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR,gl.CLAMP_TO_EDGE,gl.CLAMP_TO_EDGE);
  Gfx.db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,Gfx.db);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,Gfx.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,Gfx.ct,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,Gfx.db);
  Gfx.ct2=texture(8,gl.RGBA8,w,h,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.NEAREST,gl.CLAMP_TO_EDGE,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,Gfx.fb2);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,Gfx.ct2,0);
}
function resize(){
  const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,1.5);
  if(!Soft.on){view.width=Math.round(w*Math.min(k,1.25));view.height=Math.round(h*Math.min(k,1.25))}hud.width=Math.round(w*k);hud.height=Math.round(h*k);
  Gfx.hk=k;Gfx.vw=w;Gfx.vh=h;Gfx.dirty=true;
}
function present(t,fx){
  if(Soft.on)return Soft.present(t,fx);
  // about 340 lines, fewer when the frame rate drops
  const s=Gfx.scale,H=Math.round(340*s*(Gfx.vh>Gfx.vw?1.25:1)/4)*4,Wd=Math.max(64,Math.round(H*Gfx.vw/Gfx.vh/4)*4);
  if(Gfx.dirty||H!==Gfx.h||Wd!==Gfx.w){targets(Wd,H);Gfx.dirty=false}
  const e=Gfx.env,c=Gfx.cam,ty=Math.tan(c.fov/2),tx=ty*Wd/H,n=.4,f=7000,A=(f+n)/(f-n),B=-2*f*n/(f-n);Gfx.tan=[tx,ty];
  const cm=[mod(c.p.x,W),c.p.y,mod(c.p.z,W)],lp=new Float32Array(16),lc=new Float32Array(12);
  Gfx.lights.sort((a,b)=>b.i-a.i).slice(0,4).forEach((l,i)=>{const p=rel(l.p);lp.set([p.x,p.y,p.z,l.r],i*4);lc.set(l.c.map(q=>q*l.i),i*3)});
  gl.bindFramebuffer(gl.FRAMEBUFFER,Gfx.fb);gl.viewport(0,0,Wd,H);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
  for(const P of[Gfx.world,Gfx.mesh]){
    const u=P.u;gl.useProgram(P.p);
    gl.uniform3fv(u.uCam,cm);gl.uniform3fv(u.uSun,Gfx.sun);gl.uniform1f(u.uTime,t%600);gl.uniform1f(u.uFar,e.space?1e7:Gfx.far);gl.uniform1i(u.uZone,e.id);gl.uniform1f(u.uSpace,e.space||0);gl.uniform3fv(u.uAmb0,e.amb0);gl.uniform3fv(u.uAmb1,e.amb1);gl.uniform3fv(u.uSunC,e.sunC);gl.uniform3fv(u.uHz0,e.hz[0]);gl.uniform3fv(u.uHz1,e.hz[1]);gl.uniform3fv(u.uHzS,e.hz[2]);
    gl.uniform4fv(u.uMist,Gfx.mist);gl.uniform4fv(u.uAir,Gfx.air);gl.uniform1i(u.uShadow,4);gl.uniform1i(u.uGlow,5);gl.uniform1i(u.uSky,6);gl.uniform4fv(u.uLp,lp);gl.uniform3fv(u.uLc,lc);
    const sp=c.ship?rel(c.ship):V(0,1e5,0);gl.uniform4f(u.uShip,sp.x,sp.y,sp.z,3.4);
    gl.uniform3f(u.uR,c.r.x,c.r.y,c.r.z);gl.uniform3f(u.uU,c.u.x,c.u.y,c.u.z);gl.uniform3f(u.uF,c.f.x,c.f.y,c.f.z);gl.uniform2f(u.uTan,tx,ty);gl.uniform2f(u.uZ,A,B);
    if(P===Gfx.world){
      gl.uniform2f(u.uRes,Wd,H);gl.uniform1f(u.uClip,c.clip||999);gl.uniform1f(u.uTop,Z.top+.5);if(e.pal)[u.uPa,u.uPb,u.uPc,u.uPd,u.uPe].forEach((q,i)=>gl.uniform3fv(q,e.pal[i]));gl.uniform1i(u.uH,0);gl.uniform1i(u.uM,1);gl.uniform1i(u.uCells,2);gl.uniform1i(u.uBox,3);
      gl.bindVertexArray(Gfx.quad);gl.drawArrays(gl.TRIANGLES,0,3);
    }else for(const m of Gfx.meshes)if(m.k){gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.inst,0,m.k*INST);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.k)}
  }
  for(const m of Gfx.meshes)m.k=0;
  gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,Gfx.fb2);gl.useProgram(Gfx.post.p);gl.uniform1i(Gfx.post.u.uTex,7);gl.uniform2f(Gfx.post.u.uRes,Wd,H);gl.uniform4fv(Gfx.post.u.uFx,fx);gl.uniform3fv(Gfx.post.u.uVeil,Gfx.veilC||e.veil);gl.bindVertexArray(Gfx.quad);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,view.width,view.height);gl.useProgram(Gfx.copy.p);gl.uniform1i(Gfx.copy.u.uTex,8);gl.uniform2f(Gfx.copy.u.uRes,view.width,view.height);gl.drawArrays(gl.TRIANGLES,0,3);
}
// world point to css pixels; null when behind the camera
function project(q){const c=Gfx.cam,p=rel(q),d=dot(c.f,p);if(d<.5||!Gfx.tan)return null;return{x:(dot(c.r,p)/d/Gfx.tan[0]*.5+.5)*Gfx.vw,y:(.5-dot(c.u,p)/d/Gfx.tan[1]*.5)*Gfx.vh,d}}
