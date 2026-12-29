// ===================== LETTERING, PORTRAITS, INSTRUMENTS AND THE TRADE WINDOW =====================
const U={c:null,x:null,w:320,h:200,k:3,touch:false,btns:[],focus:0,tab:0,page:0,patter:'',screen:'load',load:0};
const FONT=(()=>{const s='0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00 14083E0814 08083E0808 0050300000 0808080808 0060600000 2010080402 3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 0041221408 0201510906 324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543'.split(' ');
  return s.map((g,i)=>{const c=[0,1,2,3,4].map(k=>parseInt(g.slice(k*2,k*2+2),16));if(i==0)return[0,0,0];while(c.length&&!c[0])c.shift();while(c.length&&!c[c.length-1])c.pop();return c})})();
const COPYR=[0x3E,0x41,0x5D,0x55,0x55,0x41,0x3E];
const glyph=ch=>ch==='©'?COPYR:FONT[ch.charCodeAt(0)-32]||FONT[31];
const textW=(t,s=1)=>{let w=0;for(const c of t)w+=glyph(c).length+1;return(w-1)*s};
const atlas={};
function text(t,x,y,col=C.ivory,al=0,s=1,shadow=C.soot){ // al: 0 left, .5 centre, 1 right
  t=String(t).toUpperCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"');x=round(x-textW(t,s)*al);y=round(y);const X2=U.x;
  const put=(col,ox,oy)=>{let q=x+ox;const A=atlas[col+s]=atlas[col+s]||{};for(const c of t){const g=glyph(c);if(c!==' '){let m=A[c];if(!m){m=A[c]=document.createElement('canvas');m.width=g.length*s;m.height=7*s;const z=m.getContext('2d');z.fillStyle=col;g.forEach((b,i)=>{for(let j=0;j<7;j++)if(b>>j&1)z.fillRect(i*s,j*s,s,s)})}X2.drawImage(m,q,y+oy)}q+=(g.length+1)*s}};
  if(shadow){put(shadow,s,s);if(shadow!==1){put(shadow,0,s);put(shadow,s,0)}}put(col,0,0);
}
const R=(x,y,w,h,c)=>{U.x.fillStyle=c;U.x.fillRect(round(x),round(y),round(w),round(h))};
function wrap(t,w){const out=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(textW(n.toUpperCase())>w&&l){out.push(l);l=p}else l=n}if(l)out.push(l);return out}
function plate(x,y,w,h,fill='#241A22',edge=C.steel){x=round(x);y=round(y);w=round(w);h=round(h);R(x-1,y-1,w+2,h+2,C.soot);R(x,y,w,h,edge);R(x+1,y+1,w-2,h-2,'#3A3038');R(x+2,y+2,w-3,h-3,fill);for(const[a,b]of[[x+2,y+2],[x+w-4,y+2],[x+2,y+h-4],[x+w-4,y+h-4]])R(a,b,2,2,C.dim)}
function hazard(x,y,w,h){R(x,y,w,h,C.yellow);U.x.fillStyle=C.soot;U.x.save();U.x.beginPath();U.x.rect(round(x),round(y),round(w),round(h));U.x.clip();for(let i=-h;i<w+h;i+=10)for(let j=0;j<h;j++)U.x.fillRect(round(x+i+j),round(y+h-1-j),5,1);U.x.restore()}
function bar(x,y,w,h,v,col){R(x-1,y-1,w+2,h+2,C.soot);R(x,y,w,h,'#3A3038');const n=round(w*clamp(v));R(x,y,n,h,col);if(n>1)R(x,y,n,1,'#FFFFFF44')}
function skull(x,y,lit,blink){const c=lit?(blink?C.hot:C.ivory):'#4A3E46',e=C.soot;R(x-1,y-1,11,11,e);R(x+1,y,7,1,c);R(x,y+1,9,5,c);R(x+2,y+6,5,3,c);R(x+1,y+2,2,3,lit&&blink?C.gold:e);R(x+6,y+2,2,3,lit&&blink?C.gold:e);R(x+4,y+4,1,2,e);R(x+3,y+7,1,2,e);R(x+5,y+7,1,2,e)}
function rivet(x,y){R(x,y,7,7,C.soot);R(x+1,y,5,7,C.gold);R(x,y+1,7,5,C.gold);R(x+2,y+2,3,3,'#A87A2E');R(x+2,y+1,2,1,'#FFF6D8')}

// ---- portraits, plotted by hand on small canvases
const PORT={};
function plot(key,w,h,fn){if(PORT[key])return PORT[key];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const P={r:(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},e:(cx,cy,rx,ry,col)=>{x.fillStyle=col;for(let j=-Math.ceil(ry);j<=ry;j++){const q=1-(j*j)/(ry*ry);if(q<0)continue;const k=round(rx*sqrt(q));x.fillRect(round(cx-k),round(cy+j),k*2+1,1)}},
    l:(a,b,c,d,col,t=1)=>{x.fillStyle=col;const n=max(abs(c-a),abs(d-b),1);for(let i=0;i<=n;i++)x.fillRect(round(a+(c-a)*i/n),round(b+(d-b)*i/n),t,t)}};fn(P,x);return PORT[key]=c}
