/* VISION STUDIO TEMPLATES (Anthony Dec 26) — Vision-grade template gallery.
   Swap the Performer / Car / Dancer / Pets, Film & Animation, Content
   Creation, Branding, Marketing, Home & Space — real image covers with
   baked display type, category rows, hero feature, and the Generate
   panel (Mode / Model / References / Prompt / Aspect / Duration /
   Resolution / Audio / Format / Enhance).
   Template tap arms the Generate panel for real (prompt + model + aspect
   + duration + preview monitor). Generate queues on OUR Studio Engine system
   (POST /api/status?studio=1&action=queue — Visio own-host expands,
   Studio Engine gateway renders; GPU seat owed = honest receipt, no fake
   render, no commercial fallback). Additive Studio-slug mount;
   Overview/sidebar/orb/editor untouched. Nothing posts without
   Anthony exact approval. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>\"']/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var KEY='visionStudioTemplatesV1';
var I={pov:'/images/plugins/pov-trading.webp',guardian:'/images/plugins/guardian.webp',
 wallet:'/images/plugins/wallet.webp',orb:'/images/orb-globe.jpg',hub:'/images/vision-hub.jpg',
 desk:'/images/vision-desktop.jpg',phone:'/images/vision-phone.jpg',thumb:'/images/studio-thumb.jpg',
 reel:'/images/content-reel.jpg',pod:'/images/content-pod.jpg',system:'/images/content-system.jpg',
 hoodie:'/images/store-hoodie.jpg',shoe:'/images/store-shoe.jpg',watch:'/images/store-watch.jpg',
 brain:'/images/brain-graph.jpg',towers:'/images/towers-map.jpg',browser:'/images/browser-mini.jpg'};
var CLIP='/images/plugins/hero-orb.mp4';
/* t=title html (baked display type), s=sub, img=real cover, p=prompt */
var CATS=[
 {id:'marketing',name:'Marketing',note:'ads that stop the scroll',items:[
  {id:'swap-product',t:'Swap the <em class="a-mag">Product</em>',s:'MODEL + PRODUCT · 9:16',img:I.shoe,badge:'HOT',aspect:'9:16',dur:5,
   p:'Swap the product in her hands for ours, keep pose lighting and background locked, photoreal, end card with logo, #ad'},
  {id:'product-spin',t:'Product <em class="a-lime">Spin Ad</em>',s:'ONE PHOTO → VIDEO AD',img:I.watch,badge:'NEW',aspect:'9:16',dur:5,
   p:'One product photo into a spinning hero ad: macro detail, light sweep, price-free end card, #ad'},
  {id:'brand-ads',t:'Brand <em class="a-cyan">Ads</em>',s:'EVERY PLACEMENT',img:I.hoodie,aspect:'9:16',dur:8,
   p:'On-brand ad set from our logo and colors, hook in 2 seconds, real people talking, VISION end card, #ad'},
  {id:'pov-trader',t:'POV <em class="a-lime">Trader</em>',s:'GUY + VISIO TALKING',img:I.pov,badge:'LIVE CLIP',live:1,clip:1,aspect:'16:9',dur:8,
   p:'Hyper-realistic POV: guy asks Visio for a mover, orb dead-center, task-orb to the chart only, guardian stops the bad buy, clean glass popups, landscape'}]},
 {id:'film',name:'Film & Animation',note:'swap anyone, anything',items:[
  {id:'swap-performer',t:'Swap the <em class="a-gold">Performer</em>',s:'SAME STAGE · NEW STAR',img:I.pod,badge:'HOT',aspect:'16:9',dur:8,
   p:'Swap the performer on stage, keep mic, lighting, crowd and camera move locked, lip-sync to the track'},
  {id:'swap-car',t:'Swap the <em class="a-cyan">Car</em>',s:'SAME ROAD · NEW RIDE',img:I.desk,aspect:'16:9',dur:5,
   p:'Swap the car on the coastal road, keep sunset reflections, road and camera tracking locked, photoreal'},
  {id:'swap-look',t:'Swap the <em class="a-vio">Editorial Look</em>',s:'RUNWAY RESTYLE',img:I.hoodie,aspect:'9:16',dur:5,
   p:'Swap the editorial look: new outfit and styling, same walk, same studio light, magazine grade'},
  {id:'industrial',t:'Industrial <em class="a-lime">Lookbook</em>',s:'RAW · CLOSE · LOUD',img:I.system,badge:'NEW',aspect:'9:16',dur:5,
   p:'Industrial lookbook: hands to camera, hard flash, concrete and steel, model locks eyes with lens'}]},
 {id:'content',name:'Content Creation',note:'daily shorts, comment jobs',items:[
  {id:'swap-dancer',t:'Swap the <em class="a-cyan">Dancer</em>',s:'SAME MOVES · NEW FACE',img:I.reel,badge:'HOT',aspect:'9:16',dur:8,
   p:'Swap the dancer, keep every move and beat hit locked, same room and light, captions burned in'},
  {id:'swap-pets',t:'Swap the <em class="a-mag">Pets</em>',s:'CATS → CORGIS',img:I.thumb,aspect:'9:16',dur:5,
   p:'Swap the pets mid-trick, keep the room, timing and camera locked, cute chaos, photoreal fur'},
  {id:'swole-cinema',t:'Swole <em class="a-gold">Cinema</em>',s:'OFFICE → ACTION',img:I.browser,aspect:'16:9',dur:8,
   p:'Office worker becomes action hero, papers flying, dramatic push-in, trailer grade, no text artifacts'},
  {id:'guardian-stop',t:'Guardian <em class="a-lime">Stop</em>',s:'VISIO SAVES THE PLAY',img:I.guardian,badge:'LIVE CLIP',live:1,clip:1,aspect:'16:9',dur:8,
   p:'Visio guardian popup stops the bad buy: floating hyper glass, red flags listed, guy taps Cancel, clean buy fills, journaled'}]},
 {id:'branding',name:'Branding',note:'logos, type, identity in motion',items:[
  {id:'pop-art',t:'Pop Art <em class="a-mag">Comic</em>',s:'BOLD TYPE · FLAT COLOR',img:I.hub,aspect:'1:1',dur:5,
   p:'Pop art comic portrait: halftone dots, flat red background, bold display type, character locked'},
  {id:'liquid-logo',t:'Liquid Logo <em class="a-cyan">Sting</em>',s:'CHROME · 3 SECONDS',img:I.orb,badge:'NEW',aspect:'16:9',dur:5,
   p:'Liquid chrome logo sting: letters pour in, orb rings lock dead-center, highlighter flash, clean end card'},
  {id:'chrome-vision',t:'Chrome <em class="a-vio">VISION</em>',s:'FLOATING LETTERS',img:I.wallet,aspect:'16:9',dur:5,
   p:'Huge floating hyper-realistic liquid-chrome VISION letters over animated orb background, full color palette, no small print'},
  {id:'wallet-flex',t:'Wallet <em class="a-lime">Flex</em>',s:'CONNECT POPUP HERO',img:I.wallet,badge:'LIVE CLIP',live:1,clip:1,aspect:'9:16',dur:5,
   p:'Floating hyper wallet-connect popup, real wallet logos, orb glow, guy taps Phantom, connected receipt pops'}]},
 {id:'home',name:'Home & Space',note:'rooms, renders, walkthroughs',items:[
  {id:'home-walk',t:'Home <em class="a-gold">Walkthrough</em>',s:'LISTING → FILM',img:I.phone,aspect:'16:9',dur:8,
   p:'Smooth gimbal walkthrough of the home, golden window light, rooms flow into each other, listing-film grade'},
  {id:'arch-render',t:'Architectural <em class="a-cyan">Render</em>',s:'POOL · GLASS · DUSK',img:I.towers,aspect:'16:9',dur:5,
   p:'Architectural render at dusk: pool reflections, glass walls, warm interior light, photoreal'},
  {id:'blueprint-film',t:'Blueprint to <em class="a-lime">Film</em>',s:'DRAWING COMES ALIVE',img:I.brain,badge:'NEW',aspect:'16:9',dur:8,
   p:'Blueprint lines rise into a real building, camera flies through the frame, drawing becomes film'},
  {id:'day-one',t:'Day One <em class="a-mag">Build</em>',s:'TIER-0 DAILY SHORT',img:I.reel,badge:'HOT',aspect:'9:16',dur:8,
   p:'Day 1 of building the auto agent: real people talking, actual Vision UI on screen, name ideas in comments, #ad own project'}]}];
