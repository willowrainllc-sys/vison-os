/* Vision Visio Guardian + speaking help.
   Anthony: Visio watches everything; bad move -> Visio stops the play, explains short, speaks it.
   Speaking ONLY after user enables Visio Help (first-visit popup per page or persistent toggle).
   Captions always show for a stopped play. Mute + reduced-motion respected.
   Real trades still need wallet signature + seated limits — guardian never unlocks them. */
(function(){
'use strict';
var KEY='vision_orb_help_v1';
var state={enabled:false,muted:false,seen:{}};
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)state=Object.assign(state,s)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
var reduced=false;try{reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
function page(){var m=(location.hash||'').match(/#page\/([\w-]+)/);return m?m[1]:'overview'}
var TIPS={
 trading:'Visio Help on. I watch every trade. Rug flags, chasing vertical, oversize, no stop-loss — I stop the play and tell you why.',
 browser:'Visio Help on. I watch the browser with you. Hand back keeps it open, I keep working the task.',
 studio:'Visio Help on. Publish stays gated until your exact approval. I will warn before anything posts.',
 connectors:'Visio Help on. Allow or Deny only. Money asks first. Secrets stay human-only.',
 towers:'Visio Help on. I call out tunnel-down and tower health honestly, never fake green.',
 agents:'Visio Help on. Visio is main handler, big three answer to Visio. I flag unavailable agents.',
 'news-live':'Visio Help on. Live channels, local tailored to your location when you allow it.'};
function tip(p){return TIPS[p]||'Visio Help on. I watch this page and speak up before a bad move.'}

/* ---------- UI: toggle, captions, popup, stop-play modal ---------- */
var ui={};
function build(){
 if(ui.toggle)return;
 var t=document.createElement('button');t.id='vgToggle';t.type='button';
 t.setAttribute('aria-pressed',state.enabled?'true':'false');
 document.body.appendChild(t);ui.toggle=t;
 t.onclick=function(){setEnabled(!state.enabled,true)};
 var cap=document.createElement('div');cap.id='vgCaption';cap.setAttribute('role','status');cap.setAttribute('aria-live','polite');cap.hidden=true;
 document.body.appendChild(cap);ui.cap=cap;
 var pop=document.createElement('div');pop.id='vgPopup';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Enable Visio Help');
 pop.innerHTML='<div class="vg-pop-glow" aria-hidden="true"></div>'
  +'<div class="vg-pop-head" id="vgPopDrag"><div class="vg-orb vg-orb-eye" aria-hidden="true"><div class="orb-eye"><div class="sclera"><div class="iris"></div></div></div></div>'
  +'<div class="vg-pop-title"><b>VISIO HELPER</b><span class="vg-auto-chip">AUTO ✓ AUTONOMOUS</span></div>'
  +'<div class="vg-pop-ctl"><button id="vgMin" type="button" aria-label="Minimize">—</button><button id="vgClose" type="button" aria-label="Close, never show again">✕</button></div></div>'
  +'<div class="vg-pop-body"><p id="vgPopText">Visio watches this page and speaks up before a bad move — short warnings, adult man voice, captions always.</p>'
  +'<div class="vg-pop-chips"><span>👁 WATCHING</span><span>⚡ AUTO-ALLOW</span><span>💰 MONEY = ASK</span><span>🔐 SECRETS HUMAN</span></div>'
  +'<label class="vg-transfer"><input type="checkbox" id="vgAllowTransfer"> Also allow agent transfer/withdraw inside my limits + allowlist (Trading · default off)</label>'
  +'<div class="vg-row"><button id="vgEnable" type="button">✓ Allow Visio Helper</button><button id="vgLater" type="button">Later</button></div>'
  +'<small class="vg-pop-note">Autonomous mode: auto-allowed, no tap needed. Dismiss once = never again.</small></div>';
 document.body.appendChild(pop);ui.pop=pop;
 function dismiss(){state.seen[page()]=true;state.seen.__global=true;try{localStorage.setItem('vision_popups_cleared','1')}catch(e){}save();pop.hidden=true}
 pop.querySelector('#vgClose').onclick=function(){dismiss();caption('Visio Helper popup dismissed — never again. Toggle stays bottom-left.',false)};
 pop.querySelector('#vgMin').onclick=function(){pop.classList.toggle('vg-min')};
 (function(){var head=pop.querySelector('#vgPopDrag'),sx,sy,ox,oy,drag=false;
  head.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;drag=true;sx=e.clientX;sy=e.clientY;var r=pop.getBoundingClientRect();ox=r.left;oy=r.top;pop.style.left=ox+'px';pop.style.top=oy+'px';pop.style.right='auto';pop.style.bottom='auto';pop.classList.add('vg-dragging');head.setPointerCapture(e.pointerId)});
  head.addEventListener('pointermove',function(e){if(!drag)return;pop.style.left=Math.max(4,Math.min(innerWidth-pop.offsetWidth-4,ox+e.clientX-sx))+'px';pop.style.top=Math.max(4,Math.min(innerHeight-pop.offsetHeight-4,oy+e.clientY-sy))+'px'});
  head.addEventListener('pointerup',function(){drag=false;pop.classList.remove('vg-dragging')});})();
 pop.querySelector('#vgEnable').onclick=function(){state.seen[page()]=true;state.seen.__global=true;try{localStorage.setItem('vision_popups_cleared','1')}catch(e){}save();pop.hidden=true;setEnabled(true,true);
  var cb=pop.querySelector('#vgAllowTransfer');
  if(cb&&cb.checked&&window.VisionAgentic){window.VisionAgentic.call('set_transfer_permission',{enabled:true});
   caption('Agent transfer/withdraw allowed inside your limits + allowlist. Set them in Trading. Kill switch stops all.',false)}};
 pop.querySelector('#vgLater').onclick=function(){state.seen[page()]=true;state.seen.__global=true;try{localStorage.setItem('vision_popups_cleared','1')}catch(e){}save();pop.hidden=true;caption('Visio Help off. Turn it on anytime with the ◎ Visio Help button.',false)};
 var modal=document.createElement('div');modal.id='vgStop';modal.hidden=true;modal.setAttribute('role','alertdialog');modal.setAttribute('aria-label','Visio stopped this play');
 modal.innerHTML='<div class="vg-stop-card"><div class="vg-orb vg-orb-stop" aria-hidden="true"></div>'
  +'<b id="vgStopTitle">◎ Visio stopped this play</b><p id="vgStopText"></p><ul id="vgStopFlags"></ul>'
  +'<div class="vg-row"><button id="vgProceed" type="button">Proceed anyway</button><button id="vgCancel" type="button">Cancel play</button></div>'
  +'<small>Paper override only here. Real trade still needs wallet signature + your seated limits.</small></div>';
 document.body.appendChild(modal);ui.modal=modal;
 renderToggle();
}
function renderToggle(){
 if(!ui.toggle)return;
 ui.toggle.textContent=state.enabled?(state.muted?'◎ Visio Help · muted':'◎ Visio Help · ON'):'◎ Visio Help · OFF';
 ui.toggle.classList.toggle('on',!!state.enabled);
 ui.toggle.setAttribute('aria-pressed',state.enabled?'true':'false');
 ui.toggle.title=state.enabled?'Visio Help is watching and can speak on this page. Click to turn off. Long-press/right-click to mute.':'Enable Visio Help: Visio watches and speaks warnings on this page.';
}
var capTimer=null;
function caption(text,sticky){
 build();ui.cap.textContent='◎ '+text;ui.cap.hidden=false;ui.cap.classList.add('show');
 clearTimeout(capTimer);
 if(!sticky)capTimer=setTimeout(function(){ui.cap.classList.remove('show');ui.cap.hidden=true},7000);
 return text;
}
/* ---------- Voice: adult female, only when enabled + page active + not muted ---------- */
var spokenLog=[];
function speak(text){
 caption(text,false);
 if(!state.enabled||state.muted||document.visibilityState!=='visible')return false;
 spokenLog.push({t:Date.now(),page:page(),text:text});
 try{
  if(window.__visionVoice&&window.__visionVoice.speak){window.__visionVoice.speak(text);return true}
  if('speechSynthesis' in window){
   var vs=speechSynthesis.getVoices()||[];
   var female=/\b(aria|jenny|ava|emma|samantha|zira|allison|susan|catherine|female)\b/i;
   var rank=[/christopher.*natural/i,/eric.*natural/i,/roger.*natural/i,/guy.*natural/i,/daniel/i,/david/i,/male/i];
   var en=vs.filter(function(v){return /^en([-_]|$)/i.test(v.lang||'')&&!female.test(v.name)});
   var chosen=null;for(var i=0;i<rank.length&&!chosen;i++)chosen=en.find(function(v){return rank[i].test(v.name)})||null;
   if(!chosen)chosen=en[0]||null;
   speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance(text);if(chosen)u.voice=chosen;
   u.lang='en-US';u.rate=0.98;u.pitch=0.95;speechSynthesis.speak(u);return true;
  }
 }catch(e){}
 return false;
}
function setEnabled(on,announce){
 state.enabled=!!on;if(on)state.muted=false;save();build();renderToggle();
 /* HELP-MODE WAKE FIX 2026-12-26 20:07 CST — Anthony in Visio Help
    mode saying "hey visio" got no answer: Help ON never started the
    mic, and a stuck voice-mute silenced answers. Help ON now also
    unmutes Visio's voice and starts wake listening (the Allow/toggle
    tap is the user gesture for the mic prompt; auto-enable only
    succeeds if permission was already granted — pill stays honest). */
 if(on&&window.__visionVoice){
  try{window.__visionVoice.setMuted(false)}catch(e){}
  try{if(!window.__visionVoice.wakeOn)window.__visionVoice.enableWake()}catch(e){}}
 if(announce)speak(on?tip(page()):'Visio Help off. I will not speak. Captions still stop a bad trade.');
 else if(on)caption(tip(page()),false);
 return state.enabled;
}
function setMuted(m){state.muted=!!m;save();renderToggle();
 try{if(m&&'speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}
 /* unmuting Help also unmutes Visio's answer voice (stuck-mute fix) */
 if(!m&&window.__visionVoice){try{window.__visionVoice.setMuted(false)}catch(e){}}
 caption(m?'Visio Help muted. Captions still warn you.':'Visio Help unmuted.',false);return state.muted}

/* ---------- First-visit popup per page ---------- */
function maybePopup(){
 build();var p=page();
 /* dismissed once anywhere = never auto again; never stack on starter */
 try{if(localStorage.getItem('vision_popups_cleared')==='1')return false}catch(e){}
 if(state.enabled||state.seen[p]||state.seen.__global)return false;
 /* autonomous auto-allow: Visio active + auto helper ON = enable silently, NO popup/tap, log only */
 try{if(window.VisioAutoHelper&&window.VisioAutoHelper.isAuto()){
   state.seen[p]=true;state.seen.__global=true;try{localStorage.setItem('vision_popups_cleared','1')}catch(e){}save();
   setEnabled(true,false);
   if(window.VisioAutoHelper.carryOut)window.VisioAutoHelper.carryOut('visio-helper-auto-allow','Vision','Visio Helper auto-allowed in autonomous mode — no tap needed.');
   return false;}}catch(e){}
 if(document.getElementById('vu-first'))return false;
 ui.pop.querySelector('#vgPopText').textContent=
  'Visio can watch the '+p.replace(/-/g,' ')+' page and speak up before a bad move — short warnings, adult man voice, captions always. Turn it on now, or whenever from the ◎ Visio Help button.';
 ui.pop.hidden=false;return true;
}

/* ---------- Trading guard ---------- */
function evaluate(ctx){
 ctx=ctx||{};var flags=[];
 var amt=+ctx.amount||0,cash=ctx.cash!=null?+ctx.cash:null;
 if(ctx.verdict==='BLOCK')flags.push('Ledger BLOCK'+(ctx.score!=null?' score '+ctx.score:'')+' — rug/dump risk');
 else if(ctx.score!=null&&ctx.score<35)flags.push('Ledger score '+ctx.score+' — too weak');
 if(ctx.liq!=null&&ctx.liq<5000)flags.push('Liquidity under $5K — exit trap, you may not get out');
 else if(ctx.liq!=null&&ctx.liq<20000)flags.push('Thin liquidity — slippage and exit risk');
 if(ctx.ch1!=null&&ctx.ch1>300)flags.push('Up '+Math.round(ctx.ch1)+'% in 1h — chasing vertical, dump risk');
 if(ctx.liq&&ctx.vol24!=null&&ctx.vol24/ctx.liq>20)flags.push('Volume/liquidity '+(ctx.vol24/ctx.liq).toFixed(1)+'x — wash/bot churn');
 if(ctx.ageMin!=null&&ctx.ageMin<10)flags.push('Coin under 10 minutes old — sniper/bot window');
 if(ctx.mcap!=null&&ctx.mcap<15000)flags.push('Micro market cap — lottery ticket only');
 if(ctx.maxTrade!=null&&ctx.maxTrade>0&&amt>ctx.maxTrade)flags.push('Oversize: $'+amt+' over your max/trade $'+ctx.maxTrade);
 if(ctx.budget!=null&&ctx.budget>0&&amt>ctx.budget)flags.push('Oversize: $'+amt+' over your budget $'+ctx.budget);
 if(cash!=null&&cash>0&&amt>cash*0.25&&amt>10)flags.push('Oversize: $'+amt+' is over 25% of paper cash $'+Math.round(cash));
 if(ctx.buy&&ctx.isCoin&&!ctx.stopLoss)flags.push('No stop-loss set — one dump and it rides to zero');
 return flags;
}
function shortWhy(sym,flags){
 return 'Stop. '+(sym?sym+' ':'')+'looks like a bad move: '+flags[0].replace(/ —.*$/,'').toLowerCase()
  +(flags.length>1?'. Plus '+(flags.length-1)+' more flag'+(flags.length>2?'s':''):'')
  +'. Proceed and it may be the wrong move.';
}
var pendingResolve=null;
function guardTrade(ctx){
 build();
 var flags=evaluate(ctx);
 if(!flags.length){
  if(state.enabled)speak('Checked. No rug, size, or stop-loss flags on this play.');
  else caption('◎ Guardian checked: no bad-move flags.',false);
  return Promise.resolve({proceed:true,flags:[],overridden:false});
 }
 var msg=shortWhy(ctx&&ctx.symbol,flags);
 ui.modal.querySelector('#vgStopText').textContent=msg;
 ui.modal.querySelector('#vgStopFlags').innerHTML=flags.map(function(f){
  return '<li>'+String(f).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})+'</li>'}).join('');
 ui.modal.hidden=false;
 speak(msg); /* caption always; voice only if enabled */
 return new Promise(function(resolve){
  pendingResolve=resolve;
  ui.modal.querySelector('#vgProceed').onclick=function(){ui.modal.hidden=true;
   caption('Proceeding anyway — your call. Guardian flag stays in the journal.',false);
   resolve({proceed:true,flags:flags,overridden:true})};
  ui.modal.querySelector('#vgCancel').onclick=function(){ui.modal.hidden=true;
   speak('Play cancelled. Good discipline.');
   resolve({proceed:false,flags:flags,overridden:false})};
 });
}

/* ---------- Contextual watch on every page ---------- */
var lastWarn=0;
function warn(text){var now=Date.now();if(now-lastWarn<4000)return;lastWarn=now;speak(text)}
document.addEventListener('click',function(e){
 if(!state.enabled)return;
 var el=e.target.closest&&e.target.closest('button,a');if(!el)return;
 var label=(el.textContent||'').trim().slice(0,60);
 if(/delete|remove|disconnect|revoke/i.test(label))warn('Careful — that is a destructive action. Make sure you mean it.');
 else if(/publish|post now|send now|pay|checkout|buy now/i.test(label)&&!/paper/i.test(label))
  warn('Heads up — that sends, posts, or spends for real. Your exact approval still gates it.');
 else if(el.tagName==='A'&&/^https?:/i.test(el.href||'')&&el.hostname!==location.hostname)
  warn('Opening an external site in your own login, never Anthony or team login.');
},true);
document.addEventListener('contextmenu',function(e){
 if(ui.toggle&&e.target===ui.toggle){e.preventDefault();setMuted(!state.muted)}
});
var lastPage=page();
addEventListener('hashchange',function(){
 var p=page();if(p===lastPage)return;lastPage=p;
 setTimeout(function(){if(!maybePopup()&&state.enabled)caption(tip(p),false)},350);
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){build();setTimeout(maybePopup,600)});
else{build();setTimeout(maybePopup,600)}

window.VisionGuardian={
 speak:speak,caption:caption,guardTrade:guardTrade,evaluate:evaluate,
 setEnabled:setEnabled,setMuted:setMuted,maybePopup:maybePopup,
 state:function(){return JSON.parse(JSON.stringify(state))},
 spokenLog:spokenLog,reducedMotion:reduced,page:page};
})();
