/* Vision DESKTOP UPDATER panel — Anthony 2026-12-26 22:24 CST.
   Signed self-update endpoint on our own domain: signature mandatory,
   downgrade refused, staged rollout, nothing external. Ours names
   only frontend. Dark onyx hi-tech, Anthony palette, fuller eye. */
(function(){'use strict';if(window.__visionUpdater)return;window.__visionUpdater=1;
var css=document.createElement('style');css.textContent=
'#updaterPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#updaterPanel .up-hero{position:relative;overflow:hidden;border-radius:24px;padding:22px;background:radial-gradient(760px 360px at 84% -12%,rgba(255,46,166,.42),transparent 65%),radial-gradient(540px 320px at 6% 118%,rgba(20,224,200,.3),transparent 60%),radial-gradient(420px 260px at 55% 120%,rgba(255,176,32,.2),transparent 62%),linear-gradient(160deg,#160a2e,#050607 72%);border:1px solid rgba(216,255,61,.5);box-shadow:0 28px 70px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(14px) saturate(1.3)}'+
'#updaterPanel .up-eye{position:absolute;right:18px;top:18px;width:108px;height:108px;border-radius:50%;object-fit:cover;border:2px solid rgba(216,255,61,.75);box-shadow:0 0 36px rgba(255,46,166,.7),0 14px 30px rgba(0,0,0,.6)}'+
'@media(max-width:640px){#updaterPanel .up-eye{width:64px;height:64px;right:14px;top:14px}#updaterPanel h2{max-width:64%}#updaterPanel .up-crumb{max-width:70%}#updaterPanel .up-sub{padding-right:52px}}'+
'#updaterPanel .up-crumb{font-size:10px;letter-spacing:.22em;color:#d8ff3d;font-weight:900}'+
'#updaterPanel h2{margin:4px 0;max-width:78%;font-size:clamp(26px,4vw,46px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 38%,#14e0c8 68%,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#updaterPanel .up-sub{color:#d7dccf;max-width:780px}'+
'#updaterPanel .up-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#updaterPanel .up-card{position:relative;overflow:hidden;border-radius:18px;padding:14px;background:linear-gradient(155deg,rgba(24,10,52,.94),rgba(5,6,7,.97));border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 32px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .18s,box-shadow .18s}'+
'#updaterPanel .up-card:before{content:"";position:absolute;inset:0;background:radial-gradient(320px 160px at 90% -20%,rgba(139,61,255,.45),transparent 65%),radial-gradient(260px 140px at 0% 115%,rgba(34,211,238,.25),transparent 60%);pointer-events:none}'+
'#updaterPanel .up-card:hover{transform:translateY(-3px);box-shadow:0 20px 42px rgba(0,0,0,.6),0 0 22px rgba(216,255,61,.32),inset 0 1px 0 rgba(255,255,255,.24)}'+
'#updaterPanel .up-card h3{position:relative;margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#updaterPanel .up-card p{position:relative;margin:3px 0;color:#d7dccf;font-size:12px}'+
'#updaterPanel .up-beat{color:#b6ff2e!important;font-weight:800}'+
'#updaterPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#updaterPanel .chip.on{background:linear-gradient(90deg,#d8ff3d,#14e0c8)!important;color:#0a1206!important}'+
'#updaterPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18)!important;color:#1c0e00!important}'+
'#updaterPanel .chip.off{background:linear-gradient(90deg,#ff2ea6,#6d28ff)!important;color:#fff!important}'+
'#updaterPanel .up-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;position:relative}'+
'#updaterPanel .up-row button{cursor:pointer;border:0;border-radius:13px;padding:11px 16px;font:900 12px system-ui;background:linear-gradient(90deg,#d8ff3d,#b6ff2e);color:#0a1206;box-shadow:0 8px 20px rgba(216,255,61,.3),inset 0 1px 0 rgba(255,255,255,.7)}'+
'#updaterPanel .up-row button.alt{background:linear-gradient(90deg,#22d3ee,#14e0c8);color:#02141a}'+
'#updaterPanel .up-row button:active{transform:translateY(2px)}'+
'#updaterPanel .up-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(216,255,61,.08);border:1px solid rgba(216,255,61,.35);color:#f4ffd6;font-size:12.5px;display:none;white-space:pre-wrap;position:relative}';
document.head.appendChild(css);
var ROWS=[
['Own-Domain Endpoint','Update checks hit vision.anthonyasi.com — no third-party update host','Nobody else can point your app at their build','on','WIRED'],
['Signature Mandatory','Every platform bundle must carry a signature or it is never served','App verifies against the key baked in at build','on','WIRED'],
['Downgrade Refused','Older or equal version answers no-update, always','Rollback ships as a new patch, never a silent step back','on','WIRED'],
['Staged Rollout','Release percentage buckets installs deterministically','Catch a bad build at 5% before it hits everyone','on','WIRED'],
['Asset Allowlist','Signed bundles only from our hosts, https only','External or swapped download links refused in code','on','WIRED'],
['First Signed Release','Updater keypair + signed bundles seated at CI release','Private key lives in CI secrets only, never chat','owed','SEAT OWED']];
function esc(s){return String(s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="up-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="up-beat">Better: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="updaterPanel"><div class="up-hero"><img class="up-eye" src="/images/orb-fuller-eye.jpg" alt="Visio fuller eye">'+
 '<div class="up-crumb">VISION DESKTOP · SIGNED UPDATER · OWN DOMAIN</div><h2>SIGNED UPDATER</h2>'+
 '<div class="up-sub">Vision Desktop updates itself only from signed builds served on our own domain — signature mandatory, downgrade refused, staged rollout, asset allowlist, receipts every check. No outside update server, nothing external.</div>'+
 '<div class="up-row"><button id="upHealth">CHECK UPDATER</button><button class="alt" id="upPlan">RELEASE FLOW</button></div><div class="up-out" id="upOut"></div>'+
 '<div class="up-grid">'+cards+'</div></div></div>';
}
function show(t){var o=document.getElementById('upOut');if(o){o.style.display='block';o.textContent=t;}}
function wire(){
 var h=document.getElementById('upHealth'),p=document.getElementById('upPlan');
 if(h)h.onclick=function(){show('Checking...');fetch('/api/status?updater=1&action=health').then(function(r){return r.json()}).then(function(j){
  show(j&&j.kind?('Updater: release '+(j.release_seated?('seated v'+j.latest_version+' signed '+j.signed_platforms.join(', ')):'SEAT OWED — honest no-update until first signed release')+' · targets '+j.targets.length+' · '+j.rules):'Owner sign-in needed — updater gate honest.');
 }).catch(function(){show('Updater wired canonical; live after deploy slot.');});};
 if(p)p.onclick=function(){show('Loading flow...');fetch('/api/status?updater=1&action=plan').then(function(r){return r.json()}).then(function(j){
  show(j&&j.plan?('Flow: '+j.plan.release_flow.join(' → ')+' · seats: '+j.plan.seats_owed.join('; ')):'Owner sign-in needed — plan gate honest.');
 }).catch(function(){show('Updater wired canonical; live after deploy slot.');});};
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(['towers','agents','settings'].indexOf(slug)>-1){html+=render();setTimeout(wire,0);}
 return html;
};
})();