var ALL=[];CATS.forEach(function(c){c.items.forEach(function(x){x.cat=c.id;ALL.push(x)})});
var MODELS=[['wan22-a14b','Wan 2.2 A14B · best video · own GPU'],
 ['wan22-5b','Wan 2.2 5B · fast video · own GPU'],
 ['flux-schnell','FLUX Schnell · image · own GPU'],
 ['realvisxl','RealVisXL · photo/control · own GPU']];
var S={tpl:'pov-trader',mode:'Generate Video',model:'wan22-5b',prompt:'',
 aspect:'16:9',dur:5,res:'720p',audio:true,format:'Mp4',enhance:false,
 refs:[],log:[],closed:false};
try{var raw=localStorage.getItem(KEY);if(raw){var d=JSON.parse(raw);
 if(d&&typeof d==='object')for(var k in S)if(d[k]!==undefined)S[k]=d[k];
 S.refs=[];S.log=Array.isArray(S.log)?S.log.slice(-6):[]}}catch(e){}
function save(){try{var o={};for(var k in S)if(k!=='refs')o[k]=S[k];
 o.log=S.log.slice(-6);localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function tpl(){return ALL.filter(function(x){return x.id===S.tpl})[0]||ALL[0]}
function logLine(s){S.log.push(new Date().toLocaleTimeString('en-US',
 {timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT · '+s);
 S.log=S.log.slice(-6);save()}
function card(x){
 var media=x.clip
  ?'<video muted loop playsinline preload="metadata" poster="'+esc(x.img)+'" src="'+CLIP+'"></video>'
  :'<img loading="lazy" alt="" src="'+esc(x.img)+'">';
 return '<button type="button" class="tp-card'+(S.tpl===x.id?' on':'')+'" data-tpl="'+x.id
  +'" aria-pressed="'+(S.tpl===x.id)+'">'+media+'<span class="shade"></span>'
  +(x.badge?'<span class="tp-badge'+(x.live?' live':'')+'">'+(x.live?'● ':'')+esc(x.badge)+'</span>':'')
  +'<span class="tp-title">'+x.t+'</span><span class="tp-sub">'+esc(x.s)+' · TAP TO ARM</span>'
  +'<span class="tp-swap" aria-hidden="true">⇄</span></button>'}
function sel(id,label,opts,val){
 return '<div class="tp-field"><label for="'+id+'">'+label+'</label><select id="'+id+'">'
 +opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===val?' selected':'')
  +'>'+esc(o[1])+'</option>'}).join('')+'</select></div>'}
function html(){
 var t=tpl();
 var refs=S.refs.length?S.refs:[I.pov,I.guardian,I.wallet];
 return '<section id="stTpl" class="'+(S.closed?'tp-closed':'')+'" aria-label="Vision Studio templates">'
 +'<div class="tp-head"><span class="tp-crumb">Home › <b>Video</b></span>'
 +'<span class="tp-pill lime">TEMPLATES · STUDIO ENGINE SYSTEM</span>'
 +'<span class="tp-pill gold">GPU SEAT OWED · HONEST RECEIPTS</span><span class="sp"></span>'
 +'<button type="button" class="tp-pill" id="tpMin">'+(S.closed?'▢ EXPAND':'– MINIMIZE')+'</button></div>'
 +'<div class="tp-layout"><div class="tp-main">'
 +'<div class="tp-hero"><video muted loop autoplay playsinline poster="'+I.pov+'" src="'+CLIP+'"></video>'
 +'<div class="shade"></div><div class="tp-heroin">'
 +'<span class="tp-kick">FEATURED TEMPLATE</span><h2>POV Trading Vlog</h2>'
 +'<p>Create trading Reels with the feel of a handheld POV — guy talks, Visio talks back, '
 +'the real system does the real work.</p>'
 +'<div class="tp-cta"><button type="button" class="go" data-tpl="pov-trader">Create your trading vlog</button>'
 +'<label class="ghost" style="border-radius:99px;padding:12px 20px;font-size:14px;font-weight:900;'
 +'border:1px solid rgba(255,255,255,.2);cursor:pointer">Upload image or video'
 +'<input type="file" accept="image/*,video/*" multiple data-tpref hidden></label></div>'
 +'</div></div>'
 +CATS.map(function(c){
   return '<div class="tp-sect"><h3>'+esc(c.name)+'</h3><span>'+esc(c.note)+'</span></div>'
   +'<div class="tp-row">'+c.items.map(card).join('')+'</div>'}).join('')
 +'</div>'
 +'<aside class="tp-gen" aria-label="Generate panel"><h3><span class="orb"></span>Generate'
 +'<span style="margin-left:auto" class="tp-pill lime">'+esc(t.s.split('·')[0].trim())+'</span></h3>'
 +sel('tpMode','Mode',[['Generate Video','Generate Video'],['Generate Image','Generate Image'],
   ['Edit Video','Edit Video'],['Edit Image','Edit Image']],S.mode)
 +sel('tpModel','Model',MODELS,S.model)
 +'<label class="tp-field tp-refs"><span class="fan">'
 +refs.slice(0,3).map(function(r){return '<img alt="" src="'+esc(r)+'">'}).join('')+'</span>'
 +'<span><b>Add references</b><small>Upload image references to guide your video'
 +(S.refs.length?' · '+S.refs.length+' added':'')+'</small></span>'
 +'<input type="file" accept="image/*" multiple data-tpref hidden></label>'
 +'<div class="tp-field"><label for="tpPrompt">Prompt</label>'
 +'<textarea id="tpPrompt" placeholder="Describe the scene, the motion, and the camera">'
 +esc(S.prompt||t.p)+'</textarea></div>'
 +'<div class="tp-grid2">'
 +sel('tpAspect','Aspect ratio',[['16:9','16:9'],['9:16','9:16'],['1:1','1:1']],S.aspect)
 +'<div class="tp-field"><label>Duration</label><div class="tp-step">'
 +'<button type="button" id="tpDurDown" aria-label="Shorter">−</button><b id="tpDurVal">'+S.dur+'s</b>'
 +'<button type="button" id="tpDurUp" aria-label="Longer">+</button></div></div>'
 +sel('tpRes','Resolution',[['720p','720p'],['1080p','1080p'],['480p','480p']],S.res)
 +'<div class="tp-field"><label>Audio</label><div class="tp-toggle"><b>'+(S.audio?'On':'Off')
 +'</b><button type="button" class="tp-sw'+(S.audio?' on':'')+'" id="tpAudio" aria-label="Toggle audio"></button></div></div>'
 +sel('tpFormat','Format',[['Mp4','Mp4'],['WebM','WebM'],['Gif','Gif']],S.format)
 +'<div class="tp-field"><label>Enhance prompt</label><div class="tp-toggle"><b>'
 +(S.enhance?'On':'Off')+'</b><button type="button" class="tp-sw'+(S.enhance?' on':'')
 +'" id="tpEnhance" aria-label="Toggle enhance prompt"></button></div></div>'
 +'</div>'
 +'<button type="button" class="tp-generate" id="tpGo">Generate ↑</button>'
 +'<p class="tp-gennote">Runs on <b>our Studio Engine system</b> — Visio own-host expands the prompt, '
 +'own GPU renders, no weekly limit, no commercial fallback. GPU seat owed: queue receipts say so, '
 +'never a fake render. Nothing posts without Anthony exact approval.</p>'
 +'<div class="tp-log" aria-live="polite">'
 +(S.log.length?S.log.map(function(l){return '<div>'+esc(l)+'</div>'}).join('')
  :'<div><b>Studio log</b> · tap a template, hit Generate — queue receipts land here.</div>')
 +'</div></aside></div></section>'}
function mount(){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.design!=='studio')return;
 var wrap=pv.querySelector('.st-wrap');if(!wrap)return;
 var old=document.getElementById('stTpl');
 var host=document.createElement('div');host.innerHTML=html();
 if(old)old.replaceWith(host.firstChild);
 else wrap.insertBefore(host.firstChild,wrap.firstChild);
}
function paintMonitor(x){
 var img=document.getElementById('stMonImg');
 if(img)img.src=x.img;
 var cap=document.getElementById('stCap');
 if(cap)cap.innerHTML='<b>'+esc(x.t.replace(/<[^>]+>/g,''))+'</b> · '+esc(x.s)}
function arm(id){
 var x=ALL.filter(function(v){return v.id===id})[0];if(!x)return;
 S.tpl=id;S.prompt=x.p;S.aspect=x.aspect;S.dur=x.dur;
 S.mode='Generate Video';S.model='wan22-5b';save();mount();paintMonitor(x);
 var btn=document.querySelector('[data-staspect="'+x.aspect+'"]');
 if(btn&&!btn.classList.contains('on')){btn.click();
  setTimeout(function(){mount();paintMonitor(x)},80)}
 logLine('Armed template '+x.t.replace(/<[^>]+>/g,'')+' · '+x.aspect+' '+x.dur+'s');mount();
 var gen=document.querySelector('#stTpl .tp-gen');
 if(gen&&window.innerWidth<981)gen.scrollIntoView({block:'start',behavior:'smooth'})}
function generate(){
 var t=tpl();
 var prompt=(document.getElementById('tpPrompt')||{}).value||S.prompt||t.p;
 prompt=String(prompt).trim().slice(0,800)||t.p;S.prompt=prompt;save();
 var kind=S.mode.indexOf('Image')>-1?'image':'video';
 logLine('Queued '+t.t.replace(/<[^>]+>/g,'')+' · '+S.model+' · '+S.aspect+' '+S.dur+'s '+S.res);
 mount();
 var body={prompt:prompt,kind:kind,profile:S.model,
  frames:kind==='video'?Math.round(S.dur*12):1,
  flow:{template:t.id,category:t.cat,aspect:S.aspect,duration:S.dur,
   resolution:S.res,audio:S.audio,format:S.format,enhance:S.enhance,
   references:S.refs.length,source:'studio-templates'}};
 return fetch('/api/status?studio=1&action=queue',{method:'POST',
  headers:{'content-type':'application/json'},body:JSON.stringify(body)})
 .then(function(r){return r.json().then(function(j){return{st:r.status,j:j}})})
 .then(function(x){var rc=x.j&&x.j.receipt;
  if(rc)logLine('Receipt '+String(rc.id).slice(0,8)+' · '+rc.status+' · engine '+rc.engine
   +(rc.note?' · '+rc.note:''));
  else logLine('Backend said '+(x.j&&x.j.error?x.j.error:'HTTP '+x.st)
   +' — Allow signed-in / Deny unauthenticated, no fake render');
  mount()})
 .catch(function(){logLine('Queued locally — Studio backend unreachable from this preview, '
  +'no fake render claimed. Deploy + sign in to render on Studio Engine.');mount()})}
document.addEventListener('click',function(e){
 if(!e.target.closest||!e.target.closest('#stTpl'))return;
 var q=function(s){return e.target.closest(s)},el;
 if(q('#tpMin')){S.closed=!S.closed;save();mount();return}
 if(el=q('[data-tpl]')){arm(el.dataset.tpl);return}
 if(q('#tpDurUp')){S.dur=Math.min(15,S.dur+1);save();mount();return}
 if(q('#tpDurDown')){S.dur=Math.max(3,S.dur-1);save();mount();return}
 if(q('#tpAudio')){S.audio=!S.audio;save();mount();return}
 if(q('#tpEnhance')){S.enhance=!S.enhance;save();mount();return}
 if(q('#tpGo')){generate();return}
});
document.addEventListener('change',function(e){
 if(!e.target.closest||!e.target.closest('#stTpl'))return;
 var id=e.target.id;
 if(id==='tpMode'){S.mode=e.target.value;
  if(S.mode.indexOf('Image')>-1&&S.model.indexOf('wan')===0)S.model='flux-schnell';
  if(S.mode.indexOf('Video')>-1&&S.model==='flux-schnell')S.model='wan22-5b';
  save();mount();return}
 if(id==='tpModel'){S.model=e.target.value;save();return}
 if(id==='tpAspect'){S.aspect=e.target.value;save();
  var btn=document.querySelector('[data-staspect="'+S.aspect+'"]');
  if(btn&&!btn.classList.contains('on'))btn.click();return}
 if(id==='tpRes'){S.res=e.target.value;save();return}
 if(id==='tpFormat'){S.format=e.target.value;save();return}
 if(e.target.hasAttribute&&e.target.hasAttribute('data-tpref')){
  var files=[].slice.call(e.target.files||[]).slice(0,3);
  files.forEach(function(f){if(f.type.indexOf('image/')===0)
   S.refs.push(URL.createObjectURL(f))});
  S.refs=S.refs.slice(-3);
  logLine(files.length+' reference'+(files.length===1?'':'s')+' added · guides the generation');
  mount();return}
});
document.addEventListener('input',function(e){
 if(e.target.id==='tpPrompt'){S.prompt=e.target.value;save()}});
/* hover-play live clips */
document.addEventListener('mouseover',function(e){
 var c=e.target.closest&&e.target.closest('#stTpl .tp-card');
 if(!c)return;var v=c.querySelector('video');
 if(v&&v.paused)v.play().catch(function(){})});
document.addEventListener('mouseout',function(e){
 var c=e.target.closest&&e.target.closest('#stTpl .tp-card');
 if(!c||c.contains(e.relatedTarget))return;var v=c.querySelector('video');
 if(v&&!v.paused)v.pause()});
var pv=document.getElementById('pageView');
if(pv)new MutationObserver(function(){
 if(pv.dataset.design==='studio'&&pv.querySelector('.st-wrap')
  &&!document.getElementById('stTpl'))mount();
}).observe(pv,{childList:true,subtree:true});
window.__visionStudioTemplates={
 templates:function(){return ALL.map(function(x){return x.id})},
 categories:function(){return CATS.map(function(c){return c.name})},
 arm:arm,generate:generate,mount:mount,
 state:function(){return{tpl:S.tpl,mode:S.mode,model:S.model,aspect:S.aspect,
  dur:S.dur,closed:S.closed,log:S.log.slice(),count:ALL.length}}};
})();
