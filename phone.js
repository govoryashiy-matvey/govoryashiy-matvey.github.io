const phone=$('phone'),apps=$('apps');
const contacts=[
 ['artem','Артём','Мой рекорд уже побил?','Давай ещё круг!'],
 ['gleb','Глеб','Ты в сети?','Залетай в игру!'],
 ['shishak','Шишак','Что там по скидкам?','В Бегемаге минус 50% на наггетсы!'],
 ['senya','Сеня','Какие спортивки берём?','Я за неоновые.'],
 ['den','Денчик','Пойдём за маффинами?','Только шоколадные!']
];
const chats=contacts.map(c=>[c[2]]);
let route='home',clockTimer,loading;
function updateClock(){
 const now=new Date(),str=now.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
 $('time').textContent=str;
 if($('bigClock')){
  $('bigClock').textContent=str;
  $('today').textContent=now.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})
 }
}
function clearApp(){
 clearTimeout(loading);
 const v=apps.querySelector('video');
 if(v){v.onplaying=v.onpause=v.onended=null;v.pause();player.volume=volume}
 apps.replaceChildren()
}
function portrait(i){return '<img class="avatar" alt="" src="media/'+contacts[i][0]+'.jpg">'}
function go(place,i){
 clearApp();route=place;phone.dataset.view=place;
 if(place==='home'){
  apps.innerHTML='<div id="bigClock"></div><div id="today"></div><div id="launch"><button id="openMax"><img src="media/max.jpg" alt="">MAX</button><button id="openHamster"><img src="media/hamster.jpg" alt="">Хамстер<br>Комбат</button><button id="openAvito"><span class="dots"></span>Авито</button></div>';
  $('openAvito').onclick=()=>go('avito');$('openMax').onclick=()=>go('splash');$('openHamster').onclick=()=>go('video');updateClock()
 }else if(place==='code'){showCode()
 }else if(place==='avito'){avito()
 }else if(place==='splash'){
  const img=new Image();img.id='splash';img.alt='Загрузка MAX';
  img.onload=()=>{if(img.isConnected)loading=setTimeout(()=>go('contacts'),2000)};
  img.onerror=()=>{if(img.isConnected)go('contacts')};
  apps.append(img);img.src='media/splash.jpg'
 }else if(place==='contacts'){
  apps.innerHTML='<div class="maxTitle"><img src="media/max.jpg" alt="">MAX</div><div class="section">Контакты</div>';
  contacts.forEach((c,j)=>{
   const b=document.createElement('button');b.className='contact';
   b.innerHTML=portrait(j)+'<div>'+c[1]+'<small></small></div><b>›</b>';
   b.querySelector('small').textContent=chats[j].at(-1);b.onclick=()=>go('chat',j);apps.append(b)
  })
 }else if(place==='chat'){
  apps.innerHTML='<div class="maxTitle">'+portrait(i)+contacts[i][1]+'</div><div id="chatLog"><div class="section">Игровой чат</div></div><div id="answers"></div>';
  const log=$('chatLog');
  function bubble(msg,out){
   const el=document.createElement('div');el.className=out?'mine':'theirs';el.textContent=msg;log.append(el);log.scrollTop=log.scrollHeight
  }
  chats[i].forEach((m,j)=>bubble(m,j%2));
  const reply=document.createElement('button');
  reply.textContent=['Ещё тренируюсь','Да, я здесь!','Где посмотреть?','Посоветуй','Погнали!'][i];
  if(chats[i].length===1)$('answers').append(reply);
  reply.onclick=()=>{chats[i].push(reply.textContent,contacts[i][3]);reply.remove();bubble(reply.textContent,true);bubble(contacts[i][3],false);pop(660)}
 }else if(place==='video'){
  apps.innerHTML='<video playsinline controls preload="auto" aria-label="Хамстер Комбат"><source src="media/hamster.mp4" type="video/mp4"><source src="media/hamster.webm" type="video/webm"></video>';
  const v=apps.firstChild;v.muted=!state.sound;
  v.onplaying=()=>{player.volume=0};
  v.onpause=v.onended=v.onerror=()=>{player.volume=volume};
  v.play().catch(()=>{})
 }
}
function openPhone(){phone.showModal();go('home');clockTimer=setInterval(updateClock,1000)}
function closePhone(){clearApp();clearInterval(clockTimer);phone.close()}
$('home').onclick=()=>go('home');
$('back').onclick=()=>route==='home'?closePhone():go(route==='chat'?'contacts':route==='code'?'avito':'home');
$('off').onclick=closePhone;
phone.oncancel=e=>{e.preventDefault();closePhone()};
phone.onclick=e=>{if(e.target===phone)closePhone()};
