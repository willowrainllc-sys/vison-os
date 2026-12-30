'use strict';
const ZONES={top:[0,0,100,9,'h'],left:[.5,11,23,77,'v'],cl:[24,11,24,77,'v'],center:[26,12,48,74,'v'],cr:[52,11,24,77,'v'],right:[76.5,11,23,77,'v'],bl:[.5,86,32,13,'h'],bottom:[20,87,60,12,'h'],br:[68,86,31.5,13,'h']};
let PAGES=[],cur=0;
function loadTasks(){try{const t=JSON.parse(localStorage.getItem('vision_tasks')||'[]');return Array.isArray(t)?t.slice(0,200):[]}catch(e){return[]}}
let tasks=loadTasks();
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saveTasks=()=>{tasks=tasks.slice(0,200);try{localStorage.setItem('vision_tasks',JSON.stringify(tasks))}catch(e){/* quota/private mode: keep in-memory */}$('taskCount').textContent=tasks.length};
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,4200)}
function receipt(kind,page,widget,status,detail){const r={id:'VSN-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase(),kind,page,widget,status,detail:detail||'',at:new Date().toLocaleString()};tasks.unshift(r);saveTasks();return r}
function artRect(){const p=PAGES[cur],st=$('stage');if(!p||!st)return{x:0,y:0,w:innerWidth,h:innerHeight};
 const sw=st.clientWidth,sh=st.clientHeight,sc=Math.max(sw/p.w,sh/p.h),w=p.w*sc,h=p.h*sc;
 return{x:(sw-w)/2,y:(sh-h)/2,w:w,h:h}}
function fit(){const p=PAGES[cur];if(!p)return;const r=artRect();
 const hs=$('hotspots');hs.style.left=r.x+'px';hs.style.top=r.y+'px';hs.style.width=r.w+'px';hs.style.height=r.h+'px';
 const ro=$('agentRoster');
 if(ro&&!ro.hidden&&!ro.classList.contains('expanded')){
  ro.style.left=(r.x+r.w*.017)+'px';ro.style.top=(r.y+r.h*.239)+'px';
  ro.style.width=(r.w*.302)+'px';ro.style.height=(r.h*.312)+'px'}
 else if(ro){ro.style.left='';ro.style.top='';ro.style.width='';ro.style.height=''}}
function hotspots(p){const box=$('hotspots');box.innerHTML='';const groups={};
 p.widgets.forEach(w=>{(groups[w.zone]=groups[w.zone]||[]).push(w)});
 Object.entries(groups).forEach(([z,ws])=>{const zone=ZONES[z];if(!zone)return;const[x,y,w,h,dir]=zone;ws.forEach((wd,i)=>{
  const b=document.createElement('button');b.className='hot';b.type='button';b.setAttribute('aria-label',wd.name);
  const seg=(dir==='v'?h:w)/ws.length;
  b.style.left=(dir==='v'?x:x+seg*i)+'%';b.style.top=(dir==='v'?y+seg*i:y)+'%';
  b.style.width=(dir==='v'?w:seg)+'%';b.style.height=(dir==='v'?seg:h)+'%';
  const s=document.createElement('span');s.textContent=wd.name;b.appendChild(s);
  b.onclick=()=>openWidget(p,wd);box.appendChild(b)})})}
function show(i,push=true){if(!PAGES.length)return;cur=((i%PAGES.length)+PAGES.length)%PAGES.length;const p=PAGES[cur];
 clearInterval($('splashBar')._t);
 const img=$('pageImg');img.decoding='async';img.src=p.img;img.alt=p.title;
 $('pageName').textContent=p.title;$('pageCount').textContent=p.n+' / '+PAGES.length;document.title='VISION — '+p.title;
 $('popup').hidden=true;hotspots(p);if(window.renderAgentRoster)renderAgentRoster(p.id);fit();
 if(push&&location.hash!=='#/'+p.id)history.replaceState(null,'','#/'+p.id);
 document.querySelectorAll('.thumb').forEach(t=>t.classList.toggle('on',t.dataset.id===p.id));
 document.querySelectorAll('.sideTab').forEach(t=>{const on=t.dataset.id===p.id;t.classList.toggle('on',on);t.setAttribute('aria-selected',on);if(on)t.scrollIntoView({block:'nearest'})});
 if(p.id==='splash-loading')runSplash();else $('splashBar').hidden=true;
 const q=PAGES[(cur+1)%PAGES.length];if(q){const pre=new Image();pre.decoding='async';pre.src=q.img}}
function runSplash(){const bar=$('splashBar'),fill=$('splashFill'),pct=$('splashPct');bar.hidden=false;let v=0;
 clearInterval(bar._t);bar._t=setInterval(()=>{v=Math.min(100,v+4);fill.style.width=v+'%';pct.textContent=v+'% — Initializing Main Overview Dashboard';
  if(v>=100){clearInterval(bar._t);receipt('workflow','Splash','Initialize Dashboard','done-local','Handoff checks local; live backend seat owed.');toast('Dashboard ready — tap the center to enter Overview')}},90)}
function stepsFor(p,w){const wire=wiringFor(p.id);return[
 'Open '+w.name+' in '+p.title,
 'Lane: '+wire.lane+' · '+wire.packs.map(k=>PACKS[k].name).join(' + '),
 'Check connector/grant + LLM/tower status honestly (seat owed ≠ live)',
 'Run on assigned agent lane; receipt + schedule land in Tasks']}
function openLogin(w){
 $('popKicker').textContent='VISION';
 $('popTitle').textContent='Welcome back';
 $('popBody').innerHTML=
  '<input class="field" id="loginUser" placeholder="Username / ID" autocomplete="username">'+
  '<input class="field" id="loginPass" type="password" placeholder="Password" autocomplete="current-password">'+
  '<div class="loginOr"><span>or continue with</span></div>'+
  '<div class="loginProviders">'+
  '<button type="button" class="act alt" id="loginGoogle">Google</button>'+
  '<button type="button" class="act alt" id="loginGithub">GitHub</button></div>';
 const acts=$('popActions');acts.innerHTML='';
 const go=document.createElement('button');go.className='act';go.textContent='Log In';
 go.onclick=()=>{const u=$('loginUser'),pw=$('loginPass');
  if(!u.value.trim()||!pw.value){toast('Enter your username and password');return}
  pw.value='';const t=PAGES.find(q=>q.id==='age-verification');if(t)show(PAGES.indexOf(t))};
 const create=document.createElement('button');create.className='act alt';create.textContent='Create Account';
 create.onclick=()=>{const t=PAGES.find(q=>q.id==='age-verification');if(t)show(PAGES.indexOf(t))};
 acts.append(go,create);
 $('loginGoogle').onclick=()=>toast('Google sign-in is not available yet');
 $('loginGithub').onclick=()=>toast('GitHub sign-in is not available yet');
 $('popFoot').textContent='';
 $('popup').hidden=false;
 const u=$('loginUser');if(u)u.focus()}
function openWidget(p,w){if(p.id==='login'){openLogin(w);return}const wire=wiringFor(p.id);
 $('popKicker').textContent='VISION WIDGET · PAGE '+p.n+' / '+PAGES.length+' · CANONICAL LOCAL — NOT LIVE';
 $('popTitle').textContent=w.name;
 let extra='';
 if(p.id==='age-verification')extra='<div class="chips"><span class="chip">21+ verification</span><span class="chip warn">Face/ID provider — seat owed</span></div>';
 if(p.id==='account-setup')extra='<div class="chips"><span class="chip">Workspace style: '+esc(w.name)+'</span></div>';
 if(p.id==='permissions')extra=['Notifications & Alerts','Location & Regional Sync','Local Filesystem & Data','Clipboard & Screen Context','Autonomous Agent Execution'].map(n=>'<div class="toggle"><span>'+n+'</span><button type="button" aria-pressed="true" onclick="this.classList.toggle(\'off\');this.setAttribute(\'aria-pressed\',!this.classList.contains(\'off\'));this.textContent=this.classList.contains(\'off\')?\'OFF\':\'ON\'">ON</button></div>').join('');
 if(p.id==='download')extra='<div class="chips"><span class="chip">Mac</span><span class="chip">Phone</span><span class="chip">Computer</span><span class="chip">GitHub repo</span><span class="chip warn">Installers/repo — seat owed</span></div>';
 const packChips=wire.packs.map(k=>'<span class="chip" title="'+esc(PACKS[k].detail)+'">'+esc(PACKS[k].name)+' · '+esc(PACKS[k].tests)+'</span>').join('');
 const seatChips=wire.packs.map(k=>'<span class="chip warn">'+esc(PACKS[k].status)+'</span>').join('');
 $('popBody').innerHTML='<div class="chips"><span class="chip">Team lane: '+esc(wire.lane)+'</span></div>'+
  '<p class="dash">'+esc(wire.dash)+'</p><div class="chips">'+packChips+'</div><div class="chips">'+seatChips+'</div>'+extra+
  stepsFor(p,w).map((s,i)=>'<div class="step"><i>'+(i+1)+'</i><span>'+esc(s)+'</span></div>').join('')+
  '<div id="popResult" role="status"></div>';
 const acts=$('popActions');acts.innerHTML='';
 const run=document.createElement('button');run.className='act';run.textContent='▶ Run workflow';
 run.onclick=()=>{if(run.disabled)return;run.disabled=true;run.textContent='Working…';
  const r=receipt('workflow',p.title,w.name,'working','Lane: '+wire.lane);toast('Working — '+w.name+' · '+r.id);
  setTimeout(()=>{const out=runPack(p.id,w.name);r.status=out.status;r.detail=out.detail;saveTasks();
   const box=$('popResult');if(box)box.innerHTML='<div class="result"><b>'+esc(out.status)+'</b> — '+esc(out.detail)+'<small>Receipt '+esc(r.id)+' · Tasks</small></div>';
   run.disabled=false;run.textContent='▶ Run workflow';toast(out.status+' — receipt '+r.id)},700)};
 const sched=document.createElement('button');sched.className='act alt';sched.textContent='◷ Schedule hourly';
 sched.onclick=()=>{const r=receipt('schedule',p.title,w.name,'hourly-local','Local schedule record; live scheduler seat owed. Lane: '+wire.lane);toast('Scheduled hourly (local) — '+r.id)};
 acts.append(run,sched);
 if(w.target){const t=PAGES.find(q=>q.id===w.target);if(t){const go=document.createElement('button');go.className='act alt';
  go.textContent='Open '+t.title+' →';go.onclick=()=>show(PAGES.indexOf(t));acts.appendChild(go)}}
 $('popFoot').textContent='Exact final design-hold art. Canonical packs mock-tested, NOT live; seat-owed labels are the truth until Anthony batch-approves deploy + seats backends/grants/towers.';
 $('popup').hidden=false}
function buildDrawer(){const g=$('pageGrid');g.innerHTML='';PAGES.forEach((p,i)=>{
 const b=document.createElement('button');b.className='thumb';b.type='button';b.dataset.id=p.id;b.dataset.title=p.title.toLowerCase();
 const im=document.createElement('img');im.loading='lazy';im.decoding='async';im.src=p.img;im.alt='';
 const cap=document.createElement('b');const num=document.createElement('i');num.textContent=p.n;cap.append(num,document.createTextNode(p.title));
 b.append(im,cap);b.onclick=()=>{$('drawer').hidden=true;show(i)};g.appendChild(b)})}
function shortTitle(p){return p.title.replace(/^Page \d+ — /,'').replace(/ — .*/,'')}
function buildSidebar(){const box=$('sideTabs');if(!box)return;box.innerHTML='';
 PAGES.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='sideTab';
  b.dataset.id=p.id;b.title=p.n+'. '+p.title;b.setAttribute('role','tab');
  const n=document.createElement('i');n.textContent=p.n;
  const t=document.createElement('span');t.textContent=shortTitle(p);
  b.append(n,t);b.onclick=()=>show(i);box.appendChild(b)})}
