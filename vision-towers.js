/* Vision Towers hyper 3D — gen-x center, GPU/cloud nodes in depth.
   Wraps __hyperPage for the towers slug only; every other page, the
   Overview deck, sidebar and orb are untouched. Honest statuses only:
   no GPU is seated yet, no hourly bills, no Brev. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var NODES=[
 {id:'genx',ic:'🧠',name:'gen-x · Lenovo rig',x:50,y:47,core:true,c:'#22d3ee',st:'warn',stt:'9B EXACT · CPU',
  sub:'Ollama own-host · GPU unverified',
  detail:'The only verified own-host brain: eriktonon/deepseek-v4.1-flash-1017, 9B exact Q4_K_M on CPU. Not 763B/1214, no commercial fallback.',
  spec:['Ollama 0.40.25','9B exact','CPU evidence','ComfyUI not running'],
  next:'SEAT: wake rig · sleep=Never · check-host GPU proof · permanent Tailscale Funnel gateway — never raw :8787 public.'},
 {id:'kaggle',ic:'⚡',name:'Kaggle GPU',x:15,y:27,c:'#22d3ee',st:'warn',stt:'SEAT OWED',
  sub:'2× NVIDIA T4 · 16GB · 30 GPU-h/wk',
  detail:'Free batch GPU lane for ComfyUI image/video chunks. 12h is a session ceiling, not a promise. Batch jobs only — never a public tunneled service.',
  spec:['2× T4 16GB','30 h/week','12h session max','batch only'],
  next:'SEAT: Anthony Kaggle account + phone verify, then notebook batch jobs.'},
 {id:'colab',ic:'🔥',name:'Colab free',x:85,y:27,c:'#ff7a18',st:'warn',stt:'SEAT OWED',
  sub:'T4-class · ~12h ceiling',
  detail:'Second free GPU lane for frame-chunk splits. GPU availability varies and state wipes on restart — the router queues honestly around it.',
  spec:['T4-class','~12h ceiling','variable GPU','chunk lane'],
  next:'SEAT: Anthony Google sign-in, notebook batch jobs only.'},
 {id:'cloudflare',ic:'☁️',name:'Cloudflare',x:17,y:64,c:'#ffb020',st:'ok',stt:'CONNECTED',
  sub:'Workers · KV · D1 · preview live',
  detail:'Vision preview + Anthony/FreeChat previews live on Workers. KV vision-preview-kv and D1 vision-preview-db seated Dec 26.',
  spec:['Workers live','KV + D1 seated','R2 owed','no GPU of ours'],
  next:'SEAT: enable R2 in the Cloudflare dashboard (Anthony tap).'},
 {id:'aws',ic:'🗼',name:'AWS tower',x:83,y:64,c:'#ff2ea6',st:'warn',stt:'CREDITS',
  sub:'willow-tower-aws · t3.small',
  detail:'Proxy/queue/stitch only — never a 9B or GPU host. ~$100 credits, ~$20.43/mo, stop before they exhaust ~Apr 21, 2027.',
  spec:['t3.small','us-east-2','credits-capped','SSH unverified'],
  next:'SEAT: verify SSH/Docker/Tailscale; terminate before credits run out.'},
 {id:'selena',ic:'🎛️',name:'Selena VM',x:29,y:84,c:'#14e0c8',st:'ok',stt:'CONTROL UP',
  sub:'Router · stitch · receipts · no GPU',
  detail:'Control plane: GPU router, ffmpeg stitch, captions, receipts, self-cleansing. No GPU here and none claimed.',
  spec:['router 16/16','ffmpeg stitch','no GPU','receipts'],
  next:'Nothing owed — this tower is doing its job.'},
 {id:'comfy',ic:'🎬',name:'ComfyUI',x:64,y:84,c:'#8b3dff',st:'bad',stt:'NOT RUNNING',
  sub:'Wan 2.2 · FLUX Schnell · RealVisXL',
  detail:'Studio generation backend, wired in code, blocked on hardware: no GPU seated anywhere yet. Model picker + licenses ready, nothing downloaded.',
  spec:['Wan 2.2 A14B','FLUX Schnell','RealVisXL','AnimateDiff+IPAdapter'],
  next:'SEAT: a real GPU lane above + checkpoint, then gateway queue goes live.'},
 {id:'nim',ic:'🟢',name:'NVIDIA NIM',x:7,y:46,c:'#b6ff2e',st:'dim',stt:'EXPLICIT ONLY',far:true,
  sub:'Free prototyping API',
  detail:'Explicit opt-in per job only. Never a silent fallback for our own models, never a production claim. Brev/hourly GPU stays rejected.',
  spec:['free tier','opt-in only','no Brev','no hourly bills'],
  next:'SEAT: Anthony NVIDIA key into Secure Vault env only.'},
 {id:'dead',ic:'🪦',name:'Oracle · Azure · Google',x:93,y:46,c:'#8a93a6',st:'bad',stt:'BLOCKED',far:true,
  sub:'No VM · quota 0 · suspended',
  detail:'Oracle has no VM/A1 capacity, Azure quota is 0, Google Cloud billing is suspended. Router never picks them — shown so nobody fakes them green.',
  spec:['Oracle no VM','Azure quota 0','Google suspended','never routed'],
  next:'Nothing to seat until capacity/billing actually changes.'}
];
var byId={};NODES.forEach(function(n){byId[n.id]=n});
function detailHTML(n){
 return '<div class="tw3-win"><button type="button" data-tw3-min aria-label="Minimize">–</button>'
 +'<button type="button" data-tw3-close aria-label="Close">✕</button></div>'
 +'<h3>'+n.ic+' '+esc(n.name)+'</h3><span class="st '+n.st+'">'+esc(n.stt)+'</span>'
 +'<p style="margin-top:8px">'+esc(n.detail)+'</p>'
 +'<div class="spec">'+n.spec.map(function(s){return '<span>'+esc(s)+'</span>'}).join('')+'</div>'
 +'<div class="next">'+esc(n.next)+'</div>';
}
function towersHTML(p,slugs,PAGES){
 var nodes=NODES.filter(function(n){return !n.core}).map(function(n,i){
  return '<button type="button" class="tw3-node'+(n.far?' far':'')+'" data-tw3-node="'+n.id+'" '
  +'style="left:'+n.x+'%;top:'+n.y+'%;--nc:'+n.c+';animation-delay:'+(i*0.55)+'s" aria-label="'+esc(n.name)+'">'
  +'<span class="ic">'+n.ic+'</span><b>'+esc(n.name)+'</b><small>'+esc(n.sub)+'</small>'
  +'<span class="st '+n.st+'">'+esc(n.stt)+'</span></button>'}).join('');
 var beams=NODES.filter(function(n){return !n.core}).map(function(n){
  return '<line x1="50%" y1="47%" x2="'+n.x+'%" y2="'+n.y+'%" stroke="'+n.c+'" color="'+n.c+'" opacity="'+(n.far?0.35:0.8)+'"/>'}).join('');
 var gpu=[['⚡ Kaggle 2×T4','16GB · 30 GPU-h/week · batch','#22d3ee',80,'SEAT OWED'],
  ['🔥 Colab T4-class','~12h ceiling · chunk lane','#ff7a18',55,'SEAT OWED'],
  ['🧠 gen-x ComfyUI','GPU unverified · checkpoint owed','#8b3dff',18,'NOT RUNNING'],
  ['🟢 NVIDIA NIM','explicit opt-in · never fallback','#b6ff2e',35,'EXPLICIT ONLY']]
  .map(function(g){return '<div class="tw3-gcard" style="--nc:'+g[2]+'"><b>'+g[0]+'</b><small>'+g[1]+'</small>'
   +'<div class="tw3-vram"><i style="width:'+g[3]+'%"></i></div><small style="margin-top:7px;font-weight:900;letter-spacing:.12em">'+g[4]+'</small></div>'}).join('');
 return '<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '
  +(slugs.indexOf('towers')+1)+' / '+slugs.length+' · TOWERS DESIGN</div>'
  +'<h1>Towers <b>GPU Mesh</b></h1></div>'
  +'<span class="pv-status">● '+esc(p.s)+'</span><button class="pv-back" data-close>← COMMAND DECK</button>'
  +'<button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
  +'<p style="color:var(--dim);margin:0 0 12px">Anthony\'s towers in real depth — gen-x dead center under Visio, free GPU lanes and cloud towers floating around it. Tap any tower. Honest status only: <b>no GPU seated yet, no hourly bills, no Brev.</b></p>'
  +'<div class="tw3"><div class="tw3-scene"><div class="tw3-floor"></div><div class="tw3-horizon"></div>'
  +'<svg class="tw3-beams" aria-hidden="true">'+beams+'</svg>'
  +'<div class="tw3-pills"><span class="tw3-pill">◎ <b>VISIO</b> MAIN HANDLER</span>'
  +'<span class="tw3-pill">🧠 GEN-X <b>9B EXACT</b></span><span class="tw3-pill">⚡ OWN GPU ROUTER <b>16/16</b></span>'
  +'<span class="tw3-pill">🚫 NO HOURLY BILLS · NO BREV</span></div>'
  +nodes
  +'<div class="tw3-core"><div class="tw3-orb"></div><div class="tw3-prism">'
  +'<div class="tw3-slab">🧠 OLLAMA · 9B EXACT</div><div class="tw3-slab">🎬 COMFYUI SEAT</div>'
  +'<div class="tw3-slab">🔐 GATEWAY · FUNNEL OWED</div></div>'
  +'<h2>GEN-X</h2><p>LENOVO RIG · CPU LIVE · GPU UNVERIFIED</p><div class="tw3-shadow"></div></div>'
  +'<div class="tw3-detail min" id="tw3Detail">'+detailHTML(byId.genx)+'</div>'
  +'</div><div class="tw3-gpu">'+gpu+'</div>'
  +'<div class="tw3-foot">How it runs: <b>Visio expands the prompt on gen-x</b> → GPU router splits batch/frame-chunks across Kaggle 2×T4 + Colab (+ gen-x ComfyUI if its GPU proves out) → stitch/captions on Selena VM/AWS → receipt logged. '
  +'Dashed beams = route owed, never fake-live. Permanent gateway is Tailscale Funnel / Cloudflare Tunnel with auth — raw :8787/:8188 never public.</div></div>'
  +'<div class="pv-card" style="margin-top:12px"><h3>ASSOCIATED PAGES →</h3><div class="pv-chips">'
  +p.a.map(function(a){return '<button class="pv-chip" data-page="'+a+'">'+esc(PAGES&&PAGES[a]?PAGES[a].t:a)+'</button>'}).join('')
  +'</div><div class="pv-actions"><button class="pv-back" data-widget="'+p.w+'">SHOW WIDGET ON DECK →</button>'
  +'<button class="pv-back" data-queue="Towers">QUEUE A TOWERS TASK</button></div></div>';
}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var pv=document.getElementById('pageView');if(pv)pv.dataset.design=slug;
 if(slug==='towers')return towersHTML(p,slugs,PAGES);
 return prev?prev(slug,p,slugs,PAGES):'';
};
document.addEventListener('click',function(e){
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
/* Deck may have rendered Towers before this file loaded — re-open it. */
if(location.hash==='#page/towers'&&window.__visionFlow)window.__visionFlow.openPage('towers');
})();
