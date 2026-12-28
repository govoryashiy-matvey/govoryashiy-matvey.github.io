const $=id=>document.getElementById(id);
let model;
try {model=makeMatvey($('boy'))}catch(error){console.warn(error);model=flatMatvey()}
const foods=[
 ['Наггетсы «Мираторг»','nug',25,38,foodLines[0]],
 ['Шоколадный маффин','muffin',15,18,foodLines[1]],
 ['Чебупели','dumpling',24,28,foodLines[2]],
 ['Чебупиццы','pizza',30,34,foodLines[3]],
 ['Вяленые наггетсы','leg',35,42,foodLines[4]]
];
const clothes=[
 ['Классические брюки','#303249',null,0],
 ['Спортивки «Классика»','#19182b','#faf6ff',60],
 ['Спортивки «Океан»','#164dcc','#a4f5ff',90],
 ['Спортивки «Огонь»','#c3243c','#fff0b7',120],
 ['Спортивки «Неон»','#6633c4','#dfff39',150]
];
let state={cash:120,sleep:72,sleepClock:Date.now(),nap:null,sat:65,joy:85,fridge:[1,1,0,0,0],owned:[0],look:0,sound:true,best:0,time:Date.now()};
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
let speechId=0, voiceClip;
function stopVoice(){
 speechId++;
 window.speechSynthesis?.cancel();
 if(voiceClip){voiceClip.pause();voiceClip=null}
 if(voiceSource){try{voiceSource.stop()}catch{}voiceSource=null}
 player.volume=volume;model.speak(0)
}
function say(msg,move='wave'){
 stopVoice();$('line').textContent=msg;model.act(move);model.speak(Math.max(800,msg.length*60));
 if(!state.sound)return;
 const id=speechId;
 function begin(ms){if(id===speechId){player.volume=volume*.18;model.speak(ms)}}
 function done(){if(id===speechId){voiceClip=null;player.volume=volume;model.speak(0)}}
 function fallback(){
  if(id!==speechId||!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(msg);u.lang='ru-RU';u.rate=1.09;u.pitch=1.19;
  const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ru')&&v.localService);
  if(v)u.voice=v;
  u.onstart=()=>begin(msg.length*85);u.onerror=u.onend=done;speechSynthesis.speak(u)
 }
 if(!Object.hasOwn(voiceLines,msg))return fallback();
 const clip=voiceClip=new Audio(voiceLines[msg]);
 clip.onplaying=()=>begin(clip.duration*1000||msg.length*85);
 clip.onended=done;
 clip.play().catch(fallback)
}
function cheer(n){state.joy=Math.min(100,state.joy+n);stats()}
let step=0;
$('hero').onclick=()=>{cheer(2);step=(step+1)%phrases.length;say(state.sat<15?hungry:phrases[step],['wave','jump','dance'][step%3])};
$('sound').onclick=()=>{state.sound=!state.sound;if(!state.sound)stopVoice();if(state.nap)player.volume=volume*.18;stats();player.muted=!state.sound;pop()};
function closePanel(){stopLoss();if(activeRound)activeRound.finish(false);cancelRecord();modal.close()}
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
 if(state.cash<cost){$('notice').textContent='Не хватает монет. Сыграй в «Перевод от мамы»!';pop(110);return}
 state.cash-=cost;pop(790);
 if(wear){if(cost)state.owned.push(i);state.look=i;cheer(6);closePanel();say(styleLines[+!!i],'dance')}
 else{state.fridge[i]++;stats();market('shop','В холодильнике — '+item[0].toLowerCase()+' × '+state.fridge[i])}
}
function menu(id){
 stopLoss();
 stopVoice();pop();
 if(id==='play')gameMenu();
 else if(id==='phone')openPhone();
 else if(id==='talk')talkMenu();
 else if(id==='music')musicMenu();
 else market(id)
}
document.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>menu(el.dataset.open));
panel.onclick=e=>{
 const cmd=e.target.closest('button')?.dataset.cmd;if(!cmd)return;
 const m=cmd.match(/^(buy|eat|wear)(\d+)$/);
 if(m)return shopAction(m[1],+m[2]);
 if(cmd==='catch'||cmd==='fly')return startGame(cmd);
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
const player=new Audio();
if(!state.playlistV2){
 if(state.track===30)state.track=0;
 else if(state.track>30)state.track--;
 state.playlistV2=true
}
let volume=state.volume??.2,index=state.track??8,started=false;
player.preload='none';player.volume=volume;player.muted=!state.sound;
function loadTrack(n){index=(n+tracks.length)%tracks.length;state.track=index;player.src=trackFile(index);stats()}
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
document.addEventListener('click',e=>{if(!state.nap&&!e.target.closest('#bed,#sleepStat,#wake')&&(!started||player.paused)&&!state.paused&&state.sound&&!e.target.closest('#music,#sound,dialog'))playback()},true);

function coins(n){return n+' '+(n%100>=11&&n%100<=14?'монет':n%10===1?'монета':n%10>=2&&n%10<=4?'монеты':'монет')}

