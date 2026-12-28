// ===================== GRAPHICS: raw WebGL 2, three drawing methods, one shared picture format =====================
const METHODS=['TRACED','TRACED, SAFE','PLAIN'];
const REF='%%REF%%';
const X={gl:null,prog:{},method:-1,w:0,h:0,q:1,par:null,far:3000,log:''};
function initGL(cv){
  const gl=X.gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});
  if(!gl)throw new Error('This browser did not give the game a WebGL 2 picture. Update the browser or turn on hardware graphics.');
  X.par=gl.getExtension('KHR_parallel_shader_compile');X.vao0=gl.createVertexArray();
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();showError('The graphics chip dropped the picture. Reload the page to carry on; your rivets are saved.')});
}
function startProg(name,vs,fs){ // begin compiling; link errors surface in progReady
  if(X.prog[name])return;const gl=X.gl,p=gl.createProgram(),sh=[];
  for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o);sh.push(o)}
  gl.linkProgram(p);X.prog[name]={p,sh,name,u:null};
}
function progReady(name){
  const gl=X.gl,o=X.prog[name];if(!o)return false;if(o.u)return true;
  if(X.par&&!gl.getProgramParameter(o.p,X.par.COMPLETION_STATUS_KHR))return false;
  if(!gl.getProgramParameter(o.p,gl.LINK_STATUS)){const m=o.sh.map(s=>gl.getShaderInfoLog(s)).join('\n')+'\n'+gl.getProgramInfoLog(o.p);o.bad=1;throw new Error('Shader "'+name+'" failed: '+m)}
  o.u={};const n=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(o.p,i),k=a.name.replace('[0]','');o.u[k]={l:gl.getUniformLocation(o.p,a.name),t:a.type}}
  return true;
}
const BASE=[['shade',VS_FULL,FS_RUST_SHADE],['space',VS_FULL,FS_SPACE],['model',VS_MODEL,FS_MODEL],['part',VS_PART,FS_PART],['post',VS_FULL,FS_POST]];
const METHOD_PROGS=[[['traceA',VS_FULL,FS_TRACE(false)]],[['traceB',VS_FULL,FS_TRACE(true)]],[['pground',VS_PLAIN_GROUND,FS_PLAIN_GROUND],['pshape',VS_PLAIN_SHAPE,FS_PLAIN_SHAPE]]];
function use(name,set){
  const gl=X.gl,o=X.prog[name];gl.useProgram(o.p);X.cur=o;if(set)uni(set);return o;
}
function uni(set){const gl=X.gl,u=X.cur.u;for(const k in set){const a=u[k],v=set[k];if(!a)continue;
  switch(a.t){case gl.FLOAT:gl.uniform1f(a.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(a.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(a.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(a.l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(a.l,false,v);break;default:gl.uniform1i(a.l,v)}}}
function tex(unit,t){const gl=X.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)}
function mkTex(ifmt,w,h,fmt,type,linear,data=null,clampEdge){
  const gl=X.gl,t=gl.createTexture();tex(7,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);
  const f=linear?gl.LINEAR:gl.NEAREST,r=clampEdge?gl.CLAMP_TO_EDGE:gl.REPEAT;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);return t;
}
function mkTargets(w,h){
  const gl=X.gl,t={w,h},c=()=>mkTex(gl.RGBA8,w,h,gl.RGBA,gl.UNSIGNED_BYTE,false,null,true);
  t.g0=c();t.g1=c();t.col=c();t.dep=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,t.dep);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
  t.fg=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,t.fg);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.g0,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,t.g1,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,t.dep);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
  t.fc=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,t.fc);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.col,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,t.dep);
  const s=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(s!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Picture buffer refused, code '+s);
  return t;
}
function freeTargets(t){const gl=X.gl;for(const k of['g0','g1','col'])gl.deleteTexture(t[k]);gl.deleteRenderbuffer(t.dep);gl.deleteFramebuffer(t.fg);gl.deleteFramebuffer(t.fc)}

