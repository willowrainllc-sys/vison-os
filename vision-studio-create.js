/* VISION STUDIO CREATE DECK (Anthony Dec 26) — bad-ass video Studio, Vision style.
   Real image/video cards: make / edit / upscale / ads / camera / restore /
   relight / background / animate. Hyper floating glass, our colors.
   Clicking a card really arms the tool: prompt template + preview-monitor
   filter/overlay + aspect. Generate queues through the same own-system
   backend as Flow (POST /api/status?studio=1&action=queue — Visio own-host
   expands, Studio Engine gateway renders; GPU not seated = honest receipt,
   NOT STUDIO ENGINE, no commercial fallback, no fake render).
   Additive Studio-slug mount; Overview/sidebar/orb/editor untouched.
   Nothing posts — publish gate + Anthony exact approval stand. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>\"']/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var KEY='visionStudioKreaV1';
var IMG={pov:'/images/plugins/pov-trading.webp',guardian:'/images/plugins/guardian.webp',
 wallet:'/images/plugins/wallet.webp',orb:'/images/orb-globe.jpg',hub:'/images/vision-hub.jpg',
 desk:'/images/vision-desktop.jpg',phone:'/images/vision-phone.jpg',thumb:'/images/studio-thumb.jpg',
 reel:'/images/content-reel.jpg',pod:'/images/content-pod.jpg',system:'/images/content-system.jpg',
 hoodie:'/images/store-hoodie.jpg',shoe:'/images/store-shoe.jpg',watch:'/images/store-watch.jpg',
 brain:'/images/brain-graph.jpg',towers:'/images/towers-map.jpg',browser:'/images/browser-mini.jpg'};
var CLIP='/images/plugins/hero-orb.mp4';
/* tool cards — real covers from Anthony's own hyper plates + site art */
var TOOLS=[
 {id:'make-video',cat:'video',t:'Make videos',s:'Bring an idea to life — text, frames or ingredients',img:IMG.pov,clip:1,badge:'LIVE CLIP',live:1,wide:1,kind:'video',aspect:'9:16',fx:'saturate(1.25) contrast(1.08)',cap:'MAKE VIDEO · VISIO BUILDS',p:'@Visio at the trading desk, hyper-realistic POV, guy asks for a mover, agents scan, guardian stops the bad buy, clean glass popups'},
 {id:'make-image',cat:'image',t:'Make images',s:'Hyper-real plates, posters and end cards',img:IMG.guardian,badge:'NEW',kind:'image',aspect:'9:16',fx:'saturate(1.35) contrast(1.12)',cap:'MAKE IMAGE · HYPER PLATE',p:'Hyper-realistic floating glass popup, Visio orb dead-center, purple magenta cyan nebula, premium depth, no flat UI'},
 {id:'edit-video',cat:'video',t:'Edit videos',s:'Change what happens — recut, extend, restyle',img:IMG.reel,clip:1,badge:'LIVE CLIP',live:1,kind:'video',aspect:'16:9',fx:'contrast(1.14) saturate(1.2)',cap:'EDIT VIDEO · RECUT',p:'Recut this clip landscape, guy talks, Visio talks back female, actual Vision popups large, real system doing real work'},
 {id:'edit-image',cat:'image',t:'Edit images',s:'A new take on your work — open eyes, recolor, fix text',img:IMG.wallet,badge:'NEW',kind:'image',aspect:'1:1',fx:'hue-rotate(-12deg) saturate(1.45) contrast(1.1)',cap:'EDIT IMAGE · NEW TAKE',p:'Edit this plate: brighter chrome letters, cleaner glass, wallet logos crisp, keep the orb dead-center still'},
 {id:'upscale',cat:'image',t:'Upscale image',s:'More detail. More pixels. Poster-clean',img:IMG.hub,kind:'image',aspect:'16:9',fx:'contrast(1.22) saturate(1.18) brightness(1.06)',cap:'UPSCALE · MORE DETAIL',p:'Upscale to poster-clean detail, sharpen chrome and glass edges, keep colors exact'},
 {id:'camera',cat:'motion',t:'Camera Control',s:'Pans, zooms, and orbits around your subject',img:IMG.desk,clip:1,badge:'LIVE CLIP',live:1,kind:'video',aspect:'16:9',fx:'saturate(1.15)',cap:'CAMERA · ORBIT PUSH-IN',p:'Slow orbit push-in on the Visio orb, task-orb flies to the chart only, depth parallax, premium lens'},
 {id:'background',cat:'image',t:'Change the background',s:'Move a subject somewhere new',img:IMG.phone,kind:'image',aspect:'9:16',fx:'saturate(1.3) hue-rotate(14deg)',cap:'BACKGROUND · NEW PLACE',p:'Same subject, new place: neon city trading floor at night, purple cyan glow, keep subject locked'},
 {id:'relight',cat:'image',t:'Relight an image',s:'Golden hour, studio, or neon',img:IMG.orb,kind:'image',aspect:'1:1',fx:'brightness(1.16) saturate(1.5) contrast(1.06)',cap:'RELIGHT · NEON STUDIO',p:'Relight neon studio: magenta rim left, cyan rim right, gold key light, orb glow unchanged'},
 {id:'restore',cat:'image',t:'Restore an old photo',s:'Repair, sharpen, and colorize',img:IMG.brain,kind:'image',aspect:'1:1',fx:'sepia(.18) saturate(1.35) contrast(1.16) brightness(1.08)',cap:'RESTORE · COLORIZE',p:'Restore and colorize: repair cracks, sharpen faces, natural color, keep the original moment'},
 {id:'animate',cat:'motion',t:'Animate a portrait',s:'A pet, a portrait, or a painting — alive',img:IMG.pod,clip:1,badge:'LIVE CLIP',live:1,kind:'video',aspect:'9:16',fx:'saturate(1.28)',cap:'ANIMATE · PORTRAIT ALIVE',p:'Animate the portrait talking to camera, natural blinks and head motion, captions burned in'},
 {id:'product-ad',cat:'ads',t:'Turn your product into an ad',s:'A video ad from one photo',img:IMG.shoe,badge:'HOT',kind:'video',aspect:'9:16',fx:'saturate(1.4) contrast(1.14)',cap:'PRODUCT AD · ONE PHOTO',p:'One product photo into a video ad: spin, macro detail, price-free hero end card, #ad'},
 {id:'brand-ads',cat:'ads',t:'Make ads from your brand',s:'On-brand ads for every placement',img:IMG.hoodie,kind:'video',aspect:'9:16',fx:'saturate(1.32) contrast(1.1)',cap:'BRAND ADS · ON-BRAND',p:'On-brand ad set from our logo and colors: hook in 2 seconds, real people talking, end card VISION'},
 {id:'ad-formats',cat:'ads',t:'Make an ad in every format',s:'Story, feed, and banner sizes',img:IMG.watch,kind:'image',aspect:'1:1',fx:'contrast(1.18) saturate(1.25)',cap:'AD FORMATS · 9:16 1:1 16:9',p:'Same ad in story, feed and banner sizes, safe margins, chrome headline, #ad disclosure'},
 {id:'character',cat:'motion',t:'Character lock',s:'@Visio stays @Visio in every shot',img:IMG.system,badge:'NEW',kind:'video',aspect:'9:16',fx:'saturate(1.22)',cap:'@VISIO · LOCKED LOOK + VOICE',p:'@Visio locked look and adult female voice across every scene, orb dead-center still, task-orbs only to tasks'},
 {id:'bots',cat:'bots',t:'Bots make it',s:'ReelForge + Ledger + ASI batch variations',img:IMG.towers,kind:'video',aspect:'9:16',fx:'hue-rotate(18deg) saturate(1.3)',cap:'BOTS · BATCH VARIATIONS',p:'ReelForge cuts, Ledger checks claims, ASI writes hooks, FreeChat captions — batch 4 variations, publish gate holds'}];
