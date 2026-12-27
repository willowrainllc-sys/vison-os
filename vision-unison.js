/* Vision Visio Unison + pump.fun money-video pipeline + starter setup.
   Honest: generator/GPU/wallet seats labeled; no profit promises, no wash,
   publish gate = Anthony exact approval. Keys/seeds never asked/stored. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var now=function(){return new Date().toLocaleTimeString('en-US',{hour12:false})};
var store={get:function(k,d){try{var v=localStorage.getItem('vu_'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set:function(k,v){try{localStorage.setItem('vu_'+k,JSON.stringify(v))}catch(e){}}};

/* ---------- 1) Visio unison bus ---------- */
var ORBS=[
 {id:'vision',name:'Visio',role:'orb agent · main handler / president',c:'#8b3dff'},
 {id:'asi',name:'Anthony ASI',role:'big three',c:'#22d3ee'},
 {id:'anthony',name:'Anthony Uncensored',role:'big three',c:'#ff2ea6'},
 {id:'freechat',name:'FreeChat Uncensored',role:'big three',c:'#14e0c8'},
 {id:'ledger',name:'Ledger',role:'trading scout',c:'#d8ff3d'},
 {id:'reelforge',name:'ReelForge',role:'video builder',c:'#ffb020'},
 {id:'forge',name:'Forge',role:'code',c:'#ff7a18'},
 {id:'selena',name:'Selena',role:'manager / oversight',c:'#6d28ff'}];
var busLog=store.get('bus',[]);
function bus(from,to,msg){
 var e={t:now(),from:from,to:to,msg:msg};busLog.unshift(e);busLog=busLog.slice(0,40);store.set('bus',busLog);
 [from,to].forEach(function(id){var d=$('[data-vu-orb="'+id+'"] .vu-dot');if(d){d.classList.remove('pulse');void d.offsetWidth;d.classList.add('pulse')}});
 var el=$('#vu-bus-log');if(el)el.textContent=busLog.map(function(x){return x.t+' '+x.from+' → '+x.to+': '+x.msg}).join('\n');
 try{document.dispatchEvent(new CustomEvent('vision:orb-bus',{detail:e}))}catch(err){}
 return e;
}
/* handoff chain used by money-video pipeline */
function handoffChain(coin){
 bus('ledger','vision','pump.fun mover spotted: '+coin+' — score + rug check queued');
 bus('vision','reelforge','build money-video for '+coin+' in Studio');
 bus('reelforge','asi','script + captions draft for '+coin);
 bus('asi','freechat','hook variants + comment prompt');
 bus('freechat','vision','draft back — publish gate: Anthony exact approval');
 bus('vision','selena','receipt logged, nothing posted');
}

/* ---------- 4) Wallet + connector catalog ---------- */
var WALLETS=[
 ['phantom','Phantom','Solana'],['solflare','Solflare','Solana'],['metamask','MetaMask','EVM'],
 ['coinbase','Coinbase Wallet','EVM'],['xverse','Xverse','Bitcoin'],['leather','Leather','Bitcoin'],
 ['unisat','UniSat','Bitcoin'],['cashapp','Cash App','$cashtag / BTC'],['trust','Trust Wallet','multi'],
 ['rainbow','Rainbow','EVM'],['walletconnect','WalletConnect','QR · seat owed'],['bank','Bank wallet','Plaid / Stripe · seat owed']];
var STARTER=[
 ['google','Google sign-in','identity'],['github','GitHub sign-in','willow / your account'],
 ['phone','Firebase phone code','6-digit SMS'],['phantom','Phantom wallet','Solana / pump.fun'],
 ['cashapp','Cash App','$cashtag payout'],['bank','Bank (Plaid/Stripe)','payouts · seat owed'],
 ['youtube','YouTube','post shorts'],['tiktok','TikTok','post shorts'],
 ['instagram','Instagram','reels'],['facebook','Facebook','reels']];
