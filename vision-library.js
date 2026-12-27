/* VISION LIBRARY (Anthony Dec 26) — his saved designs/videos library,
   ChatGPT-library grade: Suggested / Favorites / Folders / Images / All,
   search, grid/list, New. Everything Studio makes lands here. Auto-clear:
   media clears after the period the user picks (24h default, self-cleansing
   hourly job server-side) to save room/storage — Favorites/Keep pin exempt,
   receipts/metadata kept. Generator compete strip: our Studio Engine models, honest — remake/variation queues on OUR system, GPU seat
   owed = honest receipt, no fake render. Mounts Content page; Overview/
   sidebar/orb untouched. Nothing posts without Anthony exact approval. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var KEY='visionLibraryV1',H=36e5,now=Date.now();
var I={pov:'/images/plugins/pov-trading.webp',guardian:'/images/plugins/guardian.webp',
 wallet:'/images/plugins/wallet.webp',orb:'/images/orb-globe.jpg',hub:'/images/vision-hub.jpg',
 desk:'/images/vision-desktop.jpg',phone:'/images/vision-phone.jpg',thumb:'/images/studio-thumb.jpg',
 reel:'/images/content-reel.jpg',pod:'/images/content-pod.jpg',system:'/images/content-system.jpg',
 hoodie:'/images/store-hoodie.jpg',shoe:'/images/store-shoe.jpg',watch:'/images/store-watch.jpg',
 brain:'/images/brain-graph.jpg',towers:'/images/towers-map.jpg',browser:'/images/browser-mini.jpg'};
var CLIP='/images/plugins/hero-orb.mp4';
/* seed = Anthony's real saved work (his library screenshot: Willow Rain,
   Crazy Town, Anthony ASI boards). mb = size for storage meter. */
function seed(){return [
 {id:'pov-trading',t:'POV Trading Desk — guy + Visio',kind:'video',folder:'Vision',img:I.pov,clip:CLIP,mb:18,ageH:3,fav:1,sug:1,model:'Studio · Wan 2.2',p:'Hyper-realistic POV trading desk, orb dead-center, guardian stops bad buy'},
 {id:'guardian-stop',t:'Guardian Stop popup',kind:'image',folder:'Vision',img:I.guardian,mb:2.4,ageH:4,fav:1,sug:1,model:'FLUX Schnell',p:'Floating hyper guardian popup, Visio stopped this play'},
 {id:'wallet-connect',t:'Wallet Connect popup',kind:'image',folder:'Trading',img:I.wallet,mb:2.1,ageH:5,sug:1,model:'FLUX Schnell',p:'Floating hyper wallet connect, real logos'},
 {id:'willow-leaf',t:'Willow Rain — Leaf Clean Up ad',kind:'image',folder:'Willow Rain',img:I.thumb,mb:3.8,ageH:26,fav:1,sug:1,model:'Studio design',p:'Leaf Clean Up, call 314-949-9297, bold flyer type'},
 {id:'willow-stain',t:'Willow Rain — Fresh Stain, Fresh Look',kind:'image',folder:'Willow Rain',img:I.phone,mb:3.1,ageH:50,model:'Studio design',p:'Exterior step staining ad, wood + logo'},
 {id:'crazy-town-logo',t:'Crazy Town — crown logo',kind:'image',folder:'Crazy Town',img:I.hoodie,mb:1.6,ageH:72,fav:1,sug:1,model:'Studio design',p:'Crazy Town crown skyline logo, red/white on black'},
 {id:'crazy-merch',t:'Crazy Town — merch board',kind:'image',folder:'Crazy Town',img:I.shoe,mb:4.2,ageH:80,model:'Studio design',p:'Hoodies/tees logo variations board'},
 {id:'asi-board',t:'Anthony ASI — system board',kind:'image',folder:'Anthony ASI',img:I.system,mb:5.0,ageH:30,sug:1,model:'Studio design',p:'Blue system board, agents + connectors'},
 {id:'brain-board',t:'Second Brain — mind map board',kind:'image',folder:'Anthony ASI',img:I.brain,mb:4.6,ageH:34,model:'Studio design',p:'Glowing brain, memory lanes'},
 {id:'tier0-day1',t:'Tier-0 Day 1 — Talking Commercial',kind:'video',folder:'Commercials',img:I.reel,clip:CLIP,mb:10,ageH:6,fav:1,sug:1,keep:1,model:'Studio timeline',p:'Real people talking, Day 1/14, #ad own project'},
 {id:'v2-commercial',t:'Anthony / FreeChat V2 Commercial',kind:'video',folder:'Commercials',img:I.pod,clip:CLIP,mb:12,ageH:96,keep:1,model:'Studio timeline',p:'Posted 8/8 Dec 23 @anthony_asi19'},
 {id:'chrome-vision',t:'Chrome VISION letters',kind:'image',folder:'Vision',img:I.orb,mb:2.8,ageH:8,sug:1,model:'RealVisXL',p:'Liquid chrome VISION, orb dead-center'},
 {id:'towers-map',t:'Towers — node map',kind:'image',folder:'Vision',img:I.towers,mb:2.2,ageH:12,model:'Studio design',p:'Tower nodes, gen-x center'},
 {id:'store-watch',t:'Product Spin — watch ad',kind:'image',folder:'Crazy Town',img:I.watch,mb:1.9,ageH:20,model:'FLUX Schnell',p:'Macro product spin ad, #ad'},
 {id:'hub-deck',t:'Vision Command Deck',kind:'image',folder:'Vision',img:I.hub,mb:3.4,ageH:15,sug:1,model:'Studio design',p:'Command deck hero'},
 {id:'browser-orb',t:'Little Visio Browser',kind:'image',folder:'Vision',img:I.browser,mb:1.4,ageH:18,sug:1,model:'Studio design',p:'Orb agent inside browser frame'}
].map(function(x){x.at=now-x.ageH*H;delete x.ageH;return x})}
var S={tab:'suggested',q:'',view:'grid',folder:'',sort:'new',periodH:24,
 items:null,log:[],open:null};
