// The nap uses wall time so it continues across reloads and background tabs.
const napDuration=60000, fatigueStep=30000;
const room=$('room'),sleepStat=$('sleepStat'),sleepHint='Хочу спать… Нажми на луну!';
let lastNapView=null,lastTired=null,wakeTimer;
function drawSleep(){
 const resting=!!state.nap,tired=state.sleep<=20;
 $('sleep').textContent=state.sleep+'%';
 $('sleepBar').style.width=state.sleep+'%';
 if(resting){
  const seconds=Math.max(0,Math.ceil((state.nap.start+napDuration-Date.now())/1000));
  $('left').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 }
 sleepStat.setAttribute('aria-label',(resting?'Разбудить Лейсика':'Уложить Лейсика спать')+' · Сон '+state.sleep+'%');
 if(lastNapView===resting&&lastTired===tired)return;
 room.classList.toggle('asleep',resting);room.classList.toggle('tired',tired&&!resting);
 model.rest?.(resting,tired);
 for(const el of document.querySelectorAll('#hero,nav,.device,#music,#earn,#bed'))el.inert=resting;
 sleepStat.title=resting?'Разбудить Лейсика':'Уложить Лейсика спать';
 if(resting)player.volume=volume*.18;
 if(!resting&&tired&&!modal.open&&!$('phone').open)$('line').textContent=sleepHint;
 lastNapView=resting;lastTired=tired
}
function updateSleep(){
 const now=Date.now(),nap=state.nap,old=state.sleep;
 if(nap){
  const ms=Math.max(0,now-nap.start);
  state.sleep=Math.min(100,nap.from+Math.floor((100-nap.from)*ms/napDuration));
  if(ms>=napDuration){
   state.nap=null;state.sleepClock=nap.start+napDuration;
   clearTimeout(wakeTimer);player.volume=volume;
   $('line').textContent='Выспался! Погнали играть!';model.act('wave')
  }
 }
 if(!state.nap){
  const steps=Math.floor((now-state.sleepClock)/fatigueStep);
  if(steps>0){
   state.sleepClock+=steps*fatigueStep;
   state.sleep=Math.max(0,state.sleep-steps)
  }
 }
 if(old!==state.sleep||nap!==state.nap)stats();
 drawSleep()
}
function useEnergy(amount){
 updateSleep();if(state.nap)return;
 state.sleep=Math.max(0,state.sleep-amount);drawSleep();stats()
}
function toggleSleep(){
 if(room.dataset.place){$('line').textContent='Посплю дома!';return}
 const wasResting=!!state.nap;
 updateSleep();
 if(wasResting&&!state.nap)return;
 stopVoice();
 if(state.nap){
  clearTimeout(wakeTimer);
  state.nap=null;state.sleepClock=Date.now();player.volume=volume;
  $('line').textContent='Я уже встал!';model.act('wave')
 }else{
  if(state.sleep>=100){$('line').textContent='Я уже выспался!';model.act('jump');return}
  state.nap={from:state.sleep,start:Date.now()};
  wakeTimer=setTimeout(updateSleep,napDuration)
 }
 drawSleep();stats();
 if(state.nap)$('wake').focus({preventScroll:true})
}
$('bed').onclick=sleepStat.onclick=$('wake').onclick=toggleSleep;
document.addEventListener('keydown',e=>{if(state.nap&&e.key==='Escape')toggleSleep()});
document.addEventListener('visibilitychange',updateSleep);
window.addEventListener('pageshow',updateSleep);
modal.addEventListener('close',()=>{if(state.sleep<=20&&!voiceClip)$('line').textContent=sleepHint});
updateSleep();
if(state.nap)wakeTimer=setTimeout(updateSleep,Math.max(0,state.nap.start+napDuration-Date.now()));
setInterval(updateSleep,1000);
