function makeMatvey(canvas) {
const T=THREE, renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.2,2.2,6.42,-.22,.1,80);
camera.position.set(0,1.3,18);camera.lookAt(0,0,0);
function resize(){renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)}
resize();new ResizeObserver(resize).observe(canvas)
const V=(...p)=>new T.Vector3(...p);
function group(parent,x=0,y=0,z=0){let obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj}
const root=group(scene),body=group(root),head=group(body,0,4.63,.02);
const hemi=new T.HemisphereLight(0xfff4ef,0xe9c5ff,1.68);scene.add(hemi);
function lite(c,i,x,y,z){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
lite(0xffe6ca,2.07,-5,7,5);lite(0xffb779,4.3,-4,4,-4);lite(0xb8aaff,2.8,4,2,-3);lite(0xffede0,.56,3,2,6)
const skin=0xffba95,white=0xf5f6ff,shade=0xc6ceee,black=0x242139;
const materials=new Map();
function mat(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}));return materials.get(c)}
function put(p,geo,c,x=0,y=0,z=0){let m=new T.Mesh(geo,mat(c));p.add(m);m.position.set(x,y,z);return m}
const sphere=new T.SphereGeometry(1,36,24);
function oval(p,c,x,y,z,w,h,d,r=0){let m=put(p,sphere,c,x,y,z);m.scale.set(w,h,d);m.rotation.z=r;return m}
function line(p,c,pts,r){let curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)));return put(p,new T.TubeGeometry(curve,18,r,9,false),c)}
// Elliptical sections for fabric, hair and curved facial features.
function shell(p,c,rows,n=40){
 let vs=[],ids=[];
 rows.forEach(([y,w,d,x=0,z=0],j)=>{for(let i=0;i<n;i++){
 let a=i*2*Math.PI/n,k=j*n+i,l=j*n+(i+1)%n;vs.push(x+w*Math.sin(a),y,z+d*Math.cos(a));if(j)ids.push(k-n,l-n,k,k,l-n,l)
 }});
 let geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vs,3));geo.setIndex(ids);geo.computeVertexNormals();return put(p,geo,c)
}
function patch(p,c,poly,thick=.03){
 const shape=new T.Shape();poly.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 return put(p,new T.ExtrudeGeometry(shape,{depth:thick,bevelThickness:.018,bevelSize:.018,bevelSegments:3}),c)
}
const legMat=mat(0x282941),piping=mat(0xeeeefe),stripes=[],sleeves=[],eyes=[],brows=[];
let pant=new T.MeshStandardMaterial({color:0x30324d,roughness:.93});
for(let s of [-1,1]){
 const foot=group(root,s*.36,0,0);foot.rotation.y=s*.18;
 shell(foot,shade,[[.025,.01,.01],[.028,.294,.437,0,.088],[.065,.322,.482,0,.095],[.14,.321,.481,0,.095],[.169,.303,.442,0,.1]]);
 shell(foot,white,[[.135,.3,.45,0,.09],[.206,.315,.46,0,.09],[.265,.308,.44,0,.077],[.32,.293,.386,0,.048],[.405,.264,.307,0,-.013],[.48,.21,.23],[.48,0,0]]);
 oval(foot,black,0,.37,.295,.176,.085,.033).rotation.x=-.58;
 for(let j=0;j<3;j++)line(foot,white,[[-.145,.322+j*.036,.393-j*.052],[0,.346+j*.036,.412-j*.052],[.145,.322+j*.036,.393-j*.052]],.019)
 let leg=group(root,s*.355,0,0);leg.rotation.z=s*.041;
 shell(leg,pant,[[.405,.21,.207],[.43,.235,.234],[.516,.23,.232],[.546,.284,.272],[.62,.307,.283],[.7,.295,.27],[.78,.321,.309],[1.13,.304,.3],[1.19,.321,.31],[1.26,.317,.312],[1.33,.293,.306],[1.68,.343,.337],[1.98,.356,.36],[2.28,.288,.311],[2.32,0,0]]);
 for(let j=0;j<2;j++)stripes.push(line(leg,piping,[[s*(.225-j*.059),.542,.155+j*.053],[s*(.26-j*.061),.78,.173+j*.061],[s*(.254-j*.061),1.2,.18+j*.057],[s*(.28-j*.061),1.72,.19+j*.061],[s*(.277-j*.06),2.02,.214+j*.056]],.018));
}
oval(root,pant,0,2,0,.625,.334,.343);
shell(body,white,[[1.91,.02,.02],[1.943,.586,.404],[1.975,.649,.427],[2.04,.672,.444],[2.22,.638,.432],[2.32,.644,.44],[2.72,.602,.414],[3.145,.643,.415],[3.244,.552,.384],[3.335,.348,.289],[3.36,.1,.1]]);
oval(body,skin,0,3.376,0,.25,.325,.26);
line(body,shade,[[.057,1.972,.433],[.058,2.35,.438],[.058,2.74,.412],[.058,3.234,.387]],.009);
for(let j=0;j<5;j++) oval(body,0xd4dbf0,0,2.093+.252*j,.45-.01*j,.044,.044,.023)
for(let s of [-1,1]){
 let arm=group(body,s*.561,3.093,0);sleeves.push(arm);arm.rotation.z=s*.17;
 shell(arm,white,[[-1.126,.165,.173],[-1.05,.191,.197],[-.94,.204,.2],[-.88,.237,.25],[-.787,.247,.251],[-.75,.217,.217],[-.643,.241,.248],[-.54,.224,.233],[-.12,.226,.237],[0,.19,.207],[.093,.138,.161],[.13,0,0]]);
 shell(arm,shade,[[-1.148,.18,.18],[-1.127,.194,.195],[-.996,.203,.208],[-.979,.18,.187]]);
 oval(arm,skin,0,-1.288,.018,.181,.254,.19);
 oval(arm,skin,-s*.13,-1.253,.13,.09,.15,.089,s*.275);
 let collar=patch(body,0xd3dcf9,[[s*.02,3.17],[s*.226,3.393],[s*.43,3.219],[s*.36,2.97]]);collar.position.z=.851;collar.rotation.y=s*.24;collar.rotation.x=-.115;
}
// Clothing layers follow the same shoulder and arm joints as the shirt.
const uniform=body.children.filter(x=>x!==head&&!sleeves.includes(x)&&x.material!==mat(skin));
const sets=[];
for(const [id,color,src] of [[5,0x191821,prints.jacket],[6,0xfffcf4,prints.tee]]){
 const layer=group(body),arms=[];
 const m=new T.MeshStandardMaterial({roughness:.92,color});
 shell(layer,m,[[1.89,0,0],[1.9,.68,.46],[2.12,.707,.475],[2.7,.69,.47],[3.17,.72,.44],[3.28,.6,.35],[3.38,.25,.25]]);
 if(id===5)shell(layer,m,[[3.25,.4,.375],[3.53,.39,.35],[3.54,.19,.19]]);
 const map=new T.TextureLoader().load(src);
 map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(1,1,24,24),a=geo.attributes.position,uv=geo.attributes.uv;
 for(let j=0;j<a.count;j++){
  const u=uv.getX(j),v=uv.getY(j),x=(u-.5)*(id===5?1.27:1.04);
  a.setXYZ(j,x,1.96+v*1.25,.485*Math.sqrt(1-(x/.716)**2)+.012);
  uv.setXY(j,id===5?.235+u*.53:.20+u*.58,id===5?.085+v*.78:.33+v*.5)
 }
 geo.computeVertexNormals();put(layer,geo,new T.MeshStandardMaterial({map,roughness:.92}));
 for(const joint of sleeves){
  const arm=group(joint);arms.push(arm);
  shell(arm,m,[[id===5?-1.16:-.51,.21,.21],[id===5?-.98:-.45,.253,.25],[-.18,.245,.24],[.05,.21,.22],[.15,.095,.105],[.154,0,0]]);
  if(id===6)oval(arm,skin,0,-.8,0,.165,.53,.17)
 }
 sets.push({id,layer,arms})
}
function outfit(top){
 uniform.forEach(o=>o.visible=!top);
 sleeves.forEach(arm=>arm.children.slice(0,2).forEach(o=>o.visible=!top));
 sets.forEach(s=>{s.layer.visible=s.id===top;s.arms.forEach(a=>a.visible=s.id===top)})
}
outfit(0);
// Face with softly colored cheeks
const faceG=new T.SphereGeometry(1,80,54),pos=faceG.attributes.position,cols=[];
for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
 let flush=Math.exp(-((Math.abs(x)-.54)**2/.047+(y+.266)**2/.015))*Math.max(0,z);
 let c=new T.Color(0xffc19b).lerp(new T.Color(0xef736d),flush*.84).multiplyScalar(1-.24*Math.max(0,y+.045));
 cols.push(c.r,c.g,c.b);pos.setXYZ(i,x*1.117*(1+.11*Math.min(0,y)),y*1.103,z*1.01)
}
faceG.setAttribute('color',new T.Float32BufferAttribute(cols,3));faceG.computeVertexNormals();put(head,faceG,new T.MeshStandardMaterial({vertexColors:true,roughness:.88}));
for(let s of [-1,1]){
 oval(head,skin,s*1.028,-.204,0,.198,.267,.208,-s*.15);
 oval(head,0xe18b77,s*1.087,-.216,.159,.094,.143,.05);
 let eye=group(head,s*.414,-.132,.928);eyes.push(eye);eye.rotation.y=s*.36;eye.rotation.x=.106;
 oval(eye,0xfff3e7,0,0,0,.196,.222,.081);
 oval(eye,0x331d22,-s*.011,.003,.052,.154,.205,.068);
 oval(eye,0x804531,-s*.011,-.038,.079,.13,.156,.051);
 oval(eye,0x21161f,-s*.011,.021,.11,.105,.148,.037);
 oval(eye,0xffffff,-.053,.092,.146,.048,.052,.016);oval(eye,0xffe2b9,.049,-.067,.149,.02,.022,.008);
 line(eye,0x351e24,[[-s*.17,.114,.032],[-s*.082,.198,.048],[s*.069,.208,.051],[s*.166,.142,.036],[s*.201,.043,.005]],.023)
 let brow=group(head,s*.425,.207,.89);brows.push(brow);brow.rotation.y=s*.38;
 line(brow,0x3c2426,[[-s*.191,.019,.027],[0,.07,.037],[s*.166,.027,.018]],.039);
}
oval(head,0xffb18c,0,-.323,.966,.101,.084,.085);
oval(head,0x8a5445,.677,-.443,.65,.017,.017,.015);
let smile=line(head,0x6b322e,[[-.213,-.529,.862],[-.125,-.572,.858],[.008,-.586,.855],[.144,-.564,.858],[.23,-.507,.867]],.023);
let mouth=group(head,0,-.565,.856);mouth.rotation.x=.55;
oval(mouth,0x582733,0,0,0,.197,.128,.03);oval(mouth,0xef7775,0,-.06,.02,.132,.068,.015);
const hairs=[0x2a1921,0x352124,0x3e2725,0x372327,0x442d2b].map(v=>new T.MeshStandardMaterial({color:v,roughness:.58}));
oval(head,hairs[0],0,.092,-.403,1.284,1.255,.91);
oval(head,hairs[1],0,.59,-.085,1.255,.897,1.15);
function lock(i,points,w,d){
 let curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
 let rows=[];for(let j=0;j<=20;j++){let t=j/20,v=curve.getPoint(1-t),f=Math.sin(Math.pow(t,.92)*Math.PI)**.68*(.57+.8*t);rows.push([v.y,Math.max(.001,f*w),Math.max(.001,f*d),v.x,v.z])}
 shell(head,hairs[i],rows,24)
}
for(let s of [-1,1]){
 for(let j=0;j<4;j++)lock([1,0,3,2][j],[[s*.87,.91,-.6+j*.19],[s*1.01,.05,-.65+j*.19],[s*(1.025-.057*j),-.548,-.62+j*.175],[s*(1.31-.148*j),-.654-.12*j,-.5+j*.145]],.29,.243)
 lock(2,[[s*.184,1.398,-.2],[s*1.07,1.02,-.31],[s*1.309,.379,-.16],[s*1.42,.012,-.08]],.2,.41);
 lock(1,[[s*.57,1.294,.112],[s*1.113,.729,.232],[s*1.181,.061,.16],[s*1.248,-.293,.132]],.222,.32);
 lock(3,[[s*.556,1.268,.376],[s*.961,.768,.577],[s*1.014,.042,.442],[s*.949,-.391,.34]],.208,.258);
 lock(2,[[s*.069,1.473,.033],[s*.803,1.054,.592],[s*1.073,.519,.596],[s*1.264,.114,.288]],.253,.263);
 lock(1,[[s*.087,1.43,.251],[s*.66,.995,.863],[s*.829,.426,.834],[s*.902,-.028,.667]],.249,.188)
}
lock(2,[[-.026,1.45,.249],[-.328,.99,.932],[-.607,.471,1.016],[-.747,.034,.802]],.29,.191)
lock(4,[[.07,1.458,.19],[.258,.991,.904],[.543,.536,1.053],[.715,.028,.841]],.293,.185)
lock(3,[[.041,1.442,.225],[-.049,.987,1.005],[-.26,.488,1.107],[-.489,.117,.966]],.27,.155)
lock(1,[[.017,1.463,.16],[.162,.934,1.032],[.258,.495,1.129],[.422,.108,.963]],.225,.148)
lock(2,[[.076,1.349,.61],[.06,1.003,1.093],[-.026,.556,1.181],[-.166,.061,1.024]],.175,.107)
let aimX=0,aimY=0,last=0;
window.addEventListener('pointermove',e=>{aimX=(e.clientX/innerWidth-.5)*.49;aimY=(e.clientY/innerHeight-.5)*.23;last=performance.now()})
let action='',start=0,talkUntil=0,asleep=false,tired=false;
function frame(now){
 requestAnimationFrame(frame);if(document.hidden)return;
 const t=now/1000,d=(now-start)/1000,breath=Math.sin(t*2.7),v=Math.min(1,d/.85),amp=Math.sin(Math.PI*v),looking=now-last<2400;
 const chew=action==='eat'?amp:0, hop=action==='jump'||action==='dance'?amp:0,wave=action==='wave'?amp:0;
 root.position.y=hop*.205;root.rotation.y=Math.sin(t*1.35)*.066+(action==='dance'?v*Math.PI*2:0);
 body.position.y=breath*.017;body.scale.y=1+.003*breath;
 head.rotation.y+=((looking?aimX:Math.sin(t*.94)*.097)-head.rotation.y)*.105;
 head.rotation.x+=((looking?aimY:-.026+breath*.026)+chew*.18*Math.sin(d*17)-head.rotation.x)*.15;
 head.rotation.z=.034*Math.sin(t*1.53)+wave*.125+hop*.092;
 let blink=Math.min(1,Math.abs((t+1.23)%3.76-1.6)*11+.015);
 eyes.forEach((e,i)=>{e.scale.y=blink*(1-.46*chew);brows[i].position.y=.207+wave*.05; sleeves[i].rotation.z=(i?1:-1)*(.175+.018*breath+hop*1.26+(i?wave*(2.1+.24*Math.sin(d*23)):0));sleeves[i].rotation.x=-.064-chew*.61});
 let speaking=now<talkUntil||chew>.05;mouth.visible=speaking;smile.visible=!speaking;mouth.scale.y=.64+.34*Math.sin(t*21);mouth.scale.x=.84+.16*Math.cos(t*14);
 if(action==='flinch'&&d<.72){
  const recoil=Math.sin(Math.min(1,d/.72)*Math.PI)**.63;
  head.rotation.x=.46*recoil;head.rotation.z=-.42*recoil;
  root.position.x=.34*recoil;body.position.y=-.31*recoil;
  eyes.forEach(e=>e.scale.y=.035);sleeves.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.18+1.23*recoil));
  smile.visible=false;mouth.visible=true
 }else root.position.x=0;
 if(asleep){
  body.position.y=.026*Math.sin(t*1.7);
  root.rotation.y=.08;head.rotation.set(.02+.02*Math.sin(t*1.7),.12,-.16);
  eyes.forEach(e=>e.scale.y=.06);
  mouth.visible=false;smile.visible=true
 }else if(tired&&!speaking){
  head.rotation.x+=.014;eyes.forEach(e=>e.scale.y*=.67)
 }
 renderer.render(scene,camera)
}
requestAnimationFrame(frame);
return {rest(s,f){asleep=s;tired=f;if(s){action='';talkUntil=0}},act(a){action=a;start=performance.now()},speak(ms){talkUntil=performance.now()+ms},wear(c,trim,top){outfit(top);pant.color.set(c);stripes.forEach(m=>m.visible=!!trim);if(trim)piping.color.set(trim)}}
}

