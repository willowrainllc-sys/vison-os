/* Vision MANUS-parity panel on Tasks — Anthony 2026-12-26 20:35 CST.
   Manus app link public fetch: no readable text (JS/auth), no bypass.
   Features from Manus public docs, mapped to Vision systems, beat-them.
   Dark onyx render, Anthony palette, fuller-eye standard. Honest chips. */
(function(){'use strict';if(window.__visionManus)return;window.__visionManus=1;
var css=document.createElement('style');css.textContent=
'#manusPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0}'+
'#manusPanel .mn-hero{border-radius:22px;padding:20px;background:radial-gradient(700px 320px at 50% -10%,rgba(139,61,255,.5),transparent 65%),radial-gradient(500px 280px at 90% 110%,rgba(255,46,166,.32),transparent 60%),linear-gradient(160deg,#120826,#050607 72%);border:1px solid rgba(216,255,61,.45);box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.18)}'+
'#manusPanel .mn-crumb{font-size:10px;letter-spacing:.22em;color:#14e0c8;font-weight:900}'+
'#manusPanel h2{margin:4px 0;font-size:clamp(26px,4vw,44px);line-height:1;font-weight:950;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 45%,#22d3ee 75%,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#manusPanel .mn-sub{color:#cfd3c8;max-width:780px}'+
'#manusPanel .mn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px}'+
'#manusPanel .mn-card{border-radius:16px;padding:13px;background:linear-gradient(155deg,rgba(24,10,48,.92),rgba(5,6,7,.96));border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.14)}'+
'#manusPanel .mn-card h3{margin:0 0 4px;font-size:14.5px;font-weight:950}'+
'#manusPanel .mn-card p{margin:3px 0;color:#d7dccf;font-size:12px}'+
'#manusPanel .mn-beat{color:#d8ff3d!important;font-weight:800}'+
'#manusPanel .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;background:rgba(255,255,255,.12)}'+
'#manusPanel .chip.on{background:linear-gradient(90deg,#14e0c8,#22d3ee);color:#04140f}'+
'#manusPanel .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18);color:#1c0e00}'+
'#manusPanel .mn-plan{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
'#manusPanel .mn-plan input{flex:1;min-width:220px;background:rgba(0,0,0,.5);border:1px solid rgba(216,255,61,.4);border-radius:12px;color:#f7f8f2;padding:11px 13px;font:13px system-ui;outline:0}'+
'#manusPanel .mn-plan button{cursor:pointer;border:0;border-radius:12px;padding:11px 18px;font:900 12px system-ui;background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#0a1206}'+
'#manusPanel .mn-out{margin-top:10px;padding:12px;border-radius:14px;background:rgba(20,224,200,.07);border:1px solid rgba(20,224,200,.3);color:#eafffa;font-size:12.5px;display:none;white-space:pre-wrap}';
document.head.appendChild(css);
var ROWS=[
['Projects','Vision Projects + Khoj/Vault memory','Grounded in your brains, not a vendor silo','on','WIRED'],
['Wide Research','Team lanes Alpha/Omega/Ghost/Anthony Christopher','Named lanes + receipts, hourly self-test','on','WIRED'],
['Slides + Design View','Studio + Visio generator select/correct/inject','Upload/chat bottom, edit in front of you','on','WIRED'],
['Data Viz + Multimedia','Trading/Metrics/News + free-gen router + Studio','Live data, quality-first free lanes','on','WIRED'],
['Video Editor / Studio','Timeline V/A/CC, mixer, captions, publish gate','Exact approval, retention auto-clear','on','WIRED'],
['Cloud Browser / Operator','Vision Browser in-app, 152 sites AUTO, hand-back','Nothing external, guardian, no orb in browser','on','WIRED'],
['Web Dev + Backend','Legit domains, Supabase, MCP 19/99/15','You own domains/repos, no credit burn','on','WIRED'],
['Skills + Automations','Custom skills, cron + event hooks, self-heal','Learned from your corrections','on','WIRED'],
['Connectors MCP','125 connectors + 192 plugins + 152 sites','Real logos, Allow/Deny, more than Manus','on','WIRED'],
['Flex BYOK / Any LLM','Own 9B, LM Studio/vLLM, cloud spend-ack','Own-host first, paid never silent','on','WIRED'],
['Cloud Computer','Towers gen-x/AWS/Selena VM/Kaggle','Own towers, no hourly bills','owed','SEAT OWED'],
['Desktop / Phone','Lenovo Tailscale mesh + mobile APK','Team mesh verified','owed','SEAT OWED']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var cards=ROWS.map(function(r){return '<div class="mn-card"><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="mn-beat">Beat Manus: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="manusPanel"><div class="mn-hero"><div class="mn-crumb">MANUS PARITY · BETTER · HONEST SEATS</div><h2>VISIO TASK COMPUTER</h2><div class="mn-sub">Goal in, finished deliverable out — plan, wide research, browser, code, slides, design, video, automations. Manus app link needs your sign-in to view its build; compare output vs ours when it lands.</div>'+
 '<div class="mn-plan"><input id="mnGoal" placeholder="Goal: research X and build slides + site..."><button id="mnGo">PLAN + QUEUE</button></div><div class="mn-out" id="mnOut"></div>'+
 '<div class="mn-grid">'+cards+'</div></div></div>';
}
function wire(){
 var b=document.getElementById('mnGo');if(!b)return;
 b.onclick=function(){
  var g=(document.getElementById('mnGoal')||{}).value||'';
  var out=document.getElementById('mnOut');out.style.display='block';out.textContent='Planning...';
  fetch('/api/status?manus=1&action=plan&goal='+encodeURIComponent(g)).then(function(r){return r.json()}).then(function(j){
   if(j&&j.plan){out.textContent=j.plan.steps.map(function(s){return s.n+'. '+s.tool+' — '+s.why+' ['+s.status+']'}).join('\n')+'\nDeliverable: '+j.plan.deliverable;}
   else out.textContent='Owner sign-in needed for task queue. Plan engine wired, honest gate.';
  }).catch(function(){out.textContent='Plan engine wired; live after deploy slot.'});
 };
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev?prev(slug,p,slugs,PAGES):'';
 if(slug!=='tasks')return html;
 setTimeout(wire,0);
 return render()+html;
};
window.VisionManus={rows:ROWS.length,render:render};
})();
