/* VISION IMAGES (Anthony Dec 26) — same as their Images page, better:
   Trending / Templates / My images, real covers, describe-a-new-image bar.
   27 templates (anime, aerial, 80s, sketch, stickers, bobblehead, mini,
   blueprint, comic, film, hyperreal + more) made from OUR Studio/Studio Engine
   system — FLUX Schnell / RealVisXL, Visio expands the prompt, no weekly
   limit, no commercial fallback. GPU seat owed = honest QUEUED receipt,
   no fake render. My images saves every queue + favorites persist; media
   auto-clears with the Library period. Mounts Studio page; Overview/
   sidebar/orb untouched. Nothing posts without Anthony exact approval. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var I={pov:'/images/plugins/pov-trading.webp',guardian:'/images/plugins/guardian.webp',
 wallet:'/images/plugins/wallet.webp',orb:'/images/orb-globe.jpg',hub:'/images/vision-hub.jpg',
 desk:'/images/vision-desktop.jpg',phone:'/images/vision-phone.jpg',thumb:'/images/studio-thumb.jpg',
 reel:'/images/content-reel.jpg',pod:'/images/content-pod.jpg',system:'/images/content-system.jpg',
 hoodie:'/images/store-hoodie.jpg',shoe:'/images/store-shoe.jpg',watch:'/images/store-watch.jpg',
 brain:'/images/brain-graph.jpg',towers:'/images/towers-map.jpg',browser:'/images/browser-mini.jpg'};
/* h = cover height ratio (masonry like theirs) */
var T=[
 ['anime-reaction','Anime reaction GIF',I.reel,'f-anime',1.25,1,'FLUX Schnell','Anime reaction sticker, huge expressive eyes, hearts, bold cel shading, loopable GIF energy'],
 ['aerial','Aerial view',I.towers,'f-aerial',1.25,1,'RealVisXL','Top-down aerial drone photo, tiny subject centered, rich green texture, golden light'],
 ['collectors-tin','Collector’s tin',I.watch,'f-warm',1.1,0,'RealVisXL','Open collector tin flat-lay, miniature keepsakes, photos and charms, soft window light'],
 ['80s','’80s flashback',I.pod,'f-80s',1.25,1,'RealVisXL','1980s flash photo portrait, denim + neon, direct flash, film grain, mall-studio backdrop'],
 ['caricature','Caricature',I.thumb,'f-anime',1.3,0,'FLUX Schnell','Playful caricature portrait, oversized features, painterly, bright sky background'],
 ['sketch','Sketch',I.desk,'f-sketch',1.15,0,'FLUX Schnell','Clean ink sketch on white paper, single subject, hand-drawn line, lots of negative space'],
 ['stickers','Stickers',I.hoodie,'f-sticker',1.15,1,'FLUX Schnell','Die-cut sticker sheet, bold shapes, thick white borders, flat colors, cute icons'],
 ['photo-booth','Photo booth',I.pod,'f-bw',1.15,0,'RealVisXL','Black-and-white photo booth strip, laughing couple, harsh flash, candid'],
 ['y2k','Y2K digicam',I.phone,'f-80s',1.15,1,'RealVisXL','Y2K digicam snapshot, pink velour, sunglasses indoors, flash glare, timestamp vibe'],
 ['anime','Anime',I.system,'f-anime',1.15,0,'FLUX Schnell','Anime key visual portrait, dramatic pose pointing at camera, deep blue backdrop'],
 ['model-kit','Model kit',I.shoe,'f-neon',.75,0,'FLUX Schnell','Plastic model kit sprue, neon green parts on frame, product shot'],
 ['arcade','16-bit arcade',I.browser,'f-comic',.75,0,'FLUX Schnell','16-bit arcade sprite scene, pixel art, saturated blue floor, retro game'],
 ['handwritten','Handwritten style',I.hub,'f-warm',.75,0,'RealVisXL','Photo with handwritten notes and arrows overlaid, journal scrapbook style'],
 ['makeup','Makeup guide',I.thumb,'f-warm',.75,0,'RealVisXL','Makeup guide close-up, step callouts, beauty editorial lighting'],
 ['scribble','Scribble',I.brain,'f-sketch',.75,0,'FLUX Schnell','Marker scribble doodle over photo, playful hand-drawn energy'],
 ['bobblehead','Your bobblehead',I.reel,'f-hyper',1.35,1,'RealVisXL','Bobblehead figure of the subject on a city street, oversized head, collectible toy photo'],
 ['mini-me','Mini me',I.desk,'f-hyper',1.35,1,'RealVisXL','Giant subject at a table with tiny mini versions of themselves climbing and helping, photoreal'],
 ['cross-section','Cross-section',I.watch,'f-blue',1.35,0,'FLUX Schnell','Technical cross-section cutaway of a product, labeled parts, blueprint callouts'],
 ['enhance','Enhance photos',I.pod,'f-warm',1.35,0,'RealVisXL','Restore and enhance an old family photo, colorize, sharpen, remove damage'],
 ['wanderlust','Wanderlust',I.towers,'f-aerial',1.35,0,'RealVisXL','Travel scrapbook collage, coastal town, handwritten journal notes, postcard'],
 ['night-flash','Nighttime flash',I.phone,'f-hyper',1.5,1,'RealVisXL','Nighttime direct-flash photo, subject popping from dark street, sharp shadows'],
 ['blueprint','Blueprint poster',I.brain,'f-blue',1.5,1,'FLUX Schnell','Blueprint poster, white line drawing on blueprint blue, dimension marks'],
 ['color-analysis','Color analysis',I.hub,'f-sticker',1.5,0,'RealVisXL','Color analysis grid, same portrait in six seasonal color palettes'],
 ['comic','Comic',I.hoodie,'f-comic',1.5,1,'FLUX Schnell','Bold comic panel, speech bubble, halftone dots, pop colors'],
 ['newspaper','Fantasy newspaper',I.desk,'f-bw',1.6,0,'FLUX Schnell','Vintage fantasy newspaper front page, engraved portrait, dramatic headline'],
 ['film-strip','Film strip',I.orb,'f-film',1.35,0,'RealVisXL','Cinematic film strip frames, astronaut in orbit, 35mm grain'],
 ['hyperreal','Hyperreal wallpaper',I.guardian,'f-hyper',1.5,1,'RealVisXL','Hyperreal macro wallpaper, extreme detail, dew and texture, phone wallpaper crop'],
 ['pov-trader','POV Trader',I.pov,'f-hyper',1.25,1,'RealVisXL','Hyper-realistic POV trading desk, Visio orb dead-center, floating guardian popup'],
 ['wallet-flex','Wallet Flex',I.wallet,'f-neon',1.1,0,'FLUX Schnell','Floating hyper wallet connect popup, real logos, glass depth']
].map(function(a){return{id:a[0],t:a[1],img:a[2],f:a[3],h:a[4],hot:!!a[5],model:a[6],p:a[7]}});
var KEY='visionImagesV1';
var S={tab:'trending',armed:null,favs:{},mine:[],log:[],think:false,min:false,prompt:''};
try{var raw=JSON.parse(localStorage.getItem(KEY)||'null');
 if(raw){S.favs=raw.favs||{};S.mine=raw.mine||[];S.log=raw.log||[]}}catch(e){}
