// ===================== SHADERS. Rules: rising smoothstep edges, 0.0 not 0, no redeclared names in loops with continue =====================
const GL_HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;
`;
const VS_FULL=GL_HEAD+`out vec2 vUv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;
const S_COMMON=`
uniform vec3 uCam,uR,uU,uF;uniform vec2 uTan;uniform float uTime,uDanger;
const float MAP=6144.0;
vec4 packT(float t,float m){float v=clamp(t/4096.0,0.0,0.99999);vec3 e=fract(v*vec3(1.0,255.0,65025.0));e-=e.yzz*vec3(1.0/255.0,1.0/255.0,0.0);return vec4(e,m/255.0);}
float unpackT(vec4 g){return dot(g.rgb,vec3(1.0,1.0/255.0,1.0/65025.0))*4096.0;}
vec2 octE(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.y>=0.0?n.xz:(1.0-abs(n.zx))*vec2(n.x>=0.0?1.0:-1.0,n.z>=0.0?1.0:-1.0);return e*0.5+0.5;}
vec3 octD(vec2 e){e=e*2.0-1.0;vec3 n=vec3(e.x,1.0-abs(e.x)-abs(e.y),e.y);if(n.y<0.0)n.xz=(1.0-abs(n.zx))*vec2(n.x>=0.0?1.0:-1.0,n.z>=0.0?1.0:-1.0);return normalize(n);}
vec3 rayDir(vec2 uv){vec2 p=uv*2.0-1.0;return normalize(uF+uR*p.x*uTan.x+uU*p.y*uTan.y);}
float bayer(vec2 p){ivec2 q=ivec2(p)&3;int x=q.x^q.y,v=((x&1)<<3)|((q.y&1)<<2)|((x&2))|((q.y&2)>>1);return (float(v)+0.5)/16.0;}
float h13(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1.0,0.0,0.0)),f.x),mix(h13(i+vec3(0.0,1.0,0.0)),h13(i+vec3(1.0,1.0,0.0)),f.x),f.y),mix(mix(h13(i+vec3(0.0,0.0,1.0)),h13(i+vec3(1.0,0.0,1.0)),f.x),mix(h13(i+vec3(0.0,1.0,1.0)),h13(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}
`;
// ---- method A and B differ only in how they read heights
const heightCode=packed=>packed?`uniform sampler2D uH;
float hx(ivec2 p){vec4 c=texelFetch(uH,p&1023,0);return (c.r*255.0*256.0+c.g*255.0)/256.0;}
float H(vec2 p){p/=6.0;vec2 i=floor(p),f=p-i;ivec2 q=ivec2(i);return mix(mix(hx(q),hx(q+ivec2(1,0)),f.x),mix(hx(q+ivec2(0,1)),hx(q+ivec2(1,1)),f.x),f.y);}
`:`uniform sampler2D uH;
float H(vec2 p){return textureLod(uH,(p/6.0+0.5)/1024.0,0.0).r;}
`;
const S_NORM=`vec3 groundN(vec2 p,float t){float e=2.5+t*0.006;return normalize(vec3(H(p-vec2(e,0.0))-H(p+vec2(e,0.0)),2.0*e,H(p-vec2(0.0,e))-H(p+vec2(0.0,e))));}
`;
const FS_TRACE=packed=>GL_HEAD+S_COMMON+heightCode(packed)+S_NORM+`
in vec2 vUv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform sampler2D uCells,uShapes;uniform usampler2D uList;uniform float uFar;
bool lattice(vec2 p,vec2 s){ // p on a face, s its half size: rails plus crossed braces
 float w=min(s.x,s.y);vec2 q=s.x<s.y?p.yx:p.xy,z=s.x<s.y?s.yx:s.xy;float r=w*0.2;
 if(abs(q.y)>z.y-r)return true;float c=w*2.0,a=mod(q.x,c*2.0);a=a<c?a:2.0*c-a;
 return abs(a-(q.y+w))<r*1.3||abs(a-(w-q.y))<r*0.9||abs(q.x)>z.x-r;}
// distance to one shape, or -1.0. The normal and the height share come back through n and v
float shape(int id,vec3 ro,vec3 rd,vec2 near2,out vec3 n,out float v,out float mat){
 ivec2 tc=ivec2((id&255)*2,id>>8);vec4 a=texelFetch(uShapes,tc,0),b=texelFetch(uShapes,tc+ivec2(1,0),0);
 n=vec3(0.0,1.0,0.0);v=0.0;int code=int(a.w+0.5),k=code&7;mat=float(code>>3);
 if(k==7)return -1.0;
 vec2 c=a.xz-near2;c-=MAP*floor(c/MAP+0.5);c+=near2;
 float cs=cos(b.w),sn=sin(b.w);
 vec3 o=vec3(ro.x-c.x,ro.y-a.y,ro.z-c.y),p=vec3(cs*o.x-sn*o.z,o.y,sn*o.x+cs*o.z),d=vec3(cs*rd.x-sn*rd.z,rd.y,sn*rd.x+cs*rd.z);
 float hh=b.y,t=-1.0;vec3 m=vec3(0.0,1.0,0.0);
 if(k==0||k==5){
  vec3 s=vec3(b.x,hh*0.5,b.z),q=p-vec3(0.0,hh*0.5,0.0),iv=1.0/(d+vec3(equal(d,vec3(0.0)))*1e-6),t1=(-s-q)*iv,t2=(s-q)*iv,lo=min(t1,t2),hi=max(t1,t2);
  float tn=max(lo.x,max(lo.y,lo.z)),tf=min(hi.x,min(hi.y,hi.z));
  if(tn>tf||tf<0.0)return -1.0;
  if(k==0){if(tn<0.0)return -1.0;t=tn;m=lo.x==tn?vec3(-sign(d.x),0.0,0.0):lo.y==tn?vec3(0.0,-sign(d.y),0.0):vec3(0.0,0.0,-sign(d.z));}
  else{for(int j=0;j<2;j++){float tt=j==0?tn:tf;vec3 e=j==0?lo:hi,w=q+d*tt;
    vec3 mm=e.x==tt?vec3(1.0,0.0,0.0):e.y==tt?vec3(0.0,1.0,0.0):vec3(0.0,0.0,1.0);
    vec2 fp=mm.x>0.5?w.zy:mm.y>0.5?w.xz:w.xy,fs=mm.x>0.5?s.zy:mm.y>0.5?s.xz:s.xy;
    if(t<0.0&&tt>0.0&&lattice(fp,fs)){t=tt;m=-sign(d)*mm;}}
   if(t<0.0)return -1.0;}
 }else if(k==1||k==3){
  float r0=b.x,r1=k==1?b.x:b.z,g=(r1-r0)/hh,rr=r0+g*p.y;
  float A=dot(d.xz,d.xz)-g*g*d.y*d.y,B=dot(p.xz,d.xz)-g*rr*d.y,Q=dot(p.xz,p.xz)-rr*rr,D=B*B-A*Q;
  if(D>0.0&&abs(A)>1e-6){float tt=(-B-sqrt(D))/A;float y=p.y+d.y*tt;if(tt>0.0&&y>0.0&&y<hh){t=tt;vec2 w=p.xz+d.xz*tt;m=normalize(vec3(w.x,-g*(r0+g*y),w.y));}}
  if(d.y<0.0&&p.y>hh){float tt=(hh-p.y)/d.y;vec2 w=p.xz+d.xz*tt;if(dot(w,w)<r1*r1&&(t<0.0||tt<t)){t=tt;m=vec3(0.0,1.0,0.0);}}
  else if(d.y>0.0&&p.y<0.0){float tt=-p.y/d.y;vec2 w=p.xz+d.xz*tt;if(dot(w,w)<r0*r0&&(t<0.0||tt<t)){t=tt;m=vec3(0.0,-1.0,0.0);}}
 }else if(k==2){
  vec3 s=vec3(b.x,hh,b.x),q=p/s,e=d/s;float A=dot(e,e),B=dot(q,e),Q=dot(q,q)-1.0,D=B*B-A*Q;
  if(D<0.0)return -1.0;t=(-B-sqrt(D))/A;if(p.y+d.y*t<0.0)return -1.0;m=normalize((q+e*t)/s);
 }else{
  vec3 q=p-vec3(0.0,b.x,0.0);float A=dot(d.xy,d.xy),B=dot(q.xy,d.xy),Q=dot(q.xy,q.xy)-b.x*b.x,D=B*B-A*Q;
  if(D>0.0){float tt=(-B-sqrt(D))/A;if(abs(q.z+d.z*tt)<b.z){t=tt;m=vec3((q.xy+d.xy*tt)/b.x,0.0);}}
  float tc2=(-sign(d.z)*b.z-q.z)/d.z;vec2 w=q.xy+d.xy*tc2;if(tc2>0.0&&dot(w,w)<b.x*b.x&&(t<0.0||tc2<t)){t=tc2;m=vec3(0.0,0.0,-sign(d.z));}
 }
 if(t<=0.0)return -1.0;
 n=vec3(cs*m.x+sn*m.z,m.y,-sn*m.x+cs*m.z);v=clamp((p.y+d.y*t)/hh,0.0,1.0);
 return t;}
void main(){
 vec3 ro=uCam,rd=rayDir(vUv);if(abs(rd.x)<1e-5)rd.x=1e-5;if(abs(rd.z)<1e-5)rd.z=1e-5;
 vec2 cell=floor(ro.xz/48.0),st=sign(rd.xz),dt=48.0/abs(rd.xz),tm=((cell+st*0.5+0.5)*48.0-ro.xz)/rd.xz;
 float t0=0.0,hitT=-1.0;int hitId=-1;vec3 nn;float vv,mm;
 for(int i=0;i<112;i++){
  float t1=min(tm.x,tm.y),ya=ro.y+rd.y*t0,yb=ro.y+rd.y*t1,lo=min(ya,yb);
  vec4 c=texelFetch(uCells,ivec2(cell)&127,0);
  if(lo<c.w){
   float best=1e9;int cnt=int(c.y+0.5),of=int(c.x+0.5);vec2 mid=cell*48.0+24.0;
   for(int j=0;j<cnt;j++){int q=of+j,id=int(texelFetch(uList,ivec2(q&255,q>>8),0).r);float s=shape(id,ro,rd,mid,nn,vv,mm);if(s>0.0&&s<best&&s<t1+0.05){best=s;hitId=id;}} // later hits belong to later cells
   if(best<1e8)hitT=best;
   if(lo<c.z){ // walk the ground inside this cell only
    float ta=t0;if(ya>c.z)ta=(c.z-ro.y)/rd.y;float te=best<1e8?min(t1,best):t1;
    float k=t0<700.0?11.0:5.0,ds=(te-ta)/k,pt=ta,tt=ta;
    for(int s2=0;s2<=int(k);s2++){vec3 p=ro+rd*tt;if(p.y<H(p.xz)){
      float a2=pt,b2=tt;for(int z=0;z<6;z++){float m2=(a2+b2)*0.5;vec3 p2=ro+rd*m2;if(p2.y<H(p2.xz))b2=m2;else a2=m2;}
      hitT=b2;hitId=-2;break;}pt=tt;tt+=ds;}
   }
   if(hitT>0.0)break;
  }
  t0=t1;if(t0>uFar||(rd.y>0.0&&yb>330.0))break;
  if(tm.x<tm.y){tm.x+=dt.x;cell.x+=st.x;}else{tm.y+=dt.y;cell.y+=st.y;}
 }
 if(hitT<0.0){o0=packT(4095.0,0.0);o1=vec4(0.5);return;}
 vec3 hp=ro+rd*hitT;
 if(hitId<0){o0=packT(hitT,20.0);o1=vec4(octE(groundN(hp.xz,hitT)),0.0,0.0);return;}
 vec2 mid2=floor(hp.xz/48.0)*48.0+24.0;float s3=shape(hitId,ro,rd,mid2,nn,vv,mm);
 o0=packT(hitT,mm);o1=vec4(octE(nn),vv,fract(float(hitId)*0.61803));
}`;
// ---- plain method: ordinary triangles into the same two pictures
const VS_PLAIN_GROUND=GL_HEAD+S_COMMON+heightCode(true)+`
layout(location=0) in vec2 aP;uniform float uStep,uDrop;out vec3 vP;
void main(){vec2 o=floor(uCam.xz/48.0+0.5)*48.0;vec2 w=o+aP*uStep;float y=H(w)-uDrop;vP=vec3(w.x,y,w.y);vec3 p=vP-uCam;float d=dot(p,uF);
gl_Position=vec4(dot(p,uR)/uTan.x,dot(p,uU)/uTan.y,d*1.0006-2.0,d);}`;
const FS_PLAIN_GROUND=GL_HEAD+S_COMMON+heightCode(true)+S_NORM+`
in vec3 vP;uniform float uDrop;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec3 d=vP-uCam;if(uDrop>0.0&&max(abs(d.x),abs(d.z))<560.0)discard;float t=length(d);o0=packT(t,20.0);o1=vec4(octE(groundN(vP.xz,t)),0.0,0.0);}`;
const VS_PLAIN_SHAPE=GL_HEAD+S_COMMON+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 iA;layout(location=3) in vec4 iB;layout(location=4) in float iS;
out vec3 vP,vN;flat out vec2 vM;out vec4 vL;
void main(){int code=int(iA.w+0.5),k=code&7;vec3 s=vec3(iB.x,iB.y,(k==0||k>=4)?iB.z:iB.x),q=aP*s;
 if(k==3)q.xz=aP.xz*mix(iB.x,iB.z,aP.y);if(k==4)q=vec3(aP.x*iB.x,(aP.y+1.0)*iB.x,aP.z*iB.z);
 float cs=cos(iB.w),sn=sin(iB.w);vec3 w=vec3(cs*q.x+sn*q.z,q.y,-sn*q.x+cs*q.z),n=normalize(aN/(k==2?s:vec3(1.0)));
 vec2 c=iA.xz-uCam.xz;c-=MAP*floor(c/MAP+0.5);vec3 p=vec3(c.x,iA.y-uCam.y,c.y)+w;vP=p;vN=vec3(cs*n.x+sn*n.z,n.y,-sn*n.x+cs*n.z);
 vM=vec2(float(code>>3),iS);vL=vec4(aP,k==5?1.0:0.0);if(k==5){vL.xyz=q;}
 float d=dot(p,uF);gl_Position=vec4(dot(p,uR)/uTan.x,dot(p,uU)/uTan.y,d*1.0006-2.0,d);if(k==7)gl_Position=vec4(0.0,0.0,-9.0,1.0);}`;
const FS_PLAIN_SHAPE=GL_HEAD+S_COMMON+`
in vec3 vP,vN;flat in vec2 vM;in vec4 vL;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){if(vL.w>0.5){vec3 a=abs(vN);float u=vL.x+vL.z+vL.y;if(abs(fract(u/7.0)-0.5)>0.24)discard;}
 vec3 n=normalize(vN);if(dot(n,vP)>0.0)n=-n;o0=packT(length(vP),vM.x);o1=vec4(octE(n),clamp(vL.y,0.0,1.0),vM.y);}`;

// ---- the sky over FFL1. Shared by its ground picture and its space picture, by nothing else
const S_SKY=`
uniform vec3 uSun,uGiant;uniform float uPulse;
const vec3 SHADOW=vec3(0.110,0.105,0.215),CRUST=vec3(0.478,0.180,0.133),HOT=vec3(0.769,0.341,0.180),LOWSUN=vec3(1.0,0.706,0.353),BONE=vec3(0.745,0.735,0.720),TRIM=vec3(0.365,0.285,0.520),DAWN=vec3(0.840,0.500,0.430),IVORY=vec3(0.937,0.890,0.761),SLAG=vec3(1.0,0.416,0.102),HORIZ=vec3(0.430,0.225,0.385),NEB=vec3(0.545,0.275,0.820),STEEL=vec3(0.345,0.365,0.440);
float st9(float x,float b,float n){return floor(clamp(x,0.0,1.0)*n+b)/n;}
vec3 hazeCol(vec3 d,float b){ // the exact colour behind the skyline in this direction
 float s=dot(normalize(d.xz+vec2(1e-5,0.0)),normalize(uSun.xz))*0.5+0.5,e=max(d.y,0.0);
 float w=pow(s,2.6)*exp(-e*2.6);w=st9(w,b,9.0);
 vec3 navy=mix(SHADOW*vec3(0.92,1.0,1.12),SHADOW*0.36,st9(e*1.7,b,6.0));
 vec3 burn=mix(HORIZ,DAWN,st9((w-0.35)*1.9,b,5.0));
 return mix(navy,burn,min(1.0,w*1.25));}
