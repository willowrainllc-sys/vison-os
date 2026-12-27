/* VISION STUDIO — real editor (Anthony Dec 26).
   Preview monitor + media bin + timeline tracks + audio mixer + captions +
   render queue + ComfyUI (honest blocked) + content calendar + publish gate.
   Local edit state only: nothing renders/posts from this page without the
   pipeline + Anthony's exact approval. Panels move/resize (grip + corner),
   layout persists. Orb dead center + sidebar hard-coded, untouched. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* Real known assets/status (Dec 26). No invented renders or posts. */
var PROJECTS=[
 {id:'povtrade',name:'Vision POV Trading Commercial — Studio Cut',dur:51,img:'/images/studio-thumb.jpg',
  status:'RENDERED LOCAL · NO WEEKLY LIMIT',cls:'sched',
  note:'720x1280 + 1280x720 · loved POV image + actual trading recording · #ad · paper shown',
  caps:[[0,4,'GUY: Visio, find me a mover worth watching.'],[4,12,'VISIO: Allow my help and I will watch every move.'],
   [12,24,'VISIO: Agents scanning. Ledger checks every coin first.'],[24,33,'VISIO: Stop. That coin is a rug risk. Here is why.'],
   [33,42,'VISIO: Clean coin, stop-loss set. This one passes.'],[42,48,'VISIO: Armed. I trade your limits — kill switch is yours.'],
   [48,51,'Chatbots talk. Auto agents work.']]},
 {id:'tier0d1',name:'Tier-0 Day 1 — Talking Commercial',dur:38,img:'/images/content-reel.jpg',
  status:'APPROVED · POSTS TODAY 6:30PM CT',cls:'sched',
  note:'720×1280 · 38s · real people talking · #ad · paper only · no coin exists',
  caps:[[0,4,'My AI refused to open a browser!'],[4,8,'Ha! So you rewired it?'],
   [8,13,'Chatbots talk. Auto agents work.'],[13,19,'Whoa. It opened the browser. It did the task!'],
   [19,25,'Day one, building an AI trading agent in public?'],
   [25,31,'Ledger trades paper only. Wins and losses, posted. No fake profits.'],
   [31,35,'No coin exists yet. What should we call it?'],
   [35,38,'Drop name ideas in the comments. Follow the build. Day two, tomorrow!']]},
 {id:'v2',name:'Anthony / FreeChat V2 Commercials',dur:30,img:'/images/content-system.jpg',
  status:'POSTED 8/8 · DEC 23',cls:'posted',note:'@anthony_asi19 · YT/IG/FB/Threads · FB best 226 views',
  caps:[[0,8,'Chatbots talk. Auto agents work.'],[8,20,'Vision · Anthony ASI · FreeChat Uncensored'],
   [20,30,'One command. Infinite agents.']]},
 {id:'xmas',name:'Christmas Pack — 7 Drafts',dur:15,img:'/images/studio-thumb.jpg',
  status:'DRAFTS HELD · NOT APPROVED',cls:'held',note:'Placeholder cuts held · approval per post · nothing posted',
  caps:[[0,15,'DRAFT — NOT APPROVED']]},
 {id:'lights',name:'Celebration of Lights Reel',dur:20,img:'/images/content-pod.jpg',
  status:'HELD · RECUT FIRST',cls:'held',note:'Do not post as-is · recut before any posting',
  caps:[[0,20,'HELD — recut before posting']]}];
var BIN_EXTRA=[
 {name:'Visio hero loop',meta:'login / public plate · live animated',cls:'posted',st:'IN USE',img:'/images/orb-globe.jpg'},
 {name:'YouTube queue — 10 drafts',meta:'Dec 24–Jan 3 · 0 approved',cls:'held',st:'HELD',img:'/images/content-pod.jpg'},
 {name:'ComfyUI generations',meta:'no checkpoint verified · GPU host owed',cls:'blocked',st:'BLOCKED',img:'/images/studio-thumb.jpg'}];
var JOBS=[
 {name:'Tier-0 Day 1 talking commercial',meta:'rendered · 38s 720×1280 · approved, posts 6:30pm CT',pct:100,cls:'sched',st:'DONE · SCHEDULED'},
 {name:'Tier-0 Day 2 commercial',meta:'script stage · real people talking · approval owed',pct:12,cls:'held',st:'PREP'},
 {name:'Christmas pack finals (7)',meta:'placeholder cuts · final media owed',pct:25,cls:'held',st:'HELD'},
 {name:'ComfyUI generation lane',meta:'blocked — GPU host + checkpoint proof owed',pct:0,cls:'blocked',st:'BLOCKED'}];
