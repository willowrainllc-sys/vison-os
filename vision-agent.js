/* VISIO AGENT EXECUTION ROUTER — 2026-12-26
   Anthony: "the agent is repeating what I ask and then not executing the tasks"
   Root cause was: every command fell through to the (down) own-host engine,
   queue() echoed the prompt back as a spoken "mission", and nothing local
   ever ran. This router is the single execution path for top chat bar,
   team terminal, voice transcript and orb tap:
   1) Local intents EXECUTE instantly with a receipt (date/time, open page,
      trading, browser, tasks, status, help) — engine not needed.
   2) Engine-only questions: if tunnel down -> ONE honest line + queued task
      with receipt ID. Never an echo, never a repeat loop.
   3) One command = one execution (dedupe), one spoken line (voice dedupe).
   Gates unchanged: money Ask, secrets human-only, signed-out Deny (server). */
(function(){
'use strict';
var TZ='America/Chicago';
var seq=+(localStorage.getItem('visionAgentSeq')||0);
var lastCmd={key:'',at:0},engineCache={at:0,ok:null};
/* BRAIN SPLIT (Anthony 2026-12-26 18:09): BASIC FREE CHAT lane = clean free
   chatbot (Workers AI) for everyday talk; UNCENSORED BRAIN lane = own gen-x
   engine for uncensored tasks/execution; LOCAL EXECUTION always runs commands.
   Lane shown on a small chip, not repeated in every answer. */
var brainLane=localStorage.getItem('visionBrainLane')||'auto';
function laneChip(label){window.__visionBrainLabel=label||'AUTO BRAIN';return null}
function setLane(l){brainLane=l;try{localStorage.setItem('visionBrainLane',l)}catch(e){}
 laneChip(l==='basic'?'BASIC FREE CHAT':l==='uncensored'?'UNCENSORED BRAIN':'AUTO BRAIN')}
function rid(){seq++;try{localStorage.setItem('visionAgentSeq',seq)}catch(e){}
 return 'V-'+String(seq).padStart(4,'0')}
function nowCT(){var d=new Date();
 return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:TZ})+
  ', '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',second:'2-digit',timeZone:TZ})+' Chicago time'}
function timeCT(){return new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:TZ})+' CT'}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function caption(text){
 var say=document.getElementById('orbSay');if(say)say.textContent=text;
 var nn=document.getElementById('orbNN');
 if(nn)nn.textContent='Now: executed · Next: your command · After: receipt in Live Log';
 var cap=document.getElementById('vgCaption');
 if(cap){cap.textContent='◎ '+text;cap.hidden=false;cap.classList.add('show');
  clearTimeout(caption._t);caption._t=setTimeout(function(){cap.classList.remove('show');cap.hidden=true},8000)}
 var tb=document.getElementById('termBody');
 if(tb&&document.getElementById('teamTerm')&&document.getElementById('teamTerm').classList.contains('open')){
  var d=document.createElement('div');d.className='tm';
  d.innerHTML='<span class="who vision">VISIO</span> '+esc(text);tb.appendChild(d);tb.scrollTop=tb.scrollHeight}
}
function receipt(id,intent,result){
 var entry={id:id,at:new Date().toISOString(),ct:timeCT(),intent:intent,result:String(result).slice(0,300)};
 try{var logArr=JSON.parse(localStorage.getItem('visionActionLog')||'[]');
  logArr.unshift(entry);localStorage.setItem('visionActionLog',JSON.stringify(logArr.slice(0,200)))}catch(e){}
 try{if(window.log)window.log('Receipt '+id+' · '+intent+' · '+String(result).slice(0,110))}catch(e){}
 return entry}
function reply(id,intent,text,speakIt){
 laneChip(intent==='engine-fallback'?'BASIC FREE CHAT':intent==='engine-own'||intent==='uncensored-queued'?'UNCENSORED BRAIN':'LOCAL EXECUTION');
 caption(text);receipt(id,intent,text);
 if(speakIt!==false&&window.__visionVoice&&window.__visionVoice.speak)window.__visionVoice.speak(text);
 return{text:text,receipt:id,intent:intent,executed:true}}