// ---- planet upload, in strips over many frames
function* uploadPlanet(W){
  const gl=X.gl,N=1024,t=W.tex={};
  t.h=mkTex(gl.R16F,N,N,gl.RED,gl.FLOAT,true);t.hp=mkTex(gl.RGBA8,N,N,gl.RGBA,gl.UNSIGNED_BYTE,false);t.info=mkTex(gl.RGBA8,N,N,gl.RGBA,gl.UNSIGNED_BYTE,true);
  const hp=new Uint8Array(N*64*4);
  for(let y=0;y<N;y+=64){
    for(let i=0;i<N*64;i++){const v=max(0,W.H[y*N+i])*256|0;hp[i*4]=v>>8;hp[i*4+1]=v&255;hp[i*4+3]=255}
    tex(7,t.h);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,N,64,gl.RED,gl.FLOAT,W.H.subarray(y*N,(y+64)*N));
    tex(7,t.hp);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,N,64,gl.RGBA,gl.UNSIGNED_BYTE,hp);
    tex(7,t.info);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,N,64,gl.RGBA,gl.UNSIGNED_BYTE,W.info.subarray(y*N*4,(y+64)*N*4));
    yield;
  }
  const rows=Math.ceil(W.n/256),s=new Float32Array(rows*512*4);s.set(W.shapes);
  t.shapes=mkTex(gl.RGBA32F,512,rows,gl.RGBA,gl.FLOAT,false,s);t.cells=mkTex(gl.RGBA32F,128,128,gl.RGBA,gl.FLOAT,false,W.cells);
  t.list=mkTex(gl.R16UI,256,W.list.length/256,gl.RED_INTEGER,gl.UNSIGNED_SHORT,false,W.list);
}
function pushShape(W,i){const gl=X.gl;W.plainDirty=1;if(!W.tex)return;tex(7,W.tex.shapes);gl.texSubImage2D(gl.TEXTURE_2D,0,(i&255)*2,i>>8,2,1,gl.RGBA,gl.FLOAT,W.shapes.subarray(i*8,i*8+8))}