function krugFace(f,blink,sweat){return plot('k'+f+blink+sweat,44,44,P=>{
  const g='#5E8C3A',gl='#7FAE4C',gd='#41662B',iv=C.ivory,k='#1B1618';P.r(0,0,44,44,'#1B2036');P.e(33,12,13,13,'#2A2A3E');P.e(35,10,9,9,'#7A2E22');P.l(28,4,38,17,'#FF6A1A');
  P.e(22,46,19,10,'#6B4A2C');P.e(22,45,14,8,'#4C3420');P.r(10,38,24,2,C.yellow);for(let i=0;i<6;i++)P.r(10+i*4,38,2,2,k);
  P.e(5,22,5,4,gd);P.e(39,22,5,4,gd);P.l(0,18,6,22,g,3);P.l(41,18,36,22,g,3);P.r(2,20,2,3,C.gold);
  P.e(22,24,15,14,gd);P.e(22,23,14,13,g);P.e(18,19,8,6,gl);P.e(22,31,12,7,g);P.e(22,13,14,7,'#6B4A2C');P.r(8,12,29,3,'#4C3420');P.l(12,8,31,8,'#8A6238');
  const shut=f=='wince'||blink,big=f=='bellow'||f=='betrayed';
  P.r(7,17,30,3,k);for(const x of[15,28]){P.e(x,20,6,big?6:5,C.brass||'#E0B050');P.e(x,20,4,big?4:3,shut?gd:'#FFF6D8');if(shut)P.r(x-4,20,9,1,k);else{P.r(x-1+(f=='betrayed'?0:1),f=='betrayed'?18:19,3,3,'#A8281E');P.r(x,f=='betrayed'?19:20,1,1,k)}}
  P.l(27,16,31,23,'#CFE4EE');P.l(30,18,28,21,'#CFE4EE');
  if(f=='betrayed'){P.l(9,13,17,10,k,2);P.l(26,10,34,13,k,2)}else{P.l(9,11,18,15,k,2);P.l(25,15,34,11,k,2)}
  P.e(22,27,3,2,gd);P.r(20,27,1,1,k);P.r(24,27,1,1,k);
  if(f=='bellow'){P.e(22,35,9,6,k);P.e(22,38,5,2,'#A8281E');for(let i=0;i<5;i++)P.r(15+i*3,30,2,2,iv)}
  else if(f=='grin'){P.r(12,31,21,6,k);P.r(11,30,2,3,k);P.r(32,30,2,3,k);for(let i=0;i<7;i++)P.r(13+i*3,31+(i&1),2,3,iv);}
  else if(f=='wince'){P.r(14,33,17,4,k);for(let i=0;i<5;i++)P.r(15+i*3,34,2,2,iv)}
  else if(f=='betrayed'){P.e(22,35,5,3,k);P.r(18,32,9,1,gd)}
  else{P.l(14,33,30,33,k,2);P.r(18,34,8,1,gd)}
  P.r(12,27,3,8,iv);P.r(13,25,2,2,iv);P.r(30,30,3,5,iv);P.r(30,29,2,1,'#C9B98E');
  if(sweat){P.r(8,25,2,3,'#7FB8E0');P.r(35,28,2,3,'#7FB8E0');P.r(20,11,2,3,'#7FB8E0')}
})}
function magFace(f,tick){return plot('m'+f+tick,60,52,P=>{
  const g='#8FA04A',gd='#66733A',gl='#B4C468',k='#17121A';P.r(0,0,60,52,'#17121A');for(let i=0;i<7;i++){P.r(i*9,3+(i*5)%9,7,1,'#5A4A4E');P.r(i*9+1,4+(i*5)%9,4,6,['#9A4628','#5A4A4E','#E0B050','#5E2A4E'][i%4])}
  P.e(30,53,24,9,'#5E2A4E');P.e(30,49,20,5,'#7C3C68');P.r(12,48,36,1,'#E0B050');P.e(30,44,12,9,'#9A4628');P.r(24,37,12,3,'#F2E2BE');
  for(const s of[-1,1]){for(let i=0;i<20;i++){const w=round(8*(1-i/20)+1);P.r(30+s*(9+i)-(s<0?1:0),18-round(i*.35)-(f=='sulk'?-round(i*.5):0),2,w,i%5==4?gd:g);if(w>4)P.r(30+s*(9+i)-(s<0?1:0),20-round(i*.35)-(f=='sulk'?-round(i*.5):0),2,w-4,'#C77A5A')}P.r(30+s*24,18+(f=='sulk'?6:0),2,4,'#E0B050')}
  P.e(30,25,12,13,gd);P.e(30,24,11,12,g);P.e(26,18,6,4,gl);P.e(30,11,8,5,'#5E2A4E');P.r(21,12,19,2,'#E0B050');
  P.e(24,22,4,3,k);P.r(22,22,5,1,gd);P.l(20,18,28,20,k);                             // the missing eye
  P.e(36,22,7,7,'#E0B050');P.e(36,22,5,5,'#FFF6D8');P.r(35+(tick?1:-1),21,3,4,'#9A4628');P.r(36+(tick?1:-1),22,1,2,k);P.r(33,18,2,2,'#FFFFFF');P.r(43,24,2,8,'#E0B050');
  P.e(30,28,2,4,gd);P.r(29,31,3,1,k);
  if(f=='grin'){P.r(21,33,18,4,k);P.r(20,31,2,3,k);P.r(38,31,2,3,k);for(let i=0;i<6;i++)P.r(22+i*3,33,2,3-(i&1),i==2?C.gold:'#F2E2BE')}
  else if(f=='sulk'){P.l(23,36,30,33,k,2);P.l(30,33,37,36,k,2)}
  else{P.r(23,34,14,2,k);P.r(28,34,2,2,C.gold)}
  P.r(2,40,16,11,'#6B4A2C');P.r(3,41,14,9,k);for(let r=0;r<3;r++){P.r(3,42+r*3,14,1,'#5A4A4E');for(let i=0;i<4;i++)P.r(4+((i*3+r*2+(tick?1:0))%12),41+r*3,2,2,C.gold)}
  P.r(17,43,3,3,g);
})}
// ---- the logo, welded out of scrap
function logo(){return plot('logo'+(U.w<300?1:0),42*(U.w<300?5:7)+16,U.w<300?88:122,(P,x)=>{
  const s=U.w<300?5:7,pal=[['#A8281E','#D0503A','#6E1A16'],['#5C5860','#8A8690','#3A3740'],['#E0A82E','#FFD86A','#9A6A1C'],['#C4572E','#E88A50','#7A2E22'],['#EFE3C2','#FFFFFF','#A89A78'],['#7A2E22','#A8503A','#4E1C18'],['#5C5860','#8A8690','#3A3740']];
  [['JUNK',4],['RUNNERS',0]].forEach(([w,o],r)=>{let q=8+(42*s-(w.length*6-1)*s)/2;
    [...w].forEach((ch,li)=>{const g=glyph(ch),n=g.length,on=(i,j)=>i>=0&&j>=0&&i<n&&j<7&&(g[i]>>j&1),X0=round(q+(5-n)*s/2),Y0=4+r*(8*s)+[0,2,-1,1,2,0,1][li],c=pal[(li*3+r*2)%7];
      const each=f=>{for(let i=0;i<n;i++)for(let j=0;j<7;j++)if(on(i,j))f(X0+i*s,Y0+j*s,i,j)};
      each((a,b)=>P.r(a-2,b-2,s+4,s+8,'#140E12'));each((a,b)=>P.r(a,b+s,s,3,c[2]));each((a,b)=>P.r(a,b,s,s,c[0]));
      each((a,b,i,j)=>{if(!on(i,j-1))P.r(a,b,s,1,c[1]);if(!on(i-1,j))P.r(a,b,1,s,c[1]);if(!on(i+1,j))P.r(a+s-1,b,1,s,c[2]);
        const h=(i*7+j*13+li*5+r*3)%11;
        if((li+r)%4==2){for(let t=0;t<s;t++)if(((a+t+b)>>2)%3==0)P.r(a+t,b,1,s,'#1B1618')}
        else if((li+r*2)%5==4&&(i+j)&1)P.r(a,b,s,s,'#1B1618');
        else if(h==3){P.r(a+1,b+1,s-2,s-2,c[2]);P.r(a+1,b+1,2,2,c[1])}
        if(h==0||h==6){P.r(a+(s>>1)-1,b+(s>>1)-1,2,2,'#140E12');P.r(a+(s>>1)-1,b+(s>>1)-1,1,1,'#FFF6D8')}
        if(h==8&&on(i,j+1)){for(let t=0;t<s;t+=2)P.r(a+t,b+s-1,1,2,'#FFB45A')}  // weld beads
        if(!on(i,j+1)&&h==5)P.r(a+2,b+s+3,1,4,'#C4572E')});                       // rust run
      q+=6*s});
  });
})}
// ---- buttons shared by touch, mouse and keyboard
function btn(id,x,y,w,h,label,fn,o={}){
  x=round(x);y=round(y);w=round(w);h=round(h);const i=U.btns.length,f=U.keys&&U.focus===i;U.btns.push({id,x,y,w,h,fn,off:o.off});
  R(x-1,y-1,w+2,h+2,f?C.gold:C.soot);R(x,y,w,h,o.off?'#3A3038':o.on?C.hotrust:C.iron);R(x+1,y+1,w-2,h-2,o.off?'#2A2228':o.on?C.rust:'#3E3239');R(x+1,y+1,w-2,1,o.off?'#3A3038':'#8A7F78');
  text(label,x+w/2,y+(h-7)/2,o.off?C.dim:o.col||C.ivory,.5);
}
const fmt=n=>{n=floor(n);return n>=1000?floor(n/1000)+','+String(n%1000).padStart(3,'0'):''+n},clockT=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');