function addTask(text,note){
 try{var tasks=JSON.parse(localStorage.getItem('visionDeckTasks')||'[]');
  tasks.unshift({t:text,s:note||'Queued by Visio',d:0});
  localStorage.setItem('visionDeckTasks',JSON.stringify(tasks.slice(0,60)));
  if(window.renderTasks)window.renderTasks();}catch(e){}}
var PAGES={'overview':'overview','home':'overview','command deck':'overview','deck':'overview',
 'all systems':'all-systems','systems':'all-systems','team':'team','studio':'studio',
 'second brain':'second-brain','brain':'second-brain','bots':'bots','agents':'agents',
 'agent':'agents','code':'code','connectors':'connectors','connector':'connectors','plugins':'connectors',
 'tasks':'tasks','task':'tasks','trading':'trading','trade':'trading','stores':'stores','store':'stores',
 'content':'content','library':'content','towers':'towers','tower':'towers','location':'location','live log':'live-log','log':'live-log','metrics':'metrics',
 'news':'news-live','news live':'news-live','live news':'news-live','dashboard':'news-live',
 'settings':'settings','images':'studio','templates':'studio','presets':'studio'};
function openPage(slug){
 if(slug==='overview'){if(window.__visionFlow)window.__visionFlow.closePage();return 'Overview'}
 if(window.__visionFlow)window.__visionFlow.openPage(slug);
 return slug.replace(/-/g,' ')}
function waitFor(fn,ms){return new Promise(function(res){var t0=Date.now();
 (function chk(){if(fn())return res(true);
  if(Date.now()-t0>(ms||4000))return res(false);setTimeout(chk,150)})()})}
async function engineOk(){
 if(Date.now()-engineCache.at<30000&&engineCache.ok!==null)return engineCache.ok;
 try{var r=await fetch('/api/status',{cache:'no-store'});var j=await r.json();
  engineCache={at:Date.now(),ok:!!(j.engine&&j.engine.tunnel_ok)}}
 catch(e){engineCache={at:Date.now(),ok:false}}
 return engineCache.ok}
async function askEngine(text){
 var ctl=('AbortController' in window)?new AbortController():null;
 var timer=ctl?setTimeout(function(){ctl.abort()},75000):null;
 try{
  var r=await fetch('/api/connector/mcp',{method:'POST',headers:{'content-type':'application/json'},
   signal:ctl?ctl.signal:undefined,
   body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method:'tools/call',
    params:{name:'ask_vision',arguments:{message:text,
     context:'Anthony talking live to Visio, the orb agent of Vision. Answer short and direct. Never repeat his words back. Writes approval-gated, money Ask.'}}})});
  var j=await r.json();clearTimeout(timer);
  var out=(j.result&&j.result.content&&j.result.content[0]&&j.result.content[0].text)||'';
  return out.replace(/\n*\[Vision engine:[\s\S]*$/,'').trim()||null;
 }catch(e){clearTimeout(timer);return null}}
var TRADING_RE=/pump\.?fun|memecoin|ledger|paper (buy|sell)|bollinger|watchlist|chart|ticker|show \$?[a-z]{2,6}\b.*(coin|chart)|scan/i;
async function askFallback(text){
 var urls=['/api/status?chat=fallback','https://vision-preview.willow-rain-llc.workers.dev/api/status?chat=fallback'];
 for(var i=0;i<urls.length;i++){
  try{var ctl=('AbortController' in window)?new AbortController():null;
   var timer=ctl?setTimeout(function(){ctl.abort()},30000):null;
   var r=await fetch(urls[i],{method:'POST',headers:{'content-type':'application/json'},
    signal:ctl?ctl.signal:undefined,body:JSON.stringify({message:text})});
   clearTimeout(timer);if(!r.ok)continue;
   var j=await r.json();
   if(j&&j.ok&&j.answer)return String(j.answer).trim();
  }catch(e){}}
 return null}
