/* Vision Second Brain — Vision Memory Engine parity, better. Vision Memory Engine runs HEADLESS backend
   (127.0.0.1:42110, anonymous-local/kk- key, Obsidian Force Sync);
   this panel is the frontend. Any LLM · knowledge index (md/org/PDF/Word/
   Notion/GitHub/images/web) · research loops · custom agents+MCP ·
   automations/briefings · Browser/Obsidian/Emacs · honest seat labels. */
(function(){'use strict';if(window.__visionSecondBrain)return;window.__visionSecondBrain=1;
var css=document.createElement('style');css.textContent=
'#brainPanel{margin-top:8px;border-radius:16px;padding:11px;background:linear-gradient(145deg,rgba(24,10,48,.94),rgba(5,6,7,.96));border:1px solid rgba(216,255,61,.4);box-shadow:0 16px 38px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.16);color:#f7f8f2;font:12px/1.45 system-ui}'+
'#brainPanel .kh{display:flex;align-items:center;gap:8px;font-weight:900;letter-spacing:.07em;flex-wrap:wrap}#brainPanel .kh b{color:#d8ff3d}'+
'#brainPanel .chip{font-size:9px;padding:2px 8px;border-radius:99px;background:linear-gradient(90deg,#8b3dff,#ff2ea6);color:#fff;font-weight:800}'+
'#brainPanel .chip.dim{background:rgba(255,255,255,.12);color:#cfd3c8}#brainPanel .chip.on{background:linear-gradient(90deg,#14e0c8,#22d3ee);color:#04140f}'+
'#brainPanel .tabs{display:flex;gap:5px;flex-wrap:wrap;margin:9px 0 7px}'+
'#brainPanel .tab{cursor:pointer;border:1px solid rgba(139,61,255,.55);background:rgba(139,61,255,.14);color:#f7f8f2;border-radius:99px;padding:4px 10px;font:800 10px system-ui;letter-spacing:.05em}'+
'#brainPanel .tab.act{background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#0a1206;border-color:transparent}'+
'#brainPanel .kr{margin-top:7px;padding:8px;border-radius:11px;background:rgba(255,255,255,.06);border:1px solid rgba(34,211,238,.28)}'+
'#brainPanel .kr b{color:#22d3ee;text-transform:uppercase;font-size:10px;letter-spacing:.06em}'+
'#brainPanel .src{margin-top:7px;font-size:10px;color:#ffb020;font-weight:700}'+
'#brainPanel .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}'+
'#brainPanel input,#brainPanel select{flex:1;min-width:120px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.2);border-radius:10px;color:#f7f8f2;padding:7px 9px;font:12px system-ui;outline:0}'+
'#brainPanel .go{cursor:pointer;border:0;border-radius:10px;padding:7px 13px;font:900 11px system-ui;background:linear-gradient(90deg,#d8ff3d,#b6ff2e);color:#0a1206}'+
'#brainPanel .ghost{cursor:pointer;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:7px 11px;font:800 11px system-ui;background:rgba(255,255,255,.07);color:#f7f8f2}'+
'#brainPanel .brief{white-space:pre-wrap;margin-top:7px;padding:9px;border-radius:11px;background:rgba(20,224,200,.07);border:1px solid rgba(20,224,200,.3)}'+
'#brainPanel ol{margin:6px 0 0 16px;padding:0}#brainPanel li{margin:3px 0}';
document.head.appendChild(css);
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var API='/api/status?brain=vision&action=';
var state={tab:'search',health:null};
function panel(){var w=document.getElementById('w-brain');if(!w)return null;var p=document.getElementById('brainPanel');
 if(!p){p=document.createElement('div');p.id='brainPanel';w.appendChild(p);render();loadHealth()}return p}
function head(){var h=state.health;var seated=h?(h.khoj_headless.seated?'MEMORY ENGINE SEATED':'MEMORY ENGINE SEAT OWED'):'…';
 return '<div class="kh">🧠 SECOND BRAIN <b>VISIO MEMORY ENGINE</b><span class="chip">'+seated+'</span>'+
 '<span class="chip dim">HEADLESS BACKEND · VISION FRONTEND</span></div>'+
 '<div class="tabs">'+['search','research','agents','automations','index','clients'].map(function(t){
   return '<button class="tab'+(state.tab===t?' act':'')+'" data-tab="'+t+'">'+t.toUpperCase()+'</button>'}).join('')+'</div>'}
function lanes(){var h=state.health;if(!h)return '';
 return '<div class="row">'+h.llm_lanes.map(function(l){
  return '<span class="chip '+(l.seated?'on':'dim')+'" title="'+esc(l.seat||'seated')+'">'+esc(l.label)+(l.seated?' ✓':' · seat owed')+'</span>'}).join('')+'</div>'}
function render(body){var p=document.getElementById('brainPanel');if(!p)return;
 var inner=body;
 if(!inner){
  if(state.tab==='search')inner=lanes()+'<div class="src">Search knowledge above or here — memory engine + Vision index + memory bridge, source-labeled.</div>'+
   '<div class="row"><input id="kbQ" placeholder="Search Markdown · PDF · Word · Notion · GitHub · web…"><button class="go" id="kbGo">SEARCH</button></div><div id="kbOut"></div>';
  else if(state.tab==='research')inner='<div class="src">Multi-step research loop: plan → search index/memory/engine → read web → cited brief. Voice: Hey Visio reads it.</div>'+
   '<div class="row"><input id="kbTopic" placeholder="Research topic…"><button class="go" id="kbResearch">RUN RESEARCH</button></div><div id="kbOut"></div>';
  else if(state.tab==='agents')inner='<div class="src">Custom agents: persona + knowledge + model + MCP tools (Vision 19 · ASI 99 · Anthony/FreeChat 15).</div><div id="kbOut">Loading agents…</div>'+
   '<div class="row"><input id="kbAgentName" placeholder="Agent name"><input id="kbAgentPersona" placeholder="Persona…"><button class="go" id="kbAgentAdd">CREATE AGENT</button></div>';
  else if(state.tab==='automations')inner='<div class="src">Scheduled research briefings → push/email (seat owed labeled), voice + image cover via free generator.</div><div id="kbOut">Loading automations…</div>'+
   '<div class="row"><input id="kbAutoTopic" placeholder="Briefing topic…"><select id="kbAutoWhen"><option>daily 07:00 America/Chicago</option><option>weekdays 07:00 America/Chicago</option><option>weekly Mon 07:00 America/Chicago</option></select><button class="go" id="kbAutoAdd">SCHEDULE</button></div>';
  else if(state.tab==='index')inner='<div class="src">Index anything: upload Markdown/Org/PDF/Word/image, paste web URL, GitHub owner/repo, Notion.</div>'+
   '<div class="row"><input type="file" id="kbFile"><button class="go" id="kbUpload">INDEX FILE</button></div>'+
   '<div class="row"><input id="kbUrl" placeholder="https://… web page"><button class="ghost" id="kbUrlGo">READ WEB</button></div>'+
   '<div class="row"><input id="kbGh" placeholder="GitHub owner/repo"><button class="ghost" id="kbGhGo">INDEX REPO</button>'+
   '<button class="ghost" id="kbNotion">INDEX NOTION</button></div><div id="kbOut"></div>';
  else if(state.tab==='clients')inner=clientsHtml();
 }
 p.innerHTML=head()+inner;wire();
 if(state.tab==='agents'&&!body)loadAgents();
 if(state.tab==='automations'&&!body)loadAutos();
}
function clientsHtml(){var h=state.health;var c=h?h.clients:null;var a=h?h.auth:null;
 if(!c)return '<div class="src">Loading clients… (owner sign-in required)</div>';
 return '<div class="kr"><b>Obsidian plugin → memory engine</b><div>URL <b style="color:#d8ff3d">http://127.0.0.1:42110</b> · anonymous-mode (localhost only) or kk- API key · <b style="color:#d8ff3d">Force Sync</b> vault</div><ol>'+
  c.obsidian.steps.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol><div class="src">'+esc(c.obsidian.status)+'</div></div>'+
  '<div class="kr"><b>Browser</b><div>'+esc(c.browser.how)+' — '+esc(c.browser.status)+'</div></div>'+
  '<div class="kr"><b>Emacs</b><div>'+esc(c.emacs.how)+'</div><div>'+esc(c.emacs.snippet)+'</div></div>'+
  '<div class="kr"><b>Auth</b><div>Anonymous: '+esc(a.anonymous.rule)+'</div><div>Google/GitHub/phone: '+esc(a.google_github_phone.how)+'</div>'+
  '<div>OIDC: '+(a.oidc.seated?'seated':'seat owed — '+esc(a.oidc.seat))+'</div>'+
  '<div>Magic links: '+(a.magic_link.seated?'seated':'token wired, sending seat owed')+'</div>'+
  '<div>API key: '+esc(a.api_key.how)+'</div></div>'}
function out(html){var o=document.getElementById('kbOut');if(o)o.innerHTML=html}
function rows(results){return (results||[]).map(function(x){
 return '<div class="kr"><b>'+esc(x.title)+'</b> <span class="chip dim">'+esc(x.kind||x.source||'')+'</span><div>'+esc(x.snippet)+'</div></div>'}).join('')||
 '<div class="kr">No matches yet — index notes (Index tab / Obsidian Force Sync) or seat memory engine.</div>'}
async function api(action,body){var r=await fetch(API+action,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined);
 var j=await r.json().catch(function(){return{}});if(r.status===401)throw new Error('Owner sign-in required');return j}
async function loadHealth(){try{state.health=await api('health');if(state.tab==='search'||state.tab==='clients')render()}catch(e){}}
async function search(q){state.tab='search';render();out('<div class="src">Searching…</div>');
 try{var j=await api('search&n=6&q='+encodeURIComponent(q));
  out(rows(j.results)+'<div class="src">Sources: index '+j.sources.index+' · memory '+j.sources.memory+' · memory-engine '+j.sources.khoj+(j.sources.khoj_seated?'':' (memory-engine seat owed)')+'</div>');
 }catch(e){out('<div class="src">'+esc(e.message)+' — retry.</div>')}}
async function loadAgents(){try{var j=await api('agents');
 out((j.agents||[]).map(function(a){return '<div class="kr"><b>'+esc(a.name)+'</b> <span class="chip dim">'+esc(a.model||'any LLM')+'</span><div>'+esc(a.persona)+'</div><div class="src">Tools: '+esc((a.tools||[]).join(' · '))+'</div></div>'}).join(''));
 }catch(e){out('<div class="src">'+esc(e.message)+'</div>')}}
async function loadAutos(){try{var j=await api('automations');
 out((j.automations||[]).map(function(a){return '<div class="kr"><b>'+esc(a.name)+'</b><div>'+esc(a.topic)+' · '+esc(a.schedule)+' · runs '+a.runs+'</div>'+
  '<div class="row"><button class="ghost" data-run="'+esc(a.id)+'">RUN NOW</button></div></div>'}).join('')||'<div class="kr">No automations yet — schedule a briefing below.</div>');
 var btns=document.querySelectorAll('[data-run]');for(var i=0;i<btns.length;i++)btns[i].onclick=async function(){
  out('<div class="src">Running briefing…</div>');var r=await api('automations',{run:this.getAttribute('data-run')});
  out('<div class="brief">'+esc(r.brief)+'</div><div class="src">Delivery push: '+esc(r.delivery.push)+' · email: '+esc(r.delivery.email)+' · receipt '+esc(r.receipt)+'</div>')};
 }catch(e){out('<div class="src">'+esc(e.message)+'</div>')}}
function wire(){var p=document.getElementById('brainPanel');if(!p)return;
 var tabs=p.querySelectorAll('[data-tab]');for(var i=0;i<tabs.length;i++)tabs[i].onclick=function(){state.tab=this.getAttribute('data-tab');render()};
 var go=document.getElementById('kbGo');if(go)go.onclick=function(){var v=document.getElementById('kbQ').value.trim();if(v)search(v)};
 var rs=document.getElementById('kbResearch');if(rs)rs.onclick=async function(){
  var t=document.getElementById('kbTopic').value.trim();if(!t)return;out('<div class="src">Researching — multi-step loop running…</div>');
  try{var j=await api('research',{topic:t,depth:3});
   out('<div class="brief">'+esc(j.brief)+'</div>'+rows(j.evidence)+
    '<div class="src">Steps: '+j.steps.map(function(s){return esc(s.step)}).join(' → ')+' · lane '+(j.lane||'extractive')+' · receipt '+esc(j.receipt)+'</div>');
  }catch(e){out('<div class="src">'+esc(e.message)+'</div>')}};
 var aa=document.getElementById('kbAgentAdd');if(aa)aa.onclick=async function(){
  await api('agents',{name:document.getElementById('kbAgentName').value,persona:document.getElementById('kbAgentPersona').value});loadAgents()};
 var au=document.getElementById('kbAutoAdd');if(au)au.onclick=async function(){
  await api('automations',{name:'Briefing',topic:document.getElementById('kbAutoTopic').value,
   schedule:document.getElementById('kbAutoWhen').value,channel:'both',voice:true,image:true});loadAutos()};
 var up=document.getElementById('kbUpload');if(up)up.onclick=function(){
  var f=document.getElementById('kbFile').files[0];if(!f)return;out('<div class="src">Indexing '+esc(f.name)+'…</div>');
  var ext=(f.name.split('.').pop()||'').toLowerCase();
  var kind=ext==='pdf'?'pdf':(ext==='docx'?'docx':(/^(png|jpe?g|webp|gif)$/.test(ext)?'image':(ext==='org'?'org':'markdown')));
  var rd=new FileReader();
  rd.onload=async function(){try{var body={title:f.name,kind:kind,source:'upload'};
    if(kind==='pdf'||kind==='docx')body.base64=String(rd.result).split(',')[1];
    else if(kind==='image')body.alt=f.name;else body.text=String(rd.result);
    var j=await api('ingest',body);
    out(j.ok?'<div class="kr"><b>Indexed</b><div>'+esc(j.added[0].title)+' · '+j.added[0].chunks+' chunks</div></div>'
            :'<div class="src">'+esc(j.error||'failed')+' '+esc(j.note||'')+'</div>');
   }catch(e){out('<div class="src">'+esc(e.message)+'</div>')}};
  if(kind==='pdf'||kind==='docx'||kind==='image')rd.readAsDataURL(f);else rd.readAsText(f)};
 var ug=document.getElementById('kbUrlGo');if(ug)ug.onclick=async function(){
  out('<div class="src">Reading web page…</div>');
  try{var j=await api('ingest',{url:document.getElementById('kbUrl').value.trim()});
   out(j.ok?'<div class="kr"><b>Indexed web</b><div>'+esc(j.added[0].title)+' · '+j.added[0].chunks+' chunks</div></div>'
           :'<div class="src">'+esc(j.error)+'</div>')}catch(e){out('<div class="src">'+esc(e.message)+'</div>')}};
 var gh=document.getElementById('kbGhGo');if(gh)gh.onclick=async function(){
  out('<div class="src">Indexing repo…</div>');
  try{var j=await api('ingest',{github:document.getElementById('kbGh').value.trim()});
   out(j.ok?'<div class="kr"><b>Indexed repo</b><div>'+j.added.length+' files</div></div>':'<div class="src">'+esc(j.error)+'</div>');
  }catch(e){out('<div class="src">'+esc(e.message)+'</div>')}};
 var nt=document.getElementById('kbNotion');if(nt)nt.onclick=async function(){
  try{var j=await api('ingest',{notion:''});
   out(j.ok?'<div class="kr"><b>Indexed Notion</b><div>'+j.added.length+' pages</div></div>':'<div class="src">'+esc(j.error)+'</div>');
  }catch(e){out('<div class="src">'+esc(e.message)+'</div>')}};
}
document.addEventListener('submit',function(e){if(e.target&&e.target.id==='brainForm'){
 var v=(document.getElementById('brainInput')||{}).value;if(v&&v.trim())setTimeout(function(){search(v.trim())},50)}},true);
window.VisionSecondBrain={search:search,panel:panel};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',panel);else panel();
})();