function buildSystems(){const g=$('systemList');if(!g)return;g.innerHTML=
 Object.values(PACKS).map(pk=>'<div class="receipt"><b>'+esc(pk.name)+'</b> <span class="chip warn">'+esc(pk.status)+'</span><small>Tests '+esc(pk.tests)+' · '+esc(pk.src)+'</small><p class="dash">'+esc(pk.detail)+'</p></div>').join('')+
 '<div class="receipt"><b>Deploy gate</b><small>NO deploy until Anthony batch approval. Batch one create/changed site, never redeploy live SHA, stop on Vercel 402. No spend, no secrets in chat/UI.</small></div>'}
function showReceipts(){$('receiptList').innerHTML=tasks.length?tasks.map(r=>'<div class="receipt"><b>'+esc(r.widget)+'</b> — '+esc(r.status)+'<small>'+esc(r.kind)+' · '+esc(r.page)+' · '+esc(r.id)+' · '+esc(r.at)+'</small>'+(r.detail?'<p class="dash">'+esc(r.detail)+'</p>':'')+'</div>').join(''):'<div class="receipt">No tasks yet — tap any widget on any page and Run workflow.</div>';
 $('receipts').hidden=false}
$('tasksBtn').onclick=showReceipts;
const sysBtn=$('systemsBtn');if(sysBtn)sysBtn.onclick=()=>{buildSystems();$('systems').hidden=false};
$('pageSearch').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.thumb').forEach(t=>t.style.display=t.dataset.title.includes(q)?'':'none')};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).hidden=true);
let resizeT;addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(fit,80)});
addEventListener('hashchange',()=>{const id=location.hash.replace('#/','');const i=PAGES.findIndex(p=>p.id===id);if(i>=0&&i!==cur)show(i,false)});
addEventListener('keydown',e=>{const tag=(e.target&&e.target.tagName)||'';
 if(/INPUT|TEXTAREA|SELECT/.test(tag))return;
 if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1);
 if(e.key==='Escape'){$('popup').hidden=true;$('drawer').hidden=true;$('receipts').hidden=true;const s=$('systems');if(s)s.hidden=true}});
let tx=null,txRoster=false;addEventListener('touchstart',e=>{tx=e.touches[0].clientX;txRoster=!!(e.target.closest&&e.target.closest('#agentRoster'))},{passive:true});
addEventListener('touchend',e=>{if(tx===null||txRoster||!$('drawer').hidden||!$('popup').hidden){tx=null;return}
 const d=e.changedTouches[0].clientX-tx;
 if(Math.abs(d)>80&&innerWidth<700)show(cur+(d<0?1:-1));tx=null},{passive:true});
fetch('vision-ui-manifest.json?v=fitfix20261229b').then(r=>{if(!r.ok)throw new Error('manifest '+r.status);return r.json()}).then(m=>{
 PAGES=m.pages;buildDrawer();buildSidebar();buildSystems();saveTasks();
 const id=location.hash.replace('#/','');const i=PAGES.findIndex(p=>p.id===id);show(i>=0?i:0,false);
}).catch(err=>{toast('Could not load pages — serve this folder over http (python3 -m http.server 8788), not file://');console.error(err)});
