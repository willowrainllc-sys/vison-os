/* Visio Voice — adult MAN, fluid, natural (Anthony 17:59 CST supersedes female). Never cheap/robotic. Selena Aria unchanged.
   Anthony 2026-12-26: "the voice sounds cheap and robotic" + "she is not
   listening, I keep saying hey vision".
   Seat truth: NVIDIA MagpieTTS is NOT installed on gen-x, so this is the
   best browser female voice, labeled honestly in the voice chip.
   Ranking: neural/natural female en-US first (Aria/Jenny/Ava/Emma online
   natural), then quality female system voices; male + robotic/eSpeak/
   festival voices excluded outright. Rate/pitch natural (0.98 / 1.0).
   One line = one speak (dedupe), captions always match the spoken line.
   Wake: "Hey Visio" AND "Hey Vision", interim+final handled, armed capture,
   mic-denied state honest on the pill. */
(function(){
'use strict';
var FEMALE=/\b(aria|jenny|ava|emma|samantha|zira|allison|susan|catherine|serena|female|woman|joanna|salli|kendra|amy|nicole)\b/i;
var ROBOTIC=/espeak|festival|mbrola|robot|synthesizer|default/i;
var RANK=[
 /microsoft christopher online.*natural/i,/microsoft eric online.*natural/i,
 /microsoft roger online.*natural/i,/microsoft guy online.*natural/i,
 /christopher online/i,/eric online/i,/roger online/i,/guy online/i,
 /microsoft christopher/i,/microsoft eric/i,/microsoft roger/i,/microsoft guy/i,
 /google uk english male/i,/daniel/i,/alex/i,/david/i,/male/i,/christopher/i,/eric/i];
function pickVoice(list){
 var en=(list||[]).filter(function(v){return /^en([-_]|$)/i.test(v.lang||'')&&
  !FEMALE.test(v.name)&&!ROBOTIC.test(v.name)});
 var us=en.filter(function(v){return /en[-_]US/i.test(v.lang)});
 var pool=us.length?us:en;
 for(var i=0;i<RANK.length;i++){var hit=pool.find(function(v){return RANK[i].test(v.name)});
  if(hit)return hit}
 return pool[0]||null}
var voices=[],chosen=null,speaking=false,wakeOn=false,armed=false,rec=null,
 restartT=null,lastWake=0,muted=false,micState='idle',lastSpeak={text:'',at:0};
function loadVoices(){try{voices=speechSynthesis.getVoices()||[]}catch(e){voices=[]}
 chosen=pickVoice(voices);renderChip();return chosen}
if('speechSynthesis' in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;
 var tries=0,iv=setInterval(function(){if(loadVoices()||++tries>24)clearInterval(iv)},250)}
function voiceInfo(){
 var magpie=!!(window.VISION_TTS_URL||localStorage.getItem('vision_tts_url'));
 return{engine:magpie?'magpie-host':'browser',
  voice:chosen?chosen.name:null,
  label:magpie?'the Magpie host voice':
   chosen?('browser voice '+chosen.name.replace(/^Microsoft\s+/i,'').replace(/\s*-\s*English.*$/i,'')):
   'browser voice (loading voice list)'}}
function caption(t){
 var say=document.getElementById('orbSay');if(say)say.textContent=t;
 var cap=document.getElementById('vgCaption');
 if(cap){cap.textContent='◎ '+t;cap.hidden=false;cap.classList.add('show');
  clearTimeout(caption._t);caption._t=setTimeout(function(){
   cap.classList.remove('show');cap.hidden=true},8000)}}
function chunks(t){return String(t).replace(/\s+/g,' ').match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[String(t)]}
function speakBrowser(t,done){
 if(!('speechSynthesis' in window)){done&&done(false);return}
 loadVoices();speechSynthesis.cancel();
 var parts=chunks(t),idx=0;
 (function next(){if(idx>=parts.length){speaking=false;done&&done(true);resumeWake();return}
  var u=new SpeechSynthesisUtterance(parts[idx++].trim());
  if(chosen)u.voice=chosen;u.lang='en-US';u.rate=0.98;u.pitch=0.95;u.volume=1;
  u.onstart=function(){speaking=true};u.onend=next;u.onerror=next;
  speechSynthesis.speak(u);
  var keep=setInterval(function(){if(!speechSynthesis.speaking)clearInterval(keep);
   else{speechSynthesis.pause();speechSynthesis.resume()}},10000);
 })()}
function speak(t){
 t=String(t||'').trim();if(!t)return;
 caption(t);
 if(muted)return;
 if(t===lastSpeak.text&&Date.now()-lastSpeak.at<2500)return; /* no double-speak */
 lastSpeak={text:t,at:Date.now()};
 setPill('speaking');
 var url=window.VISION_TTS_URL||localStorage.getItem('vision_tts_url');
 if(url){fetch(url.replace(/\/$/,'')+'/tts',{method:'POST',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({text:t.slice(0,600),voice:'Aria',language:'en-US'})})
  .then(function(r){if(!r.ok)throw 0;return r.blob()})
  .then(function(b){var a=new Audio(URL.createObjectURL(b));speaking=true;
   a.onended=a.onerror=function(){speaking=false;setPill(wakeOn?'listening':'idle');resumeWake()};a.play()})
  .catch(function(){speakBrowser(t,function(){setPill(wakeOn?'listening':'idle')})});return}
 speakBrowser(t,function(){setPill(wakeOn?'listening':'idle')})}
function setMuted(m){muted=!!m;if(m&&'speechSynthesis' in window)speechSynthesis.cancel();
 renderChip();return muted}
/* ---- wake word ---- */
var WAKE=/\b(hey|hello|ok|okay|hi)\s+(visio|vision)\b[,.!]?\s*/i;
function setPill(s){var p=document.getElementById('visionWakePill');if(!p)return;
 p.textContent=s==='listening'?'● HEY VISIO · LISTENING':
  s==='armed'?'● VISIO · YES ANTHONY?':
  s==='speaking'?'● VISIO · SPEAKING':
  s==='denied'?'○ MIC BLOCKED · TAP TO RETRY':
  s==='unsupported'?'○ MIC NEEDS CHROME/EDGE':
  '○ HEY VISIO · TAP FOR MIC';
 p.dataset.state=s;micState=s}
function pill(){
 if(!document.getElementById('visionWakePill')){
  var p=document.createElement('button');p.id='visionWakePill';p.type='button';
  p.title='Hey Visio / Hey Vision wake listening. One tap enables the mic (browser rule), then no buttons.';
  p.style.cssText='position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:75;max-width:calc(56vw - 18px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(8,10,18,.72);color:#d8ff3d;backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 10px 34px rgba(0,0,0,.5),0 0 22px rgba(139,61,255,.35),inset 0 1px 0 rgba(255,255,255,.25);border:1px solid rgba(216,255,61,.65);border-radius:999px;padding:9px 15px;font:800 12px system-ui;cursor:pointer';
  p.onclick=function(){wakeOn?disableWake():enableWake()};
  document.body.appendChild(p);setPill('idle')}
 renderChip()}
function renderChip(){
 var c=document.getElementById('visionVoiceChip');
 if(!c){if(!document.body)return;
  c=document.createElement('div');c.id='visionVoiceChip';
  c.style.cssText='position:fixed;right:12px;bottom:calc(52px + env(safe-area-inset-bottom,0px));z-index:75;display:flex;gap:6px;align-items:center;max-width:calc(72vw - 18px);background:rgba(8,10,18,.62);backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgba(139,61,255,.5);border-radius:999px;padding:5px 6px 5px 12px;box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.2);font:700 10.5px system-ui;color:#e9e4ff';
  c.innerHTML='<span id="visionVoiceLabel" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>'+
   '<button type="button" id="visionVoiceTest" style="background:linear-gradient(135deg,#d8ff3d,#14e0c8);border:0;border-radius:999px;padding:5px 11px;font:900 10.5px system-ui;color:#0a0f1c;cursor:pointer">▶ VOICE TEST</button>'+
   '<button type="button" id="visionVoiceMin" aria-label="Minimize voice chip" style="background:none;border:0;color:#cfc6ff;font:900 12px system-ui;cursor:pointer;padding:2px 5px">–</button>';
  document.body.appendChild(c);
  c.querySelector('#visionVoiceTest').onclick=function(){
   setMuted(false);
   speak('Voice check, Anthony. This is Visio, speaking in '+voiceInfo().label+'. Adult man voice, fluid and natural. Say Hey Visio and give me a task — I execute it.')};
  c.querySelector('#visionVoiceMin').onclick=function(){c.style.display='none';
   var p=document.getElementById('visionWakePill');
   if(p)p.title='Voice chip minimized. Double-click to bring it back.';
   if(p)p.ondblclick=function(){c.style.display='flex'}}}
 var lab=document.getElementById('visionVoiceLabel');
 if(lab)lab.textContent='♪ VISIO VOICE · '+voiceInfo().label+(muted?' · MUTED':'')}
function handleTranscript(t,final){
 t=String(t||'');var m=t.match(WAKE);
 if(m){
  var rest=t.slice(m.index+m[0].length).trim();
  if(rest.length>2){if(final){armed=false;lastWake=Date.now();dispatch(rest)}else setPill('armed');return}
  if(Date.now()-lastWake>2500){lastWake=Date.now();armed=true;setPill('armed');
   if(final)speak('Yes, Anthony?')}
  return}
 if(armed&&final&&t.trim().length>2){armed=false;dispatch(t.trim())}}
function dispatch(cmd){setPill('speaking');
 if(window.__visionAgent&&window.__visionAgent.execute)window.__visionAgent.execute(cmd,'voice');
 else if(window.__visionTalk&&window.__visionTalk.talkTurn)window.__visionTalk.talkTurn(cmd);
 else caption('Heard the command. Agent router still loading — say it once more.')}
function startRec(){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){setPill('unsupported');return false}
 try{if(rec)rec.stop()}catch(e){}
 rec=new SR();rec.lang='en-US';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
 rec.onstart=function(){setPill(armed?'armed':'listening')};
 rec.onaudiostart=function(){setPill(armed?'armed':'listening')};
 rec.onspeechstart=function(){setPill('armed')};
 rec.onresult=function(e){
  for(var i=e.resultIndex;i<e.results.length;i++){
   var tr=e.results[i][0].transcript;
   if(!e.results[i].isFinal)caption('◎ '+tr);
   if(!speaking)handleTranscript(tr,e.results[i].isFinal)}};
 rec.onerror=function(e){
  if(e.error==='no-speech'||e.error==='network'||e.error==='aborted'){
   if(wakeOn)setPill('listening');return}
  if(e.error==='not-allowed'||e.error==='service-not-allowed'){
   wakeOn=false;localStorage.removeItem('vision_wake');setPill('denied');
   caption('Mic blocked by the browser, Anthony. Tap the HEY VISIO pill and allow the mic — then I listen hands-free.')}};
 rec.onend=function(){if(wakeOn&&!speaking){clearTimeout(restartT);
  restartT=setTimeout(function(){if(wakeOn)startRec()},350)}};
 try{rec.start();return true}
 catch(e){return false}}
function resumeWake(){if(wakeOn)setTimeout(function(){if(wakeOn&&!speaking)startRec()},300)}
function enableWake(){wakeOn=true;armed=true;localStorage.setItem('vision_wake','1');
 caption('Mic starting, Anthony — talk when the pill says LISTENING.');
 if(!startRec()){setPill('unsupported');caption('Wake listening needs Chrome or Edge, Anthony. Type commands and I still execute them.');return}}
function disableWake(){wakeOn=false;armed=false;localStorage.removeItem('vision_wake');
 try{rec&&rec.stop()}catch(e){} setPill('idle')}
document.addEventListener('DOMContentLoaded',function(){pill();
 if(localStorage.getItem('vision_wake')==='1'){wakeOn=true;
  if(!startRec())setPill('idle')}});
if(document.readyState!=='loading')pill();
window.__visionVoice={speak:speak,enableWake:enableWake,disableWake:disableWake,
 setMuted:setMuted,voiceInfo:voiceInfo,
 get voice(){return chosen?chosen.name:null},get wakeOn(){return wakeOn},
 get micState(){return micState},get muted(){return muted},
 _test:{handleTranscript:handleTranscript,loadVoices:loadVoices,pickVoice:pickVoice,WAKE:WAKE}};
})();
