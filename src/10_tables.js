// ===================== TABLES: every price, damage number and timing =====================
const VERSION='0.2.2';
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
  boltsPerSec:9, boltSpeed:760, boltLife:1.35, lockCool:2.4, coolRate:0.42,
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