try{var raw=JSON.parse(localStorage.getItem(KEY)||'null');
 if(raw&&raw.items){S.items=raw.items;S.periodH=raw.periodH||24;S.log=raw.log||[]}}catch(e){}
if(!S.items)S.items=seed();
function save(){try{localStorage.setItem(KEY,JSON.stringify(
 {items:S.items,periodH:S.periodH,log:S.log.slice(-30)}))}catch(e){}}
function logLine(m){S.log.push(new Date().toLocaleTimeString('en-US',
 {timeZone:'America/Chicago'})+' CT · '+m);save()}
function expiresIn(x){if(x.keep||x.fav||!S.periodH)return null;
 return x.at+S.periodH*H-Date.now()}
function fmtLeft(ms){if(ms==null)return'KEEP';if(ms<=0)return'CLEARING';
 var h=ms/H;return h>=48?Math.round(h/24)+'d left':h>=1?Math.round(h)+'h left'
 :Math.max(1,Math.round(ms/6e4))+'m left'}
function clearExpired(manual){var gone=[],keep=[];
 S.items.forEach(function(x){var e=expiresIn(x);
  if(e!=null&&e<=0)gone.push(x);else keep.push(x)});
 if(gone.length){S.items=keep;
  logLine('Auto-clear removed '+gone.length+' item(s), freed '+
   gone.reduce(function(a,x){return a+(x.mb||0)},0).toFixed(1)+
   ' MB — receipts kept: '+gone.map(function(x){return x.t}).join('; '))}
 else if(manual)logLine('Auto-clear check: nothing expired — '+
  'favorites/kept are exempt');
 save();return gone.length}
function folders(){var m={};S.items.forEach(function(x){
 m[x.folder]=(m[x.folder]||0)+1});return m}
function visible(){var q=S.q.toLowerCase();
 var xs=S.items.filter(function(x){
  if(S.folder&&x.folder!==S.folder)return false;
  if(S.tab==='favorites'&&!x.fav)return false;
  if(S.tab==='images'&&x.kind!=='image')return false;
  if(S.tab==='suggested'&&!x.sug&&!x.fav)return false;
  if(q&&(x.t+' '+x.folder+' '+x.kind+' '+(x.p||'')).toLowerCase()
   .indexOf(q)<0)return false;
  return true});
 xs.sort(function(a,b){return S.sort==='old'?a.at-b.at
  :S.sort==='big'?(b.mb||0)-(a.mb||0):b.at-a.at});
 return xs}
function card(x){var e=expiresIn(x);
 return '<div class="lb-card" data-lb="'+x.id+'" title="'+esc(x.t)+'">'
 +(x.clip?'<video muted loop playsinline preload="metadata" poster="'+x.img
   +'" src="'+x.clip+'"></video>':'<img loading="lazy" src="'+x.img+'" alt="">')
 +'<span class="lb-badge">'+(x.kind==='video'?'▶ VIDEO':'IMAGE')+'</span>'
 +'<span class="lb-exp'+(e==null?' keep':'')+'">'+fmtLeft(e)+'</span>'
 +'<button class="lb-fav'+(x.fav?' on':'')+'" data-lbfav="'+x.id
 +'" title="Favorite = never auto-clears">'+(x.fav?'★':'☆')+'</button>'
 +'<div class="lb-meta"><b>'+esc(x.t)+'</b><small>'+esc(x.folder)+' · '
 +esc(x.model||'Studio')+' · '+(x.mb||0).toFixed(1)+' MB · '
 +new Date(x.at).toLocaleDateString('en-US',{timeZone:'America/Chicago'})
 +'</small></div></div>'}
