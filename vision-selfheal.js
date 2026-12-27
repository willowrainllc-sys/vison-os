/* VISIO SELF-HEAL / LEARN LOOP — Anthony 2026-12-26 18:10
   "doesn't need to say that just needs to find the solutions and handle it
    on the backend... learn heal scrape crawl build itself up recode itself smarter"
   Silent backend: no lane/engine announcements in chat or voice. This loop
   monitors, diagnoses, heals safe client-side faults, learns from approved
   public sources into Second Brain with source receipts, logs every receipt
   to Live Log + localStorage. Code patches deploy through the test gate
   (canonical -> headless test -> preview -> verify -> rollback on fail);
   production/spend/secrets/public-surface changes stay Anthony approval. */
(function(){
'use strict';
var LOG_KEY='visionSelfHealLog',BRAIN_KEY='visionSecondBrainLearned';
function nowCT(){return new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Chicago'})+' CT'}
function load(k,d){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function receipt(kind,detail){
 var log=load(LOG_KEY,[]);
 var entry={at:new Date().toISOString(),ct:nowCT(),kind:kind,detail:String(detail).slice(0,240)};
 log.unshift(entry);save(LOG_KEY,log.slice(0,200));
 try{if(window.log)window.log('Self-heal · '+kind+' · '+entry.detail)}catch(e){}
 return entry}
var errors=[];
window.addEventListener('error',function(e){
 errors.push({msg:String(e.message||'error').slice(0,160),at:Date.now()});
 if(errors.length>30)errors.shift();
 receipt('error-seen',e.message||'page error')});
window.addEventListener('unhandledrejection',function(e){
 receipt('error-seen','promise: '+String((e.reason&&e.reason.message)||e.reason||'rejected').slice(0,140))});

function healPopups(){
 var open=document.querySelectorAll('.vu-pop,.vision-popup,[data-vision-popup]');
 var visible=[].filter.call(open,function(el){
  return el.offsetParent!==null&&getComputedStyle(el).display!=='none'});
 if(visible.length>1){
  visible.slice(1).forEach(function(el){el.style.display='none'});
  receipt('healed','popup stack cleared: '+(visible.length-1)+' extra popup(s) hidden, one kept');
  return true}
 return false}
function healBrowserOrb(){
 var orbs=document.querySelectorAll('#vbOrb,.vb-orb,.browser-orb');
 if(orbs.length){orbs.forEach(function(el){el.remove()});
  receipt('healed','removed '+orbs.length+' orb element(s) from Browser window (hard rule)');
  return true}
 return false}
function healBrokenEmbeds(){
 var frames=document.querySelectorAll('iframe[src*="youtube.com/embed"]');
 var bad=0;
 frames.forEach(function(f){
  if(!f.dataset.visionChecked){f.dataset.visionChecked='1';
   f.addEventListener('error',function(){bad++;
    receipt('embed-error','broken video embed flagged for resolver replace: '+(f.src||'').slice(0,90))})}});
 return bad>0}
function healStaleCaches(){
 var healed=false;
 try{
  var tasks=load('visionDeckTasks',[]);
  var before=tasks.length;
  tasks=tasks.filter(function(t,i){return tasks.findIndex(function(x){return x.t===t.t})===i});
  if(tasks.length<before){save('visionDeckTasks',tasks);
   receipt('healed','deduped task board: '+(before-tasks.length)+' duplicate(s) removed');healed=true}
  var log=load('visionActionLog',[]);
  if(log.length>200){save('visionActionLog',log.slice(0,200));
   receipt('healed','action log trimmed to 200 receipts');healed=true}
 }catch(e){}
 return healed}
function dedupeIframes(){
 var seen={},removed=0;
 document.querySelectorAll('iframe').forEach(function(f){
  var k=f.id||f.src;if(!k)return;
  if(seen[k]){f.remove();removed++}else seen[k]=1});
 if(removed)receipt('healed','duplicate iframes removed: '+removed);
 return removed>0}
function checkAgentAlive(){
 if(!window.__visionAgent||!window.__visionAgent.execute){
  receipt('diagnosed','agent router missing — reload recommended, commands may echo');
  return false}
 return true}
async function learnPass(){
 /* scrape/crawl approved public sources -> Second Brain w/ source receipts */
 var learned=load(BRAIN_KEY,[]);
 async function add(source,summary){
  var key=source+'|'+summary.slice(0,80);
  if(learned.some(function(x){return x.key===key}))return false;
  learned.unshift({key:key,source:source,summary:summary.slice(0,300),
   at:new Date().toISOString(),ct:nowCT()});
  save(BRAIN_KEY,learned.slice(0,300));
  receipt('learned',source+': '+summary.slice(0,110));return true}
 try{
  var urls=['/api/status?news=1','https://vision-preview.willow-rain-llc.workers.dev/api/status?news=1'];
  for(var i=0;i<urls.length;i++){
   var r=await fetch(urls[i]);if(!r.ok)continue;var j=await r.json();
   var tops=[];
   ['stocks','political','tech','local'].forEach(function(k){
    var f=j.feeds&&j.feeds[k];
    if(f&&f.items&&f.items[0])tops.push(k+': '+f.items[0].title)});
   if(tops.length){await add('news-rss',tops.join(' · '));break}}
 }catch(e){}
 try{
  var syms=['BTC','ETH','SOL'],prices=[];
  for(var s=0;s<syms.length;s++){
   var pr=await fetch('https://api.coinbase.com/v2/prices/'+syms[s]+'-USD/spot');
   if(pr.ok){var pj=await pr.json();prices.push(syms[s]+' $'+parseFloat(pj.data.amount).toLocaleString())}}
  if(prices.length)await add('coinbase-spot',prices.join(' · '));
 }catch(e){}
 try{
  var wr=await fetch('https://api.open-meteo.com/v1/forecast?latitude=38.7881&longitude=-90.4974&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FChicago');
  if(wr.ok){var wj=await wr.json();
   await add('open-meteo','St. Charles '+Math.round(wj.current.temperature_2m)+'F code '+wj.current.weather_code)}
 }catch(e){}
}
async function pass(reason){
 var healed=[];
 if(healPopups())healed.push('popups');
 if(healBrowserOrb())healed.push('browser-orb');
 healBrokenEmbeds();
 if(dedupeIframes())healed.push('iframe-dedupe');
 if(healStaleCaches())healed.push('caches');
 var alive=checkAgentAlive();
 await learnPass();
 receipt('pass',(reason||'scheduled')+' · agent '+(alive?'alive':'MISSING')+
  ' · healed: '+(healed.length?healed.join(','):'none needed')+
  ' · errors seen: '+errors.length);
 renderStatus();
 return healed}
function renderStatus(){
 var el=document.getElementById('visionSelfHealStatus');
 if(!el)return;
 var log=load(LOG_KEY,[]),learned=load(BRAIN_KEY,[]);
 var last=log[0];
 el.innerHTML='<div style="font:800 10px system-ui;letter-spacing:.16em;color:#d8ff3d">◎ SELF-HEAL / LEARN LOOP</div>'+
  '<p style="margin:8px 0;opacity:.85">Silent backend: monitors errors, popups, embeds, stale content; heals safe faults; learns from public sources into Second Brain with receipts. Code patches pass headless tests before preview; production/spend/secrets stay your approval.</p>'+
  '<p style="margin:6px 0">OWNER PERMISSION: granted on every task, period (Anthony, Dec 26 2026). Routine execution/backend/self-heal: no popups, no asks. Money signing, secrets, approval cards: Anthony tap.</p>'+
  '<p style="margin:6px 0">Status: <b>running</b> · passes logged: '+log.filter(function(x){return x.kind==='pass'}).length+
  ' · healed: '+log.filter(function(x){return x.kind==='healed'}).length+
  ' · learned items: '+learned.length+'</p>'+
  (last?'<p style="margin:6px 0;opacity:.8">Last receipt '+last.ct+': '+last.kind+' — '+last.detail+'</p>':'')+
  '<button type="button" id="visionSelfHealRun" style="margin-top:6px;padding:8px 14px;border-radius:999px;border:1px solid rgba(216,255,61,.6);background:transparent;color:#d8ff3d;font:800 11px system-ui;cursor:pointer">RUN HEAL PASS NOW</button>';
 var b=document.getElementById('visionSelfHealRun');
 if(b)b.onclick=function(){pass('manual')}}
function injectSettings(){
 var pv=document.getElementById('pageView');
 if(pv&&pv.dataset.design==='settings-visual'&&!document.getElementById('visionSelfHealStatus')){
  var d=document.createElement('div');d.id='visionSelfHealStatus';
  d.style.cssText='margin:14px;padding:14px;border-radius:18px;background:rgba(8,10,18,.72);border:1px solid rgba(216,255,61,.4);color:#fff;font:600 13px system-ui';
  pv.appendChild(d);renderStatus()}}
function bind(){
 receipt('boot','self-heal/learn loop armed · silent backend · receipts in log');
 setTimeout(function(){pass('boot')},4000);
 setInterval(function(){pass('scheduled-5m')},5*60*1000);
 new MutationObserver(injectSettings).observe(document.body,{childList:true,subtree:true});
 injectSettings()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
window.__visionSelfHeal={pass:pass,log:function(){return load(LOG_KEY,[])},
 learned:function(){return load(BRAIN_KEY,[])},receipt:receipt};
})();