// ---- screens
function drawHud(cam){
  const x=U.x;x.clearRect(0,0,U.w,U.h);U.btns=[];
  if(U.screen==='load')return drawLoad();if(U.screen==='fix')return drawFix();
  if(G.mode==='title')return drawTitle();if(G.mode==='trade')return drawTrade();
  drawFlight(cam);
}
function drawLoad(){R(0,0,U.w,U.h,C.soot);const l=logo();U.x.drawImage(l,round((U.w-l.width)/2),round(U.h*.2));const w=min(180,U.w-40),x=(U.w-w)/2,y=U.h*.2+l.height+18;bar(x,y,w,6,U.load,C.hot);text(U.load<.35?'LIGHTING THE FURNACES':U.load<.8?'POURING THE SLAG':'WELDING ON THE TUSKS',U.w/2,y+12,C.ivory,.5)}
function drawTitle(){
  const l=logo(),fade=U.fade||0;U.x.globalAlpha=1-fade;const wide=U.w>U.h;U.x.drawImage(l,round((U.w-l.width)/2),round(wide?U.h*.05:U.h*.10));
  text('V'+VERSION,U.w-5,5,C.ivory,1);
  if(SAVE.best.junk>0)text('BEST RUN '+fmt(SAVE.best.junk)+' JUNK, '+clockT(SAVE.best.time),5,5,C.gold);
  const bw=min(178,U.w-20),by=wide?U.h-64:U.h-114,bx=round((U.w-bw)/2);plate(bx,by,bw,48);U.x.drawImage(krugFace(floor(G.time/3)%3==1?'grin':'idle',G.time%4<.15?1:0,0),bx+3,by+2);
  text('KRUG HALFTUSK',bx+52,by+8,C.green);text('ORC PILOT // RUSTMAW',bx+52,by+20,C.ivory);text('THE SCRAPJAW',bx+52,by+32,C.yellow);
  const pt=U.touch||(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?'TAP TO FLY':'CLICK OR PRESS ANY KEY TO FLY';if(G.time%1.2<.85){const v=textW(pt);R(U.w/2-v/2-5,by-17,v+10,13,'#140E12AA');text(pt,U.w/2,by-14,C.gold,.5)}
  const yb=wide?U.h-22:U.h-56,nl=wrap(NOTICE,wide?U.w-170:U.w-12);nl.forEach((l,i)=>text(l,U.w/2,U.h-(wide?4:6)-(nl.length-i)*10+(wide?1:0),C.ivory,.5));btn('fix',5,yb,78,17,'FIX PICTURE',()=>openFix());btn('snd',U.w-73,yb,68,17,SND.on?'SOUND ON':'SOUND OFF',()=>soundToggle());
  U.x.globalAlpha=1;
}
let fixImgs=null;
function openFix(){U.screen='fix';fixImgs=null;U.focus=0;setTimeout(()=>{fixImgs=METHODS.map((n,m)=>{try{METHOD_PROGS[m].forEach(a=>startProg(...a));X.par=null;for(const a of METHOD_PROGS[m])progReady(a[0]);const w=128,h=80,px=testPixels(G.W,m,w,h),c=document.createElement('canvas');c.width=w;c.height=h;const im=new ImageData(w,h);for(let y=0;y<h;y++)for(let i=0;i<w*4;i++)im.data[(h-1-y)*w*4+i]=i%4==3?255:px[y*w*4+i];c.getContext('2d').putImageData(im,0,0);return c}catch(e){return String(e.message||e)}})},60)}
function drawFix(){
  R(0,0,U.w,U.h,'#140E12EE');text('FIX PICTURE',U.w/2,8,C.gold,.5);text('PICK THE ONE THAT LOOKS RIGHT',U.w/2,20,C.ivory,.5);
  if(!fixImgs){text('DRAWING...',U.w/2,U.h/2,C.ivory,.5);return}
  const wide=U.w>U.h,n=3,cw=wide?min(128,(U.w-40)/3):min(128,U.w-30),ch=wide?cw*.625:min(80,(U.h-90)/3-30),iw=ch*1.6;
  fixImgs.forEach((c,i)=>{const x=wide?U.w/2+(i-1)*(cw+8)-cw/2:(U.w-iw)/2,y=wide?36:36+i*(ch+30);if(typeof c==='string'){R(x,y,iw,ch,'#3A1410');wrap(c.slice(0,160),iw-6).slice(0,floor(ch/9)).forEach((l,j)=>text(l,x+3,y+3+j*9,C.hot,0,1,0))}else U.x.drawImage(c,round(x),round(y),round(iw),round(ch));
    btn('m'+i,x,y+ch+3,iw,18,METHODS[i],()=>{X.method=i;SAVE.method=i;saveNow();U.screen='play'},{on:X.method===i,off:typeof c==='string'})});
  const y=U.h-22;btn('auto',U.w/2-84,y,80,18,'AUTOMATIC',()=>{SAVE.method=-1;saveNow();U.screen='play';chooseMethod()},{on:SAVE.method<0});btn('back',U.w/2+4,y,80,18,'BACK',()=>U.screen='play');
}
function project(cam,d){const z=d[0]*cam.f[0]+d[1]*cam.f[1]+d[2]*cam.f[2],a=d[0]*cam.r[0]+d[1]*cam.r[1]+d[2]*cam.r[2],b=d[0]*cam.u[0]+d[1]*cam.u[1]+d[2]*cam.u[2],q=max(abs(z),.1);return{x:U.w/2*(1+a/q/cam.tan[0]),y:U.h/2*(1-b/q/cam.tan[1]),z}}
function edge(p,m=16,top=40,bot=60){let{x,y,z}=p;if(z<0){x=U.w/2+(x>U.w/2?1:-1)*U.w;y=U.h*.6}const o=x<m||x>U.w-m||y<top||y>U.h-bot;return{x:clamp(x,m,U.w-m),y:clamp(y,top,U.h-bot),out:o||z<0}}
function bracket(x,y,s,c){for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){R(x+a*s-(a>0?4:0)-1,y+b*s-(b>0?1:0)-1,7,3,C.soot);R(x+a*s-(a>0?0:0)-1,y+b*s-(b>0?4:0)-1,3,7,C.soot)}for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){R(x+a*s-(a>0?4:0),y+b*s,5,1,c);R(x+a*s,y+b*s-(b>0?4:0),1,5,c)}}
function radar(cx,cy,r){
  const x=U.x,s=G.s;for(let j=-r-1;j<=r+1;j++){const k=round(sqrt(max(0,(r+1)**2-j*j)));R(cx-k,cy+j,k*2+1,1,C.soot)}for(let j=-r;j<=r;j++){const k=round(sqrt(max(0,r*r-j*j)));R(cx-k,cy+j,k*2+1,1,'#14241A')}
  R(cx-r,cy,r*2,1,'#23402A');R(cx,cy-r,1,r*2,'#23402A');const c=cos(s.h),q=sin(s.h),rng=G.scene==='planet'?700:4500;
  const put=(p,col,z=2,pin)=>{const d=rel(p);let a=(d[0]*c-d[2]*q)/rng*r,b=(d[0]*q+d[2]*c)/rng*r;const l=hypot(a,b);if(l>r-2){if(!pin)return;a*=(r-2)/l;b*=(r-2)/l}R(cx+a-z/2,cy-b-z/2,z,z,col)};
  if(G.scene==='planet'){const[t]=trenchNear(s.p[0],s.p[2]),al=t.ax?s.p[0]:s.p[2];for(let i=-7;i<=7;i++){const v=al+i*90,o=trenchAt(t,v)[0];put(t.ax?[v,0,o]:[o,0,v],'#3F8F5A',1)}
    for(const t of G.near)if(t.type==='battery')put(t.p,t.warn>0?C.gold:C.hot,2);else if(t.type!=='rock')put(t.p,t.type==='mine'?C.yellow:C.dim,1);for(const l of G.loose)put(l.p,C.green,3,1);if(G.warden)put(G.warden.p,G.time%.4<.2?C.hot:C.gold,4,1);for(const b of G.shots)put(b.p,C.hot,1)}
  else{put([0,0,0],C.hotrust,5,1);put(STATION,C.gold,3,1);for(const t of G.rocks||[])if(!t.dead)put(t.p,C.dim,1)}
  R(cx-1,cy-2,3,3,C.green);R(cx,cy-3,1,1,C.green);
}
function heatCells(x,y,w,big){const s=G.s,n=8,cw=floor((w-(n-1)*2)/n);for(let i=0;i<n;i++){const on=s.heat*n>i+.02,c=s.locked?(G.time%.3<.15?C.hot:C.rust):i<4?C.green:i<6?C.yellow:C.hot;R(x+i*(cw+2)-1,y-1,cw+2,big?9:6,C.soot);R(x+i*(cw+2),y,cw,big?7:4,on?c:'#3A3038')}}
function skulls(x,y){const r=G.run;for(let i=0;i<5;i++)skull(x+i*12,y,r&&i<r.level,(r&&i===r.level-1&&r.warn&&G.time%.3<.15));if(r&&r.warn&&r.level<5&&G.time%.3<.15)skull(x+r.level*12,y,1,1)}

