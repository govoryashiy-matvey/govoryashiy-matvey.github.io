const face=new Image(),loss=new Audio('media/lose.mp3');
face.src='media/artem.jpg';loss.preload='auto';
function stopLoss(){loss.pause();loss.currentTime=0;player.volume=volume}
loss.onended=loss.onerror=()=>{player.volume=volume};
function gameMenu(){
 show('Мини-игры','<div class="listTitle"><span>Выбери игру</span>'+money()+'</div>'+
 '<button class="pick transfer" data-cmd="catch"><span class="gameArt"><i>СБЕР</i>'+coin+'</span><span>Перевод от мамы<small>Лови монеты картой Лейсика</small><em>20 секунд · Рекорд '+(state.transferBest||0)+'</em></span><b>›</b></button>'+
 '<button class="pick flight" data-cmd="fly"><span class="gameArt"><img src="media/artem.jpg" alt=""></span><span>Артём в полёте<small>Пролетай сквозь ворота</small><em>За ворота +5 · Рекорд '+(state.flightBest||0)+'</em></span><b>›</b></button>')
}
function startGame(type){
 stopLoss();
 const fly=type==='fly',title=fly?'Артём в полёте':'Перевод от мамы';
 show(title,'<div class="listTitle"><span id="timer">'+(fly?'Ворота · 0':'20 с')+'</span><span class="cost"><span id="score">0</span>'+coin+'</span></div><canvas id="arcade" width="840" height="960" aria-label="'+title+'"></canvas><small id="help">'+(fly?'Нажимай на поле или пробел, чтобы взлетать':'Веди карту пальцем, мышью или клавишами ← →')+'</small>');
 const canvas=$('arcade'),c=canvas.getContext('2d'),keys=new Set(),things=[],effects=[];
 c.scale(2,2);
 const sky=c.createLinearGradient(0,0,0,480);
 sky.addColorStop(0,fly?'#151044':'#073a49');sky.addColorStop(.7,fly?'#8431ae':'#157970');sky.addColorStop(1,fly?'#ff8b89':'#41cc84');
 let last=0,raf,elapsed=0,next=0,score=0,num=0,x=210,y=224,vy=0,passed=0,running=false,done=false;
 function box(x,y,w,h,r,fill,stroke,width=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function circle(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function label(s,x,y,size,color='#fff',align='center'){
  c.font='1000 '+size+'px Game, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y)
 }
 function skyline(){
  c.fillStyle=sky;c.fillRect(0,0,420,480);
  for(let j=1;j<=65;j++){
   const u=(j*103+420-(elapsed*13)%420)%420,v=(j*j*5)%416;
   circle(u,v,j%3===0?1.8:1,'#ffffff82')
  }
  if(fly){
   circle(318,310,71,'#ffb990');
   for(let j=0;j<14;j++){
    const u=j*39-(elapsed*26)%39,h=36+(j*47)%87;
    box(u,480-h,36,h,3,'#451b68');
    for(let k=0;k<h-12;k+=17)box(u+8,488-h+k,8,6,1,'#ffb55885')
   }
   box(0,470,420,10,0,'#2c1748');box(0,468,420,3,0,'#f993ff')
  }else{
   for(let j=0;j<11;j++)box(j*42,0,1,480,0,'#ffffff16');
   for(let j=0;j<12;j++)box(0,j*42+elapsed*45%42,420,1,0,'#ffffff16')
  }
 }
 function renderCoin(o){
  const ink=o.bonus?'#7823aa':'#a44b12',fill=o.bonus?'#e79bff':'#ffce32';
  for(let i=1;i<=4;i++)circle(o.x,o.y-i*10,13-i*2,'#fff6af44');
  circle(o.x,o.y+3,20,ink);circle(o.x,o.y,19,fill);circle(o.x,o.y,15,ink);circle(o.x,o.y,13,fill);
  label('+'+o.value,o.x,o.y+5,15,ink)
 }
 function renderCard(){
  box(x-58,406,116,65,11,'#085d4e','#042c3d',3);
  box(x-58,402,116,65,11,'#0fc67c','#b3ffd5',2);
  label('СБЕР',x-47,423,13,'#fff','left');box(x+22,412,23,17,4,'#ffe182');
  label('ЛЕЙСИК',x-47,455,14,'#063b39','left');label('•• 07',x+28,455,13);
  box(13,12,394,67,18,'#f3fffb','#9ef7d0',2);circle(48,45,22,'#17bd67');
  label('✓',48,53,23);label('Сбербанк  •  Мама',82,39,18,'#064033','left');
  label('Лейсик, держи на вкусняшки!',82,60,15,'#21755a','left')
 }
 function gate(o){
  const a=o.y-o.gap,b=o.y+o.gap;
  for(const [top,h,cap] of [[-10,a+10,a-16],[b,490-b,b]]){
   box(o.x-16,top,32,h,4,'#241849','#562e95',3);
   box(o.x-10,top,5,h,2,'#915ae6');box(o.x+7,top,4,h,2,'#6235b0');
   box(o.x-25,cap,50,16,6,'#43eade','#20124b',3);box(o.x-17,cap+3,34,4,2,'white')
  }
 }
 const cut=new Path2D('M230 446 Q148 147 457 143 Q758 118 685 476 L674 642 Q617 830 451 885 Q278 846 240 632Z');
 function head(){
  for(let j=1;j<10;j++)circle(93-j*9,y+Math.sin(elapsed*8-j*.65)*8,13-j,'#7dfaff88');
  c.save();c.translate(99,y);c.rotate(Math.max(-.34,Math.min(.5,vy/650)));
  if(face.naturalWidth){
   c.scale(.088,.077);c.translate(-460,-520);
   c.strokeStyle='#321959';c.lineWidth=116;c.stroke(cut);c.strokeStyle='#fffbda';c.lineWidth=72;c.stroke(cut);
   c.clip(cut);c.drawImage(face,0,0,960,1280)
  }else{circle(0,0,24,'#ed62bc');label('А',0,8,25)}
  c.restore()
 }
 function paint(){
  skyline();things.forEach(fly?gate:renderCoin);
  if(fly)head();else renderCard();
  for(const e of effects)label('+'+e.value,e.x,e.y-70*e.age,25,'#fffd96');
  if(!running){
   box(49,286,322,62,20,'#21153cd9','#ffffff6b');
   label(fly?'Нажми, чтобы взлететь':'Нажми, чтобы начать',210,325,21);
   if(!fly){renderCoin({x:157,y:192,value:3});renderCoin({x:262,y:152,value:8,bonus:true})}
  }
 }
 function limit(v){x=Math.min(360,Math.max(60,v))}
 function pointer(e){
  const rect=canvas.getBoundingClientRect();
  if(!fly)limit((e.clientX-rect.left)*420/rect.width)
 }
 function begin(){
  if(!running){running=true;last=performance.now();raf=requestAnimationFrame(loop)}
  if(fly){vy=-312;pop(375)}
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer(e);begin()};
 canvas.onpointermove=e=>{pointer(e);if(!running)paint()};
 function keydown(e){
  if(!(fly?['Space','ArrowUp','KeyW']:['ArrowLeft','ArrowRight','KeyA','KeyD','Space']).includes(e.code))return;
  e.preventDefault();if(!e.repeat){keys.add(e.code);begin()}
 }
 function keyup(e){keys.delete(e.code)}
 function clearKeys(){keys.clear()}
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',clearKeys);
 function finish(open){
  if(done)return;done=true;
  cancelAnimationFrame(raf);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',clearKeys);
  canvas.onpointerdown=canvas.onpointermove=null;activeRound=null;
  const best=fly?'flightBest':'transferBest',points=fly?passed:score;
  if(running)useEnergy(Math.min(6,Math.ceil(elapsed/4)));
  state.cash+=score;state[best]=Math.max(points,state[best]||0);cheer(Math.min(score,20));
  if(!open)return;
  if(fly&&state.sound){player.volume=volume*.12;loss.play().catch(()=>{player.volume=volume})}
  else if(!fly)pop(740);
  show(fly?'Полёт окончен!':'Перевод получен!','<div class="feature">'+coin+'</div><h3>+'+coins(score)+'</h3><p>'+(fly?'Пройдено ворот — '+passed:'На счету — '+coins(state.cash))+'</p><p class="best">Рекорд — '+state[best]+'</p><div class="bar">'+btn('Ещё раз',type)+btn('Мини-игры','play','purple')+'</div>')
 }
 function point(value,x,y){
  score+=value;$('score').textContent=score;effects.push({x,y,value,age:0});pop(value===8?850:565)
 }
 function loop(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;elapsed+=dt;
  for(let i=effects.length-1;i>=0;i--)if((effects[i].age+=dt)>.58)effects.splice(i,1);
  if(fly){
   vy+=980*dt;y+=vy*dt;
   if(y<25||y>443)return finish(true);
   const speed=Math.min(195,135+passed*3);
   if(!things.length||things.at(-1).x<210){
    const cy=things.length?Math.min(342,Math.max(127,things.at(-1).y+(Math.random()-.5)*208)):226;
    things.push({x:458,y:cy,gap:Math.max(79,106-passed*1.5)})
   }
   for(const o of things){
    o.x-=speed*dt;
    if(Math.abs(o.x-99)<46&&Math.abs(y-o.y)>o.gap-25)return finish(true);
    if(!o.scored&&o.x<53){o.scored=true;point(5,99,y-35);$('timer').textContent='Ворота · '+(++passed)}
   }
   if(things[0].x< -32)things.shift()
  }else{
   if(elapsed>=20)return finish(true);
   $('timer').textContent=Math.ceil(20-elapsed)+' с';
   limit(x+dt*475*((keys.has('ArrowRight')||keys.has('KeyD'))-(keys.has('ArrowLeft')||keys.has('KeyA'))));
   if(elapsed>=next&&elapsed<18.95){
    const bonus=++num%5===0;
    things.push({x:num===1?210:30+Math.random()*360,y:49,speed:210+elapsed*10,value:bonus?8:3,bonus});
    next=elapsed+.7-elapsed*.016
   }
   for(let j=things.length-1;j>=0;j--){
    const o=things[j];o.y+=dt*o.speed;
    const caught=o.y>=389&&o.y<449&&Math.abs(o.x-x)<67;
    if(caught)point(o.value,o.x,o.y-15);
    if(caught||o.y>510)things.splice(j,1)
   }
  }
  paint();raf=requestAnimationFrame(loop)
 }
 activeRound={finish};paint();
 if(!face.complete&&fly)face.addEventListener('load',()=>{if(!done&&!running)paint()},{once:true})
}
