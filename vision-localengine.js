/* Vision OFFLINE ENGINE panel — Anthony 2026-12-26 21:49 CST.
   Offline local models, model hub w/ hardware-fit, router concurrency,
   custom assistants, local API + trusted hosts, MCP approval gate.
   Ours names only frontend. Dark onyx hi-tech, Anthony palette, fuller eye. */
(function(){'use strict';if(window.__visionLocalEngine)return;window.__visionLocalEngine=1;
var css=document.createElement('style');css.textContent=
'#localPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#localPanel .le-hero{position:relative;overflow:hidden;border-radius:24px;padding:22px;background:radial-gradient(720px 340px at 82% -10%,rgba(139,61,255,.55),transparent 65%),radial-gradient(520px 300px at 8% 115%,rgba(20,224,200,.30),transparent 60%),linear-gradient(160deg,#14092e,#050607 72%);border:1px solid rgba(216,255,61,.5);box-shadow:0 28px 70px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.22)}'+
'#localPanel .le-eye{position:absolute;right:18px;top:18px;width:104px;height:104px;border-radius:50%;object-fit:cover;border:2px solid rgba(216,255,61,.65);box-shadow:0 0 34px rgba(139,61,255,.75),0 14px 30px rgba(0,0,0,.6)}'+
'@media(max-width:640px){#localPanel .le-eye{width:72px;height:72px}}'+
'#localPanel .le-crumb{font-size:10px;letter-spacing:.22em;color:#14e0c8;font-weight:900}'+
'#localPanel h2{margin:4px 0;max-width:78%;font-size:clamp(26px,4vw,46px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 45%,#22d3ee 75%,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#localPanel .le-sub{color:#cfd3c8;max-width:760px}'+
'#localPanel .le-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#localPanel .le-card{border-radius:18px;padding:14px;background:linear-gradient(155deg,rgba(28,12,56,.94),rgba(5,6,7,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 32px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .18s,box-shadow .18s}'+
'#localPanel .le-card:hover{transform:translateY(-3px);box-shadow:0 20px 42px rgba(0,0,0,.6),0 0 22px rgba(34,211,238,.28),inset 0 1px 0 rgba(255,255,255,.24)}'+
'#localPanel .le-card h3{margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#localPanel .le-card p{margin:3px 0;color:#d7dccf;font-size:12px}'+
'#localPanel .le-beat{color:#d8ff3d!important;font-weight:800}'+
'#localPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#localPanel .chip.on{background:linear-gradient(90deg,#14e0c8,#22d3ee)!important;color:#04140f!important}'+
'#localPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18)!important;color:#1c0e00!important}'+
'#localPanel .le-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
'#localPanel .le-row button{cursor:pointer;border:0;border-radius:13px;padding:11px 16px;font:900 12px system-ui;background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#0a1206;box-shadow:0 8px 20px rgba(216,255,61,.28),inset 0 1px 0 rgba(255,255,255,.7)}'+
'#localPanel .le-row button:active{transform:translateY(2px)}'+
'#localPanel .le-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(20,224,200,.07);border:1px solid rgba(20,224,200,.32);color:#eafffa;font-size:12.5px;display:none;white-space:pre-wrap}';
document.head.appendChild(css);
var ROWS=[
['Offline Local Models','Runs 100% on your machine, full control + privacy, no account','Own-host 9B exact first, free lanes next, paid spend-gated','on','WIRED'],
['Model Hub + Fit Labels','Browse models, Fits / May be slow / Won\u2019t fit vs your hardware','Honest disk/RAM math, nothing auto-downloaded','on','WIRED'],
['Router Load / Unload','Models load on demand, max concurrent cap, LRU evict','Default 1 on CPU tower = RAM guard + receipts','on','WIRED'],
['Custom Assistants','Specialized assistants, projects, threads, own system prompts','Team lanes + per-lane model pick, durable seat owed','on','WIRED'],
['Local API Server','OpenAI-compatible 127.0.0.1:1337/v1, off by default, trusted hosts','Guard wired now; tower install seat owed','owed','SEAT OWED'],
['Tool Approval Gate','Every tool call inline approval, session allow-all','Guardian tiers — refuse tier allow-all cannot override','on','WIRED']];
function esc(s){return String(s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="le-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="le-beat">Better: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="localPanel"><div class="le-hero"><img class="le-eye" src="/images/orb-fuller-eye.jpg" alt="Visio fuller eye">'+
 '<div class="le-crumb">OFFLINE ENGINE \u00b7 YOUR MACHINE \u00b7 YOUR MODELS</div><h2>VISIO OFFLINE ENGINE</h2>'+
 '<div class="le-sub">Local models with full control and privacy, a model hub that tells you what fits your hardware before you download anything, a router that guards your RAM, custom assistants, a trusted-hosts local API, and a tool approval gate money/secrets can never bypass.</div>'+
 '<div class="le-row"><button id="leHealth">CHECK ENGINE HEALTH</button><button id="leFit">TEST HARDWARE FIT</button></div><div class="le-out" id="leOut"></div>'+
 '<div class="le-grid">'+cards+'</div></div></div>';
}
function show(t){var o=document.getElementById('leOut');if(o){o.style.display='block';o.textContent=t;}}
function wire(){
 var h=document.getElementById('leHealth'),f=document.getElementById('leFit');
 if(h)h.onclick=function(){show('Checking...');fetch('/api/status?local=1&action=health').then(function(r){return r.json()}).then(function(j){
  show(j&&j.offline_engine?('Offline engine live: '+j.wired+'/'+j.features+' wired, '+j.seat_owed+' seat owed, router max concurrent '+j.router.max_concurrent):'Owner sign-in needed \u2014 health gate honest.');
 }).catch(function(){show('Offline engine wired canonical; live after deploy slot.');});};
 if(f)f.onclick=function(){show('Testing fit...');fetch('/api/status?local=1&action=models&ram_gb=16').then(function(r){return r.json()}).then(function(j){
  show(j&&j.models?j.models.map(function(m){return m.name+': '+m.fit.replace(/_/g,' ')}).join('\n'):'Owner sign-in needed \u2014 fit gate honest.');
 }).catch(function(){show('Fit estimator wired canonical; live after deploy slot.');});};
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(['brains','agents','towers'].indexOf(slug)>-1){html+=render();setTimeout(wire,0);}
 return html;
};
})();