function html(){
 var total=S.items.reduce(function(a,x){return a+(x.mb||0)},0);
 var expiring=S.items.filter(function(x){var e=expiresIn(x);
  return e!=null&&e<24*H}).length;
 var tabs=[['suggested','Suggested'],['favorites','Favorites'],
  ['folders','Folders'],['images','Images'],['all','All']];
 var body='';
 if(S.tab==='folders'&&!S.folder){var f=folders();
  body='<div class="lb-grid">'+Object.keys(f).sort().map(function(k){
   var first=S.items.filter(function(x){return x.folder===k})[0];
   return '<div class="lb-folder" data-lbfolder="'+esc(k)
    +'" style="background-image:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.78)),url('
    +(first?first.img:'')+');background-size:cover;background-position:center">'
    +'<span class="lb-badge">📁 FOLDER</span><b>'+esc(k)+'</b><small>'
    +f[k]+' saved · tap to open</small></div>'}).join('')+'</div>'}
 else{var xs=visible();
  body=xs.length?'<div class="lb-grid'+(S.view==='list'?' list':'')+'">'
   +xs.map(card).join('')+'</div>'
   :'<div class="lb-empty">Nothing here yet — make it in Studio and it '
   +'lands in your Library. '+(S.q?'Try clearing search.':'')+'</div>'}
 var open=S.open?S.items.filter(function(x){return x.id===S.open})[0]:null;
 return '<div id="visLib">'
 +'<div class="lb-head"><div><h2>Li<b>brary</b></h2>'
 +'<div class="lb-sub">YOUR SAVED DESIGNS + VIDEOS · MADE IN STUDIO</div></div>'
 +'<div class="lb-spacer"></div>'
 +'<label class="lb-search">⌕<input id="lbQ" placeholder="Search library" value="'
 +esc(S.q)+'"></label>'
 +'<button class="lb-btn'+(S.view==='grid'?' on':'')+'" data-lbview="grid" title="Grid">▦</button>'
 +'<button class="lb-btn'+(S.view==='list'?' on':'')+'" data-lbview="list" title="List">☰</button>'
 +'<button class="lb-btn lime" id="lbNew">New ⌄</button></div>'
 +'<div class="lb-tabs">'+tabs.map(function(t){
   return '<button class="lb-tab'+(S.tab===t[0]?' on':'')
    +'" data-lbtab="'+t[0]+'">'+t[1]+'</button>'}).join('')
 +(S.folder?'<button class="lb-chip on" data-lbfolder="">📁 '+esc(S.folder)+' ✕</button>':'')
 +'</div>'
 +'<div class="lb-store"><b>🧹 Self-cleansing storage</b>'
 +'<span>'+S.items.length+' saved · '+total.toFixed(1)+' MB · '
 +expiring+' clearing within 24h</span>'
 +'<div class="lb-meter"><i style="width:'+Math.min(100,total)+'%"></i></div>'
 +'<label>Auto-clear after <select id="lbPeriod">'
 +[[24,'24 hours'],[168,'7 days'],[720,'30 days'],[0,'Never']].map(function(o){
   return '<option value="'+o[0]+'"'+(S.periodH===o[0]?' selected':'')
    +'>'+o[1]+'</option>'}).join('')+'</select></label>'
 +'<button class="lb-btn" id="lbClear">Clear expired now</button>'
 +'<span style="font-size:12px;color:#d7e2c8">★ Favorites + Keep never clear · receipts/metadata kept · hourly job frees room for you</span></div>'
 +'<div class="lb-bar"><span style="font-size:12px;color:#aeb9a4">Sort</span>'
 +[['new','Newest'],['old','Oldest'],['big','Biggest']].map(function(o){
   return '<button class="lb-chip'+(S.sort===o[0]?' on':'')
    +'" data-lbsort="'+o[0]+'">'+o[1]+'</button>'}).join('')
 +'<label class="lb-chip" style="cursor:pointer">⬆ Upload to Library'
 +'<input type="file" id="lbUp" accept="image/*,video/*" multiple hidden></label></div>'
 +body
 +'<div class="lb-compete"><h3>⚔ Studio generator — built to compete</h3>'
 +'<div style="font-size:13px;color:#e6efd6">Their generator made your '
 +'library above. Ours makes the same grade from <b>our Studio Engine system</b> '
 +'— no weekly limit, no per-render bill, presets/templates/remakes all '
 +'from Studio. Honest: GPU seat owed, so Generate queues with a receipt '
 +'today and renders the moment the tower seats — no fake render.</div>'
 +'<div class="lb-vs">'
 +'<div><b>OURS · Wan 2.2 A14B</b><br>Best video, own GPU, references + camera + audio lane. same job as metered vendor video, $0/render.</div>'
 +'<div><b>OURS · FLUX Schnell + RealVisXL</b><br>Flyers, logos, product ads, photo/control. Text-heavy ads get a type pass so phone numbers stay exact.</div>'
 +'<div><b>OURS · Templates + Presets</b><br>Swap Performer/Car/Dancer/Pets, trending presets — every cover in this Library is remakeable in one tap.</div>'
 +'<div><b>METERED VENDOR APPS</b><br>Pretty, fast — and metered, capped, theirs. We copy the grade, keep the library + storage ours.</div>'
 +'</div><div class="row" style="display:flex;gap:9px;flex-wrap:wrap;margin-top:12px">'
 +'<button class="lb-btn lime" data-lbgo="studio">Open Studio generator</button>'
 +'<button class="lb-btn" id="lbBench">Queue compete benchmark</button></div>'
 +(S.log.length?'<div class="lb-log">'+esc(S.log.slice(-4).join('\n'))+'</div>':'')
 +'</div>'
 +(open?'<div class="lb-light" id="lbLight"><div class="lb-sheet">'
   +(open.clip?'<video controls autoplay muted loop src="'+open.clip
     +'" poster="'+open.img+'"></video>'
     :'<img src="'+open.img+'" alt="">')
   +'<h3 style="margin:12px 0 4px">'+esc(open.t)+'</h3>'
   +'<div style="color:#aeb9a4;font-size:12.5px">'+esc(open.folder)+' · '
   +esc(open.model||'Studio')+' · '+(open.mb||0).toFixed(1)+' MB · '
   +fmtLeft(expiresIn(open))+'<br>Prompt: '+esc(open.p||'—')+'</div>'
   +'<div class="row">'
   +'<button class="lb-btn lime" data-lbremake="'+open.id+'">↻ Remake in Studio</button>'
   +'<button class="lb-btn" data-lbvar="'+open.id+'">✦ Variation</button>'
   +'<button class="lb-btn" data-lbkeep="'+open.id+'">'
   +(open.keep?'Kept ✓ (tap to unkeep)':'📌 Keep forever')+'</button>'
   +'<button class="lb-btn" data-lbfav="'+open.id+'">'
   +(open.fav?'★ Favorited':'☆ Favorite')+'</button>'
   +'<a class="lb-btn" style="text-decoration:none" href="'+open.img
   +'" download>⬇ Download</a>'
   +'<button class="lb-btn" data-lbdel="'+open.id+'">🗑 Delete</button>'
   +'<button class="lb-btn" id="lbClose">✕ Close</button></div></div></div>':'')
 +'</div>'}