// The world this moon belonged to: blown to solid pieces, each one a true cut of the old globe, so its cloud bands still match up.
// Every piece is a corner of a ball cut by flat planes, found exactly, with no stepping. z points at the viewer
const vec4 CHUNK[16]=vec4[16](vec4(0.178,0.697,0.201,1.958),vec4(-0.331,0.442,-0.007,1.660),vec4(0.154,0.503,-0.540,1.637),vec4(0.284,0.404,0.575,1.764),vec4(-0.611,0.340,-0.485,1.917),vec4(0.657,0.184,-0.094,1.980),vec4(-0.439,0.109,0.683,1.835),vec4(-0.161,0.000,-0.511,1.991),vec4(0.300,-0.113,0.784,1.718),vec4(-0.536,-0.149,0.054,1.533),vec4(0.381,-0.233,-0.374,1.684),vec4(-0.067,-0.391,0.616,1.870),vec4(-0.317,-0.469,-0.417,2.045),vec4(0.448,-0.602,0.052,2.086),vec4(-0.179,-0.560,0.121,1.871),vec4(-0.015,0.002,0.032,1.901)); // where it sat, and how far it has flown
vec3 giantCol(vec3 d,float b,out float cover){
 cover=0.0;vec3 g=uGiant,r=normalize(cross(vec3(0.0,1.0,0.0),g)),u=cross(g,r);float z=dot(d,g);if(z<0.2)return vec3(0.0);
 vec2 p=vec2(dot(d,r),dot(d,u))/z/0.3839;float rr=length(p);vec3 col=vec3(0.0);if(rr>3.1)return col;
 vec3 rn=normalize(vec3(0.34,0.86,0.42)),L=normalize(vec3(-0.70,0.42,0.52));float zb=-9.0;vec2 rag=rr<2.4?(vec2(vn(vec3(p*9.0,2.0)),vn(vec3(p*9.0,40.0)))-0.5)*0.05:vec2(0.0);
 if(rr<2.4)for(int i=0;i<16;i++){
  vec3 s=CHUNK[i].xyz,c=s*CHUNK[i].w;vec2 e=p-c.xy;if(dot(e,e)>0.42)continue;float fi=float(i),a=(h12(vec2(fi,7.0))-0.5)*1.1+0.05*sin(uTime*0.05+fi),ca=cos(a),sa=sin(a);
  e+=rag; // ragged edges
  // into the piece's own frame: turned about its middle, back where it sat in the globe
  vec3 o=vec3(ca*e.x+sa*e.y,ca*e.y-sa*e.x,0.0),w=vec3(0.0,0.0,1.0);float tl=h12(vec2(fi,9.0))-0.5,ct=cos(tl),st=sin(tl);
  o=vec3(o.x,ct*o.y,st*o.y);w=vec3(0.0,-st,ct);o+=s;
  float B=dot(o,w),D=B*B-dot(o,o)+1.0;if(D<0.0)continue;float t1=-B+sqrt(D),t0=-B-sqrt(D);vec3 n=o+w*t1;float shell=1.0;
  for(int j=0;j<16;j++){if(j==i)continue;vec3 q=CHUNK[j].xyz-s;float l=length(q);q/=l;float dn=dot(w,q),m=l*0.5-0.012-dot(o-s,q);
   if(abs(dn)<1e-4){if(m<0.0)t1=-99.0;}else if(dn>0.0){float t=m/dn;if(t<t1){t1=t;n=q;shell=0.0;}}else t0=max(t0,m/dn);}
  if(t1<=t0||c.z+t1<zb)continue;
  zb=c.z+t1;vec3 h=o+w*t1;float R=length(h);
  vec3 k=vec3(n.x,ct*n.y+st*n.z,ct*n.z-st*n.y);k=vec3(ca*k.x-sa*k.y,sa*k.x+ca*k.y,k.z); // light it where it hangs now
  float lit=st9(clamp(dot(k,L)*0.95+0.22,0.0,1.0),b*0.8+0.1,4.0);vec3 al;
  if(shell>0.5||R>0.955){float y=dot(h,rn)*7.5+0.7*vn(h*vec3(5.0,2.0,5.0));float f=fract(y),v=h12(vec2(floor(y),21.0));
   al=v<0.28?vec3(0.90,0.78,0.55):v<0.52?vec3(0.72,0.53,0.36):v<0.74?vec3(0.82,0.66,0.47):vec3(0.58,0.42,0.36);if(f<0.16)al*=0.78;}
  else{float y=R*11.0+1.6*vn(h*6.0),v=h12(vec2(floor(y),33.0));al=mix(vec3(0.30,0.24,0.30),vec3(0.50,0.41,0.42),v);if(vn(h*13.0)>0.70)al*=0.72;}
  col=al*mix(vec3(0.20,0.15,0.34),vec3(1.12,1.02,0.90),lit);cover=1.0;}
 // what is left of the rings: dust in bands, thinning, torn open and wandering off its plane now nothing holds it
 float rz=-(p.x*rn.x+p.y*rn.y)/rn.z;vec3 q=vec3(p,rz);float R=length(q);
 if(R>1.45&&R<3.0){
  vec3 ax=normalize(cross(rn,vec3(0.0,0.0,1.0))),ay=cross(rn,ax);float an=atan(dot(q,ay),dot(q,ax));
  float wob=vn(vec3(cos(an)*1.6,sin(an)*1.6,uTime*0.02))-0.5,Rw=R+wob*0.34*smoothstep(1.5,2.6,R),bn=floor(Rw*15.0),v=h12(vec2(bn,5.0));
  float torn=vn(vec3(cos(an)*2.3+bn*0.13,sin(an)*2.3,Rw*1.3+uTime*0.012)),clump=vn(vec3(cos(an)*13.0,sin(an)*13.0,Rw*9.0));
  float den=(0.25+0.75*v)*smoothstep(1.5,1.62,Rw)*(1.0-smoothstep(1.95,2.65,Rw))*smoothstep(0.30,0.62,torn)*(0.55+0.75*clump);if(v<0.16||(Rw>2.02&&Rw<2.10))den*=0.1;
  if(den*1.25>b*0.92+0.06&&rz>zb){float lit=0.62+0.38*clamp(-dot(normalize(q),vec3(0.75,-0.2,-0.4)),0.0,1.0);col=(v>0.6?vec3(0.88,0.78,0.62):v>0.35?vec3(0.70,0.56,0.50):vec3(0.55,0.44,0.52))*lit;cover=1.0;}}
 // loose pieces between the big ones
 vec2 cell=floor(p*7.0),cf=fract(p*7.0)-0.5;float h1=h12(cell+61.0);
 if(cover<0.5&&h1>0.62&&rr<2.5){float a=uTime*0.05*(h1-0.8)*8.0+h1*40.0;vec2 e=cf-(vec2(h12(cell+3.0),h12(cell+8.0))-0.5)*0.5;e=vec2(cos(a)*e.x-sin(a)*e.y,sin(a)*e.x+cos(a)*e.y);
  float sz=(0.07+0.17*h12(cell+12.0))*(1.0-smoothstep(1.4,2.5,rr)*0.7);if(abs(e.x)+abs(e.y)*0.7<sz){col=e.y+e.x*0.4>0.0?vec3(0.74,0.60,0.46):vec3(0.26,0.20,0.33);cover=1.0;}}
 return col;}
