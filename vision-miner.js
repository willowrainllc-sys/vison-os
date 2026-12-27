/* Vision MINER panel — Anthony 2026-12-26 21:55 CST.
   Own towers only, consent + Anthony tap, OFF default, never hidden.
   Ours names only frontend. Dark onyx hi-tech, Anthony palette, fuller eye. */
(function(){'use strict';if(window.__visionMiner)return;window.__visionMiner=1;
var css=document.createElement('style');css.textContent=
'#minerPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#minerPanel .mn-hero{position:relative;overflow:hidden;border-radius:24px;padding:22px;background:radial-gradient(720px 340px at 82% -10%,rgba(139,61,255,.5),transparent 65%),radial-gradient(520px 300px at 8% 115%,rgba(255,176,32,.3),transparent 60%),linear-gradient(160deg,#1a0b2e,#050607 72%);border:1px solid rgba(255,176,32,.55);box-shadow:0 28px 70px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.22)}'+
'#minerPanel .mn-eye{position:absolute;right:18px;top:18px;width:104px;height:104px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,176,32,.7);box-shadow:0 0 34px rgba(139,61,255,.7),0 14px 30px rgba(0,0,0,.6)}'+
'@media(max-width:640px){#minerPanel .mn-eye{width:72px;height:72px}}'+
'#minerPanel .mn-crumb{font-size:10px;letter-spacing:.22em;color:#ffb020;font-weight:900}'+
'#minerPanel h2{margin:4px 0;max-width:78%;font-size:clamp(26px,4vw,46px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#ffb020 40%,#ff2ea6 70%,#8b3dff);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#minerPanel .mn-sub{color:#cfd3c8;max-width:760px}'+
'#minerPanel .mn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#minerPanel .mn-card{border-radius:18px;padding:14px;background:linear-gradient(155deg,rgba(28,12,56,.94),rgba(5,6,7,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 32px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .18s,box-shadow .18s}'+
'#minerPanel .mn-card:hover{transform:translateY(-3px);box-shadow:0 20px 42px rgba(0,0,0,.6),0 0 22px rgba(255,176,32,.35),inset 0 1px 0 rgba(255,255,255,.24)}'+
'#minerPanel .mn-card h3{margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#minerPanel .mn-card p{margin:3px 0;color:#d7dccf;font-size:12px}'+
'#minerPanel .mn-beat{color:#ffb020!important;font-weight:800}'+
'#minerPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#minerPanel .chip.on{background:linear-gradient(90deg,#d8ff3d,#14e0c8)!important;color:#0a1206!important}'+
'#minerPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18)!important;color:#1c0e00!important}'+
'#minerPanel .chip.off{background:linear-gradient(90deg,#ff2ea6,#8b3dff)!important;color:#fff!important}'+
'#minerPanel .mn-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
'#minerPanel .mn-row button{cursor:pointer;border:0;border-radius:13px;padding:11px 16px;font:900 12px system-ui;background:linear-gradient(90deg,#ffb020,#ff7a18);color:#1c0e00;box-shadow:0 8px 20px rgba(255,176,32,.3),inset 0 1px 0 rgba(255,255,255,.7)}'+
'#minerPanel .mn-row button:active{transform:translateY(2px)}'+
'#minerPanel .mn-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(255,176,32,.08);border:1px solid rgba(255,176,32,.35);color:#fff6e0;font-size:12.5px;display:none;white-space:pre-wrap}';
document.head.appendChild(css);
var ROWS=[
['Gen-X Tower Only','Your Lenovo CPU mines when idle, cores left free, idle priority','Consent record + your tap starts it, STOP always yours','owed','SEAT OWED'],
['OFF By Default','Never hidden, never background without consent, visible state','Other machines and cloud credits refused in code','on','WIRED'],
['Idle + Schedule','Pauses when you use the machine, overnight window if you set it','Heat, fan and electricity labeled honest, no profit promise','on','WIRED'],
['Wallet Seat','Your public receive address seated secure, never a seed or key','Pool balance + hashrate receipts after install','owed','SEAT OWED'],
['1% Fee Disclosed','Engine dev/donate fee shown up front, no silent cut','Root hardware mods refused unless you call it separate','on','WIRED'],
['Trading Feed','Mined coins land in your wallet, Ledger tracks value paper-first','Sweep only on your tap, executor stays locked','off','HELD']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="mn-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="mn-beat">Better: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="minerPanel"><div class="mn-hero"><img class="mn-eye" src="/images/orb-fuller-eye.jpg" alt="Visio fuller eye">'+
 '<div class="mn-crumb">VISION MINER · OWN TOWERS ONLY · CONSENT</div><h2>VISION MINER</h2>'+
 '<div class="mn-sub">Idle CPU on your own Lenovo earns coin to your wallet — OFF until you consent and tap start, idle-only, schedule window, thread cap, 1% fee disclosed, receipts every run. Never hidden, never on anyone else\'s machine.</div>'+
 '<div class="mn-row"><button id="mnHealth">CHECK MINER</button><button id="mnStop">STOP MINER</button></div><div class="mn-out" id="mnOut"></div>'+
 '<div class="mn-grid">'+cards+'</div></div></div>';
}
function show(t){var o=document.getElementById('mnOut');if(o){o.style.display='block';o.textContent=t;}}
function wire(){
 var h=document.getElementById('mnHealth'),s=document.getElementById('mnStop');
 if(h)h.onclick=function(){show('Checking...');fetch('/api/status?miner=1&action=health').then(function(r){return r.json()}).then(function(j){
  show(j&&j.kind?('Miner: '+(j.state.mining?'MINING @ '+j.state.tower:'OFF')+', wallet '+(j.wallet_seated?'seated':'SEAT OWED')+', eligible '+j.towers_eligible.join(',')+' — '+j.rules):'Owner sign-in needed — miner gate honest.');
 }).catch(function(){show('Miner wired canonical; live after deploy slot.');});};
 if(s)s.onclick=function(){show('Stopping...');fetch('/api/status?miner=1&action=stop',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(j){
  show(j&&j.ok?'Miner OFF. Receipt logged.':'Owner sign-in needed — stop gate honest.');
 }).catch(function(){show('Miner wired canonical; live after deploy slot.');});};
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(['towers','trading'].indexOf(slug)>-1){html+=render();setTimeout(wire,0);}
 return html;
};
})();
