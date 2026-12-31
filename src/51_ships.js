// the four ships. gun, plate and rack give one side; the other mirrors it
const SHIPS={
  lion:{gun:[2.45,-.45,-3],col:0x4c4a5c,tip:0xffc41f,plate:[1.75,.75,.2],rack:[2.1,-1.15,.6],plumes:[[0,.55,7.4,1.1],[-1.45,-.55,7,.6],[1.45,-.55,7,.6]],eye:[4.9,1.3],speed:1,turn:1,hull:1.1,line:'Hot rod. Hits hard, sturdy all round.',hit:1.15,frag:[[.95,.36,.1],[1,.78,.15],[.18,.56,.54],[.3,.28,.36]]},
  elf:{gun:[1.7,-.1,-3.6],col:0xd9a93a,tip:0x9ff5ff,plate:[1.35,.2,.6],rack:[2.1,-.8,1.4],plumes:[[-1.5,-.1,5.4,.75],[1.5,-.1,5.4,.75],[0,.9,6.3,.5]],eye:[2.7,.4],speed:1.02,turn:1.18,hull:.95,line:'Glass yacht. Turns sharpest, guns run cool.',cool:1.35,frag:[[.75,.95,1],[.85,.6,1],[1,.8,.9],[.95,.8,.35]]},
  panda:{gun:[2.5,.2,-2.6],col:0xb5793a,tip:0xd8283a,plate:[2.2,-.2,.4],rack:[2.7,-1.2,1.2],plumes:[[-1.7,-.2,5.9,1.05],[1.7,-.2,5.9,1.05]],eye:[2.9,-2.4],speed:.94,turn:.92,hull:1.35,line:'Noodle cart. Slow to turn, very hard to sink.',frag:[[.71,.47,.23],[.85,.16,.2],[.98,.95,.88],[.35,.62,.3]]},
  hawk:{gun:[1.15,-.35,-4],col:0x2b3a5c,tip:0xffc41f,plate:[1.1,.1,1],rack:[1.8,-.75,1],plumes:[[0,.1,7.3,1.15],[-.95,.1,6.2,.45],[.95,.1,6.2,.45]],eye:[2.2,-.4],speed:1.12,turn:1.06,hull:.82,line:'Racer. Fastest of the four, and the thinnest skinned.',frag:[[.14,.26,.5],[.95,.93,.86],[1,.77,.12],[.65,.3,.15]]}};