var setupDone=store.get('setup',{});
var LOGO={google:'google.com',github:'github.com',phone:'firebase.google.com',phantom:'phantom.app',solflare:'solflare.com',metamask:'metamask.io',coinbase:'coinbase.com',xverse:'xverse.app',leather:'leather.io',unisat:'unisat.io',cashapp:'cash.app',trust:'trustwallet.com',rainbow:'rainbow.me',walletconnect:'walletconnect.com',bank:'stripe.com',youtube:'youtube.com',tiktok:'tiktok.com',instagram:'instagram.com',facebook:'facebook.com'};
function logo(id,name){var d=LOGO[id];var ini=esc((name||'?').trim().charAt(0).toUpperCase());
 return d?'<img class="vu-logo" alt="'+esc(name)+' logo" loading="lazy" src="https://www.google.com/s2/favicons?domain='+d+'&sz=64" onerror="this.outerHTML=\'<span class=&quot;vu-logo vu-logo-fb&quot; aria-hidden=&quot;true&quot;>'+ini+'</span>\'">'
 :'<span class="vu-logo vu-logo-fb" aria-hidden="true">'+ini+'</span>'}
function pageKind(){var h=(location.hash||'').toLowerCase();
 if(/trad/.test(h))return'trading';if(/studio|content/.test(h))return'studio';
 if(/browser/.test(h))return'browser';if(/news/.test(h))return'news';return'deck'}
function tailored(){var p=pageKind();
 var order={trading:['phantom','cashapp','bank','google','github','phone'],
  studio:['youtube','tiktok','instagram','facebook','google','github'],
  browser:['google','github','phone'],news:['google','phone'],
  deck:['google','github','phone','phantom','cashapp','youtube']}[p];
 return order.map(function(id){return STARTER.find(function(s){return s[0]===id})}).filter(Boolean)}

/* ---------- 2) Money-video pipeline ---------- */
var queue=store.get('queue',[]);
var GENERATORS=[
 {id:'comfyui',name:'Studio Engine on tower (gen-x/Lenovo)',state:'BLOCKED — GPU/checkpoint not verified; seat steps in report'},
 {id:'nvidia',name:'NVIDIA tower GPU (free 12h lane)',state:'SEAT OWED — account/session + endpoint not seated; no fake render'},
 {id:'local',name:'Local Studio timeline render',state:'READY — captions/timeline prep, export via render queue'}];
function queueVideo(coin){
 coin=(coin||'').trim()||'top pump.fun mover';
 var job={id:'mv-'+Date.now().toString(36),coin:coin,t:now(),stage:'script',
  script:'Hook: "Chatbots talk. Auto agents work." Show '+coin+' live chart, Ledger BLOCK/WATCH score, Visio guardian moment. CTA: comment name ideas.',
  captions:'#ad · my own project · paper only · no coin of ours exists · not financial advice · creator fees disclosed if any',
  generator:'studio-engine+gpu queue → local fallback',publish:'GATE: Anthony exact media+caption+account+time approval — nothing posts itself'};
 queue.unshift(job);queue=queue.slice(0,20);store.set('queue',queue);handoffChain(coin);renderQueue();return job;
}
function renderQueue(){var el=$('#vu-queue');if(!el)return;
 el.innerHTML=queue.length?queue.map(function(j){
  return '<div class="vu-row"><span><b>'+esc(j.coin)+'</b> <span class="vu-sub">'+esc(j.id)+' · '+esc(j.t)+' · stage '+esc(j.stage)+'</span><br><span class="vu-sub">'+esc(j.script)+'</span><br><span class="vu-sub">'+esc(j.captions)+'</span></span><span class="vu-chip block">publish gate</span></div>'}).join('')
 :'<div class="vu-sub">No jobs yet. Queue one from a trending pump.fun coin.</div>'}

