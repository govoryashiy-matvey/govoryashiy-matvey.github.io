const $=id=>document.getElementById(id);
let model;
try {model=makeMatvey($('boy'))}catch(error){console.warn(error);model=flatMatvey()}
const foods=[
 ['Наггетсы «Мираторг»','nug',25,38,'Вдвое дешевле, вдвое вкуснее!'],
 ['Шоколадный маффин','muffin',15,18,'У меня шоколад на носу?'],
 ['Чебупели','dumpling',24,28,'Шеф, ещё порцию!'],
 ['Чебупиццы','pizza',30,34,'Чебу… пицца!'],
 ['Вяленые наггетсы','leg',35,42,'Хрустит на весь район!']
];
const clothes=[
 ['Классические брюки','#303249',null,0],
 ['Спортивки «Классика»','#19182b','#faf6ff',60],
 ['Спортивки «Океан»','#164dcc','#a4f5ff',90],
 ['Спортивки «Огонь»','#c3243c','#fff0b7',120],
 ['Спортивки «Неон»','#6633c4','#dfff39',150]
];
let state={cash:120,sat:65,joy:85,fridge:[1,1,0,0,0],owned:[0],look:0,sound:true,best:0,time:Date.now()};
const key='matvey-room-v1';
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
function stats(){
 $('cash').textContent=state.cash;
 for(let a of ['sat','joy']){$(a).textContent=state[a]+'%';$(a+'Bar').style.width=state[a]+'%'}
 $('sound').innerHTML=icon(state.sound?'sound':'mute');
 $('sound').setAttribute('aria-label',state.sound?'Выключить звук':'Включить звук');
 model.wear(...clothes[state.look].slice(1,3));
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
function decay(){let minutes=Math.floor((Date.now()-state.time)/60000);if(minutes>0){state.time+=minutes*60000;state.sat=Math.max(0,state.sat-2*minutes);state.joy=Math.max(0,state.joy-minutes)}stats()}
decay();setInterval(decay,30000);

const modal=$('modal'),panel=$('panel'),coin=icon('coin');
let audioCtx,voiceSource,recording,activeRound,talkToken=0;
function audio(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();return audioCtx}
function pop(freq=490){
 if(!state.sound)return;
 try{const ctx=audio(),o=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
 o.connect(gain);gain.connect(ctx.destination);o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*1.6,now+.09);
 gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.15);o.start();o.stop(now+.16)}catch{}
}
function stopVoice(){window.speechSynthesis?.cancel();if(voiceSource){try{voiceSource.stop()}catch{}voiceSource=null}player.volume=volume;model.speak(0)}
function say(msg,move='wave'){
 stopVoice();$('line').textContent=msg;model.act(move);model.speak(Math.max(800,msg.length*60));
 if(state.sound&&window.speechSynthesis){
 const u=new SpeechSynthesisUtterance(msg);u.lang='ru-RU';u.rate=1.09;u.pitch=1.19;
 const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ru')&&v.localService);
 if(v)u.voice=v;
 u.onstart=()=>{player.volume=volume*.23;model.speak(msg.length*85)};u.onerror=u.onend=()=>{player.volume=volume;model.speak(0)};speechSynthesis.speak(u)
 }
}
function cheer(n){state.joy=Math.min(100,state.joy+n);stats()}
const phrases=['Бро, там наггетсы по акции!','Ты видел мои спортивки?','Чебупели или чебупицца?','Я на минутку за комп. Честно!','Скажи что-нибудь, я повторю!','Ноут для учёбы, комп для каток.','Пятьдесят процентов, прикинь!'];
let step=0;
$('hero').onclick=()=>{cheer(2);step=(step+1)%phrases.length;say(state.sat<15?'Я бы сейчас съел маффин!':phrases[step],['wave','jump','dance'][step%3])};
$('sound').onclick=()=>{state.sound=!state.sound;if(!state.sound)stopVoice();stats();player.muted=!state.sound;pop()};
function closePanel(){if(activeRound)activeRound.finish(false);cancelRecord();modal.close()}
$('close').onclick=closePanel;
modal.oncancel=e=>{e.preventDefault();closePanel()};
modal.onclick=e=>{if(e.target===modal)closePanel()};
function show(title,html){
 $('heading').textContent=title;panel.innerHTML=html;panel.scrollTop=0;
 if(!modal.open)modal.showModal()
}
const btn=(text,cmd,theme='green')=>'<button class="action '+theme+'" data-cmd="'+cmd+'">'+text+'</button>';
function price(n,sale=false){return (sale?'<s>50</s> ':'')+n+coin}
function money(){return '<div class="cost">'+state.cash+coin+'</div>'}
function market(mode,note=''){
 const buy=mode==='shop',wear=mode==='wear',list=wear?clothes:foods;
 let html='<div class="listTitle"><span>'+(wear?'Магазин одежды':buy?'Магазин еды':'Сытость '+state.sat+'%')+'</span>'+money()+'</div><div class="rows">';
 if(mode==='fridge'&&!state.fridge.some(Boolean))html+='<p>В холодильнике пусто. Заглянем в Бегемаг?</p>';
 list.forEach(([name,a,b,c],i)=>{
 if(!buy&&!wear&&!state.fridge[i])return;
 let own=state.owned.includes(i),sale=buy&&i===0;
 let item=wear?pants(a,b):icon(a);
 let tag=wear?(own?'В гардеробе':'Купить и надеть'):'+'+c+'% сытости · '+state.fridge[i]+' шт.';
 let button=wear?(state.look===i?'<span class="on">Надето</span>':btn(own?'Надеть':price(c),'wear'+i,own?'blue':'green')):buy?btn(price(b,sale),'buy'+i):btn('Дать','eat'+i,'orange');
 html+='<div class="row '+(sale?'sale':'')+'"><div class="art">'+item+(sale?'<span class="discount">−50%</span>':'')+'</div><div class="desc">'+name+'<small>'+tag+'</small></div>'+button+'</div>'
 });
 html+='</div><div id="notice" role="status"></div><div class="bar">'+(wear?'':btn(buy?'Кормить':'Бегемаг',buy?'fridge':'shop','orange'))+btn('Заработать','play','purple')+'</div>';
 show(wear?'Авито':buy?'Бегемаг':'Холодильник',html);$('notice').textContent=note
}
function shopAction(type,i){
 let wear=type==='wear',item=(wear?clothes:foods)[i];
 if(type==='eat'){
 if(state.fridge[i]<1)return;
 if(state.sat>=100){$('notice').textContent='Матвей уже сыт. Оставим на потом!';return}
 state.fridge[i]--;state.sat=Math.min(100,state.sat+item[3]);cheer(5);closePanel();
 const snack=document.createElement('div');snack.className='snack';snack.innerHTML=icon(item[1]);$('stage').append(snack);snack.onanimationend=()=>snack.remove();pop(270);say(item[4],'eat');return
 }
 let cost=wear?(state.owned.includes(i)?0:item[3]):item[2];
 if(state.cash<cost){$('notice').textContent='Не хватает монет. Сыграй в «Лови наггетсы»!';pop(110);return}
 state.cash-=cost;pop(790);
 if(wear){if(cost)state.owned.push(i);state.look=i;cheer(6);closePanel();say(i?'Вот это стиль!':'Готов к урокам!','dance')}
 else{state.fridge[i]++;stats();market('shop','В холодильнике — '+item[0].toLowerCase()+' × '+state.fridge[i])}
}
function menu(id){
 stopVoice();pop();
 if(id==='play')gameMenu();
 else if(id==='talk')talkMenu();
 else if(id==='music')musicMenu();
 else market(id)
}
document.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>menu(el.dataset.open));
panel.onclick=e=>{
 const cmd=e.target.closest('button')?.dataset.cmd;if(!cmd)return;
 const m=cmd.match(/^(buy|eat|wear)(\d+)$/);
 if(m)return shopAction(m[1],+m[2]);
 if(cmd==='start')return startGame();
 if(cmd==='record')return record();
 if(cmd==='cancelRec')return cancelRecord();
 if(cmd==='repeat')return repeatText();
 if(cmd==='exit')return closePanel();
 if(cmd.startsWith('audio'))return musicAction(cmd.slice(5));
 menu(cmd)
};
function talkMenu(error=''){
 show('Скажи Матвею','<div class="feature pink">'+icon('mic')+'</div><p id="micInfo" role="status"></p><div class="bar" id="recActions">'+btn('Записать голос','record','pink')+'</div><small>До 6 секунд. Запись не сохраняется.</small><form id="phrase"><input maxlength="40" placeholder="Или напиши фразу…" aria-label="Фраза для Матвея" autocomplete="off">'+btn('Повторить','repeat','blue')+'</form>');
 $('micInfo').textContent=error||'Матвей повторит за тобой смешным голосом.';
 $('phrase').onsubmit=e=>{e.preventDefault();repeatText()}
}
function repeatText(){let s=panel.querySelector('input').value.trim();if(s){closePanel();cheer(4);say(s)}else panel.querySelector('input').focus()}
function cancelRecord(){
 talkToken++;
 if(recording){clearInterval(recording.timer);if(recording.rec.state==='recording')recording.rec.stop();recording.stream.getTracks().forEach(t=>t.stop());recording=null}
 if(player)player.volume=volume;
}
async function record(){
 if(recording){if(recording.rec.state==='recording')recording.rec.stop();return}
 let token=++talkToken,stream;
 try{
 const ctx=audio();$('micInfo').textContent='Разреши доступ к микрофону в браузере.';$('recActions').innerHTML='';
 stream=await navigator.mediaDevices.getUserMedia({audio:true});
 if(token!==talkToken){stream.getTracks().forEach(t=>t.stop());return}
 const rec=new MediaRecorder(stream),chunks=[];
 recording={rec,stream};player.volume=0;
 rec.ondataavailable=e=>chunks.push(e.data);
 rec.onstop=async()=>{
 stream.getTracks().forEach(t=>t.stop());if(token!==talkToken)return;
 clearInterval(recording.timer);recording=null;
 $('micInfo').textContent='Секунду…';$('recActions').innerHTML='';
 try{
 const clip=await ctx.decodeAudioData(await new Blob(chunks,{type:rec.mimeType}).arrayBuffer());
 if(token!==talkToken)return;
 closePanel();state.sound=true;player.muted=false;cheer(5);
 const voice=ctx.createBufferSource();voice.buffer=clip;voice.playbackRate.value=1.28;voice.connect(ctx.destination);voiceSource=voice;
 model.act('wave');model.speak(clip.duration*780);$('line').textContent='Повторяю за тобой!';
 player.volume=volume*.18;voice.onended=()=>{if(voiceSource===voice){player.volume=volume;voiceSource=null;$('line').textContent='Ну как, похоже?'}};voice.start()
 }catch{cancelRecord();talkMenu('Не расслышал. Попробуй ещё раз или напиши фразу.')}
 };
 rec.start();let left=6;$('recActions').innerHTML=btn('Готово','record','green');$('micInfo').textContent='Слушаю… 6 с';
 recording.timer=setInterval(()=>{if(token!==talkToken)return;$('micInfo').textContent='Слушаю… '+(--left)+' с';if(!left&&rec.state==='recording')rec.stop()},1000)
 }catch{stream?.getTracks().forEach(t=>t.stop());if(token===talkToken){cancelRecord();talkMenu('Микрофон недоступен. Напиши фразу ниже.')}} 
}
window.addEventListener('pagehide',cancelRecord);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('micInfo')&&modal.open){cancelRecord();talkMenu()}});
function gameMenu(score){
 let result=score!==undefined;
 show(result?'Время вышло!':'Лови наггетсы','<div class="feature">'+icon(result?'coin':'nug')+'</div>'+(result?'<h3>+'+coins(score)+'</h3><p>Теперь у тебя '+coins(state.cash)+'.</p>':'<p>Двигай корзину мышью, пальцем или клавишами ← →. Лови наггетсы за 20 секунд!</p><div class="rewards">'+icon('nug')+' +3 '+icon('coin')+' +8</div>')+'<p class="best">Рекорд — '+coins(state.best)+'</p><div class="bar">'+btn(result?'Ещё раз':'Начать','start')+btn(result?'Бегемаг':'В комнату',result?'shop':'exit','blue')+'</div>')
}
function startGame(){
 show('Лови наггетсы','<div class="listTitle"><span id="timer">20 с</span><span class="cost"><span id="score">0</span>'+coin+'</span></div><div id="field"><div id="basket"><svg viewBox="0 0 100 52" stroke="#382049" stroke-width="4" stroke-linejoin="round"><path fill="#f5882e" d="M7 8h86L83 48H17Z"/><rect x="3" y="3" width="94" height="12" rx="5" fill="#ffdb57"/><path d="M30 23l2 15m18-15v15m20-15-2 15" stroke="#ffc451" stroke-linecap="round" stroke-width="7"/></svg></div></div>');
 const field=$('field'),basket=$('basket'),keys=new Set(),falling=[];
 let x=.5,score=0,elapsed=0,next=0,last=performance.now(),raf,seq=0;
 function move(v){x=Math.min(.88,Math.max(.12,v));basket.style.left=x*100+'%'}
 function pointer(e){const rect=field.getBoundingClientRect();move((e.clientX-rect.x)/rect.width)}
 field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);pointer(e)};field.onpointermove=pointer;
 function keydown(e){if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys.add(e.code);e.preventDefault()}}
 function keyup(e){keys.delete(e.code)}
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
 function finish(open){
 cancelAnimationFrame(raf);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);activeRound=null;
 state.cash+=score;state.best=Math.max(score,state.best);cheer(Math.min(score,20));
 if(open){pop(720);gameMenu(score)}
 }
 activeRound={finish};
 function loop(now){
 let dt=Math.min(.12,(now-last)/1000);last=now;elapsed+=dt;
 if(elapsed>=20)return finish(true);
 $('timer').textContent=Math.ceil(20-elapsed)+' с';
 move(x+dt*1.17*((keys.has('ArrowRight')||keys.has('KeyD'))-(keys.has('ArrowLeft')||keys.has('KeyA'))));
 if(elapsed>=next&&elapsed<18.85){
 let bonus=++seq%5===0,el=document.createElement('i'),ix=seq===1?.5:.08+Math.random()*.84;
 el.innerHTML=icon(bonus?'coin':'nug');field.append(el);el.style.left=ix*100+'%';falling.push({el,x:ix,y:-.09,speed:.48+elapsed*.019,pts:bonus?8:3});next=elapsed+.68-elapsed*.016
 }
 for(let j=falling.length-1;j>=0;j--){
 let f=falling[j];f.y+=dt*f.speed;f.el.style.top=f.y*100+'%';f.el.style.transform='translate(-50%,-50%) rotate('+f.y*240+'deg)';
 let caught=f.y>=.835&&f.y<=.943&&Math.abs(f.x-x)<.154;
 if(caught){score+=f.pts;$('score').textContent=score;pop(f.pts===8?900:430);basket.animate([{scale:'1'},{scale:'1.14'},{scale:'1'}],{duration:200})}
 if(caught||f.y>1.09){f.el.remove();falling.splice(j,1)}
 }
 raf=requestAnimationFrame(loop)
 }
 raf=requestAnimationFrame(loop)
}
const player=new Audio();
let volume=state.volume??.2,index=state.track??8,started=false;
player.preload='none';player.volume=volume;player.muted=!state.sound;
function loadTrack(n){index=(n+tracks.length)%tracks.length;state.track=index;player.src='audio/'+(index+1)+'.ogg';stats()}
loadTrack(index);
function playback(){
 started=true;player.play().catch(e=>{if(e.name!=='AbortError'&&$('songState'))$('songState').textContent='Браузер не смог воспроизвести трек. Попробуй другой браузер.'})
}
function musicSync(){
 $('music').classList.toggle('playing',!player.paused);
 if(!$('trackList'))return;
 $('trackList').value=index;$('songState').textContent='Серега Пират · '+(index+1)+' из '+tracks.length;
 $('transport').innerHTML=btn('Назад','audioPrev','blue')+btn(player.paused?'Слушать':'Пауза','audioToggle')+btn('Дальше','audioNext','blue')
}
function musicMenu(){
 show('Музыка','<div class="record">♫</div><p id="songState"></p><select id="trackList" aria-label="Выбрать трек"></select><div class="bar" id="transport"></div><label class="volume">Громкость<input type="range" min="0" max="1" step=".01" id="volume"></label><small>Плейлист играет по кругу.</small>');
 tracks.forEach((s,i)=>$('trackList').add(new Option(s,i)));
 $('trackList').onchange=e=>{loadTrack(+e.target.value);unmute();playback()};
 $('volume').value=volume;$('volume').oninput=e=>{player.volume=volume=state.volume=+e.target.value;unmute()};musicSync()
}
function unmute(){state.sound=true;player.muted=false;stats()}
function musicAction(cmd){
 if(cmd==='Toggle'&&!player.paused){player.pause();state.paused=true;stats();return}
 if(cmd!=='Toggle')loadTrack(index+(cmd==='Next'?1:-1));unmute();playback()
}
player.onplay=()=>{state.paused=false;stats();musicSync()};player.onpause=musicSync;
player.onended=()=>{loadTrack(index+1);playback()};
document.addEventListener('click',e=>{if((!started||player.paused)&&!state.paused&&state.sound&&!e.target.closest('#music,#sound,dialog'))playback()},true);

function coins(n){return n+' '+(n%100>=11&&n%100<=14?'монет':n%10===1?'монета':n%10>=2&&n%10<=4?'монеты':'монет')}