function ships(one){
  one('barrel',b=>b.tube([0,0,.3],[0,0,-2.6],.24,.19,6,0xffffff).tube([0,0,-2.4],[0,0,-2.9],.3,.3,6,0x2b2636));
  one('barrelLong',b=>b.tube([0,0,.3],[0,0,-5],.27,.2,6,0xffffff).tube([0,0,-4.6],[0,0,-5.6],.4,.34,6,0xffffff,.25).tube([0,0,-1.2],[0,0,-2],.4,.4,6,0x2b2636).tube([0,0,-2.6],[0,0,-3],.36,.36,6,0x2b2636));
  one('plate',b=>b.box(0,0,0,.22,1,2.8,0xb8bfd0).box(.02,0,0,.3,.25,2.4,0x5c6276).box(0,0,-1.1,.32,.8,.2,0xffc41f).box(0,0,1.1,.32,.8,.2,0xffc41f));
  one('rack',b=>{b.box(0,0,0,1.1,.8,2.4,0x4c4a5c);for(const x of[-.25,.25])for(const y of[-.18,.18])b.box(x,y,-1.25,.3,.28,.2,0xff4d3d,.6)});
  // ---- the lion man's hot rod: fat back wheels, bare engine, fire everywhere
  one('ship_lion',b=>{
    const O=0xff6a1a,O2=0xd8400f,R=0xb52a12,YL=0xffd21f,CR=0xfff0c4,TL=0x1fa39a,ST=0x8f95a8,DK=0x2a2436,CH=0xe6eaf5,BL=0x17131f,GO=0xffb02e,TOOTH=0xfffbe8;
    b.loft(-4.6,[0,.15,2.5,1.7],-.6,[0,.05,2.7,1.9],[DK,O,O,O,O,DK]).loft(-.6,[0,.05,2.7,1.9],3.2,[0,.15,3.1,2],[O,O,O,TL,O2,DK]).loft(3.2,[0,.25,3.1,1.7],5.4,[0,.55,2.7,1.9],[O,DK,O2,CR,O,DK]);
    b.loft(-4.2,[0,-.85,3.7,.35],4.4,[0,-.85,3.4,.35],[ST,ST,ST,ST,ST,BL]);                       // low running boards
    // the engine, out in the open and far too big
    b.box(0,1.35,-2.5,1.7,1,3,ST).box(-.62,2.02,-2.5,.7,.6,2.9,GO).box(.62,2.02,-2.5,.7,.6,2.9,GO).box(0,2.5,-2.5,1.15,.75,2.3,CH).tube([-.65,2.55,-3.8],[.65,2.55,-3.8],.42,.42,8,R).box(0,3.05,-2.5,1.5,.35,2,BL);
    b.loft(-4,[0,3.5,2,1],-2.2,[0,3.35,1.5,.7],[BL,R,R,R,O2,R]);for(const x of[-.6,0,.6])b.box(x,3.5,-4.02,.42,.7,.1,GO,.3);
    for(const s of[-1,1])for(let i=0;i<4;i++){const z=-3.6+i*.72;b.tube([s*1,1.75,z],[s*1.85,1.7,z+.12],.21,.24,6,CH).tube([s*1.85,1.7,z+.12],[s*2.35,3,z+.65],.24,.33,6,CH,0,BL)}
    // raked screen, seat, roll cage
    b.loft(-.55,[0,1.2,2.5,.3],.35,[0,1.6,2.2,1.1],[0x7fd6e8,DK,0x4aa9c4,0x4aa9c4,0x9be6f2,DK]).box(0,1.5,2.5,1.9,1.5,.5,R);for(const s of[-1,1])b.tube([s*1.1,1.1,2.8],[s*.8,3.1,2.6],.14,.14,5,CH).tube([s*.8,3.1,2.6],[s*1,1.4,-.2],.1,.1,5,CH);b.tube([-.8,3.1,2.6],[.8,3.1,2.6],.14,.14,5,CH);
    // big wheels: slicks at the back, runners at the front, all with burning hubs
    for(const s of[-1,1]){const w=(x,y,z,r,t)=>{b.tube([s*x,y,z],[s*(x+t),y,z],r,r,12,[0x1b1722,0x241f2e],0,BL).tube([s*(x+.1),y,z],[s*(x+t-.1),y,z],r*1.04,r*1.04,12,[BL,0x3a3346]).tube([s*(x+t-.1),y,z],[s*(x+t+.12),y,z],r*.68,r*.6,10,CH,0,GO,.2);for(let i=0;i<5;i++){const a=i/5*TAU;b.box(s*(x+t+.16),y+Math.sin(a)*r*.34,z+Math.cos(a)*r*.34,.14,r*.24,r*.24,i%2?R:0xff8a2e,.6)}b.tube([s*(x+t+.1),y,z],[s*(x+t+.35),y,z],r*.18,r*.1,6,CH)};
      w(1.85,-.15,3.9,2.15,1.7);w(1.6,-.6,-3,1.05,.8);b.tube([0,-.15,3.9],[s*2,-.15,3.9],.4,.4,6,ST)}
    // turbine out of the back, two small pipes under it
    b.tube([0,.55,3],[0,.55,6.2],1.35,1.5,10,[CH,ST],0,BL).tube([0,.55,6.2],[0,.55,7.4],1.7,1.4,10,[R,DK],0,0xffb347,1).tube([0,.55,4.4],[0,.55,4.9],1.62,1.62,10,YL);for(const s of[-1,1])b.tube([s*1.45,-.55,2],[s*1.45,-.55,7],.42,.5,7,CH,0,0xff8a2e,1).box(s*1.15,1.75,5.45,.7,.4,.2,0xff2d2d,1);
    // flames down the left, thick and layered
    const X=(z)=>-1.27-(z+4.6)/4*.1-.03;for(const[y,l,h,c,o]of[[.75,5.2,.7,YL,0],[.1,7,.75,YL,0],[-.45,4.6,.6,YL,0],[.72,4,.42,CR,.03],[.1,5,.42,CR,.03],[-.45,3.2,.32,CR,.03]])for(const[k,m]of[[0,1],[1.7,.6]])b.tri([X(-4.55+k)-o,y-h/2*m,-4.55+k],[X(-4.55+k)-o,y+h/2*m,-4.55+k],[X(-4.55+l)-o-.05,y+.28,-4.55+l*(.6+m*.4)],c,.35,[0,0,-2]);
    for(const[x,l]of[[-1,4.4],[-.4,3],[.2,1.8]])b.tri([x-.32,1.03,-4.55],[x+.3,1.03,-4.55],[x-.1,1.06,-4.55+l],YL,.35,[0,-1,-2]);
    // caution tape round the right
    for(let i=0;i<9;i++){const z=-4.5+i*.44,x=t=>1.28+(t+4.6)/4*.1,c=i%2?BL:YL;b.quad([x(z),-.66,z],[x(z+.44),-.66,z+.44],[x(z+.9),.98,z+.9],[x(z+.46),.98,z+.46],c,c===YL?.25:0,[0,0,-2])}
    // wings off two wrecks: a torn sail on the left, a tall slab on the right
    b.plate([-2,1,1.8],[-2,1,5.4],[-6,3.9,7.6],[-6,3.9,4],.34,O,YL).plate([-6,3.9,4],[-6,3.9,7.6],[-9.6,7.4,9.6],[-9,7.2,7.2],.3,CR,O2);for(let i=0;i<3;i++)b.plate([-3.1-i*1.9,1.85+i*1.45,5.9+i*.8],[-3.9-i*1.9,2.4+i*1.5,6.2+i*.8],[-4.1-i*1.9,2.6+i*1.5,8.4+i*.8],[-4-i*1.9,2.5+i*1.5,8.2+i*.8],.24,i%2?TL:R);b.plate([-3.4,2.05,3.4],[-3.4,2.05,4.4],[-8.2,6.1,8],[-8,5.9,7],.46,YL,O2);b.box(-9.3,7.3,8.4,.5,1.9,3,R);
    b.plate([1.9,1,2],[1.9,1,5.8],[3.6,7.6,8],[3.6,7.6,5.2],.4,TL,BL);for(let i=0;i<3;i++)b.plate([2.2+i*.42,2.1+i*1.62,2.9+i*.75],[2.2+i*.42,2.1+i*1.62,6.2+i*.6],[2.38+i*.42,2.8+i*1.62,6.4+i*.6],[2.38+i*.42,2.8+i*1.62,3.2+i*.8],.5,YL,BL);b.plate([3.4,7,5],[3.4,7,8.1],[8,7.5,8.8],[8,7.5,6.4],.34,O,CR).box(8.1,7.4,7.7,.4,1.5,2.6,BL);b.plate([2.1,.5,4.6],[2.1,.5,6.8],[6.6,-.6,8],[6.6,-.6,6.4],.28,R,YL);
    // guns' shelf
    for(const s of[-1,1])b.box(s*2.1,-.45,-1.6,1,.5,1.2,DK).box(s*2.45,-.45,-1.9,.8,.8,2.2,ST).box(s*2.45,-.02,-1.9,.5,.16,1.8,O);
    // lion jaws, wide open for good, in a sunburst of a mane
    b.loft(-8,[0,1,2.5,1.05],-4.7,[0,1.15,3.3,1.9],[GO,O2,0xf39a24,0xf39a24,0xffc14a,R]).loft(-8.35,[0,1.5,1.3,.55],-7.4,[0,1.62,1.45,.55],BL).loft(-7.2,[0,1.75,.9,.35],-4.8,[0,2.05,1.5,.4],0xffd070);
    b.loft(-7.3,[0,-1.5,2.1,.5],-4.4,[0,-.95,3.1,.8],[0xf39a24,DK,0xe0821a,0xe0821a,R,0xc06312]).loft(-7,[0,-1.18,1.1,.14],-4.8,[0,-.5,1.7,.16],0xff5f78,.15).box(0,-.05,-4.75,2.4,1.3,.3,0x4a0f1c);b.tube([0,-1.65,-6.9],[0,-2.6,-7.2],.6,.04,5,O2);
    for(const s of[-1,1]){b.loft(-8.4,[s*.68,.75,1.2,.9],-7,[s*.8,.75,1.4,.95],CR);b.tube([s*.9,.4,-7.85],[s*.9,-.95,-7.95],.3,.02,5,TOOTH,.35).tube([s*.85,-1.3,-7.1],[s*.85,-.15,-7.2],.25,.02,5,TOOTH,.35);for(let i=0;i<4;i++)b.tube([s*(1.1+i*.09),.45,-7.1+i*.6],[s*(1.1+i*.09),-.12,-7.1+i*.6],.18,.01,4,TOOTH,.3).tube([s*(1.05+i*.12),-1.1+i*.1,-6.5+i*.5],[s*(1.05+i*.12),-.6+i*.1,-6.5+i*.5],.15,.01,4,TOOTH,.3);for(const y of[-.18,0,.18])b.tube([s*1.1,.75+y*.6,-7.7],[s*2.9,.85+y*3,-7],.045,.02,3,CH);b.tube([s*1.2,2,-5],[s*1.65,2.95,-4.8],.52,.22,6,GO).tube([s*1.24,2.1,-5.2],[s*1.58,2.75,-5.05],.3,.1,5,R)}
    for(const[n,r0,r1,z0,z1,cs,o]of[[18,1.5,4.3,-4.9,-3.3,[0xe8480f,0xb52a12],0],[15,1.45,3.4,-5.3,-4.3,[0xffc23e,0xff7a1f],.2]])for(let i=0;i<n;i++){const a=i/n*TAU+o,c=Math.cos(a),s=Math.sin(a);if(s<-.72&&Math.abs(c)<.5)continue;b.tube([c*r0,.35+s*r0*.85,z0],[c*r1*1.02,.4+s*r1*.88,z1],.46,.03,4,cs[i%2])}
  });
  one('tuft',b=>{for(let i=0;i<7;i++){const a=i/7*TAU;b.tube([Math.cos(a)*.15,Math.sin(a)*.15,0],[Math.cos(a)*.7,Math.sin(a)*.7,1.5],.35,.03,4,i%2?0xffb02e:0xd8400f)}});
  one('link',b=>b.tube([0,0,0],[0,0,1],.2,.17,6,[0xffc14a,0x2a2436]));
  one('driver_lion',b=>{for(let i=0;i<14;i++){const a=i/14*TAU;b.tube([Math.cos(a)*.4,2.25+Math.sin(a)*.4,1.3],[Math.cos(a)*1.15,2.25+Math.sin(a)*1.1,1.8],.32,.02,4,i%2?0x8c3b12:0xc9611a)}b.ball(0,2.25,1.05,.56,1,0xeeb04a).box(0,2.44,.62,1,.3,.3,0x3a3344).box(0,2.44,.46,.8,.2,.1,0x8ff0ff,.6)});
  // ---- the elf princess's yacht: silver hull, wings of coloured glass
  one('ship_elf',b=>{
    const S=0xeef2fb,S2=0xc4cfe4,G=0xf0c04a,A=0x54e0e6,Vv=0xa98bff,P=0xff9ad0,D=0x46558a;
    b.loft(-8.6,[0,.5,.1,.1],-4.4,[0,.05,1.3,.95],[S,S,S,S,S,S2]).loft(-4.4,[0,.05,1.3,.95],.4,[0,-.05,2.3,1.5],[S,S,S,S,S,S2]).loft(.4,[0,-.05,2.3,1.5],4.6,[0,.15,1.5,1],[S,S,S,S,S,S2]).loft(4.6,[0,.15,1.5,1],7,[0,.8,.25,.3],[S,G,S,S,S,S2]);
    b.loft(-6.4,[0,-.55,.2,.15],3,[0,-1,.35,.5],G).tube([0,.52,-8.4],[0,1.9,-10.4],.16,.02,6,G);           // keel and bowsprit
    for(const s of[-1,1]){b.plate([s*.55,.42,-5],[s*1.16,.55,-.2],[s*1.2,.72,-.2],[s*.56,.56,-5],.1,G);b.plate([s*1.18,.62,0],[s*.8,.62,4.4],[s*.8,.8,4.4],[s*1.2,.8,0],.1,G)}
    b.loft(-1.8,[0,.85,1.2,.2],-.2,[0,1.2,1.5,.95],[A,S,A,A,0xc8fbff,S],.35).box(0,1.1,1.7,1.4,1.1,.35,Vv).box(0,1.75,1.75,1,.4,.3,G);
    // three feathers of glass each side, each a colour, edged in gold
    for(const s of[-1,1])[[A,1.1,.2,-1.6,1.6,5.6,2.2,1.6,4.2],[Vv,1.1,.35,.2,3,7.4,4.3,4,6.6],[P,1,.5,1.8,4.2,6.6,6.9,6.2,8.6]].forEach(([c,x,y,z,z1,tx,ty,tz,tz1],i)=>{
      const mx=(x+tx)/2,my=(y+ty)/2-.55;b.plate([s*x,y,z],[s*x,y,z1],[s*mx,my,(z1+tz1)/2+.5],[s*mx,my,(z+tz)/2-.3],.14,c,G).plate([s*mx,my,(z+tz)/2-.3],[s*mx,my,(z1+tz1)/2+.5],[s*tx,ty,tz1],[s*tx,ty,tz],.12,c,G);b.tube([s*x,y,z],[s*tx,ty,tz],.15,.05,5,G);b.tube([s*tx,ty,tz],[s*(tx+.35),ty+.25,tz1+1],.14,.02,5,S,.3)});
    // a stained glass sail
    const F=[[0,1,2.3],[0,1,5],[0,3.1,6.3],[0,3.4,3.9],[0,5.6,7.8],[0,5.5,6.2]];b.plate(F[0],F[1],F[2],F[3],.14,P,G).plate(F[3],F[2],F[4],F[5],.14,A,G).tube([0,.9,2.1],[0,5.8,6.1],.14,.05,5,G);
    for(const s of[-1,1]){b.tube([s*1.5,-.1,1.6],[s*1.5,-.1,5],.55,.75,8,[S,S2],0,G).tube([s*1.5,-.1,5],[s*1.5,-.1,5.5],.85,.7,8,G,0,A,1).ball(s*1.5,-.1,1.3,[.55,.55,.8],1,A,null,.5);b.box(s*1.7,-.1,-2.6,.35,.4,2.2,S2).plate([s*.8,0,-2.8],[s*.8,0,-1.2],[s*1.7,-.1,-1.6],[s*1.7,-.1,-3.2],.16,S,G)}
    for(let i=0;i<4;i++)b.box(0,.62-i*.02,-6+i*.9,.3,.16,.3,i%2?P:Vv,.8);
  });
  one('driver_elf',b=>{b.ball(0,1.85,.75,.42,1,0xf2c9a8);b.ball(0,2,1,[.55,.55,.5],1,0x9be8d8);b.loft(1.1,[0,1.8,.95,.9],2.5,[0,2.15,.4,.5],0x9be8d8);for(const s of[-1,1])b.tube([s*.35,1.85,.8],[s*1.15,2.15,1.15],.14,.02,4,0xf2c9a8);for(let i=-2;i<3;i++)b.tube([i*.17,2.3,.7],[i*.2,2.75-Math.abs(i)*.12,.7],.07,.02,4,0xf0c04a,.3)});
  // ---- the panda's noodle cart: it was never meant to leave the street
  one('ship_panda',b=>{
    const Wd=0xb5793a,W2=0x8a5526,RD=0xd8283a,CR=0xfff3df,BM=0x7fae45,B2=0x5f8d34,GO=0xf2b63c,BL=0x211a24,ST=0xaab2c4;
    b.loft(-4,[0,-.35,3.4,1.5],4.4,[0,-.35,3.9,1.7],[Wd,W2,Wd,Wd,0xd19a55,W2]).box(0,.52,-.2,4.5,.26,8.6,0xe0b06a);for(let i=0;i<8;i++)for(const s of[-1,1])b.box(s*1.93,-.35,-3.5+i*1.02,.12,1.45,.12,W2);
    for(const s of[-1,1]){b.box(s*2,-.3,.3,.1,.8,4.6,RD);for(let i=0;i<4;i++)b.box(s*2.06,-.3,-1.4+i*1.15,.1,.5,.6,CR,.1)}       // painted menu boards
    // striped awning on four poles
    for(const s of[-1,1])for(const z of[-.9,3.9])b.tube([s*2,.5,z],[s*2.1,3.7,z],.14,.14,5,BM);
    for(let i=0;i<7;i++){const x=-3+i,c=i%2?CR:RD,y=q=>4.7-Math.abs(q)*.32;b.plate([x-.5,y(x-.5),-1.7],[x+.5,y(x+.5),-1.7],[x+.5,y(x+.5),4.7],[x-.5,y(x-.5),4.7],.16,c);b.plate([x-.5,y(x-.5),4.7],[x+.5,y(x+.5),4.7],[x+.42,y(x+.5)-.75,5],[x-.42,y(x-.5)-.75,5],.1,c).plate([x-.5,y(x-.5),-1.7],[x+.5,y(x+.5),-1.7],[x+.42,y(x+.5)-.6,-2],[x-.42,y(x-.5)-.6,-2],.1,c)}
    // a bowl of noodles for a sign
    b.tube([0,4.6,1.6],[0,5.7,1.6],.7,1.6,10,[RD,0xb51d2e]).tube([0,5.7,1.6],[0,5.85,1.6],1.6,1.55,10,CR);for(let i=0;i<8;i++){const a=i*2.4,r=.3+i%3*.4;b.tube([Math.cos(a)*r,5.8,1.6+Math.sin(a)*r],[Math.cos(a+1)*(r+.3),6.05,1.6+Math.sin(a+1)*(r+.3)],.16,.14,4,0xffe08a,.15)}b.tube([.5,5.7,1.9],[2.3,8,.5],.11,.08,4,W2).tube([.8,5.7,1.6],[2.7,7.9,.4],.11,.08,4,W2).ball(-.6,5.95,1.3,.4,1,CR);
    // stove, pot, stacked steamers, jars
    b.box(1.1,1,-2.4,1.5,.9,1.5,BL).box(1.1,.95,-3.18,.9,.4,.08,0xff8a2e,1).tube([1.1,1.45,-2.4],[1.1,2.3,-2.4],.68,.78,9,ST,0,0xffe9b0);for(let i=0;i<3;i++)b.tube([-1.15,.65+i*.42,2.9],[-1.15,1.02+i*.42,2.9],.78,.78,9,i%2?0xe0b06a:0xc99548);b.box(1.3,1,3.2,.6,.8,.6,0x3f9ad0).box(.6,.95,3.3,.5,.7,.5,BM);
    // bamboo floats with a wok engine on each
    for(const s of[-1,1]){for(const[y,x]of[[-1.15,2.3],[-1.15,2.9],[-.65,2.6]])b.tube([s*x,y,-4.8],[s*x,y,4.6],.32,.32,6,[BM,B2],0,CR);for(const z of[-3,0,3])b.box(s*2.6,-.95,z,1.5,1.2,.24,W2);b.tube([s*1.7,-.2,4],[s*1.7,-.2,5.1],.7,1.35,10,[BL,0x3a3140],0,BL).tube([s*1.7,-.2,5.1],[s*1.7,-.2,5.8],1.35,1.15,10,GO,0,0xff9a2e,1).tube([s*1.7,-.2,4.9],[s*3.6,.1,4.4],.12,.12,5,W2)}
    // side wheels from its street days, and pennants
    for(const s of[-1,1]){b.tube([s*2,-1.2,-3.2],[s*2.2,-1.2,-3.2],0,0,3,BL);for(let i=0;i<8;i++){const a=i/8*TAU,c=(i+1)/8*TAU,p=q=>[s*3.45,-.6+Math.sin(q)*1.25,.2+Math.cos(q)*1.25];b.tube(p(a),p(c),.14,.14,5,RD).tube([s*3.45,-.6,.2],p(a),.07,.07,4,W2)}b.plate([s*2.1,3.4,4.5],[s*2.1,2.2,4.5],[s*3.1,2.4,7.4],[s*3.1,3.3,7.4],.08,GO,RD);b.box(s*2.35,.2,-2,.8,.4,1.6,W2)}
    b.loft(-5.4,[0,.1,1.6,.3],-4,[0,-.1,3,1],[RD,Wd,RD,RD,GO,RD]).box(0,.2,-5.45,.7,.7,.1,GO,.4);for(const s of[-1,1])b.box(s*1.2,-.1,-4.55,.5,.5,.5,0xffe9b0,1);
  });
  one('lantern',b=>b.tube([0,0,0],[0,-.5,0],.03,.03,3,0x211a24).tube([0,-.5,0],[0,-.62,0],.25,.25,7,0xf2b63c).tube([0,-.62,0],[0,-1,0],.28,.5,7,0xff4a3a,.8).tube([0,-1,0],[0,-1.4,0],.5,.28,7,0xff5a3a,.8).tube([0,-1.4,0],[0,-1.5,0],.25,.25,7,0xf2b63c).tube([0,-1.5,0],[0,-2.1,0],.09,.02,4,0xf2b63c));
  one('driver_panda',b=>{b.ball(-.6,1.55,-2.2,[.8,.9,.7],1,(x,y)=>y<0?0x2b2430:0xfaf5ec);b.ball(-.6,2.55,-2.3,.72,1,0xfaf5ec);for(const s of[-1,1])b.ball(-.6+s*.55,3.1,-2.2,.28,1,0x2b2430).ball(-.6+s*.27,2.6,-2.88,[.2,.24,.12],1,0x2b2430);b.box(-.6,2.98,-2.3,1.3,.22,1.2,0xd8283a)});
  // ---- the hawk man's racer: a dart with wings that fold back
  one('ship_hawk',b=>{
    const N=0x23427f,N2=0x182f60,W=0xf7f3e6,YL=0xffc41f,BR=0xa8522a,BL=0x141a2c,CY=0x6fe0ff;
    b.loft(-9.4,[0,-.35,.1,.12],-7.2,[0,-.05,.9,.8],[YL,YL,YL,YL,YL,0xe09a10]).loft(-7.2,[0,-.02,1,.92],-2.6,[0,.1,1.7,1.4],[W,W,W,W,N,W]).loft(-2.6,[0,.1,1.7,1.4],2.6,[0,.1,2.2,1.6],[N,N,N,N,N,W]).loft(2.6,[0,.1,2.2,1.6],6.4,[0,.1,1.7,1.7],[N,BL,N2,N2,N,N2]);
    for(const s of[-1,1]){b.box(s*.5,.32,-6.7,.3,.3,.6,YL,.6).box(s*.56,.33,-6.75,.24,.16,.3,BL);for(let i=0;i<4;i++)b.tri([s*(.62+i*.13),.42,-5.9+i*1],[s*(.62+i*.13),-.3,-5.9+i*1],[s*(.9+i*.13),.1,-4.7+i*1],i%2?N:BR,0,[0,0,-3]);b.tube([s*.95,.1,-.4],[s*.95,.1,5.7],.5,.55,8,[N2,N],0,BL).tube([s*.95,.1,5.7],[s*.95,.1,6.3],.55,.42,8,W,0,CY,1).box(s*1.15,-.35,-3.4,.4,.4,1.8,N2)}
    b.loft(-2.4,[0,.85,1,.15],-1,[0,1.1,1.2,.9],[CY,W,CY,CY,0xc4f5ff,W],.2).box(0,1.1,.7,1.1,.9,.5,N2).loft(.9,[0,1.2,1,1],4.6,[0,1,.4,.4],[N,N,W,W,N,N]);
    b.tube([0,.1,6.2],[0,.1,7.3],1.1,.92,9,[YL,0xe09a10],0,CY,1);
    for(let i=-3;i<=3;i++){const a=i*.27,c=i%2?W:N;b.plate([Math.sin(a)*.6-.3,.9,4.4],[Math.sin(a)*.6+.3,.9,4.4],[Math.sin(a)*4.6+.5,1.5+Math.cos(a)*.5,8.6-Math.abs(i)*.35],[Math.sin(a)*4.6-.5,1.5+Math.cos(a)*.5,8.6-Math.abs(i)*.35],.16,c,BR)}
  });
  // right wing, hinged at its root, reaching along +x
  one('wing_hawk',b=>{const N=0x23427f,W=0xf7f3e6,YL=0xffc41f,BR=0xa8522a;b.plate([0,0,-1.6],[0,0,1.6],[4.6,.7,1.9],[4.6,.7,-.9],.4,N,W).plate([4.6,.7,-.9],[4.6,.7,1.7],[8.2,.4,2.9],[8.2,.4,1.6],.3,N,YL);for(let i=0;i<8;i++){const x=.5+i*1.02,l=2.1+i*.28,y=x<4.6?x*.15:.7-(x-4.6)*.08;b.plate([x-.42,y-.08,.9+i*.12],[x+.42,y-.08,.9+i*.14],[x+.75+i*.12,y-.2,1.2+l+i*.12],[x+.05+i*.12,y-.2,1.3+l+i*.12],.14,i%3===0?BR:i%3===1?W:N,W)}b.tube([0,.1,-1.6],[4.7,.75,-1],.22,.18,5,YL).tube([4.7,.75,-1],[8.4,.45,1.5],.18,.05,5,YL)});
  one('driver_hawk',b=>{b.ball(0,1.85,-.25,.46,1,0xf7f3e6);b.tube([0,1.78,-.65],[0,1.6,-1.15],.17,.02,5,0xffc41f);for(let i=-1;i<=1;i++)b.tube([i*.2,2.1,-.1],[i*.4,2.55,.9],.17,.02,4,i?0xa8522a:0x23427f);b.box(0,1.98,-.6,.72,.2,.2,0x141a2c).box(0,1.98,-.7,.5,.12,.06,0xffc41f,.6)});
}
