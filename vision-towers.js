/* Vision Towers hyper 3D — gen-x center, GPU/cloud nodes attached to the board, real logos.
   Wraps __hyperPage for the towers slug only; every other page, the
   Overview deck, sidebar and orb are untouched. Honest statuses only:
   no GPU is seated yet, no hourly bills, no Brev.
   Anthony Dec 26 video: "make it dark theme now" — Towers defaults to
   night onyx; the day ultra-white toggle stays (deck switch + in-page
   pill) and an explicit day choice is never overridden. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* Dark default, day preserved: an explicit choice (?mode=, deck switch,
   or the in-page pill, this session) always wins; otherwise opening
   Towers seats night onyx instead of the deck's day default. */
function twExplicit(){try{return sessionStorage.getItem('vision-tw-explicit')==='1'||/[?&]mode=(day|night)/.test(location.search)}catch(e){return false}}
function twMarkExplicit(){try{sessionStorage.setItem('vision-tw-explicit','1')}catch(e){}}
function twMode(){return document.body&&document.body.dataset.mode==='day'?'day':'night'}
function twApply(m){
 if(window.__visionG&&window.__visionG.applyMode)window.__visionG.applyMode(m);
 else if(document.body)document.body.dataset.mode=m;
 var b=document.querySelector('[data-tw3-theme]');
 if(b)b.innerHTML=m==='day'?'☾ <b>NIGHT · ONYX</b>':'☀ <b>DAY · ULTRA WHITE</b>';
}
function twNightDefault(){if(!twExplicit()&&twMode()!=='night')twApply('night')}
document.addEventListener('click',function(e){
 if(e.target.closest&&e.target.closest('#modeSwitch'))twMarkExplicit();
},true);

/* Real brand logos: embedded BrandLogos map (no favicon service, no external).
   Colab/Azure/Studio Engine marks drawn as inline SVG (not in the embedded map);
   Selena = crystal eye orb asset; gen-x = Ollama logo. */