vec3 skyCol(vec3 d,float b,float ground){
 vec3 col=hazeCol(d,b);if(ground<0.5)col=vec3(0.040,0.026,0.075);
 float s=dot(d,uSun),near=smoothstep(0.1,0.75,s);
 vec3 w=d*2.4+vec3(4.0,0.0,1.0);float n1=vn(w),n=n1*0.5+vn(w*2.1+n1*1.6)*0.32+vn(w*4.3)*0.18;
 // the nebula: purple, over most of the sky, with brighter folds and a few dark lanes
 float fade=(1.0-near*0.6)*(ground>0.5?smoothstep(0.02,0.24,d.y):1.0),band=st9(smoothstep(0.20,0.60,n)*fade,b,5.0);
 col=mix(col,NEB*0.50,band*0.80);
 float fold=1.0-abs(vn(w*1.7+n1*2.0)-0.5)*2.0;fold=st9(smoothstep(0.70,0.98,fold)*band*(0.35+n),b,4.0);col=mix(col,vec3(0.80,0.42,0.86),fold*0.62);
 float lane=st9(smoothstep(0.60,0.76,vn(w*1.35+11.0))*fade,b,4.0);col=mix(col,vec3(0.075,0.045,0.14),lane*0.62);
 vec3 c=floor(d*150.0);float sr=h13(c);if(sr>0.9975&&near<0.5&&(ground<0.5||d.y>0.12))col=mix(col,IVORY,0.35+0.5*h13(c+7.0));
 float a=acos(clamp(s,-1.0,1.0))*57.2958;
 float gw=ground>0.5?44.0:17.0;if(a<gw){float g=1.0-a/gw;g=st9(g*g*1.05,b*0.5+0.25,7.0);col=mix(col,mix(DAWN,vec3(1.0,0.86,0.66),g*g),min(1.0,g*1.25));}
 if(a<3.75)col=vec3(1.0,0.957,0.86);
 float cv;vec3 g=giantCol(d,b,cv);if(cv>0.5){col=g;if(ground>0.5)col=mix(col,hazeCol(d,b),0.8*st9(1.0-smoothstep(0.0,0.16,d.y),b,9.0));}
 return col;}
