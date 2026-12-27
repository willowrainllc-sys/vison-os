/* Vision OFFLINE WORKERS panel — Anthony 2026-12-26 21:52 CST.
   Offline workers + chat agents on our servers, bad-ass skills, $0.
   Ours names only frontend. Dark onyx hi-tech, Anthony palette, fuller eye. */
(function(){'use strict';if(window.__visionWorkers)return;window.__visionWorkers=1;
var css=document.createElement('style');css.textContent=
'#workersPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#workersPanel .wk-hero{position:relative;overflow:hidden;border-radius:24px;padding:22px;background:radial-gradient(720px 340px at 82% -10%,rgba(255,46,166,.42),transparent 65%),radial-gradient(520px 300px at 8% 115%,rgba(216,255,61,.26),transparent 60%),linear-gradient(160deg,#1a0b2e,#050607 72%);border:1px solid rgba(216,255,61,.5);box-shadow:0 28px 70px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.22)}'+
'#workersPanel .wk-eye{position:absolute;right:18px;top:18px;width:104px;height:104px;border-radius:50%;object-fit:cover;border:2px solid rgba(216,255,61,.65);box-shadow:0 0 34px rgba(255,46,166,.65),0 14px 30px rgba(0,0,0,.6)}'+
'@media(max-width:640px){#workersPanel .wk-eye{width:72px;height:72px}}'+
'#workersPanel .wk-crumb{font-size:10px;letter-spacing:.22em;color:#d8ff3d;font-weight:900}'+
'#workersPanel h2{margin:4px 0;max-width:78%;font-size:clamp(26px,4vw,46px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 40%,#14e0c8 70%,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#workersPanel .wk-sub{color:#cfd3c8;max-width:760px}'+
'#workersPanel .wk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#workersPanel .wk-card{border-radius:18px;padding:14px;background:linear-gradient(155deg,rgba(28,12,56,.94),rgba(5,6,7,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 32px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .18s,box-shadow .18s}'+
'#workersPanel .wk-card:hover{transform:translateY(-3px);box-shadow:0 20px 42px rgba(0,0,0,.6),0 0 22px rgba(216,255,61,.3),inset 0 1px 0 rgba(255,255,255,.24)}'+
'#workersPanel .wk-card h3{margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#workersPanel .wk-card p{margin:3px 0;color:#d7dccf;font-size:12px}'+
'#workersPanel .wk-beat{color:#d8ff3d!important;font-weight:800}'+
'#workersPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#workersPanel .chip.on{background:linear-gradient(90deg,#d8ff3d,#14e0c8)!important;color:#0a1206!important}'+
'#workersPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18)!important;color:#1c0e00!important}'+
'#workersPanel .wk-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
'#workersPanel .wk-row button{cursor:pointer;border:0;border-radius:13px;padding:11px 16px;font:900 12px system-ui;background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#0a1206;box-shadow:0 8px 20px rgba(216,255,61,.28),inset 0 1px 0 rgba(255,255,255,.7)}'+
'#workersPanel .wk-row button:active{transform:translateY(2px)}'+
'#workersPanel .wk-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(216,255,61,.07);border:1px solid rgba(216,255,61,.32);color:#f4ffe0;font-size:12.5px;display:none;white-space:pre-wrap}';
document.head.appendChild(css);
var ROWS=[
['Gen-X Tower','Offline chat + workers on your Lenovo, 9B exact, private','Tunnel + local API seat owed, queue honest never faked','owed','SEAT OWED'],
['Cloud Credits Tower','Always-on light workers, memory engine, queues on credits','Credits guard, stop before exhaust, $0 out of pocket','owed','SEAT OWED'],
['Selena VM Control','Dispatch, receipts, hourly self-test, RAM guard 1-2 heavy lanes','Wired now, control plane for every worker','on','WIRED'],
['Batch GPU Lane','Studio renders + training batches on free GPU quota','Queue drains in batch, receipt per render','owed','SEAT OWED'],
['12 Skilled Workers','Chat, code, memory, research, pilot, studio, trading paper, guard','Skill router assigns the right face per order','on','WIRED'],
['$0 Spend Guard','Own towers + free lanes only, hourly/paid hard-refused','Money/secrets held for Anthony tap, always','on','WIRED']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="wk-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="wk-beat">Better: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="workersPanel"><div class="wk-hero"><img class="wk-eye" src="/images/orb-fuller-eye.jpg" alt="Visio fuller eye">'+
 '<div class="wk-crumb">OFFLINE WORKERS \u00b7 OUR SERVERS \u00b7 $0</div><h2>VISIO OFFLINE WORKERS</h2>'+
 '<div class="wk-sub">Chat agents and skilled workers living on our own towers — private offline chat, code, memory, research, pilot, studio renders, paper trading — dispatched by Visio in unison with receipts, RAM-guarded, and a hard $0 spend guard.</div>'+
 '<div class="wk-row"><button id="wkHealth">CHECK WORKERS</button><button id="wkDispatch">TEST DISPATCH</button></div><div class="wk-out" id="wkOut"></div>'+
 '<div class="wk-grid">'+cards+'</div></div></div>';
}
function show(t){var o=document.getElementById('wkOut');if(o){o.style.display='block';o.textContent=t;}}
function wire(){
 var h=document.getElementById('wkHealth'),d=document.getElementById('wkDispatch');
 if(h)h.onclick=function(){show('Checking...');fetch('/api/status?workers=1&action=health').then(function(r){return r.json()}).then(function(j){
  show(j&&j.offline_workers?('Workers: '+j.workers+' skilled, '+j.skills+' skills, towers '+j.towers_seated+'/'+j.towers+' seated, queued '+j.queued+', held '+j.held+' \u2014 '+j.spend_guard):'Owner sign-in needed \u2014 workers gate honest.');
 }).catch(function(){show('Workers wired canonical; live after deploy slot.');});};
 if(d)d.onclick=function(){show('Dispatching...');fetch('/api/status?workers=1&action=dispatch&order='+encodeURIComponent('chat offline and fix the code bug')).then(function(r){return r.json()}).then(function(j){
  show(j&&j.jobs?j.jobs.map(function(x){return x.worker_name+' @ '+x.tower_name+' \u00b7 '+x.state+' \u00b7 '+x.seat+' \u00b7 '+x.cost}).join('\n'):'Owner sign-in needed \u2014 dispatch gate honest.');
 }).catch(function(){show('Dispatch wired canonical; live after deploy slot.');});};
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(['towers','agents','brains'].indexOf(slug)>-1){html+=render();setTimeout(wire,0);}
 return html;
};
})();
