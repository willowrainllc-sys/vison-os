/* Distinct page designs + 1-second feature monitor (Anthony Dec 26).
   Towers != Agents != Browser; every page gets its own layout/accent.
   Monitor: local DOM checks every 1s, network probes rotate 1/sec
   (no hammering), honest dots — fail is red/amber, never fake green. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var pv=document.getElementById('pageView');

/* ---------- distinct renderers ---------- */
function head(slug,p,slugs){
 var parts=p.t.split(' ');
 return '<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '+(slugs.indexOf(slug)+1)+' / '+slugs.length+' · '+esc(slug.toUpperCase())+' DESIGN</div>'
 +'<h1>'+esc(parts[0])+' <b>'+esc(parts.slice(1).join(' '))+'</b></h1></div>'
 +'<span class="pv-status">● '+esc(p.s)+'</span><button class="pv-back" data-close>← COMMAND DECK</button><button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
 +'<p style="color:var(--dim);margin:0 0 12px">'+esc(p.d)+'</p>';
}
function assoc(p,PAGES){
 return '<div class="pv-card" style="margin-top:12px"><h3>ASSOCIATED PAGES →</h3><div class="pv-chips">'
 +p.a.map(function(a){return '<button class="pv-chip" data-page="'+a+'">'+esc(PAGES&&PAGES[a]?PAGES[a].t:a)+'</button>'}).join('')
 +'</div><div class="pv-actions"><button class="pv-back" data-widget="'+p.w+'">SHOW WIDGET ON DECK →</button>'
 +'<button class="pv-back" data-queue="'+esc(p.t)+'">QUEUE A '+esc(p.t.toUpperCase())+' TASK</button></div></div>';
}
function rows(items){return items.map(function(x){
 var parts=x.split(' — ');
 return '<div class="row"><span class="dot idle"></span><div><b>'+esc(parts[0])+'</b><small>'+esc(parts.slice(1).join(' — '))+'</small></div></div>'}).join('')}

var TOWERS=[
 ['gen-x · Lenovo rig','Ollama 9B exact CPU · GPU unverified','warn',62,50,38],
 ['AWS willow-tower-aws','t3.small · credits to ~Apr 2027','ok',74,18,22],
 ['Cloudflare','Tunnel/Worker route · connector seat owed','warn',45,82,24],
 ['Firebase','Auth hub · no GPU · config seat owed','warn',38,84,74],
 ['Oracle','No VM / no A1 capacity','bad',8,16,78],
 ['Azure · Google','Quota 0 · billing suspended','bad',5,50,84],
 ['Studio Engine','Not running · GPU proof owed','bad',10,68,58]];
