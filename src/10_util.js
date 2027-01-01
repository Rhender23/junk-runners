const W=2048,CELL=16,CN=128,HN=1024,GROUND=48;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
// shortest offset on the repeating map, and shortest angle
const wd=d=>{d=(d+WR/2)%WR;if(d<0)d+=WR;return d-WR/2};
const wa=a=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI};
const mod=(a,n)=>((a%n)+n)%n;
const V=(x=0,y=0,z=0)=>({x,y,z});
const vlen=v=>Math.hypot(v.x,v.y,v.z);
const norm=v=>{const l=vlen(v)||1;return V(v.x/l,v.y/l,v.z/l)};
const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const mixv=(a,b,t)=>V(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t));
const delta=(a,b)=>V(wd(b.x-a.x),b.y-a.y,wd(b.z-a.z));
const dirOf=(yaw,pitch)=>{const c=Math.cos(pitch);return V(Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c)};
// right, up, forward from yaw, pitch and bank
function basis(yaw,pitch,bank){
  const f=dirOf(yaw,pitch),r=V(Math.cos(yaw),0,Math.sin(yaw)),u=cross(r,f),c=Math.cos(bank),s=Math.sin(bank);
  return{f,r:V(r.x*c-u.x*s,r.y*c-u.y*s,r.z*c-u.z*s),u:V(u.x*c+r.x*s,u.y*c+r.y*s,u.z*c+r.z*s)};
}
const lookBasis=f=>{f=norm(f);let r=cross(f,Math.abs(f.y)>.98?V(0,0,-1):V(0,1,0));r=norm(r);return{f,r,u:cross(r,f)}};
const at=(p,b,x,y,z)=>V(p.x+b.r.x*x+b.u.x*y-b.f.x*z,p.y+b.r.y*x+b.u.y*y-b.f.y*z,p.z+b.r.z*x+b.u.z*y-b.f.z*z);
const store={get(k,d){try{const v=localStorage.getItem('junkrunner.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('junkrunner.'+k,JSON.stringify(v))}catch(e){}}};

// older browsers: rounded corners for canvas paths
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
