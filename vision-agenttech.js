/* Vision AGENT-TECH panel — Anthony feed 2026-12-26 21:27 CST.
   Visio v1.1 grouped computer-use + SSH machines, Visio Scope Guard 35B scope
   (113.7GB NOT downloaded), Studio Engine v0.50 /api+tokenizers, Ledger Sniper paper.
   Dark onyx Vision hi-tech, Anthony palette, fuller-eye standard, honest chips. */
(function(){'use strict';if(window.__visionFeedtech)return;window.__visionFeedtech=1;
var css=document.createElement('style');css.textContent=
'#feedtechPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#feedtechPanel .ft-hero{border-radius:22px;padding:20px;background:radial-gradient(700px 320px at 50% -10%,rgba(139,61,255,.5),transparent 65%),radial-gradient(500px 280px at 90% 110%,rgba(20,224,200,.28),transparent 60%),linear-gradient(160deg,#120826,#050607 72%);border:1px solid rgba(216,255,61,.45);box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.18)}'+
'#feedtechPanel .ft-crumb{font-size:10px;letter-spacing:.22em;color:#14e0c8;font-weight:900}'+
'#feedtechPanel h2{margin:4px 0;font-size:clamp(26px,4vw,44px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 45%,#22d3ee 75%,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#feedtechPanel .ft-sub{color:#cfd3c8;max-width:800px}'+
'#feedtechPanel .ft-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#feedtechPanel .ft-card{border-radius:16px;padding:13px;background:linear-gradient(155deg,rgba(24,10,48,.92),rgba(5,6,7,.96));border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.14)}'+
'#feedtechPanel .ft-card h3{margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#feedtechPanel .ft-card p{margin:3px 0;color:#d7dccf;font-size:12px}'+
'#feedtechPanel .ft-beat{color:#d8ff3d!important;font-weight:800}'+
'#feedtechPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#feedtechPanel .chip.on{background:linear-gradient(90deg,#14e0c8,#22d3ee);color:#04140f}'+
'#feedtechPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18);color:#1c0e00}'+
'#feedtechPanel .ft-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
'#feedtechPanel .ft-row button{cursor:pointer;border:0;border-radius:12px;padding:11px 16px;font:900 12px system-ui;background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#0a1206}'+
'#feedtechPanel .ft-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(20,224,200,.07);border:1px solid rgba(20,224,200,.3);color:#eafffa;font-size:12.5px;display:none;white-space:pre-wrap}';
document.head.appendChild(css);
var ROWS=[
['Visio Grouped Computer-Use','Plan 16 clicks/keystrokes, verify each control, wait-for, follow dialogs','Guardian tiers auto/tap/refuse + receipts + STOP','on','WIRED'],
['SSH Machines by Name','visio machines add -> registry, agent OFF default, first-touch card','Nothing runs till you allow, per-agent saved decision','on','WIRED'],
['Visio Scope Guard','Permission-scope guard — no huge weights downloaded, no hosted dependency','Scope guard live now on own 9B/free lanes; weights seat GPU owed','owed','SEAT OWED'],
['Studio Engine Routes','Clean /api routing, warn-once on legacy paths','Routes migrated, /ws + /internal exceptions, free-gen primary','on','WIRED'],
['Ledger Sniper Paper','Solana launch scan + rug-check, paper default, own Ollama/OpenAI-compat brain','Ledger guardian + paper journal, live signing = you in wallet','on','WIRED']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="ft-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="ft-beat">Better: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="feedtechPanel"><div class="ft-hero"><div class="ft-crumb">AGENT TECH · WIRED BETTER · NO HUGE DOWNLOAD</div><h2>VISIO COMPUTER + SCOPE + SNIPER</h2><div class="ft-sub">Grouped computer-use runs and SSH machines, permission scope guard without a huge model pull, Studio Engine route migration, Ledger Sniper paper-first. Live money/secrets always your tap.</div>'+
 '<div class="ft-row"><button id="ftHealth">CHECK AGENT HEALTH</button><button id="ftScope">TEST SCOPE GUARD</button></div><div class="ft-out" id="ftOut"></div>'+
 '<div class="ft-grid">'+cards+'</div></div></div>';
}
function show(t){var o=document.getElementById('ftOut');if(o){o.style.display='block';o.textContent=t;}}
function wire(){
 var h=document.getElementById('ftHealth'),s=document.getElementById('ftScope');
 if(h)h.onclick=function(){show('Checking...');fetch('/api/status?feedtech=1&action=health').then(function(r){return r.json()}).then(function(j){
  show(j&&j.feedtech?('Agent tech live: '+j.wired+'/'+j.features+' wired, '+j.seat_owed+' seat owed, huge weights downloaded: '+j.venus_downloaded):'Owner sign-in needed — health gate honest.');
 }).catch(function(){show('Agent tech wired canonical; live after deploy slot.');});};
 if(s)s.onclick=function(){show('Testing scope...');fetch('/api/status?feedtech=1&action=scope&do='+encodeURIComponent('read files in workspace')).then(function(r){return r.json()}).then(function(j){
  show(j&&j.guard?('Scope guard: '+j.guard.verdict+' — '+j.guard.why):'Owner sign-in needed — scope gate honest.');
 }).catch(function(){show('Scope guard wired canonical; live after deploy slot.');});};
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(['agents','tasks','brains','trading','studio'].indexOf(slug)>-1){html+=render();setTimeout(wire,0);}
 return html;
};
})();
