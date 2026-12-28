// Shared articulated characters. One unit is about one sixth of a standing figure.
function makeCastKit(T){
 const V=(...a)=>new T.Vector3(...a),sphere=new T.SphereGeometry(1,24,17),matCache=new Map();
 function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 function material(c){
  if(c.isMaterial)return c;
  if(!matCache.has(c))matCache.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));
  return matCache.get(c)
 }
 function put(p,geo,c,x=0,y=0,z=0){const m=new T.Mesh(geo,material(c));p.add(m);m.position.set(x,y,z);return m}
 function oval(p,c,x,y,z,w,h,d,angle=0){const m=put(p,sphere,c,x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;return m}
 function box(p,c,x,y,z,w,h,d){return put(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
 function pipe(p,c,points,r){return put(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),18,r,7,false),c)}
 function ring(p,c,x,y,z,r,w){return put(p,new T.TorusGeometry(r,w,9,28),c,x,y,z)}
 function shape(p,c,rows){
  const coords=[],idx=[],N=36;
  rows.forEach(([y,w,d,z=0],j)=>{for(let i=0;i<N;i++){
   const k=j*N+i,l=j*N+(i+1)%N,a=i*Math.PI*2/N;
   coords.push(w*Math.sin(a),y,z+d*Math.cos(a));if(j)idx.push(k-N,l-N,k,k,l-N,l)
  }});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(idx);geo.computeVertexNormals();return put(p,geo,c)
 }
 function link(o,a,b,r){
  const dir=b.clone().sub(a);o.position.copy(a).lerp(b,.5);
  o.scale.set(r,dir.length()/2+r*.46,r);o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
 }
 const gold=new T.MeshStandardMaterial({color:0xffc241,metalness:.43,roughness:.3}),silver=0xd6e0ed,ink=0x191426;
 function character(parent,kind){
  const dad=kind==='dad',cop=kind==='guard',alt=kind==='clerk',cash=kind==='cashier',female=alt||cash;
  const skin=dad?0xd19672:cop?0xf2b38b:alt?0xffd0b1:0xf8bb8f;
  const hair=dad?0x201820:alt?0xf6d391:cop?0x553836:0x8c412b;
  const suit=dad?0x1e1e28:cop?0x25325a:alt?0x262039:0x2a9067;
  const g=group(parent),body=group(g,0,1.98,0),h=group(body,0,2.67,.02);
  const waist=dad?.69:cop?.82:.61,shoulders=dad?.99:cop?.89:.71;
  const eyes=[],arms=[],legs=[];
  // Contoured tunic, neck, shoulder seams and belt.
  shape(body,suit,[[-.16,0,0],[-.14,waist,.46],[.13,waist+.04,.47],[.46,waist,.45],[1,shoulders,.53],[1.33,shoulders-.02,.47],[1.5,.51,.37],[1.55,.29,.26]]);
  oval(body,skin,0,1.55,0,.32,.48,.31);
  oval(body,ink,0,-.04,0,waist,.39,.45);
  if(dad){
   for(const s of [-1,1]){
    oval(body,suit,s*.428,1.06,.29,.51,.345,.298,s*.06);
    pipe(body,0x535260,[[s*.31,1.5,.29],[s*.48,1.32,.48],[s*.68,1.28,.48]],.029)
   }
   pipe(body,gold,[[-.38,1.51,.35],[-.3,1.16,.65],[0,.91,.68],[.3,1.16,.65],[.38,1.51,.35]],.04);
   ring(body,gold,0,.83,.68,.095,.03);box(body,gold,0,.825,.69,.07,.07,.035)
  }else if(cop){
   box(body,ink,0,.09,.455,1.41,.15,.07);box(body,silver,0,.09,.51,.33,.16,.05);
   box(body,ink,0,1,.54,.135,.8,.034);box(body,0x13182c,-.4,.86,.46,.44,.33,.1);
   box(body,0x13182c,.39,.95,.46,.32,.53,.18);box(body,ink,.49,1.36,.5,.065,.42,.055);
   for(let i=0;i<3;i++)box(body,silver,.39,.88+i*.08,.56,.21,.023,.02);
   oval(body,gold,-.43,1.14,.55,.13,.16,.035)
  }else{
   if(cash){box(body,0xe53e58,0,.65,.496,1.02,1.34,.08);for(let s of [-1,1])box(body,0xe53e58,s*.39,1.36,.41,.13,.38,.085)}
   else{
    oval(body,ink,0,1.49,-.13,.77,.24,.56);
    for(let s of [-1,1])pipe(body,silver,[[s*.28,1.47,.43],[s*.245,1.24,.527],[s*.245,.91,.56]],.024);
    pipe(body,silver,[[-.32,1.44,.45],[0,1.14,.57],[.32,1.44,.45]],.02);
    ring(body,silver,0,1.1,.59,.065,.015)
   }
   box(body,0xfffcf8,.3,.85,.568,.4,.26,.04);
   box(body,cash?0x18a472:0x7652fc,.3,.91,.596,.34,.062,.015);box(body,0x55516c,.3,.81,.596,.22,.03,.015)
  }
  // Face, eyes and eyelids.
  oval(h,skin,0,0,0,1.065,1.13,1.006);
  oval(h,skin,0,-.28,.2,.947,.823,.83);
  for(const s of [-1,1]){
   oval(h,skin,s*1.019,-.14,.016,.203,.273,.191);
   oval(h,0xc97965,s*1.103,-.147,.174,.071,.135,.043);
   if(dad||alt)ring(h,alt?silver:gold,s*1.113,-.359,.167,.081,.024);
   const eye=group(h,s*.425,-.075,.928);eyes.push(eye);eye.rotation.y=s*.37;
   oval(eye,0xfff6e8,0,0,0,.236,female?.245:.195,.094);
   oval(eye,alt?0x526d7d:0x4c302c,-s*.01,0,.043,.157,female?.224:.185,.1);
   oval(eye,ink,-s*.01,.01,.101,.117,.156,.067);
   oval(eye,0xffffff,-.051,.083,.162,.042,.049,.015);
   pipe(eye,ink,[[-s*.21,.086,.036],[0,female?.232:.16,.075],[s*.184,.14,.045],[s*(female?.316:.236),female?.207:.075,.019]],female?.034:.02);
   const brow=group(h,s*.435,.256,.905);brow.rotation.y=s*.4;
   pipe(brow,alt?0x976441:hair,[[-s*.24,cop?-.08:0,0],[s*.06,.097,.04],[s*.247,.05,.009]],female?.033:.067);
   if(female){
    oval(h,0xf29186,s*.66,-.317,.765,.172,.074,.038).rotation.y=s*.62;
    if(alt)for(let k=0;k<6;k++){
     const x=.305+.055*k,y=-.294-.082*(k%2);
     oval(h,0xb36a51,s*x,y,.207+.83*Math.sqrt(1-(x/.947)**2-((y+.28)/.823)**2),.016,.016,.018)
    }
   }
  }
  oval(h,skin,0,-.284,1,.122,.102,.127);
  if(alt)ring(h,silver,0,-.366,1.108,.066,.015);
  if(dad||cop){
   if(dad){
    shape(h,hair,[[-1.28,0,0,.14],[-1.16,.55,.56,.14],[-.95,.813,.731,.14],[-.695,.94,.879,.11],[-.522,.818,.826,.094]]);
    for(let s of [-1,1]){
     oval(h,hair,s*.823,-.458,.504,.18,.51,.146,-s*.38);
     oval(h,hair,s*.56,-.712,.813,.315,.27,.112,s*.33)
    }
   }
   for(let s of [-1,1])oval(h,hair,s*.18,-.483,1.013,.248,cop?.126:.09,.057,-s*.255)
  }
  const lip=group(h,0,-.619,1.012);
  const smile=pipe(lip,alt?0xb35661:0x743c3b,[[-.196,.036,0],[0,cop?.079:-.012,.024],[.196,.036,0]],.03);
  const mouth=oval(lip,0x522737,0,0,.02,.162,.11,.056);
  if(alt)for(let s of [-1,1])oval(lip,silver,s*.135,-.054,.058,.025,.025,.024);
  if(dad){
   oval(h,hair,0,.673,-.116,1.09,.61,1.02);
   for(let s of [-1,1])oval(h,hair,s*.92,.368,.035,.15,.544,.58,-s*.18);
   shape(h,hair,[[.645,.914,.838],[.7,.978,.891],[.98,.883,.769],[1.156,.561,.541],[1.24,0,0]]);
  }else if(cop){
   oval(h,suit,0,.753,-.03,1.16,.667,1.108);
   oval(h,0x121934,0,.57,.843,1.121,.099,.694);
   box(h,gold,0,.88,1.021,.39,.29,.069);box(h,suit,0,.88,1.064,.19,.133,.044)
  }else{
   oval(h,hair,0,.08,-.43,1.156,1.264,.969);
   oval(h,hair,0,.722,-.048,1.151,.65,1.016);
   if(cash)oval(h,hair,.057,1.22,-.374,.573,.549,.546);
   for(let s of [-1,1]){
    oval(h,hair,s*1.01,alt?-.303:.21,-.202,.3,alt?1.27:.741,.566,.06*s);
    oval(h,hair,s*.904,.069,.487,.177,alt?1.185:.675,.237,.128*s);
    if(alt)oval(h,0xffdfae,s*.972,-.065,.613,.077,1.12,.13,.127*s)
   }
   for(let j=-4;j<=4;j++){
    const u=j/4;
    oval(h,j%2?hair:alt?0xffdfac:0xa44b32,u*.193*4,.754+.057*Math.cos(j),.791-u*u*.347,.213,alt?.49:.446,.205,alt?u*.135:.65)
   }
  }
  const shadow=oval(g,0x181028,0,.013,0,1.03,.024,.497);
  shadow.material=new T.MeshBasicMaterial({color:0x221230,transparent:true,opacity:.27,depthWrite:false});
  for(const s of [-1,1]){
   const hip=group(g,s*.36,1.92),knee=group(hip,0,-.89);
   oval(hip,ink,0,-.387,0,.332,.679,.325);
   oval(knee,ink,0,-.379,0,.268,.61,.283);
   oval(knee,cop?ink:0xe9e9f4,0,-.838,.126,.305,.19,.472);
   oval(knee,0x484055,0,-.967,.124,.301,.08,.473);legs.push({s,hip,knee});
   const shoulder=group(body,s*(shoulders-.093),1.277,0),elbow=group(shoulder,0,-.825),palm=group(elbow,0,-.788);
   oval(shoulder,suit,0,-.143,0,dad?.356:.282,dad?.365:.417,.33);
   oval(shoulder,dad?skin:suit,0,-.519,0,dad?.286:.234,.496,.24);
   oval(elbow,alt?suit:skin,0,-.312,0,dad?.237:.197,.514,.194);
   oval(palm,skin,0,-.074,.023,.198,.256,.187);
   oval(palm,skin,-s*.14,-.041,.146,.094,.154,.086,-s*.31);
   if(dad){
    for(let j=0;j<4;j++)pipe(elbow,0x46404a,[[-.147,-.131-j*.095,.118],[0,-.216-j*.1,.201],[.16,-.134-j*.096,.119]],.026);
    oval(elbow,s===1?gold:ink,0,-.598,0,.213,.086,.19)
   }
   if(cop)box(shoulder,gold,0,-.187,.316,.242,.085,.033);
   arms.push({s,shoulder,elbow,palm})
  }
  function pose(t,run=0,reach=0,talk=false,offer=0){
   const beat=t*13,breath=Math.sin(2.45*t);
   body.position.y=1.98+.021*breath+run*Math.abs(Math.sin(beat))*.175;
   h.rotation.z=.036*Math.sin(t*1.9)-reach*.1;h.rotation.x=.022*breath+run*.12+offer*.17;
   body.rotation.x=run*.16;body.rotation.y=.048*Math.sin(t)+reach*.36;
   const blink=Math.min(1,.05+Math.abs((t+(cop?1:0))%3.8-1.6)*12);
   eyes.forEach(e=>e.scale.y=blink);
   mouth.visible=talk;mouth.scale.y=.08+.054*Math.sin(t*23);smile.visible=!talk;
   for(const {hip,knee,s} of legs){
    hip.rotation.z=s*.072;hip.rotation.x=run*(s*.84*Math.sin(beat)-.21);
    knee.rotation.x=run*(.7+s*.64*Math.cos(beat));
   }
   for(const {shoulder,elbow,s} of arms){
    const active=s===1?reach:0;
    shoulder.rotation.z=s*(.17+.026*breath+.19*run+active*1.53-offer*.39);
    shoulder.rotation.x=-.04+run*s*.73*Math.sin(beat)-.46*offer-.44*active;
    elbow.rotation.x=-.17-.89*run-.92*offer-.28*active;
    elbow.rotation.z=s*(.025+active*.115)
   }
  }
  return {g,h,body,arms,legs,eyes,pose,shadow,skin}
 }
 return {character,group,oval,box,pipe,ring,link,put,V,material}
}
