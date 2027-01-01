// the four ships. gun, plate and rack give one side; the other mirrors it
const SHIPS={
  lion:{gun:[7.5,3.6,.6],quad:-3.3,col:0x4c4a5c,tip:0xffb02e,plate:[1.55,.3,-1.2],rack:[3.9,-1.1,1.4],plumes:[[-1.95,1.5,6.4,.75],[1.95,1.5,6.4,.75],[-1.95,-1.2,6.4,.75],[1.95,-1.2,6.4,.75]],eye:[2.6,-1.6],speed:1,turn:1,hull:1.1,line:'Four-winged fighter. A gun on every wing, sturdy all round.',hit:1.15,frag:[[.91,.35,.1],[.97,.9,.75],[.3,.28,.36]]},
  elf:{gun:[1.7,-.1,-3.6],col:0xd9a93a,tip:0x9ff5ff,plate:[1.35,.2,.6],rack:[2.1,-.8,1.4],plumes:[[-1.5,-.1,5.4,.75],[1.5,-.1,5.4,.75],[0,.9,6.3,.5]],eye:[2.7,.4],speed:1.02,turn:1.18,hull:.95,line:'Glass yacht. Turns sharpest, guns run cool.',cool:1.35,frag:[[.75,.95,1],[.85,.6,1],[1,.8,.9],[.95,.8,.35]]},
  panda:{gun:[1.5,-.75,-3.4],col:0x3b3644,tip:0xd8283a,plate:[1.65,.1,-1.9],rack:[2.3,-1.1,.6],plumes:[[-4.5,0,6.5,2.05],[4.5,0,6.5,2.05]],eye:[2.2,-1.8],speed:.94,turn:.92,hull:1.35,line:'Heavy thruster ship. Slow to turn, very hard to sink.',frag:[[.95,.94,.9],[.15,.13,.17],[.85,.16,.2]]},
  hawk:{gun:[1.15,-.35,-4],col:0x2b3a5c,tip:0xffc41f,plate:[1.1,.1,1],rack:[1.8,-.75,1],plumes:[[0,.1,7.3,1.15],[-.95,.1,6.2,.45],[.95,.1,6.2,.45]],eye:[2.2,-.4],speed:1.12,turn:1.06,hull:.82,line:'Racer. Fastest of the four, and the thinnest skinned.',frag:[[.14,.26,.5],[.95,.93,.86],[1,.77,.12],[.65,.3,.15]]}};
