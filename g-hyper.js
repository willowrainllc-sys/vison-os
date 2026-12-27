/* G theme switch + hyper-visual subpages + News Live. Overview layout/orb untouched. */
(function(){
var qs=new URLSearchParams(location.search);
var mode=qs.get('mode')||localStorage.getItem('vision-mode')||'day';
if(mode!=='day'&&mode!=='night')mode='day';
function imgDir(){return '/images/g-'+(document.body.dataset.mode||mode)+'/';}
function swapImages(){
  document.querySelectorAll('img[src*="/images/"]').forEach(function(im){
    var m=im.getAttribute('src').match(/\/images\/(?:g-(?:day|night)\/)?([\w-]+\.jpg)/);
    if(m&&!/crystal|sample|fuller/.test(m[1]))im.src=imgDir()+m[1];
  });
  document.querySelectorAll('[data-hy-img]').forEach(function(el){
    el.style.backgroundImage='url('+imgDir()+el.dataset.hyImg+')';
  });
  var tv=document.getElementById('hyTv');
  if(tv)tv.src='https://www.tradingview.com/widgetembed/?symbol=SPX&interval=D&theme='+(document.body.dataset.mode==='day'?'light':'dark')+'&style=1&locale=en';
}
function applyMode(m){
  mode=m;document.body.dataset.mode=m;localStorage.setItem('vision-mode',m);
  var b=document.getElementById('modeSwitch');
  if(b)b.textContent=m==='day'?'☀ DAY · ULTRA WHITE':'☾ NIGHT · ONYX';
  var meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=m==='day'?'#f7f9fc':'#04060c';
  swapImages();
}
var pill=document.getElementById('sysPill');
var btn=document.createElement('button');btn.id='modeSwitch';btn.title='G Ultra White day / onyx night';
btn.onclick=function(){applyMode(mode==='day'?'night':'day')};
if(pill&&pill.parentNode)pill.parentNode.insertBefore(btn,pill);
applyMode(mode);

var IMG={'all-systems':'vision-hub.jpg',team:'vision-hub.jpg',studio:'studio-thumb.jpg','second-brain':'brain-graph.jpg',bots:'vision-desktop.jpg',agents:'vision-desktop.jpg',browser:'browser-mini.jpg',code:'vision-desktop.jpg',connectors:'vision-hub.jpg',tasks:'vision-phone.jpg',trading:'orb-globe.jpg',stores:'store-hoodie.jpg',content:'content-system.jpg',towers:'towers-map.jpg',phone:'vision-phone.jpg',voice:'vision-phone.jpg',location:'towers-map.jpg','live-log':'vision-desktop.jpg',metrics:'orb-globe.jpg',settings:'vision-desktop.jpg','news-live':'content-system.jpg'};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function wave(){var h='';for(var i=0;i<42;i++)h+='<i style="height:'+(14+Math.abs(Math.sin(i*.7))*38)+'px"></i>';return '<div class="hy-wave">'+h+'</div>';}
function spark(){var pts=[];for(var i=0;i<24;i++)pts.push((i*28)+','+(120-Math.abs(Math.sin(i*.55))*85-(i%5)*3));
  return '<svg viewBox="0 0 650 150" style="width:100%;height:150px"><polyline points="'+pts.join(' ')+'" fill="none" stroke="var(--g-pri)" stroke-width="4"/><polygon points="0,150 '+pts.join(' ')+' 650,150" fill="rgba(91,61,245,.18)"/></svg><small>Illustrative shape only — measured numbers in Metrics, no fake gains.</small>';}
function personCards(p){
  return '<div class="hy-cards">'+p.b.map(function(x){
    var parts=x.split(' — '),name=parts[0],desc=parts.slice(1).join(' — ')||'';
    return '<div class="hy-person"><div class="av">'+esc(name.trim().charAt(0).toUpperCase())+'</div><div><b>'+esc(name)+'</b><small>'+esc(desc)+'</small></div><span class="hy-state">●</span></div>';
  }).join('')+'</div>';
}
function termLines(slug,p){
  var log=document.getElementById('log');
  var live=log?log.innerText.split('\n').filter(Boolean).slice(-6):[];
  var lines=['[VISION] '+p.t+' page · '+p.s,'[GATE] writes Allow/Deny · Ask only money/credit','[VISIO] still · task-orbs shoot to sectors'];
  return '<div class="hy-term hy-term-live" data-live-term="1"><span class="live-dot">● LIVE STREAM</span> status · news · team · connectors — real feeds, honest when down<br>'+lines.concat(live).map(function(l,i){
    return '<span class="t">'+String(i).padStart(2,'0')+'</span> '+esc(l).replace(/\[([A-Z ]+)\]/,'[<span class="hl">$1</span>]');
  }).join('<br>')+'</div>';
}

var ROSTER={
 muse:[['Selena','Co-lead · coordinator · allow/deny gate','WORKING','Muse brain · routes uncensored work to gen-x 9B'],
 ['Anthony Christopher','Co-lead · key holder · claims second-check','QUEUED','Muse brain · owner-direct seating owed'],
 ['Alpha','Distribution · metrics · towers/stores/ads','WORKING','Muse brain'],
 ['Omega','Board coordinator · routines · Rumi relay','WORKING','Muse brain'],
 ['Ghost','Creative · moderation · Vault queue','WORKING','Muse brain'],
 ['Rumi Lily','Lily-side relay only · reminders','QUEUED','Muse brain · pending Lily call']],
 unc:[['Vision / Visio','Master command · 19 MCP tools · connectors hub','WORKING','BACKGROUND MODEL gen-x eriktonon/deepseek-v4.1-flash-1017 9B EXACT · not 763B/1214 · tunnel state live below'],
 ['Anthony ASI','Super agent · 99 MCP tools · Live TV · Feed','WORKING','gen-x 9B exact background · submit pending Anthony'],
 ['Anthony Uncensored','Super agent · 15 MCP tools full-scope','WORKING','gen-x 9B exact background · signed-in receipt owed'],
 ['FreeChat Uncensored','Super agent · 15 MCP tools full-scope','WORKING','gen-x 9B exact background · signed-in receipt owed'],
 ['Trading Agent','Memecoin scanner/rug/sizer · paper only','PAPER','gen-x 9B exact background · executor LOCKED'],
 ['Freecode','Code lane · HF labels/models wiring','WORKING','gen-x 9B exact background']],
 bots:[['Play Store Bot','Listings/tags/screenshots/AAB/AdMob/subs','BUILT','console read-back + Anthony approval to submit'],
 ['Content Pipeline Bot','draft→media→approval→social dry-run','WORKING','28 drafts · publish exact-approval only'],
 ['Christmas Video Bot','Christmas cuts/captions','BUILT','Studio Engine blocked · pick draft/caption/account/time'],
 ['Social Push Bot','FB/IG/Threads/YT/TikTok/X drafts','BUILT','exact approval per post · 0 approved YT queue'],
 ['Towers/Studio Engine Bot','gen-x/Ollama/tunnel/Studio Engine seat','BLOCKED','Ollama CPU-only up · Studio Engine not live, GPU unverified'],
 ['Browser Extension Bot','Extensions ×6 browsers · 18 ZIPs','WORKING','E2E pair/ack pass · store publish Anthony account'],
 ['Connector Bot','Full-scope MCP/OAuth/connectors','WORKING','Vision 19 + ASI 99 · 47 registry, 0 configured honest'],
 ['Ads Bot','AdSense/AdMob/app-ads','BLOCKED','$0 · nothing Ready · console read-backs owed'],
 ['Gmail Watch Bot','Verification/money notices hourly','WORKING','scheduled watch'],
 ['Housing Bot','3-bed ≤$1,500 crime-checked leads','QUEUED','fresh check before any fee · Kirchner Dec 30'],
 ['Money Guard Bot','Chime/CashApp/debts/deadlines','WORKING','watch · no pay without validation'],
 ['Routines Bot','23 routines library','BUILT','manifest deployed · cron approval pending'],
 ['Team Good-Morning Bot','Daily 9am team greetings/status','QUEUED','not confirmed sent'],
 ['Messenger Draft Bot','Morning reply drafts 8:28am','BLOCKED','Messenger disconnected Dec 24 · reconnect needed'],
 ['Public Clone Bot','Sanitized Vision public repo','BLOCKED','GitHub login rejected · Anthony step'],
 ['Persona/Entitlement Bot','Age gate + Stripe entitlement','BLOCKED','keys not seated · sandbox pass owed']]};
function rosterCards(list){return list.map(function(r){
 var cls=/BLOCKED/.test(r[2])?' blocked':/QUEUED|PAPER/.test(r[2])?' queued':/BUILT/.test(r[2])?' built':'';
 return '<div class="roster-card"><div class="av">'+esc(r[0].trim().charAt(0))+'</div><div><b>'+esc(r[0])+'</b><small>'+esc(r[1])+'</small><small>'+esc(r[3])+'</small></div><span class="lane'+cls+'">'+esc(r[2])+'</span></div>';}).join('');}
function rosterPage(slug){
 var head='<div class="hy-term" style="margin-bottom:10px"><span class="live-dot">● BACKGROUND MODEL — HONEST</span> gen-x own-host <b>eriktonon/deepseek-v4.1-flash-1017:latest · 9B EXACT</b> · NOT 763B / NOT 1214 (1214 unseated, needs 128GB+ host) · no commercial fallback · no relabel · <span data-engine-lane>engine tunnel: checking /api/status…</span><br>28 ROSTER = 6 Muse + 6 uncensored-brain + 16 bots · Anthony final authority · Selena + Anthony Christopher co-leads · WORKING/QUEUED/BUILT/BLOCKED never fake-live</div>';
 if(slug==='agents')return head+'<div class="roster-grid"><div class="roster-head">MUSE AGENTS · 6</div>'+rosterCards(ROSTER.muse)+'<div class="roster-head">UNCENSORED-BRAIN AGENTS · 6 · GEN-X 9B EXACT BACKGROUND</div>'+rosterCards(ROSTER.unc)+'</div>';
 return head+'<div class="roster-grid"><div class="roster-head">BOT AGENTS · 16 · BACKGROUND GEN-X 9B EXACT FOR UNCENSORED WORK</div>'+rosterCards(ROSTER.bots)+'</div>';
}

function special(slug,p){
  if(slug==='bots'||slug==='agents')return rosterPage(slug);
  if(slug==='browser')
    return '<div class="hy-term" style="margin-bottom:10px">● ● ● 🔒 vision.anthonyasi.com/command &nbsp;<span class="hl">TAKE THE WHEEL / HAND BACK</span></div><div class="hy-img" data-hy-img="browser-mini.jpg" style="min-height:220px"><div class="hy-txt"><small>● REAL SESSION</small><h2>Real browsing</h2><small>Watchable · authorized / public / own pages · no stealth</small></div></div><div style="margin-top:12px">'+personCards(p)+'</div>';
  if(slug==='code')
    return '<div class="hy-term">const orbit = await vision.spawn({<br>&nbsp;&nbsp;agent: <span class="hl">\'core\'</span>, mode: <span class="hl">\'autonomous\'</span>,<br>&nbsp;&nbsp;secure: true, handler: <span class="hl">\'Vision\'</span><br>})<br><span class="t">// additive only · never break chat/apps · don\'t touch models</span></div><div style="margin-top:12px">'+personCards(p)+'</div>';
  if(slug==='trading'||slug==='metrics')return spark()+'<div style="margin-top:12px">'+personCards(p)+'</div>';
  if(slug==='location')
    return '<div class="hy-chan" style="margin-bottom:12px"><span class="hy-live">ST. CHARLES, MO</span><iframe title="St. Charles map" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" credentialless referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=-90.62%2C38.72%2C-90.38%2C38.86&layer=mapnik&marker=38.7881%2C-90.4974"></iframe><div class="src">OPENSTREETMAP EMBED · HQ AREA ONLY · EXACT GPS CONSENT-ONLY · embed cookies partitioned</div></div>'+personCards(p);
  if(slug==='towers')
    return '<div class="hy-img" data-hy-img="towers-map.jpg" style="min-height:220px;margin-bottom:12px"><div class="hy-txt"><small>● GEN-X 9B LIVE</small><h2>Tower map</h2><small>Own-host first · permanent tunnel owed</small></div></div>'+personCards(p);
  if(slug==='stores'||slug==='content'||slug==='studio'){
    var imgs=slug==='stores'?['store-hoodie.jpg','store-watch.jpg','store-shoe.jpg']:['content-reel.jpg','content-system.jpg','content-pod.jpg'];
    return '<div class="hy-thumbs" style="margin-bottom:12px">'+imgs.map(function(i){return '<img src="'+imgDir()+i+'" alt="">';}).join('')+'</div>'+personCards(p);
  }
  if(slug==='connectors'){
    var names=[['Gmail','gmail'],['Calendar','googlecalendar'],['Drive','googledrive'],['GitHub','github'],['Vercel','vercel'],['Stripe','stripe'],['Shopify','shopify'],['Facebook','facebook'],['Instagram','instagram'],['Messenger','messenger'],['Outlook','microsoftoutlook'],['Figma','figma'],['Replit','replit'],['Wix','wix'],['Hue','philipshue'],['Square','square'],['Supabase','supabase'],['Hugging Face','huggingface'],['YouTube','youtube'],['Muse','anthropic']];
    return '<div class="hy-cards">'+names.map(function(n){return '<div class="hy-person"><img class="hy-logo" src="/icons/brands/'+n[1]+'.svg" alt="'+esc(n[0])+' logo"><div><b>'+esc(n[0])+'</b><small>official grant / vault only</small></div><span class="hy-state">●</span></div>';}).join('')+'</div><p style="margin-top:10px">125 catalogued · honest wired count on the deck widget — nothing fake-connected.</p>';
  }
  if(slug==='live-log')return termLines(slug,p)+'<div style="margin-top:12px">'+personCards(p)+'</div>';
  return personCards(p);
}
function newsPage(p,slugs){
  /* NEWS LIVE TV wall: /vision-news-live.js mounts live channel widgets here */
  return '<div id="visionNewsLiveHost"><div class="hy-ticker">● NEWS LIVE — loading live channels…</div></div>';
}
function loadNews(){
  if(window.__visionNewsLive){window.__visionNewsLive.mount();return;}
  fetch('/api/status?news=1').then(function(r){return r.json();}).then(function(d){
    var first='';
    Object.keys(d.feeds||{}).forEach(function(k){
      var el=document.getElementById('hy-'+k);if(!el)return;
      var f=d.feeds[k];
      if(!f.ok||!f.items.length){el.innerHTML='<li>Feed unavailable right now ('+esc(f.error||'no items')+') — honest empty, no filler.</li>';return;}
      if(!first)first=f.items[0].title;
      el.innerHTML=f.items.map(function(it){
        return '<li><a href="'+esc(it.link)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s">'+esc(it.title)+'</a><small>'+esc(f.label)+(it.date?' · '+esc(it.date):'')+'</small></li>';
      }).join('');
    });
    var t=document.getElementById('hyTicker');
    if(t&&first)t.textContent='● NEWS LIVE — '+first+' · RSS headlines source-linked · fetched '+d.fetched_at;
  }).catch(function(){
    ['stocks','political','tech','local'].forEach(function(k){
      var el=document.getElementById('hy-'+k);
      if(el)el.innerHTML='<li>News API unreachable — honest empty, retry on reopen.</li>';
    });
  });
}

function miniOrbBar(slug,p){
  var bars='';for(var i=0;i<15;i++)bars+='<i style="height:'+(8+Math.abs(Math.sin(i*.8))*26)+'px;animation-delay:'+(i*0.09)+'s"></i>';
  return '<div class="hy-orbbar"><div><h3 style="color:var(--g-pri);font-size:11px;letter-spacing:.18em;margin-bottom:7px">GENERATORS · BACKEND · TOWERS — REAL STATUS</h3>'
   +'<div class="hy-orbstat" id="hyOrbStat"><span>checking /api/status…</span></div></div>'
   +'<div class="hy-miniorb" id="hyMiniOrb" title="Still mini orb — task orbs shoot smooth to widgets"><div class="ring"></div><div class="ring ring2"></div><div class="shell"></div><div class="wave">'+bars+'</div></div>'
   +'<div><h3 style="color:var(--g-pri);font-size:11px;letter-spacing:.18em;margin-bottom:7px">TASK SHOTS → WIDGETS</h3>'
   +'<div class="hy-orbstat"><span class="hl">● VISIO STILL</span><span>smooth shots · no bounce</span><span>'+esc(p.t)+' widgets</span><span>Allow/Deny writes · Ask only money</span></div></div></div>';
}
var shotTimer=null;
function startShots(slug){
  if(slug==='browser'){if(shotTimer)clearInterval(shotTimer);return;} /* NO flares/task-orbs from browser, period (Anthony Dec 26) */
  if(shotTimer)clearInterval(shotTimer);
  var n=0;
  function shoot(){
    document.querySelectorAll('.hy-shot,.hy-trail,.hy-shotlab').forEach(function(e){e.remove()});
    var pv=document.getElementById('pageView'),orb=document.getElementById('hyMiniOrb');
    if(!pv||!pv.classList.contains('open')||!orb){if(shotTimer)clearInterval(shotTimer);return;}
    var targets=[].slice.call(pv.querySelectorAll('.hy-person,.hy-chan,.hy-kpi,.pv-card')).filter(function(e){var r=e.getBoundingClientRect();return r.top>0&&r.top<innerHeight&&r.width>40;});
    if(!targets.length)return;
    var el=targets[n++%targets.length],o=orb.getBoundingClientRect(),r=el.getBoundingClientRect();
    var x0=o.left+o.width/2,y0=o.top+o.height/2,x1=r.left+Math.min(60,r.width/2),y1=r.top+Math.min(30,r.height/2);
    var dot=document.createElement('div');dot.className='hy-shot';document.body.appendChild(dot);
    var lab=document.createElement('div');lab.className='hy-shotlab';lab.textContent='task → '+slug;document.body.appendChild(lab);
    var mx=(x0+x1)/2,my=(y0+y1)/2-Math.min(24,Math.abs(x1-x0)*.05),t0=performance.now(),dur=2100;var trails=[];for(var ti=0;ti<9;ti++){var td=document.createElement('div');td.className='hy-trail'+(ti%2?' c':'');td.style.width=td.style.height=(20-ti*1.8)+'px';td.style.opacity=String(.95-ti*.09);document.body.appendChild(td);trails.push(td);}
    function frame(now){
      var p=Math.min(1,(now-t0)/dur),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
      var x=(1-e)*(1-e)*x0+2*(1-e)*e*mx+e*e*x1,y=(1-e)*(1-e)*y0+2*(1-e)*e*my+e*e*y1;
      dot.style.left=x+'px';dot.style.top=y+'px';lab.style.left=x+'px';lab.style.top=y+'px';
      trails.forEach(function(td,ti){var u=Math.max(0,e-(ti+1)*.045);var tx=(1-u)*(1-u)*x0+2*(1-u)*u*mx+u*u*x1,ty=(1-u)*(1-u)*y0+2*(1-u)*u*my+u*u*y1;td.style.left=tx+'px';td.style.top=ty+'px';});
      if(p<1)requestAnimationFrame(frame);
      else{dot.remove();lab.remove();trails.forEach(function(td){td.remove()});el.classList.add('hy-hit');setTimeout(function(){el.classList.remove('hy-hit')},900);}
    }
    requestAnimationFrame(frame);
  }
  setTimeout(shoot,350);shotTimer=setInterval(shoot,2600);
}
function loadOrbStatus(){
  fetch('/api/status',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
    var el=document.getElementById('hyOrbStat');if(!el)return;
    var apps=Object.values(j.apps||{}).filter(function(a){return a.ok;}).length;
    var eng=j.engine||{};
    var seq=window.__visionEngine?window.__visionEngine.seq:null;
    el.innerHTML='<span class="hl">BACKEND Vercel hosted</span>'
     +'<span>GENERATOR gen-x 9B <b>'+(eng.tunnel_ok?'TUNNEL LIVE':'TUNNEL DOWN')+'</b>'+(eng.ms?' · '+eng.ms+'ms':'')+'</span>'
     +'<span>APPS <b>'+apps+'/4 up</b></span>'
     +'<span>TOWERS AWS t3.small credits · Oracle no VM · Azure quota 0</span>'
     +(seq!==null?'<span>ROUTINES 23 · QUEUE <b>'+seq+'/6,000</b> provisional</span>':'')
     +'<span>checked '+esc(String(j.checked_at||'').slice(11,19))+' UTC</span>';
  }).catch(function(){
    var el=document.getElementById('hyOrbStat');
    if(el)el.innerHTML='<span>status unreachable — not faked</span><span>TOWERS AWS t3.small · Oracle no VM · Azure quota 0</span>';
  });
}
window.__hyperPage=function(slug,p,slugs,PAGES){
  var parts=p.t.split(' ');
  var kpis=[[String(slugs.indexOf(slug)+1)+'/'+slugs.length,'PAGE'],[p.s.split('·')[0].trim(),'STATUS'],[String(p.b.length),'ON THIS PAGE'],[String(p.a.length),'ASSOCIATED']];
  var body=slug==='news-live'?newsPage(p,slugs):
    '<div class="hy-grid"><div class="pv-card"><h3>'+esc(p.t.toUpperCase())+' · HYPER WIDGETS</h3>'+special(slug,p)+'</div>'
    +'<div><div class="pv-card"><h3>⌁ TEAM TERMINAL · LIVE</h3>'+termLines(slug,p)+'</div>'
    +'<div class="pv-card" style="margin-top:12px"><h3>VISIO VOICE</h3>'+wave()+'<small>Visio stays still · little task-orbs shoot to sectors · lights when talking</small></div></div></div>';
  var html='<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '+(slugs.indexOf(slug)+1)+' / '+slugs.length+'</div><h1>'+esc(parts[0])+' <b>'+esc(parts.slice(1).join(' '))+'</b></h1></div><span class="pv-status">● '+esc(p.s)+'</span><button class="pv-back" data-close>← COMMAND DECK</button><button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
   +'<div class="hy-hero"><div class="hy-img" data-hy-img="'+(IMG[slug]||'vision-hub.jpg')+'" style="background-image:url('+imgDir()+(IMG[slug]||'vision-hub.jpg')+')"><div class="hy-ring"></div><div class="hy-txt"><small>● '+esc(p.s)+'</small><h2>'+esc(parts[0])+' <b>'+esc(parts.slice(1).join(' '))+'</b></h2><small>'+esc(p.d)+'</small></div></div>'
   +'<div class="hy-kpis">'+kpis.map(function(k){return '<div class="hy-kpi"><div class="hy-ring2">'+esc(k[0])+'</div><span>'+esc(k[1])+'</span></div>';}).join('')+'</div></div>'
   +miniOrbBar(slug,p)+body
   +'<div class="pv-card" style="margin-top:12px"><h3>ASSOCIATED PAGES →</h3><div class="pv-chips">'+p.a.map(function(a){return '<button class="pv-chip" data-page="'+a+'">'+esc(PAGES&&PAGES[a]?PAGES[a].t:a)+'</button>';}).join('')
   +'</div><div class="pv-actions"><button class="pv-back" data-widget="'+p.w+'">SHOW WIDGET ON DECK →</button><button class="pv-back" data-queue="'+esc(p.t)+'">QUEUE A '+esc(p.t.toUpperCase())+' TASK</button></div></div>';
  setTimeout(function(){swapImages();loadOrbStatus();startShots(slug);if(slug==='news-live')loadNews();},0);
  return html;
};
/* hash deep-link may have rendered before this script loaded — re-open hyper */
if(location.hash.indexOf('#page/')===0&&window.__visionFlow)window.__visionFlow.openPage(location.hash.slice(6));
window.addEventListener('hashchange',function(){if(location.hash.indexOf('#page/')===0&&window.__visionFlow)window.__visionFlow.openPage(location.hash.slice(6));else if(location.hash==='#overview'&&window.__visionFlow)window.__visionFlow.closePage();});

/* Wide fit, aspect-true: uniform scale of the 2048x1152 deck, never stretched. */
function wideFit(){
  var app=document.querySelector('.app');if(!app)return;
  if(innerWidth<1024){app.style.cssText='';return;}
  var s=Math.min(innerWidth/2048,innerHeight/1152,1.3);
  app.style.width='2048px';app.style.height='1152px';app.style.flex='none';
  app.style.transform='scale('+s+')';app.style.transformOrigin='top left';
  app.style.position='absolute';
  app.style.left=Math.max(0,(innerWidth-2048*s)/2)+'px';
  app.style.top=Math.max(0,(innerHeight-1152*s)/2)+'px';
  var pv=document.getElementById('pageView');if(pv)pv.style.left=(Math.max(0,(innerWidth-2048*s)/2)+184*s)+'px';
}
addEventListener('resize',wideFit);wideFit();
window.__visionFit=wideFit;
window.__visionG={mode:function(){return mode;},applyMode:applyMode};

/* FINAL MERGE: terminals stream REAL live data + little orbs VISIBLE on deck */
var liveLines=[];
function ts(){return new Date().toLocaleTimeString('en-US',{hour12:false,timeZone:'America/Chicago'});}
var combined=[];
function renderLog(){var log=document.getElementById('log');if(log)log.innerHTML=combined.slice(0,5).map(function(l){return '<div>'+esc(l).replace(/\[([A-Z ]+)\]/,'<b>[$1]</b>')+'</div>';}).join('');}
if(typeof window.log==='function'&&!window.__logWrapped){window.__logWrapped=true;var _olog=window.log;
  window.log=function(m){_olog(m);combined.unshift(ts()+' [VISION] '+String(m).replace(/<[^>]+>/g,''));combined=combined.slice(0,40);renderLog();};}
function pushLive(src,text){
  var line=ts()+' ['+src+'] '+text;
  if(liveLines[0]===line)return;
  liveLines.unshift(line);liveLines=liveLines.slice(0,30);
  combined.unshift(line);combined=combined.slice(0,40);renderLog();
  document.querySelectorAll('[data-live-term]').forEach(function(el){
    var d=document.createElement('div');d.innerHTML='<span class="t">'+esc(ts())+'</span> <span class="hl">['+esc(src)+']</span> '+esc(text);
    el.appendChild(d);while(el.children.length>26)el.removeChild(el.children[1]);
    el.scrollTop=el.scrollHeight;
  });
}
window.__visionLive={push:pushLive,lines:function(){return liveLines.slice();}};
function pollStatus(){
  fetch('/api/status',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
    var apps=Object.values(j.apps||{}).filter(function(a){return a.ok;}).length;
    var eng=j.engine||{};
    pushLive('STATUS','apps '+apps+'/4 up · engine gen-x 9B exact '+(eng.tunnel_ok?'TUNNEL LIVE '+(eng.ms||'?')+'ms':'basic free chat lane')+' · checked '+String(j.checked_at||'').slice(11,19)+' UTC');
    document.querySelectorAll('[data-engine-lane]').forEach(function(el){el.textContent='engine tunnel: '+(eng.tunnel_ok?'LIVE '+(eng.ms||'?')+'ms':'basic free chat + local execution')+' · apps '+apps+'/4';});
    loadOrbStatus();
  }).catch(function(){pushLive('STATUS','unreachable — not faked');});
}
function pollNews(){
  fetch('/api/status?news=1',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
    var f=d.feeds||{},parts=[];
    ['stocks','political','tech','local'].forEach(function(k){if(f[k]&&f[k].ok&&f[k].items.length)parts.push(f[k].label+': '+f[k].items[0].title);});
    pushLive('NEWS',parts.length?parts.join('  ·  ').slice(0,340):'all RSS feeds unavailable — honest empty');
  }).catch(function(){pushLive('NEWS','API unreachable — honest empty');});
}
function pollConnectors(){
  fetch('/api/connectors/status',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
    pushLive('CONNECTORS',(j.total||47)+' registry · '+(j.configured_count!=null?j.configured_count:0)+' configured · vault '+(j.vault_seated?'seated':'NOT seated')+' · 0 fake-connected');
  }).catch(function(){pushLive('CONNECTORS','status unreachable — not faked');});
}
function pollMcp(){
  fetch('/api/connector/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method:'tools/list',params:{}})}).then(function(r){return r.json();}).then(function(j){
    var n=j&&j.result&&j.result.tools&&j.result.tools.length;
    pushLive('MCP',n?('tools/list live · '+n+' tools · writes Allow/Deny, Ask only money'):'tools/list empty — not faked');
  }).catch(function(){pushLive('MCP','unreachable — not faked');});
}
try{
  var es2=new EventSource('/api/team?stream=1');
  es2.addEventListener('hello',function(e){var j=JSON.parse(e.data);pushLive('TEAM','bridge connected · seq '+j.seq+' · lanes '+(j.lanes||[]).filter(function(l){return l.state==='connected';}).length+' connected');});
  es2.addEventListener('message',function(e){var m=JSON.parse(e.data);pushLive('TEAM',m.from+': '+String(m.text).slice(0,160));});
  es2.addEventListener('heartbeat',function(e){var j=JSON.parse(e.data);if(j.beat%4===0)pushLive('TEAM','♥ heartbeat '+j.beat+' · '+j.subscribers+' terminal(s) · seq '+j.seq);});
  es2.onerror=function(){/* browser auto-reconnects EventSource */};
}catch(e){}
pollStatus();pollNews();pollConnectors();pollMcp();
setInterval(pollStatus,20000);setInterval(pollNews,90000);setInterval(pollConnectors,60000);setInterval(pollMcp,60000);
/* visible deck task-orbs: DOM orbs w/ trail, center still orb -> widgets, no layout change */
var deckTargets=[['w-systems','status pull'],['w-connectors','MCP 19 · 47 connectors'],['w-team','team lane sync'],['w-towers','gen-x 9B tunnel check'],['w-bots','28 roster check'],['w-browser','browser target'],['w-tasks','allow/deny sweep'],['w-log','live log stream'],['w-content','content queue'],['w-code','code check']];
var deckN=0;
function deckShoot(){
  if(document.hidden)return;
  document.querySelectorAll('.hy-shot,.hy-trail,.hy-shotlab').forEach(function(e){e.remove()});
  var pv=document.getElementById('pageView');
  if(pv&&pv.classList.contains('open'))return; /* subpage mini-orb shots take over */
  var center=document.querySelector('.center');if(!center)return;
  var t=deckTargets[deckN++%deckTargets.length];
  var el=document.getElementById(t[0]);if(!el)return;
  var c=center.getBoundingClientRect(),r=el.getBoundingClientRect();
  if(r.width<10)return;
  var x0=c.left+c.width/2,y0=c.top+c.height*.40,x1=r.left+r.width/2,y1=r.top+Math.min(34,r.height/2);
  var dot=document.createElement('div');dot.className='hy-shot';document.body.appendChild(dot);
  var lab=document.createElement('div');lab.className='hy-shotlab';lab.textContent='● task → '+t[1];document.body.appendChild(lab);
  var trails=[];for(var ti=0;ti<9;ti++){var td=document.createElement('div');td.className='hy-trail'+(ti%2?' c':'');td.style.width=td.style.height=(20-ti*1.8)+'px';td.style.opacity=String(.95-ti*.09);document.body.appendChild(td);trails.push(td);}
  var mx=(x0+x1)/2,my=(y0+y1)/2-Math.min(30,Math.abs(x1-x0)*.06),t0=performance.now(),dur=2200;
  function frame(now){
    var p=Math.min(1,(now-t0)/dur),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    function q(u){return[(1-u)*(1-u)*x0+2*(1-u)*u*mx+u*u*x1,(1-u)*(1-u)*y0+2*(1-u)*u*my+u*u*y1];}
    var pt=q(e);dot.style.left=pt[0]+'px';dot.style.top=pt[1]+'px';lab.style.left=pt[0]+'px';lab.style.top=pt[1]+'px';
    trails.forEach(function(td,ti){var tp=q(Math.max(0,e-(ti+1)*.045));td.style.left=tp[0]+'px';td.style.top=tp[1]+'px';});
    if(p<1)requestAnimationFrame(frame);
    else{dot.remove();lab.remove();trails.forEach(function(td){td.remove();});el.classList.add('hy-hit');setTimeout(function(){el.classList.remove('hy-hit');},1000);}
  }
  requestAnimationFrame(frame);
}
window.__visionDeckShoot=deckShoot;
setTimeout(deckShoot,700);setInterval(deckShoot,2800);

})();