var TABS=[['all','All'],['image','Image'],['video','Video'],['motion','Motion'],['ads','Ads'],['bots','Bots']];
var ASSETS=[
 {n:'POV Trading plate',m:'loved standard · hyper',img:IMG.pov},
 {n:'Guardian stop',m:'Visio stopped this play',img:IMG.guardian},
 {n:'Wallet connect',m:'floating popup standard',img:IMG.wallet},
 {n:'Visio hero loop',m:'live clip · orb',clip:1},
 {n:'Vision hub',m:'end card plate',img:IMG.hub},
 {n:'Studio thumb',m:'timeline project',img:IMG.thumb},
 {n:'Content reel',m:'Day 1 approved 6:30pm CT',img:IMG.reel},
 {n:'Towers map',m:'own GPU lanes',img:IMG.towers}];
var S={tab:'all',tool:'make-video',prompt:'',log:[],closed:false,cut:52};
try{var raw=localStorage.getItem(KEY);if(raw){var d=JSON.parse(raw);
 if(d&&typeof d==='object'){S.tab=d.tab||'all';S.tool=d.tool||'make-video';
  S.prompt=d.prompt||'';S.log=Array.isArray(d.log)?d.log.slice(-6):[];S.closed=!!d.closed}}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(
 {tab:S.tab,tool:S.tool,prompt:S.prompt,log:S.log.slice(-6),closed:S.closed}))}catch(e){}}
