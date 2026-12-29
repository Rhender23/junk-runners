// ===================== TABLES: every price, damage number and timing =====================
const VERSION='0.4.0';
const NOTICE='© %%YEAR%% %%OWNER%%. All rights reserved.'; // set the names in owner.txt
const T={
  stepHz:90, cruise:128, accel:1.7, turn:1.2, turnBoost:0.78, pitch:1.15, maxPitch:1.05,
  rollTime:0.62, rollCool:0.25, shipRadius:4.5,
  cloudLow:430, cloudTop:680, dropAlt:600,
  dangerStep:60, dangerWarn:3,
  hitMul:[1,1.5,2,3,4], wear:[0,1,3,6,10], wearAfter:4, junkMul:[1,1.25,1.5,2,3],
  partGrades:[[0],[0],[0,1],[1,2],[1,2]],
  patchPause:4,
  dmg:{shot:8, mine:16, geyser:14, claw:20, crash:9, rock:12},
  hp:{tank:2, battery:5, furnace:12, wreck:9, mine:1, rock:4, warden:75},
  junk:{tank:14, battery:42, furnace:62, wreck:72, mine:12, rock:20, warden:500},
  partChance:{battery:0.42, wreck:1, furnace:0.2},
  lockCool:2.4, coolRate:0.42,
  shotSpeed:235, shotWarn:0.7, shotEvery:3.4, gunRange:540, gunsAtOnce:[1,2,2,3,4], gunsAwake:[0.4,1,1,1,1],
  comboTime:4.5, comboMax:5, comboJunk:0.25,
  crossing:4200, pullRange:2600, pullSpeed:330,
  wreckLoss:0.5, drift:0.25
};
const UPS=[ // key, name, unit, values new..level 3, part, planet it comes from
  {k:'hull', n:'HULL PLATE',   u:'STRENGTH', v:[100,125,150,180],     p:'bulkhead', from:'RUSTMAW'},
  {k:'hold', n:'BIGGER HOLD',  u:'JUNK',     v:[2000,3000,4500,6500], p:'winch',    from:'RUSTMAW'},
  {k:'patch',n:'PATCH CREW',   u:'HULL/S',   v:[2,3,4,6],             p:'vine',     from:'GNARLWOOD'},
  {k:'seal', n:'WEATHER SEAL', u:'% KEPT OUT',v:[0,15,30,50],         p:'amber',    from:'GNARLWOOD'},
  {k:'bolts',n:'HEAVY BOLTS',  u:'HITS/GUN', v:[5,4,3,2],             p:'prism',    from:'GLIMMERSTRAND'},
  {k:'cool', n:'GUN COOLING',  u:'S OF FIRE',v:[4.3,4.9,5.6,6.7],     p:'frost',    from:'RIMEGRAVE'},
  {k:'boost',n:'BOOST',        u:'TOP SPEED',      v:[268,285,300,320],     p:'storm',    from:'STORMGUT'}
];
// Unga and his ship: the names and every colour they use, in the model, the portrait and the cockpit. Change them here
const UNGA={ship:'THE RUST BUCKET',line:'"DIDN\'T NEED THAT BIT."',name:'#7CC75E',
  hull:'#C03E1C',hullDark:'#722414',hullLight:'#DE5E2A',rust:'#8E3518',metal:'#77726F',        // reddish-orange scrap
  blue:'#456A78',cream:'#DCCDA0',olive:'#6C7634',black:'#1E1A1C',                               // plates off other people's ships
  flameOut:'#F2641A',flameMid:'#FFB21E',flameIn:'#FFF0A0',tape:'#FFC71E',saw:'#A4A9AE',
  skin:'#2F6B2A',skinLight:'#4A8E3C',skinDark:'#1C451A',mask:'#7D8086',maskLight:'#B4B8BC',maskDark:'#45484E',beard:'#3A2418',beardLight:'#5E3C26',apron:'#5A4630',gold:'#FFD040'};
// what makes each ship itself. hull, turn, boost, hold and fire multiply the shared upgrades above
const SHIPS={
  unga:{hull:1,turn:1,boost:1,hold:1,fire:1,ram:1,
    gun:{rate:9,speed:760,life:1.35,dmg:1,blast:0},                               // two rivet guns that never matched
    eng:[[-1.75,.25,-9.1,1.3],[1.95,1.0,-7.7,.62],[1.95,-.7,-7.7,.62]],plume:[[1,.60,.16],[1,.93,.62]],muz:[[-4.4,-.55,4.4],[4.7,-1.25,3.0]],bx:2.1,smoke:[0,1.5,-6],
    say:{wall:UNGA.line}, sold:'SOLD! TO THE ORC WITH NO SENSE.'},
  panda:{hull:1.3,turn:.85,boost:.9,hold:1.5,fire:1,suck:950,back:3,
    gun:{rate:4.5,speed:430,life:1.7,dmg:2,blast:17,splash:.5},                   // paired firecracker launchers
    eng:[[0,.35,-8.9,1.75]],plume:[[1,.753,.478],[.286,.784,1]],muz:[[-2.1,2.15,3.4],[2.1,2.15,3.4]],bx:2.1,smoke:[0,1.8,-6],
    say:{wall:'"WALL STARTED IT."',lock:'"TOO HOT. WAIT. LIKE SOUP."',full:'"GOOD. NOW LUNCH."',crash:'"DROPPED MY BUN."'},
    sold:'SOLD! TO THE BEAR WITH THE CRUMBS.',biscuit:['NO DISCOUNT. HAVE A BISCUIT.','YOU AGAIN, BIG LAD. BISCUIT. SAME PRICES.','WIPE YOUR PAWS. BISCUIT\'S ON THE COUNTER.']}
};
const UPCOST=[{r:800,n:2,g:0},{r:2000,n:3,g:1},{r:4500,n:4,g:2}];
const PARTS={bulkhead:'BULKHEAD',winch:'CARGO WINCH',vine:'STITCH-VINE',amber:'AMBER SEALANT',prism:'WISHING PRISM',frost:'FROST COIL',storm:'STORM HEART'};
const GRADES=['BATTERED','GOOD','PRISTINE'];
const JUNK=[{k:'rust',n:'RUST PLATE',pay:1.0,charge:1.5}];
const ROUGH={rustmaw:1};
const MAP=6144;
const C={soot:'#140E12',ivory:'#F4EAD0',green:'#B8FF3C',hot:'#FF5A28',gold:'#FFD86A',steel:'#5C5860',rust:'#7A2E22',hotrust:'#C4572E',yellow:'#E0A82E',shadow:'#1B2036',red:'#A8281E',iron:'#5A4A4E',velvet:'#5E2A4E',tag:'#F2E2BE',dim:'#8A7F78'};

// ===================== small helpers =====================
const TAU=Math.PI*2,{sin,cos,abs,min,max,floor,sqrt,hypot,atan2,PI,round,random}=Math;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const wrapD=d=>d-MAP*round(d/MAP), wrapA=a=>a-TAU*round(a/TAU), rnd=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a);
const pick=a=>a[floor(random()*a.length)];
const store={mem:{},get(k){try{return localStorage.getItem('junkrunners.'+k)}catch(e){return this.mem[k]||null}},set(k,v){this.mem[k]=v;try{localStorage.setItem('junkrunners.'+k,v)}catch(e){}}};
