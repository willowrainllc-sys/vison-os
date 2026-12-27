/* Vision DESKTOP panel — Anthony 2026-12-26 22:08 CST.
   Native desktop shell for Vision: tiny binary, system webview, signed
   installers + updater, tray, native notifications. Ours names only
   frontend. Dark onyx hi-tech, Anthony palette, fuller eye. */
(function(){'use strict';if(window.__visionDesktop)return;window.__visionDesktop=1;
var css=document.createElement('style');css.textContent=
'#desktopPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#desktopPanel .dt-hero{position:relative;overflow:hidden;border-radius:24px;padding:22px;background:radial-gradient(760px 360px at 84% -12%,rgba(139,61,255,.55),transparent 65%),radial-gradient(540px 320px at 6% 118%,rgba(34,211,238,.32),transparent 60%),radial-gradient(420px 260px at 55% 120%,rgba(255,46,166,.22),transparent 62%),linear-gradient(160deg,#160a2e,#050607 72%);border:1px solid rgba(216,255,61,.5);box-shadow:0 28px 70px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(14px) saturate(1.3)}'+
'#desktopPanel .dt-eye{position:absolute;right:18px;top:18px;width:108px;height:108px;border-radius:50%;object-fit:cover;border:2px solid rgba(216,255,61,.75);box-shadow:0 0 36px rgba(139,61,255,.75),0 14px 30px rgba(0,0,0,.6)}'+
'@media(max-width:640px){#desktopPanel .dt-eye{width:64px;height:64px;right:14px;top:14px}#desktopPanel h2{max-width:64%}#desktopPanel .dt-crumb{max-width:70%}#desktopPanel .dt-sub{padding-right:52px}}'+
'#desktopPanel .dt-crumb{font-size:10px;letter-spacing:.22em;color:#d8ff3d;font-weight:900}'+
'#desktopPanel h2{margin:4px 0;max-width:78%;font-size:clamp(26px,4vw,46px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 38%,#22d3ee 68%,#8b3dff);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#desktopPanel .dt-sub{color:#d7dccf;max-width:780px}'+
'#desktopPanel .dt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#desktopPanel .dt-card{position:relative;overflow:hidden;border-radius:18px;padding:14px;background:linear-gradient(155deg,rgba(24,10,52,.94),rgba(5,6,7,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 32px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .18s,box-shadow .18s}'+
'#desktopPanel .dt-card:before{content:"";position:absolute;inset:0;background:radial-gradient(320px 160px at 90% -20%,rgba(109,40,255,.45),transparent 65%),radial-gradient(260px 140px at 0% 115%,rgba(20,224,200,.25),transparent 60%);pointer-events:none}'+
'#desktopPanel .dt-card:hover{transform:translateY(-3px);box-shadow:0 20px 42px rgba(0,0,0,.6),0 0 22px rgba(216,255,61,.32),inset 0 1px 0 rgba(255,255,255,.24)}'+
'#desktopPanel .dt-card h3{position:relative;margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#desktopPanel .dt-card p{position:relative;margin:3px 0;color:#d7dccf;font-size:12px}'+
'#desktopPanel .dt-beat{color:#b6ff2e!important;font-weight:800}'+
'#desktopPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#desktopPanel .chip.on{background:linear-gradient(90deg,#d8ff3d,#14e0c8)!important;color:#0a1206!important}'+
'#desktopPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18)!important;color:#1c0e00!important}'+
'#desktopPanel .chip.off{background:linear-gradient(90deg,#ff2ea6,#6d28ff)!important;color:#fff!important}'+
'#desktopPanel .dt-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;position:relative}'+
'#desktopPanel .dt-row button{cursor:pointer;border:0;border-radius:13px;padding:11px 16px;font:900 12px system-ui;background:linear-gradient(90deg,#d8ff3d,#b6ff2e);color:#0a1206;box-shadow:0 8px 20px rgba(216,255,61,.3),inset 0 1px 0 rgba(255,255,255,.7)}'+
'#desktopPanel .dt-row button.alt{background:linear-gradient(90deg,#22d3ee,#14e0c8);color:#02141a}'+
'#desktopPanel .dt-row button:active{transform:translateY(2px)}'+
'#desktopPanel .dt-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(216,255,61,.08);border:1px solid rgba(216,255,61,.35);color:#f4ffd6;font-size:12.5px;display:none;white-space:pre-wrap;position:relative}';
document.head.appendChild(css);
var ROWS=[
['Native Shell','Tiny binary, system webview, no localhost server serving the deck','Faster + smaller than a bundled browser, same Vision UI','on','WIRED'],
['Windows / Mac / Linux','Real installers: .exe .msi .dmg .deb .rpm .AppImage','Replaces the portable zip once signed builds pass your test','owed','SEAT OWED'],
['Signed Updater','Self-update only from signed builds, unsigned refused in code','Checksums published, rollback receipt every update','owed','SEAT OWED'],
['Tray + Native Alerts','Visio in the tray: status, wake, STOP, quit','Native notifications bridged to the notification center','on','WIRED'],
['Guardian IPC','Desktop commands tiered: auto, confirm, your tap, refuse','Shell, passwords and banking refused — allowlist only','on','WIRED'],
['Offline Unison','Desktop talks to offline workers + local engine on your towers','Online deck and offline brain help each other','on','WIRED']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="dt-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="dt-beat">Better: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="desktopPanel"><div class="dt-hero"><img class="dt-eye" src="/images/orb-fuller-eye.jpg" alt="Visio fuller eye">'+
 '<div class="dt-crumb">VISION DESKTOP · NATIVE SHELL · SIGNED</div><h2>VISION DESKTOP</h2>'+
 '<div class="dt-sub">Vision as a real desktop app on your machine — tiny native shell, system webview, tray, native alerts, signed installers and updater for Windows, Mac and Linux. Capability allowlist, guardian commands, nothing external, money stays your tap.</div>'+
 '<div class="dt-row"><button id="dtHealth">CHECK DESKTOP</button><button class="alt" id="dtPlan">RELEASE PLAN</button></div><div class="dt-out" id="dtOut"></div>'+
 '<div class="dt-grid">'+cards+'</div></div></div>';
}
function show(t){var o=document.getElementById('dtOut');if(o){o.style.display='block';o.textContent=t;}}
function wire(){
 var h=document.getElementById('dtHealth'),p=document.getElementById('dtPlan');
 if(h)h.onclick=function(){show('Checking...');fetch('/api/status?desktop=1&action=health').then(function(r){return r.json()}).then(function(j){
  show(j&&j.kind?('Desktop: '+j.features_wired+'/'+j.features_total+' wired, platforms '+j.platforms.join(', ')+', installers '+(j.installers_live?'LIVE':'SEAT OWED')+' — '+j.rules):'Owner sign-in needed — desktop gate honest.');
 }).catch(function(){show('Desktop wired canonical; live after deploy slot.');});};
 if(p)p.onclick=function(){show('Loading plan...');fetch('/api/status?desktop=1&action=plan').then(function(r){return r.json()}).then(function(j){
  show(j&&j.plan?('Plan: '+j.plan.app+' v'+j.plan.version+' · CI '+j.plan.ci_matrix.join(' + ')+' · seats: '+j.plan.seats_owed.join('; ')):'Owner sign-in needed — plan gate honest.');
 }).catch(function(){show('Desktop wired canonical; live after deploy slot.');});};
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(['towers','agents','settings'].indexOf(slug)>-1){html+=render();setTimeout(wire,0);}
 return html;
};
})();