`;
const FS_SHADE=GL_HEAD+S_COMMON+S_SKY+`
in vec2 vUv;out vec4 o;uniform sampler2D uG0,uG1,uInfo;uniform float uCloud;
vec3 tone(float L,float b){ // four-tone light. It tints the paint, it is not the paint
 float k=clamp(L,0.0,1.0)*3.0,i=floor(k),f=smoothstep(0.30,0.70,k-i);i+=step(b,f);
 return i<0.5?vec3(0.35,0.36,0.74):i<1.5?vec3(0.74,0.66,0.86):i<2.5?vec3(1.24,1.04,0.94):vec3(1.72,1.46,1.18);}
void main(){
 ivec2 px=ivec2(gl_FragCoord.xy);float b=bayer(gl_FragCoord.xy);vec4 g0=texelFetch(uG0,px,0),g1=texelFetch(uG1,px,0);
 vec3 rd=rayDir(vUv);float mat=floor(g0.a*255.0+0.5),t=unpackT(g0);vec3 col;
 if(mat<0.5){
  vec3 hz=hazeCol(rd,b);
  if(rd.y<0.0)col=mix(STEEL*0.5,hz,0.8);
  else{col=skyCol(rd,b,1.0);
   float az=atan(rd.x,rd.z)*57.2958,e=degrees(asin(rd.y)),c=floor(az*1.6),k=h12(vec2(c,3.0)),sk=0.35+2.1*k*k;float c2=floor(az*0.45),fx=fract(az*0.45),k2=h12(vec2(c2,8.0));
   if(k2>0.45){float top=2.4+2.4*k2;if(abs(fx-0.3)<0.05&&e<top)sk=9.0;if(k2>0.7&&abs(fx-0.55)<0.04&&e<top*0.75)sk=9.0;}
   if(e<sk)col=mix(STEEL*0.55,hz,0.8);}
 }else{
  vec3 p=uCam+rd*t,n=octD(g1.rg);vec4 inf=textureLod(uInfo,(p.xz/6.0+0.5)/1024.0,0.0);
  vec3 off=p+n*3.0;float sh=textureLod(uInfo,(off.xz/6.0+0.5)/1024.0,0.0).b*255.0;
  float vis=smoothstep(sh-3.0,sh+2.0,p.y+1.0),ndl=max(dot(n,uSun),0.0),L=0.135+0.13*n.y+0.12*max(dot(n,uGiant),0.0)+vis*(ndl*0.95+0.05);
  bool gnd=mat>19.5;float td=inf.a*127.5,near=1.0-smoothstep(130.0,420.0,t),v=g1.b,seed=g1.a;
  vec3 an=abs(n);vec2 uv=an.y>0.6?p.xz:an.x>an.z?p.zy:p.xy;vec3 alb=STEEL;float em=0.0;vec3 emc=SLAG;
  float px1=t*0.0045;
  if(gnd){
   // a grey moon with a factory laid over it: bare dust and small craters, metal decks, ribbed channel walls
   bool wall=an.y<0.6;vec2 pl=wall?vec2(36.0,16.0):vec2(48.0,32.0),q=uv/pl,id=floor(q),f=fract(q)*pl;float h=h12(id+(wall?40.0:0.0));
   bool deck=wall||(td<92.0&&td>12.0)||h12(floor(uv/192.0)+9.0)*0.7+h*0.3>0.56;
   if(deck){
    alb=STEEL*(0.80+0.24*h);if(h>0.95)alb=BONE*0.8;else if(h>0.86)alb=mix(STEEL,TRIM,0.55);else if(h<0.07)alb=mix(STEEL,SHADOW,0.45);
    float ln=min(min(f.x,pl.x-f.x),min(f.y,pl.y-f.y)),sw=0.14+px1*0.5;
    if(wall){float rb=abs(fract(uv.x/9.0)-0.5)*9.0;if(rb>4.05)alb*=mix(1.0,1.20,near);else if(rb>3.7)alb*=mix(1.0,0.74,near);
     if(h>0.40&&h<0.52&&f.x>12.0&&f.x<24.0&&f.y>4.0&&f.y<12.0)alb*=fract(f.y*0.5)<0.5?0.5:0.8;}
    else if(h>0.52&&h<0.62&&f.x>8.0&&f.x<22.0&&f.y>8.0&&f.y<22.0)alb*=fract(f.x*0.4)<0.45?0.55:0.85;
    if(ln<sw&&t<600.0)alb*=mix(1.0,0.62,near);
    if(near>0.55&&!wall){vec2 rv=(fract(uv/4.0)-0.5)*4.0;if(ln<2.4&&ln>1.2&&length(rv)<0.34)alb*=1.45;}
    if(an.y>0.96&&td>66.0&&td<71.0&&p.y>50.0){float s=fract((p.x+p.z)/14.0);alb=SHADOW*0.8;if(s<0.22){em=1.0;emc=vec3(0.86,0.80,1.0);}} // lamps along the rim
    if(wall&&p.y>25.0&&p.y<27.5&&td<60.0)alb=mod(floor(uv.x/72.0),3.0)<0.5?BONE*0.8:STEEL*1.15;
   }else{
    float dn=vn(vec3(uv*0.035,3.0))*0.6+vn(vec3(uv*0.16,7.0))*0.4;alb=mix(vec3(0.340,0.330,0.375),vec3(0.500,0.485,0.505),st9(dn*1.5-0.25,b,4.0));
    for(int i=0;i<2;i++){float cs=i==0?70.0:27.0;vec2 g=uv/cs+float(i)*7.3,gi=floor(g),gf=fract(g)-0.5;float hh=h12(gi+17.0);
     if(hh>0.45){vec2 e=gf-(vec2(h12(gi+2.0),h12(gi+5.0))-0.5)*0.4;float rr=length(e)/(0.10+0.18*h12(gi+8.0));
      if(rr<0.78)alb*=mix(1.0,0.66,near);else if(rr<1.0)alb*=mix(1.0,dot(e,uSun.xz)<0.0?1.42:0.80,near);}}
   }
   // molten channel down the middle of the trench
   if(inf.r>0.25&&td<16.0&&p.y<8.0){float w=vn(vec3(p.xz*0.10,uTime*0.5))+0.5*vn(vec3(p.xz*0.27+uTime*0.5,1.0)),ed=td+w*4.0;
    if(ed<8.0){em=1.0;float c=st9((w-0.35)*1.0+uPulse*0.12,b,4.0);emc=c>0.74?LOWSUN*1.05:c>0.45?SLAG:c>0.20?HOT:CRUST;}else if(ed<11.5)alb=SHADOW*0.9;}
   else if(td<13.0&&p.y<8.0)alb*=0.72;
  }else if(mat<3.5){ // slate, bone and violet plate
   vec3 bc=mat<1.5?STEEL*(0.82+0.4*seed):mat<2.5?BONE:TRIM;vec2 q=uv/vec2(10.0,8.0),f=fract(q)*vec2(10.0,8.0);float h=h12(floor(q)+seed*90.0);
   alb=h>0.88?bc*0.72:bc*(0.9+0.16*h);if(min(f.x,f.y)<0.3+px1*0.5)alb*=mix(1.0,0.6,near);
  }else if(mat<4.5){ // raw debris: the old planet's cloud bands on one side, dark rock on the other
   float y=(p.y+uv.x*0.35+seed*30.0)*0.42+vn(vec3(uv*0.3,seed*9.0)),w=h12(vec2(floor(y),21.0));
   alb=seed>0.35?(w<0.28?vec3(0.86,0.74,0.53):w<0.52?vec3(0.68,0.50,0.36):w<0.74?vec3(0.78,0.63,0.46):vec3(0.52,0.39,0.36)):mix(vec3(0.27,0.22,0.29),vec3(0.42,0.35,0.38),w);
  }else if(mat<5.5){float s=fract((an.y>0.6?uv.x+uv.y:uv.x)/5.0);alb=SHADOW*0.9;if(s<0.36&&(v>0.62&&v<0.92||an.y>0.6)){em=0.95;emc=vec3(0.86,0.80,1.0);}} // dark metal with a row of lamps
  else if(mat<6.5){vec2 q=fract(uv/vec2(9.0,12.0));alb=mix(STEEL,SHADOW,0.35);if(an.y<0.6&&q.x>0.3&&q.x<0.7&&v>0.14&&v<0.62&&q.y>0.25&&q.y<0.8){em=1.0;emc=q.y<0.5?LOWSUN:SLAG;}if(abs(v-0.72)<0.05)alb=SHADOW*0.8;}
  else if(mat<7.5)alb=mix(STEEL,SHADOW,0.42)*(0.85+0.3*seed);
  else if(mat<8.5)alb=seed>0.45?BONE*0.8:STEEL;
  else if(mat<9.5){alb=BONE*0.95;if(v>0.45&&v<0.72)alb=TRIM;if(an.y<0.4&&fract(uv.x/6.0)<0.10)alb*=0.75;}
  else if(mat<10.5){
   vec2 q=uv/vec2(5.0,8.0),f=fract(q);vec2 id=floor(q);float h=h12(id+seed*77.0),fl=h12(vec2(id.y,seed*50.0));
   alb=STEEL*(0.72+0.42*seed);if(seed>0.80)alb=mix(alb,BONE,0.55);if(f.y<0.10+px1*0.05)alb*=mix(1.0,0.66,near);
   if(fl>0.74&&an.y<0.6)alb*=0.62;
   if(an.y<0.6&&h>0.90&&f.x>0.22&&f.x<0.78&&f.y>0.35&&f.y<0.75){em=0.9;emc=h>0.96?vec3(0.86,0.80,1.0):LOWSUN*0.9;}
   if(v>0.90&&an.y<0.6)alb=seed>0.5?TRIM:alb*1.2;
  }else if(mat<11.5){em=1.0;emc=vn(vec3(p.xz*0.4,uTime))>0.5?LOWSUN:SLAG;}
  else{ // a working belt: debris in, glowing bars out
   bool bx=mat<12.5;float u=bx?p.x:p.z,w=bx?p.z:p.x,mv=u-uTime*9.0;alb=mix(STEEL,SHADOW,0.55);
   if(an.y>0.6){alb*=fract(mv/3.0)<0.18?0.6:1.0;float cl=floor(mv/11.0),fr=fract(mv/11.0),side=0.0;if(fr>0.25&&fr<0.72&&h12(vec2(cl,3.0))>0.15){em=1.0;emc=fr<0.36?LOWSUN:SLAG;}}
   else if(v>0.72)alb=BONE*0.7;else if(fract(u/7.0)<0.2)alb=SHADOW*0.8;}
  float ao=gnd?1.0:0.72+0.28*smoothstep(0.0,0.14,v);
  if(gnd&&an.y>0.6&&td<44.0)ao=1.0-0.30*smoothstep(26.0,38.0,td);
  col=min(alb*tone(L*ao,b)*(0.86+0.14*ao),vec3(0.96,0.92,0.86));
  // heat thrown up from the slag, coldest on faces that look away
  float ht=inf.g*exp(-max(p.y-(td<64.0?0.0:60.0),0.0)/26.0)*(0.62-0.30*n.y+0.0)*(1.0+0.5*uDanger+0.15*sin(uTime*2.1));ht=st9(ht*0.95,b,6.0);
  col+=alb*mix(HOT,SLAG,ht)*ht*2.2;
  col=mix(col,col*vec3(1.18,0.86,0.74),uDanger*0.55);
  if(em>0.0)col=mix(col,emc,em);
  float f=1.0-exp2(-t/1150.0);f=min(st9(f*1.03,b,9.0),1.0)*0.8;if(em>0.0)f*=0.75;
  vec3 hz=hazeCol(vec3(rd.x,0.01,rd.z),b);col=mix(col,mix(hz,hz*vec3(1.25,0.9,0.8),uDanger*0.4),f);
 }
 if(uCloud>0.0){float c=vn(vec3(rd.xz/(abs(rd.y)+0.35)*3.0+uCam.xz*0.004,uTime*0.6+uCam.y*0.012))*0.6+vn(rd*9.0+uTime)*0.4;float k=st9(uCloud*1.7-c*0.7,b,6.0);col=mix(col,mix(HORIZ*1.1,IVORY*0.9,0.35+0.5*uCloud),k);}
 o=vec4(col,1.0);
}`;
const FS_SPACE=GL_HEAD+S_COMMON+S_SKY+`
in vec2 vUv;out vec4 o;uniform float uCloud;uniform vec4 uBall[3];
void main(){float b=bayer(gl_FragCoord.xy);vec3 rd=rayDir(vUv),col=skyCol(rd,b,0.0);
 for(int i=0;i<3;i++){vec3 c=uBall[i].xyz-uCam;float R=uBall[i].w,B=dot(c,rd),D=B*B-dot(c,c)+R*R;if(B<0.0||D<0.0){
   if(i==0&&B>0.0){float e=sqrt(max(dot(c,c)-B*B,0.0))/R;if(e<1.05)col=mix(col,HORIZ,st9((1.05-e)*14.0,b,3.0));}}
  else{vec3 n=normalize(rd*(B-sqrt(D))-c);float lit=clamp(dot(n,normalize(uSun+vec3(0.0,0.35,0.0)))*0.9+0.32,0.0,1.0);
   if(i==0){ // grey dust and craters, with the lights and fires of the works spread over it
    float a=vn(n*5.0)+0.5*vn(n*12.0)+0.25*vn(n*30.0);vec3 base=mix(vec3(0.270,0.260,0.315),vec3(0.560,0.540,0.565),st9(a*0.95-0.35,b,4.0));
    for(int j=0;j<3;j++){float cs=j==0?3.2:j==1?7.0:15.0;vec3 g=n*cs,gi=floor(g),e=fract(g)-0.5-(vec3(h13(gi+1.0),h13(gi+2.0),h13(gi+3.0))-0.5)*0.4;float rr=length(e)/(0.16+0.22*h13(gi+4.0));
     if(h13(gi+9.0)>0.35){if(rr<0.80)base*=0.72;else if(rr<1.0)base*=dot(e,uSun)>0.0?0.80:1.38;}}
    float q=st9(lit,b,4.0);col=base*(q<0.15?vec3(0.26,0.24,0.50):q<0.4?vec3(0.55,0.50,0.70):q<0.7?vec3(0.98,0.90,0.88):vec3(1.45,1.32,1.16));
    float town=smoothstep(0.52,0.66,vn(n*4.2+20.0));vec2 g2=vec2(atan(n.x,n.z)*22.0,n.y*22.0),gf=abs(fract(g2)-0.5);
    if(town>0.3){col=mix(col,STEEL*(0.35+0.8*lit),0.45);float lamp=h12(floor(g2*4.0));if(max(gf.x,gf.y)>0.46&&lamp>0.35)col=lamp>0.62?SLAG:vec3(0.86,0.80,1.0)*0.9;}
    if(abs(vn(n*6.0+31.0)-0.5)<0.012&&town>0.05)col=LOWSUN;
   }else if(i==1){float a=vn(n*6.0)+0.5*vn(n*14.0);col=mix(vec3(0.122,0.247,0.525),vec3(0.498,0.722,0.878),st9(a*0.8,b,3.0))*(0.35+st9(lit,b,4.0));if(a>1.02)col=vec3(0.29,0.33,0.41);}
   else{float a=vn(n*5.0)+0.5*vn(n*12.0);col=mix(vec3(0.071,0.188,0.180),vec3(0.184,0.42,0.227),st9(a*0.8,b,3.0))*(0.5+1.2*st9(lit,b,4.0));if(vn(n*vec3(4.0,9.0,4.0)+3.0)>0.68)col=vec3(0.60,0.65,0.55)*(0.4+lit);}
  }}
 if(uCloud>0.0){float c=vn(vec3(rd.xy*4.0,uTime*0.6))*0.6+vn(rd*9.0+uTime)*0.4,k=st9(uCloud*1.7-c*0.7,b,6.0);col=mix(col,mix(HORIZ*1.1,IVORY*0.9,0.35+0.5*uCloud),k);}
 o=vec4(col,1.0);}`;
// ---- flat-shaded models
const VS_MODEL=GL_HEAD+S_COMMON+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;uniform mat4 uM;out vec3 vP;flat out vec3 vN;flat out vec4 vC;out vec3 vL;
void main(){vec3 w=(uM*vec4(aP,1.0)).xyz;vP=w;vL=aP;vN=mat3(uM)*aN;vC=aC;float d=dot(w,uF);gl_Position=vec4(dot(w,uR)/uTan.x,dot(w,uU)/uTan.y,d*1.0001-0.6,d);}`;
const FS_MODEL=GL_HEAD+S_COMMON+S_SKY+`in vec3 vP;flat in vec3 vN;flat in vec4 vC;in vec3 vL;out vec4 o;uniform sampler2D uG0;uniform vec4 uTint;uniform vec4 uOpt; // opt: ship flag, glow, haze, lit
void main(){float t=length(vP),b=bayer(gl_FragCoord.xy);if(t>unpackT(texelFetch(uG0,ivec2(gl_FragCoord.xy),0))+1.5)discard;
 vec3 n=normalize(vN),v=-vP/t;if(dot(n,v)<0.0)n=-n;vec3 a=vC.rgb;float f=vC.a*4.0;vec3 col;
 if(f>2.5){col=mix(a,uTint.rgb,uTint.a);if(f>3.5)col=mix(vec3(1.0,0.97,0.88),SLAG,st9(length(vL.xy)*0.0+0.5+0.5*sin(uTime*30.0+vL.z*3.0),b,3.0)*0.6);}
 else{float L=0.20+0.17*n.y+uOpt.w*0.62*max(dot(n,uSun),0.0)+0.20*max(dot(n,-uF)*0.5+0.5,0.0);float k=clamp(L,0.0,1.0)*3.0,i=floor(k);i+=step(0.35+b*0.3,k-i);
  col=a*(i<0.5?vec3(0.50,0.52,0.80):i<1.5?vec3(0.95,0.80,0.80):i<2.5?vec3(1.32,1.12,0.94):vec3(1.75,1.42,1.05));
  float rim=pow(1.0-max(dot(n,v),0.0),2.0)*max(dot(n,uSun)*0.5+0.5,0.0);if(uOpt.x>0.5&&rim+b*0.1>0.42)col+=LOWSUN*0.38;
  if(f>0.5&&f<1.5){float s=pow(max(dot(reflect(-v,n),uSun),0.0),8.0);if(s>0.5)col+=IVORY*0.4;}
  col=mix(col,uTint.rgb,uTint.a);
 }
 if(uOpt.z>0.0){float h=min(st9((1.0-exp2(-t/1150.0))*1.03,b,9.0),1.0)*0.8*uOpt.z;col=mix(col,hazeCol(vec3(vP.x,0.01,vP.z),b),h);}
 o=vec4(col,uOpt.x>0.5?0.0:0.5+0.5*step(uOpt.x,-0.5));}`;
