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
function ungaFace(f,blink,sweat){return plot('u'+f+blink+sweat,44,44,P=>{ // all goggles, eyes and tusks
  const g=UNGA.skin,gl=UNGA.skinLight,gd=UNGA.skinDark,k=UNGA.black,w=UNGA.tusk,rim=UNGA.rim,rl=UNGA.rimLight,open=f==='bellow',mad=f==='betrayed',hurt=f==='wince',glad=f==='grin';
  // flames painted on the seat behind him
  P.r(0,0,44,44,'#3A1512');for(let i=0;i<6;i++){const x=i*8+1,h=9+(i*7)%8;for(let y=0;y<h;y++){const q=round(3*(1-y/h)),o=round(1.6*sin(y*.7+i));P.r(x-q+o,30-y,q*2+1,1,UNGA.flameOut);if(y<h*.6&&q>1)P.r(x-q+1+o,30-y,q*2-1,1,UNGA.flameMid)}}P.r(0,31,44,13,UNGA.flameOut);
  const e=open||hurt?3:mad?-2:0; // ears fly back or droop
  for(const s of[0,1]){const X=x=>s?43-x:x;for(let i=0;i<8;i++){const h=8-i;P.r(s?36+i:7-i,19-round(i*.5)-(e>0?round(i*.4):0)+(e<0?round(i*.9):0),1,h,i>1&&i<6?gl:gd)}P.r(X(2)-(s?1:0),20+(e<0?4:0),2,2,rim)}
  P.r(0,38,44,6,gd);P.r(1,38,12,6,g);P.r(31,38,12,6,g);P.r(12,37,20,7,UNGA.apron);P.r(14,37,2,7,k);P.r(28,37,2,7,k);
  // the head: a wide jaw under a small skull
  P.e(22,13,13,11,gd);P.r(7,16,30,18,gd);P.e(22,31,16,8,gd);P.e(22,13,12,10,g);P.r(8,16,28,17,g);P.e(22,31,15,7,g);P.e(17,6,5,2,gl);P.r(9,26,2,6,gl);
  for(const x of[19,22,25])P.r(x,1+(x%2),1,3,k); // three hairs
  P.r(6,13,32,5,k);P.r(6,14,32,1,UNGA.hull);
  // the goggles, and everything the eyes do inside them
  const eye=(cx,s)=>{const cy=17,R0=open||hurt?9.6:8.8,r=R0-2,lid=blink?9:mad?-3.5:glad||open||hurt?-10:-4,sl=mad?-.5:0,low=blink?0:glad?3.4:open?4.6:9,px=glad?s*-.6:hurt?0:mad?-s*.4:s*-.5,py=mad?1.6:glad||open?-1.2:.4,pr=hurt?1.7:mad?4:glad||open?3.6:3.1;
    P.e(cx,cy,R0+1,R0+1,k);P.e(cx,cy,R0,R0,rim);P.l(cx-5,cy-round(R0)+2,cx+1,cy-round(R0),rl);
    for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){if(x*x+y*y>r*r)continue;let c=UNGA.eye;const d=hypot(x-px,y-py);if(d<=pr)c=d<=pr*(hurt?.75:.62)?k:UNGA.iris;const t=lid+sl*x*s*-1,b=low-(glad||open?.07*(36-x*x)*.35:0);if(y<t)c=y>t-1.4?gd:gl;else if(y>b)c=y<b+1.2?gd:gl;P.r(cx+x,cy+y,1,1,c)}
    if(!blink){P.r(round(cx+px)-2,round(cy+py)-2,2,2,'#FFFFFF');if(mad){P.r(round(cx+px)+1,round(cy+py)+1,1,1,'#FFFFFF');P.r(cx-5,cy+5,11,2,'#9AD4F4');P.r(cx+s*3-1,cy+8,3,5,'#9AD4F4');P.r(cx+s*3,cy+9,1,4,'#E4F6FF')}if(hurt){P.l(cx-7,cy-1,cx-5,cy,'#D8604A');P.l(cx+7,cy+2,cx+5,cy+1,'#D8604A')}}
    P.l(cx-5,cy-3,cx-3,cy-5,'#FFFFFF')};
  eye(13,-1);eye(31,1);P.r(20,15,4,3,rim);P.r(20,15,4,1,rl);
  P.e(22,25,4,2,gl);P.r(19,26,2,1,k);P.r(24,26,2,1,k);
  // mouth
  if(glad){P.e(22,31,11,4,k);P.r(11,27,23,2,g);for(let i=0;i<6;i++)P.r(13+i*3,29,2,2,i===3?UNGA.gold:w);P.e(22,34,5,1,'#A8382E')}
  else if(open){P.e(22,33,10,6,k);P.e(22,37,6,2,'#C8483A');for(let i=0;i<5;i++)P.r(15+i*3,28,2,2,i===3?UNGA.gold:w)}
  else if(mad){for(let i=0;i<16;i++)P.r(14+i,30+round(((i-7.5)/7.5)**2*4),1,2,k);P.r(17,33,10,1,gl);P.r(18,34,8,1,gd)}          // a wobbling lip
  else if(hurt){P.e(22,32,9,4,k);for(let i=0;i<5;i++){P.r(15+i*3,29,2,2,i===3?UNGA.gold:w);P.r(15+i*3,34,2,1,w)}}
  else{P.r(12,31,18,1,k);P.r(30,30,2,1,k);P.r(25,32,2,1,UNGA.gold)}
  // two big tusks, both whole
  const ty=open?37:35,th=open?13:12;for(const s of[-1,1])for(let i=0;i<th;i++){const q=i/th,W=round(4*(1-q*.85)),x=22+s*(9+round(3.2*q*q+q));P.r(x-(W>>1)-1,ty-i,W+2,1,k)}
  for(const s of[-1,1])for(let i=0;i<th-1;i++){const q=i/th,W=max(1,round(4*(1-q*.85))),x=22+s*(9+round(3.2*q*q+q));P.r(x-(W>>1),ty-i,W,1,w);if(W>2)P.r(x-(W>>1)+W-1,ty-i,1,1,'#CDB98C')}
  // a short braid on his chin, with a bolt in it
  const sw=open?4:0;for(let i=0;i<3;i++)P.r(19+round(sw*i/2),38+i*2,6,2,i&1?UNGA.beard:UNGA.beardLight);P.r(20+round(sw/2),40,3,2,UNGA.chrome);P.r(21+round(sw/2),40,1,1,k);
  if(sweat){P.r(5,8,2,4,'#9AD4F4');P.r(38,5,2,4,'#9AD4F4')}
})}
function elfFace(blink){return plot('e'+blink,44,44,P=>{
  const sk='#F2C9A4',sh='#D69A7C',hr='#E8B04A',hl='#FFDC86',hd='#B47A2A',sv='#B9C2D6',sl='#EEF3FF',sd='#7C869E',go='#E8B23A',k='#23202A';
  P.r(0,0,44,44,'#244AA8');P.e(34,10,11,10,'#3B4FA0');P.e(34,9,6,6,'#F4DDA6');for(const[x,h]of[[2,14],[8,20]]){P.r(x,44-h-6,5,h+6,'#FFF8E6');P.l(x-1,44-h-6,x+2,44-h-13,go);P.l(x+5,44-h-6,x+2,44-h-13,go)}
  P.e(22,47,18,10,'#2C48A8');P.r(20,38,5,6,'#F0EAF2');P.l(12,39,19,44,go,2);P.l(32,39,25,44,go,2);
  for(let i=0;i<9;i++)P.e(34+(i%2),20+i*3,3,2,i%2?hr:hl);P.r(32,43,5,1,'#2A9C9C');                 // the braid
  P.l(10,23,1,15,sk,3);P.l(9,25,3,18,sh);P.l(34,23,42,15,sk,3);P.l(35,25,40,18,sh);                 // long ears
  P.e(22,25,11,13,sh);P.e(22,24,11,12,sk);P.r(12,16,4,13,hr);P.r(30,16,4,13,hr);P.l(15,17,20,20,hr,2);P.l(29,17,23,20,hl,2);
  P.e(22,12,13,9,sd);P.e(22,11,13,9,sv);P.e(18,8,6,4,sl);P.r(9,15,27,3,go);P.r(9,17,27,1,hd);P.e(22,15,2,2,'#2A9C9C');P.l(8,13,2,6,sl,2);P.l(9,15,3,10,sv,2);P.l(35,13,41,6,sl,2);P.l(34,15,40,10,sv,2);P.r(20,1,5,3,go);P.l(24,1,27,3,go);
  for(const x of[17,27]){if(blink)P.r(x-3,24,7,1,k);else{P.r(x-3,22,7,4,'#FFFFFF');P.r(x-1,22,3,4,'#2C7BE0');P.r(x,23,1,2,k);P.r(x-3,21,7,1,k)}}
  P.l(14,19,20,20,hd);P.l(24,18,30,17,hd);P.r(22,27,1,3,sh);P.r(19,32,7,1,'#B8485A');P.r(25,31,2,1,'#B8485A');P.r(14,29,2,1,'#F0A48C');P.r(29,29,2,1,'#F0A48C');
})}
function pandaFace(f,blink,chew=0){return plot('b'+f+blink+chew,44,44,P=>{ // idle chews, nap, wake, bellow = cheeks full, grin, wince, betrayed = silent fury
  const full=f==='bellow',fury=f==='betrayed';
  const w='#F3EAD6',ws='#CDBFA6',k='#23202A',kh='#45404E',br='#E0B050';
  P.r(0,0,44,44,'#12302E');P.e(35,9,10,10,'#E08A7C');P.e(35,9,7,7,'#F2E38A');for(const x of[2,9]){P.r(x,0,3,44,'#2F6B3A');for(let y=4;y<44;y+=11)P.r(x-1,y,5,1,'#8CBC48')}
  P.e(22,50,24,13,k);P.e(22,40,17,5,'#D8432B');P.e(22,39,15,3,'#F0644A');P.r(31,39,6,5,'#D8432B');P.r(32,40,2,4,'#A82E1E');
  P.e(7,9,6,6,k);P.e(37,9,6,6,k);P.e(7,9,3,3,kh);P.e(37,9,3,3,kh);
  P.e(22,24,19,15,ws);P.e(22,23,19,14,w);
  P.e(22,9,10,6,'#6B4A2C');P.e(20,7,6,3,'#8A6238');P.r(12,12,21,2,'#4C3420');for(const x of[17,27]){P.e(x,12,4,3,br);P.e(x,12,2,2,'#7FB8E0');P.r(x-1,11,1,1,'#FFFFFF')}P.r(20,12,4,1,k);
  if(full){P.e(6,31,7,7,ws);P.e(38,31,7,7,ws);P.e(7,30,7,7,w);P.e(37,30,7,7,w);P.r(4,31,4,2,'#F0A48C');P.r(36,31,4,2,'#F0A48C')}
  P.e(13,24,5,6,k);P.e(31,24,5,6,k);
  if(f==='wince'){for(const[x,q]of[[11,1],[33,-1]]){P.l(x,22,x+q*4,24,w);P.l(x+q*4,24,x,26,w)}}
  else if(f==='grin'){for(const x of[10,28]){P.l(x+1,26,x+3,23,w);P.l(x+3,23,x+5,26,w)}}
  else if(fury){P.r(11,24,6,2,'#FFFFFF');P.r(27,24,6,2,'#FFFFFF');P.r(14,24,2,2,'#D8432B');P.r(28,24,2,2,'#D8432B');P.l(7,16,18,22,k,3);P.l(26,22,35,16,k,3)}
  else if(f==='nap'||blink){P.l(10,25,12,26,ws);P.r(12,26,4,1,ws);P.l(16,26,17,25,ws);P.l(27,25,28,26,ws);P.r(28,26,4,1,ws);P.l(32,26,34,25,ws)}
  else{const g=f==='wake'||full?3:2;P.e(14,24,g,g,'#FFFFFF');P.e(30,24,g,g,'#FFFFFF');P.r(14,24,2,2,k);P.r(29,24,2,2,k)}
  P.e(22,31,7,5,'#FFF8E6');P.e(22,28,3,2,k);P.r(21,27,1,1,kh);
  if(full){P.e(22,33,4,3,'#F2E2BE');P.r(20,31,5,1,'#CDBFA6');P.r(18,35,9,1,k)}
  else if(f==='wake'){P.e(22,33,3,3,k);P.r(21,34,3,1,'#D8432B')}
  else if(fury)P.r(17,33,11,1,k);
  else if(f==='wince')P.l(18,34,26,32,k);
  else if(f==='nap'){P.r(21,33,3,1,k);const z=(x,y,n)=>{P.r(x,y,n,1,'#FFF8E6');P.l(x+n-1,y,x,y+n-1,'#FFF8E6');P.r(x,y+n-1,n,1,'#FFF8E6')};z(chew?32:30,chew?2:4,5);z(chew?39:38,chew?0:1,3)}
  else{P.r(22,30,1,3,k);if(chew){P.r(19,33,8,1,k);P.e(27,32,2,1,'#FFF8E6');P.r(18,34,2,1,'#CDBFA6')}else{P.l(18,33,22,33,k);P.l(22,33,26,33,k);P.r(17,32,1,1,k);P.r(27,32,1,1,k)}}
  if(!full&&!fury&&f!=='wince'&&f!=='nap'){const y=chew?1:0;P.e(31,35+y,4,3,'#F2E2BE');P.r(29,33+y,5,1,'#CDBFA6');P.r(33,36+y,2,1,'#CDBFA6')}   // a dumpling, held close
})}
const PILOTS=[
  {id:'unga',perk:'ROLLS SAW THINGS IN HALF',n:'UNGA',s:'UNGA',job:'ORC BRAWLER',sub:'ORC PILOT. FAST CARS, NO BRAKES',ship:'',built:1,col:UNGA.name,f:b=>ungaFace('grin',b,0)},
  {id:'elf',perk:'FAST, SHARP, FRAGILE',n:'LADY AURELIND VEY',s:'AURELIND',job:'ELF DUELLIST',sub:'ELF PILOT FROM THE CASTLE COAST',ship:'THE INSUFFERABLE',built:0,col:'#A9C4FF',f:elfFace},
  {id:'panda',perk:'TOUGH, SLOW, HUGE HOLD',n:'BO DOZER',s:'BO DOZER',job:'PANDA HAULER',sub:'PANDA PILOT FROM THE TEMPLE FOREST',ship:'THE SECOND BREAKFAST',built:1,col:'#FFC07A',f:b=>pandaFace('idle',b,floor(G.time*3)&1)}];