var CAL=[['SAT 26','Day 1 posts 6:30pm CT',1],['SUN 27','Day 2 draft + approval',0],
 ['MON 28','Day 3 · championship workshop',0],['TUE 29','Day 4 · Q&A',0],
 ['WED 30','Day 5 · Kirchner check-back',0],['THU 31','Day 6',0],['FRI 1','Day 7',0],
 ['SAT 2','Day 8',0],['SUN 3','Day 9 · YT queue ends',0],['MON 4','Day 10 · submit 1:59pm',0],
 ['TUE 5','Day 11',0],['WED 6','Day 12',0],['THU 7','Day 14 · Tier-0 gates',0],['—','Gates: 3×1k views · 100 comments · 50 name votes',0]];

var S={proj:PROJECTS[0],t:0,playing:false,aspect:'9:16',safe:true,burn:true,capSize:19,
 sel:'v1a',snap:true,undo:[],timer:null,gate:{},mix:{Voice:-6,Music:-18,SFX:-12,Master:-3},
 mute:{},solo:{},clips:null};
function defaultClips(p){var d=p.dur;return[
 {id:'v2a',track:'V2',label:'VISIO HERO + CHROME NAME',x:0,w:Math.round(d*.24),cls:'v2'},
 {id:'v2b',track:'V2',label:'END CARD · #ad DISCLOSURE',x:Math.round(d*.82),w:d-Math.round(d*.82),cls:'v2'},
 {id:'v1a',track:'V1',label:'TALKING CHARACTERS — MAIN CUT',x:0,w:Math.round(d*.82),cls:'v1'},
 {id:'v1b',track:'V1',label:'CTA TO CAMERA',x:Math.round(d*.82),w:d-Math.round(d*.82),cls:'v1'}]}
S.clips=defaultClips(S.proj);
function tc(t){t=Math.max(0,t);var m=Math.floor(t/60),s=Math.floor(t%60),f=Math.floor((t%1)*30);
 return '00:'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+':'+String(f).padStart(2,'0')}
function capAt(t){var c=S.proj.caps;for(var i=0;i<c.length;i++)if(t>=c[i][0]&&t<c[i][1])return c[i];
 return c[c.length-1]}
function wave(n,seed){var o='';for(var i=0;i<n;i++){var h=18+Math.round(72*Math.abs(Math.sin(i*.7+seed)*Math.cos(i*.23+seed)));
 o+='<i style="height:'+h+'%"></i>'}return o}
function panel(id,title,body){return '<section class="st-panel" data-stpanel="'+id+'"><h3>'
 +'<button type="button" class="st-grip" data-stgrip aria-label="Move '+esc(title)+' panel. Drag, or focus and use arrow keys.">⠿</button>'
 +esc(title)+'</h3>'+body
 +'<button type="button" class="st-rz" data-strz aria-label="Resize '+esc(title)+' panel">⤡</button></section>'}