/* ---------- UI ---------- */
function closeDrawer(d){if(d)d.remove();if(!document.querySelector('.vu-modal'))document.body.classList.remove('vu-open')}
function drawer(id,title,body){
 var old=$('#'+id);if(old){closeDrawer(old);return null}
 document.querySelectorAll('.vu-drawer').forEach(function(d){d.remove()});
 var d=document.createElement('div');d.className='vu-drawer vu-float';d.id=id;
 d.innerHTML='<div class="vu-dhead" title="Drag to move"><span class="vu-grip" aria-hidden="true">⠿</span><h3>'+title+'</h3>'
  +'<button type="button" class="vu-win" data-vu-min aria-label="Minimize panel" title="Minimize">–</button>'
  +'<button type="button" class="vu-win" data-vu-close aria-label="Close panel" title="Close">✕</button></div>'
  +'<div class="vu-dbody">'+body+'</div>';
 d.setAttribute('role','dialog');d.setAttribute('aria-label',title.replace(/<[^>]+>/g,''));
 document.body.appendChild(d);document.body.classList.add('vu-open');
 var pos=store.get('drawerPos',null);
 if(pos&&typeof pos.x==='number'){d.style.left=Math.max(4,Math.min(pos.x,innerWidth-80))+'px';d.style.top=Math.max(4,Math.min(pos.y,innerHeight-60))+'px';d.style.right='auto';d.style.bottom='auto'}
 d.querySelector('[data-vu-close]').onclick=function(){closeDrawer(d)};
 var minBtn=d.querySelector('[data-vu-min]');
 minBtn.onclick=function(){var m=d.classList.toggle('vu-min');minBtn.textContent=m?'▢':'–';minBtn.title=m?'Restore':'Minimize';minBtn.setAttribute('aria-label',m?'Restore panel':'Minimize panel')};
 var head=d.querySelector('.vu-dhead'),drag=null;
 head.addEventListener('pointerdown',function(e){
  if(e.target.closest('.vu-win'))return;
  var r=d.getBoundingClientRect();
  d.style.left=r.left+'px';d.style.top=r.top+'px';d.style.right='auto';d.style.bottom='auto';
  drag={dx:e.clientX-r.left,dy:e.clientY-r.top};head.setPointerCapture(e.pointerId);d.classList.add('vu-dragging')});
 head.addEventListener('pointermove',function(e){
  if(!drag)return;
  var x=Math.max(4,Math.min(e.clientX-drag.dx,innerWidth-80));
  var y=Math.max(4,Math.min(e.clientY-drag.dy,innerHeight-48));
  d.style.left=x+'px';d.style.top=y+'px'});
 function endDrag(){if(!drag)return;drag=null;d.classList.remove('vu-dragging');
  var r=d.getBoundingClientRect();store.set('drawerPos',{x:Math.round(r.left),y:Math.round(r.top)})}
 head.addEventListener('pointerup',endDrag);head.addEventListener('pointercancel',endDrag);
 head.addEventListener('dblclick',function(e){if(!e.target.closest('.vu-win'))minBtn.click()});
 return d;
}
function openUnison(){
 var d=drawer('vu-unison','◎ Visio Unison — all orbs, one bus',
  '<div class="vu-sub">Visio commands, big three + Ledger/ReelForge/Forge answer in unison. Every handoff visible here.</div>'+
  ORBS.map(function(o){return '<div class="vu-row" data-vu-orb="'+o.id+'"><span class="vu-orb"><span class="vu-dot" style="--c:'+o.c+'"></span><b>'+o.name+'</b> <span class="vu-sub">'+o.role+'</span></span><span class="vu-chip">on bus</span></div>'}).join('')+
  '<h4>Handoff log</h4><div class="vu-log" id="vu-bus-log">'+esc(busLog.map(function(x){return x.t+' '+x.from+' → '+x.to+': '+x.msg}).join('\n')||'No handoffs yet.')+'</div>'+
  '<p><button class="vu-btn" id="vu-test-bus">▶ Test unison handoff</button></p>');
 if(!d)return;
 $('#vu-test-bus').onclick=function(){handoffChain('TEST coin')};
}
function openPipeline(){
 var d=drawer('vu-pipe','🎬 Pump.fun Money-Video Pipeline',
  '<div class="vu-sub">Trending coin → Ledger score → script → Studio timeline → generator queue → captions → publish gate. Creator-fee money only, disclosed. No profit promises, no wash/fake volume.</div>'+
  '<input class="vu-input" id="vu-coin" placeholder="Coin name/ticker (e.g. $FRIED) or leave blank = top mover">'+
  '<button class="vu-btn" id="vu-queue-btn">Queue money-video (Visio + orbs build it)</button>'+
  '<h4>Generators on towers</h4>'+GENERATORS.map(function(g){
    return '<div class="vu-row"><span><b>'+g.name+'</b><br><span class="vu-sub">'+g.state+'</span></span><span class="vu-chip '+(g.id==='local'?'':'block')+'">'+(g.id==='local'?'ready':'seat owed')+'</span></div>'}).join('')+
  '<h4>Queue</h4><div id="vu-queue"></div>');
 if(!d)return;renderQueue();
 $('#vu-queue-btn').onclick=function(){queueVideo($('#vu-coin').value);openUnisonRefresh()};
 function openUnisonRefresh(){/* keep pipeline open; log already stored */}
}
function connectorRows(list){
 return list.map(function(s){
  var done=setupDone[s[0]];
  return '<div class="vu-row"><span class="vu-who">'+logo(s[0],s[1])+'<span><b>'+s[1]+'</b><br><span class="vu-sub">'+s[2]+'</span></span></span>'+
  '<button class="vu-btn" data-vu-setup="'+s[0]+'">'+(done?'✓ set up':'Set up')+'</button></div>'}).join('');
}
function wireSetup(root){
 root.querySelectorAll('[data-vu-setup]').forEach(function(b){b.onclick=function(){
  var id=b.getAttribute('data-vu-setup');
  /* honest: marks intent + routes to existing connect surfaces; never asks keys/seeds */
  setupDone[id]={t:now(),page:pageKind()};store.set('setup',setupDone);if(b.classList.contains('vu-wallet'))b.classList.add('done');else b.textContent='✓ set up';
  bus('vision','selena','starter setup started: '+id+' ('+pageKind()+' page, per-user vault)');
  if(id==='phantom'||id==='cashapp'||id==='bank'){location.hash='#page/trading'}
 }});
}
function openSetup(first){
 var p=pageKind();
 var body='<p class="vu-lede">Tailored for the <b>'+p+'</b> page. Connect only what you want — your accounts, your vault, separate sessions. Keys/seeds never asked.</p>'+
  '<h4>Starter connectors</h4>'+connectorRows(tailored())+
  '<h4>All wallets</h4><div class="vu-grid">'+WALLETS.map(function(w){
    return '<button class="vu-btn vu-wallet'+(setupDone[w[0]]?' done':'')+'" data-vu-setup="'+w[0]+'">'+logo(w[0],w[1])+'<span class="vu-tx"><b>'+w[1]+'</b><span class="vu-sub">'+w[2]+'</span></span></button>'}).join('')+'</div>'+
  '<div class="vu-actions"><button class="vu-btn" id="vu-setup-done">Done</button><button class="vu-btn" id="vu-setup-later">Skip / later</button></div>';
 if(first){
  var m=document.createElement('div');m.className='vu-modal';m.id='vu-first';
  m.innerHTML='<div class="vu-card" role="dialog" aria-label="Set up Vision your way"><div class="vu-head"><span class="vu-head-orb" aria-hidden="true"></span><h2>Set up Vision your way</h2><button class="vu-x" id="vu-setup-x" aria-label="Close setup">✕</button></div>'+body+'</div>';
  document.body.appendChild(m);document.body.classList.add('vu-open');wireSetup(m);
  $('#vu-setup-done').onclick=closeFirst;$('#vu-setup-later').onclick=closeFirst;$('#vu-setup-x').onclick=closeFirst;
  m.addEventListener('click',function(e){if(e.target===m)closeFirst()});
  function closeFirst(){store.set('seen_'+p,true);store.set('seen_global',true);try{localStorage.setItem('vision_popups_cleared','1')}catch(e){}document.body.classList.remove('vu-open');m.remove()}
 }else{
  var d=drawer('vu-setup','⚙ Starter Setup — connectors & wallets',body);if(!d)return;wireSetup(d);
  $('#vu-setup-done').onclick=function(){document.body.classList.remove('vu-open');d.remove()};
  $('#vu-setup-later').onclick=function(){store.set('seen_'+p,true);store.set('seen_global',true);try{localStorage.setItem('vision_popups_cleared','1')}catch(e){}document.body.classList.remove('vu-open');d.remove()};
 }
}
function mount(){
 if($('#vu-bar'))return;
 var bar=document.createElement('div');bar.className='vu-bar';bar.id='vu-bar';
 bar.innerHTML='<button id="vu-b-unison">◎ Unison</button><button id="vu-b-pipe">🎬 Money Video</button><button id="vu-b-setup">⚙ Setup</button><button id="vu-b-hide" aria-label="Minimize unison bar" title="Minimize">–</button>';
 document.body.appendChild(bar);
 var fab=document.createElement('button');fab.id='vu-fab';fab.type='button';fab.textContent='◎';
 fab.title='Show Unison panel';fab.setAttribute('aria-label','Show Unison panel');document.body.appendChild(fab);
 function setBar(hidden){bar.classList.toggle('vu-hidden',hidden);fab.classList.toggle('vu-show',hidden);store.set('barHidden',hidden)}
 fab.onclick=function(){setBar(false)};
 $('#vu-b-hide').onclick=function(){document.querySelectorAll('.vu-drawer').forEach(function(d){closeDrawer(d)});setBar(true)};
 if(store.get('barHidden',false))setBar(true);
 $('#vu-b-unison').onclick=openUnison;$('#vu-b-pipe').onclick=openPipeline;
 $('#vu-b-setup').onclick=function(){openSetup(false)};
 /* first-visit popup per page kind, once */
 function autoSetup(){
   /* Anthony: broken popups cleared — dismiss once = never auto again,
      never stack with Allow-Help, never over Browser */
   try{if(localStorage.getItem('vision_popups_cleared')==='1')return}catch(e){}
   if(store.get('seen_global',false))return;
   var anySeen=false;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
     if(k&&k.indexOf('vu_seen_')===0){anySeen=true;break}}}catch(e){}
   if(anySeen){store.set('seen_global',true);return}
   var vg=document.getElementById('vgPopup');
   if(pageKind()==='browser'||document.querySelector('#browserPop.open'))return;
   if(vg&&!vg.hidden)return;
   if(!$('#vu-first'))openSetup(true)}
 setTimeout(autoSetup,900);
 addEventListener('hashchange',function(){setTimeout(autoSetup,700)});
 addEventListener('keydown',function(e){if(e.key!=='Escape')return;
   var m=document.getElementById('vu-first');
   if(m){store.set('seen_global',true);try{localStorage.setItem('vision_popups_cleared','1')}catch(x){}
     document.body.classList.remove('vu-open');m.remove()}});
}
window.VISION_UNISON={orbs:ORBS,bus:bus,handoffChain:handoffChain,queueVideo:queueVideo,
 queue:function(){return queue},wallets:WALLETS,starter:STARTER,tailored:tailored,
 openSetup:openSetup,openUnison:openUnison,openPipeline:openPipeline,closeDrawer:function(){document.querySelectorAll('.vu-drawer').forEach(function(d){closeDrawer(d)})},generators:GENERATORS,
 setupDone:function(){return setupDone}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