// ---- particles: chunky camera-facing sprites
const VS_PART=GL_HEAD+S_COMMON+`layout(location=0) in vec4 iP;layout(location=1) in vec4 iA;layout(location=2) in vec4 iC;out vec2 vQ;flat out vec4 vC;flat out vec2 vK;out float vT;
void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.0-1.0;vQ=q;vec3 p=iP.xyz;vec3 w;
 if(dot(iA.xyz,iA.xyz)>0.001){vec3 ax=iA.xyz,s=normalize(cross(ax,p)+vec3(0.0001,0.0,0.0));w=p+ax*(q.y*0.5)+s*q.x*iP.w;}else w=p+(uR*q.x+uU*q.y)*iP.w;
 vC=iC;float k=floor(iA.w);vK=vec2(k,(iA.w-k)*1.0001);vT=length(w);float d=dot(w,uF);gl_Position=vec4(dot(w,uR)/uTan.x,dot(w,uU)/uTan.y,d*1.0001-0.6,d);}`;
const FS_PART=GL_HEAD+S_COMMON+`in vec2 vQ;flat in vec4 vC;flat in vec2 vK;in float vT;out vec4 o;uniform sampler2D uG0;
// kinds: 0 fire, 1 smoke, 2 shock ring, 3 streak, 4 junk, 5 part, 6 ember, 7 plume, 8 ash
void main(){if(vT>unpackT(texelFetch(uG0,ivec2(gl_FragCoord.xy),0))+1.0)discard;float b=bayer(gl_FragCoord.xy),l=vK.y,r=length(vQ);int k=int(vK.x+0.5);vec3 c=vC.rgb;float sd=vC.a;
 if(k==0){float n=vn(vec3(vQ*2.2+sd*40.0,l*3.0+sd*9.0));float e=r+n*0.7-0.35;if(e>1.0-l*0.25)discard;float h=e+l*1.25;
   c=h<0.42?vec3(1.0,0.96,0.86):h<0.72?vec3(1.0,0.706,0.353):h<1.02?vec3(1.0,0.416,0.102):h<1.3?vec3(0.478,0.18,0.133):vec3(0.106,0.09,0.13);if(l>0.55&&b<(l-0.55)*2.2)discard;}
 else if(k==1){float n=vn(vec3(vQ*2.0+sd*50.0,l*2.0));if(r+n*0.7-0.35>1.0)discard;if(b>(1.0-l)*0.85)discard;c*=vQ.y*0.25+n*0.5+0.6;}
 else if(k==2){float w=0.16*(1.0-l)+0.03;if(abs(r-0.9)>w)discard;if(b<l*0.8)discard;}
 else if(k==3){if(abs(vQ.x)>1.0-abs(vQ.y)*0.6)discard;if(abs(vQ.x)<0.45)c=mix(c,vec3(1.0,0.97,0.88),0.8);}
 else if(k==4){float a=l*6.2832;vec2 q=vec2(cos(a)*vQ.x-sin(a)*vQ.y,sin(a)*vQ.x+cos(a)*vQ.y);if(abs(q.x)>0.75||abs(q.y)>0.5)discard;if(q.y>0.2)c*=1.45;if(q.y<-0.25)c*=0.6;}
 else if(k==5){float a=atan(vQ.y,vQ.x)+l*6.2832,s=0.45+0.4*pow(abs(cos(a*2.0)),6.0);if(r>s)discard;if(r<0.3)c=vec3(1.0,0.97,0.88);}
 else if(k==6){if(max(abs(vQ.x),abs(vQ.y))>0.6)discard;if(b<l*0.7)discard;}
 else if(k==7){float y=vQ.y*0.5+0.5,w=mix(1.0,0.12,y)*(0.85+0.15*sin(uTime*60.0+sd*9.0));if(abs(vQ.x)>w)discard;float e=abs(vQ.x)/w+y*0.9;c=e<0.62?vec3(1.0,0.98,0.90):c;if(e>1.05&&b<y)discard;}
 else{if(max(abs(vQ.x),abs(vQ.y))>0.7||b<0.3)discard;}
 o=vec4(c,1.0);}`;