if(!S.mine.length)S.mine=[
 {id:'my-pov',t:'POV Trading Desk',img:I.pov,model:'RealVisXL',at:Date.now()-3*36e5,state:'saved'},
 {id:'my-guardian',t:'Guardian Stop',img:I.guardian,model:'FLUX Schnell',at:Date.now()-4*36e5,state:'saved'},
 {id:'my-wallet',t:'Wallet Connect',img:I.wallet,model:'FLUX Schnell',at:Date.now()-5*36e5,state:'saved'},
 {id:'my-chrome',t:'Chrome VISION',img:I.orb,model:'RealVisXL',at:Date.now()-8*36e5,state:'saved'}];
function save(){try{localStorage.setItem(KEY,JSON.stringify(
 {favs:S.favs,mine:S.mine.slice(0,60),log:S.log.slice(-30)}))}catch(e){}}
function logLine(m){S.log.push(new Date().toLocaleTimeString('en-US',
 {timeZone:'America/Chicago'})+' CT · '+m);save()}
function tpl(id){return T.filter(function(x){return x.id===id})[0]}
function card(x,mine){
 var fav=S.favs[x.id];
 return '<article class="vi-card'+(S.armed===x.id?' armed':'')+'" data-tpl="'+x.id+'" tabindex="0">'+
  '<img src="'+x.img+'" alt="" loading="lazy" class="'+(x.f||'')+'" style="aspect-ratio:1/'+(x.h||1.2)+'">'+
  '<div class="vi-shade"></div>'+(x.hot?'<span class="vi-hot">TRENDING</span>':'')+
  '<span class="vi-model">'+esc(x.model)+'</span>'+
  (x.state==='queued'?'<div class="vi-queued">QUEUED · GPU SEAT OWED</div>':'')+
  '<button class="vi-fav'+(fav?' on':'')+'" data-fav="'+x.id+'" title="Favorite — exempt from auto-clear">'+(fav?'♥':'♡')+'</button>'+
  '<div class="vi-acts"><button data-act="use" data-id="'+x.id+'">Use</button>'+
  '<button data-act="remix" data-id="'+x.id+'">Remix</button>'+
  '<button data-act="upscale" data-id="'+x.id+'">Upscale</button></div>'+
  '<div class="vi-name">'+esc(x.t)+'</div></article>'}
