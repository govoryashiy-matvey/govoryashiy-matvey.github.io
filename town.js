const destinations={home:'Комната',kitchen:'Кухня',gym:'Зал Тимати',yard:'Двор',store:'Бегемаг'};
const cart=foods.map(()=>0);
const gear=[...clothes.map(([name,a,b,c],i)=>({name,art:pants(a,b),cost:c,info:'Спортивные брюки'})),
 {name:'Куртка The North Face',art:'<img src="media/jacket.jpg" alt="">',cost:180,info:'Чёрная • с принтом'},
 {name:'Футболка с Пушин',art:'<img src="media/tee.png" alt="">',cost:0,info:'Матвей не стирал её 7 месяцев'}];
const zone=()=>room.dataset.place||'home';
const total=()=>cart.reduce((sum,n,i)=>sum+n*foods[i][2],0);
const dot=(label,id,x,y,style='blue')=>'<button class="spot action '+style+'" data-go="'+id+'" style="left:'+x+'%;top:'+y+'%">'+label+'</button>';
const link=(text,id,theme='blue')=>'<button class="action '+theme+'" data-go="'+id+'">'+text+'</button>';
function mapMenu(){
 show('Куда пойдём?',Object.entries(destinations).filter(([id])=>id!==zone()&&id!=='store').map(([id,label])=>'<button class="tile '+id+'" data-cmd="'+id+'"><span>'+label+' ›</span></button>').join(''))
}
function travel(place){
 if(zone()==='store'&&place!=='store'&&total())return scene('guard');
 if(modal.open)closePanel();
 if(phone.open)closePhone();
 stopPurr();stopVoice();pop();room.dataset.place=place==='home'?'':place;
 const hints={pvz:'Я за заказом!',home:'Я дома!',kitchen:'Муся, кис-кис!',yard:'Куда сначала?',gym:'Батя на тренировке!',store:'Сначала за покупками!'};
 $('line').textContent=hints[place];
 $('points').innerHTML=place==='kitchen'?dot('Муся ♥','pet',20,65,'pink')+dot('Холодильник','fridge',85,55,'orange'):
 place==='yard'?dot('Бегемаг','store',18,47,'green')+dot('ПВЗ'+(state.orders.length?' • '+state.orders.length:''),'pickup',53,46)+dot('Гараж','garage',84,46,'orange'):
 place==='gym'?dot('Жим лёжа · 0','press',45,26,'orange'):
 place==='store'?dot('Продукты','groceries',19,75,'green')+dot('Касса · '+total(),'pay',82,63,'orange'):place==='pvz'?dot('Открыть Авито','order',71,65,'purple'):'';
 $('travel').innerHTML=place==='home'?'':place==='pvz'?link('‹ Во двор','yard','blue')+link('HONOR','phone','cyan'):place==='store'?link('Выйти','yard','pink')+link('Корзина · '+total(),'pay','orange'):
 link('‹ Домой','home')+link('Двери','map','purple')+link('HONOR','phone','cyan');
 setActor(place);placeCrew(place);
}
$('outdoors').onclick=e=>{const dest=e.target.closest('button')?.dataset.go;if(dest)menu(dest)};
function townAction(id){
 const match=id.match(/^(add|less|dress)(\d+)$/);
 if(match){
  let i=+match[2];
  if(match[1]==='dress')return dress(i),true;
  if(zone()!=='store')return true;
  cart[i]=Math.max(0,cart[i]+(match[1]==='add'?1:-1));updateCart();
  const scroll=panel.scrollTop;groceries($('checkout')!==null);panel.scrollTop=scroll;pop();return true
 }
 if(id in destinations){travel(id);return true}
 const actions={
  order:()=>{closePanel();openPhone();go('avito')},map:mapMenu,fridge:fridgeMenu,pet:()=>{petCat();cheer(4);purr();$('line').textContent='Мур-р-р!'},
  press:()=>{pop(190);$('line').textContent='Ещё один, батя!';pump()},
  wardrobe:closet,pickup:()=>travel("pvz"),groceries:()=>groceries(false),pay:()=>groceries(true),
  clearCart:()=>{cart.fill(0);updateCart();closePanel()},purchase:purchase,
  garage:()=>show('Гараж Тимати','<div class="quadArt"></div><h3>Гонка по просёлку</h3><p>Объезжай конусы и собирай монеты. Три удара — заезд окончен!</p><small>Рекорд · '+(state.rideBest||0)+' м</small><div class="bar">'+btn('Взять квадроцикл','drive','orange')+'</div>'),
  drive:ride
 };
 if(!actions[id])return false;
 stopVoice();pop();actions[id]();return true
}
function row(art,name,info,control){
 return '<div class="row"><div class="art">'+art+'</div><div class="desc">'+name+'<small>'+info+'</small></div>'+control+'</div>'
}
function avito(note=''){
 apps.innerHTML='<div class="avHead"><span class="dots"></span>Авито '+money()+'</div><div class="avNote">'+(note||'Заказы выдаются в ПВЗ во дворе')+'</div>';
 if(state.orders.length)qrButton();
 for(let i of [6,5,1,2,3,4]){
  const item=gear[i],owned=state.owned.includes(i),waiting=state.orders.includes(i);
  const el=document.createElement('div');el.className='listing';
  el.innerHTML=item.art+'<div>'+item.name+'<small>'+item.info+'</small><button '+(owned||waiting?'disabled':'')+'>'+(owned?'В шкафу':waiting?'Ждёт в ПВЗ':item.cost?'Заказать · '+item.cost:'Забрать бесплатно')+'</button></div>';
  el.querySelector('button').onclick=()=>{
   if(state.cash<item.cost){apps.querySelector('.avNote').textContent='Не хватает монет. Сыграй в мини-игру!';return}
   if(state.orders.includes(i)||state.owned.includes(i))return;
   state.cash-=item.cost;state.orders.push(i);stats();pop(710);avito('Заказ готов! Забери его в ПВЗ.');
   if(zone()==='yard')$('points').querySelector('[data-go=pickup]').textContent='ПВЗ • '+state.orders.length
  };
  apps.append(el)
 }
 if(zone()==='pvz')return;
 const pvz=document.createElement('button');pvz.className='toPvz';pvz.textContent='Во двор к ПВЗ ›';
 pvz.onclick=()=>travel('yard');apps.append(pvz)
}
function closet(){
 let html='<div class="listTitle">Верх</div>';
 for(const i of [7,5,6,0,1,2,3,4]){
  if(i!==7&&!state.owned.includes(i))continue;
  if(!i)html+='<div class="listTitle">Брюки</div>';
  const item=i===7?{art:icon('shirt'),name:'Белая рубашка'}:gear[i],on=i>=5?state.top===(i===7?0:i):state.look===i;
  html+=row(item.art,item.name,i===6?item.info:'',on?'<span class="on">Надето</span>':btn('Надеть','dress'+i,'blue'))
 }
 show('Шкаф',html+'<div class="bar">'+btn('Авито в HONOR','order','purple')+'</div>')
}
function dress(i){
 if(i!==7&&!state.owned.includes(i))return;
 if(i>=5)state.top=i===7?0:i;else state.look=i;
 cheer(4);closePanel();say(styleLines[1],'dance')
}
function fridgeMenu(){
 if(!state.fridge.some(Boolean))return scene('dad');
 show('Холодильник','<div class="listTitle">Сытость '+state.sat+'%</div>'+foods.map(([n,a,b,c],i)=>state.fridge[i]?row(icon(a),n,'+'+c+'% · '+state.fridge[i]+' шт.',btn('Дать','eat'+i,'orange')):'').join('')+'<div id="notice"></div>')
}
function updateCart(){
 showLoot();
 $('points').querySelector('[data-go=pay]').textContent='Касса · '+total();
 $('travel').querySelector('[data-go=pay]').textContent='Корзина · '+total()
}
function groceries(checkout){
 const sum=total();
 let html='<div class="listTitle"><span>'+(checkout?'К оплате':'Корзина')+' · '+sum+'</span>'+money()+'</div>';
 if(checkout)html+='<div id="checkout"></div>';
 else html='<img class="shopPic" src="media/shop.png" alt="Универсам Бегемаг">'+html;
 foods.forEach(([n,a,c],i)=>{
  if(checkout&&!cart[i])return;
  html+=row(icon(a)+(i===0?'<span class="discount">−50%</span>':''),n,(i===0?'<del>50</del> ':'')+coins(c),'<div class="stepper">'+(cart[i]?btn('−','less'+i,'pink')+'<b>'+cart[i]+'</b>':'')+btn('+','add'+i)+'</div>')
 });
 if(checkout&&!sum)html+='<p>Корзина пуста</p>';
 html+='<div id="notice"></div><div class="bar">'+(checkout?btn('К полкам','groceries','blue')+(sum?btn('Оплатить','purchase'):''):btn('На кассу','pay','orange'))+'</div>';
 if(sum)html+='<button class="empty" data-cmd="clearCart">Вернуть всё на полки</button>';
 show(checkout?'Касса':'Бегемаг',html)
}
function purchase(){
 if(zone()!=='store'||!total())return;
 if(state.cash<total()){$('notice').textContent='Не хватает монет. Убери часть покупок.';return}
 state.cash-=total();cart.forEach((v,i)=>state.fridge[i]+=v);cart.fill(0);stats();updateCart();closePanel();pop(780);$('line').textContent='Оплачено! Еда в холодильнике.'
}

function slapSound(){
 if(!state.sound)return;
 try{
  const ctx=audio(),b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.16),ctx.sampleRate),wave=b.getChannelData(0);
  for(let i=0;i<wave.length;i++){
   const t=i/ctx.sampleRate;
   wave[i]=.38*(Math.random()*2-1)*Math.exp(-55*t)+.18*Math.sin(t*760)*Math.exp(-29*t)
  }
  const src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.start()
 }catch{pop(95)}
}