function drawFlight(cam){
  const s=G.s,sp=G.scene==='space',ck=G.vw[2],wide=U.w>U.h,cap=stat('hold'),hf=SAVE.junk.rust/cap,hm=stat('hull');
  // things in the world
  const used=[];const show=(p,n,c,o={})=>{const q=project(cam,rel(p,cam.abs)),e=edge(q,18,ck<.5&&q.x<60?104:38,ck>.5?U.h*.46:o.bot||66),d=hypot(...rel(p));if(o.far&&e.out)return e;for(const u of used)if(abs(u[0]-e.x)<60&&abs(u[1]-e.y)<24)e.y=u[1]+24;if(!o.close||d>o.close){used.push([e.x,e.y]);R(e.x-1,e.y-1,3,3,c);if(e.out){const a=atan2(e.y-U.h/2,e.x-U.w/2);R(e.x+cos(a)*5-1,e.y+sin(a)*5-1,3,3,c)}const al=e.x<50?0:e.x>U.w-50?1:.5,tx=al?al===1?U.w-4:e.x:4;text(n,tx,e.y+6,c,al);text(d>999?(d/1000).toFixed(1)+' KM':round(d)+' M',tx,e.y+15,C.ivory,al)}return e};
  if(G.mode==='fly'){
    if(sp){show([0,0,0],'RUSTMAW',C.hot,{close:2300});show([-13000,1600,9000],'RIMEGRAVE',C.dim,{far:1});show([13500,-900,8000],'GNARLWOOD',C.dim,{far:1});const e=G.canDock?edge(project(cam,rel(STATION,cam.abs)),18,38,66):show(STATION,'PAWNJAW',C.gold);if(G.canDock)text('DOCK '+round(hypot(...rel(STATION)))+' M',clamp(e.x+clamp(9000/hypot(...rel(STATION)),12,46)+5,4,U.w-74),e.y-5,C.green);if(G.canDock&&!e.out){bracket(e.x,e.y-2,clamp(9000/hypot(...rel(STATION)),12,46),C.green)}}
    for(const l of G.loose){const q=project(cam,rel(l.p,cam.abs)),e=edge(q,14,40,70);bracket(e.x,e.y,5+2*sin(G.time*8),C.green);if(!e.out)text(GRADES[l.g]+' '+PARTS[l.k],e.x,e.y+9,C.green,.5)}
    for(const g of G.geys)if(g.t<1){const q=project(cam,rel([g.p[0],g.p[1]+10,g.p[2]],cam.abs));if(q.z>0&&G.time%.2<.12){R(q.x-1,q.y-12,3,8,C.soot);R(q.x,q.y-11,1,5,C.hot);R(q.x,q.y-5,1,1,C.hot)}}
    if(!sp)for(const t of G.near)if(t.warn>0){const q=project(cam,rel([t.p[0],t.p[1]+5,t.p[2]],cam.abs));if(q.z>0){const k=4+t.warn*16;bracket(q.x,q.y,k,C.hot)}}
    // sights
    const f=fwdOf(s.h,s.pt),a=project(cam,[s.p[0]-cam.abs[0]+f[0]*420,s.p[1]-cam.abs[1]+f[1]*420,s.p[2]-cam.abs[2]+f[2]*420].map((v,i)=>i===1||sp?v:abs(v)>3000?wrapD(v):v));
    if(G.vw[0]<.6&&a.z>0){const c=s.locked?C.hot:C.green;for(const[dx,dy,w,h]of[[-8,0,5,1],[4,0,5,1],[0,-8,1,5],[0,4,1,5]]){R(a.x+dx-1,a.y+dy-1,w+2,h+2,'#140E1299');R(a.x+dx,a.y+dy,w,h,c)}
      if(ck<.5)heatCells(round(a.x-31),round(a.y+16),62)}
    if(G.target){const q=project(cam,rel(G.target.p,cam.abs));if(q.z>0){const d=hypot(...rel(G.target.p));bracket(q.x,q.y,clamp(G.target.r*U.h/d*.75,6,40),C.gold);text(round(d)+' M',q.x+clamp(G.target.r*U.h/d*.75,6,40)+4,q.y-3,C.gold)}}
  }
  if(ck>.02)drawCockpit(ck);
  if(G.mode!=='fly')return messages();
  if(ck<.5){
    const pw=wide?94:78;plate(4,4,pw,sp?38:41,'#241A22');
    text('HULL',9,9,s.hull<hm*.3&&G.time%.4<.2?C.hot:C.ivory,0,1,0);bar(34,9,pw-36,6,s.hull/hm,s.hull<hm*.3?C.hot:s.hull<hm*.6?C.yellow:C.green);
    text('HOLD',9,19,hf>=1&&G.time%.5<.25?C.gold:C.ivory,0,1,0);bar(34,19,pw-36,6,hf,C.gold);
    const n=G.run?G.run.parts.length:0;if(!sp){text(fmt(SAVE.junk.rust)+(wide&&SAVE.junk.rust<1000?' JUNK':''),9,30,C.gold,0,1,0);text(n+(n===1?' PART':' PARTS'),pw-1,30,n?C.green:C.dim,1,1,0)}else text('RIVETS '+fmt(SAVE.rv),9,28,C.gold,0,1,0);
    const r=wide?23:20;radar(U.w-r-6,r+6,r);text(round(s.v)+' M/S',U.w-5,r*2+12,C.green,1);text(sp?'SPACE':'ALT '+round(max(0,s.p[1])),U.w-5,r*2+22,C.green,1);
    if(!sp&&G.run){const kx=max(round(U.w/2-29),pw+10);skulls(kx,6);text(clockT(G.run.t),kx+29,19,G.run.warn?C.hot:C.ivory,.5);
      if(G.combo>1)text('X'+G.combo,U.w/2,wide?30:52,C.gold,.5,2)}
    const fw=44;const fx=4,fy=sp?46:49;if(U.h>190){R(fx,fy,fw+2,fw+2,C.steel);U.x.drawImage(krugFace(G.face,G.time%3.7<.13?1:0,(G.run&&(G.run.level>=3||s.hull<hm*.4))?1:0),fx+1,fy+1)}
  }
  messages();
  // hints, one at a time
  const H=U.touch?['DRAG ANYWHERE ON THE LEFT TO STEER','HOLD GUNS. SHOOT TANKS AND GUNS FOR JUNK','HOLD BOOST TO GO FASTER','DOUBLE-TAP TO ROLL. IT BATS SHOTS AWAY','TO LEAVE, CLIMB THROUGH THE CLOUDS']:['MOVE THE MOUSE OR USE WASD TO STEER','HOLD RIGHT MOUSE OR F TO FIRE','HOLD LEFT MOUSE OR SHIFT TO BOOST','CLICK OR PRESS R TO ROLL. IT BATS SHOTS AWAY','TO LEAVE, CLIMB THROUGH THE CLOUDS'];
  if(SAVE.runs<2&&!sp&&G.run&&!G.msg.length){const i=[3,12,22,34,70].findIndex(t=>G.run.t>t&&G.run.t<t+7);if(i>=0){const w=U.w-(U.touch&&!wide?0:20);note(H[i],w-20,ck)}}
  if(sp&&!G.msg.length&&G.time%6<3.5)note(G.canDock?(U.touch?'TAP DOCK':'PRESS E TO DOCK'):G.left||SAVE.junk.rust>0?'FLY TO THE PAWNJAW TO SELL':'DIVE INTO RUSTMAW',U.w-20,ck);
  if(U.touch)touchButtons();else if(G.canDock&&sp)btn('dock',U.w/2-34,U.h-30,68,20,'E  DOCK',()=>{G.in.dock=1},{col:C.green});
}
function note(t,w,ck){const wide=U.w>U.h,c=wide&&U.touch?(U.w-112)/2+14:U.w/2,l=wrap(t,min(w,wide&&U.touch?U.w-150:w));l.forEach((q,j)=>{const y=round(U.h*(ck>.5?.44:wide?.86:.26))+j*10,v=textW(q);R(c-v/2-4,y-2,v+8,11,'#140E12AA');text(q,c,y,C.ivory,.5)})}
function messages(){G.msg.forEach((m,i)=>{const big=m.big&&textW(m.t,2)<U.w-10?2:1;text(m.t,U.w/2,U.h*.24+i*16+(big>1?-4:0),m.c,.5,big)});
  if(G.mode==='crash'&&G.crashT>1){text('WRECKED',U.w/2,U.h*.40,C.hot,.5,3);text(G.why||'',U.w/2,U.h*.40+28,C.ivory,.5);text('MAG IS TOWING YOU HOME. FOR FREE.',U.w/2,U.h*.40+40,C.gold,.5)}}