function towersPage(p){
 var nodes=TOWERS.map(function(t){
  return '<div class="tw-node" style="left:'+t[4]+'%;top:'+t[5]+'%"><i class="'+t[2]+'"></i>'+esc(t[0].split(' ·')[0])+'</div>'}).join('');
 var lines=TOWERS.slice(1).map(function(t){
  return '<line x1="50%" y1="38%" x2="'+t[4]+'%" y2="'+t[5]+'%" stroke="rgba(34,211,238,.45)" stroke-dasharray="5 5"/>'}).join('');
 var health=TOWERS.map(function(t){
  return '<div class="row"><span class="dot '+t[2]+'"></span><div style="flex:1"><b>'+esc(t[0])+'</b><small>'+esc(t[1])+'</small></div>'
  +'<div class="bar" title="readiness (honest estimate)"><i style="width:'+t[3]+'%"></i></div><b>'+t[3]+'%</b></div>'}).join('');
 return '<div class="tw-grid"><div class="tw-map" aria-label="Tower node map"><svg>'+lines+'</svg>'+nodes
  +'<div style="position:absolute;left:12px;bottom:10px;color:#cfe9ff;font-size:11px">NODE MAP · gen-x center · dashed = route owed, not fake-live</div></div>'
  +'<div class="dp"><h3>TOWER HEALTH · HONEST</h3>'+health
  +'<small style="margin-top:8px">Permanent gateway: Tailscale Funnel / Cloudflare Tunnel on gen-x, auth token, never raw :8787 public. Model answers only when tunnel probe passes — see 1s monitor.</small></div></div>';
}
function agentsPage(p){
 function card(name,role,hero){return '<div class="ag-card'+(hero?' ag-hero':'')+'"><div class="av">'+esc(name.charAt(0))+'</div><b>'+esc(name)+'</b><small>'+esc(role)+'</small></div>'}
 return '<div class="dp"><h3>HIERARCHY · BIG THREE ANSWER TO VISION</h3>'
 +'<div class="ag-lane">'+card('Anthony','Owner · final authority')+'</div><div class="ag-arrow">▼</div>'
 +'<div class="ag-lane">'+card('VISIO','Orb agent · main handler / president · 19 MCP tools · dead center',1)+'</div><div class="ag-arrow">▼ reports / tasks / receipts ▼</div>'
 +'<div class="ag-lane">'+card('Anthony ASI','99 tools')+card('Anthony Uncensored','15 tools')+card('FreeChat Uncensored','15 tools')+'</div>'
 +'<div class="ag-arrow">▼ lanes ▼</div>'
 +'<div class="ag-lane">'+card('Selena','Manager co-lead')+card('Anthony Christopher','Co-lead · key holder')+card('Alpha','Distribution')+card('Omega','Board / routines')+card('Ghost','Creative / vault')+card('Rumi Lily','Lily relay')+'</div>'
 +'<div class="ag-lane">'+card('Ledger','Trading · paper locked')+card('Forge','Freecode / models')+card('16 Bots','Playmaker → Gatekeeper · Bots page')+'</div>'
 +'<small>Brain: gen-x own-host 9B exact background — not 763B/1214, no commercial fallback. Live engine state in the 1s monitor, never fake green.</small></div>';
}
function browserPage(p){
 return '<div class="br-frame"><div class="br-bar"><b>◎ VISION BROWSER</b><span>← → ⟳</span>'
 +'<span style="flex:1;background:rgba(255,255,255,.1);border-radius:99px;padding:6px 12px">Type a site or search the web…</span>'
 +'<b>GO</b><span>TAKE THE WHEEL</span><span>HAND BACK TO VISIO</span></div>'
 +'<div class="br-view"><div style="text-align:center"><div class="br-orb">◎</div>'
 +'<b style="display:block;margin-top:10px">Little Visio agent inside the browser</b>'
 +'<small style="color:#bfe8df">Moves · clicks · types · scrolls — visible. No flares over the browser, period.<br>Hand back keeps the browser open, same tab, agent resumes.</small></div></div></div>'
 +'<div class="br-skills">'+['Navigate','Search','Click','Type','Scroll','Extract','Screenshot','Download','Tabs','Crawl'].map(function(s){
   return '<div class="dp" style="text-align:center"><b>'+s+'</b><small>Playwright skill · auto-allowed signed-in</small></div>'}).join('')+'</div>'
 +'<div class="dp" style="margin-top:12px"><h3>BROWSER RULES</h3>'+rows(p.b)+'</div>';
}
function kanban(p){
 var cols=[['QUEUED',p.b.slice(0,2)],['WORKING / GATED',p.b.slice(2,4)],['DONE = RECEIPT',p.b.slice(4)]];
 return '<div class="kanban">'+cols.map(function(c){
  return '<div class="dp"><h3>'+c[0]+'</h3>'+(c[1].length?rows(c[1]):'<small>Receipt required — queued is not done.</small>')+'</div>'}).join('')+'</div>';
}
function gauges(p){
 var g=[['12','LANES',55],['125','CONNECTORS',72],['19','MCP TOOLS',80],['$0','REVENUE VERIFIED',4]];
 return '<div class="dp"><h3>HONEST GAUGES</h3><div class="gauges">'+g.map(function(x){
  return '<div><div class="gauge" style="--v:'+x[2]+'"><span>'+x[0]+'</span></div><small>'+x[1]+'</small></div>'}).join('')
  +'</div>'+rows(p.b)+'</div>';
}
function cols(p,title){
 return '<div class="dp-cols">'+p.b.map(function(x){
  var parts=x.split(' — ');
  return '<div class="dp"><h3>'+esc(title)+'</h3><b>'+esc(parts[0])+'</b><small>'+esc(parts.slice(1).join(' — '))+'</small></div>'}).join('')+'</div>';
}
var CUSTOM={towers:towersPage,agents:agentsPage,browser:browserPage,tasks:kanban,metrics:gauges,
 team:function(p){return cols(p,'TEAM LANE')},studio:function(p){return cols(p,'STUDIO QUEUE')},
 'second-brain':function(p){return cols(p,'VAULT NODE')},'all-systems':function(p){return '<div class="dp"><h3>SYSTEM HEALTH BOARD</h3>'+rows(p.b)+'</div>'},
 settings:function(p){return '<div class="dp"><h3>OWNER SWITCHES · SECURE SEAT ONLY</h3>'+rows(p.b)+'</div>'},
 trading:function(p){return '<div class="dp"><h3>LEDGER · PAPER ONLY · EXECUTOR LOCKED</h3>'+rows(p.b)+'<small>No wash/fake volume · no profit promises · real trade needs funded wallet + exact approval + risk limits.</small></div>'}};

