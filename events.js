const catSound=new Audio('media/purr.mp3');
let drama=null,crew,crewFrame;
function stopPurr(){
 if(!catSound.paused){catSound.pause();player.volume=volume}
}
function purr(){
 if(!state.sound)return;
 catSound.currentTime=0;player.volume=volume*.23;
 catSound.onended=()=>player.volume=volume;
 catSound.play().catch(()=>{if(catSound.paused)player.volume=volume})
}
function showLoot(){
 $('loot').innerHTML=zone()==='store'&&total()?'<div>'+cart.map((n,i)=>n?icon(foods[i][1]):'').join('')+'</div><b>'+total()+coin+'</b>':''
}
function qrButton(){
 const b=document.createElement('button');b.id='qrButton';
 b.innerHTML='<span>▦</span> QR-код для выдачи <b>›</b>';
 b.onclick=()=>go('code');apps.append(b)
}
function orderRef(){return 'AVITO-'+state.orders.map(i=>String(i).padStart(2,'0')).join('')+'-'+(state.collected||0)}
function showCode(){
 if(!state.orders.length)return go('avito');
 const ref=orderRef(),qr=qrcode(0,'M');
 qr.addData(ref);qr.make();
 const here=zone()==='pvz';
 apps.innerHTML='<div class="codeCard"><b>Заказ в ПВЗ</b>'+qr.createSvgTag(6,24)+'<strong>'+ref+'</strong><p>'+state.orders.map(i=>gear[i].name).join('<br>')+'</p></div><button id="present">'+(here?'Показать QR-код':'Пройти в ПВЗ')+'</button>';
 $('present').onclick=()=>{
  if(!here)return travel('pvz');
  if(zone()!=='pvz'||orderRef()!==ref||!state.orders.length||drama)return;
  closePhone();handoff(ref,qr.createSvgTag(4,16))
 }
}
function createCrew(){
 const T=THREE,canvas=$('crew'),r=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 r.setPixelRatio(Math.min(1.7,devicePixelRatio));
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,6000);
 camera.position.z=2500;
 scene.add(new T.HemisphereLight(0xfff9f4,0xffdbed,1.73));
 const key=new T.DirectionalLight(0xffe3ce,2.38);key.position.set(-5,7,5);scene.add(key);
 const rim=new T.DirectionalLight(0xffdfae,3.8);rim.position.set(6,4,-4);scene.add(rim);
 const kit=makeCastKit(T),people={};
 function show(kind,x,feet,height,angle,t,run=0,reach=0,talk=false,offer=0){
  const actor=people[kind]??=kit.character(scene,kind);
  actor.g.visible=true;actor.g.position.set(x,-feet,0);actor.g.scale.setScalar(height/6.1);
  actor.g.rotation.y=angle;actor.pose(t,run,reach,talk,offer);
  return actor
 }
 return function draw(now){
  const {width:w,height:h,left,top}=canvas.getBoundingClientRect();
  if(!w||!h)return;
  if(canvas.width!==Math.floor(w*r.getPixelRatio())||canvas.height!==Math.floor(h*r.getPixelRatio())){
   r.setSize(w,h,false);Object.assign(camera,{left:0,right:w,top:0,bottom:-h});camera.updateProjectionMatrix()
  }
  Object.values(people).forEach(p=>p.g.visible=false);
  const t=now/1000,d=drama,narrow=w<h,loc=zone(),s=Math.min(h,w*1.14);
  if(loc==='pvz'){
   const clerk=show('clerk',w*.711,h*.47+s*.239,s*.514,-.24,t,0,0,false,d?.give||0);
   clerk.h.rotation.y=-.09+.057*Math.sin(t*1.4)
  }
  if(loc==='store'){
   const seller=show('cashier',w*.722,h*.509+s*.208,s*.515,-.27,t,0,0,!!d,Math.max(0,Math.sin(t*1.8))*.21);
   seller.h.rotation.y=.097*Math.sin(t)
  }
  if((d&&d.who==='dad')||loc==='store'){
   const dad=loc==='kitchen',mat=$('stage').getBoundingClientRect(),hero=mat.left-left+mat.width*.5;
   const height=Math.min(mat.height*1.22,w*.91,h*.677);
   const feet=mat.bottom-top-mat.height*.042;
   const start=dad?-.22*w:.17*w,arrive=hero-height*.395;
   const amount=d?.approach||0,px=start+(arrive-start)*amount;
   const actor=show(dad?'dad':'guard',px,feet,height,(d?.run||0)*.62+.26,t,d?.run||0,d?.strike||0,d?.speaking||false);
   actor.h.rotation.y=d?.speaking ? .41 : .16;
   if(d?.strike){
    const arm=actor.arms[1];
    arm.shoulder.rotation.z=.19+d.strike*(1.83+d.lift*.84);
    arm.shoulder.rotation.x=-.14;arm.elbow.rotation.z=(.25-d.lift*.34)*d.strike;
    arm.elbow.rotation.x=-.14;arm.palm.rotation.z=-d.strike*.25
   }
  }
  r.render(scene,camera)
 }
}
function placeCrew(place){
 cancelAnimationFrame(crewFrame);showLoot();
 const here=place==='store'||place==='pvz'||(place==='kitchen'&&drama);
 $('crew').hidden=!here;
 $('receipt').textContent=place==='pvz'?(state.orders.length?'Покажи QR-код из Авито':'Закажи одежду в Авито'):'';
 if(!here)return;
 try{crew??=createCrew()}catch{room.classList.add('simpleCrew');return}
 function render(now){crew(now);crewFrame=requestAnimationFrame(render)}
 render(performance.now())
}
function beginEvent(who){
 stopPurr();stopVoice();
 const d=drama={who,approach:0,run:0,strike:0,lift:0,give:0};
 room.dataset.event=who;room.inert=true;player.volume=volume*.15;
 $('bubble').textContent='';$('flash').textContent='';
 placeCrew(zone());
 return d
}
function endEvent(d){
 if(drama!==d)return;
 d.clip?.pause();drama=null;room.inert=false;delete room.dataset.event;
 player.volume=volume;$('bubble').textContent='';$('flash').textContent='';
 $('crate').replaceChildren();$('crate').className='';$('loot').style.cssText='';
 placeCrew(zone())
}
const pauseScene=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function tween(ms,fn){
 return new Promise(resolve=>{
  const start=performance.now();
  function tick(now){const u=Math.max(0,Math.min(1,(now-start)/ms));fn(u);if(u<1)requestAnimationFrame(tick);else resolve()}
  requestAnimationFrame(tick)
 })
}
function clipLine(d,path,time){
 if(!state.sound)return pauseScene(time);
 return new Promise(resolve=>{
  const a=d.clip=new Audio(path);let timer;
  function done(){clearTimeout(timer);a.pause();resolve()}
  timer=setTimeout(done,time+3200);a.onended=done;
  a.play().catch(()=>{clearTimeout(timer);timer=setTimeout(done,time)})
 })
}
function burst(text){
 $('flash').textContent=text;
 $('flash').animate([{scale:'.12',opacity:0},{scale:'1.22',opacity:1,offset:.21},{scale:'1',opacity:1,offset:.68},{scale:'.9',opacity:0}],{duration:790,fill:'forwards'})
}
async function scene(who){
 if(drama)return;
 const dad=who==='dad',d=beginEvent(who),cost=dad?12:8;
 try{
  if(dad){
   $('line').textContent=emptyLine;model.speak(1900);model.act('wave');
   await clipLine(d,voiceLines[emptyLine],2050);
   room.classList.add('hallOpen');$('line').textContent='Ой…';pop(180)
  }else{
   $('line').textContent='Я только на минутку…';
   $('loot').animate([{scale:1},{scale:1.28},{scale:1}],{duration:380});
   $('bubble').textContent='Стой!';await pauseScene(320)
  }
  await tween(dad?1140:650,u=>{d.approach=u*(2-u);d.run=Math.min(1,(1-u)*5)});
  d.speaking=true;
  $('bubble').textContent=dad?'Ты ахуел блять матюкаться?!':'УБЬЮ ПИДОРАСА!!';
  await clipLine(d,dad?'media/dad.mp3':'media/guard.wav',2070);
  d.speaking=false;
  await tween(460,u=>{d.strike=u;d.lift=u});
  await tween(190,u=>{d.lift=1-u*u});
  model.act('flinch');slapSound();burst('БАЦ!');
  state.joy=Math.max(0,state.joy-cost);stats();
  if(!dad){cart.fill(0);$('loot').animate([{transform:'translate(0,0)'},{transform:'translate(-22vw,-15vh) rotate(-35deg)',opacity:0}],{duration:490,fill:'forwards'})}
  $('line').textContent='Ай!';$('bubble').textContent=dad?'Без мата!':'Сначала на кассу!';
  await tween(400,u=>d.strike=1-u);
  await pauseScene(370);burst('−'+cost+'% настроения');
  await tween(960,u=>{d.approach=1-u*u;d.run=dad?Math.sin(u*Math.PI):0});
  $('line').textContent=dad?'Пора за продуктами…':'Ладно, без покупок.'
 }finally{
  room.classList.remove('hallOpen');endEvent(d);
  if(!dad){$('loot').getAnimations().forEach(a=>a.cancel());updateCart();travel('yard');$('line').textContent='Товары забрали…'}
 }
}
async function handoff(ref,svg){
 const d=beginEvent('parcel');
 try{
  const c=$('crate');c.className='scanCode';c.innerHTML=svg;
  $('receipt').textContent='Сканирую…';$('line').textContent='Вот мой код!';
  await tween(1020,u=>{d.give=u});
  if(ref!==orderRef()||zone()!=='pvz'||!state.orders.length)return;
  pop(950);$('receipt').textContent='Всё верно. Держи!';c.className='parcel';c.innerHTML='<i></i><b>Авито</b>';
  await tween(970,u=>{c.style.setProperty('--pos',(67-34*u)+'%');c.style.setProperty('--rise',(-Math.sin(u*Math.PI)*10+u*12)+'vh');d.give=1-u});
  state.owned=[...new Set([...state.owned,...state.orders])];state.orders=[];state.collected=(state.collected||0)+1;
  stats();pop(720);$('line').textContent='Спасибо!';await pauseScene(480)
 }finally{
  $('crate').style.cssText='';endEvent(d)
 }
 closet()
}