// ---- touch pad: three things at once, and one thumb can bridge GUNS and BOOST
const PAD={};
function padLayout(){const w=U.w,h=U.h,r=w>h?25:27;PAD.guns={x:w-r-8,y:h-r*2-22,r};PAD.boost={x:w-r*2-28,y:h-r-8,r};PAD.view={x:w-19,y:h-r*3-44,r:13};PAD.snd={x:w-19,y:h-r*3-74,r:10};PAD.dock={x:w/2,y:h-(w>h?22:112),r:18};if(w>h){PAD.view={x:w-72,y:19,r:13};PAD.snd={x:w-99,y:17,r:10}}}
function disc(p,label,on,c){for(let j=-p.r;j<=p.r;j++){const k=round(sqrt(p.r*p.r-j*j)),e=abs(j)>p.r-2;R(p.x-k,p.y+j,k*2+1,1,e?c+'CC':on?c+'77':'#140E1288');if(!e){R(p.x-k,p.y+j,2,1,c+'CC');R(p.x+k-1,p.y+j,2,1,c+'CC')}}text(label,p.x+1,p.y-3,on?C.ivory:c,.5)}
function touchButtons(){padLayout();disc(PAD.guns,G.s.locked?'HOT':'GUNS',G.in.fire,G.s.locked?C.dim:C.hot);disc(PAD.boost,'BOOST',G.in.boost,C.green);disc(PAD.view,'VIEW',0,C.ivory);disc(PAD.snd,SND.on?'ON':'OFF',0,C.dim);if(G.canDock&&G.scene==='space')disc(PAD.dock,'DOCK',G.time%.6<.3,C.green);
  const t=IN.steer;if(t){const s=1/U.css;R(t.x0*s-1,t.y0*s-1,3,3,'#F4EAD088');const a=t.x*s,b=t.y*s;R(a-4,b-4,9,9,'#F4EAD055')}}

