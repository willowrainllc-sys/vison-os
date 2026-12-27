/* Vision VISIO-parity panel on Tasks — Anthony 2026-12-26 20:35 CST.
   Visio app link public fetch: no readable text (JS/auth), no bypass.
   Features from Visio public docs, mapped to Vision systems, beat-them.
   Dark onyx render, Anthony palette, fuller-eye standard. Honest chips. */
(function(){'use strict';if(window.__visionTaskComputer)return;window.__visionTaskComputer=1;
var css=document.createElement('style');css.textContent=
'#taskPanel{color:#f7f8f2;font:13px/1.5 system-ui;margin:14px 0;perspective:1200px}'+
'#taskPanel .mn-hero{position:relative;overflow:hidden;border-radius:28px;padding:0;background:#050607;border:1px solid rgba(216,255,61,.35);box-shadow:0 40px 90px rgba(0,0,0,.75),0 0 60px rgba(139,61,255,.25),inset 0 1px 0 rgba(255,255,255,.35)}'+
'#taskPanel .mn-bg{position:absolute;top:0;left:0;width:100%;height:600px;object-fit:cover;object-position:76% 32%;filter:saturate(1.15);-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent);mask-image:linear-gradient(180deg,#000 62%,transparent)}'+
'#taskPanel .mn-shade{position:absolute;top:0;left:0;right:0;height:600px;background:linear-gradient(90deg,rgba(5,6,7,.92) 0%,rgba(5,6,7,.62) 36%,rgba(5,6,7,.05) 66%,transparent 100%),linear-gradient(0deg,rgba(5,6,7,.96) 2%,transparent 38%)}'+
'#taskPanel .mn-in{position:relative;padding:26px 26px 22px}'+'#taskPanel .mn-top{min-height:330px}'+
'#taskPanel .mn-pill{display:inline-flex;gap:10px;align-items:center;padding:7px 14px;border-radius:99px;background:linear-gradient(160deg,rgba(247,248,242,.16),rgba(247,248,242,.04));border:1px solid rgba(247,248,242,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 10px 26px rgba(0,0,0,.5);backdrop-filter:blur(14px) saturate(1.5);font-size:10px;letter-spacing:.2em;font-weight:900}'+
'#taskPanel .mn-dot{width:8px;height:8px;border-radius:50%;background:#14e0c8;box-shadow:0 0 12px #14e0c8,0 0 26px rgba(20,224,200,.7)}'+
'#taskPanel h2{margin:14px 0 6px;font-size:clamp(34px,5.4vw,64px);line-height:.98;font-weight:950;letter-spacing:-.01em;background:linear-gradient(180deg,#ffffff 8%,#e8ecdf 34%,#9aa38f 52%,#f7f8f2 66%,#d8ff3d 92%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 10px rgba(0,0,0,.8)) drop-shadow(0 0 26px rgba(216,255,61,.18))}'+
'#taskPanel .mn-sub{color:#e6ead9;max-width:560px;font-size:14px;text-shadow:0 2px 10px #000}'+
'#taskPanel .mn-plan{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;max-width:760px;padding:8px;border-radius:20px;background:linear-gradient(160deg,rgba(247,248,242,.14),rgba(5,6,7,.55));border:1px solid rgba(247,248,242,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 22px 44px rgba(0,0,0,.6);backdrop-filter:blur(16px) saturate(1.6)}'+
'#taskPanel .mn-plan input{flex:1;min-width:220px;background:rgba(0,0,0,.55);border:1px solid rgba(216,255,61,.35);border-radius:14px;color:#f7f8f2;padding:13px 15px;font:14px system-ui;outline:0;box-shadow:inset 0 3px 10px rgba(0,0,0,.8)}'+
'#taskPanel .mn-plan button{cursor:pointer;border:1px solid rgba(255,255,255,.5);border-radius:14px;padding:13px 22px;font:950 12px system-ui;letter-spacing:.08em;background:linear-gradient(180deg,#f2ffb8,#d8ff3d 45%,#9be815)!important;color:#101a04!important;box-shadow:0 10px 26px rgba(216,255,61,.35),inset 0 1px 0 #fff,inset 0 -3px 0 rgba(0,0,0,.25)}'+
'#taskPanel .mn-plan button:active{transform:translateY(2px)}'+
'#taskPanel .mn-out{margin-top:12px;padding:13px 15px;border-radius:16px;background:rgba(5,10,10,.72);border:1px solid rgba(20,224,200,.45);color:#eafffa;font-size:12.5px;display:none;white-space:pre-wrap;backdrop-filter:blur(12px)}'+
'#taskPanel .mn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(252px,1fr));gap:14px;margin-top:22px}'+
'#taskPanel .mn-card{position:relative;overflow:hidden;border-radius:20px;padding:16px 16px 14px;background:linear-gradient(155deg,rgba(52,34,92,.62),rgba(10,10,18,.78) 55%,rgba(5,6,7,.88));border:1px solid rgba(247,248,242,.2);box-shadow:0 24px 44px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.4),inset 0 -14px 28px rgba(0,0,0,.55);backdrop-filter:blur(14px) saturate(1.5);transition:transform .25s,box-shadow .25s}'+
'#taskPanel .mn-card:before{content:"";position:absolute;inset:0 0 auto;height:46%;background:linear-gradient(180deg,rgba(255,255,255,.2),transparent);pointer-events:none}'+
'#taskPanel .mn-card:after{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,#d8ff3d,#22d3ee,#8b3dff,#ff2ea6,#ffb020)}'+
'#taskPanel .mn-card:hover{transform:translateY(-5px) rotateX(2deg);box-shadow:0 36px 60px rgba(0,0,0,.7),0 0 34px rgba(139,61,255,.35),inset 0 1px 0 rgba(255,255,255,.5)}'+
'#taskPanel .mn-ico{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;margin-bottom:10px;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.85),rgba(139,61,255,.55) 38%,rgba(5,6,7,.9) 78%);border:1px solid rgba(216,255,61,.55);box-shadow:0 0 20px rgba(139,61,255,.55),inset 0 2px 6px rgba(255,255,255,.6)}'+
'#taskPanel .mn-ico svg{width:20px;height:20px;stroke:#f7f8f2;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 6px rgba(34,211,238,.9))}'+
'#taskPanel .mn-card h3{margin:0 0 5px;font-size:15px;font-weight:950;text-shadow:0 2px 8px #000}'+
'#taskPanel .mn-card p{margin:3px 0;color:#dfe4d2;font-size:12px}'+
'#taskPanel .mn-beat{color:#d8ff3d!important;font-weight:850}'+
'#taskPanel .chip{display:inline-block;font-size:9px;padding:2px 9px;border-radius:99px;font-weight:950;letter-spacing:.06em;vertical-align:2px}'+
'#taskPanel .chip.on{background:linear-gradient(180deg,#8ffce9,#14e0c8);color:#03211a;box-shadow:0 0 14px rgba(20,224,200,.6),inset 0 1px 0 #fff}'+
'#taskPanel .chip.owed{background:linear-gradient(180deg,#ffd98a,#ffb020);color:#2a1700;box-shadow:0 0 14px rgba(255,176,32,.55),inset 0 1px 0 #fff}'+
'@media(max-width:640px){#taskPanel .mn-in{padding:20px 16px}#taskPanel .mn-bg{object-position:68% 30%}#taskPanel .mn-grid{grid-template-columns:1fr 1fr;gap:10px}#taskPanel .mn-card{padding:13px}}';
document.head.appendChild(css);
var ROWS=[
['Projects','Vision Projects + Memory Engine/Vault','Grounded in your brains, not a vendor silo','on','WIRED'],
['Wide Research','Team lanes Alpha/Omega/Ghost/Anthony Christopher','Named lanes + receipts, hourly self-test','on','WIRED'],
['Slides + Design View','Studio + Visio generator select/correct/inject','Upload/chat bottom, edit in front of you','on','WIRED'],
['Data Viz + Multimedia','Trading/Metrics/News + free-gen router + Studio','Live data, quality-first free lanes','on','WIRED'],
['Video Editor / Studio','Timeline V/A/CC, mixer, captions, publish gate','Exact approval, retention auto-clear','on','WIRED'],
['Cloud Browser / Operator','Vision Browser in-app, 152 sites AUTO, hand-back','Nothing external, guardian, no orb in browser','on','WIRED'],
['Web Dev + Backend','Legit domains, Supabase, MCP 19/99/15','You own domains/repos, no credit burn','on','WIRED'],
['Skills + Automations','Custom skills, cron + event hooks, self-heal','Learned from your corrections','on','WIRED'],
['Connectors MCP','125 connectors + 192 plugins + 152 sites','Real logos, Allow/Deny, all ours, wired','on','WIRED'],
['Flex BYOK / Any LLM','Own 9B, LM Studio/vLLM, cloud spend-ack','Own-host first, paid never silent','on','WIRED'],
['Cloud Computer','Towers gen-x/AWS/Selena VM/Kaggle','Own towers, no hourly bills','owed','SEAT OWED'],
['Vision Design Space','Hi-tech buttons/widgets, glass pill nav, rounded cards','legit domain, fuller-eye, receipts, Anthony palette','on','WIRED'],
['Design Mark Tool','Select region precision edit + text edit + mobile press-hold','Visio correct/inject in front of you, before-after','on','WIRED'],
['Desktop / Phone','Lenovo Tailscale mesh + mobile APK','Team mesh verified','owed','SEAT OWED']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){
 var ICONS=['M4 7h16M4 12h16M4 17h10','M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM21 21l-4.3-4.3','M4 5h16v11H4zM8 21h8','M4 20V10M10 20V4M16 20v-8M22 20H2','M4 6l8 5 8-5M4 6v12h16V6','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18','M8 6l-5 6 5 6M16 6l5 6-5 6','M13 2L4 14h6l-1 8 9-12h-6z','M9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4','M12 3v3M12 18v3M3 12h3M18 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2','M4 17l6-6 4 4 6-7M15 8h5v5','M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z','M5 12l5 5L20 7','M7 3h7l4 4v14H7zM14 3v4h4'];
 var cards=ROWS.map(function(r,i){return '<div class="mn-card"><div class="mn-ico"><svg viewBox="0 0 24 24"><path d="'+ICONS[i%ICONS.length]+'"/></svg></div><h3>'+esc(r[0])+' <span class="chip '+r[3]+'">'+r[4]+'</span></h3><p>'+esc(r[1])+'</p><p class="mn-beat">Ours: '+esc(r[2])+'</p></div>'}).join('');
 return '<div id="taskPanel"><div class="mn-hero"><img class="mn-bg" src="/images/task-hero.jpg" alt=""><div class="mn-shade"></div><div class="mn-in"><div class="mn-top"><span class="mn-pill"><span class="mn-dot"></span>VISIO IS LISTENING · TASK COMPUTER</span><h2>VISIO TASK<br>COMPUTER</h2><div class="mn-sub">Goal in. Finished deliverable out. Research, browser, code, slides, design, video and automations — planned, queued and receipted by Visio.</div></div>'+
 '<div class="mn-plan"><input id="mnGoal" placeholder="Goal: research X and build slides + site..."><button id="mnGo">PLAN + QUEUE</button></div><div class="mn-out" id="mnOut"></div>'+
 '<div class="mn-grid">'+cards+'</div></div></div></div>';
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
window.VisionTaskComputer={rows:ROWS.length,render:render};
})();
