/* Visio Voice + Wake — adult MAN voice, fluid/natural (Anthony 17:59 CST).
   WAKE FIX 2026-12-26 19:39 CST — Anthony: "I keep saying hello Visio and
   the mf won't respond or isn't truly working." Root causes fixed:
   1) Script only loaded on /command — now also public/mobile/workspace.
   2) Wake regex only exact "visio|vision" — Chrome hears "hello Visio" as
      viso/vizio/video/vizyo. Fuzzy variants + bare "Visio" now wake.
   3) Pill tap toggled wake OFF when mic was dead — tap now (re)enables
      unless truly listening.
   4) No mic-permission preflight — one tap runs getUserMedia (real prompt)
      then starts recognition. Pill state is HONEST: LISTENING only after
      recognition onstart; auto-restore only if permission already granted.
   5) Final transcript was invisible — live transcript bar shows heard text.
   6) Android Chrome ends recognition per utterance / sometimes never sends
      final — auto-restart with backoff + interim dispatch after silence.
   7) Own-voice echo ignored; results ignored while speaking. */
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
 recActive=false,restartT=null,interimT=null,armedT=null,lastWake=0,muted=false,
 micState='idle',lastSpeak={text:'',at:0},speakEndAt=0,lastDispatch={key:'',at:0},
 restartFails=0;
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
function transcript(t,final){
 var bar=document.getElementById('visionTranscript');
 if(!bar){if(!document.body)return;
  bar=document.createElement('div');bar.id='visionTranscript';
  bar.style.cssText='position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:75;max-width:min(62vw,520px);background:rgba(8,10,18,.78);color:#fff;backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgba(20,224,200,.55);border-radius:16px;padding:9px 13px;font:700 13px system-ui;box-shadow:0 10px 34px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.22)';
  document.body.appendChild(bar)}
 bar.textContent=(final?'🎙 Heard: ':'🎙 Hearing: ')+t;
 bar.style.opacity='1';clearTimeout(transcript._t);
 transcript._t=setTimeout(function(){bar.style.opacity='.55'},final?9000:4000)}
function chunks(t){return String(t).replace(/\s+/g,' ').match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[String(t)]}
function speakBrowser(t,done){
 if(!('speechSynthesis' in window)){done&&done(false);return}
 loadVoices();speechSynthesis.cancel();
 var parts=chunks(t),idx=0;
 (function next(){if(idx>=parts.length){speaking=false;speakEndAt=Date.now();done&&done(true);return}
  var u=new SpeechSynthesisUtterance(parts[idx++].trim());
  if(chosen)u.voice=chosen;u.lang='en-US';u.rate=0.98;u.pitch=0.95;u.volume=1;
  u.onstart=function(){speaking=true};u.onend=next;u.onerror=next;
  speechSynthesis.speak(u)})()}
function speak(t){
 t=String(t||'').trim();if(!t)return;
 caption(t);
 if(muted)return;
 if(t===lastSpeak.text&&Date.now()-lastSpeak.at<2500)return;
 lastSpeak={text:t,at:Date.now()};
 setPill('speaking');
 var url=window.VISION_TTS_URL||localStorage.getItem('vision_tts_url');
 if(url){fetch(url.replace(/\/$/,'')+'/tts',{method:'POST',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({text:t.slice(0,600),voice:'Aria',language:'en-US'})})
  .then(function(r){if(!r.ok)throw 0;return r.blob()})
  .then(function(b){var a=new Audio(URL.createObjectURL(b));speaking=true;
   a.onended=a.onerror=function(){speaking=false;speakEndAt=Date.now();setPill(recActive?'listening':'idle')};a.play()})
  .catch(function(){speakBrowser(t,function(){setPill(recActive?'listening':'idle')})});return}
 speakBrowser(t,function(){setPill(recActive?'listening':'idle')})}
function setMuted(m){muted=!!m;if(m&&'speechSynthesis' in window)speechSynthesis.cancel();
 renderChip();return muted}
/* ---- wake word: greeting optional for Visio variants, required for
   vision/video (common words / common mis-hearing) ---- */
var WAKE=/\b(?:(?:hey|hello|hi|yo|ok|okay)\s+(?:visio|viso|vizio|vizyo|visyo|vision|vison|vishon|bizio|video)|(?:visio|viso|vizio|vizyo|visyo|bizio))\b[,.!]?\s*/i;
function setPill(s){micState=s;var p=document.getElementById('visionWakePill');if(!p)return;
 p.textContent=s==='listening'?'● LISTENING · SAY HELLO VISIO':
  s==='armed'?'● VISIO · YES ANTHONY? TALK':
  s==='speaking'?'● VISIO · SPEAKING':
  s==='starting'?'◐ MIC STARTING…':
  s==='denied'?'○ MIC BLOCKED · TAP + ALLOW MIC':
  s==='unsupported'?'○ MIC NEEDS CHROME/EDGE':
  '○ TAP ONCE · HELLO VISIO MIC';
 p.dataset.state=s}