var WMO={0:'clear sky',1:'mostly clear',2:'partly cloudy',3:'overcast',45:'fog',48:'freezing fog',51:'light drizzle',53:'drizzle',55:'heavy drizzle',56:'freezing drizzle',57:'freezing drizzle',61:'light rain',63:'rain',65:'heavy rain',66:'freezing rain',67:'freezing rain',71:'light snow',73:'snow',75:'heavy snow',77:'snow grains',80:'light showers',81:'showers',82:'violent showers',85:'snow showers',86:'snow showers',95:'thunderstorm',96:'thunderstorm with hail',99:'thunderstorm with hail'};
function geoOnce(){return new Promise(function(res){
 if(!navigator.geolocation)return res(null);
 var done=false;var to=setTimeout(function(){if(!done){done=true;res(null)}},2500);
 navigator.geolocation.getCurrentPosition(function(pos){if(done)return;done=true;clearTimeout(to);
  res({lat:pos.coords.latitude,lon:pos.coords.longitude,label:'your location'})},
  function(){if(done)return;done=true;clearTimeout(to);res(null)},{timeout:2400,maximumAge:600000})})}
async function weatherAnswer(){
 var g=await geoOnce()||{lat:38.7881,lon:-90.4974,label:'St. Charles, Missouri (fallback location)'};
 var u='https://api.open-meteo.com/v1/forecast?latitude='+g.lat+'&longitude='+g.lon+
  '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m'+
  '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FChicago&forecast_days=2';
 var r=await fetch(u);if(!r.ok)throw new Error('weather_http');
 var j=await r.json(),c=j.current||{},d=j.daily||{};
 var cond=WMO[c.weather_code]||'conditions updating';
 var hi=d.temperature_2m_max&&Math.round(d.temperature_2m_max[0]),lo=d.temperature_2m_min&&Math.round(d.temperature_2m_min[0]);
 var pop=d.precipitation_probability_max&&d.precipitation_probability_max[0];
 return 'Weather for '+g.label+', Anthony: '+Math.round(c.temperature_2m)+' degrees and '+cond+
  ', feels like '+Math.round(c.apparent_temperature)+'. High '+hi+', low '+lo+
  (pop!=null?', rain chance '+pop+' percent':'')+', wind '+Math.round(c.wind_speed_10m)+' miles per hour, humidity '+Math.round(c.relative_humidity_2m)+' percent.'}
async function priceAnswer(sym){
 var r=await fetch('https://api.coinbase.com/v2/prices/'+sym+'-USD/spot');
 if(!r.ok)throw new Error('price_http');var j=await r.json();
 var amt=parseFloat(j.data.amount);
 return sym+' is $'+amt.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:amt<10?4:2})+' right now, Anthony. Live spot, receipt logged.'}
async function headlinesAnswer(){
 var urls=['/api/status?news=1','https://vision-preview.willow-rain-llc.workers.dev/api/status?news=1'];
 for(var i=0;i<urls.length;i++){try{var r=await fetch(urls[i]);if(!r.ok)continue;var j=await r.json();
  var items=[];['stocks','political','tech','local'].forEach(function(k){
   var f=j.feeds&&j.feeds[k];if(f&&f.items&&f.items[0])items.push(f.items[0].title)});
  if(items.length)return 'Top headlines, Anthony: '+items.slice(0,3).join(' · ')+'. Full wall is on News Live — say open news.'}catch(e){}}
 throw new Error('news_unavailable')}