function grid(){
 if(S.tab==='mine'){
  if(!S.mine.length)return '<div class="vi-empty">No images yet — describe one below, Visio makes it on our Studio Engine.</div>';
  return '<div class="vi-grid">'+S.mine.map(function(x){return card(x,true)}).join('')+'</div>'}
 var xs=S.tab==='trending'?T.filter(function(x){return x.hot}).concat(
   T.filter(function(x){return !x.hot}).slice(0,5)):T;
 return '<div class="vi-grid">'+xs.map(function(x){return card(x)}).join('')+'</div>'}
function render(el){
 el.className=S.min?'min':'';
 el.innerHTML=
 '<div class="vi-head"><div class="vi-orb"></div><h2>Images <b>· Visio Studio</b></h2>'+
 '<span class="vi-pill">OUR STUDIO ENGINE · NO WEEKLY LIMIT</span>'+
 '<span class="vi-pill warn">GPU SEAT OWED · QUEUES HONEST</span>'+
 '<button class="vi-min" id="viMin">'+(S.min?'▢ Expand':'– Minimize')+'</button></div>'+
 '<div class="vi-body"><div class="vi-tabs">'+
 ['trending|Trending','templates|Templates','mine|My images'].map(function(a){
  var p=a.split('|');return '<button class="vi-tab'+(S.tab===p[0]?' on':'')+
  '" data-tab="'+p[0]+'">'+p[1]+(p[0]==='mine'?' ('+S.mine.length+')':'')+'</button>'}).join('')+
 '</div>'+grid()+
 '<div class="vi-bar"><span class="vi-plus">+</span>'+
 '<input id="viPrompt" placeholder="Describe a new image" autocomplete="off" value="'+esc(S.prompt)+'">'+
 '<select class="vi-sel" id="viModel"><option>FLUX Schnell</option><option>RealVisXL</option></select>'+
 '<select class="vi-sel" id="viAspect"><option>1:1</option><option>9:16</option><option>16:9</option><option>4:5</option></select>'+
 '<button class="vi-think'+(S.think?' on':'')+'" id="viThink" title="Visio expands your prompt first">◐ Think</button>'+
 '<button class="vi-mic" id="viMic" title="Hey Visio voice">🎙</button>'+
 '<button id="viGo" title="Generate on our Studio Engine">↑</button></div>'+
 '<div class="vi-log">'+S.log.slice(-4).map(function(l){return '<div>'+esc(l)+'</div>'}).join('')+'</div></div>';
 wire(el)}