function flatMatvey(){
 const hero=document.getElementById('hero');
 hero.innerHTML='<svg viewBox="0 0 300 500" style="height:100%" aria-hidden="true"><g stroke="#402735" stroke-width="4" stroke-linejoin="round"><path fill="white" d="M92 443h49v35H79q-6-21 13-35M208 443h-49v35h62q6-21-13-35"/><path id="trousers" d="M97 319h106l7 133h-54l-6-95-6 95H90Z"/><path id="piping" d="M110 336l-6 107m86-107 6 107" stroke-width="6"/><g fill="#ffc7a6"><circle cx="69" cy="331" r="15"/><circle cx="231" cy="331" r="15"/></g><path fill="#f3f5ff" d="M55 315l21-86 54-21h40l54 21 21 86-28 4-17-55 5 69H95l5-69-17 55Z"/><path d="M150 233v98m-31-119-10 34 41-13 41 13-10-34" stroke="#bcc3de" fill="white"/><g fill="#ffc29d"><ellipse cx="150" cy="125" rx="93" ry="92"/><circle cx="61" cy="144" r="14"/><circle cx="239" cy="144" r="14"/></g><path fill="#3c2929" d="M64 156L42 106Q24 77 91 40Q167-15 232 58Q282 84 235 161L214 94L208 127L175 83L166 118L144 90L123 120L116 87L83 123L84 98Z"/><g fill="#2c1e28"><ellipse cx="113" cy="136" rx="12" ry="17"/><ellipse cx="187" cy="136" rx="12" ry="17"/></g><g stroke="none" fill="white"><circle cx="110" cy="130" r="5"/><circle cx="184" cy="130" r="5"/></g><path d="M134 173q16 13 32 0" fill="none" stroke-linecap="round"/><ellipse id="lips" cx="150" cy="178" rx="14" ry="9" fill="#993e45" opacity="0"/></g></svg>';
 const svg=hero.firstChild;svg.animate([{transform:'translateY(0)'},{transform:'translateY(-1%)'},{transform:'translateY(0)'}],{iterations:Infinity,duration:2600});
 return {wear(c,t,top){hero.dataset.top=top;document.getElementById('trousers').setAttribute('fill',c);document.getElementById('piping').setAttribute('stroke',t||c)},speak(ms){const m=document.getElementById('lips');m.getAnimations().forEach(a=>a.cancel());if(ms)m.animate([{opacity:0},{opacity:1},{opacity:0}],{duration:235,iterations:Math.ceil(ms/235)})},act(){svg.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:710})}}
}
