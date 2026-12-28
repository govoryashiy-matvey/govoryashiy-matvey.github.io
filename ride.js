function ride(){
 show('На квадроцикле','<div class="listTitle"><span id="meters">0 м</span><span id="hearts">❤️❤️❤️</span><span class="cost"><span id="rCoins">0</span>'+coin+'</span></div><canvas id="arcade" width="840" height="960" aria-label="Трасса"></canvas><small id="help">Жми слева или справа • клавиши ← →</small>');
 const f=$('arcade'),c=f.getContext('2d');c.scale(2,2);
 const sky=c.createLinearGradient(0,0,0,152);sky.addColorStop(0,'#52beff');sky.addColorStop(1,'#ffecbb');
 let t=0,d=0,lane=0,x=0,last=0,raf,over=false,next=54,life=3,score=0,hit=-1,objects=[],started=false;
 function rect(x,y,w,h,color,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function poly(color,...pts){c.beginPath();pts.forEach(([a,b])=>c.lineTo(a,b));c.closePath();c.fillStyle=color;c.fill()}
 function label(text,y,size){c.fillStyle='#fffbec';c.font='1000 '+size+'px Game, sans-serif';c.textAlign='center';c.fillText(text,210,y)}
 function project(z,l=0){const k=15/(z+15);return [210+l*k*128+Math.sin(d/46)*(1-k)*50,110+300*k,k]}
 function paint(){
  rect(0,0,420,480,sky);dot(320,52,30,'#fff7ab');
  for(let i=0;i<8;i++){const u=i*72-26;poly('#67a8ad',[u-126,127],[u,46+27*Math.sin(i*9)],[u+94,127])}
  rect(0,110,420,370,'#83bc4c');
  for(let z=128;z>=-4;z-=2){
   const [u,v,k]=project(z),[w,h,a]=project(z+2),stripe=Math.floor((d+z)/5)%2;
   function band(l,r,col){poly(col,[u+l*k,v+1],[u+r*k,v+1],[w+r*a,h],[w+l*a,h])}
   band(-209,209,stripe?'#fff5ce':'#ff623f');band(-194,194,stripe?'#b77245':'#b16e41');
   for(let j of [-1,1]){
    band(j*63-2,j*63+2,stripe?'#e7af6a':'#ab623c');
    if(Math.floor((z+d)/2)%7===0){
     const tx=u+j*243*k;rect(tx-7*k,v-64*k,14*k,64*k,'#794138');
     for(let q=0;q<3;q++)poly(['#176951','#248161','#379969'][q],[tx-46*k,v-(29+q*28)*k],[tx,v-(116+q*28)*k],[tx+46*k,v-(29+q*28)*k])
    }
   }
  }
  for(const o of objects.slice().reverse()){
   const [a,b,k]=project(o.at-d,o.lane);c.save();c.translate(a,b);c.scale(k,k);
   if(o.coin){dot(0,-29,30,'#b66618');dot(0,-33,28,'#ffec65');dot(0,-33,22,'#ffa927');dot(0,-33,16,'#ffe660')}
   else{rect(-39,-11,78,13,'#482730',5);poly('#ff471a',[-30,-9],[-6,-84],[6,-84],[30,-9]);poly('#fff8e4',[-23,-28],[-17,-49],[17,-49],[23,-28])}
   c.restore()
  }
  c.save();c.translate(210+x*128,416+Math.sin(d*1.1)*1.6);c.rotate((lane-x)*.075);
  if(hit>t&&Math.floor(t*12)%2)c.globalAlpha=.4;
  const ink='#251b34';rect(-54,-11,108,16,'#47242c77',8);
  for(const s of [-1,1]){
   const u=40*s;rect(u-15,-44,30,48,ink,8);
   for(let i=0;i<5;i++)rect(u-12,-42+9*i+d*4%8,24,4,'#463c51',2);
   rect(u-18,-56,36,19,'#ff3427',6);rect(u-14,-52,28,5,'#ff9478',2)
  }
  rect(-31,-61,62,47,ink,9);rect(-26,-43,52,23,'#d72c31',6);rect(-14,-38,28,9,'#ffbd57',4);
  rect(-46,-75,92,7,ink,4);rect(-23,-94,46,46,'#434ab4',12);rect(-17,-83,34,10,'#86ddff',5);
  dot(0,-105,29,ink);dot(0,-107,26,'#ed3026');rect(-6,-132,12,44,'#ffefcb',5);rect(-22,-104,44,13,ink,6);c.restore();
  if(!started){rect(35,184,350,63,'#281839e6',20);label('Нажми, чтобы поехать',223,21)}
  if(hit>t+.45)rect(0,0,420,480,'#ff312b44')
 }
 function finish(open){
  if(over)return;over=true;cancelAnimationFrame(raf);activeRound=null;
  window.removeEventListener('keydown',keyDown);f.onpointerdown=null;
  state.cash+=score;state.rideBest=Math.max(state.rideBest||0,Math.floor(d));if(started)useEnergy(5);cheer(Math.min(12,score));
  if(open)show(life?'Финиш!':'Заезд окончен','<div class="quadArt"></div><h3>'+Math.floor(d)+' м · +'+coins(score)+'</h3><div class="bar">'+btn('Ещё раз','drive','orange')+btn('Во двор','yard','blue')+'</div>')
 }
 function steer(dir){
  if(!started){started=true;last=performance.now();raf=requestAnimationFrame(loop);return}
  lane=Math.max(-1,Math.min(1,lane+dir))
 }
 function keyDown(e){
  if(['ArrowLeft','ArrowRight','KeyA','KeyD','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)steer(e.code==='Space'?0:['ArrowLeft','KeyA'].includes(e.code)?-1:1)}
 }
 function loop(now){
  const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now;t+=dt;d+=dt*(17+Math.min(13,t*.55));x+=(lane-x)*Math.min(1,dt*11);
  if(d>=650){d=650;score+=20;return finish(true)}
  if(next<d+125&&next<645){
   const bad=Math.floor(Math.random()*3)-1;
   objects.push({at:next,lane:bad},{at:next,lane:(bad+2+Math.floor(Math.random()*2))%3-1,coin:true});next+=29
  }
  while(objects.length&&objects[0].at<=d+1.6){
   const o=objects.shift();if(Math.abs(x-o.lane)>.53)continue;
   if(o.coin){score+=4;pop(760)}else if(t>hit){life--;hit=t+.63;pop(98);if(!life)return finish(true)}
  }
  $('rCoins').textContent=score;$('hearts').textContent='❤️'.repeat(life);$('meters').textContent=Math.floor(d)+' / 650 м';paint();raf=requestAnimationFrame(loop)
 }
 activeRound={finish};window.addEventListener('keydown',keyDown);
 f.onpointerdown=e=>{const b=f.getBoundingClientRect();steer(e.clientX<b.left+b.width/2?-1:1)};paint()
}
