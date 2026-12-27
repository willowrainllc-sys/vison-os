/* Vision Settings — visual toggle cards (Anthony 2026-12-26).
   Less text, big icons/toggles. Real controls: day/night, Visio Help,
   Auto Helper, captions/motion/content-clean prefs persist locally.
   Gates stay: money Ask, secrets human-only, signed-out Deny. */
(function(){
'use strict';
var KEY='vision_settings_v1';
var S={captions:true,motion:true,clean24:true,voiceVol:80,orbSize:'normal'};
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)S=Object.assign(S,s);}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function esc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function helpOn(){try{return !!JSON.parse(localStorage.getItem('vision_orb_help_v1')||'{}').enabled;}catch(e){return false;}}
function autoOn(){try{var v=JSON.parse(localStorage.getItem('vision_auto_helper_v1')||'null');return !v||v.auto!==false;}catch(e){return true;}}
function sites(){return (window.SAVED_SITES||[]).length||152;}
function tgl(id,on,label,dis){return '<button type="button" class="vs-tgl" role="switch" aria-checked="'+(!!on)+'" aria-label="'+esc(label)+'" data-vs="'+id+'"'+(dis?' disabled title="Locked gate"':'')+'></button>';}
function row(ic,c1,c2,title,sub,ctl){return '<div class="vs-row"><span class="vs-ic" style="--c1:'+c1+';--c2:'+c2+'">'+ic+'</span><span class="grow"><b>'+title+'</b><small>'+sub+'</small></span>'+ctl+'</div>';}
function card(ic,c1,c2,title,inner){return '<section class="vs-card"><h3><span class="vs-ic" style="--c1:'+c1+';--c2:'+c2+'">'+ic+'</span>'+title+'</h3>'+inner+'</section>';}
function page(p,slugs){
 var mode=document.body.dataset.mode||'day';
 var logos=[['Gmail','gmail'],['GitHub','github'],['Stripe','stripe'],['Facebook','facebook'],['Instagram','instagram'],['YouTube','youtube'],['Figma','figma'],['Hugging Face','huggingface']]
  .map(function(n){return '<span class="vs-logo" title="'+n[0]+'"><img src="/icons/brands/'+n[1]+'.svg" alt="'+n[0]+'"></span>';}).join('');
 return '<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '+(slugs.indexOf('settings')+1)+' / '+slugs.length+'</div><h1>Settings</h1></div>'
  +'<span class="pv-status">● ANTHONY ONLY</span><button class="pv-back" data-close>← COMMAND DECK</button><button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
  +'<div class="vs-wrap">'
  +'<div class="vs-hero"><div class="vs-orb" aria-hidden="true"></div><div><h2>Vision, <b>your way</b></h2><p>Tap a card. Visio carries it out and logs it.</p>'
  +'<div class="vs-pills"><span class="vs-pill lime">◎ VISIO '+(helpOn()?'ON':'OFF')+'</span><span class="vs-pill">⚡ AUTO HELPER '+(autoOn()?'ON':'OFF')+'</span>'
  +'<span class="vs-pill gold">$ MONEY = ASK</span><span class="vs-pill pink">🔒 SECRETS = YOU ONLY</span><span class="vs-pill">'+sites()+' SITES SYNCED</span></div></div></div>'
  +'<div class="vs-grid">'
  +card('◐','#ffb020','#ff2ea6','LOOK',
    '<div class="vs-look"><button type="button" class="vs-swatch day'+(mode==='day'?' on':'')+'" data-vs-mode="day"><span class="dot"></span><b>☀ Ultra White</b><small>G day</small></button>'
    +'<button type="button" class="vs-swatch night'+(mode==='night'?' on':'')+'" data-vs-mode="night"><span class="dot"></span><b>☾ Onyx</b><small>night</small></button></div>'
    +row('◎','#8b3dff','#22d3ee','Orb size','dead center, still','<span class="vs-seg" style="flex:1"><button type="button" data-vs-orb="normal" class="'+(S.orbSize==='normal'?'on':'')+'">Normal</button><button type="button" data-vs-orb="big" class="'+(S.orbSize==='big'?'on':'')+'">Big</button></span>')
    +row('✦','#ff2ea6','#ffb020','Floating motion','hyper depth cards',tgl('motion',S.motion,'Floating motion')))
  +card('◎','#8b3dff','#ff2ea6','VISIO',
    row('👁','#8b3dff','#22d3ee','Visio Help','watches, warns, speaks',tgl('help',helpOn(),'Visio Help'))
    +row('♪','#ff2ea6','#ffb020','Voice','adult female · Hey Visio','<input class="vs-slider" type="range" min="0" max="100" value="'+S.voiceVol+'" data-vs-vol aria-label="Voice volume" style="width:130px">')
    +row('CC','#14e0c8','#22d3ee','Captions','always on warnings',tgl('captions',S.captions,'Captions')))
  +card('⚡','#d8ff3d','#14e0c8','AUTO HELPER',
    row('⚡','#b6ff2e','#14e0c8','Auto carry-out','no permission popups',tgl('auto',autoOn(),'Auto Helper'))
    +row('🌐','#22d3ee','#8b3dff',sites()+' saved sites','same bridges, all 4 apps','<button type="button" class="vs-btn ghost" style="width:auto;padding:11px 16px" data-page="connectors">OPEN →</button>')
    +'<p class="vs-note">Done = logged. Action log lives in Connectors.</p>')
  +card('🛡','#ffb020','#ff7a18','GATES',
    '<div class="vs-gates"><div class="vs-gate allow"><span class="big">✓</span><b>ALLOW</b><small>signed-in work</small></div>'
    +'<div class="vs-gate ask"><span class="big">$</span><b>ASK</b><small>money / credit</small></div>'
    +'<div class="vs-gate deny"><span class="big">🔒</span><b>DENY</b><small>secrets · signed-out</small></div></div>'
    +'<p class="vs-note">Approval cards are always your tap. Keys seat in Secure Vault, never chat.</p>')
  +card('👤','#22d3ee','#14e0c8','IDENTITY',
    row('🪪','#8b3dff','#ff2ea6','Persona','business verify · pending','<span class="vs-pill gold">PENDING</span>')
    +row('💳','#635bff','#22d3ee','Stripe','links collect · Pro owed','<span class="vs-pill gold">OWED</span>')
    +row('🔑','#ffb020','#ff7a18','Owner login','Google · GitHub · phone','<button type="button" class="vs-btn ghost" style="width:auto;padding:11px 16px" data-vs-owner>OPEN →</button>'))
  +card('🔌','#14e0c8','#8b3dff','CONNECTED',
    '<div class="vs-logos">'+logos+'</div>'
    +row('👛','#ff2ea6','#8b3dff','Wallets','Phantom · Cash App · BTC','<button type="button" class="vs-btn ghost" style="width:auto;padding:11px 16px" data-page="trading">OPEN →</button>'))
  +card('🧹','#14e0c8','#d8ff3d','SELF-CLEANSING',
    row('🗑','#14e0c8','#22d3ee','Clear old content','media gone after 24h',tgl('clean24',S.clean24,'Clear old content'))
    +'<p class="vs-note">Receipts, captions + approved posts stay. Servers never choke.</p>')
  +card('↺','#ff5c7a','#ff2ea6','RESET',
    '<button type="button" class="vs-btn ghost" data-vs-reset>↺ Reset layout + settings</button>'
    +'<p class="vs-note">Widgets back home. Nothing deleted, no keys touched.</p>')
  +'</div>'
  +'<div class="pv-card" style="margin-top:16px"><h3>GO →</h3><div class="pv-chips">'
  +p.a.map(function(a){return '<button class="pv-chip" data-page="'+a+'">'+esc(a.replace(/-/g,' '))+'</button>';}).join('')
  +'</div></div></div>';
}
function apply(){
 document.body.classList.toggle('vs-calm',!S.motion);
 document.body.dataset.vsOrb=S.orbSize;
}
function wire(){
 var wrap=document.querySelector('.vs-wrap');if(!wrap||wrap._vsWired)return;wrap._vsWired=true;apply();
 wrap.addEventListener('click',function(e){
  var m=e.target.closest('[data-vs-mode]');
  if(m){if(window.__visionG)window.__visionG.applyMode(m.dataset.vsMode);
    wrap.querySelectorAll('[data-vs-mode]').forEach(function(b){b.classList.toggle('on',b===m);});return;}
  var o=e.target.closest('[data-vs-orb]');
  if(o){S.orbSize=o.dataset.vsOrb;save();apply();
    wrap.querySelectorAll('[data-vs-orb]').forEach(function(b){b.classList.toggle('on',b===o);});return;}
  if(e.target.closest('[data-vs-owner]')){location.href='/owner';return;}
  if(e.target.closest('[data-vs-reset]')){
    try{Object.keys(localStorage).filter(function(k){return /layout|widget/i.test(k);}).forEach(function(k){localStorage.removeItem(k);});}catch(err){}
    S={captions:true,motion:true,clean24:true,voiceVol:80,orbSize:'normal'};save();
    if(window.__visionFlow)window.__visionFlow.openPage('settings');return;}
  var t=e.target.closest('[data-vs]');if(!t)return;
  var id=t.dataset.vs,on=t.getAttribute('aria-checked')!=='true';
  if(id==='help'){var vg=document.getElementById('vgToggle');if(vg&&helpOn()!==on)vg.click();}
  else if(id==='auto'){try{localStorage.setItem('vision_auto_helper_v1',JSON.stringify({auto:on}));}catch(err){}
    document.querySelectorAll('.vah-toggle').forEach(function(b){b.textContent=on?'AUTO HELPER: ON':'AUTO HELPER: OFF';});}
  else{S[id]=on;save();apply();}
  t.setAttribute('aria-checked',String(on));
 });
 wrap.addEventListener('input',function(e){
  if(e.target.matches('[data-vs-vol]')){S.voiceVol=+e.target.value;save();}
 });
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 if(slug!=='settings')return prev?prev(slug,p,slugs,PAGES):'';
 var pv=document.getElementById('pageView');if(pv)pv.dataset.design='settings-visual';
 setTimeout(wire,0);
 return page(p,slugs);
};
if(location.hash==='#page/settings'&&window.__visionFlow)window.__visionFlow.openPage('settings');
window.__visionSettings={state:function(){return Object.assign({},S,{help:helpOn(),auto:autoOn()});},apply:apply};
apply();
})();
