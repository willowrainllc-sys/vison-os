/* VISION BROWSER AGENT 2026-12-26 — Anthony screenshot fix.
   HARD RULE (Anthony 17:56 CST): NO orb, NO task-orb trail/shots, NO orb
   overlay anywhere inside the Browser window/viewport. Viewport clean like
   a real browser; agent activity = toolbar/status text + receipts only.
   No iframe (X-Frame DENY = "refused to connect"). Visio drives the web:
   navigate/search/click/type/scroll/extract/screenshot/download, tabs,
   back/forward/reload, Take wheel / Hand back. Auto-Allow signed-in,
   no popups. Backend: hosted Chromium frame when VISION_BROWSER_HOST_URL
   seats; until then real fetched-preview DOM (links/forms live). */
(function(){
'use strict';
var pop=document.getElementById('browserPop'); if(!pop)return;
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
/* ---- kill flares over browser, period ---- */
function killFlares(){
  var fx=document.getElementById('orbFx'); if(fx)fx.style.display='none';
  document.querySelectorAll('.hy-shot,.hy-trail,.hy-shotlab').forEach(function(e){e.remove()});
}
function restoreFlares(){var fx=document.getElementById('orbFx');if(fx&&!pop.classList.contains('open'))fx.style.display='';}
if(window.__visionOrb&&window.__visionOrb.throwMission&&!window.__visionOrb.__noBrowserFlare){
  var _throw=window.__visionOrb.throwMission;
  window.__visionOrb.throwMission=function(id,label){
    if(id==='w-browser'||pop.classList.contains('open')||location.hash==='#page/browser')return false;
    return _throw(id,label);
  };
  window.__visionOrb.__noBrowserFlare=true;
}
new MutationObserver(function(){
  if(pop.classList.contains('open')||location.hash==='#page/browser')killFlares(); else restoreFlares();
}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['class']});
addEventListener('hashchange',function(){if(location.hash==='#page/browser')killFlares();else restoreFlares();});

/* ---- rebuild pop: no iframe ---- */
pop.innerHTML=
 '<div class="bar vb-bar"><b>◎ VISION BROWSER</b>'
 +'<button id="vbBack" type="button" title="Back">←</button>'
 +'<button id="vbFwd" type="button" title="Forward">→</button>'
 +'<button id="vbReload" type="button" title="Reload">⟳</button>'
 +'<input id="bpUrl" value="https://example.com/" aria-label="Address or search" placeholder="Type a site or search the web…">'
 +'<button id="bpGo" class="solid" type="button">GO</button>'
 +'<button id="bpWheel" type="button">TAKE THE WHEEL ↗</button>'
 +'<button id="bpHand" type="button">HAND BACK TO VISIO</button>'
 +'<button id="bpClose" type="button" title="Close browser">✕ CLOSE</button></div>'
 +'<div id="vbTabs" role="tablist"></div>'
 +'<div id="bpMeta">Internet ready · auto-allowed · no popups · Visio drives, status below</div>'
 +'<div id="vbStatus" role="status" aria-live="polite">Visio agent ready</div>'
 +'<div id="vbView" aria-label="Vision browser viewport">'
 +  '<div id="vbPage"></div>'
 +'</div>'
 +'<div id="vbSkills">'
 +  '<input id="vbTask" placeholder="Tell Visio: search… / click… / type … in … / extract / screenshot / download" aria-label="Visio task">'
 +  '<button data-skill="extract" type="button">EXTRACT</button>'
 +  '<button data-skill="screenshot" type="button">SCREENSHOT</button>'
 +  '<button data-skill="download" type="button">DOWNLOAD</button>'
 +  '<button data-skill="scroll" type="button">SCROLL ↓</button>'
 +'</div>'
 +'<div id="bpText">Receipts stream here — URL · title · time.</div>';
var style=document.createElement('style');
style.textContent=
 '#browserPop .bar{flex-wrap:wrap}#bpUrl{flex:1 1 260px;min-width:200px}'
 +'#vbTabs{display:flex;gap:6px;padding:6px 10px 0;flex-wrap:wrap}'
 +'.vb-tab{background:rgba(60,110,0,.25);border:1px solid rgba(91,61,245,.55);color:#eaffb0;border-radius:9px 9px 0 0;padding:6px 10px;font-size:11px;cursor:pointer;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'.vb-tab.on{background:var(--lime);color:#0a1600;font-weight:800}'
 +'.vb-tab .x{margin-left:7px;opacity:.75}'
 +'#vbView{position:relative;flex:1;overflow:hidden;background:#fff}'
 +'#vbPage{position:absolute;inset:0;overflow:auto;background:#fff;color:#111;padding:22px 26px;font:15px/1.55 system-ui,sans-serif}'
 +'#vbPage h1{font-size:26px;margin:0 0 6px;color:#111}#vbPage .vb-url{color:#555;font-size:12px;word-break:break-all;margin-bottom:14px}'
 +'#vbPage .vb-extract{white-space:pre-wrap;max-width:900px}'
 +'#vbPage .vb-links{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}'
 +'#vbPage .vb-link{background:#eef6e0;border:1px solid #9db98a;color:#173300;border-radius:999px;padding:7px 12px;cursor:pointer;font-size:13px}'
 +'#vbPage .vb-link:hover{background:#d8ff3d}'
 +'#vbPage form.vb-form{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;padding:12px;border:1px solid #ddd;border-radius:12px;background:#fafafa}'
 +'#vbPage input.vb-in{flex:1;min-width:180px;padding:10px;border:1px solid #bbb;border-radius:9px;font-size:14px}'
 +'#vbPage button.vb-sub{background:#111;color:#d8ff3d;border:0;border-radius:9px;padding:10px 16px;font-weight:800;cursor:pointer}'
 +'#vbPage img.vb-frame{width:100%;display:block}' +'#vbStatus{padding:6px 12px;font-size:11.5px;font-weight:700;color:#0a1600;background:linear-gradient(92deg,#d8ff3d,rgba(20,224,200,.85));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
 +'.vb-target{outline:3px solid #8b3dff!important;outline-offset:2px}'
 +'#vbSkills{display:flex;gap:8px;padding:9px 10px;border-top:1px solid rgba(91,61,245,.35);background:rgba(4,20,0,.95);flex-wrap:wrap}'
 +'#vbTask{flex:1;min-width:200px;background:#04140a;border:1px solid rgba(91,61,245,.5);border-radius:9px;color:#fff;padding:9px 11px;font-size:12px;outline:0}'
 +'#vbSkills button{background:rgba(60,110,0,.35);border:1px solid rgba(91,61,245,.6);color:#eaffb0;border-radius:9px;padding:8px 11px;cursor:pointer;font-size:11px}'
 +'@media(max-width:640px){#browserPop{inset:2vh 2vw}.vb-bar{flex-wrap:wrap}#bpUrl{order:5;flex-basis:100%}#vbPage{padding:16px}}'
 +'@media(prefers-reduced-motion:reduce){#browserPop *{transition:none!important}}';
document.head.appendChild(style);

var bpUrl=document.getElementById('bpUrl'),bpMeta=document.getElementById('bpMeta'),
    bpText=document.getElementById('bpText'),view=document.getElementById('vbView'),
    page=document.getElementById('vbPage'),statusEl=document.getElementById('vbStatus'),
    tabsEl=document.getElementById('vbTabs');
var driver='agent',tabs=[{url:'https://example.com/',title:'New tab',hist:[],hi:-1,data:null}],ti=0,receipts=[];
function tab(){return tabs[ti]}
function say(t){if(statusEl)statusEl.textContent='Visio · '+t;}
function receipt(r){receipts.push(r);bpText.textContent=receipts.slice(-8).map(function(x){
  return '✓ '+x.at+' · '+x.action+' · '+(x.title||'')+' · '+x.url+' · HTTP '+(x.status||'—');}).join('\n');}
function renderTabs(){
  tabsEl.innerHTML=tabs.map(function(t,i){
    return '<button class="vb-tab'+(i===ti?' on':'')+'" data-tab="'+i+'" role="tab">'+esc(t.title||t.url)+'<span class="x" data-close-tab="'+i+'">✕</span></button>';
  }).join('')+'<button class="vb-tab" id="vbNewTab" type="button">＋ TAB</button>';
}
function orbTo(el,label){
  /* NO orb in viewport (hard rule): status text + brief target outline only */
  if(label)say(label);
  if(el&&el.classList){el.classList.add('vb-target');
    setTimeout(function(){el.classList.remove('vb-target')},650);}
  return new Promise(function(done){setTimeout(done,matchMedia('(prefers-reduced-motion: reduce)').matches?30:320);});
}
function orbClick(el,label){return orbTo(el,label||'clicking…');}
async function api(payload){
  var r=await fetch('/api/browser',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
  var j=await r.json().catch(function(){return{ok:false,error:'non-JSON response'}});
  return j;
}
function render(j){
  var t=tab(); t.data=j; t.url=j.final_url||j.url||t.url; t.title=j.title||t.url; bpUrl.value=t.url; renderTabs();
  var frame=j.result&&j.result.base64?j.result.base64:(j.base64||'');
  if(frame){page.innerHTML='<img class="vb-frame" alt="Hosted Chromium frame" src="data:image/jpeg;base64,'+frame+'">';}
  else{
    var els=j.elements||{links:[],forms:[],inputs:[],buttons:[]};
    var forms=els.forms.map(function(f,fi){
      return '<form class="vb-form" data-form="'+fi+'">'+f.fields.filter(function(x){return x.type!=='hidden'}).map(function(x){
        return '<input class="vb-in" name="'+esc(x.name)+'" type="'+esc(x.type==='password'?'password':'text')+'" placeholder="'+esc(x.placeholder||x.name||'type here')+'" '+(x.type==='password'?'disabled title="Password human-only"':'')+'>';
      }).join('')+'<button class="vb-sub" type="submit">SEARCH / SUBMIT →</button></form>';
    }).join('');
    var links=els.links.slice(0,60).map(function(l){
      return '<button class="vb-link" data-href="'+esc(l.href)+'" type="button">'+esc(l.text)+'</button>';
    }).join('');
    page.innerHTML='<h1>'+esc(j.title||'Page')+'</h1><div class="vb-url">🔒 '+esc(t.url)+' · HTTP '+(j.status||'—')+' · '+(j.backend==='hosted-chromium'?'hosted Chromium':'fetched preview — real page, no iframe')+'</div>'
      +forms+'<div class="vb-extract">'+esc((j.extract||j.text||'(no text extracted)').slice(0,6000))+'</div>'
      +(links?'<h3>Links</h3><div class="vb-links">'+links+'</div>':'');
    page.querySelectorAll('.vb-link').forEach(function(b){
      b.addEventListener('click',function(){agentClick(b,b.dataset.href);});
    });
    page.querySelectorAll('form.vb-form').forEach(function(fm){
      fm.addEventListener('submit',function(e){e.preventDefault();submitForm(fm);});
    });
  }
  bpMeta.innerHTML='<b>'+esc(t.title)+'</b> · '+esc(t.url)+' · auto-allowed · your own isolated browser context (your logins only, never Anthony\u2019s/team\u2019s) · driver: '+driver+(j.host_seated?' · hosted Chromium':' · fetched preview (host seats for real frame)');
  if(j.receipt)receipt(j.receipt);
  say('loaded: '+(t.title||'').slice(0,42));
}
async function navigate(url,action,payload){
  killFlares(); pop.classList.add('open');
  say((action||'navigate')+': '+String(url).slice(0,44));
  bpMeta.textContent='Visio agent opening '+url+' …';
  var j=await api(Object.assign({action:action||'navigate',url:url},payload||{}));
  if(j.ok===false&&j.permission==='ask'){say('Ask Anthony — money action');bpMeta.textContent=j.error;return j;}
  if(j.ok===false&&j.permission==='deny'){say('Denied — secrets human-only');bpMeta.textContent=j.error;return j;}
  if(!j.ok&&!j.extract&&!j.base64&&!(j.result&&j.result.base64)){
    var signin=j.error==='sign_in_required';
    page.innerHTML='<h1>'+(signin?'Sign in to drive the internet':'Could not load')+'</h1><div class="vb-url">'+esc(url)+'</div><div class="vb-extract">'+esc(signin?'Browser is auto-allowed for signed-in owner/team/user — no popups after sign-in.':(j.error||'fetch failed — not faked'))+'</div>'+(signin?'<p><a href="/login">Sign in →</a> · <a href="/owner">Owner sign-in →</a></p>':'');
    bpMeta.textContent='Failed: '+(j.error||'unknown')+' — not faked'; say('load failed — honest'); return j;
  }
  var t=tab();
  if(action!=='back'&&action!=='forward'&&action!=='reload'){t.hist=t.hist.slice(0,t.hi+1);t.hist.push(j.final_url||url);t.hi=t.hist.length-1;}
  render(j); return j;
}
async function agentClick(el,href){
  if(driver==='user'){say('You are driving — agent paused');return navigate(href,'click',{text:(el&&el.textContent||'').trim(),driver:'user'});}
  await orbClick(el,'click: '+((el&&el.textContent)||href||'').trim().slice(0,40));
  return navigate(href,'click',{text:(el&&el.textContent||'').trim()});
}
async function submitForm(fm){
  var t=tab(),els=(t.data&&t.data.elements)||{forms:[]},f=els.forms[+fm.dataset.form];
  if(!f)return;
  var fields={},first=null;
  fm.querySelectorAll('input').forEach(function(inp){if(inp.name)fields[inp.name]=inp.value;if(!first&&inp.value)first=inp;});
  await orbClick(fm.querySelector('.vb-sub')||fm,'submit search/form');
  return navigate(f.action,'submit',{form:f,fields:fields});
}
async function typeInto(text,fieldHint){
  var inputs=[].slice.call(page.querySelectorAll('input.vb-in:not([disabled])'));
  var inp=inputs.find(function(i){return fieldHint&&(i.name+' '+i.placeholder).toLowerCase().includes(fieldHint.toLowerCase())})||inputs[0];
  if(!inp){ // no form on page: run it as web search
    say('searching: '+text.slice(0,40)); return navigate(text,'navigate');}
  await orbTo(inp,'typing: '+text.slice(0,36)); inp.focus(); inp.value='';
  for(var i=0;i<text.length;i++){inp.value+=text[i];await new Promise(function(d){setTimeout(d,24)});}
  var fm=inp.closest('form'); if(fm)return submitForm(fm);
  say('typed'); return {ok:true};
}
function download(name,content,type){
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type:type||'text/plain'}));a.download=name;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
}
async function skill(name,arg){
  var t=tab(),j=t.data||{};
  if(name==='extract'){say('extracting text');await orbTo(page,'extract');
    bpText.textContent=(j.title||'')+'\n'+t.url+'\n\n'+(j.extract||'');return j;}
  if(name==='scroll'){say('scrolling');await orbTo(page,'scroll ↓');page.scrollBy({top:600,behavior:'smooth'});return{ok:true};}
  if(name==='screenshot'){say('screenshot');
    var frame=j.result&&j.result.base64?j.result.base64:j.base64;
    if(frame){var a=document.createElement('a');a.href='data:image/jpeg;base64,'+frame;a.download='vision-browser.jpg';a.click();}
    else download('vision-browser-snapshot.txt','SNAPSHOT (text — pixel screenshot seats with hosted Chromium)\n'+(j.title||'')+'\n'+t.url+'\n'+new Date().toISOString()+'\n\n'+(j.extract||''),'text/plain');
    receipt({at:new Date().toISOString(),action:'screenshot',url:t.url,title:t.title,status:j.status});return{ok:true};}
  if(name==='download'){say('downloading extract');
    download('vision-browser-extract.txt',(j.title||'')+'\n'+t.url+'\n'+new Date().toISOString()+'\n\n'+(j.extract||''),'text/plain');
    receipt({at:new Date().toISOString(),action:'download',url:t.url,title:t.title,status:j.status});return{ok:true};}
  return{ok:false};
}
async function runTask(text){
  text=String(text||'').trim(); if(!text)return;
  if(driver==='user'){lastTask=text;say('Paused — you are driving. Hand back and I resume: '+text.slice(0,34));return{ok:true,paused:true};}
  var m;
  if(m=text.match(/^(?:search|google|look up)\s+(.+)$/i))return navigate(m[1],'navigate');
  if(m=text.match(/^click\s+(.+)$/i)){
    var links=[].slice.call(page.querySelectorAll('.vb-link'));
    var el=links.find(function(b){return b.textContent.toLowerCase().includes(m[1].toLowerCase())});
    if(el)return agentClick(el,el.dataset.href);
    say('link not found: '+m[1]);return{ok:false,error:'link not found'};}
  if(m=text.match(/^type\s+(.+?)(?:\s+in\s+(.+))?$/i))return typeInto(m[1],m[2]||'');
  if(/^(extract|read)$/i.test(text))return skill('extract');
  if(/^screenshot$/i.test(text))return skill('screenshot');
  if(/^download$/i.test(text))return skill('download');
  if(/^scroll/i.test(text))return skill('scroll');
  return navigate(text,'navigate');
}
function openBrowser(url){
  killFlares();
  var setup=document.getElementById('vu-first'); if(setup)setup.remove(); /* auto-allow: no popup over browser */
  pop.classList.add('open');
  return navigate(url||bpUrl.value||'https://example.com/','navigate');
}
document.getElementById('bpGo').addEventListener('click',function(){navigate(bpUrl.value,'navigate')});
bpUrl.addEventListener('keydown',function(e){if(e.key==='Enter')navigate(bpUrl.value,'navigate')});
document.getElementById('vbBack').addEventListener('click',function(){var t=tab();if(t.hi>0){t.hi--;navigate(t.hist[t.hi],'back');}});
document.getElementById('vbFwd').addEventListener('click',function(){var t=tab();if(t.hi<t.hist.length-1){t.hi++;navigate(t.hist[t.hi],'forward');}});
document.getElementById('vbReload').addEventListener('click',function(){navigate(tab().url,'reload')});
var lastTask='';
function setDriver(d){
  driver=d;
  document.getElementById('bpWheel').textContent=d==='user'?'YOU ARE DRIVING':'TAKE THE WHEEL ↗';
  document.getElementById('bpHand').textContent=d==='user'?'HAND BACK TO VISIO':'VISIO DRIVING';
}
document.getElementById('bpWheel').addEventListener('click',function(e){
  e.preventDefault();e.stopPropagation();pop.classList.add('open');
  setDriver('user');say('You are driving — agent paused, browser stays open');
  bpMeta.textContent='Driver: YOU · agent paused · click links / type in forms · HAND BACK TO VISIO resumes agent, browser stays open';
});
document.getElementById('bpHand').addEventListener('click',function(e){
  /* Hand back NEVER closes: same window/tab/task, Visio resumes. Only ✕ closes. */
  e.preventDefault();e.stopPropagation();
  setDriver('agent');pop.classList.add('open');
  setTimeout(function(){pop.classList.add('open')},50);
  setTimeout(function(){pop.classList.add('open')},400);
  say('Handed back — Visio agent resuming task');
  bpMeta.textContent='Driver: VISIO · resumed on same tab · '+tab().url;
  receipt({at:new Date().toISOString(),action:'hand-back-resume',url:tab().url,title:tab().title,status:(tab().data||{}).status});
  orbTo(page,'resuming: '+(lastTask||tab().title||'task').slice(0,38)).then(function(){
    if(lastTask){var t=lastTask;lastTask='';runTask(t);}
    else skill('extract');
  });
});
document.getElementById('bpClose').addEventListener('click',function(){
  pop.classList.remove('open');restoreFlares(); /* explicit Close only */
});
tabsEl.addEventListener('click',function(e){
  if(e.target.id==='vbNewTab'){tabs.push({url:'https://example.com/',title:'New tab',hist:[],hi:-1,data:null});ti=tabs.length-1;renderTabs();navigate('https://example.com/','navigate');return;}
  var close=e.target.closest('[data-close-tab]');
  if(close){e.stopPropagation();var i=+close.dataset.closeTab;if(tabs.length>1){tabs.splice(i,1);ti=Math.max(0,ti-(i<=ti?1:0));renderTabs();if(tab().data)render(tab().data);}return;}
  var b=e.target.closest('[data-tab]');if(b){ti=+b.dataset.tab;renderTabs();if(tab().data)render(tab().data);else navigate(tab().url,'navigate');}
});
document.querySelectorAll('#vbSkills [data-skill]').forEach(function(b){
  b.addEventListener('click',function(){skill(b.dataset.skill)});});