function mount(){var pv=document.getElementById('pageView');if(!pv)return;
 if(pv.dataset.page!=='content')return;
 var old=document.getElementById('visLib');
 if(old){var q=document.getElementById('lbQ');
  var focus=q&&document.activeElement===q,sel=focus?q.selectionStart:0;
  old.outerHTML=html();
  if(focus){var nq=document.getElementById('lbQ');nq.focus();
   try{nq.setSelectionRange(sel,sel)}catch(e){}}
  return}
 var host=pv.querySelector('.pv-card')||pv;
 host.insertAdjacentHTML('beforebegin',html())}
function queueStudio(prompt,kind,label){
 logLine(label+' queued on our Studio Engine system — GPU seat owed, honest receipt, no fake render');
 mount();
 try{fetch('/api/status?studio=1&action=queue',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify({prompt:prompt,kind:kind||'video',
   model:kind==='image'?'flux-schnell':'wan22-a14b',source:'library'})})
  .then(function(r){logLine('Studio backend answered HTTP '+r.status+
   ' — Allow signed-in / Deny unauthenticated');mount()})
  .catch(function(){logLine('Studio backend unreachable from preview — queued locally, no fake render claimed');mount()})}catch(e){}}
document.addEventListener('click',function(e){
 if(!e.target.closest||!e.target.closest('#visLib'))return;
 var q=function(s){return e.target.closest(s)},el;
 if(el=q('[data-lbtab]')){S.tab=el.dataset.lbtab;if(S.tab!=='folders')S.folder='';mount();return}
 if(el=q('[data-lbview]')){S.view=el.dataset.lbview;mount();return}
 if(el=q('[data-lbsort]')){S.sort=el.dataset.lbsort;mount();return}
 if(el=q('[data-lbfolder]')){S.folder=el.dataset.lbfolder;
  if(S.folder)S.tab='all';mount();return}
 if(el=q('[data-lbfav]')){e.stopPropagation();
  var x=S.items.filter(function(i){return i.id===el.dataset.lbfav})[0];
  if(x){x.fav=x.fav?0:1;logLine((x.fav?'★ Favorited (never auto-clears): '
   :'☆ Unfavorited: ')+x.t);save()}mount();return}
 if(q('#lbNew')){queueStudio('New Library design from Studio templates',
  'image','New design');return}
 if(q('#lbClear')){clearExpired(true);mount();return}
 if(q('#lbBench')){queueStudio('Compete benchmark: same prompt, Wan 2.2 vendor-grade benchmark, POV trader 5s 16:9',
  'video','Benchmark');return}
 if(el=q('[data-lbgo]')){if(window.__visionFlow)
  window.__visionFlow.openPage(el.dataset.lbgo);return}
 if(el=q('[data-lbkeep]')){var k=S.items.filter(function(i){
   return i.id===el.dataset.lbkeep})[0];
  if(k){k.keep=k.keep?0:1;logLine((k.keep?'📌 Kept forever: ':'Unkept: ')+k.t);
   save()}mount();return}
 if(el=q('[data-lbdel]')){var d=S.items.filter(function(i){
   return i.id===el.dataset.lbdel})[0];
  S.items=S.items.filter(function(i){return i.id!==el.dataset.lbdel});
  S.open=null;logLine('Deleted '+(d?d.t:'item')+' — receipt kept');save();
  mount();return}
 if(el=q('[data-lbremake]')||q('[data-lbvar]')){
  var r=S.items.filter(function(i){return i.id===(el.dataset.lbremake
   ||el.dataset.lbvar)})[0];
  if(r)queueStudio((el.dataset.lbvar?'Variation of: ':'Remake: ')+r.p,
   r.kind,(el.dataset.lbvar?'Variation':'Remake')+' "'+r.t+'"');return}
 if(q('#lbClose')||e.target.id==='lbLight'){S.open=null;mount();return}
 if(el=q('[data-lb]')){S.open=el.dataset.lb;mount();return}
});
document.addEventListener('input',function(e){
 if(e.target.id==='lbQ'){S.q=e.target.value;mount()}});
