const HEADER=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const COMMON=`
uniform vec3 uCam,uSun;uniform float uTime,uFar;
uniform sampler2D uShadow,uGlow,uSky;
uniform vec4 uLp[4];uniform vec3 uLc[4];uniform vec4 uShip;
const float W=2048.;
vec3 sky(vec3 d){return textureLod(uSky,vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5),0.).rgb;}
vec3 haze(vec3 d){return mix(vec3(.30,.13,.36),vec3(.16,.08,.27),clamp(d.y*2.5+.3,0.,1.))+vec3(.42,.2,.12)*pow(max(dot(d,uSun),0.),8.);}
float sunlit(vec3 w,float bias){
  float s=textureLod(uShadow,(w.xz-w.y*uSun.xz/uSun.y)/W,0.).r;
  return w.y+bias>=s?1.:0.;}
// p is relative to the camera, w is the place on the moon
vec3 light(vec3 col,vec3 n,vec3 p,vec3 w,float bias,float shipShade){
  float d=max(dot(n,uSun),0.),s=d>0.?sunlit(w,bias):0.;
  if(shipShade>0.&&s>0.){vec3 q=p-uShip.xyz;float a=dot(q,-uSun);if(a>0.&&length(q+uSun*a)<uShip.w)s=0.;}
  vec3 L=mix(vec3(.20,.13,.30),vec3(.42,.33,.58),n.y*.5+.5);
  L*=mix(.55,1.,smoothstep(0.,50.,w.y));
  L+=vec3(1.0,.86,.70)*d*s;
  float g=textureLod(uGlow,w.xz/W,0.).r;L+=vec3(1.7,.55,.12)*g*exp(-max(w.y-34.,0.)*.035)*(.75+.25*n.y);
  for(int i=0;i<4;i++){vec3 q=uLp[i].xyz-p;float r=length(q);if(r<uLp[i].w)L+=uLc[i]*(1.-r/uLp[i].w)*(.45+.55*max(dot(n,q/r),0.));}
  vec3 c=col*L;float m=max(max(c.r,c.g),c.b);return m>.62?c*(.62+.33*(1.-exp(-(m-.62)/.42)))/m:c;}
vec3 fog(vec3 c,float t,vec3 d){return mix(c,haze(d),smoothstep(uFar*.28,uFar*.97,t));}
`;
const VS_QUAD=HEADER+`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
// the moon: walk a grid, march the height field, test the boxes in each square
const FS_WORLD=HEADER+COMMON+`
uniform vec3 uR,uU,uF;uniform vec2 uTan,uRes,uZ;uniform float uClip;
uniform sampler2D uH,uCells,uBox;uniform highp usampler2D uM;uniform float uTop;
out vec4 o;
float H(vec2 p){return textureLod(uH,p/W,0.).r;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
bool trace(vec3 ro,vec3 rd,float t,float mx,out float T,out vec3 n,out int mat,out float seed){
  vec3 inv=1./(rd+vec3(equal(rd,vec3(0)))*1e-7);vec2 st=sign(inv.xz);
  vec2 q=ro.xz+rd.xz*t;ivec2 c=ivec2(floor(q/16.));
  vec2 tm=((vec2(c)+max(st,0.))*16.-ro.xz)*inv.xz,td=abs(16.*inv.xz);
  for(int g=0;g<170;g++){
    if(t>mx)return false;
    ivec2 cw=c&127;vec4 I=texelFetch(uCells,cw,0);
    float t1=min(tm.x,tm.y),lo=min(ro.y+rd.y*t,ro.y+rd.y*t1),best=1e9;
    if(lo<I.w){
      vec2 off=vec2(c-cw)*16.;int s=int(I.x),e=s+int(I.y);
      for(int k=s;k<e;k++){
        ivec2 a=ivec2((k&511)*2,k>>9);vec4 A=texelFetch(uBox,a,0),B=texelFetch(uBox,a+ivec2(1,0),0);
        vec3 lo3=A.xyz-ro,hi3=B.xyz-ro;lo3.xz+=off;hi3.xz+=off;
        vec3 u=lo3*inv,v=hi3*inv,mn=min(u,v),mxx=max(u,v);
        float ta=max(max(mn.x,mn.y),mn.z),tb=min(min(mxx.x,mxx.y),mxx.z);
        if(ta<tb&&ta>=t-.01&&ta<best&&ta<=t1+.01){best=ta;mat=int(A.w)+16;seed=B.w;
          n=ta==mn.x?vec3(-st.x,0,0):ta==mn.y?vec3(0,-sign(rd.y),0):vec3(0,0,-st.y);}
      }
    }
    if(lo<I.z){
      float e=min(t1,best),len=e-t,cnt=clamp(ceil(len/(1.6+t*.007)),1.,12.),dt=len/cnt,p=t;
      for(float k=0.;k<=cnt;k++){
        float x=t+dt*k;
        if(ro.y+rd.y*x<H(ro.xz+rd.xz*x)){
          float a=p,b=x;for(int m=0;m<5;m++){float h=(a+b)*.5;if(ro.y+rd.y*h<H(ro.xz+rd.xz*h))b=h;else a=h;}
          T=b;vec2 w=ro.xz+rd.xz*b;
          n=normalize(vec3(H(w-vec2(1,0))-H(w+vec2(1,0)),2.,H(w-vec2(0,1))-H(w+vec2(0,1))));
          mat=int(texelFetch(uM,ivec2(floor(w/2.))&1023,0).r);seed=0.;return true;}
        p=x;}
    }
    if(best<1e8){T=best;return true;}
    if(rd.y>0.&&ro.y+rd.y*t1>uTop)return false;
    t=t1;if(tm.x<tm.y){tm.x+=td.x;c.x+=int(st.x);}else{tm.y+=td.y;c.y+=int(st.y);}
  }
  return false;}
void main(){
  vec2 v=(gl_FragCoord.xy/uRes*2.-1.)*uTan;vec3 f=uF+uR*v.x+uU*v.y,rd=normalize(f);float zc=1./length(f);
  float t=0.,T=1e9;vec3 n;int m;float seed;bool hit=false;
  if(uClip<uCam.y&&rd.y<0.)t=(uClip-uCam.y)/rd.y;
  else if(uCam.y>uTop)t=rd.y<-.001?(uTop-uCam.y)/rd.y:1e9;
  if(t<uFar)hit=trace(uCam,rd,t,uFar,T,n,m,seed);
  if(!hit){vec3 s=sky(rd);o=vec4(mix(s,haze(rd),smoothstep(.22,-.03,rd.y)*(rd.y<0.?1.:.92)),1.);gl_FragDepth=1.;return;}
  vec3 p=rd*T,w=uCam+p,c,em=vec3(0);float near=1.-smoothstep(120.,330.,T);
  if(T<=t+.02&&t>0.&&uClip<900.){o=vec4(.09,.06,.14,1.);gl_FragDepth=.5+.5*(uZ.x+uZ.y/(T*zc));return;}
  bool wall=n.y<.55;if(m==4&&wall)m=2;vec2 uv=m>=16?(abs(n.x)>.5?w.zy:abs(n.y)>.5?w.xz:w.xy):(wall?(abs(n.x)>abs(n.z)?w.zy:w.xy):w.xz);
  if(m==0){c=mix(vec3(.36,.31,.47),vec3(.60,.53,.70),smoothstep(48.,140.,w.y));c*=.92+.16*hash(floor(w.xz/32.));}
  else if(m==1){vec2 k=floor(uv/16.);c=vec3(.40,.36,.50)*(.88+.2*hash(k));vec2 e=abs(fract(uv/16.)-.5);c*=1.-.32*near*step(.475,max(e.x,e.y));}
  else if(m==2){vec2 g=wall?vec2(12.,11.):vec2(14.);vec2 k=floor(uv/g);float h=hash(k);c=mix(vec3(.27,.26,.40),vec3(.38,.35,.50),h);
    vec2 e=abs(fract(uv/g)-.5);c*=1.-.4*near*step(.46,max(e.x,e.y));
    if(wall&&h>.90)em=vec3(.25,.85,.78)*step(max(e.x,e.y*2.),.3);
    if(!wall&&min(abs(fract(w.x/28.)-.5),abs(fract(w.z/28.)-.5))<.03)em=vec3(.5,.2,.6)*near;}
  else if(m==3){float a=sin(w.x*.21+uTime*1.1+sin(w.z*.13+uTime*.6)*2.)+sin(w.z*.19-uTime*.8+sin(w.x*.11)*2.);
    c=vec3(0);em=mix(vec3(.93,.27,.05),vec3(1.,.72,.2),smoothstep(-.3,1.6,a));if(a<-1.25)em=vec3(.45,.09,.08);if(wall)em*=.9;}
  else if(m==4||m==20){float s=step(.5,fract((uv.x+uv.y)/7.));c=mix(vec3(.93,.70,.16),vec3(.17,.13,.22),near>0.?s:.5);}
  else if(m==5){c=vec3(.72,.67,.80);float a=fract(w.y/7.);c*=a<.1?.7:1.;}
  else{
    int b=m-16;c=vec3(.27,.25,.36);vec2 k=floor(uv/6.);float h=hash(k+seed*91.);vec2 e=abs(fract(uv/6.)-.5);float line=near*step(.45,max(e.x,e.y));
    if(b==0)c*=.85+.3*h;
    else if(b==1)c=vec3(.70,.65,.76)*(.9+.14*h)*(1.-.25*line);
    else if(b==2)c=vec3(.92,.62,.13);
    else if(b==3){c=vec3(.1);em=vec3(.35,1.,.86);}
    else if(b==5)c=mix(vec3(.24,.52,.55),vec3(.33,.62,.62),step(.5,fract(w.x/18.+w.z/18.)));
    else if(b==6){c=mix(vec3(.36,.31,.48),vec3(.50,.42,.58),seed);c*=1.-.2*line;vec2 q=fract(uv/vec2(5.,6.));float y=hash(floor(uv/vec2(5.,6.))+seed*37.);
      if(abs(n.y)<.5&&y>.62&&q.x>.25&&q.x<.75&&q.y>.35&&q.y<.72)em=(y>.82?vec3(1.,.72,.33):vec3(.45,.85,.95))*mix(.55,1.,near);}
    else if(b==7){c=vec3(0);em=vec3(1.,.5,.14);}
    else if(b==8)c=vec3(.50,.46,.60)*(.92+.12*h)*(1.-.2*line);
    else if(b==9){float s=fract(w.y/20.);c=s<.35?vec3(.82,.23,.17):vec3(.86,.82,.86);}
    else if(b==10){c=mix(vec3(.16,.40,.70),vec3(.85,.42,.16),step(.5,seed))*(.82+.3*step(.5,fract(uv.x/2.4)));}
    else if(b==11){c=vec3(.1);em=vec3(1.,.33,.62);}
  }
  c=light(c,n,p,w+n*.9,m<16?2.6:1.1,1.)+em;
  o=vec4(fog(c,T,rd),1.);
  gl_FragDepth=clamp(.5+.5*(uZ.x+uZ.y/(T*zc)),0.,.99999);
}`;
const VS_MESH=HEADER+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;
layout(location=3)in vec4 m0;layout(location=4)in vec4 m1;layout(location=5)in vec4 m2;layout(location=6)in vec4 aT;layout(location=7)in vec4 aX;
uniform vec3 uR,uU,uF;uniform vec2 uTan,uZ;
out vec3 vP;flat out vec3 vN;flat out vec4 vC;flat out vec4 vT;flat out vec4 vX;
void main(){vec4 p=vec4(aP,1.);vP=vec3(dot(m0,p),dot(m1,p),dot(m2,p));
  vN=normalize(vec3(dot(m0.xyz,aN),dot(m1.xyz,aN),dot(m2.xyz,aN)));vC=aC;vT=aT;vX=aX;
  float d=dot(uF,vP);gl_Position=vec4(dot(uR,vP)/uTan.x,dot(uU,vP)/uTan.y,d*uZ.x+uZ.y,d);}`;
// aX: glow, whitening, space object (no moon light or haze), unused
const FS_MESH=HEADER+COMMON+`
in vec3 vP;flat in vec3 vN;flat in vec4 vC;flat in vec4 vT;flat in vec4 vX;out vec4 o;
float bayer(ivec2 p){int x=p.x&3,y=p.y&3;int v=((x^y)&1)*8+(y&1)*4+(((x>>1)^(y>>1))&1)*2+((y>>1)&1);return(float(v)+.5)/16.;}
void main(){
  if(vT.a<bayer(ivec2(gl_FragCoord.xy)))discard;
  vec3 n=normalize(vN),c=vC.rgb*vT.rgb,r;float t=length(vP);vec3 d=vP/t;
  if(vX.z>.5){r=c*(vec3(.17,.11,.26)+vec3(.95,.8,.66)*max(dot(n,uSun),0.));r=mix(r,c,max(vC.a,vX.x));}
  else{r=light(c,n,vP,uCam+vP+n*.4,2.2,0.);r+=c*pow(1.-abs(dot(n,d)),3.)*.18;r=mix(r,c*1.15,clamp(vC.a+vX.x,0.,1.));r=fog(r,t,d);}
  o=vec4(mix(r,vec3(1),vX.y),1.);}`;
const FS_SKY=HEADER+`
uniform vec2 uRes;uniform vec3 uSun;out vec4 o;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
  vec2 q=gl_FragCoord.xy/uRes;float a=(q.x-.5)*6.2831853,b=(q.y-.5)*3.1415927;vec3 d=vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b));
  vec3 w=vec3(fbm(d*2.2+3.),fbm(d*2.2+9.),fbm(d*2.2+17.));float n=fbm(d*2.6+w*2.2),k=fbm(d*5.+w*3.+31.);
  float c=smoothstep(.36,.72,n);
  vec3 col=mix(vec3(.045,.02,.09),vec3(.30,.10,.46),c);
  col=mix(col,vec3(.66,.25,.74),smoothstep(.52,.80,n)*smoothstep(.35,.65,k));
  col=mix(col,vec3(.98,.55,.78),smoothstep(.66,.86,n)*smoothstep(.5,.7,k)*.75);
  col*=1.-.55*smoothstep(.52,.72,fbm(d*4.2+w*1.6+50.));
  for(int i=0;i<2;i++){float g=i==0?90.:190.;vec3 p=d*g,id=floor(p);float h=h3(id+float(i)*31.);if(h>.985){float r=length(fract(p)-.5);col+=mix(vec3(1.,.8,.7),vec3(.8,.85,1.),fract(h*777.))*smoothstep(i==0?.32:.45,.05,r)*(i==0?1.1:.7);}}
  float s=dot(d,normalize(uSun));col+=vec3(1.,.72,.45)*(smoothstep(.9975,.9983,s)*2.+pow(max(s,0.),90.)*.6+pow(max(s,0.),12.)*.16);
  o=vec4(col,1.);}`;
// glow, ordered dither, colour steps
const FS_POST=HEADER+`
uniform sampler2D uTex;uniform vec2 uRes;uniform vec4 uFx;out vec4 o;
float bayer(ivec2 p){int x=p.x&3,y=p.y&3;int v=((x^y)&1)*8+(y&1)*4+(((x>>1)^(y>>1))&1)*2+((y>>1)&1);return(float(v)+.5)/16.;}
vec3 g(vec2 u){vec3 c=textureLod(uTex,u,0.).rgb;return max(c-.9,0.);}
void main(){
  vec2 u=gl_FragCoord.xy/uRes,d=u-.5;vec3 c=textureLod(uTex,u,0.).rgb,b=vec3(0);vec2 p=1./uRes;
  if(uFx.y>0.){vec3 s=c;for(float i=1.;i<4.;i++)s+=textureLod(uTex,u-d*dot(d,d)*i*.05*uFx.y,0.).rgb;c=s*.25;}
  b+=g(u+p*vec2(3,1))+g(u+p*vec2(-3,-1))+g(u+p*vec2(-1,3))+g(u+p*vec2(1,-3))+g(u+p*vec2(6,-4))+g(u+p*vec2(-6,4))+g(u+p*vec2(4,6))+g(u+p*vec2(-4,-6));
  c+=b*.8;c*=1.-dot(d,d)*.45;
  c=mix(c,vec3(1.,.2,.12),uFx.x*smoothstep(.1,.6,dot(d,d)*1.6));c*=1.-uFx.z;
  c=pow(clamp(c,0.,1.),vec3(.88));
  const float L=18.;c=floor(c*L+bayer(ivec2(gl_FragCoord.xy)))/L;o=vec4(c,1.);}`;