// ---- hand-plotted cockpit
function cockpitArt(){const w=U.w,h=U.h,key='cock'+w+'x'+h;return plot(key,w,h,(P,x)=>{
  const top=round(h*(w>h?.60:.68)),cx=w>>1,st='#4A464E',stl='#6E6A74',std='#2E2A33';
  // canopy struts and cracked glass
  for(let i=0;i<7;i++){P.l(round(w*.10)+i,0,-6+i,top+20,i<1?stl:i>5?C.soot:st,2);P.l(w-round(w*.10)-i,0,w+5-i,top+20,i<1?stl:i>5?C.soot:std,2)}
  P.r(0,0,w,5,std);P.r(0,5,w,1,C.soot);for(let i=0;i<w;i+=14){P.r(i+4,1,2,2,stl)}
  P.l(round(w*.72),6,round(w*.66),24,'#CFE4EE55');P.l(round(w*.66),24,round(w*.70),33,'#CFE4EE55');P.l(round(w*.66),24,round(w*.61),29,'#CFE4EE55');for(let i=0;i<4;i++)P.l(round(w*.2)+i*5,8,round(w*.2)-26+i*5,48,'#CFE4EE18',2);
  // dash: two bent plates that never matched
  for(let y=top;y<h;y++){const k=y-top,e=round(max(0,14-k)*w*.012);P.r(e,y,w-e*2,1,k<2?C.soot:k<4?stl:st)}
  for(let i=0;i<w;i+=2){const dy=round(6*Math.sin(i/w*PI));if(dy)P.r(i,top-dy,2,dy+1,i>w*.55?'#8E2A20':st);P.r(i,top-dy-1,2,1,C.soot)}
  P.r(round(w*.55),top+2,round(w*.45),7,'#A8281E');P.r(0,top+2,round(w*.55),7,stl);
  for(let i=6;i<w;i+=17){P.r(i,top+4,3,3,C.soot);P.r(i,top+4,2,2,'#B8B0A8')}
  // below the dials on a tall screen: patched plates, a snack tin, tally scratches and a photo of a tank exploding
  if(h-top>150){const y=top+104,H=h-y-10;P.r(8,y,w-16,H,C.soot);P.r(9,y+1,w-18,H-2,std);P.r(9,y+1,w-18,1,stl);for(let i=0;i<4;i++)P.r(11+(i&1)*(w-25),y+3+(i>>1)*(H-9),2,2,'#B8B0A8');
    P.r(round(w*.12),y+7,round(w*.26),min(H-14,30),'#7A2E22');P.r(round(w*.12),y+7,round(w*.26),1,'#C4572E');for(let i=0;i<9;i++){const X=round(w*.14)+i*4+(i>4?4:0);if(i%5==4)P.l(X-17,y+22,X-1,y+13,C.ivory);else P.l(X,y+12,X+1,y+23,C.ivory)}
    if(H>30)for(let i=0;i<5;i++)P.r(round(w*.44),y+8+i*5,round(w*.16),2,C.soot)}
  for(let i=0;i<w;i+=16)for(let j=0;j<4;j++){P.r(i+j,h-1-j,8,1,C.yellow)}
  P.r(0,h-5,w,1,C.soot);
  for(let i=0;i<5;i++)P.l(round(w*.03)+i*3,top+14,round(w*.03)+8-i*2,h-8,[C.hot,C.yellow,'#3B4FA0',C.green,'#A8281E'][i]);
  P.r(w-15,top+14,9,14,C.soot);P.r(w-13,top+16,5,3,C.hot);P.r(w-13,top+21,5,3,C.green);
})}
function dial(cx,cy,r,v,label,val){for(let j=-r-2;j<=r+2;j++){const k=round(sqrt(max(0,(r+2)**2-j*j)));R(cx-k,cy+j,k*2+1,1,C.soot)}for(let j=-r;j<=r;j++){const k=round(sqrt(r*r-j*j));R(cx-k,cy+j,k*2+1,1,'#1A2418')}
  for(let i=0;i<=8;i++){const a=PI*.75+i/8*PI*1.5;R(cx+cos(a)*(r-2),cy+sin(a)*(r-2),1,1,i>6?C.hot:C.green)}const a=PI*.75+clamp(v)*PI*1.5;for(let i=2;i<r-3;i++)R(cx+cos(a)*i,cy+sin(a)*i,1,1,C.hot);text(val,cx+1,cy+r-9,C.green,.5,1,0);text(label,cx+1,cy+r+4,C.ivory,.5)}