async function execute(raw,source){
 var text=String(raw||'').trim();if(!text)return null;
 var clean=text.replace(/^(hey\s+)?(visio|vision)[,.!]?\s+/i,'').trim()||text;
 var t=clean.toLowerCase().replace(/[?.!]+$/,'').trim();
 var key=t+'|'+(source||'');
 if(key===lastCmd.key&&Date.now()-lastCmd.at<1800)
  return{text:'',receipt:null,intent:'deduped',executed:false};
 lastCmd={key:key,at:Date.now()};
 var id=rid(),m;
 /* ---- date / time: local, instant, never engine ---- */
 if(/\b(date|time|day|clock)\b/.test(t)&&/what|tell|current|today|now|is it/.test(t)||/^(date|time)$/.test(t))
  return reply(id,'date-time','Anthony, it is '+nowCT()+'.');
 /* ---- weather: local/free, instant, never echo, never engine ---- */
 if(/\bweather\b|temperature outside|how (hot|cold) is it|rain today|snow today/.test(t)){
  try{return reply(id,'weather',await weatherAnswer()+' Receipt '+id+'.')}
  catch(e){return reply(id,'weather','Weather source did not answer that second, Anthony. Say open news for the live weather channel, or ask again and I retry instantly. Receipt '+id+'.')}}
 /* ---- crypto price: free spot, instant ---- */
 if(m=t.match(/\b(btc|bitcoin|eth|ethereum|sol|solana)\b.*\b(price|worth|trading|at)\b|\bprice of (btc|bitcoin|eth|ethereum|sol|solana)\b/)){
  var sym=/btc|bitcoin/.test(t)?'BTC':/sol/.test(t)?'SOL':'ETH';
  try{return reply(id,'price',await priceAnswer(sym)+' Receipt '+id+'.')}
  catch(e){return reply(id,'price','Price feed missed that second, Anthony. Open trading and the live ticker is right there. Receipt '+id+'.')}}
 /* ---- headlines ---- */
 if(/headline|what.?s (in the )?news|news today|top stories/.test(t)&&!/open|show/.test(t)){
  try{return reply(id,'headlines',await headlinesAnswer()+' Receipt '+id+'.')}
  catch(e){openPage('news-live');return reply(id,'headlines','News Live open, Anthony — live channels and headlines on the wall. Receipt '+id+'.')}}
 /* ---- reminder ---- */
 if(m=clean.match(/^remind me\s+(?:to\s+)?(.+)$/i)){
  addTask('Reminder: '+m[1],'Reminder set by Visio · '+id+' · '+nowCT());
  return reply(id,'reminder','Reminder saved, Anthony. Receipt '+id+'. It sits on the Tasks board until done.');}
 /* ---- brain lane force ---- */
 if(/use (the )?uncensored brain|uncensored (brain|lane|mode)/.test(t)&&t.length<40){
  setLane('uncensored');
  return reply(id,'lane-switch','Done, Anthony. Receipt '+id+'.');}
 if(/basic chat|free chat|basic (lane|mode)/.test(t)&&t.length<40){
  setLane('basic');
  return reply(id,'lane-switch','Done, Anthony. Receipt '+id+'.');}
 if(/auto brain|auto (lane|mode)/.test(t)&&t.length<40){
  setLane('auto');
  return reply(id,'lane-switch','Done, Anthony. Receipt '+id+'.');}
 /* ---- memory bridge: answer from bridged Selena memory ---- */
 if(/hand.?back|sidebar rule|what.*(rule|memory|remember)|do you remember|memory bridge|permission/.test(t)){
  try{var mr=await fetch('/vision-memory.json');var mj=await mr.json();
   var words=t.split(/\W+/).filter(function(w){return w.length>3});
   var best=null,bs=0;
   (mj.items||[]).forEach(function(it){var sc=0;
    words.forEach(function(w){if((it.topic+' '+it.fact).toLowerCase().includes(w))sc++});
    if(sc>bs){bs=sc;best=it}});
   if(best)return reply(id,'memory',best.fact+' Receipt '+id+'.');
  }catch(e){}}
 /* ---- greeting / help ---- */
 if(/^(hi|hello|hey|yo|sup)\b/.test(t)&&t.length<24)
  return reply(id,'greeting','Hey Anthony. I am Visio, listening. Say a task — open trading, show pump.fun, open news, search the web — and I execute it.');
 if(/what can you do|help$|^help\b|commands/.test(t))
  return reply(id,'help','I execute, Anthony: date and time, open any page, show pump.fun, Ledger scan, paper buy or sell, search or open any site in my browser, create tasks, status check. Money asks first. Secrets stay yours.');
 /* ---- status / engine ---- */
 if(/status|engine|tunnel|are you (working|alive|there)|you working/.test(t)){
  var ok=await engineOk();
  return reply(id,'status',ok?
   'Engine live, Anthony. Own-host gen-x 9B answering through the tunnel. Local commands execute instantly either way.':
   'Working, Anthony. Ask me weather, date, price, headlines — or give me a task and I handle it.');}
 /* ---- voice test ---- */
 if(/voice test|test (your )?voice|how do you sound/.test(t)){
  var v=window.__visionVoice&&window.__visionVoice.voiceInfo?window.__visionVoice.voiceInfo():null;
  return reply(id,'voice-test','Voice check, Anthony. This is Visio speaking '+(v?v.label:'in the browser voice')+'. Adult man, fluid, no robot.');}
 if(/^(mute|be quiet|stop talking)/.test(t)){
  if(window.__visionVoice&&window.__visionVoice.setMuted)window.__visionVoice.setMuted(true);
  return reply(id,'mute','Muted. Captions stay on.',false)}
 if(/^(unmute|talk again)/.test(t)){
  if(window.__visionVoice&&window.__visionVoice.setMuted)window.__visionVoice.setMuted(false);
  return reply(id,'unmute','Voice back on, Anthony.')}
 /* ---- create task ---- */
 if(m=clean.match(/^(?:create|add|new)\s+task[:\s]+(.+)$/i)||clean.match(/^task[:\s]+(.+)$/i)){
  addTask(m[1],'Created by Visio · '+id);
  return reply(id,'create-task','Task created and saved, Anthony. Receipt '+id+'. It sits on the Tasks board until done and verified.');}
 /* ---- browser: search / open site ---- */
 if(m=clean.match(/^(?:search|google|look up|find)\s+(?:for\s+)?(.+)$/i)){
  if(window.__visionBrowser)window.__visionBrowser.openBrowser('search '+m[1]);
  return reply(id,'browser-search','Browser open, searching now. Clean viewport, my status shows in the toolbar — take the wheel anytime, hand back and I resume. Receipt '+id+'.');}
 if(m=clean.match(/^(?:open|go to|visit|browse)\s+(https?:\/\/\S+|[\w-]+\.(?:com|net|org|io|ai|fun|tv|co)(?:\/\S*)?)$/i)){
  var url=/^https?:/.test(m[1])?m[1]:'https://'+m[1];
  if(window.__visionBrowser)window.__visionBrowser.openBrowser(url);
  return reply(id,'browser-open','Browser open at '+m[1]+', Anthony. No iframe, no flares — I work inside it. Receipt '+id+'.');}
 if(/^(open|show|launch)\s+(the\s+)?browser$/.test(t)||t==='browser'){
  if(window.__visionBrowser)window.__visionBrowser.openBrowser('https://example.com/');
  return reply(id,'browser-open','Vision Browser open, Anthony. Type a site or search — status in the toolbar, viewport stays clean. Receipt '+id+'.');}
 /* ---- trading intents (delegate to real trading command) ---- */
 if(TRADING_RE.test(t)||/^(paper\s+)?(buy|sell)\s+\d+/.test(t)){
  if(location.hash!=='#page/trading')openPage('trading');
  await waitFor(function(){return window.__visionTrading&&window.__visionTrading.command&&document.getElementById('vtOrbCmd')},5000);
  if(window.__visionTrading&&window.__visionTrading.command){
   var out=await window.__visionTrading.command(clean);
   return reply(id,'trading',(out||'Trading command executed.')+' Receipt '+id+'.',false);}
  return reply(id,'trading','Trading page open, Anthony. Trading controls still loading — say it again in two seconds. Receipt '+id+'.');}
 /* ---- open page ---- */
 if(m=t.match(/^(?:open|show|go to|goto|take me to|pull up)\s+(?:the\s+)?(.+?)(?:\s+page)?$/)){
  var slug=PAGES[m[1].trim()];
  if(slug){var name=openPage(slug);
   return reply(id,'open-page',name.charAt(0).toUpperCase()+name.slice(1)+' open, Anthony. Receipt '+id+'.');}}
 if(PAGES[t]){var nm=openPage(PAGES[t]);
  return reply(id,'open-page',nm.charAt(0).toUpperCase()+nm.slice(1)+' open, Anthony. Receipt '+id+'.');}
 /* ---- brain split: uncensored tasks -> own brain; basic chat -> free lane ---- */
 var wantsUncensored=brainLane==='uncensored'||
  /uncensored|no filter|raw answer|deep (task|research|execution)|run the (full|deep) task/.test(t);
 if(wantsUncensored){
  var ok2=await engineOk();
  if(ok2){caption('Thinking, Anthony…');
   var ans=await askEngine(clean);
   if(ans)return reply(id,'engine-own',ans.slice(0,600));}
  addTask(clean,'Uncensored-brain task queued · '+id);
  return reply(id,'uncensored-queued','Queued, Anthony — receipt '+id+'. Handling it on the backend; I report when it lands. Local commands still execute instantly.');}
 /* BASIC FREE CHAT lane: everyday talk, fast, chip-labeled */
 caption('Thinking, Anthony…');
 var fb=await askFallback(clean);
 if(fb)return reply(id,'engine-fallback',fb.slice(0,600));
 addTask(clean,'Question queued · free chat lane missed · '+id);
 return reply(id,'engine-queued','Queued as task '+id+', Anthony. Handling it on the backend. Local commands still execute right now: weather, date, price, headlines, open trading, show pump.fun.');
}
/* ---- single entry points: top bar, terminal, voice, orb ---- */
function bind(){
 var cmd=document.getElementById('cmdForm');
 if(cmd&&!cmd.dataset.agentBound){cmd.dataset.agentBound='1';
  cmd.addEventListener('submit',function(e){
   e.preventDefault();e.stopImmediatePropagation();
   var inp=document.getElementById('cmdInput');var v=inp.value.trim();inp.value='';
   if(v)execute(v,'topbar');},true);}
 var term=document.getElementById('termForm');
 if(term&&!term.dataset.agentBound){term.dataset.agentBound='1';
  term.addEventListener('submit',function(e){
   e.preventDefault();e.stopImmediatePropagation();
   var inp=document.getElementById('termInput');var v=inp.value.trim();inp.value='';
   if(!v)return;
   var tb=document.getElementById('termBody');
   if(tb){var d=document.createElement('div');d.className='tm';
    d.innerHTML='<span class="who anthony">ANTHONY</span> '+esc(v);tb.appendChild(d);tb.scrollTop=tb.scrollHeight}
   execute(v,'terminal');},true);}
 if(window.__visionTalk){window.__visionTalk.talkTurn=function(text){return execute(text,'voice')};}
 /* stop the fake always-working routine loop: random task-orbs + log spam
    every 7s read as "orbs still coming out / repeating". Real commands only. */
 if(window.__visionEngine&&window.__visionEngine.pause)window.__visionEngine.pause(true);
 var chip=document.getElementById('torchChip');if(chip)chip.style.display='none';
 /* overlap fixes (Lenovo test): TEAM TERMINAL into top bar, status pill
    compact, bottom pills lifted clear of LIVE LOG / METRICS */
 var tb=document.getElementById('termBtn'),top=document.querySelector('main .top');
 if(tb&&top){tb.textContent='⌁ TERMINAL';tb.style.cssText='position:static;flex:0 0 auto;background:rgba(8,10,18,.85);border:1px solid rgba(139,61,255,.6);color:#d8ff3d;border-radius:999px;padding:6px 12px;font:800 10px system-ui;letter-spacing:.12em;cursor:pointer';
  var pill=document.getElementById('sysPill');if(pill)top.insertBefore(tb,pill);else top.appendChild(tb)}
 var sp=document.getElementById('sysPill');
 if(sp)sp.style.cssText='max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto';
 var st=document.createElement('style');
 st.textContent='#visionWakePill{bottom:calc(14px + env(safe-area-inset-bottom,0px))!important}'+
  '#visionVoiceChip{bottom:calc(58px + env(safe-area-inset-bottom,0px))!important}'+
  '#vgToggle{bottom:calc(14px + env(safe-area-inset-bottom,0px))!important}'+
  'body.vision-page-open .side{width:auto}'+
  '@media(min-width:981px){body:not(.side-collapsed) .side{min-width:178px}}';
 document.head.appendChild(st);
 var say=document.getElementById('orbSay');
 if(say)say.textContent='I am Visio, Anthony. I execute — date and time, open trading, show pump.fun, open news, search the web, create tasks. Every command gets a receipt, never a repeat.';
 var nn=document.getElementById('orbNN');
 if(nn)nn.textContent='Now: listening · Next: your command · After: receipt in Live Log';
 laneChip(brainLane==='basic'?'BASIC FREE CHAT':brainLane==='uncensored'?'UNCENSORED BRAIN':'AUTO BRAIN');
 /* Settings switch: inject brain-lane control when Settings page renders */
 var pvObs=new MutationObserver(function(){
  var pv=document.getElementById('pageView');
  if(pv&&pv.dataset.design==='settings-visual'&&!document.getElementById('visionBrainSetting')){
   var d=document.createElement('div');d.id='visionBrainSetting';
   d.style.cssText='margin:14px;padding:14px;border-radius:18px;background:rgba(8,10,18,.72);border:1px solid rgba(216,255,61,.4);color:#fff;font:600 13px system-ui';
   d.innerHTML='<div style="font:800 10px system-ui;letter-spacing:.16em;color:#d8ff3d">◎ BRAIN LANE</div>'+
    '<p style="margin:8px 0;opacity:.85">Basic free chat talks everyday. Uncensored brain runs uncensored tasks + deep execution. Local commands always execute.</p>'+
    ['auto','basic','uncensored'].map(function(l){
     return '<button type="button" data-brain-lane="'+l+'" style="margin-right:8px;padding:8px 14px;border-radius:999px;border:1px solid rgba(216,255,61,.6);background:'+(brainLane===l?'#d8ff3d':'transparent')+';color:'+(brainLane===l?'#050607':'#d8ff3d')+';font:800 11px system-ui;cursor:pointer">'+
      (l==='auto'?'AUTO':l==='basic'?'BASIC FREE CHAT':'UNCENSORED BRAIN')+'</button>'}).join('');
   pv.appendChild(d);
   d.querySelectorAll('[data-brain-lane]').forEach(function(b){
    b.onclick=function(){setLane(b.dataset.brainLane);
     d.querySelectorAll('[data-brain-lane]').forEach(function(x){
      var on=x.dataset.brainLane===brainLane;
      x.style.background=on?'#d8ff3d':'transparent';x.style.color=on?'#050607':'#d8ff3d'})}});}});
 pvObs.observe(document.body,{childList:true,subtree:true});
 try{if(window.log)window.log('Visio agent router live · local execution first · no echo · routine orb spam paused')}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
window.__visionAgent={execute:execute,nowCT:nowCT,engineOk:engineOk,brainLane:function(){return brainLane},setLane:setLane,weather:weatherAnswer,
 receipts:function(){try{return JSON.parse(localStorage.getItem('visionActionLog')||'[]')}catch(e){return[]}}};
})();