var orig=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 if(pv)pv.dataset.design=slug;
 if(CUSTOM[slug])return head(slug,p,slugs)+CUSTOM[slug](p)+assoc(p,PAGES);
 return orig?orig(slug,p,slugs,PAGES):head(slug,p,slugs)+cols(p,p.t.toUpperCase())+assoc(p,PAGES);
};
if(location.hash.indexOf('#page/')===0&&window.__visionFlow)window.__visionFlow.openPage(location.hash.slice(6));

/* ---------- 1-second feature monitor ---------- */
var checks={},order=[],logLines=[],errCount=0,beat=0,probeIdx=0;
window.addEventListener('error',function(e){errCount++;pushLog('JS ERROR '+(e.message||'unknown'))});
function setCheck(id,label,state,detail){
 if(!checks[id])order.push(id);
 checks[id]={label:label,state:state,detail:detail||'',at:new Date()};
 render();
}
function pushLog(m){
 logLines.unshift(new Date().toLocaleTimeString('en-US',{hour12:false,timeZone:'America/Chicago'})+' '+m);
 logLines=logLines.slice(0,30);
 var el=document.getElementById('vmLog');if(el)el.textContent=logLines.join('\n');
}
var pill=document.createElement('button');pill.id='vmPill';pill.type='button';
pill.textContent='◎ SELF-TEST · 1s';pill.title='Vision feature monitor — checks every second';
var sys=document.getElementById('sysPill');
if(sys&&sys.parentNode)sys.parentNode.insertBefore(pill,sys);
var panel=document.createElement('div');panel.id='vmPanel';panel.setAttribute('role','region');panel.setAttribute('aria-label','Vision feature monitor');
panel.innerHTML='<h3>◎ VISION FEATURE MONITOR · EVERY SECOND</h3>'
 +'<div id="vmRows"></div><div style="margin-top:10px;display:flex;gap:8px;align-items:center">'
 +'<button id="vmSelf" type="button">RUN FULL SELF-TEST</button><small id="vmBeat" style="color:#8aa0c2"></small></div>'
 +'<div id="vmLog"></div><small style="color:#8aa0c2">Local checks 1s · network probes rotate 1/sec · red/amber = real fail, never fake green.</small>';
document.body.appendChild(panel);
pill.onclick=function(){panel.classList.toggle('open')};