// ---- last pass: ship outline, dither, posterise
const FS_POST=GL_HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uC;uniform vec4 uFlash;uniform vec4 uFx;uniform float uTime; // fx: vignette, speed lines, shake, rattle
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),s=textureSize(uC,0);vec4 c=texelFetch(uC,p,0);
 if(c.a>0.25){float m=1.0;for(int i=0;i<4;i++){ivec2 q=p+(i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1));m=min(m,texelFetch(uC,clamp(q,ivec2(0),s-1),0).a);}if(m<0.25)c.rgb=vec3(0.078,0.055,0.071);else if(m<0.75&&c.a>0.75)c.rgb*=0.35;}
 vec2 q=vUv-0.5;ivec2 bq=p&3;int x=bq.x^bq.y,v=((x&1)<<3)|((bq.y&1)<<2)|(x&2)|((bq.y&2)>>1);float b=(float(v)+0.5)/16.0;
 float r=length(q*vec2(1.0,0.9));
 if(uFx.y>0.0){float a=floor(atan(q.y,q.x)*22.0),h=h12(vec2(a,floor(uTime*14.0)));if(h>0.90&&r>0.36+0.2*h12(vec2(a,2.0))&&b<uFx.y)c.rgb=mix(c.rgb,vec3(0.957,0.918,0.816),0.42);}
 c.rgb*=1.0-uFx.x*smoothstep(0.35,0.75,r);
 float fl=uFlash.a*(0.35+smoothstep(0.2,0.65,r));if(b<fl)c.rgb=mix(c.rgb,uFlash.rgb,0.75);
 c.rgb=floor(clamp(c.rgb,0.0,1.0)*22.0+0.5+(b-0.5)*0.35)/22.0;o=vec4(c.rgb,1.0);}`;