var MARKS={
 colab:'<svg viewBox="0 0 48 32" aria-hidden="true"><path fill="#E8710A" d="M13.5 3.2A12.8 12.8 0 0 0 4.6 25l4.3-4.3a6.7 6.7 0 0 1 0-9.5L4.6 6.9A12.8 12.8 0 0 1 13.5 3.2z"/><path fill="#F9AB00" d="M34.5 28.8A12.8 12.8 0 0 0 43.4 7l-4.3 4.3a6.7 6.7 0 0 1 0 9.5l4.3 4.3a12.8 12.8 0 0 1-8.9 3.7z"/><path fill="#E8710A" d="M30.6 3.2a12.8 12.8 0 0 1 8.9 3.7l-4.3 4.3a6.7 6.7 0 0 0-9.5 0l-3.1-5.4a12.8 12.8 0 0 1 8-2.6z"/><path fill="#F9AB00" d="M17.4 28.8a12.8 12.8 0 0 1-8.9-3.7l4.3-4.3a6.7 6.7 0 0 0 9.5 0l3.1 5.4a12.8 12.8 0 0 1-8 2.6z"/></svg>',
 azure:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#0078D4" d="M27.8 5.6 14.6 38.4h9.1l3-8.6 11 8.6h7.7L31.6 5.6z"/><path fill="#3CCBF4" d="M20.6 5.6 6.2 38.4h8.4l9.1-23.2-3.1-9.6z"/><path fill="#114A8B" d="m26.7 29.8-3 8.6h13.7l-10.7-8.6z"/></svg>',
 comfy:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="3" width="42" height="42" rx="10" fill="#111"/><path fill="#F5C518" d="M35.5 15.2A14.5 14.5 0 1 0 35.5 32.8l-5.6-4.4a8 8 0 1 1 0-8.8z"/></svg>',
 selena:'<img alt="Selena orb" src="/images/orb-fuller-eye.jpg">',
 genx:'<img alt="Visio fuller eye orb" src="/images/orb-fuller-eye.jpg">'
};
function logoHTML(n,cls){
 cls=cls||'tw3-logo';
 if(n.id==='dead')return '<span class="'+cls+' tw3-logo-row">'
  +logoHTML({id:'oracle',lg:'oracle.com',name:'Oracle'},'tw3-logo sm')
  +logoHTML({id:'azure',name:'Azure'},'tw3-logo sm')
  +logoHTML({id:'google',lg:'google.com',name:'Google'},'tw3-logo sm')+'</span>';
 if(MARKS[n.id])return '<span class="'+cls+' mark">'+MARKS[n.id]+'</span>';
 var src=(window.BrandLogos&&n.lg)?window.BrandLogos.forDomain(n.lg):'';
 if(src)return '<span class="'+cls+'"><img alt="'+esc(n.name)+' logo" src="'+src+'"></span>';
 return '<span class="'+cls+' letter">'+esc(String(n.name||'?').charAt(0))+'</span>';
}
var NODES=[
 {id:'genx',lg:'ollama.com',ic:'🧠',name:'gen-x · Lenovo rig',x:50,y:47,core:true,c:'#22d3ee',st:'warn',stt:'9B EXACT · CPU',
  sub:'Ollama own-host · GPU unverified',
  detail:'The only verified own-host brain: eriktonon/deepseek-v4.1-flash-1017, 9B exact Q4_K_M on CPU. Not 763B/1214, no commercial fallback.',
  spec:['Ollama 0.40.25','9B exact','CPU evidence','Studio Engine not running'],
  next:'SEAT: wake rig · sleep=Never · check-host GPU proof · permanent Tailscale Funnel gateway — never raw :8787 public.'},
 {id:'kaggle',lg:'kaggle.com',ic:'⚡',name:'Kaggle GPU',x:19,y:24,c:'#22d3ee',st:'warn',stt:'SEAT OWED',
  sub:'2× NVIDIA T4 · 16GB · 30 GPU-h/wk',
  detail:'Free batch GPU lane for Studio Engine image/video chunks. 12h is a session ceiling, not a promise. Batch jobs only — never a public tunneled service.',
  spec:['2× T4 16GB','30 h/week','12h session max','batch only'],
  next:'SEAT: Anthony Kaggle account + phone verify, then notebook batch jobs.'},
 {id:'colab',ic:'🔥',name:'Colab free',x:81,y:24,c:'#ff7a18',st:'warn',stt:'SEAT OWED',
  sub:'T4-class · ~12h ceiling',
  detail:'Second free GPU lane for frame-chunk splits. GPU availability varies and state wipes on restart — the router queues honestly around it.',
  spec:['T4-class','~12h ceiling','variable GPU','chunk lane'],
  next:'SEAT: Anthony Google sign-in, notebook batch jobs only.'},
 {id:'cloudflare',lg:'cloudflare.com',ic:'☁️',name:'Cloudflare',x:19,y:67,c:'#ffb020',st:'ok',stt:'CONNECTED',
  sub:'Workers · KV · D1 · preview live',
  detail:'Vision preview + Anthony/FreeChat previews live on Workers. KV vision-preview-kv and D1 vision-preview-db seated Dec 26.',
  spec:['Workers live','KV + D1 seated','R2 owed','no GPU of ours'],
  next:'SEAT: enable R2 in the Cloudflare dashboard (Anthony tap).'},
 {id:'aws',lg:'aws.amazon.com',ic:'🗼',name:'AWS tower',x:81,y:67,c:'#ff2ea6',st:'warn',stt:'CREDITS',
  sub:'willow-tower-aws · t3.small',
  detail:'Proxy/queue/stitch only — never a 9B or GPU host. ~$100 credits, ~$20.43/mo, stop before they exhaust ~Apr 21, 2027.',
  spec:['t3.small','us-east-2','credits-capped','SSH unverified'],
  next:'SEAT: verify SSH/Docker/Tailscale; terminate before credits run out.'},
 {id:'selena',ic:'🎛️',name:'Selena VM',x:29,y:84,c:'#14e0c8',st:'ok',stt:'CONTROL UP',
  sub:'Router · stitch · receipts · no GPU',
  detail:'Control plane: GPU router, ffmpeg stitch, captions, receipts, self-cleansing. No GPU here and none claimed.',
  spec:['router 16/16','ffmpeg stitch','no GPU','receipts'],
  next:'Nothing owed — this tower is doing its job.'},
 {id:'comfy',ic:'🎬',name:'Studio Engine',x:64,y:84,c:'#8b3dff',st:'bad',stt:'NOT RUNNING',
  sub:'Wan 2.2 · FLUX Schnell · RealVisXL',
  detail:'Studio generation backend, wired in code, blocked on hardware: no GPU seated anywhere yet. Model picker + licenses ready, nothing downloaded.',
  spec:['Wan 2.2 A14B','FLUX Schnell','RealVisXL','AnimateDiff+IPAdapter'],
  next:'SEAT: a real GPU lane above + checkpoint, then gateway queue goes live.'},
 {id:'nim',lg:'nvidia.com',ic:'🟢',name:'NVIDIA NIM',x:8.5,y:46,c:'#b6ff2e',st:'dim',stt:'EXPLICIT ONLY',far:true,
  sub:'Free prototyping API',
  detail:'Explicit opt-in per job only. Never a silent fallback for our own models, never a production claim. Brev/hourly GPU stays rejected.',
  spec:['free tier','opt-in only','no Brev','no hourly bills'],
  next:'SEAT: Anthony NVIDIA key into Secure Vault env only.'},
 {id:'dead',ic:'🪦',name:'Oracle · Azure · Google',x:91.5,y:46,c:'#8a93a6',st:'bad',stt:'BLOCKED',far:true,
  sub:'No VM · quota 0 · suspended',
  detail:'Oracle has no VM/A1 capacity, Azure quota is 0, Google Cloud billing is suspended. Router never picks them — shown so nobody fakes them green.',
  spec:['Oracle no VM','Azure quota 0','Google suspended','never routed'],
  next:'Nothing to seat until capacity/billing actually changes.'}
];
var byId={};NODES.forEach(function(n){byId[n.id]=n});
function detailHTML(n){
 return '<div class="tw3-win"><button type="button" data-tw3-min aria-label="Minimize">–</button>'
 +'<button type="button" data-tw3-close aria-label="Close">✕</button></div>'
 +'<h3>'+logoHTML(n,'tw3-logo detail')+' '+esc(n.name)+'</h3><span class="st '+n.st+'">'+esc(n.stt)+'</span>'
 +'<p style="margin-top:8px">'+esc(n.detail)+'</p>'
 +'<div class="spec">'+n.spec.map(function(s){return '<span>'+esc(s)+'</span>'}).join('')+'</div>'
 +'<div class="next">'+esc(n.next)+'</div>';
}
function towersHTML(p,slugs,PAGES){
 var nodes=NODES.filter(function(n){return !n.core}).map(function(n,i){
  return '<button type="button" class="tw3-node'+(n.far?' far':'')+'" data-tw3-node="'+n.id+'" '
  +'style="left:'+n.x+'%;top:'+n.y+'%;--nc:'+n.c+';animation-delay:'+(i*0.55)+'s" aria-label="'+esc(n.name)+'">'
  +logoHTML(n)+'<b>'+esc(n.name)+'</b><small>'+esc(n.sub)+'</small>'
  +'<span class="st '+n.st+'">'+esc(n.stt)+'</span></button>'}).join('');
 var beams=NODES.filter(function(n){return !n.core}).map(function(n){
  return '<line x1="50%" y1="47%" x2="'+n.x+'%" y2="'+n.y+'%" stroke="'+n.c+'" color="'+n.c+'" opacity="'+(n.far?0.35:0.8)+'"/>'}).join('');
 var gpu=[[{id:'kaggle',lg:'kaggle.com',name:'Kaggle'},'Kaggle 2×T4','16GB · 30 GPU-h/week · batch','#22d3ee',80,'SEAT OWED'],
  [{id:'colab',name:'Colab'},'Colab T4-class','~12h ceiling · chunk lane','#ff7a18',55,'SEAT OWED'],
  [{id:'comfy',name:'Studio Engine'},'gen-x Studio Engine','GPU unverified · checkpoint owed','#8b3dff',18,'NOT RUNNING'],
  [{id:'nim',lg:'nvidia.com',name:'NVIDIA'},'NVIDIA NIM','explicit opt-in · never fallback','#b6ff2e',35,'EXPLICIT ONLY']]
  .map(function(g){return '<div class="tw3-gcard" style="--nc:'+g[3]+'">'+logoHTML(g[0],'tw3-logo gcard')+'<b>'+g[1]+'</b><small>'+g[2]+'</small>'
   +'<div class="tw3-vram"><i style="width:'+g[4]+'%"></i></div><small style="margin-top:7px;font-weight:900;letter-spacing:.12em">'+g[5]+'</small></div>'}).join('');
 return '<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '
  +(slugs.indexOf('towers')+1)+' / '+slugs.length+' · TOWERS DESIGN</div>'
  +'<h1>Towers <b>GPU Mesh</b></h1></div>'
  +'<span class="pv-status">● '+esc(p.s)+'</span><button class="pv-back" data-close>← COMMAND DECK</button>'
  +'<button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
  +'<p style="color:var(--dim);margin:0 0 12px">Anthony\'s towers in real depth — gen-x dead center under Visio, free GPU lanes and cloud towers attached to the board around it. Tap any tower. Honest status only: <b>no GPU seated yet, no hourly bills, no Brev.</b></p>'
  +'<div class="tw3"><div class="tw3-scene"><div class="tw3-floor"></div><div class="tw3-horizon"></div><div class="tw3-mesh" aria-hidden="true"></div><div class="tw3-mesh m2" aria-hidden="true"></div>'
  +'<span class="tw3-route" style="left:34%;top:35%;transform:translate(-50%,-50%) rotate(14deg)">route owed</span>'
  +'<span class="tw3-route" style="left:66%;top:35%;transform:translate(-50%,-50%) rotate(-14deg)">route owed</span>'
  +'<span class="tw3-route" style="left:33%;top:58%;transform:translate(-50%,-50%) rotate(-16deg)">route owed</span>'
  +'<span class="tw3-route" style="left:67%;top:58%;transform:translate(-50%,-50%) rotate(16deg)">route owed</span>'
  +'<svg class="tw3-beams" aria-hidden="true">'+beams+'</svg>'
  +'<div class="tw3-pills"><span class="tw3-pill">◎ <b>VISIO</b> MAIN HANDLER</span>'
  +'<span class="tw3-pill">'+logoHTML({id:'ollama',lg:'ollama.com',name:'Ollama'},'tw3-logo pill')+' GEN-X <b>9B EXACT</b></span><span class="tw3-pill">⚡ OWN GPU ROUTER <b>16/16</b></span>'
  +'<span class="tw3-pill">🚫 NO HOURLY BILLS · NO BREV</span>'
  +'<button type="button" class="tw3-pill tw3-theme" data-tw3-theme title="Towers defaults night onyx — tap for day ultra white">'
  +(twMode()==='day'?'☾ <b>NIGHT · ONYX</b>':'☀ <b>DAY · ULTRA WHITE</b>')+'</button></div>'
  +nodes
  +'<div class="tw3-core"><div class="tw3-orbwrap"><i class="tw3-ring r-purple"></i><i class="tw3-ring r-magenta"></i>'
  +'<i class="tw3-ring r-teal"></i><i class="tw3-ring r-hi"></i><div class="tw3-orb" role="img" aria-label="Visio fuller eye orb"></div></div><div class="tw3-prism">'
  +'<div class="tw3-slab">'+logoHTML({id:'ollama',lg:'ollama.com',name:'Ollama'},'tw3-logo slab')+' OLLAMA · 9B EXACT</div><div class="tw3-slab">'+logoHTML({id:'comfy',name:'Studio Engine'},'tw3-logo slab')+' STUDIO ENGINE SEAT</div>'
  +'<div class="tw3-slab">'+logoHTML({id:'tailscale',lg:'tailscale.com',name:'Tailscale'},'tw3-logo slab')+' GATEWAY · FUNNEL OWED</div></div>'
  +'<h2>GEN-X</h2><p>LENOVO RIG · CPU LIVE · GPU UNVERIFIED</p><div class="tw3-shadow"></div></div>'
  +'<div class="tw3-detail min" id="tw3Detail">'+detailHTML(byId.genx)+'</div>'
  +'</div><div class="tw3-gpu">'+gpu+'</div>'
  +'<div class="tw3-foot">How it runs: <b>Visio expands the prompt on gen-x</b> → GPU router splits batch/frame-chunks across Kaggle 2×T4 + Colab (+ gen-x Studio Engine if its GPU proves out) → stitch/captions on Selena VM/AWS → receipt logged. '
  +'Dashed beams = route owed, never fake-live. Permanent gateway is Tailscale Funnel / Cloudflare Tunnel with auth — raw :8787/:8188 never public.</div></div>'
  +'<div class="pv-card" style="margin-top:12px"><h3>ASSOCIATED PAGES →</h3><div class="pv-chips">'
  +p.a.map(function(a){return '<button class="pv-chip" data-page="'+a+'">'+esc(PAGES&&PAGES[a]?PAGES[a].t:a)+'</button>'}).join('')
  +'</div><div class="pv-actions"><button class="pv-back" data-widget="'+p.w+'">SHOW WIDGET ON DECK →</button>'
  +'<button class="pv-back" data-queue="Towers">QUEUE A TOWERS TASK</button></div></div>';
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var pv=document.getElementById('pageView');if(pv)pv.dataset.design=slug;
 if(slug==='towers'){twNightDefault();return towersHTML(p,slugs,PAGES)}
 return prev?prev(slug,p,slugs,PAGES):'';
};
document.addEventListener('click',function(e){
 if(e.target.closest&&e.target.closest('[data-tw3-theme]')){
  twMarkExplicit();twApply(twMode()==='day'?'night':'day');return;
 }
 var node=e.target.closest&&e.target.closest('[data-tw3-node]');
 var detail=document.getElementById('tw3Detail');
 if(node&&detail&&byId[node.dataset.tw3Node]){
  detail.style.display='';detail.classList.remove('min');
  detail.innerHTML=detailHTML(byId[node.dataset.tw3Node]);
  document.querySelectorAll('.tw3-node.sel').forEach(function(x){x.classList.remove('sel')});
  node.classList.add('sel');return;
 }
 if(e.target.closest&&e.target.closest('[data-tw3-close]')&&detail){detail.style.display='none';return}
 if(e.target.closest&&e.target.closest('[data-tw3-min]')&&detail){detail.classList.toggle('min')}
});
window.__visionTowers={nodes:NODES,render:towersHTML};
/* Deck may have rendered Towers before this file loaded — re-open it.
   brand-logos.js loads AFTER this file in command.html, so a first
   render bakes letter fallbacks; re-open once logos are in (and on
   window load as a backstop) so real logos replace the letters. */
function twReopen(){
 if(location.hash==='#page/towers'&&window.__visionFlow)window.__visionFlow.openPage('towers');
}
twReopen();
if(!window.BrandLogos){
 var twTries=0,twWait=setInterval(function(){
  if(window.BrandLogos||++twTries>40){clearInterval(twWait);if(window.BrandLogos)twReopen()}
 },150);
 window.addEventListener('load',function(){if(window.BrandLogos)twReopen()});
}
})();