function pill(){
 if(!document.getElementById('visionWakePill')){
  var p=document.createElement('button');p.id='visionWakePill';p.type='button';
  p.title='Tap once, allow mic, then say Hello Visio hands-free. Tap while listening to turn off.';
  p.style.cssText='position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:76;max-width:calc(56vw - 18px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(8,10,18,.78);color:#d8ff3d;backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 10px 34px rgba(0,0,0,.5),0 0 22px rgba(139,61,255,.35),inset 0 1px 0 rgba(255,255,255,.25);border:1px solid rgba(216,255,61,.65);border-radius:999px;padding:10px 16px;font:800 12px system-ui;cursor:pointer';
  p.onclick=function(){
   /* FIX: dead mic + tap = re-enable, never toggle off into silence */
   if(recActive&&(micState==='listening'||micState==='armed'))disableWake();
   else enableWake()};
  document.body.appendChild(p);setPill(micState)}
 renderChip()}
function renderChip(){
 var c=document.getElementById('visionVoiceChip');
 if(!c){if(!document.body)return;
  c=document.createElement('div');c.id='visionVoiceChip';
  c.style.cssText='position:fixed;right:12px;bottom:calc(54px + env(safe-area-inset-bottom,0px));z-index:75;display:flex;gap:6px;align-items:center;max-width:calc(72vw - 18px);background:rgba(8,10,18,.62);backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgba(139,61,255,.5);border-radius:999px;padding:5px 6px 5px 12px;box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.2);font:700 10.5px system-ui;color:#e9e4ff';
  c.innerHTML='<span id="visionVoiceLabel" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>'+
   '<button type="button" id="visionVoiceTest" style="background:linear-gradient(135deg,#d8ff3d,#14e0c8);border:0;border-radius:999px;padding:5px 11px;font:900 10.5px system-ui;color:#0a0f1c;cursor:pointer">▶ VOICE TEST</button>'+
   '<button type="button" id="visionVoiceMin" aria-label="Minimize voice chip" style="background:none;border:0;color:#cfc6ff;font:900 12px system-ui;cursor:pointer;padding:2px 5px">–</button>';
  document.body.appendChild(c);
  c.querySelector('#visionVoiceTest').onclick=function(){
   setMuted(false);
   speak('Voice check, Anthony. This is Visio. Tap the mic pill once, allow the mic, then say Hello Visio and give me a task. I execute it.')};
  c.querySelector('#visionVoiceMin').onclick=function(){c.style.display='none';
   var p=document.getElementById('visionWakePill');
   if(p){p.title='Voice chip minimized. Double-click to bring it back.';
    p.ondblclick=function(){c.style.display='flex'}}}}
 var lab=document.getElementById('visionVoiceLabel');
 if(lab)lab.textContent='♪ VISIO VOICE · '+voiceInfo().label+(muted?' · MUTED':'')}
function arm(){
 armed=true;lastWake=Date.now();setPill('armed');
 clearTimeout(armedT);armedT=setTimeout(function(){
  armed=false;if(recActive&&!speaking)setPill('listening')},12000)}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
function isEcho(t){
 var n=norm(t);if(!n||Date.now()-lastSpeak.at>8000)return false;
 return norm(lastSpeak.text).indexOf(n)>-1&&n.length>3}
function handleTranscript(t,final){
 t=String(t||'').trim();if(!t)return;
 transcript(t,final);
 if(isEcho(t))return;
 var m=t.match(WAKE);
 if(m){
  var rest=t.slice(m.index+m[0].length).trim();
  if(rest.length>2){
   if(final){clearTimeout(interimT);armed=false;dispatch(rest)}
   else{arm();clearTimeout(interimT);
    /* Android sometimes never sends final — dispatch interim on silence */
    interimT=setTimeout(function(){if(armed){armed=false;dispatch(rest)}},1500)}
   return}
  if(final&&Date.now()-lastWake>2000){arm();speak('Yes, Anthony?')}
  else if(!final)arm();
  return}
 if(armed&&t.length>2){
  if(final){clearTimeout(interimT);armed=false;dispatch(t)}
  else{clearTimeout(interimT);
   interimT=setTimeout(function(){if(armed){armed=false;dispatch(t)}},1500)}}}
function dispatch(cmd){
 var key=norm(cmd);
 if(key===lastDispatch.key&&Date.now()-lastDispatch.at<4000)return;
 lastDispatch={key:key,at:Date.now()};
 transcript('Hello Visio — '+cmd,true);
 if(window.__visionAgent&&window.__visionAgent.execute){
  window.__visionAgent.execute(cmd,'voice');return}
 if(window.__visionTalk&&window.__visionTalk.talkTurn){
  window.__visionTalk.talkTurn(cmd);return}
 /* public/mobile fallback: still answer, never silence */
 if(/date|time|day/.test(key)){
  speak('Anthony, it is '+new Date().toLocaleString('en-US',
   {weekday:'long',month:'long',day:'numeric',year:'numeric',hour:'numeric',
    minute:'2-digit',timeZone:'America/Chicago'})+' Chicago time.');return}
 speak('Heard you, Anthony: '+cmd+'. Opening your command deck to execute it.');
 setTimeout(function(){location.href='/owner?next=/command'},1200)}
