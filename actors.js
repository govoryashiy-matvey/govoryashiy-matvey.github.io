// A shared transparent viewport for the kitchen and the gym.
let actors,engineFrame,patTime=-5000,coach=0,reps=0;
function petCat(){patTime=performance.now()}
function pump(){coach=performance.now()+3600}
function setActor(place){
 cancelAnimationFrame(engineFrame);
 const canvas=$('actors'),cat=place==='kitchen';
 canvas.hidden=!cat&&place!=='gym';
 if(canvas.hidden)return;
 canvas.onclick=()=>menu(cat?'pet':'press');
 try{actors??=createActors(canvas)}catch(error){console.warn(error);
  canvas.style.background='url(media/'+(cat?'musya':'dad')+'.png) center/contain no-repeat';return
 }
 let phase=0,prev=performance.now();
 function frame(t){
  const dt=Math.max(0,Math.min(.1,(t-prev)/1000));prev=t;
  phase+=dt*(t<coach?4.7:2.55);
  if(!cat)$('points').querySelector('[data-go=press]').textContent='Жим лёжа · '+Math.floor(phase/(2*Math.PI));
  actors.draw(cat,t/1000,(t-patTime)/1000,phase);
  engineFrame=requestAnimationFrame(frame)
 }
 frame(prev)
}
function createActors(canvas){
 const T=THREE,r=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 r.setPixelRatio(Math.min(2,devicePixelRatio));
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,80);
 camera.position.set(0,2,12);camera.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xfffaff,0xccaadd,1.9));
 const light=new T.DirectionalLight(0xffead5,2.4);light.position.set(-4,7,5);scene.add(light);
 const V=(...a)=>new T.Vector3(...a),sphere=new T.SphereGeometry(1,28,20),cylinder=new T.CylinderGeometry(1,1,1,24);
 function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 function mesh(p,g,c,x=0,y=0,z=0){
  const o=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c}));p.add(o);o.position.set(x,y,z);return o
 }
 function ball(p,c,x,y,z,w,h,d){
  const o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o
 }
 function rod(o,a,b,w){
  const v=V(...a),u=V(...b);o.position.copy(v).lerp(u,.5);
  o.scale.set(w,u.distanceTo(v),w);o.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return o
 }
 function bar(p,c,a,b,w){return rod(mesh(p,cylinder,c),a,b,w)}
 const grey=0x73717b,dark=0x373741,white=0xfffaf3,rose=0xd88a84;
 const cat=group(scene,0,-1.7),head=group(cat,0,2.42,.15);
 ball(cat,grey,0,1,0,.79,1.05,.72);ball(cat,white,0,1.29,.49,.59,.79,.31);
 for(const s of [-1,1]){
  ball(cat,grey,s*.53,.55,-.05,.44,.55,.57);
  ball(cat,grey,s*.33,.68,.57,.21,.65,.23);ball(cat,white,s*.33,.18,.68,.23,.21,.32);
  for(let i=0;i<3;i++)ball(cat,dark,s*.38,.55+i*.23,.77,.15,.035,.038);
  const ear=mesh(head,new T.ConeGeometry(.42,.93,4),grey,s*.61,.71,-.06);ear.rotation.z=-s*.24;
  const inner=mesh(head,new T.ConeGeometry(.26,.65,4),rose,s*.61,.72,.11);inner.rotation.z=-s*.24;
 }
 ball(head,grey,0,0,0,.98,.85,.82);
 const eyes=[];
 for(const s of [-1,1]){
  const eye=group(head,s*.414,.055,.73);eyes.push(eye);
  ball(eye,0x312f36,0,0,0,.23,.26,.115);ball(eye,0xb6cf7c,0,.004,.046,.202,.221,.112);
  ball(eye,0x171427,0,0,.126,.112,.201,.06);ball(eye,white,-.056,.099,.18,.05,.05,.03);
  ball(head,white,s*.168,-.29,.745,.29,.21,.19);
  for(let i=0;i<3;i++){
   bar(head,white,[s*.3,-.31,.86],[s*1.14,-.38+i*.118,.84],.011);
   ball(head,dark,s*.77,-.2+i*.14,.47,.165,.04,.055).rotation.z=s*.2
  }
 }
 for(let i=-1;i<=1;i++)ball(head,dark,i*.2,.591,.565,.064,.238,.066).rotation.x=-.71;
 ball(head,rose,0,-.196,.943,.13,.084,.085);
 const tail=group(cat,.52,.33,-.36);
 for(let i=0;i<16;i++)ball(tail,i%5<2?dark:grey,i*.093,.16*Math.sin(i/3)+.58*(i/15)**3,0,.15,.142,.14);
 const kit=makeCastKit(T);
 const gym=group(scene,0,-1.96,0);gym.rotation.y=-1.91;
 const iron=0x2d2b40,red=0xc63032,steel=0xc1bdcc;
 const athlete=kit.character(gym,'dad');athlete.shadow.visible=false;
 athlete.g.position.set(0,.15,1.08);athlete.body.rotation.x=-1.47;
 athlete.h.rotation.set(.33,1.02,.12);athlete.h.scale.setScalar(.87);athlete.arms.forEach(a=>a.shoulder.visible=false);
 for(const {hip,knee,s} of athlete.legs){hip.rotation.x=-2.13;hip.rotation.z=.16*s;knee.rotation.x=2.13;knee.scale.y=2.34}
 kit.box(gym,iron,0,1.36,-.55,1.66,.23,4.32);
 kit.box(gym,red,0,1.51,-.55,1.71,.19,4.38);
 kit.box(gym,red,0,1.77,-2.14,1.63,.37,1.14);
 for(let s of [-1,1]){
  const z=s*1.52-.55;kit.box(gym,iron,0,.68,z,.26,1.35,.27);
  kit.box(gym,iron,0,.095,z,2.38,.19,.4);
  kit.box(gym,iron,s*1.3,1.93,-3.04,.18,3.8,.22);
  kit.box(gym,red,s*1.3,3.79,-2.87,.25,.16,.51);
  kit.box(gym,iron,s*1.3,.09,-2.81,.32,.18,1.14)
 }
 const shade=ball(gym,iron,0,0,-.3,2.45,.025,4.65);
 shade.material=new T.MeshBasicMaterial({color:0x160f25,opacity:.36,transparent:true});
 const weight=group(gym,0,0,.26);
 bar(weight,steel,[-3.14,0,0],[3.14,0,0],.083);
 const arms=[];
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const k=1.94+j*.249;
   bar(weight,j===1?red:iron,[s*k,0,0],[s*(k+.23),0,0],.848-j*.045)
  }
  const rim=kit.ring(weight,red,s*2.675,0,0,.614,.045);rim.rotation.y=Math.PI/2;
  bar(weight,steel,[s*2.69,0,0],[s*2.82,0,0],.197);
  ball(weight,athlete.skin,s*1.24,0,0,.226,.217,.227);
  for(let j=0;j<4;j++)ball(weight,athlete.skin,s*(1.1+j*.092),.095,.138,.059,.128,.09);
  arms.push({s,upper:mesh(gym,sphere,athlete.skin),lower:mesh(gym,sphere,athlete.skin),elbow:ball(gym,athlete.skin,0,0,0,.221,.235,.215),
   sleeve:ball(gym,0x211e2c,s*.817,2.24,-.14,.381,.36,.359),band:ball(gym,iron,0,0,0,.22,.11,.21),
   ink:[0,1,2].map(()=>ball(gym,0x41404b,0,0,0,.213,.043,.194))})
 }
 return {draw(isCat,t,pat,phase){
  if(!canvas.clientWidth)return;
  if(r.domElement.width!==Math.floor(canvas.clientWidth*r.getPixelRatio())||r.domElement.height!==Math.floor(canvas.clientHeight*r.getPixelRatio()))r.setSize(canvas.clientWidth,canvas.clientHeight,false);
  cat.visible=isCat;gym.visible=!isCat;
  const h=isCat?2.02:3.27,w=h*canvas.clientWidth/canvas.clientHeight;
  Object.assign(camera,{top:h,bottom:-h,left:-w,right:w});camera.updateProjectionMatrix();
  if(isCat){
   head.rotation.y=.35+.26*Math.sin(t*.92);head.rotation.z=pat<1.6?.24*Math.sin(pat*6):.065*Math.sin(t);
   head.position.y=2.42+.04*Math.sin(t*2.7);tail.rotation.y=.45*Math.sin(t*2);
   eyes.forEach(e=>e.scale.y=pat<1.25?.09:Math.min(1,.07+Math.abs(t%4-2)*12))
  }else{
   camera.position.set(0,6.1,12);camera.lookAt(0,0,0);
   const y=weight.position.y=3.48+.65*Math.cos(phase);
   athlete.h.rotation.x=.39+.037*Math.sin(phase);
   athlete.eyes.forEach(e=>e.scale.y=Math.min(1,.08+Math.abs(t%3.8-1.6)*11));
   for(const a of arms){
    const s=a.s,shoulder=V(s*.816,2.24,-.14),wrist=V(s*1.24,y,weight.position.z);
    const axis=wrist.clone().sub(shoulder),altitude=Math.sqrt(Math.max(0,1.01**2-axis.lengthSq()/4));
    axis.normalize();
    const bend=V(s,0,.63);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    const elbow=shoulder.clone().lerp(wrist,.5).addScaledVector(bend,altitude);
    a.elbow.position.copy(elbow);kit.link(a.upper,shoulder,elbow,.298);kit.link(a.lower,elbow,wrist,.222);
    [a.band,...a.ink].forEach((m,j)=>{m.position.copy(elbow).lerp(wrist,j===0?.8:.2+j*.125);m.quaternion.copy(a.lower.quaternion);m.scale.x=m.scale.z=j?.228:.23})
   }
  }
  if(isCat){camera.position.set(0,2,12);camera.lookAt(0,0,0)}
  r.render(scene,camera)
 }}
}