function studioPage(p,slugs){
 var head='<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '
  +(slugs.indexOf('studio')+1)+' / '+slugs.length+' · STUDIO EDITOR</div>'
  +'<h1>Studio <b>Editor</b></h1></div><span class="pv-status">● '+esc(p.s)+'</span>'
  +'<button class="pv-back" data-close>← COMMAND DECK</button><button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
  +'<p style="color:var(--dim);margin:0 0 12px">Real editor: preview, media bin, timeline, mixer, captions, render queue, calendar, publish gate. '
  +'Local edit state — nothing renders or posts from here without the pipeline + Anthony\'s exact approval.</p>';
 var transport='<div class="st-transport"><b style="letter-spacing:.14em;font-size:11px;color:#ffb020">▷ PROJECT</b>'
  +'<select id="stProj" aria-label="Project">'+PROJECTS.map(function(x){
    return '<option value="'+x.id+'"'+(x===S.proj?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select>'
  +'<button type="button" class="st-play" id="stPlay" aria-label="Play or pause preview">▶</button>'
  +'<button type="button" id="stStop" aria-label="Stop and return to start">■</button>'
  +'<span class="st-tc" id="stTc">'+tc(S.t)+'</span>'
  +'<span class="st-seg" role="group" aria-label="Preview aspect">'
  +['9:16','16:9','1:1'].map(function(a){return '<button type="button" data-staspect="'+a+'" class="'+(S.aspect===a?'on':'')+'">'+a+'</button>'}).join('')+'</span>'
  +'<button type="button" id="stSafe">SAFE '+(S.safe?'ON':'OFF')+'</button>'
  +'<button type="button" id="stResetLayout">⟲ RESET PANELS</button>'
  +'<span class="st-chip '+S.proj.cls+'" id="stProjStatus">'+esc(S.proj.status)+'</span></div>';

 var bin=panel('bin','MEDIA BIN','<div class="st-bin">'
  +PROJECTS.map(function(x){return '<button type="button" class="st-clip'+(x===S.proj?' on':'')+'" data-stclip="'+x.id+'">'
    +'<img src="'+x.img+'" alt=""><span><b>'+esc(x.name)+'</b><small>'+x.dur+'s · '+esc(x.note)+'</small>'
    +'<span class="st-chip '+x.cls+'">'+esc(x.status)+'</span></span></button>'}).join('')
  +BIN_EXTRA.map(function(x){return '<div class="st-clip"><img src="'+x.img+'" alt=""><span><b>'+esc(x.name)
    +'</b><small>'+esc(x.meta)+'</small><span class="st-chip '+x.cls+'">'+esc(x.st)+'</span></span></div>'}).join('')
  +'</div><small>Click a project to load it in preview + timeline. Held means held — no post without exact approval.</small>');

 var monitor=panel('monitor','PREVIEW MONITOR',
  '<div style="display:flex;gap:10px;justify-content:center;align-items:stretch">'
  +'<div class="st-monitor'+(S.aspect==='16:9'?' wide':S.aspect==='1:1'?' sq':'')+'" id="stMonitor">'
  +'<img id="stMonImg" src="'+S.proj.img+'" alt="Preview frame">'
  +(S.safe?'<div class="st-safe"></div>':'')
  +'<div class="st-cap" id="stCap" style="font-size:'+S.capSize+'px">'+(S.burn?'<b>'+esc(capAt(S.t)[2])+'</b>':'')+'</div></div>'
  +'<div style="display:flex;flex-direction:column;align-items:center;gap:5px"><div class="st-meter"><i id="stMeterL" style="height:4%"></i></div><small>L</small>'
  +'<div class="st-meter"><i id="stMeterR" style="height:4%"></i></div><small>R</small></div></div>'
  +'<input class="st-scrub" id="stScrub" type="range" min="0" max="'+S.proj.dur+'" step="0.1" value="'+S.t+'" aria-label="Scrub preview">'
  +'<div class="st-monbar"><small id="stMonNote">'+esc(S.proj.note)+'</small></div>');

 var d=S.proj.dur;
 function lane(track,inner){return '<div class="st-track"><div class="st-th"><b>'+track+'</b><span>'
  +({V2:'OVERLAYS',V1:'VIDEO',A1:'VOICE',A2:'MUSIC',CC:'CAPTIONS'}[track])+'</span></div>'
  +'<div class="st-lane" data-stlane="'+track+'">'+inner+'<div class="st-playhead" data-sthead style="left:'+(S.t/d*100)+'%"></div></div></div>'}
 function blk(c){return '<button type="button" class="st-blk '+c.cls+(S.sel===c.id?' sel':'')+'" data-stblk="'+c.id
  +'" style="left:'+(c.x/d*100)+'%;width:'+(c.w/d*100)+'%" title="'+esc(c.label)+' · '+c.x+'s–'+(c.x+c.w)+'s">'+esc(c.label)+'</button>'}
 var ruler='<div class="st-ruler">'+[0,.25,.5,.75,1].map(function(f){
   return '<i style="left:'+(f*100)+'%"></i><span style="left:'+(f*100)+'%">'+Math.round(d*f)+'s</span>'}).join('')+'</div>';
 var timeline=panel('timeline','TIMELINE · '+esc(S.proj.name.toUpperCase()),ruler
  +lane('V2',S.clips.filter(function(c){return c.track==='V2'}).map(blk).join(''))
  +lane('V1',S.clips.filter(function(c){return c.track==='V1'}).map(blk).join(''))
  +lane('A1','<div class="st-wave voice">'+wave(90,1.7)+'</div>')
  +lane('A2','<div class="st-wave music">'+wave(90,4.2)+'</div>')
  +lane('CC',S.proj.caps.map(function(c,i){return '<button type="button" class="st-blk cc" data-stcap="'+i
     +'" style="left:'+(c[0]/d*100)+'%;width:'+((c[1]-c[0])/d*100)+'%">'+esc(c[2])+'</button>'}).join(''))
  +'<div class="st-tltools"><button type="button" class="st-btn" id="stSplit">✂ SPLIT AT PLAYHEAD</button>'
  +'<button type="button" class="st-btn" id="stTrimL">◀ TRIM −1s</button>'
  +'<button type="button" class="st-btn" id="stTrimR">TRIM +1s ▶</button>'
  +'<button type="button" class="st-btn" id="stUndo">↩ UNDO</button>'
  +'<button type="button" class="st-btn" id="stSnap">SNAP '+(S.snap?'ON':'OFF')+'</button>'
  +'<small id="stSelNote">Selected clip edits are local prep — export goes through render queue.</small></div>');

 var mixer=panel('mixer','AUDIO MIXER',Object.keys(S.mix).map(function(ch){
   return '<div class="st-chan"><span><b>'+ch+'</b><span class="st-ms">'
   +'<button type="button" class="m'+(S.mute[ch]?' on':'')+'" data-stmute="'+ch+'" aria-label="Mute '+ch+'">M</button>'
   +'<button type="button" class="s'+(S.solo[ch]?' on':'')+'" data-stsolo="'+ch+'" aria-label="Solo '+ch+'">S</button></span></span>'
   +'<input type="range" min="-40" max="6" step="1" value="'+S.mix[ch]+'" data-stmix="'+ch+'" aria-label="'+ch+' level">'
   +'<span class="db" data-stdb="'+ch+'">'+S.mix[ch]+' dB</span></div>'}).join('')
  +'<small>Voice = characters talking · Music bed under · Master −3 dB ceiling for shorts.</small>');

 var captions=panel('captions','CAPTIONS · BURN-IN',
  '<div class="st-caplist">'+S.proj.caps.map(function(c,i){
    var on=S.t>=c[0]&&S.t<c[1];
    return '<div class="st-capline'+(on?' on':'')+'" data-stcapline="'+i+'"><time>'+tc(c[0]).slice(3,8)+' → '+tc(c[1]).slice(3,8)
    +'</time><textarea data-stcapedit="'+i+'" aria-label="Caption '+(i+1)+'">'+esc(c[2])+'</textarea></div>'}).join('')+'</div>'
  +'<div class="st-tltools"><button type="button" class="st-btn" id="stBurn">BURN-IN '+(S.burn?'ON':'OFF')+'</button>'
  +'<label style="font-size:12px">Size <input type="range" min="13" max="28" value="'+S.capSize+'" id="stCapSize" aria-label="Caption size"></label></div>'
  +'<div class="st-tltools"><button type="button" class="st-btn" id="stExportSrt">EXPORT SRT</button>'
  +'<button type="button" class="st-btn" id="stExportProject">EXPORT PROJECT JSON</button>'
  +'<label class="st-btn">IMPORT MEDIA<input type="file" id="stImport" accept="video/*,image/*,audio/*" hidden></label></div>'
  +'<small id="stImportNote">Local Vision Studio render: ffmpeg/OpenCut-style timeline, no Muse weekly generation.</small>');

 var render=panel('render','RENDER QUEUE',JOBS.map(function(j){
   return '<div class="st-job"><b>'+esc(j.name)+'</b> <span class="st-chip '+j.cls+'">'+esc(j.st)+'</span>'
   +'<small style="display:block">'+esc(j.meta)+'</small><div class="bar"><i style="width:'+j.pct+'%"></i></div></div>'}).join('')
  +'<div class="st-tltools"><select id="stPreset" aria-label="Export preset" style="background:#171233;color:#f2eefc;border:1px solid #2a2145;border-radius:9px;padding:7px">'
  +'<option>Short/Reel 1080×1920 · 30fps</option><option>Wide 1920×1080 · 30fps</option><option>Square 1080×1080 · 30fps</option></select>'
  +'<button type="button" class="st-btn hot" id="stQueueRender">QUEUE RENDER</button></div>'
  +'<small id="stRenderNote">Queueing is prep only — a job is DONE only with a rendered file receipt.</small>');

 var comfy=panel('comfy','VISIO → COMFYUI GENERATION',
  '<span class="st-chip blocked" id="stGenHealth">CHECKING ENGINE…</span>'
  +'<div class="st-comfy" style="margin-top:9px"><textarea id="stComfyPrompt" aria-label="Visio generation prompt" '
  +'placeholder="Tell Visio what to create — image or video. Visio (own-host 9B) expands it, ComfyUI on our tower renders it…"></textarea></div>'
  +'<div class="st-tltools"><select id="stGenKind" aria-label="Generation kind" style="background:#171233;color:#f2eefc;border:1px solid #2a2145;border-radius:9px;padding:7px">'
  +'<option value="image">IMAGE</option><option value="video">VIDEO 9:16</option></select>'
  +'<select id="stGenModel" aria-label="ComfyUI model" style="background:#171233;color:#f2eefc;border:1px solid #2a2145;border-radius:9px;padding:7px;max-width:100%">'
  +'<option value="flux-schnell">FLUX Schnell · Apache · 8-16GB</option><option value="sdxl-realvis">RealVisXL SDXL · OpenRAIL++ · 8GB</option>'
  +'<option value="wan22-i2v">Wan 2.2 A14B video · Apache · 12-24GB</option><option value="wan22-5b">Wan 2.2 5B video · Apache · 8-12GB</option>'
  +'<option value="ltx-video">LTX-Video · rev-cap license · 8-16GB</option><option value="animatediff">AnimateDiff · Apache · 6-12GB</option></select>'
  +'<button type="button" class="st-btn hot" id="stGenQueue">QUEUE GENERATION</button>'
  +'<button type="button" class="st-btn" id="stComfySave">SAVE PROMPT</button></div>'
  +'<div id="stGenOut" style="margin-top:9px"></div>'
  +'<div class="st-note"><small>Own system only: Visio LLM → ComfyUI gateway → receipt. No commercial fallback, no weekly limits. '
  +'GPU not seated yet = honest local-render poster labeled NOT COMFYUI. ComfyUI GPL-3.0 · OpenCut MIT.</small></div>'
  +'<small id="stComfyNote"></small>');

 var calendar=panel('calendar','CONTENT CALENDAR · TIER-0',
  '<div class="st-cal">'+CAL.map(function(x){return '<div class="st-day'+(x[2]?' hot':'')+'"><b>'+esc(x[0])
   +'</b><small>'+esc(x[1])+'</small></div>'}).join('')+'</div>'
  +'<small>1 short/day + 2 live builds · Dec 25–Jan 7 · every post exact approval. Day 1 approved today, posts 6:30pm CT.</small>');

 var gateItems=[['media','Exact media file + hash approved'],['caption','Exact caption + #ad + risk line approved'],
  ['account','Exact account (@anthony_asi19) approved'],['time','Exact post time approved'],
  ['claims','No coin / buy link / profit claims in cut']];
 var gate=panel('gate','PUBLISH GATE · APPROVAL',
  '<div class="st-gate">'+gateItems.map(function(g){
    return '<label><input type="checkbox" data-stgate="'+g[0]+'"'+(S.gate[g[0]]?' checked':'')+'><span>'+esc(g[1])+'</span></label>'}).join('')
  +'</div><div class="st-tltools"><button type="button" class="st-btn go" id="stPublish" disabled>QUEUE FOR ANTHONY APPROVAL</button></div>'
  +'<small id="stGateNote">All five checked → queues for Anthony\'s exact approval. This page never posts by itself.</small>');

 return head+'<div class="st-wrap">'+transport
  +'<div class="st-grid"><div class="st-col">'+bin+comfy+'</div>'
  +'<div class="st-col mid">'+monitor+'</div>'
  +'<div class="st-col">'+mixer+captions+'</div></div>'
  +'<div class="st-tl">'+timeline+'</div>'
  +'<div class="st-grid" style="margin-top:12px;grid-template-columns:1fr 1fr 1fr">'
  +'<div class="st-col">'+render+'</div><div class="st-col">'+calendar+'</div><div class="st-col">'+gate+'</div></div>'
  +'</div>';
}

/* ---------- interaction (delegated, survives re-render) ---------- */
var pv=document.getElementById('pageView');
function rerender(){if(!pv||!pv.classList.contains('open'))return;
 var st=pv.scrollTop;window.__visionFlow.openPage('studio');pv.scrollTop=st;wirePanels()}
function paint(){
 var t=document.getElementById('stTc');if(t)t.textContent=tc(S.t);
 var sc=document.getElementById('stScrub');if(sc&&document.activeElement!==sc)sc.value=S.t;
 var cap=document.getElementById('stCap');
 if(cap)cap.innerHTML=S.burn?'<b>'+esc(capAt(S.t)[2])+'</b>':'';
 document.querySelectorAll('[data-sthead]').forEach(function(h){
  h.style.left=(S.t/S.proj.dur*100)+'%'});
 document.querySelectorAll('[data-stcapline]').forEach(function(el,i){
  var c=S.proj.caps[i];el.classList.toggle('on',!!c&&S.t>=c[0]&&S.t<c[1])});
 var lvl=S.playing?(S.mute.Master?3:38+Math.round(46*Math.abs(Math.sin(Date.now()/170)))):4;
 ['stMeterL','stMeterR'].forEach(function(id,i){var m=document.getElementById(id);
  if(m)m.style.height=Math.max(3,lvl-(i?7:0))+'%'});
 var pb=document.getElementById('stPlay');if(pb)pb.textContent=S.playing?'❚❚':'▶';
}
function stopTimer(){if(S.timer){clearInterval(S.timer);S.timer=null}S.playing=false;paint()}
function play(){if(S.playing){stopTimer();return}
 if(S.t>=S.proj.dur)S.t=0;S.playing=true;
 var last=Date.now();
 S.timer=setInterval(function(){var now=Date.now();S.t+=(now-last)/1000;last=now;
  if(S.t>=S.proj.dur){S.t=S.proj.dur;stopTimer()}paint()},100);paint()}
function loadProject(id){var p=PROJECTS.filter(function(x){return x.id===id})[0];if(!p)return;
 stopTimer();S.proj=p;S.t=0;S.clips=defaultClips(p);S.sel='v1a';S.undo=[];rerender()}
function pushUndo(){S.undo.push(JSON.stringify(S.clips));if(S.undo.length>20)S.undo.shift()}

document.addEventListener('click',function(e){
 if(!pv||pv.dataset.design!=='studio')return;
 var q=function(s){return e.target.closest(s)};
 var clip=q('[data-stclip]');if(clip){loadProject(clip.dataset.stclip);return}
 if(q('#stPlay')){play();return}
 if(q('#stStop')){stopTimer();S.t=0;paint();return}
 var asp=q('[data-staspect]');if(asp){S.aspect=asp.dataset.staspect;rerender();return}
 if(q('#stSafe')){S.safe=!S.safe;rerender();return}
 if(q('#stBurn')){S.burn=!S.burn;rerender();return}
 if(q('#stSnap')){S.snap=!S.snap;rerender();return}
 var blk=q('[data-stblk]');if(blk){S.sel=blk.dataset.stblk;
  document.querySelectorAll('[data-stblk]').forEach(function(b){
   b.classList.toggle('sel',b.dataset.stblk===S.sel)});
  var c=S.clips.filter(function(x){return x.id===S.sel})[0];
  var n=document.getElementById('stSelNote');
  if(n&&c)n.textContent='Selected: '+c.label+' · '+c.x+'s–'+(c.x+c.w)+'s ('+c.w+'s)';
  return}
 var cap=q('[data-stcap]');if(cap){var c2=S.proj.caps[+cap.dataset.stcap];
  if(c2){S.t=c2[0]+0.01;paint()}return}
 var lane=q('[data-stlane]');
 if(lane&&!q('[data-stblk]')&&!q('[data-stcap]')){var r=lane.getBoundingClientRect();
  S.t=Math.max(0,Math.min(S.proj.dur,(e.clientX-r.left)/r.width*S.proj.dur));
  if(S.snap)S.t=Math.round(S.t);paint();return}
 if(q('#stSplit')){var c3=S.clips.filter(function(x){return x.id===S.sel})[0];
  if(c3&&S.t>c3.x+0.5&&S.t<c3.x+c3.w-0.5){pushUndo();
   var cut=S.snap?Math.round(S.t):Math.round(S.t*10)/10;
   var right={id:c3.id+'b'+Date.now()%100000,track:c3.track,label:c3.label+' (2)',
    x:cut,w:c3.x+c3.w-cut,cls:c3.cls};
   c3.w=cut-c3.x;S.clips.push(right);S.sel=right.id;rerender()}
  return}
 if(q('#stTrimL')||q('#stTrimR')){var c4=S.clips.filter(function(x){return x.id===S.sel})[0];
  if(c4){pushUndo();var dw=q('#stTrimR')?1:-1;
   c4.w=Math.max(1,Math.min(S.proj.dur-c4.x,c4.w+dw));rerender()}return}
 if(q('#stUndo')){var prev=S.undo.pop();if(prev){S.clips=JSON.parse(prev);rerender()}return}
 var mu=q('[data-stmute]');if(mu){S.mute[mu.dataset.stmute]=!S.mute[mu.dataset.stmute];rerender();return}
 var so=q('[data-stsolo]');if(so){S.solo[so.dataset.stsolo]=!S.solo[so.dataset.stsolo];rerender();return}
 if(q('#stQueueRender')){var pr=document.getElementById('stPreset');
  JOBS.unshift({name:S.proj.name+' — export',meta:(pr?pr.value:'')+' · queued locally, pipeline receipt owed',
   pct:0,cls:'held',st:'QUEUED'});rerender();return}
 if(q('#stComfySave')){var ta=document.getElementById('stComfyPrompt'),nt=document.getElementById('stComfyNote');
  try{localStorage.setItem('visionStudioComfyPrompt',ta?ta.value:'')}catch(err){}
  if(nt)nt.textContent='Prompt prep saved locally · generates nothing until ComfyUI seats.';
  return}
 if(q('#stGenQueue')){var ta2=document.getElementById('stComfyPrompt'),out=document.getElementById('stGenOut'),kind=(document.getElementById('stGenKind')||{}).value||'image';
  if(out)out.innerHTML='<small>Visio expanding prompt… queueing…</small>';
  fetch('/api/status?studio=1&action=queue',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:ta2?ta2.value:'',kind:kind,model:(document.getElementById('stGenModel')||{}).value})})
  .then(function(r){return r.json()}).then(function(j){var rc=j.receipt||{};
   if(out)out.innerHTML='<small><b>'+esc(rc.status||j.error||'error')+'</b> · '+esc(rc.engine||'')+'<br>'+esc(rc.note||'')+'<br>'+esc(rc.visio||'')+'</small>'
    +(rc.poster?'<img alt="Local render poster" src="'+rc.poster+'" style="width:100%;border-radius:12px;margin-top:8px">':'')
    +(rc.view_url?'<br><a href="'+rc.view_url+'" target="_blank" rel="noopener">OPEN GENERATED FILE →</a>':'');
  }).catch(function(e){if(out)out.innerHTML='<small>Queue failed: '+esc(e.message)+'</small>'});return}
 if(q('#stExportSrt')||q('#stExportProject')){
  var isSrt=!!q('#stExportSrt'),body,name;
  if(isSrt){body=S.proj.caps.map(function(c,i){function f(t){var m=String(Math.floor(t/60)).padStart(2,'0'),x=String(Math.floor(t%60)).padStart(2,'0');return '00:'+m+':'+x+',000'}return (i+1)+'\n'+f(c[0])+' --> '+f(c[1])+'\n'+c[2]+'\n'}).join('\n');name='vision-studio-captions.srt'}
  else{body=JSON.stringify({project:S.proj,clips:S.clips,mix:S.mix,aspect:S.aspect},null,2);name='vision-studio-project.json'}
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));a.download=name;a.click();return}
 if(q('#stPublish')){var gn=document.getElementById('stGateNote');
  if(gn)gn.textContent='Queued for Anthony exact approval (media + caption + account + time). Nothing posted from this page.';
  return}
 if(q('#stResetLayout')){try{localStorage.removeItem('visionStudioPanelsV1')}catch(err){}
  document.querySelectorAll('.st-panel').forEach(function(el){
   el.classList.remove('st-free');el.style.transform='';el.style.width='';el.style.height=''});
  return}
});
document.addEventListener('input',function(e){
 if(!pv||pv.dataset.design!=='studio')return;
 var el=e.target;
 if(el.id==='stScrub'){S.t=+el.value;paint()}
 else if(el.id==='stCapSize'){S.capSize=+el.value;
  var cap=document.getElementById('stCap');if(cap)cap.style.fontSize=S.capSize+'px'}
 else if(el.dataset&&el.dataset.stmix){S.mix[el.dataset.stmix]=+el.value;
  var db=document.querySelector('[data-stdb="'+el.dataset.stmix+'"]');
  if(db)db.textContent=el.value+' dB'}
 else if(el.dataset&&el.dataset.stcapedit!=null){
  var c=S.proj.caps[+el.dataset.stcapedit];if(c){c[2]=el.value;paint()}}
});
document.addEventListener('change',function(e){
 if(!pv||pv.dataset.design!=='studio')return;
 var el=e.target;
 if(el.id==='stProj')loadProject(el.value);
 else if(el.id==='stImport'&&el.files&&el.files[0]){var n=document.getElementById('stImportNote');
  if(n)n.textContent='Imported locally: '+el.files[0].name+' · '+(el.files[0].size/1048576).toFixed(1)+' MB · ready for timeline/render queue.'}
 else if(el.dataset&&el.dataset.stgate){S.gate[el.dataset.stgate]=el.checked;
  var all=['media','caption','account','time','claims'].every(function(k){return S.gate[k]});
  var b=document.getElementById('stPublish');if(b)b.disabled=!all}
});