function ships(one){
  one('barrel',b=>b.tube([0,0,.3],[0,0,-2.6],.24,.19,6,0xffffff).tube([0,0,-2.4],[0,0,-2.9],.3,.3,6,0x2b2636));
  one('barrelLong',b=>b.tube([0,0,.3],[0,0,-5],.27,.2,6,0xffffff).tube([0,0,-4.6],[0,0,-5.6],.4,.34,6,0xffffff,.25).tube([0,0,-1.2],[0,0,-2],.4,.4,6,0x2b2636).tube([0,0,-2.6],[0,0,-3],.36,.36,6,0x2b2636));
  one('plate',b=>b.box(0,0,0,.22,1,2.8,0xb8bfd0).box(.02,0,0,.3,.25,2.4,0x5c6276).box(0,0,-1.1,.32,.8,.2,0xffc41f).box(0,0,1.1,.32,.8,.2,0xffc41f));
  one('rack',b=>{b.box(0,0,0,1.1,.8,2.4,0x4c4a5c);for(const x of[-.25,.25])for(const y of[-.18,.18])b.box(x,y,-1.25,.3,.28,.2,0xff4d3d,.6)});
  // ---- the lion man's fighter: four wings in an X, a gun on every tip, a lion's mouth painted down each side of the nose
  one('ship_lion',b=>{
    const O=0xe8591a,O2=0xa83210,CR=0xf7e6c0,CD=0xd9c294,DK=0x2a2436,ST=0x6a6678,BL=0x17131f,RD=0x7a1020,PK=0xe8566a,W=0xffffff;
    // nose, middle and tail; the nose sides are flat so the paint sits on them
    b.loft(-11,[0,-.1,.9,1.3],-10,[0,-.05,1.5,1.9],[BL,CR,CR,CR,O,CD]).loft(-10,[0,-.05,1.5,1.9],-3.4,[0,.1,2.5,2.7],[CR,CR,CR,CR,O,CD]).loft(-3.4,[0,.1,2.5,2.7],1.4,[0,.15,2.9,2.7],[O,O,O,O,O,DK]).loft(1.4,[0,.15,2.9,2.7],6,[0,.15,2.2,2.2],[O,DK,O2,O2,O,DK]);
    b.loft(-9.9,[0,.93,.5,.1],-3.4,[0,1.5,.9,.12],BL);b.box(0,1.62,3.6,.9,.5,3.6,DK);for(let i=0;i<4;i++)b.box(0,1.9,2.4+i*.8,.7,.12,.4,ST);
    for(const s of[-1,1]){
      // p puts a flat shape on the side of the nose: each point is [z,y]
      const hw=z=>.75+(z+10)/6.6*.5,p=(q,c,o,e=0)=>{const v=q.map(([z,y])=>[s*(hw(z)+o),y,z]);for(let i=1;i<v.length-1;i++)b.tri(v[0],v[i],v[i+1],c,e,[0,0,(v[0][2]+v[i][2])/2])};
      // mane, in strokes, behind the jaw
      for(let i=0;i<7;i++){const y=1.32-i*.38,z=-5.1+Math.abs(i-3)*.12;p([[z,y+.06],[z,y-.34],[z+1.75-(i%2)*.55,y-.16+(3-i)*.03]],i%2?O2:O,.02)}
      // mouth: black lips, red inside, pink tongue, teeth
      for(let i=0;i<5;i++){const z=-9.85+i*1,T=[.42,.5,.44,.5,.86][i],U=[.5,.44,.5,.86,1.02][i],L=[-.5,-.85,-1,-.92,-.5][i],K=[-.85,-1,-.92,-.5,.35][i];p([[z,T],[z+1,U],[z+1,K],[z,L]],BL,.03)}
      p([[-9.65,.28],[-8.8,.33],[-7.8,.28],[-6.9,.34],[-5.9,.68],[-5.1,.82],[-5.9,-.35],[-6.9,-.76],[-7.8,-.84],[-8.8,-.7],[-9.6,-.38]],RD,.045,.25);
      p([[-9,-.56],[-8,-.3],[-6.9,-.2],[-6,-.22],[-6.9,-.7],[-7.8,-.78]],PK,.055,.3);
      for(const[z,w,h,y]of[[-9.2,.62,1.12,.31],[-8.5,.26,.3,.33],[-8.05,.3,.4,.3],[-7.55,.3,.42,.3],[-7.05,.3,.46,.34],[-6.5,.32,.5,.48],[-5.95,.3,.42,.66]])p([[z-w/2,y],[z+w/2,y],[z,y-h]],W,.07,.45);
      for(const[z,w,h,y]of[[-8.72,.5,.95,-.7],[-8.1,.3,.36,-.8],[-7.65,.3,.36,-.84],[-7.1,.3,.36,-.79],[-6.55,.3,.34,-.64]])p([[z-w/2,y],[z+w/2,y],[z,y+h]],W,.07,.45);
      p([[-10.05,.78],[-9.25,.86],[-9.45,.5],[-9.95,.34]],BL,.06);                                   // nose
      for(const[y,r]of[[.62,.5],[.78,.16],[.9,-.14]])p([[-8.7,y],[-8.6,y+.09],[-5.7,y+.34-r*.5],[-5.7,y+.27-r*.5]],W,.075,.35); // whiskers
      for(const[z,y]of[[-8.9,.68],[-8.3,.74],[-7.7,.7]])p([[z-.09,y-.07],[z+.09,y-.07],[z+.09,y+.07],[z-.09,y+.07]],BL,.03);
      // wings swept back, upper and lower, split at the trailing edge; an engine at each root
      for(const u of[-1,1]){const y=q=>.15+u*q;
        b.plate([s*1.3,y(.55),-.6],[s*1.3,y(.55),5.2],[s*4.6,y(2.1),5.6],[s*4.6,y(2.1),1.5],.34,CR,DK).plate([s*4.6,y(2.1),1.5],[s*4.6,y(2.1),5.6],[s*7.5,y(3.45),5.8],[s*7.5,y(3.45),3.2],.28,O,DK);
        b.plate([s*2.9,y(1.3),.55],[s*2.9,y(1.3),5.35],[s*3.5,y(1.58),5.45],[s*3.5,y(1.58),.95],.42,O2,DK);
        b.tube([s*1.95,y(1.35),-.2],[s*1.95,y(1.35),5.6],.8,.72,10,[CR,CD],0,BL).tube([s*1.95,y(1.35),-.5],[s*1.95,y(1.35),.1],.92,.9,10,O,0,BL).tube([s*1.95,y(1.35),5.6],[s*1.95,y(1.35),6.5],.88,.7,10,DK,0,0xffb347,1);
        b.tube([s*7.5,y(3.45),.6],[s*7.5,y(3.45),6.2],.34,.3,7,DK).tube([s*7.5,y(3.45),2],[s*7.5,y(3.45),2.9],.42,.42,7,O)}
    }
    // cockpit
    b.loft(-3.6,[0,1.45,1.5,.2],-1.7,[0,1.95,1.7,1.2],[0x7fd6e8,DK,0x4aa9c4,0x4aa9c4,0x9be6f2,DK]).box(0,1.9,1.35,1.7,1.5,.5,DK);for(const s of[-1,1])b.tube([s*.85,1.5,-1.7],[s*.85,1.5,1.2],.16,.16,5,DK);
  });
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
  // ---- the panda's heavy lifter: one small cockpit slung between two giant thrusters. White, black and one red
  one('ship_panda',b=>{
    const W=0xf2efe8,W2=0xcfcbc6,K=0x25212b,K2=0x3b3644,R=0xd8283a;
    // cockpit pod
    b.loft(-6.2,[0,-.35,1,.6],-4.6,[0,-.15,2.2,1.5],[K,W,W,W,W,K]).loft(-4.6,[0,-.15,2.2,1.5],-.4,[0,0,3,2.2],[W,W,W,W,W,K]).loft(-.4,[0,0,3,2.2],3,[0,.05,2.6,2.2],[W,K,W2,W2,W,K]).loft(3,[0,.05,2.6,2.2],4.8,[0,.1,1.5,1.3],[W,K,K,K,K2,K]);
    b.loft(-3.6,[0,.85,1.7,.2],-2,[0,1.45,1.9,1.1],[0x9fc4d6,K,0x5b7f96,0x5b7f96,0xbfe0ec,K]).loft(.2,[0,1.45,2,1.4],3.6,[0,1.2,1.1,.5],[K,K,W,W,W,W]).box(0,1.3,-5.1,0,0,0,K);for(const s of[-1,1])b.tube([s*.95,1.2,-2],[s*.95,1.2,.3],.17,.17,5,K).box(s*1.3,.15,-3.2,.5,.3,2.6,R);
    // thrusters, far bigger than the ship they carry
    for(const s of[-1,1]){const x=s*4.5;
      b.loft(-1,[s*2.1,.1,2.4,.9],2.6,[s*2.1,.1,2.4,1],[W,W,K,K,W,K]).tube([s*1.2,-.6,2],[x,-1,2.4],.3,.3,6,K2);
      b.tube([x,0,-4.6],[x,0,-3.4],1.75,2.15,14,K,0,0x0f0d14).tube([x,0,-5.3],[x,0,-4.5],.05,.75,8,R).tube([x,0,-3.4],[x,0,2.2],2.15,2.3,14,W,0,K).tube([x,0,-2.3],[x,0,-1.7],2.27,2.29,14,R).tube([x,0,1.1],[x,0,1.5],2.36,2.37,14,K);
      b.tube([x,0,2.2],[x,0,4.4],2.05,1.9,14,[K,K2]).tube([x,0,4.4],[x,0,6.6],1.85,2.45,14,[K2,K],0,0xffa040,1);
      for(let i=0;i<8;i++){const a=i/8*TAU+.39,c=Math.cos(a),q=Math.sin(a);b.tube([x+c*2.1,q*2.1,2.3],[x+c*2.05,q*2.05,5.2],.16,.16,4,W2)}
      b.plate([x,2.1,-.8],[x,2.2,2],[x+s*.5,4,3.6],[x+s*.5,4,2.2],.26,W,K).plate([x+s*.42,3.55,1.95],[x+s*.42,3.6,3.2],[x+s*.5,4,3.6],[x+s*.5,4,2.2],.32,R,K)}
  });
  one('driver_panda',b=>{b.ball(0,1.15,-.5,[.8,.7,.6],1,0x2b2430);b.ball(0,2.05,-.7,.66,1,0xfaf5ec);for(const s of[-1,1])b.ball(s*.5,2.56,-.55,.26,1,0x2b2430).ball(s*.25,2.1,-1.24,[.19,.23,.12],1,0x2b2430);b.box(0,2.42,-.7,1.18,.2,1.1,0xd8283a)});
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