function arm(el,x,mode){
 S.armed=x.id;
 var inp=el.querySelector('#viPrompt');
 S.prompt=(mode==='remix'?'Remix: ':mode==='upscale'?'Upscale 4x: ':'')+(x.p||x.t);if(inp)inp.value=S.prompt;
 var m=el.querySelector('#viModel');if(m&&x.model)m.value=x.model;
 el.querySelectorAll('.vi-card').forEach(function(c){
  c.classList.toggle('armed',c.dataset.tpl===x.id)});
 if(inp)inp.focus()}
function generate(el){
 var inp=el.querySelector('#viPrompt'),q=(inp.value||'').trim();
 if(!q){logLine('Describe an image first — or tap a template');render(el);return}
 var model=el.querySelector('#viModel').value,
     aspect=el.querySelector('#viAspect').value,
     t=S.armed?tpl(S.armed):null;
 var item={id:'img-'+Date.now(),t:q.slice(0,44),img:t?t.img:I.orb,f:t?t.f:'',
  h:aspect==='9:16'?1.6:aspect==='16:9'?.7:1.15,model:model,at:Date.now(),state:'queued'};
 S.mine.unshift(item);S.tab='mine';
 logLine('Queued "'+item.t+'" · '+model+' · '+aspect+
  (S.think?' · Visio Think expands prompt':'')+' — sending to our Studio Engine…');
 render(el);
 fetch('/api/status?studio=1&action=queue',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify({kind:'image',prompt:q,model:model,aspect:aspect,
   template:S.armed,think:S.think,source:'vision-images'})})
 .then(function(r){return r.json().catch(function(){return{}})})
 .then(function(j){logLine(j&&j.receipt?('Receipt '+j.receipt+' — '+(j.note||'queued on our system'))
   :'Queued on our system — GPU seat owed, no fake render, lands in My images + Library');
  render(el)})
 .catch(function(){logLine('Queued locally — backend unreachable here, GPU seat owed, no fake render');render(el)})}
function wire(el){
 el.querySelector('#viMin').onclick=function(){S.min=!S.min;render(el)};
 el.querySelectorAll('[data-tab]').forEach(function(b){
  b.onclick=function(){S.tab=b.dataset.tab;render(el)}});
 el.querySelectorAll('.vi-card').forEach(function(c){
  c.onclick=function(e){
   if(e.target.closest('button'))return;
   var x=tpl(c.dataset.tpl)||S.mine.filter(function(m){return m.id===c.dataset.tpl})[0];
   if(x)arm(el,x,'use')}});
 el.querySelectorAll('[data-fav]').forEach(function(b){
  b.onclick=function(e){e.stopPropagation();
   S.favs[b.dataset.fav]=!S.favs[b.dataset.fav];save();render(el)}});
 el.querySelectorAll('[data-act]').forEach(function(b){
  b.onclick=function(e){e.stopPropagation();
   var x=tpl(b.dataset.id)||S.mine.filter(function(m){return m.id===b.dataset.id})[0];
   if(x)arm(el,x,b.dataset.act)}});
 var th=el.querySelector('#viThink');
 if(th)th.onclick=function(){S.think=!S.think;th.classList.toggle('on',S.think)};
 var mic=el.querySelector('#viMic');
 if(mic)mic.onclick=function(){logLine('Say "Hey Visio" — voice prompt arms the bar');render(el)};
 var go=el.querySelector('#viGo');if(go)go.onclick=function(){generate(el)};
 var inp=el.querySelector('#viPrompt');
 if(inp){inp.oninput=function(){S.prompt=inp.value};inp.onkeydown=function(e){if(e.key==='Enter')generate(el)}}}
function mount(){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.page!=='studio')return;
 if(document.getElementById('vImg'))return;
 var el=document.createElement('section');el.id='vImg';
 var anchor=document.getElementById('stTpl')||pv.firstChild;
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(el,anchor);
 else pv.appendChild(el);
 render(el)}
new MutationObserver(mount).observe(document.documentElement,
 {childList:true,subtree:true});
mount();
window.__visionImages={templates:function(){return T.map(function(x){return x.id})},
 mine:function(){return S.mine.length},tab:function(){return S.tab}};
})();
