// Vision ULTRON omnipresent panel (2026-12-26) — dark render, Anthony palette.
(function(){'use strict';
var css=document.createElement('style');css.textContent=
'#ultronPanel{margin:18px;padding:22px;border-radius:22px;background:radial-gradient(900px 420px at 20% 0%,rgba(139,61,255,.35),transparent),radial-gradient(700px 380px at 90% 100%,rgba(20,224,200,.22),transparent),#050607;color:#f7f8f2;border:1px solid rgba(216,255,61,.35);box-shadow:0 24px 60px rgba(0,0,0,.55)}'+
'#ultronPanel h2{margin:0;font-size:30px;letter-spacing:.14em;background:linear-gradient(90deg,#d8ff3d,#14e0c8,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#ultronPanel .sub{opacity:.85;margin:6px 0 14px}'+
'#ultronPanel .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}'+
'#ultronPanel .card{padding:14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}'+
'#ultronPanel .chip{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:800;letter-spacing:.08em}'+
'#ultronPanel .wired{background:#d8ff3d;color:#050607}#ultronPanel .seat{background:#ffb020;color:#050607}'+
'#ultronPanel input{width:70%;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:#0b0d10;color:#f7f8f2}'+
'#ultronPanel button{padding:12px 18px;border-radius:12px;border:0;font-weight:900;background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#050607;cursor:pointer}';
document.head.appendChild(css);
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(d){
 var host=document.getElementById('pageView')||document.body; if(document.getElementById('ultronPanel'))return;
 var p=document.createElement('section');p.id='ultronPanel';
 var cards=(d.sentries||[]).map(function(s){return '<div class="card"><b>'+esc(s.name)+'</b><br><span class="chip '+(s.status==='wired'?'wired':'seat')+'">'+(s.status==='wired'?'WIRED':'SEAT OWED')+'</span><p>'+esc(s.note)+'</p></div>'}).join('');
 p.innerHTML='<h2>ULTRON · OMNIPRESENT</h2><div class="sub">Visio core · OpenUltron Apache-2.0 cloned @f412cac · PC/Android Pilot asks before risky · wake + Voice ID · OmniRoute free + Ollama offline · sentries everywhere · money/secrets = Anthony tap</div>'+
 '<div class="grid">'+cards+'</div><div style="margin-top:16px"><input id="ultronGoal" placeholder="Tell Ultron/Visio what to do everywhere…"> <button id="ultronGo">DISPATCH</button> <span id="ultronOut"></span></div>';
 host.appendChild(p);
 document.getElementById('ultronGo').onclick=function(){var g=document.getElementById('ultronGoal').value;
  fetch('/api/status?ultron=1&action=dispatch',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({goal:g})}).then(function(r){return r.json()}).then(function(j){document.getElementById('ultronOut').textContent=j.ok?(' dispatched to '+j.sentries_notified.length+' sentries · '+j.receipt.id):' owner sign-in needed';}).catch(function(){document.getElementById('ultronOut').textContent=' dispatch failed';});};
}
function maybe(){if(!/agents|tasks|second-brain/.test(location.hash))return;
 fetch('/api/status?ultron=1&action=matrix').then(function(r){return r.json()}).then(function(j){if(j.ok)render(j)}).catch(function(){});}
window.addEventListener('hashchange',function(){setTimeout(maybe,400)});setTimeout(maybe,800);
})();