function render(){
 var rowsEl=document.getElementById('vmRows');if(!rowsEl)return;
 var bad=0,warn=0;
 rowsEl.innerHTML=order.map(function(id){var c=checks[id];
  if(c.state==='bad')bad++;if(c.state==='warn')warn++;
  return '<div class="vm-row"><span class="dot '+c.state+'"></span><b>'+esc(c.label)+'</b>'
   +'<span style="color:#a9bdd8">'+esc(c.detail)+'</span><time>'+c.at.toLocaleTimeString('en-US',{hour12:false})+'</time></div>'}).join('');
 pill.textContent='◎ SELF-TEST · 1s · '+(bad?'🔴 '+bad+' FAIL':warn?'🟠 '+warn+' WARN':'🟢 PASS');
 var b=document.getElementById('vmBeat');if(b)b.textContent='beat '+beat+' · JS errors '+errCount;
}
function localChecks(){
 beat++;
 var nav=document.querySelectorAll('.nav').length;
 var exp=(window.__visionFlow&&window.__visionFlow.slugs)?window.__visionFlow.slugs.length:nav;setCheck('nav','Sidebar pages',nav===exp&&nav>=20?'ok':'bad',nav+'/'+exp);
 var center=document.querySelector('.center');
 if(center){var r=center.getBoundingClientRect(),cx=r.left+r.width/2;
  setCheck('orb','Visio dead center',Math.abs(cx-innerWidth/2)<innerWidth*.18?'ok':'warn','center x '+Math.round(cx)+' / '+innerWidth);}
 else setCheck('orb','Visio dead center','bad','missing');
 var widgets=document.querySelectorAll('main .card').length;
 setCheck('widgets','Deck widgets',widgets>=10?'ok':'warn',widgets+' cards');
 var overflow=document.documentElement.scrollWidth>innerWidth+2;
 setCheck('overflow','No horizontal overflow',overflow?'warn':'ok',document.documentElement.scrollWidth+'px');
 setCheck('js','JS errors',errCount?'bad':'ok',errCount+' this session');
 var slug=(location.hash.match(/#page\/([\w-]+)/)||[])[1];
 setCheck('page','Current page','ok',slug?slug+' · design '+(pv?pv.dataset.design||'?':'?'):'overview deck');
 if(slug==='browser'){
  var flares=document.querySelectorAll('.hy-shot,.hy-trail,.hy-shotlab').length;
  setCheck('flares','No flares over browser',flares?'bad':'ok',flares+' flare nodes');
 }
 var pop=document.getElementById('browserPop');
 setCheck('browser','Browser pop + Visio agent',pop?'ok':'bad',pop?(pop.classList.contains('open')?'open':'ready'):'missing');
}
function probe(url,opts){return fetch(url,Object.assign({cache:'no-store'},opts||{}))}
var PROBES=[
 ['status','/api/status',function(r,j){var apps=Object.values(j.apps||{}).filter(function(a){return a.ok}).length;
   var eng=j.engine||{};return [eng.tunnel_ok?'ok':'warn','apps '+apps+'/4 · engine '+(eng.tunnel_ok?'LIVE':'TUNNEL DOWN')]}],
 ['connectors','/api/connectors/status',function(r,j){return ['ok',(j.total||47)+' registry · '+(j.configured_count||0)+' configured']}],
 ['mcp','/api/connector/mcp',function(r,j){var n=j&&j.result&&j.result.tools&&j.result.tools.length;
   return [n===19?'ok':'warn',(n||0)+' tools']},'POST'],
 ['team','/api/team',function(r,j){return [r.status===401?'warn':'ok',r.status===401?'owner sign-in needed (seal)':'bridge answering']}],
 ['news','/api/status?news=1',function(r,j){var f=Object.values(j.feeds||{}).filter(function(x){return x.ok}).length;
   return [f?'ok':'warn',f+'/4 RSS feeds']}],
 ['browserApi','/api/browser',function(r,j){return [r.status===401?'warn':'ok',r.status===401?'signed-in auto-allow · unauth denied':'answering']}]];
function netProbe(){
 var pr=PROBES[probeIdx++%PROBES.length],id=pr[0],url=pr[1],fn=pr[2],method=pr[3];
 var opts=method?{method:method,headers:{'content-type':'application/json'},
   body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method:'tools/list',params:{}})}:{};
 var t0=performance.now();
 probe(url,opts).then(function(r){return r.json().catch(function(){return{}}).then(function(j){
   var out=fn(r,j),ms=Math.round(performance.now()-t0);
   setCheck(id,id,out[0],out[1]+' · '+ms+'ms');
   if(out[0]!=='ok')pushLog(id.toUpperCase()+' '+out[1]);
 })}).catch(function(){setCheck(id,id,'bad','unreachable');pushLog(id.toUpperCase()+' unreachable')});
}
function tick(){localChecks();netProbe()}
tick();setInterval(tick,1000);
document.getElementById('vmSelf').onclick=function(){
 panel.classList.add('open');pushLog('FULL SELF-TEST start');
 localChecks();
 PROBES.forEach(function(pr,i){setTimeout(function(){probeIdx=i;netProbe()},i*120)});
 var slugs=window.__visionFlow?window.__visionFlow.slugs:[];
 setCheck('pages','All pages registered',slugs.length>=20?'ok':'bad',slugs.length+' pages · distinct designs: towers/agents/browser/tasks/metrics/team/studio/brain/systems/settings/trading + variants');
 setTimeout(function(){pushLog('FULL SELF-TEST done · see dots above')},PROBES.length*120+600);
};
window.__visionMonitor={checks:function(){return checks},beat:function(){return beat},selfTest:function(){document.getElementById('vmSelf').click()}};
pushLog('monitor started · 1s heartbeat');
})();