function drawCockpit(k){
  const x=U.x,w=U.w,h=U.h,s=G.s,top=round(h*(w>h?.60:.68)),sh=round((1-smooth(0,1,k))*h*.55)+(G.shake>0&&!CALM?round(rnd(-1.5,1.5)*G.shake):0);x.save();x.translate(0,sh);x.drawImage(cockpitArt(),0,0);
  // the ivory fang on its string
  const fx=round(w*.5),a=clamp(-s.bank*.6+sin(G.time*3)*.05,-1,1),L=17;for(let i=0;i<L;i++)R(fx+sin(a)*i,5+cos(a)*i,1,1,C.dim);for(let i=0;i<9;i++)R(fx+sin(a)*(L+i)-(8-i)/4,5+cos(a)*(L+i),max(1,(9-i)/2),1,C.ivory);
  // heading strip
  const hd=((s.h/TAU*360)%360+360)%360,hw=min(110,w*.42),hx=round(w/2-hw/2),hy=top+11;R(hx-1,hy-1,hw+2,11,C.soot);R(hx,hy,hw,9,'#1A2418');x.save();x.beginPath();x.rect(hx,hy,hw,9);x.clip();for(let d=-60;d<=60;d+=15){const v=round((hd+d)/15)*15,px=w/2+(v-hd)*1.1;const q=((v%360)+360)%360;if(q%45===0)text(['N','NE','E','SE','S','SW','W','NW'][q/45],px,hy+1,C.green,.5,1,0);else R(px,hy+3,1,3,C.green)}x.restore();R(w/2,hy-2,1,3,C.hot);
  const tall=h-top>112,flat=U.touch&&w>h,W2=w,wv=flat?w-116:w,r=clamp(floor(min(wv/17,(h-top-44)/2)),12,19),y1=top+24+r+2,sx=wv/2;
  dial(round(sx-wv*.36),y1,r,s.v/340,'M/S',round(s.v));
  const alt=G.scene==='space'?0:max(0,s.p[1]);dial(round(sx-wv*.36+r*2+9),y1,r,alt/600,'ALT',round(alt));
  // artificial horizon
  const ax=round(sx+(wv<300?6:0)),ar=r;for(let j=-ar-2;j<=ar+2;j++){const q=round(sqrt(max(0,(ar+2)**2-j*j)));R(ax-q,y1+j,q*2+1,1,C.soot)}const bk=s.bank+s.roll,cb=cos(bk),sb=sin(bk);for(let j=-ar;j<=ar;j++){const q=round(sqrt(ar*ar-j*j));for(let i=-q;i<=q;i++){const v=i*sb*1+j*cb+(-s.pt*ar*1.1)*-1;R(ax+i,y1+j,1,1,abs(v)<.7?C.ivory:v<0?'#1B2036':'#7A2E22')}}R(ax-7,y1,5,1,C.green);R(ax+3,y1,5,1,C.green);R(ax,y1,1,1,C.green);text('LEVEL',ax+1,y1+ar+4,C.ivory,.5);
  const rr=r+3;radar(round(sx+wv*.40-(wv<300?4:0)),y1,rr);
  const bx=round(ax+ar+8),bw=round(sx+wv*.40-rr-8-bx-(wv<300?4:0)),hm=stat('hull'),cap=stat('hold');
  if(bw>24){text('HULL',bx,y1-r,C.ivory,0,1,0);bar(bx,y1-r+8,bw,4,s.hull/hm,s.hull<hm*.3?C.hot:C.green);text('HOLD',bx,y1-r+15,C.ivory,0,1,0);bar(bx,y1-r+23,bw,4,SAVE.junk.rust/cap,C.gold)}
  const y2=y1+r+15;if(y2<h-14||tall){const c=min(116,wv*.44);text('HEAT',round(sx-wv*.46),y2,C.ivory);heatCells(round(sx-wv*.46+26),y2,round(c-20),true);skulls(round(sx+wv*.10),y2-1);if(G.target)text('RANGE '+round(hypot(...rel(G.target.p))),sx+wv*.46,y2,C.gold,1);else if(G.run)text(clockT(G.run.t),sx+wv*.46,y2,C.ivory,1)}
  x.restore();
  if(h-top<=112&&y2>=h-14){skulls(round(w/2-29),30);heatCells(round(w/2-31),top-14,62)}
}
// ---- the trade window
const MAG={open:['TOUCH IT, YOU BOUGHT IT.','WIPE YOUR FEET. ACTUALLY, DON\'T. I SELL THAT.','I SMELL RUST. LOVELY, LOVELY RUST.','BACK ALREADY? WITH THE SAME SHIP? SHAME.'],wreck:['TOW\'S FREE. DON\'T ASK WHY.','I KEPT THE BITS THAT FELL OFF.','YOU LANDED IT. IN SEVERAL PLACES.'],low:['RUST IS CHEAP TODAY. FOR ME.','PLEASURE ROBBING YOU.'],high:['DAY LIKE THIS, I SHOULD CLOSE.','TAKE IT. TAKE MY CUSHIONS TOO.'],fit:['IT\'S BOLTED ON. MOSTLY.','GUARANTEED UNTIL YOU LEAVE.'],no:{PARTS:'BRING ME THE PARTS. I DON\'T SELL PARTS.',RIVETS:'THAT\'S NOT ENOUGH RIVETS, DEAR.',FITTED:'ANY MORE AND IT\'S A STATION.'},buy:['NO RETURNS.','SOLD! TO THE ORC WITH NO SENSE.'],ships:'THAT ONE\'S STILL IN BITS. COME BACK LATER.'};
function openTrade(){U.screen='play';U.tab=0;U.page=0;U.focus=0;U.mag='grin';U.patter=pick(G.tally&&G.tally.wrecked?MAG.wreck:MAG.open);if(G.tally){U.showTally=1}}
function drawTrade(){
  const w=U.w,h=U.h,wide=w>h;R(0,0,w,h,'#17121A');for(let y=0;y<h;y+=24)for(let x=0;x<w;x+=48){R(x+((y/24)&1)*24,y,47,23,'#221A21');R(x+((y/24)&1)*24+2,y+2,2,2,'#5A4A4E')}
  hazard(0,0,w,7);R(0,7,w,1,C.soot);
  const t=floor(G.time*2)&1,px=6,py=13;R(px-1,py-1,62,54,C.brass||'#E0B050');U.x.drawImage(magFace(U.mag,t),px,py);
  text('OLD MAG TENPERCENT',px+68,py,C.gold);const pw=wide?w-px-68-104:w-px-72;wrap(U.patter,pw).slice(0,3).forEach((l,i)=>text(l,px+68,py+12+i*9,C.tag,0,1,0));
  const sx=wide?w-100:px+68,sy=wide?py:py+36;if(wide){rivet(sx,sy);text(fmt(SAVE.rv)+' RIVETS',sx+10,sy,C.gold);text('HOLD '+fmt(SAVE.junk.rust)+' / '+fmt(stat('hold')),sx,sy+13,C.ivory);bar(sx,sy+24,94,5,SAVE.junk.rust/stat('hold'),C.gold);text('HULL '+stat('hull'),sx,sy+34,C.green)}
  else{rivet(sx,sy);text(fmt(SAVE.rv),sx+10,sy,C.gold);text('HOLD '+fmt(SAVE.junk.rust)+' / '+fmt(stat('hold')),sx,sy+11,C.ivory)}
  if(U.showTally)return drawTally();
  const ty=72,tw=floor((w-12)/4);['SELL','BUY','UPGRADE','SHIPS'].forEach((n,i)=>btn('tab'+i,6+i*tw,ty,tw-3,17,n,()=>{U.tab=i;U.page=0;SFX.click()},{on:U.tab===i,col:U.tab===i?C.gold:C.ivory}));
  const y=ty+23,by=h-24,bh=by-y-4;plate(6,y,w-12,bh);btn('undock',w-86,by,80,19,'UNDOCK',()=>{SFX.click();undock()},{col:C.green});btn('snd',6,by,66,19,SND.on?'SOUND ON':'SOUND OFF',()=>soundToggle());
  if(U.tab<2){
    const sell=U.tab===0,p=sell?Shop.price():Shop.charge(),pr=SAVE.price.rust,X0=14;text('RUST PLATE',X0,y+8,C.ivory);text(sell?'MAG PAYS '+p.toFixed(2):'MAG CHARGES '+p.toFixed(2),X0,y+20,C.gold);const ar=X0+textW(sell?'MAG PAYS '+p.toFixed(2):'MAG CHARGES '+p.toFixed(2))+8;
    const up=pr>=1,flat=abs(pr-1)<.005;if(!flat)for(let i=0;i<4;i++)R(ar+(up?3-i:i),y+21+i,(up?i:3-i)*2+1,1,up?C.green:C.hot);text(flat?'FAIR TODAY':(up?'DEAR ':'CHEAP ')+abs(round((pr-1)*100))+'%',ar+11,y+20,up?C.green:C.hot);
    const have=SAVE.junk.rust,n=sell?have:min(stat('hold')-have,floor(SAVE.rv/p));text(sell?'IN THE HOLD '+fmt(have):'ROOM FOR '+fmt(stat('hold')-have),X0,y+32,C.ivory);
    const act=k=>()=>{const a=sell?Shop.sell(k):Shop.buy(k);if(a){SFX.coin();U.mag=sell?(pr<1?'grin':'sulk'):(pr<1?'sulk':'grin');U.patter=pick(sell?(pr<1?MAG.low:MAG.high):MAG.buy)}else{SFX.no();U.patter=sell?'NOTHING TO SELL? THEN YOU\'RE FURNITURE.':MAG.no.RIVETS}};
    const bw=min(120,(w-36)/2);btn('one',X0,y+46,bw,20,(sell?'SELL ':'BUY ')+'100',act(100),{off:n<1});btn('all',X0+bw+6,y+46,bw,20,sell?'SELL ALL: '+fmt(have*p):'BUY ALL: '+fmt(max(0,n)),act(1e9),{off:n<1,col:C.gold});
    if(bh>96)wrap(sell?'PRICES DRIFT BETWEEN VISITS. SELL DEAR, BUY CHEAP.':'BUY ON A CHEAP DAY AND SELL IT BACK ON A DEAR ONE. MAG KNOWS. MAG LETS YOU.',w-36).forEach((l,i)=>text(l,X0,y+76+i*10,C.dim,0,1,0));
  }else if(U.tab===2){
    const rh=wide?21:32,per=max(1,floor((bh-(20))/rh)),pages=Math.ceil(UPS.length/per);U.page=min(U.page,pages-1);
    UPS.slice(U.page*per,U.page*per+per).forEach((u,i)=>{const l=SAVE.ups[u.k],yy=y+5+i*rh,full=l>=3,c=UPCOST[min(l,2)],why=Shop.why(u),v=u.v[l],nx=full?'':' > '+u.v[l+1];if(i)R(10,yy-3,w-20,1,'#3A3038');
      text(u.n,12,yy,C.ivory);for(let q=0;q<3;q++){R(12+textW(u.n)+6+q*7,yy+1,5,5,q<l?C.green:'#3A3038')}
      const need=full?'':c.n+' '+GRADES[c.g]+' '+PARTS[u.p],have=full?'':' ('+Shop.count(u,l)+')',can=u.from==='RUSTMAW';
      if(wide){text(v+nx+' '+u.u,12,yy+9,C.green,0,1,0);if(!full){text(need+have,w/2-22,yy,Shop.count(u,l)>=c.n?C.green:C.hot,0,1,0);text(can?'FOUND ON RUSTMAW':'FROM '+u.from+', NOT OPEN YET',w/2-22,yy+9,C.dim,0,1,0)}}
      else{text(v+nx+' '+u.u,12,yy+10,C.green,0,1,0);if(!full)text(can?need+have:'PARTS FROM '+u.from,12,yy+20,can?(Shop.count(u,l)>=c.n?C.green:C.hot):C.dim,0,1,0)}
      btn('u'+u.k,w-(wide?70:62),yy-1,wide?60:52,wide?18:19,full?'FITTED':fmt(c.r),()=>{const z=Shop.why(u);if(Shop.fit(u)){SFX.clang();SFX.coin();U.mag='grin';U.patter=pick(MAG.fit)}else{SFX.no();U.mag='idle';U.patter=MAG.no[z]}},{col:why?C.dim:C.gold,on:!why})});
    if(pages>1){const yy=y+bh-19;btn('prev',12,yy,44,16,'BACK',()=>{U.page=(U.page+pages-1)%pages;SFX.click()});text((U.page+1)+' / '+pages,w/2,yy+5,C.ivory,.5);btn('next',w-56,yy,44,16,'MORE',()=>{U.page=(U.page+1)%pages;SFX.click()})}
  }else{
    [['KRUG HALFTUSK','THE SCRAPJAW','BRAWLER. ROLL TO RAM.',1],['LADY AURELIND VEY','THE INSUFFERABLE','NOT BUILT YET',0],['BO DOZER','THE SECOND BREAKFAST','NOT BUILT YET',0]].forEach(([a,b,c,on],i)=>{const rh=floor(min(50,(bh-6)/3)),yy=y+5+i*rh;if(yy+rh>y+bh+3)return;if(on&&rh>46)U.x.drawImage(krugFace('grin',0,0),12,yy);else{R(12,yy+1,min(44,rh-6),min(44,rh-6),'#17121A');text('?',12+min(44,rh-6)/2,yy+min(44,rh-6)/2-3,C.dim,.5)}const tx=18+(on&&rh>46?44:min(44,rh-6));text(a,tx,yy+2,on?C.green:C.dim);text(b,tx,yy+12,on?C.yellow:C.dim);if(rh>30)text(c,tx,yy+22,C.ivory,0,1,0);if(on)text('FLYING',w-14,yy+(w<300?32:2),C.gold,1)});
  }
}
function drawTally(){
  const r=G.tally,w=U.w,h=U.h,b=r.best,y=74,bh=h-y-32;plate(6,y,w-12,bh);text(r.wrecked?'RUN OVER: WRECKED':'RUN OVER: YOU GOT OUT',w/2,y+7,r.wrecked?C.hot:C.green,.5);
  const c1=14,c2=round(w*.62),c3=w-14,row=min(17,floor((bh-34)/5));text('THIS RUN',c2,y+19,C.gold,1,1,0);text(w<300?'BEST':'BEST SO FAR',c3,y+19,C.dim,1,1,0);
  [['JUNK',fmt(r.junk),fmt(b.junk),r.junk>b.junk&&!r.wrecked],['PARTS',r.parts.length,b.parts,r.parts.length>b.parts],['HIGHEST DANGER',r.top,b.level,r.top>b.level],['TIME SURVIVED',clockT(r.t),clockT(b.time),r.t>b.time]].forEach(([a,v,o,n],i)=>{const yy=y+31+i*row;text(a,c1,yy,C.ivory,0,1,0);text(v,c2,yy,n?C.green:C.ivory,1,1,0);text(o,c3,yy,C.dim,1,1,0)});
  if(r.wrecked)text('LOST '+fmt(r.lost)+' JUNK'+(r.lostParts?' AND '+r.lostParts+' PARTS':''),w/2,y+32+4*row,C.hot,.5,1,0);
  btn('ok',w/2-50,h-26,100,20,'TO THE COUNTER',()=>{U.showTally=0;U.focus=0;SFX.click()},{col:C.gold});
}