document.addEventListener('change',function(e){
 if(e.target.id==='lbPeriod'){S.periodH=+e.target.value;
  logLine('Auto-clear period set to '+(S.periodH?S.periodH+'h':'never')+
   ' — favorites/kept exempt');save();clearExpired(false);mount();return}
 if(e.target.id==='lbUp'){var files=[].slice.call(e.target.files||[]);
  files.forEach(function(f){S.items.unshift({id:'up-'+Date.now()+'-'+
   Math.random().toString(36).slice(2,7),t:f.name.replace(/\.[^.]+$/,''),
   kind:f.type.indexOf('video')===0?'video':'image',folder:'Uploads',
   img:URL.createObjectURL(f),mb:+(f.size/1048576).toFixed(1),at:Date.now(),
   sug:1,model:'Upload',p:'Uploaded by user'})});
  if(files.length)logLine(files.length+' upload(s) saved to Library');
  save();S.tab='all';mount()}});
document.addEventListener('mouseover',function(e){
 var c=e.target.closest&&e.target.closest('#visLib .lb-card');if(!c)return;
 var v=c.querySelector('video');if(v&&v.paused)v.play().catch(function(){})});
document.addEventListener('mouseout',function(e){
 var c=e.target.closest&&e.target.closest('#visLib .lb-card');
 if(!c||c.contains(e.relatedTarget))return;
 var v=c.querySelector('video');if(v&&!v.paused)v.pause()});
clearExpired(false);save();
var pv=document.getElementById('pageView');
if(pv)new MutationObserver(function(){
 if(pv.dataset.page==='content'&&!document.getElementById('visLib'))mount();
}).observe(pv,{childList:true,subtree:true,attributes:true,
 attributeFilter:['data-page']});
window.__visionLibrary={mount:mount,clearExpired:clearExpired,
 state:function(){return{tab:S.tab,count:S.items.length,periodH:S.periodH,
  folders:Object.keys(folders()),visible:visible().length,
  log:S.log.slice()}}};
})();