document.getElementById('vbTask').addEventListener('keydown',function(e){
  if(e.key==='Enter'){var v=e.target.value;e.target.value='';runTask(v);}});
document.addEventListener('click',function(e){
  var nav=e.target.closest('.nav');
  if(nav&&/Browser/.test(nav.textContent)){e.preventDefault();e.stopPropagation();openBrowser(bpUrl.value||'https://example.com/');return;}
  var b=e.target.closest('[data-go="w-browser"]');
  if(b&&!b.classList.contains('nav')){e.preventDefault();e.stopPropagation();openBrowser('https://example.com/');}
},true);
renderTabs();setDriver('agent');
window.__visionBrowser={openBrowser:openBrowser,navigate:navigate,runTask:runTask,skill:skill,
  agentClick:agentClick,typeInto:typeInto,receipts:function(){return receipts.slice()},
  tabs:function(){return tabs.map(function(t){return{url:t.url,title:t.title}})},
  driver:function(){return driver},isOpen:function(){return pop.classList.contains('open')},orb:function(){return{inside:false,viewportOrbs:document.querySelectorAll('#vbView #vbOrb,#vbView .hy-shot,#vbView .hy-trail').length,label:statusEl?statusEl.textContent:''}},close:function(){pop.classList.remove('open');restoreFlares();}};
try{log('Vision Browser fixed · no iframe · NO orb in browser window · status bar + receipts only')}catch(e){}
})();