// ---- plain method geometry
function plainGeo(){
  const gl=X.gl,P=X.plain={kinds:[]};
  const grid=n=>{const v=new Float32Array((n+1)*(n+1)*2),ix=new Uint32Array(n*n*6);let k=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){v[k++]=i-n/2;v[k++]=j-n/2}k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.set([a,a+1,a+n+1,a+1,a+n+2,a+n+1],k);k+=6}
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return{vao,n:ix.length}};
  P.near=grid(192);P.far=grid(248);
  const tri=[[],[],[],[]],T3=(o,a,b,c,na,nb,nc)=>{o.push(...a,...(na),...b,...(nb||na),...c,...(nc||na))};
  const cube=tri[0];for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const n=[0,0,0];n[ax]=s;const c=(u,v)=>{const p=[0,0,0];p[ax]=s;p[(ax+1)%3]=u;p[(ax+2)%3]=v;p[1]=p[1]*.5+.5;return p};T3(cube,c(-1,-1),c(1,-1),c(1,1),n);T3(cube,c(-1,-1),c(1,1),c(-1,1),n)}
  const S=12;for(let i=0;i<S;i++){const a=i/S*TAU,b=(i+1)/S*TAU,A=[cos(a),sin(a)],B=[cos(b),sin(b)];
    const c=tri[1];T3(c,[A[0],0,A[1]],[B[0],0,B[1]],[B[0],1,B[1]],[A[0],0,A[1]],[B[0],0,B[1]],[B[0],0,B[1]]);T3(c,[A[0],0,A[1]],[B[0],1,B[1]],[A[0],1,A[1]],[A[0],0,A[1]],[B[0],0,B[1]],[A[0],0,A[1]]);T3(c,[0,1,0],[A[0],1,A[1]],[B[0],1,B[1]],[0,1,0]);
    for(let j=0;j<4;j++){const e=j/4*PI/2,f=(j+1)/4*PI/2,p=(q,g)=>[q[0]*cos(g),sin(g),q[1]*cos(g)],a1=p(A,e),b1=p(B,e),b2=p(B,f),a2=p(A,f);T3(tri[2],a1,b1,b2,a1,b1,b2);T3(tri[2],a1,b2,a2,a1,b2,a2)}
    const l=tri[3],q=(e,z)=>[e[0],e[1],z];T3(l,q(A,-1),q(B,-1),q(B,1),q(A,0),q(B,0),q(B,0));T3(l,q(A,-1),q(B,1),q(A,1),q(A,0),q(B,0),q(A,0));for(const z of[-1,1])T3(l,[0,0,z],q(A,z),q(B,z),[0,0,z])}
  for(const t of tri){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(t),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
    const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);[[2,4,0],[3,4,16],[4,1,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o);gl.vertexAttribDivisor(l,1)});P.kinds.push({vao,ib,n:t.length/6,c:0})}
  gl.bindVertexArray(null);
}
const KMAP=[0,1,2,1,3,0];
function plainInstances(W,cam){
  const P=X.plain,cx=floor(cam[0]/96),cz=floor(cam[2]/96),key=cx+','+cz;if(P.key===key&&!W.plainDirty)return;P.key=key;W.plainDirty=0;
  const out=[[],[],[],[]],R=2300;
  for(let i=0;i<W.n;i++){const o=i*8,s=W.shapes,k=s[o+3]&7;if(k==7)continue;const dx=abs(wrapD(s[o]-cam[0])),dz=abs(wrapD(s[o+2]-cam[2])),d=max(dx,dz);if(d>R||(d>1300&&s[o+5]<14))continue;const a=out[KMAP[k]];for(let j=0;j<8;j++)a.push(s[o+j]);a.push((i*0.61803)%1)}
  const gl=X.gl;P.kinds.forEach((K,i)=>{K.c=out[i].length/9;gl.bindBuffer(gl.ARRAY_BUFFER,K.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out[i]),gl.DYNAMIC_DRAW)});
}
// ---- one picture of the world into target t. cam: {p,r,u,f,tan}
function camUni(cam,time,danger){return{uCam:cam.p,uR:cam.r,uU:cam.u,uF:cam.f,uTan:cam.tan,uTime:time,uDanger:danger}}
const dirOf=(az,el)=>[sin(az)*cos(el),sin(el),cos(az)*cos(el)];
const SUN=dirOf(RUSTMAW.sunAz,RUSTMAW.sunEl),GIANT=dirOf(RUSTMAW.giantAz,RUSTMAW.giantEl);
function full(){const gl=X.gl;gl.bindVertexArray(X.vao0);gl.drawArrays(gl.TRIANGLES,0,3)}
function drawWorld(t,W,cam,method,time,danger,cloud,pulse){
  const gl=X.gl,cu=camUni(cam,time,danger);gl.viewport(0,0,t.w,t.h);gl.bindFramebuffer(gl.FRAMEBUFFER,t.fg);gl.disable(gl.BLEND);
  if(method<2){gl.disable(gl.DEPTH_TEST);use(method?'traceB':'traceA',cu);uni({uH:0,uCells:1,uShapes:2,uList:3,uFar:X.far});tex(0,method?W.tex.hp:W.tex.h);tex(1,W.tex.cells);tex(2,W.tex.shapes);tex(3,W.tex.list);full()}
  else{
    if(!X.plain)plainGeo();plainInstances(W,cam.p);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);
    gl.clearBufferfv(gl.COLOR,0,[1,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[.5,.5,0,0]);gl.clearBufferfv(gl.DEPTH,0,[1]);
    use('pground',cu);uni({uH:0,uStep:6,uDrop:0});tex(0,W.tex.hp);gl.bindVertexArray(X.plain.near.vao);gl.drawElements(gl.TRIANGLES,X.plain.near.n,gl.UNSIGNED_INT,0);
    uni({uStep:24,uDrop:1.5});gl.bindVertexArray(X.plain.far.vao);gl.drawElements(gl.TRIANGLES,X.plain.far.n,gl.UNSIGNED_INT,0);
    use('pshape',cu);for(const K of X.plain.kinds)if(K.c){gl.bindVertexArray(K.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,K.n,K.c)}
    gl.disable(gl.DEPTH_TEST);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fc);use('shade',cu);uni({uG0:0,uG1:1,uInfo:2,uSun:SUN,uGiant:GIANT,uCloud:cloud,uPulse:pulse});tex(0,t.g0);tex(1,t.g1);tex(2,W.tex.info);full();
}
const SPACE_GIANT=(()=>{const v=[-.62,.30,-.72],l=hypot(...v);return v.map(x=>x/l)})(),SPACE_SUN=(()=>{const v=[.72,.34,.42],l=hypot(...v);return v.map(x=>x/l)})();
function drawSpace(t,cam,time,cloud,balls){
  const gl=X.gl;gl.viewport(0,0,t.w,t.h);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,t.fg);gl.clearBufferfv(gl.COLOR,0,[1,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fc);use('space',camUni(cam,time,0));uni({uSun:SPACE_SUN,uGiant:SPACE_GIANT,uCloud:cloud,uPulse:0,uBall:balls});full();
}
// ---- models and particles
function mkModel(v){const gl=X.gl,m={n:v.length/10,vao:gl.createVertexArray()};gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o)});gl.bindVertexArray(null);return m}
function beginModels(t,cam,time,space){const gl=X.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,t.fc);gl.viewport(0,0,t.w,t.h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clearBufferfv(gl.DEPTH,0,[1]);
  use('model',camUni(cam,time,0));uni({uG0:0,uSun:space?SPACE_SUN:SUN,uGiant:GIANT,uPulse:0});tex(0,t.g0);X.space=space}