function tool(){return TOOLS.filter(function(x){return x.id===S.tool})[0]||TOOLS[0]}
function logLine(s){S.log.push(new Date().toLocaleTimeString('en-US',
 {timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT · '+s);
 S.log=S.log.slice(-6);save()}
function card(x){
 var media=x.clip
  ?'<video muted loop playsinline preload="metadata" poster="'+esc(x.img)+'" src="'+CLIP+'"></video>'
  :'<img loading="lazy" alt="" src="'+esc(x.img)+'">';
 return '<button type="button" class="sk-card'+(x.wide?' sk-wide':'')+(S.tool===x.id?' on':'')
  +'" data-sktool="'+x.id+'" aria-pressed="'+(S.tool===x.id)+'">'
  +'<span class="sk-media" style="display:block">'+media
  +(x.badge?'<span class="sk-badge'+(x.live?' live':x.badge==='NEW'?' new':'')+'">'
    +(x.live?'● ':'')+esc(x.badge)+'</span>':'')
  +'<span class="sk-play">'+(x.kind==='video'?'▶':'✦')+'</span></span>'
  +'<span class="sk-meta" style="display:block"><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small>'
  +'<i>'+esc(x.kind.toUpperCase())+' · '+esc(x.aspect)+' · TAP TO ARM</i></span></button>'}
function html(){
 var t=tool();
 var list=TOOLS.filter(function(x){return S.tab==='all'||x.cat===S.tab});
 return '<section id="stCreate" class="'+(S.closed?'sk-closed':'')+'" aria-label="Vision Studio make deck">'
 +'<div class="sk-hero"><video class="sk-heroclip" muted loop autoplay playsinline src="'+CLIP+'"></video>'
 +'<div class="sk-shade"></div><div class="sk-heroin">'
 +'<div class="sk-top"><div class="sk-orb" aria-hidden="true"></div><div>'
 +'<h2>What do you want to make?</h2>'
 +'<p class="sk-sub">Vision Studio — real image + video cards. Visio builds, ReelForge cuts, publish gate holds.</p></div>'
 +'<div class="sk-pills"><span class="sk-pill lime">VISIO MAIN HANDLER</span>'
 +'<span class="sk-pill">OWN STUDIO ENGINE · NO WEEKLY LIMIT</span>'
 +'<span class="sk-pill gold">GPU SEAT OWED · HONEST RECEIPTS</span>'
 +'<button type="button" class="sk-pill sk-min" id="skMin" aria-label="Minimize make deck">'
 +(S.closed?'▢ EXPAND':'– MINIMIZE')+'</button></div></div>'
 +'<div class="sk-tabs" role="tablist">'+TABS.map(function(x){
   return '<button type="button" role="tab" class="sk-tab'+(S.tab===x[0]?' on':'')
    +'" data-sktab="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'
 +'<div class="sk-prompt"><span aria-hidden="true">✦</span>'
 +'<input id="skPrompt" type="text" autocomplete="off" value="'+esc(S.prompt||t.p)+'" '
 +'placeholder="Make with Visio — describe it, @Visio locks the character…" aria-label="Make with Visio prompt">'
 +'<button type="button" class="sk-go" id="skGo">✦ Make it</button></div>'
 +'<p class="sk-note">Armed: <b>'+esc(t.t)+'</b> · '+esc(t.kind)+' · '+esc(t.aspect)
 +' — card tap arms the tool on the preview monitor below. <b>Make it</b> queues on our own system; '
 +'no fake render, nothing posts without Anthony exact approval.</p>'
 +'</div></div>'
 +'<div class="sk-body">'
 +'<div class="sk-sect"><h3>Make / edit / upscale / ads / camera</h3><span>'
 +list.length+' tools · real covers · hover a LIVE CLIP card to play</span></div>'
 +'<div class="sk-grid">'+list.map(card).join('')+'</div>'
 +'<div class="sk-sect"><h3>Before → after</h3><span>drag the lime line — restore / relight / upscale preview</span></div>'
 +'<div class="sk-grid"><div class="sk-ba sk-wide" id="skBA" style="--cut:'+S.cut+'%">'
 +'<img class="before" alt="" src="'+IMG.pov+'"><img class="after" alt="" src="'+IMG.pov+'">'
 +'<div class="line"></div><label class="l">BEFORE</label><label class="r">AFTER · VISIO</label>'
 +'<input id="skCut" type="range" min="4" max="96" value="'+S.cut+'" aria-label="Before after slider"></div>'
 +TOOLS.filter(function(x){return x.id==='camera'||x.id==='product-ad'}).map(card).join('')
 +'</div>'
 +'<div class="sk-sect"><h3>Your assets</h3><span>everything you made — tap to load on the monitor</span></div>'
 +'<div class="sk-assets">'+ASSETS.map(function(a,i){
   return '<button type="button" class="sk-asset" data-skasset="'+i+'">'
   +(a.clip?'<video muted loop playsinline preload="metadata" poster="'+IMG.orb+'" src="'+CLIP+'"></video>'
           :'<img loading="lazy" alt="" src="'+esc(a.img)+'">')
   +'<b>'+esc(a.n)+'</b><small>'+esc(a.m)+'</small></button>'}).join('')+'</div>'
 +'<div class="sk-log" id="skLog" aria-live="polite">'
 +(S.log.length?S.log.map(function(l){return '<div>'+esc(l)+'</div>'}).join('')
   :'<div><b>Studio log</b> · arm a card, hit Make it — queue receipts land here, told after, never fake-done.</div>')
 +'</div></div></section>'}
function mount(){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.design!=='studio')return;
 var wrap=pv.querySelector('.st-wrap');if(!wrap)return;
 var old=document.getElementById('stCreate');
 if(old){var fresh=document.createElement('div');fresh.innerHTML=html();
  old.replaceWith(fresh.firstChild)}
 else{var host=document.createElement('div');host.innerHTML=html();
  wrap.insertBefore(host.firstChild,wrap.firstChild)}
}
function paintMonitor(x,imgSrc){
 var img=document.getElementById('stMonImg');
 if(img){if(imgSrc)img.src=imgSrc;if(x&&x.fx)img.style.filter=x.fx}
 var mon=document.getElementById('stMonitor');
 if(mon&&x){var ov=mon.querySelector('.sk-overlay');
  if(!ov){ov=document.createElement('div');ov.className='sk-overlay';
   ov.style.cssText='position:absolute;left:12px;top:12px;z-index:5;background:rgba(5,6,7,.72);'
   +'border:1px solid #d8ff3d;color:#f7f8f2;font:950 11px system-ui;letter-spacing:.06em;'
   +'padding:7px 11px;border-radius:99px;backdrop-filter:blur(8px);box-shadow:0 14px 30px rgba(0,0,0,.5)';
   mon.appendChild(ov)}
  ov.textContent='✦ '+x.cap}
 var cap=document.getElementById('stCap');
 if(cap&&x)cap.innerHTML='<b>'+esc(x.cap)+'</b>'}
function arm(id){
 var x=TOOLS.filter(function(v){return v.id===id})[0];if(!x)return;
 S.tool=id;S.prompt=x.p;save();mount();paintMonitor(x,x.img);
 if(x.aspect){var btn=document.querySelector('[data-staspect="'+x.aspect+'"]');
  if(btn&&!btn.classList.contains('on')){btn.click();
   setTimeout(function(){mount();paintMonitor(x,x.img)},80)}}
 logLine('Armed '+x.t+' · '+x.kind+' '+x.aspect+' · preview painted');mount()}
function makeIt(){
 var t=tool();
 var inp=document.getElementById('skPrompt');
 var prompt=(inp?inp.value:S.prompt||t.p).trim().slice(0,800)||t.p;
 S.prompt=prompt;save();
 logLine('Queued '+t.t+' · “'+prompt.slice(0,64)+'…” · own system');mount();
 var body={prompt:prompt,kind:t.kind,profile:t.kind==='video'?'wan22-5b':'flux-schnell',
  frames:t.kind==='video'?64:1,
  flow:{tool:t.id,aspect:t.aspect,source:'studio-create-deck'}};
 return fetch('/api/status?studio=1&action=queue',{method:'POST',
  headers:{'content-type':'application/json'},body:JSON.stringify(body)})
 .then(function(r){return r.json().then(function(j){return{st:r.status,j:j}})})
 .then(function(x){var rc=x.j&&x.j.receipt;
  if(rc)logLine(t.t+' receipt '+String(rc.id).slice(0,8)+' · '+rc.status+' · engine '+rc.engine
   +(rc.note?' · '+rc.note:''));
  else logLine(t.t+' backend said '+(x.j&&x.j.error?x.j.error:'HTTP '+x.st)
   +' — Allow signed-in / Deny unauthenticated, no fake render');
  mount()})
 .catch(function(){logLine(t.t+' queued locally — Studio backend unreachable from this preview, '
  +'no fake render claimed. Deploy + sign in to queue on Studio Engine.');mount()})}
document.addEventListener('click',function(e){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.design!=='studio'||!e.target.closest('#stCreate'))return;
 var q=function(s){return e.target.closest(s)},el;
 if(q('#skMin')){S.closed=!S.closed;save();mount();return}
 if(el=q('[data-sktab]')){S.tab=el.dataset.sktab;save();mount();return}
 if(el=q('[data-sktool]')){arm(el.dataset.sktool);return}
 if(el=q('[data-skasset]')){var a=ASSETS[+el.dataset.skasset];
  if(a){paintMonitor(tool(),a.img||IMG.orb);
   logLine('Asset on monitor: '+a.n);mount()}return}
 if(q('#skGo')){makeIt();return}
});
document.addEventListener('input',function(e){
 if(e.target.id==='skPrompt'){S.prompt=e.target.value;save();return}
 if(e.target.id==='skCut'){S.cut=+e.target.value;
  var ba=document.getElementById('skBA');
  if(ba)ba.style.setProperty('--cut',S.cut+'%');return}
});
/* hover-play live clips (real video, muted) */
document.addEventListener('mouseover',function(e){
 var c=e.target.closest&&e.target.closest('#stCreate .sk-card,#stCreate .sk-asset');
 if(!c)return;var v=c.querySelector('video');
 if(v&&v.paused)v.play().catch(function(){})});
document.addEventListener('mouseout',function(e){
 var c=e.target.closest&&e.target.closest('#stCreate .sk-card,#stCreate .sk-asset');
 if(!c||c.contains(e.relatedTarget))return;var v=c.querySelector('video');
 if(v&&!v.paused)v.pause()});
/* re-mount after studio re-renders wipe the deck */
var pv=document.getElementById('pageView');
if(pv)new MutationObserver(function(){
 if(pv.dataset.design==='studio'&&pv.querySelector('.st-wrap')
  &&!document.getElementById('stCreate'))mount();
}).observe(pv,{childList:true,subtree:true});
window.__visionStudioCreate={tools:function(){return TOOLS.map(function(x){return x.id})},
 arm:arm,makeIt:makeIt,mount:mount,
 state:function(){return{tab:S.tab,tool:S.tool,closed:S.closed,log:S.log.slice(),count:TOOLS.length}}};
})();