function startRec(){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){setPill('unsupported');return false}
 try{if(rec)rec.abort()}catch(e){}
 rec=new SR();rec.lang='en-US';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=3;
 rec.onstart=function(){recActive=true;restartFails=0;
  if(!speaking)setPill(armed?'armed':'listening')};
 rec.onaudiostart=function(){recActive=true;if(!speaking)setPill(armed?'armed':'listening')};
 rec.onresult=function(e){
  for(var i=e.resultIndex;i<e.results.length;i++){
   /* pick alternative that contains wake word if present */
   var best=e.results[i][0].transcript;
   for(var a=1;a<e.results[i].length;a++){
    if(WAKE.test(e.results[i][a].transcript)){best=e.results[i][a].transcript;break}}
   /* HELP-MODE BARGE-IN FIX 2026-12-26 20:07 CST — Anthony: "I keep
      saying hey visio and won't answer saying in Visio help mode."
      Help tips speaking used to DROP every recognition result, so a
      wake spoken during a tip vanished. Now a real wake (not echo of
      Visio's own speech) cancels the tip and executes. Non-wake
      results while speaking are still ignored (own-voice echo). */
   if(speaking||Date.now()-speakEndAt<400){
    if(!(WAKE.test(best)&&!isEcho(best)))continue;
    try{speechSynthesis.cancel()}catch(err){}
    speaking=false;speakEndAt=0}
   handleTranscript(best,e.results[i].isFinal)}};
 rec.onerror=function(e){
  if(e.error==='not-allowed'||e.error==='service-not-allowed'){
   wakeOn=false;recActive=false;localStorage.removeItem('vision_wake');setPill('denied');
   caption('Mic blocked, Anthony. Tap the mic pill, choose Allow, then say Hello Visio.')}
  /* no-speech/network/aborted: onend restarts, pill stays honest via recActive */};
 rec.onend=function(){recActive=false;
  if(wakeOn){clearTimeout(restartT);
   var wait=Math.min(400+restartFails*400,3000);restartFails++;
   restartT=setTimeout(function(){if(wakeOn)startRec()},wait)}
  else if(micState!=='denied'&&micState!=='unsupported')setPill('idle')};
 try{rec.start();return true}
 catch(e){recActive=false;return false}}
function enableWake(){
 wakeOn=true;localStorage.setItem('vision_wake','1');setPill('starting');
 caption('Starting mic, Anthony — allow it, then say Hello Visio.');
 var go=function(){if(!startRec()){
   setPill('unsupported');
   caption('Wake listening needs Chrome or Edge, Anthony. Type commands and I still execute them.')}};
 if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
  var settled=false;
  setTimeout(function(){if(!settled){settled=true;go()}},4000);
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
   stream.getTracks().forEach(function(tr){tr.stop()});
   if(!settled){settled=true;go()}})
  .catch(function(){wakeOn=false;localStorage.removeItem('vision_wake');setPill('denied');
   caption('Mic blocked, Anthony. Tap the mic pill and choose Allow — then Hello Visio works hands-free.')})}
 else go()}
function disableWake(){wakeOn=false;armed=false;recActive=false;
 localStorage.removeItem('vision_wake');clearTimeout(restartT);clearTimeout(interimT);
 try{rec&&rec.stop()}catch(e){} setPill('idle');
 caption('Mic off, Anthony. Tap the pill once to turn Hello Visio back on.')}
function boot(){pill();
 /* honest auto-restore: only if mic permission already granted */
 if(localStorage.getItem('vision_wake')==='1'&&navigator.permissions&&navigator.permissions.query){
  navigator.permissions.query({name:'microphone'}).then(function(st){
   if(st.state==='granted'){wakeOn=true;setPill('starting');startRec()}
   else setPill('idle')}).catch(function(){setPill('idle')})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
window.__visionVoice={speak:speak,enableWake:enableWake,disableWake:disableWake,
 setMuted:setMuted,voiceInfo:voiceInfo,
 get voice(){return chosen?chosen.name:null},get wakeOn(){return wakeOn},
 get micState(){return micState},get recActive(){return recActive},
 get armed(){return armed},get muted(){return muted},
 _test:{handleTranscript:handleTranscript,loadVoices:loadVoices,pickVoice:pickVoice,
  WAKE:WAKE,simulate:function(t,final){handleTranscript(t,final!==false)}}};
})();