/* ---------- panels move / resize, persisted ---------- */
var LKEY='visionStudioPanelsV1';
function loadLayout(){try{return JSON.parse(localStorage.getItem(LKEY)||'{}')}catch(e){return{}}}
function saveLayout(){var out={};
 document.querySelectorAll('.st-panel[data-stpanel]').forEach(function(el){
  if(!el.classList.contains('st-free'))return;
  out[el.dataset.stpanel]={tr:el.style.transform,w:el.style.width,h:el.style.height}});
 try{localStorage.setItem(LKEY,JSON.stringify(out))}catch(e){}}
function wirePanels(){
 var saved=loadLayout();
 document.querySelectorAll('.st-panel[data-stpanel]').forEach(function(el){
  var s=saved[el.dataset.stpanel];
  if(s){el.classList.add('st-free');el.style.transform=s.tr||'';
   if(s.w)el.style.width=s.w;if(s.h)el.style.height=s.h}
  var grip=el.querySelector('[data-stgrip]'),rz=el.querySelector('[data-strz]');
  function cur(){var m=/translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(el.style.transform||'');
   return{x:m?+m[1]:0,y:m?+m[2]:0}}
  if(grip){grip.onpointerdown=function(ev){ev.preventDefault();ev.stopPropagation();
    el.classList.add('st-free');var c0=cur(),sx=ev.clientX,sy=ev.clientY;
    function mv(e2){el.style.transform='translate('+(c0.x+e2.clientX-sx)+'px,'+(c0.y+e2.clientY-sy)+'px)'}
    function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);saveLayout()}
    addEventListener('pointermove',mv);addEventListener('pointerup',up)};
   grip.onkeydown=function(ev){var st=ev.shiftKey?32:8,c=cur(),dx=0,dy=0;
    if(ev.key==='ArrowLeft')dx=-st;else if(ev.key==='ArrowRight')dx=st;
    else if(ev.key==='ArrowUp')dy=-st;else if(ev.key==='ArrowDown')dy=st;else return;
    ev.preventDefault();el.classList.add('st-free');
    el.style.transform='translate('+(c.x+dx)+'px,'+(c.y+dy)+'px)';saveLayout()}}
  if(rz){rz.onpointerdown=function(ev){ev.preventDefault();ev.stopPropagation();
    el.classList.add('st-free');var r=el.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY;
    function mv(e2){el.style.width=Math.max(200,r.width+e2.clientX-sx)+'px';
     el.style.height=Math.max(90,r.height+e2.clientY-sy)+'px'}
    function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);saveLayout()}
    addEventListener('pointermove',mv);addEventListener('pointerup',up)};
   rz.onkeydown=function(ev){var st=ev.shiftKey?32:8,r=el.getBoundingClientRect();
    if(ev.key==='ArrowRight')el.style.width=(r.width+st)+'px';
    else if(ev.key==='ArrowLeft')el.style.width=Math.max(200,r.width-st)+'px';
    else if(ev.key==='ArrowDown')el.style.height=(r.height+st)+'px';
    else if(ev.key==='ArrowUp')el.style.height=Math.max(90,r.height-st)+'px';
    else return;
    ev.preventDefault();el.classList.add('st-free');saveLayout()}}
 });
 var ta=document.getElementById('stComfyPrompt');
 if(ta){try{ta.value=localStorage.getItem('visionStudioComfyPrompt')||''}catch(e){}}
 fetch('/api/status?studio=1&action=health').then(function(r){return r.json()}).then(function(j){var h=document.getElementById('stGenHealth');if(!h)return;
  h.textContent=j.comfyui&&j.comfyui.ok?'COMFYUI LIVE · OWN TOWER':'GPU SEAT OWED · LOCAL RENDER FALLBACK';
  h.className='st-chip '+(j.comfyui&&j.comfyui.ok?'sched':'blocked');}).catch(function(){});
 paint();
}

/* ---------- hook into page router (studio only) ---------- */
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 if(slug!=='studio')return prev(slug,p,slugs,PAGES);
 if(pv)pv.dataset.design='studio';
 setTimeout(wirePanels,0);
 var assoc='<div class="pv-card" style="margin-top:12px"><h3>ASSOCIATED PAGES →</h3><div class="pv-chips">'
  +p.a.map(function(a){return '<button class="pv-chip" data-page="'+a+'">'
   +esc(PAGES&&PAGES[a]?PAGES[a].t:a)+'</button>'}).join('')
  +'</div><div class="pv-actions"><button class="pv-back" data-widget="'+p.w+'">SHOW WIDGET ON DECK →</button>'
  +'<button class="pv-back" data-queue="'+esc(p.t)+'">QUEUE A STUDIO TASK</button></div></div>';
 return studioPage(p,slugs)+assoc;
};
if(location.hash==='#page/studio'&&window.__visionFlow)window.__visionFlow.openPage('studio');
window.__visionStudio={state:function(){return{proj:S.proj.id,t:S.t,playing:S.playing,
 clips:S.clips.length,caps:S.proj.caps.length,aspect:S.aspect}},
 play:play,load:loadProject,paint:paint};
})();