const flying=()=>PILOTS.find(p=>p.id===SAVE.ship);
const liveFace=()=>SAVE.ship==='panda'?pandaFace(G.face,G.time%5<.4?1:0,floor(G.time*(G.face==='nap'?1:3))&1):ungaFace(G.face,G.time%3.7<.13?1:0,(G.run&&(G.run.level>=3||G.s.hull<stat('hull')*.4))?1:0);
function pickPilot(i){U.pilot=(i+PILOTS.length)%PILOTS.length;const p=PILOTS[U.pilot];if(p.built)setShip(p.id);SFX.click()}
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
function logo(small=U.w<300){const s=U.w<230?4:small?5:7;return plot('logo'+s,42*s+16,s*17+3,(P,x)=>{
  const pal=[['#A8281E','#D0503A','#6E1A16'],['#5C5860','#8A8690','#3A3740'],['#E0A82E','#FFD86A','#9A6A1C'],['#C4572E','#E88A50','#7A2E22'],['#EFE3C2','#FFFFFF','#A89A78'],['#7A2E22','#A8503A','#4E1C18'],['#5C5860','#8A8690','#3A3740']];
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
        if(!on(i,j+1)&&h==5)P.r(a+2,b+s+3,1,4,'#C4572E')});                       // weathered edge
      q+=6*s});
  });
})}
// ---- buttons shared by touch, mouse and keyboard
function btn(id,x,y,w,h,label,fn,o={}){
  x=round(x);y=round(y);w=round(w);h=round(h);const i=U.btns.length,f=U.keys&&U.focus===i;U.btns.push({id,x,y,w,h,fn,off:o.off});
  R(x-1,y-1,w+2,h+2,f?C.gold:C.soot);R(x,y,w,h,o.off?'#3A3038':o.on?C.ember:C.iron);R(x+1,y+1,w-2,h-2,o.off?'#2A2228':o.on?C.clay:'#3E3239');R(x+1,y+1,w-2,1,o.off?'#3A3038':'#8A7F78');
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
function drawLoad(){R(0,0,U.w,U.h,C.soot);const l=logo();U.x.drawImage(l,round((U.w-l.width)/2),round(U.h*.2));const w=min(180,U.w-40),x=(U.w-w)/2,y=U.h*.2+l.height+18;bar(x,y,w,6,U.load,C.hot);text(U.load<.35?'LIGHTING THE FURNACES':U.load<.8?'POURING THE SLAG':'SHARPENING THE SAW',U.w/2,y+12,C.ivory,.5)}
function drawTitle(){
  const fade=U.fade||0,wide=U.w>U.h,w=U.w,h=U.h,x=U.x,sel=U.pilot||0,p=PILOTS[sel],l=logo(wide?h<290:w<312);x.globalAlpha=1-fade;
  x.drawImage(l,round((w-l.width)/2),round(wide?4:h*.05));text('V'+VERSION,w-5,5,C.ivory,1);
  if(SAVE.best.junk>0){text('BEST RUN',5,5,C.gold);text(fmt(SAVE.best.junk)+' JUNK',5,15,C.gold);text(clockT(SAVE.best.time),5,25,C.gold)}
  const nl=wrap(NOTICE,w-12);nl.forEach((t,i)=>text(t,w/2,h-(wide?0:5)-(nl.length-i)*10+1,C.ivory,.5));
  const row=h-(wide?0:5)-nl.length*10-22,blink=G.time%4<.15?1:0,fly=p.built?'FLY AS '+p.s:'NOT BUILT YET';
  const card=(i,cx,cy,cw,ch)=>{const q=PILOTS[i],on=i===sel;U.btns.push({id:'pilot'+i,x:round(cx),y:round(cy),w:round(cw),h:round(ch),fn:()=>pickPilot(i)});
    if(on){R(cx-3,cy-3,cw+6,ch+6,C.soot);R(cx-2,cy-2,cw+4,ch+4,G.time%1<.7?C.gold:C.yellow)}plate(cx,cy,cw,ch,on?'#4A2A22':'#241A22');
    if(wide){x.drawImage(q.f(on?blink:0),round(cx+3),round(cy+3));const tx=cx+51;text(q.s,tx,cy+8,q.col);text(q.job,tx,cy+20,C.ivory,0,1,0);text(q.built?'READY':'NOT BUILT YET',tx,cy+34,q.built?C.green:C.hot,0,1,0)}
    else{x.drawImage(q.f(on?blink:0),round(cx+(cw-44)/2),round(cy+4));text(q.s,cx+cw/2,cy+52,q.col,.5);text(q.job.split(' ')[0],cx+cw/2,cy+62,C.ivory,.5,1,0);text(q.built?'READY':'NOT BUILT',cx+cw/2,cy+72,q.built?C.green:C.hot,.5,1,0)}};
  const strip=(t,cx,y,c,al)=>{const v=textW(t),X0=cx-v*al;R(X0-3,y-2,v+6,11,'#140E12BB');text(t,cx,y,c,al)};
  if(wide){
    const W=min(w-12,520),X0=(w-W)/2,cw=(W-12)/3,cy=row-57;strip('CHOOSE YOUR PILOT',X0+3,cy-14,C.gold,0);strip(p.sub,X0+W-3,cy-14,p.col,1);for(let i=0;i<3;i++)card(i,X0+i*(cw+6),cy,cw,50);
    btn('fly',w/2-62,row,124,19,fly,()=>beginPlay(),{off:!p.built,on:p.built,col:C.gold});btn('fix',X0,row+1,78,17,'FIX PICTURE',()=>openFix());btn('snd',X0+W-68,row+1,68,17,SND.on?'SOUND ON':'SOUND OFF',()=>soundToggle());
  }else{
    const W=min(w-12,300),X0=(w-W)/2,cw=(W-12)/3,fy=row-27,iy=fy-57,cy=iy-90;strip('CHOOSE YOUR PILOT',w/2,cy-15,C.gold,.5);for(let i=0;i<3;i++)card(i,X0+i*(cw+6),cy,cw,82);
    plate(X0,iy,W,51);text(p.perk,w/2,iy+38,C.gold,.5,1,0);text(p.n,w/2,iy+5,p.col,.5);text(p.sub,w/2,iy+16,C.ivory,.5,1,0);if(p.ship)text(p.ship,w/2,iy+27,C.yellow,.5,1,0);
    btn('fly',X0,fy,W,22,fly,()=>beginPlay(),{off:!p.built,on:p.built,col:C.gold});btn('fix',X0,row+1,78,17,'FIX PICTURE',()=>openFix());btn('snd',X0+W-68,row+1,68,17,SND.on?'SOUND ON':'SOUND OFF',()=>soundToggle());
  }
  x.globalAlpha=1;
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
  else{put([0,0,0],C.ember,5,1);put(STATION,C.gold,3,1);for(const t of G.rocks||[])if(!t.dead)put(t.p,C.dim,1)}
  R(cx-1,cy-2,3,3,C.green);R(cx,cy-3,1,1,C.green);
}
function dumpling(x,y,w,h,burnt){const c=burnt?(G.s.locked&&G.time%.3<.15?C.hot:'#4A2A1E'):'#F3EAD6',d=burnt?'#23202A':'#CDBFA6';R(x+1,y+1,w-2,h-1,c);R(x,y+3,w,h-4,c);R(x+floor(w/2)-1,y,3,1,c);R(x+1,y+h-1,w-2,1,d);R(x+floor(w/2)-1,y+2,1,2,d);R(x+floor(w/2)+1,y+2,1,2,d);if(burnt&&G.time%.5<.25)R(x+floor(w/2),y+1,1,1,C.hot)}
function heatCells(x,y,w,big){const s=G.s,n=8,cw=floor((w-(n-1)*2)/n);
  if(SAVE.ship==='panda'&&cw>=6){const W=n*(cw+2);R(x-3,y-2,W+4,12,C.soot);R(x-2,y-1,W+2,10,'#C8A85A');R(x-1,y,W,8,'#5A4526');for(let i=0;i<n;i++)dumpling(x+i*(cw+2),y,cw,8,s.heat*n>i+.02||s.locked);return} // eight dumplings in a steamer, burning one by one
  for(let i=0;i<n;i++){const on=s.heat*n>i+.02,c=s.locked?(G.time%.3<.15?C.hot:C.clay):i<4?C.green:i<6?C.yellow:C.hot;R(x+i*(cw+2)-1,y-1,cw+2,big?9:6,C.soot);R(x+i*(cw+2),y,cw,big?7:4,on?c:'#3A3038')}}
function heatGauge(){const w=U.w<300?80:112,x=4,y=U.h-18,l=G.s.locked;plate(x,y,w,14);text(l?'HOT':'HEAT',x+5,y+4,l&&G.time%.3<.15?C.hot:C.ivory,0,1,0);heatCells(x+31,y+(SAVE.ship==='panda'&&w>100?3:4),w-36,1)} // low in the corner, clear of the ship
function pips(x,y,v,c){const n=clamp(Math.ceil(v*5),0,5);for(let i=0;i<5;i++){R(x+i*6-1,y-1,6,5,C.soot);R(x+i*6,y,4,3,i<n?c:'#4A3E46')}}
function skulls(x,y){const r=G.run;for(let i=0;i<5;i++)skull(x+i*12,y,r&&i<r.level,(r&&i===r.level-1&&r.warn&&G.time%.3<.15));if(r&&r.warn&&r.level<5&&G.time%.3<.15)skull(x+r.level*12,y,1,1)}

function drawFlight(cam){
  const s=G.s,sp=G.scene==='space',ck=G.vw[2],wide=U.w>U.h,cap=stat('hold'),hf=SAVE.junk.ore/cap,hm=stat('hull');
  // things in the world
  const used=[];const show=(p,n,c,o={})=>{const q=project(cam,rel(p,cam.abs)),e=edge(q,18,ck<.5&&q.x<60?104:38,ck>.5?U.h*.46:o.bot||66),d=hypot(...rel(p));if(o.far&&e.out)return e;for(const u of used)if(abs(u[0]-e.x)<60&&abs(u[1]-e.y)<24)e.y=u[1]+24;if(!o.close||d>o.close){used.push([e.x,e.y]);R(e.x-1,e.y-1,3,3,c);if(e.out){const a=atan2(e.y-U.h/2,e.x-U.w/2);R(e.x+cos(a)*5-1,e.y+sin(a)*5-1,3,3,c)}const al=e.x<50?0:e.x>U.w-50?1:.5,tx=al?al===1?U.w-4:e.x:4;text(n,tx,e.y+6,c,al);pips(tx-(al===.5?14:al===1?28:0),e.y+16,1-(d-(o.r||0))/(o.span||4200),c)}return e};
  if(G.mode==='fly'){
    if(sp){show([0,0,0],MOON_NAME,C.hot,{close:2300,r:1985});show([-13000,1600,9000],'RIMEGRAVE',C.dim,{far:1,span:20000});show([13500,-900,8000],'GNARLWOOD',C.dim,{far:1,span:20000});const e=G.canDock?edge(project(cam,rel(STATION,cam.abs)),18,38,66):show(STATION,'PAWNJAW',C.gold);if(G.canDock)text('DOCK',clamp(e.x+clamp(9000/hypot(...rel(STATION)),12,46)+5,4,U.w-74),e.y-5,C.green);if(G.canDock&&!e.out){bracket(e.x,e.y-2,clamp(9000/hypot(...rel(STATION)),12,46),C.green)}}
    for(const l of G.loose){const q=project(cam,rel(l.p,cam.abs)),e=edge(q,14,40,70);bracket(e.x,e.y,5+2*sin(G.time*8),C.green);if(!e.out)text(GRADES[l.g]+' '+PARTS[l.k],e.x,e.y+9,C.green,.5)}
    for(const g of G.geys)if(g.t<1){const q=project(cam,rel([g.p[0],g.p[1]+10,g.p[2]],cam.abs));if(q.z>0&&G.time%.2<.12){R(q.x-1,q.y-12,3,8,C.soot);R(q.x,q.y-11,1,5,C.hot);R(q.x,q.y-5,1,1,C.hot)}}
    if(!sp)for(const t of G.near)if(t.warn>0){const q=project(cam,rel([t.p[0],t.p[1]+5,t.p[2]],cam.abs));if(q.z>0){const k=4+t.warn*16;bracket(q.x,q.y,k,C.hot)}}
    // sights
    const f=fwdOf(s.h,s.pt),a=project(cam,[s.p[0]-cam.abs[0]+f[0]*420,s.p[1]-cam.abs[1]+f[1]*420,s.p[2]-cam.abs[2]+f[2]*420].map((v,i)=>i===1||sp?v:abs(v)>3000?wrapD(v):v));
    if(G.vw[0]<.6&&a.z>0){const c=s.locked?C.hot:C.green;for(const[dx,dy,w,h]of[[-8,0,5,1],[4,0,5,1],[0,-8,1,5],[0,4,1,5]]){R(a.x+dx-1,a.y+dy-1,w+2,h+2,'#140E1299');R(a.x+dx,a.y+dy,w,h,c)}}
    if(G.target){const q=project(cam,rel(G.target.p,cam.abs));if(q.z>0){const d=hypot(...rel(G.target.p));bracket(q.x,q.y,clamp(G.target.r*U.h/d*.75,6,40),C.gold);}}
  }
  if(ck>.02)drawCockpit(ck);
  if(G.mode==='dock')magCall();if(G.mode!=='fly')return messages();
  if(ck<.5)heatGauge();
  if(ck<.5){
    const pw=wide?94:78;plate(4,4,pw,sp?38:41,'#241A22');
    text('HULL',9,9,s.hull<hm*.3&&G.time%.4<.2?C.hot:C.ivory,0,1,0);bar(34,9,pw-36,6,s.hull/hm,s.hull<hm*.3?C.hot:s.hull<hm*.6?C.yellow:C.green);
    text('HOLD',9,19,hf>=1&&G.time%.5<.25?C.gold:C.ivory,0,1,0);bar(34,19,pw-36,6,hf,C.gold);
    const n=G.run?G.run.parts.length:0;if(!sp){text(fmt(SAVE.junk.ore)+(wide&&SAVE.junk.ore<1000?' JUNK':''),9,30,C.gold,0,1,0);text(n+(n===1?' PART':' PARTS'),pw-1,30,n?C.green:C.dim,1,1,0)}else text('RIVETS '+fmt(SAVE.rv),9,28,C.gold,0,1,0);
    const r=wide?23:20;radar(U.w-r-6,r+6,r);text('SPEED '+round(s.v),U.w-5,r*2+12,C.green,1);text(sp?'SPACE':'ALT '+round(max(0,s.p[1])),U.w-5,r*2+22,C.green,1);
    if(!sp&&G.run){const kx=max(round(U.w/2-29),pw+10);skulls(kx,6);text(clockT(G.run.t),kx+29,19,G.run.warn?C.hot:C.ivory,.5);
      if(G.combo>1)text('X'+G.combo,U.w/2,wide?30:52,C.gold,.5,2)}
    const fw=44;const fx=4,fy=sp?46:49;if(U.h>190){R(fx,fy,fw+2,fw+2,C.steel);U.x.drawImage(liveFace(),fx+1,fy+1)}
  }
  messages();
  // hints, one at a time
  const H=U.touch?['DRAG ANYWHERE ON THE LEFT TO STEER','HOLD GUNS. SHOOT TANKS AND GUNS FOR JUNK','HOLD BOOST TO GO FASTER','DOUBLE-TAP TO ROLL. IT BATS SHOTS AWAY','TO LEAVE, CLIMB THROUGH THE CLOUDS']:['MOVE THE MOUSE OR USE WASD TO STEER','HOLD RIGHT MOUSE OR F TO FIRE','HOLD LEFT MOUSE OR SHIFT TO BOOST','CLICK OR PRESS R TO ROLL. IT BATS SHOTS AWAY','TO LEAVE, CLIMB THROUGH THE CLOUDS'];
  if(SAVE.runs<2&&!sp&&G.run&&!G.msg.length){const i=[3,12,22,34,70].findIndex(t=>G.run.t>t&&G.run.t<t+7);if(i>=0){const w=U.w-(U.touch&&!wide?0:20);note(H[i],w-20,ck)}}
  if(sp&&!G.msg.length&&G.time%6<3.5)note(G.canDock?(U.touch?'TAP DOCK':'PRESS E TO DOCK'):G.left?'HEAD FOR THE PAWNJAW. MAG PULLS YOU IN':'DIVE INTO '+MOON_NAME,U.w-20,ck);
  if(U.touch)touchButtons();else if(G.canDock&&sp)btn('dock',U.w/2-34,U.h-30,68,20,'E  DOCK',()=>{G.in.dock=1},{col:C.green});
}
function note(t,w,ck){const wide=U.w>U.h,c=wide&&U.touch?(U.w-112)/2+14:U.w/2,l=wrap(t,min(w,wide&&U.touch?U.w-150:w));l.forEach((q,j)=>{const y=round(U.h*(ck>.5?.44:wide?.86:.26))+j*10,v=textW(q);R(c-v/2-4,y-2,v+8,11,'#140E12AA');text(q,c,y,C.ivory,.5)})}
function magCall(){ // Old Mag on the radio while she reels the ship in
  const t=G.dk.t,w=min(U.w-12,300),h=56,x=round((U.w-w)/2),y=round(U.h-h-2+70*(1-smooth(0,.3,t)));plate(x,y,w,h);U.x.drawImage(magFace(t<2.4&&floor(t*7)%2?'grin':'idle',floor(t*2)&1),x+4,y+4);
  text('OLD MAG',x+70,y+7,C.gold);const l=wrap(G.magSays||'',w-78);let n=floor(t*34);l.slice(0,4).forEach((q,i)=>{if(n>0)text(q.slice(0,n),x+70,y+19+i*10,C.tag,0,1,0);n-=q.length});
}
function messages(){G.msg.forEach((m,i)=>{const big=m.big&&textW(m.t,2)<U.w-10?2:1;text(m.t,U.w/2,U.h*.24+i*16+(big>1?-4:0),m.c,.5,big)});
  if(G.mode==='crash'&&G.crashT>1){text('WRECKED',U.w/2,U.h*.40,C.hot,.5,3);text(G.why||'',U.w/2,U.h*.40+28,C.ivory,.5);text('MAG IS TOWING YOU HOME. FOR FREE.',U.w/2,U.h*.40+40,C.gold,.5)}}
// ---- touch pad: three things at once, and one thumb can bridge GUNS and BOOST
const PAD={};
function padLayout(){const w=U.w,h=U.h,r=w>h?25:27;PAD.guns={x:w-r-8,y:h-r*2-22,r};PAD.boost={x:w-r*2-28,y:h-r-8,r};PAD.view={x:w-19,y:h-r*3-44,r:13};PAD.snd={x:w-19,y:h-r*3-74,r:10};PAD.dock={x:w/2,y:h-(w>h?22:112),r:18};if(w>h){PAD.view={x:w-72,y:19,r:13};PAD.snd={x:w-99,y:17,r:10}}}
function disc(p,label,on,c){for(let j=-p.r;j<=p.r;j++){const k=round(sqrt(p.r*p.r-j*j)),e=abs(j)>p.r-2;R(p.x-k,p.y+j,k*2+1,1,e?c+'CC':on?c+'77':'#140E1288');if(!e){R(p.x-k,p.y+j,2,1,c+'CC');R(p.x+k-1,p.y+j,2,1,c+'CC')}}text(label,p.x+1,p.y-3,on?C.ivory:c,.5)}
function touchButtons(){padLayout();disc(PAD.guns,G.s.locked?'HOT':'GUNS',G.in.fire,G.s.locked?C.dim:C.hot);disc(PAD.boost,'BOOST',G.in.boost,C.green);disc(PAD.view,'VIEW',0,C.ivory);disc(PAD.snd,SND.on?'ON':'OFF',0,C.dim);if(G.canDock&&G.scene==='space')disc(PAD.dock,'DOCK',G.time%.6<.3,C.green);
  const t=IN.steer;if(t){const s=1/U.css;R(t.x0*s-1,t.y0*s-1,3,3,'#F4EAD088');const a=t.x*s,b=t.y*s;R(a-4,b-4,9,9,'#F4EAD055')}}

// ---- hand-plotted cockpit
function pandaCockpit(P){ // bamboo, rope and patched canvas
  const w=U.w,h=U.h,top=round(h*(w>h?.60:.68)),b='#C8A85A',bl='#E6CB82',bd='#8A6C34',bk='#5A4526',rp='#DCC790',cv='#D9CDB2',k='#23202A';
  const cane=(x0,y0,x1,y1,t)=>{for(let i=-1;i<=t;i++)P.l(x0+i,y0,x1+i,y1,i<0||i===t?k:i<2?bl:i>t-3?bd:b);const n=4;for(let j=1;j<n;j++){const X=round(x0+(x1-x0)*j/n),Y=round(y0+(y1-y0)*j/n);P.r(X-1,Y,t+2,2,bd);P.r(X-1,Y-1,t+2,1,bl)}};
  const lash=(x,y,n=6,c=10)=>{for(let i=0;i<n;i++){P.r(x,y+i*2,c,1,rp);P.r(x,y+i*2+1,c,1,'#9A8450')}};
  cane(round(w*.10),0,-8,top+16,8);cane(w-round(w*.10)-8,0,w,top+16,8);
  P.r(0,0,w,1,bl);P.r(0,1,w,4,b);P.r(0,5,w,1,bd);P.r(0,6,w,1,k);for(let i=20;i<w;i+=46){P.r(i,0,2,6,bd);P.r(i+2,0,1,6,bl)}lash(round(w*.10)-2,0,5,12);lash(w-round(w*.10)-10,0,5,12);
  // dash: canes side by side, canvas stretched over the middle, a rope along the edge
  for(let i=0;i<w;i+=9){P.r(i,top,9,h-top,b);P.r(i,top,2,h-top,bl);P.r(i+7,top,2,h-top,bd);P.r(i+8,top,1,h-top,bk);const q=top+20+(i*37)%53;for(let y=q;y<h;y+=58){P.r(i,y,8,2,bd);P.r(i,y-1,8,1,bl)}}
  P.r(round(w*.05),top+9,round(w*.90),h-top-18,k);P.r(round(w*.05)+1,top+10,round(w*.90)-2,h-top-20,'#4A4238');for(let y=top+12;y<h-11;y+=3)P.r(round(w*.05)+1,y,round(w*.90)-2,1,'#433B32');
  for(let i=round(w*.05)+4;i<w*.94;i+=8){P.r(i,top+11,4,1,rp);P.r(i,h-12,4,1,rp)}
  P.r(0,top-3,w,1,k);P.r(0,top-2,w,8,rp);P.r(0,top+6,w,1,k);for(let i=0;i<w;i+=5)P.l(i,top+5,i+4,top-2,'#9A8450');
  // patches, big stitches and a laundry peg
  const patch=(x,y,a,c,col)=>{P.r(x,y,a,c,col);for(let i=0;i<a;i+=4){P.r(x+i,y,2,1,'#F3EAD6');P.r(x+i,y+c-1,2,1,'#F3EAD6')}for(let i=0;i<c;i+=4){P.r(x,y+i,1,2,'#F3EAD6');P.r(x+a-1,y+i,1,2,'#F3EAD6')}};
  if(h>w)patch(round(w*.07),h-24,20,11,'#3E7F86');patch(round(w*.86),h-26,17,12,'#A8623A');
  // on a tall screen: a lunchbox, a noodle menu and the biscuit he is saving
  if(h-top>150){const y=top+104,H=min(44,h-y-26);if(H>24){P.r(round(w*.12),y,46,H,k);P.r(round(w*.12)+1,y+1,44,H-2,'#D8432B');P.r(round(w*.12)+1,y+1,44,2,'#F0644A');P.r(round(w*.12)+1,y+10,44,1,'#8E2A20');P.r(round(w*.12)+17,y+8,11,5,'#E0B050');P.e(round(w*.12)+23,y+22,6,5,'#F3EAD6');P.r(round(w*.12)+19,y+20,3,3,k);P.r(round(w*.12)+25,y+20,3,3,k);
    P.r(round(w*.46),y+2,24,H-4,cv);for(let i=0;i<H-10;i+=4)P.r(round(w*.46)+3,y+5+i,10+(i*7)%9,1,k);P.r(round(w*.46)+10,y,4,4,'#D8432B');P.e(round(w*.74),y+H/2,9,9,'#8A5A2C');P.e(round(w*.74),y+H/2-1,8,8,'#D9A35A');for(const[a,c]of[[-4,-3],[2,-4],[4,2],[-2,3],[-5,2]])P.r(round(w*.74)+a,round(y+H/2)+c,2,2,'#5A3418')}}
  P.r(0,h-6,w,1,k);P.r(0,h-5,w,5,b);P.r(0,h-5,w,1,bl);P.r(0,h-1,w,1,bd);
}
function cockpitArt(){const w=U.w,h=U.h,key='cock'+SAVE.ship+w+'x'+h;return plot(key,w,h,(P,x)=>{
  if(SAVE.ship==='panda')return pandaCockpit(P);
  // a hot rod cab: thin chrome pillars, an orange header, and a chrome dash with a flame down one side
  const top=round(h*(w>h?.60:.68)),k=UNGA.black,H=h-top,ch=['#5E6674','#F2F6FA',UNGA.chrome,'#8E97A4','#4A505E'];
  for(const s of[0,1])for(let i=0;i<7;i++){const X=q=>s?w-1-q:q;P.l(X(round(w*.10)+i),0,X(i-6),top+14,i<1||i>5?k:ch[i-1],2)}
  P.r(0,0,w,6,UNGA.hull);P.r(0,0,w,1,UNGA.hullLight);P.r(0,5,w,1,UNGA.hullDark);P.r(0,6,w,2,UNGA.chrome);P.r(0,8,w,1,k);
  const edge=x=>top-round(6*(1-((x-w/2)/(w/2))**2)); // the dash bows up in the middle
  for(let x=0;x<w;x++){const y=edge(x);P.r(x,y-1,1,1,k);P.r(x,y,1,1,'#FFFFFF');P.r(x,y+1,1,2,UNGA.chrome);P.r(x,y+3,1,2,'#8E97A4');P.r(x,y+5,1,1,k);for(let v=y+6;v<h;v++){const q=(v-y)/(h-y),g=(x+v*2)%26;P.r(x,v,1,1,g<2?'#5C6272':q<.35?'#4A4F5E':q<.7?UNGA.metal:'#30333F')}}
  const fl=(y0,L,W)=>{for(const[k2,a,b]of[[UNGA.flameOut,1,1],[UNGA.flameMid,.76,.66],[UNGA.flameIn,.5,.34]])for(let i=0;i<4;i++)for(let x=0;x<L*a*(i&1?1:.74);x++){const t=x/(L*a*(i&1?1:.74)),c=y0+i*W+sin(t*6+i*2)*W*.3*t,z=W*.72*b*pow1(1-t);for(let v=-z;v<=z;v++)P.r(x,round(c+v),1,1,k2)}},pow1=x=>max(0,x)**.7;
  const tp=(a,y,b,n)=>{for(let i=0;i<b-a;i++)for(let j=0;j<n;j++)P.r(a+i,y+j,1,1,((i+j)%12)<6?UNGA.tape:k)};
  if(H>150){fl(h-66,round(w*.6),13);tp(round(w*.72),h-40,w,8)}else tp(w-46,h-6,w,6);
  P.r(0,h-2,w,2,UNGA.chrome);
})}
function dial(cx,cy,r,v,label,val){for(let j=-r-2;j<=r+2;j++){const k=round(sqrt(max(0,(r+2)**2-j*j)));R(cx-k,cy+j,k*2+1,1,C.soot)}for(let j=-r;j<=r;j++){const k=round(sqrt(r*r-j*j));R(cx-k,cy+j,k*2+1,1,'#1A2418')}
  for(let i=0;i<=8;i++){const a=PI*.75+i/8*PI*1.5;R(cx+cos(a)*(r-2),cy+sin(a)*(r-2),1,1,i>6?C.hot:C.green)}const a=PI*.75+clamp(v)*PI*1.5;for(let i=2;i<r-3;i++)R(cx+cos(a)*i,cy+sin(a)*i,1,1,C.hot);text(val,cx+1,cy+r-9,C.green,.5,1,0);text(label,cx+1,cy+r+4,C.ivory,.5)}
function drawCockpit(k){
  const x=U.x,w=U.w,h=U.h,s=G.s,top=round(h*(w>h?.60:.68)),sh=round((1-smooth(0,1,k))*h*.55)+(G.shake>0&&!CALM?round(rnd(-1.5,1.5)*G.shake):0);x.save();x.translate(0,sh);x.drawImage(cockpitArt(),0,0);
  if(SAVE.ship==='panda'){ // a paper lantern that swings, and the kettle on the ledge
    const fx=round(w*.36),a=clamp(-s.bank*.7+sin(G.time*2.2)*.06,-1.1,1.1),L=9;for(let i=0;i<L;i++)R(fx+sin(a)*i,6+cos(a)*i,1,1,'#DCC790');
    for(let j=0;j<15;j++){const q=L+j,X=fx+sin(a)*q,Y=6+cos(a)*q,v=j<2||j>12?3:round(3+4*sin((j-1)/12*PI));R(X-v,Y,v*2+1,1.5,j<2||j>12?'#E0B050':j%3===0?'#A82E1E':'#D8432B');if(j>3&&j<11)R(X-v/2,Y,v,1.5,G.time%1.3<.1?'#FFC07A':'#FFD86A')}for(let j=0;j<5;j++)R(fx+sin(a)*(24+j)+(j&1),6+cos(a)*(24+j),1,1,'#E0B050');
    const kx=round(w*.17),ky=top-3,ht=s.locked?1:s.heat,j=ht>.6?round(rnd(-1,1)*ht):0,kc=ht>.8?'#C4572E':'#3E7F86';R(kx-9+j,ky-10,19,10,C.soot);R(kx-8+j,ky-9,17,8,kc);R(kx-6+j,ky-11,13,3,kc);R(kx-6+j,ky-10,5,2,'#7FB8B0');R(kx-1+j,ky-13,3,2,C.soot);for(let i=0;i<5;i++)R(kx+9+i+j,ky-6-i,3,2,kc);for(let i=-6;i<=6;i++)R(kx+i+j,ky-12-round(sqrt(36-i*i)*.7),1,1,C.soot);
    if(ht>.3)for(let i=0;i<8*ht;i++){const t=(G.time*(1+ht)+i*.37)%1;R(kx+15+t*7+sin(i*3+G.time*4)*2,ky-11-t*(10+16*ht),1+t*3,1+t*3,'#F3EAD6'+(t<.5?'CC':'66'))}
  }else{ // out past the glass, the top of the buzz saw
    const k0=UNGA.black,cx=round(w*.5),cy=top-7,r=round(min(70,w*.15)),z=G.time*(CALM?2:s.rollT>0?31:13);for(let i=0;i<16;i++){const a=z%(TAU/16)+i/16*TAU;if(sin(a)>.1)continue;for(let q=0;q<7;q++){const v=a+q*.028;R(cx+cos(v)*(r+q),cy+sin(v)*(r*.34+q*1.3),max(1,4-q/2),1.5,q>4?'#F4F6F8':UNGA.saw)}}
    for(let j=-r;j<-6;j++){const v=round(sqrt(r*r-j*j));R(cx-v,cy+j*.34,v*2+1,1.5,j%9?'#8A919C':'#A9B0BA')}for(let i=0;i<3;i++){const a=z+i/3*TAU;if(sin(a)<-.62)R(cx+cos(a)*r*.7-2,cy+sin(a)*r*.24-1,5,2,UNGA.hull)}
    x.drawImage(cockpitArt(),0,top-7,w,h-top+7,0,top-7,w,h-top+7);
    // the skinny steering wheel, behind the dials
    const wr=round(min(58,(h-top)*.62,w*.2)),wx=round(w/2),wy=top+wr-12,wa=s.bank*.9;for(let i=0;i<220;i++){const a=i/220*TAU;R(wx+cos(a)*wr-1,wy+sin(a)*wr-1,3,3,C.soot)}for(let i=0;i<220;i++){const a=i/220*TAU,g=((i+round(wa*35))%22+22)%22<11;R(wx+cos(a)*wr,wy+sin(a)*wr,1.5,1.5,g?UNGA.hullLight:UNGA.chrome)}for(const q of[0,2.4,-2.4]){const a=wa+PI/2+q;for(let i=5;i<wr;i++)R(wx+cos(a)*i,wy+sin(a)*i,1.5,1.5,i%7<2?C.soot:UNGA.chrome)}
    // fuzzy dice, swinging with every turn
    const fx=round(w*.30);for(const[n,L,q,c,pp]of[[0,13,.0,UNGA.cream,k0],[1,22,.5,UNGA.hull,UNGA.cream]]){const a=clamp(-s.bank*.9-s.roll*.2+sin(G.time*2.4+q*2)*.07*(CALM?0:1),-1.2,1.2)+n*.13;for(let i=0;i<L;i++)R(fx+sin(a)*i,9+cos(a)*i,1,1,'#DCC790');const X=fx+sin(a)*(L+6),Y=9+cos(a)*(L+6);x.save();x.translate(round(X),round(Y));x.rotate(-a+.2*(n?-1:1));x.scale(1.3,1.3);
      x.fillStyle=C.soot;x.fillRect(-7,-7,14,14);x.fillStyle=c;x.fillRect(-6,-6,12,12);for(let i=0;i<6;i++){x.fillRect(-7+i*2.4,-7,1,1);x.fillRect(-6+i*2.4,6,1,1);x.fillRect(-7,-6+i*2.4,1,1);x.fillRect(6,-7+i*2.4,1,1)}x.fillStyle=pp;for(const[u,v]of n?[[-3,-3],[0,0],[3,3]]:[[-3,-3],[3,-3],[0,0],[-3,3],[3,3]])x.fillRect(u-1,v-1,2,2);x.restore()}
  }
  // heading strip
  const hd=((s.h/TAU*360)%360+360)%360,hw=min(110,w*.42),hx=round(w/2-hw/2),hy=top+11;R(hx-1,hy-1,hw+2,11,C.soot);R(hx,hy,hw,9,'#1A2418');x.save();x.beginPath();x.rect(hx,hy,hw,9);x.clip();for(let d=-60;d<=60;d+=15){const v=round((hd+d)/15)*15,px=w/2+(v-hd)*1.1;const q=((v%360)+360)%360;if(q%45===0)text(['N','NE','E','SE','S','SW','W','NW'][q/45],px,hy+1,C.green,.5,1,0);else R(px,hy+3,1,3,C.green)}x.restore();R(w/2,hy-2,1,3,C.hot);
  const tall=h-top>112,flat=U.touch&&w>h,W2=w,wv=flat?w-116:w,r=clamp(floor(min(wv/17,(h-top-44)/2)),12,19),y1=top+24+r+2,sx=wv/2;
  dial(round(sx-wv*.36),y1,r,s.v/340,'SPEED',round(s.v));
  const alt=G.scene==='space'?0:max(0,s.p[1]);dial(round(sx-wv*.36+r*2+9),y1,r,alt/600,'ALT',round(alt));
  // artificial horizon
  const ax=round(sx+(wv<300?6:0)),ar=r;for(let j=-ar-2;j<=ar+2;j++){const q=round(sqrt(max(0,(ar+2)**2-j*j)));R(ax-q,y1+j,q*2+1,1,C.soot)}const bk=s.bank+s.roll,cb=cos(bk),sb=sin(bk);for(let j=-ar;j<=ar;j++){const q=round(sqrt(ar*ar-j*j));for(let i=-q;i<=q;i++){const v=i*sb*1+j*cb+(-s.pt*ar*1.1)*-1;R(ax+i,y1+j,1,1,abs(v)<.7?C.ivory:v<0?'#1B2036':'#7A2E22')}}R(ax-7,y1,5,1,C.green);R(ax+3,y1,5,1,C.green);R(ax,y1,1,1,C.green);text('LEVEL',ax+1,y1+ar+4,C.ivory,.5);
  const rr=r+3;radar(round(sx+wv*.40-(wv<300?4:0)),y1,rr);
  const bx=round(ax+ar+8),bw=round(sx+wv*.40-rr-8-bx-(wv<300?4:0)),hm=stat('hull'),cap=stat('hold');
  if(bw>24){text('HULL',bx,y1-r,C.ivory,0,1,0);bar(bx,y1-r+8,bw,4,s.hull/hm,s.hull<hm*.3?C.hot:C.green);text('HOLD',bx,y1-r+15,C.ivory,0,1,0);bar(bx,y1-r+23,bw,4,SAVE.junk.ore/cap,C.gold);if(flat&&!(y1+r+15<h-14||tall)){text(s.locked?'HOT':'HEAT',bx,y1-r+30,s.locked&&G.time%.3<.15?C.hot:C.ivory,0,1,0);heatCells(bx,y1-r+38,bw)}}
  const y2=y1+r+15;if(y2<h-14||tall){const c=min(116,wv*.44);text('HEAT',round(sx-wv*.46+(SAVE.ship==='panda'?6:0)),y2,C.ivory);heatCells(round(sx-wv*.46+(SAVE.ship==='panda'?36:26)),y2,round(c-20),true);skulls(round(sx+wv*.10),y2-1);if(G.target)text('RANGE '+round(hypot(...rel(G.target.p))),sx+wv*.46,y2,C.gold,1);else if(G.run&&wv>=230)text(clockT(G.run.t),sx+wv*.46,y2,C.ivory,1)}
  x.restore();
  if(h-top<=112&&y2>=h-14){skulls(round(w/2-29),30);if(!(U.touch&&w>h))heatGauge()}
}
// ---- the trade window
const MAG={pull:['RELAX, DEAR. I\'VE GOT YOU. HANDS OFF THE GUNS.','SIT BACK AND RELAX. AND KEEP YOUR HANDS OFF THOSE GUNS.','RELAX. MAG\'S DRIVING NOW. HANDS OFF THE GUNS, I JUST WASHED THE WINDOWS.'],open:['TOUCH IT, YOU BOUGHT IT.','WIPE YOUR FEET. ACTUALLY, DON\'T. I SELL THAT.','I SMELL FRESH ORE. LOVELY.','BACK ALREADY? WITH THE SAME SHIP? SHAME.'],wreck:['TOW\'S FREE. DON\'T ASK WHY.','I KEPT THE BITS THAT FELL OFF.','YOU LANDED IT. IN SEVERAL PLACES.'],low:['ORE IS CHEAP TODAY. FOR ME.','PLEASURE ROBBING YOU.'],high:['DAY LIKE THIS, I SHOULD CLOSE.','TAKE IT. TAKE MY CUSHIONS TOO.'],fit:['IT\'S BOLTED ON. MOSTLY.','GUARANTEED UNTIL YOU LEAVE.'],no:{PARTS:'BRING ME THE PARTS. I DON\'T SELL PARTS.',RIVETS:'THAT\'S NOT ENOUGH RIVETS, DEAR.',FITTED:'ANY MORE AND IT\'S A STATION.'},swap:['DON\'T SCRATCH IT. MORE.','KEYS ARE IN IT. SO IS THE SMELL.'],ships:'THAT ONE\'S STILL IN BITS. COME BACK LATER.'};
function openTrade(){U.screen='play';U.tab=0;U.page=0;U.focus=0;U.mag='grin';U.patter=pick(G.tally&&G.tally.wrecked?MAG.wreck:ship().biscuit||MAG.open);if(G.tally){U.showTally=1}}
function drawTrade(){
  const w=U.w,h=U.h,wide=w>h;R(0,0,w,h,'#17121A');for(let y=0;y<h;y+=24)for(let x=0;x<w;x+=48){R(x+((y/24)&1)*24,y,47,23,'#221A21');R(x+((y/24)&1)*24+2,y+2,2,2,'#5A4A4E')}
  hazard(0,0,w,7);R(0,7,w,1,C.soot);
  const t=floor(G.time*2)&1,px=6,py=13;R(px-1,py-1,62,54,C.brass||'#E0B050');U.x.drawImage(magFace(U.mag,t),px,py);
  text('OLD MAG TENPERCENT',px+68,py,C.gold);const pw=wide?w-px-68-104:w-px-72;wrap(U.patter,pw).slice(0,3).forEach((l,i)=>text(l,px+68,py+12+i*9,C.tag,0,1,0));
  const sx=wide?w-100:px+68,sy=wide?py:py+36;if(wide){rivet(sx,sy);text(fmt(SAVE.rv)+' RIVETS',sx+10,sy,C.gold);text('HOLD '+fmt(SAVE.junk.ore)+' / '+fmt(stat('hold')),sx,sy+13,C.ivory);bar(sx,sy+24,94,5,SAVE.junk.ore/stat('hold'),C.gold);text('HULL '+stat('hull'),sx,sy+34,C.green)}
  else{rivet(sx,sy);text(fmt(SAVE.rv),sx+10,sy,C.gold);text('HOLD '+fmt(SAVE.junk.ore)+' / '+fmt(stat('hold')),sx,sy+11,C.ivory)}
  if(U.showTally)return drawTally();
  const ty=72,tw=floor((w-12)/4);['SELL','BUY','UPGRADE','SHIPS'].forEach((n,i)=>btn('tab'+i,6+i*tw,ty,tw-3,17,n,()=>{U.tab=i;U.page=0;SFX.click()},{on:U.tab===i,col:U.tab===i?C.gold:C.ivory}));
  const y=ty+23,by=h-24,bh=by-y-4;plate(6,y,w-12,bh);btn('undock',w-86,by,80,19,'UNDOCK',()=>{SFX.click();undock()},{col:C.green});btn('snd',6,by,66,19,SND.on?'SOUND ON':'SOUND OFF',()=>soundToggle());
  if(U.tab<2){
    const sell=U.tab===0,p=sell?Shop.price():Shop.charge(),pr=SAVE.price.ore,X0=14;text(JUNK[0].n,X0,y+8,C.ivory);text(sell?'MAG PAYS '+p.toFixed(2):'MAG CHARGES '+p.toFixed(2),X0,y+20,C.gold);const ar=X0+textW(sell?'MAG PAYS '+p.toFixed(2):'MAG CHARGES '+p.toFixed(2))+8;
    const up=pr>=1,flat=abs(pr-1)<.005;if(!flat)for(let i=0;i<4;i++)R(ar+(up?3-i:i),y+21+i,(up?i:3-i)*2+1,1,up?C.green:C.hot);text(flat?'FAIR TODAY':(up?'DEAR ':'CHEAP ')+abs(round((pr-1)*100))+'%',ar+11,y+20,up?C.green:C.hot);
    const have=SAVE.junk.ore,n=sell?have:min(stat('hold')-have,floor(SAVE.rv/p));text(sell?'IN THE HOLD '+fmt(have):'ROOM FOR '+fmt(stat('hold')-have),X0,y+32,C.ivory);
    const act=k=>()=>{const a=sell?Shop.sell(k):Shop.buy(k);if(a){SFX.coin();U.mag=sell?(pr<1?'grin':'sulk'):(pr<1?'sulk':'grin');U.patter=pick(sell?(pr<1?MAG.low:MAG.high):['NO RETURNS.',ship().sold])}else{SFX.no();U.patter=sell?'NOTHING TO SELL? THEN YOU\'RE FURNITURE.':MAG.no.RIVETS}};
    const bw=min(120,(w-36)/2);btn('one',X0,y+46,bw,20,(sell?'SELL ':'BUY ')+'100',act(100),{off:n<1});btn('all',X0+bw+6,y+46,bw,20,sell?'SELL ALL: '+fmt(have*p):'BUY ALL: '+fmt(max(0,n)),act(1e9),{off:n<1,col:C.gold});
    if(bh>96)wrap(sell?'PRICES DRIFT BETWEEN VISITS. SELL DEAR, BUY CHEAP.':'BUY ON A CHEAP DAY AND SELL IT BACK ON A DEAR ONE. MAG KNOWS. MAG LETS YOU.',w-36).forEach((l,i)=>text(l,X0,y+76+i*10,C.dim,0,1,0));
  }else if(U.tab===2){
    const rh=wide?21:32,per=max(1,floor((bh-(20))/rh)),pages=Math.ceil(UPS.length/per);U.page=min(U.page,pages-1);
    UPS.slice(U.page*per,U.page*per+per).forEach((u,i)=>{const l=SAVE.ups[u.k],yy=y+5+i*rh,full=l>=3,c=UPCOST[min(l,2)],why=Shop.why(u),v=statAt(u.k,l),nx=full?'':' > '+statAt(u.k,l+1);if(i)R(10,yy-3,w-20,1,'#3A3038');
      text(u.n,12,yy,C.ivory);for(let q=0;q<3;q++){R(12+textW(u.n)+6+q*7,yy+1,5,5,q<l?C.green:'#3A3038')}
      const need=full?'':c.n+' '+GRADES[c.g]+' '+PARTS[u.p],have=full?'':' ('+Shop.count(u,l)+')',can=u.from===MOON_NAME;
      if(wide){text(v+nx+' '+u.u,12,yy+9,C.green,0,1,0);if(!full){text(need+have,w/2-22,yy,Shop.count(u,l)>=c.n?C.green:C.hot,0,1,0);text(can?'FOUND ON '+MOON_NAME:'FROM '+u.from+', NOT OPEN YET',w/2-22,yy+9,C.dim,0,1,0)}}
      else{text(v+nx+' '+u.u,12,yy+10,C.green,0,1,0);if(!full)text(can?need+have:'PARTS FROM '+u.from,12,yy+20,can?(Shop.count(u,l)>=c.n?C.green:C.hot):C.dim,0,1,0)}
      btn('u'+u.k,w-(wide?70:62),yy-1,wide?60:52,wide?18:19,full?'FITTED':fmt(c.r),()=>{const z=Shop.why(u);if(Shop.fit(u)){SFX.clang();SFX.coin();U.mag='grin';U.patter=pick(MAG.fit)}else{SFX.no();U.mag='idle';U.patter=MAG.no[z]}},{col:why?C.dim:C.gold,on:!why})});
    if(pages>1){const yy=y+bh-19;btn('prev',12,yy,44,16,'BACK',()=>{U.page=(U.page+pages-1)%pages;SFX.click()});text((U.page+1)+' / '+pages,w/2,yy+5,C.ivory,.5);btn('next',w-56,yy,44,16,'MORE',()=>{U.page=(U.page+1)%pages;SFX.click()})}
  }else{
    PILOTS.forEach((p,i)=>{const rh=floor(min(w<300?72:52,(bh-6)/3)),yy=y+5+i*rh,z=min(44,rh-4),narrow=w<300;U.x.drawImage(p.f(0),12,yy,z,z);const tx=18+z;text(p.n,tx,yy+1,p.col);if(p.ship)text(p.ship,tx,yy+11,C.yellow);if(rh>32||!p.ship)text(p.job,tx,yy+(p.ship?21:11),C.ivory,0,1,0);if(narrow?rh>58:rh>42)text(p.perk,narrow?12:tx,yy+(narrow?49:31),C.gold,0,1,0);
      const on=p.id===SAVE.ship,bw=w<300?44:64,bx=w-bw-12;if(p.built&&!on)btn('ship'+p.id,bx,rh>32?yy+20:yy,bw,min(18,rh-3),w<300?'FLY':'FLY THIS',()=>{setShip(p.id);U.pilot=i;SFX.clang();U.mag='grin';U.patter=pick(p.id==='panda'?ship().biscuit:MAG.swap)},{col:C.green});
      else text(on?'FLYING':w<300?'NOT YET':'NOT BUILT YET',w-14,narrow?yy+(rh>32?21:1):rh>32?yy+25:yy+4,on?C.gold:C.hot,1)});
  }
}
function drawTally(){
  const r=G.tally,w=U.w,h=U.h,b=r.best,y=74,bh=h-y-32;plate(6,y,w-12,bh);text(r.wrecked?'RUN OVER: WRECKED':'RUN OVER: YOU GOT OUT',w/2,y+7,r.wrecked?C.hot:C.green,.5);
  const c1=14,c2=round(w*.62),c3=w-14,row=min(17,floor((bh-34)/5));text('THIS RUN',c2,y+19,C.gold,1,1,0);text(w<300?'BEST':'BEST SO FAR',c3,y+19,C.dim,1,1,0);
  [['JUNK',fmt(r.junk),fmt(b.junk),r.junk>b.junk&&!r.wrecked],['PARTS',r.parts.length,b.parts,r.parts.length>b.parts],['HIGHEST DANGER',r.top,b.level,r.top>b.level],['TIME SURVIVED',clockT(r.t),clockT(b.time),r.t>b.time]].forEach(([a,v,o,n],i)=>{const yy=y+31+i*row;text(a,c1,yy,C.ivory,0,1,0);text(v,c2,yy,n?C.green:C.ivory,1,1,0);text(o,c3,yy,C.dim,1,1,0)});
  if(r.wrecked)text('LOST '+fmt(r.lost)+' JUNK'+(r.lostParts?' AND '+r.lostParts+' PARTS':''),w/2,y+32+4*row,C.hot,.5,1,0);
  btn('ok',w/2-50,h-26,100,20,'TO THE COUNTER',()=>{U.showTally=0;U.focus=0;SFX.click()},{col:C.gold});
}
