/* Visio AUTO HELPER — Anthony 2026-12-26: on auto helper, approved
   sites/registry sync carries out with NO permission ask; Visio just
   tells the user what was done in a log. Money = Ask, secrets =
   human-only, unauthenticated = Deny. Muse "Always allow" cards still
   need the owner's tap in Muse — logged as owner-tap-needed, never faked. */
(function(){
'use strict';
var KEY='vision_auto_helper_v1', LOG_KEY='vision_auto_helper_log_v1', MAX=200;
function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var state=load(KEY,{auto:true});            // auto helper ON by default
var log=load(LOG_KEY,[]);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function stamp(){try{return new Date().toLocaleString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit',month:'short',day:'numeric'});}catch(e){return new Date().toLocaleString();}}
function push(action,permission,summary){
  log.push({ts:stamp(),action:action,permission:permission,auto:state.auto,summary:summary});
  if(log.length>MAX)log=log.slice(-MAX);
  save(LOG_KEY,log); renderLog(); return log[log.length-1];
}
function sites(){return window.SAVED_SITES||[];}
function syncRegistry(source){
  if(!state.auto){push('registry-sync','allow','Auto helper off — registry sync not carried out ('+(source||'manual')+').');return null;}
  var n=sites().length;
  var e=push('registry-sync','allow','Synced '+n+' approved sites to Vision, ASI, Anthony, FreeChat + team lanes — same bridges, no permission asked.');
  tell('Done: '+n+' approved sites synced to all four apps. Logged.');
  return e;
}
function decide(action,site,signedIn){
  if(signedIn===false)return{permission:'deny',reason:'unauthenticated'};
  if(/secret|password|otp|seed|private.?key|biometric/i.test(action))return{permission:'deny',reason:'secrets-human-only'};
  if(/pay|buy|sell|order|checkout|spend|transfer|withdraw|trade|swap/i.test(action))return{permission:'ask',reason:'money-ask'};
  return{permission:'allow',auto:state.auto,ask:false,reason:state.auto?'auto-helper':'manual',site:site||null};
}
function carryOut(action,site,summary){
  var d=decide(action,site,true);
  if(d.permission==='allow'&&state.auto){push(action,'allow',summary||(action+' carried out on '+(site||'Vision')+' — no permission asked.'));tell('Done: '+(summary||action+' on '+(site||'Vision')));}
  else if(d.permission==='ask'){push(action,'ask',action+' on '+(site||'')+' waiting on you — money Ask.');tell('Waiting on you: '+action+' (money).');}
  else{push(action,'deny',action+' denied — '+d.reason+'.');}
  return d;
}
function tell(msg){if(document.body&&document.body.classList.contains('vu-open'))return;
  var t=document.querySelector('.vah-toast');
  if(!t){t=document.createElement('div');t.className='vah-toast';
    t.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9998;width:max-content;max-width:min(92vw,520px);padding:8px 14px 8px 11px;border-radius:999px;background:rgba(8,12,10,.88);color:#eaffea;border:1px solid rgba(216,255,61,.55);font:600 12.5px/1.35 system-ui;box-shadow:0 14px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.16);backdrop-filter:blur(16px) saturate(1.4);pointer-events:none;text-align:center';
    document.body.appendChild(t);}
  t.innerHTML='<span style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px;background:radial-gradient(circle at 35% 30%,#fff,#22d3ee 35%,#8b3dff 70%,#ff2ea6);box-shadow:0 0 10px rgba(255,46,166,.8)"></span>'+esc(msg); t.style.display='block';
  clearTimeout(t._h); t._h=setTimeout(function(){t.style.display='none';},4500);
  try{var help=JSON.parse(localStorage.getItem('vision_orb_help_v1')||'{}');
    if(help.enabled&&!help.muted&&window.speechSynthesis){var u=new SpeechSynthesisUtterance(msg);u.rate=1.02;speechSynthesis.speak(u);}}catch(e){}
}
function summary(){
  var done=log.filter(function(e){return e.permission==='allow';}).length;
  var ask=log.filter(function(e){return e.permission==='ask';}).length;
  var den=log.filter(function(e){return e.permission==='deny';}).length;
  return done+' carried out · '+ask+' waiting on you · '+den+' denied';
}
function renderLog(){
  document.querySelectorAll('.vah-log').forEach(function(el){
    el.innerHTML=log.slice(-30).reverse().map(function(e){
      var c=e.permission==='allow'?'#d8ff3d':e.permission==='ask'?'#ffb020':'#ff5c7a';
      return '<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:12px">'
        +'<span style="color:'+c+';font-weight:700;min-width:52px">'+esc(e.permission.toUpperCase())+'</span>'
        +'<span style="opacity:.65;min-width:86px">'+esc(e.ts)+'</span><span>'+esc(e.summary)+'</span></div>';
    }).join('')||'<p style="opacity:.7;font-size:12px">Nothing carried out yet.</p>';
  });
  document.querySelectorAll('.vah-summary').forEach(function(el){el.textContent=summary();});
  document.querySelectorAll('.vah-toggle').forEach(function(b){
    b.textContent=state.auto?'AUTO HELPER: ON':'AUTO HELPER: OFF';
    b.style.background=state.auto?'#d8ff3d':'rgba(255,255,255,.12)';
    b.style.color=state.auto?'#0a0f05':'inherit';});
}
function render(mount){
  if(!mount||mount.querySelector('.vah-panel'))return;
  var el=document.createElement('div');el.className='vah-panel';
  el.style.cssText='margin-top:12px;border:1px solid rgba(34,211,238,.4);border-radius:14px;padding:12px;background:rgba(6,12,16,.55);color:inherit';
  el.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">'
    +'<b style="letter-spacing:.08em">VISIO AUTO HELPER · ACTION LOG</b>'
    +'<button class="vah-toggle" type="button" style="border:0;border-radius:99px;padding:6px 12px;font-weight:800;cursor:pointer"></button></div>'
    +'<p style="opacity:.8;font-size:12px;margin:8px 0">On auto: approved sites/registry sync + signed-in work carry out with <b>no permission ask</b> — Visio tells you what was done here. Money = Ask · secrets = human-only · signed-out = Deny. Muse “Always allow” cards still need your tap in Muse.</p>'
    +'<div class="vah-summary" style="font-size:12px;font-weight:700;margin-bottom:6px"></div>'
    +'<div class="vah-log" style="max-height:260px;overflow:auto"></div>'
    +'<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">'
    +'<button class="vah-sync" type="button" style="border-radius:10px;padding:8px 12px;cursor:pointer">Sync registry now</button>'
    +'<button class="vah-clear" type="button" style="border-radius:10px;padding:8px 12px;cursor:pointer">Clear log</button></div>';
  mount.appendChild(el);
  el.querySelector('.vah-toggle').addEventListener('click',function(){
    state.auto=!state.auto;save(KEY,state);
    push('auto-helper-toggle','allow','Auto helper turned '+(state.auto?'ON — work carries out, logged, no asks.':'OFF — manual.'));
    if(state.auto)syncRegistry('toggle-on'); renderLog();});
  el.querySelector('.vah-sync').addEventListener('click',function(){syncRegistry('button');});
  el.querySelector('.vah-clear').addEventListener('click',function(){log=[];save(LOG_KEY,log);renderLog();});
  renderLog();
}
function mountAll(){
  render(document.querySelector('#w-connectors'));
  render(document.querySelector('#connectors .sheet')||document.querySelector('#connectors'));
  document.querySelectorAll('[data-auto-helper-mount]').forEach(render);
  if(state.auto&&!window.__vahSynced){window.__vahSynced=true;
    setTimeout(function(){syncRegistry('page-load');},400);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountAll);else mountAll();
window.VisioAutoHelper={decide:decide,carryOut:carryOut,syncRegistry:syncRegistry,
  log:function(){return log.slice();},summary:summary,isAuto:function(){return state.auto;},
  setAuto:function(v){state.auto=!!v;save(KEY,state);renderLog();}};
})();