const NOTINT=[0,0,0,0];
function drawModel(m,mat,{ship=0,tint=NOTINT,lit=1}={}){const gl=X.gl;uni({uM:mat,uTint:tint,uOpt:[ship,0,X.space?0:1,lit]});gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}
const PMAX=1400,PBUF=new Float32Array(PMAX*12);
function drawParts(t,cam,time,count){
  if(!count)return;const gl=X.gl;if(!X.pv){X.pv=gl.createVertexArray();gl.bindVertexArray(X.pv);X.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,X.pb);gl.bufferData(gl.ARRAY_BUFFER,PBUF.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}}
  gl.bindVertexArray(X.pv);gl.bindBuffer(gl.ARRAY_BUFFER,X.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,PBUF.subarray(0,count*12));use('part',camUni(cam,time,0));uni({uG0:0});tex(0,t.g0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
}
function drawPost(t,time,flash,fx){const gl=X.gl;gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);use('post');uni({uC:0,uFlash:flash,uFx:fx,uTime:time});tex(0,t.col);full()}
// ---- startup test: a small fixed view, compared with a stored reference
function testCam(){const c=trenchAt(RUSTMAW.trenches[0],2600),h=.35,p=-.1;return{p:[c[0],78,2600],f:[sin(h)*cos(p),sin(p),cos(h)*cos(p)],r:[cos(h),0,-sin(h)],u:[-sin(h)*sin(p),cos(p),-cos(h)*sin(p)],tan:[1.2,.75]}}
function testPixels(W,m,w=64,h=40){const gl=X.gl,t=mkTargets(w,h);drawWorld(t,W,testCam(),m,0,0,0,0);const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);const e=gl.getError();freeTargets(t);if(e)throw new Error('Drawing method '+METHODS[m]+' gave graphics error '+e);return px}
function digest(px){let s='';for(let y=0;y<5;y++)for(let x=0;x<8;x++){const a=[0,0,0];for(let j=0;j<8;j++)for(let i=0;i<8;i++)for(let k=0;k<3;k++)a[k]+=px[((y*8+j)*64+x*8+i)*4+k];for(const v of a)s+=round(v/64/17).toString(16)}return s}
function matches(d){if(REF.length!==d.length)return true;let s=0,w=0;for(let i=0;i<d.length;i++){const e=abs(parseInt(d[i],16)-parseInt(REF[i],16));s+=e;w=max(w,e)}X.log+=' diff '+(s/d.length).toFixed(2)+'/'+w;return s/d.length<1.1&&w<8}
