/* VISION STUDIO FLOW — Flow-type generation desk (Anthony Dec 26).
   Text / Frames / Ingredients / Extend to video, reusable characters (@name),
   SceneBuilder, camera controls, voices/dialogue, asset versions, agent
   batch variations. Backend: POST /api/status?studio=1&action=queue
   (Visio own-host LLM expands -> own Studio Engine gateway queue; GPU not seated
   = honest local-render receipt labeled NOT STUDIO ENGINE, no commercial fallback).
   Additive wrap of the studio page only; orb/sidebar/layout untouched.
   Nothing posts from here — publish gate + Anthony exact approval stand. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var KEY='visionStudioFlowV1';
var MODES=[['text','✎ TEXT → VIDEO'],['frames','▣ FRAMES → VIDEO'],
 ['ingredients','◎ INGREDIENTS → VIDEO'],['extend','⇥ EXTEND CLIP']];
var CAMS=['Static','Push-in','Pull-out','Pan left','Pan right','Tilt up','Tilt down',
 'Orbit','Dolly','Crane','Handheld','POV over-shoulder'];
var VOICES=['Visio · adult female','Man · trader','Woman · co-host','Ledger · calm male','Narrator'];
var AGENTS=['ReelForge','Visio','Anthony ASI','FreeChat Uncensored'];
function seed(){return{
 mode:'ingredients',
 prompt:'@Visio at the trading desk, @AnthonyTrader asks for a mover, agents scan pump.fun, Visio stops the bad buy and explains why, clean glass popup, hyper-realistic POV',
 characters:[
  {name:'Visio',desc:'glowing orb agent, dead-center still, internal waveform, adult female voice',voice:VOICES[0],img:'/images/orb-globe.jpg'},
  {name:'AnthonyTrader',desc:'man at premium desk, over-shoulder POV, hands on keyboard',voice:VOICES[1],img:'/images/content-reel.jpg'},
  {name:'Ledger',desc:'trading agent, BLOCK/WATCH/ALLOW signals, journal receipts',voice:VOICES[3],img:'/images/content-system.jpg'}],
 ingredients:[
  {id:'orb',name:'Visio orb',kind:'character',img:'/images/orb-globe.jpg',on:true},
  {id:'desk',name:'Trading desk',kind:'setting',img:'/images/studio-thumb.jpg',on:true},
  {id:'charts',name:'4-chart grid',kind:'object',img:'/images/content-system.jpg',on:true},
  {id:'wallet',name:'Wallet popup',kind:'object',img:'/images/content-pod.jpg',on:false},
  {id:'city',name:'Vision hub',kind:'setting',img:'/images/vision-hub.jpg',on:false}],
 frames:{start:{name:'POV trading plate',img:'/images/content-reel.jpg'},
         end:{name:'VISION end card',img:'/images/vision-hub.jpg'}},
 camera:'POV over-shoulder',angle:'Eye level',lens:'35mm',speed:50,
 duration:8,aspect:'9:16',profile:'sdxl',seed:'',
 lines:[{who:'AnthonyTrader',voice:VOICES[1],text:'Visio, find me a mover worth watching.'},
        {who:'Visio',voice:VOICES[0],text:'Stop. That coin is a rug risk. Here is why.'},
        {who:'AnthonyTrader',voice:VOICES[1],text:'So you guard me and trade my limits?'},
        {who:'Visio',voice:VOICES[0],text:'Exactly. Inside your limits, kill switch yours.'}],
 versions:[],scene:[],batchCount:4,extendSec:4,
 extendPrompt:'Camera holds POV, good buy fills, position and journal update live',
 note:'',health:null,scenePlay:-1};}
var S=seed();
try{var saved=JSON.parse(localStorage.getItem(KEY)||'null');
 if(saved&&saved.characters)S=Object.assign(seed(),saved);}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var pv=document.getElementById('pageView');
function rerender(){if(!pv||!pv.classList.contains('open'))return;
 var st=pv.scrollTop;window.__visionFlow.openPage('studio');pv.scrollTop=st}
function ingOn(){return S.ingredients.filter(function(i){return i.on})}
function mentions(){var m=[],re=/@([A-Za-z0-9_]+)/g,x;
 while((x=re.exec(S.prompt)))if(m.indexOf(x[1])<0)m.push(x[1]);return m}
function compose(extra){
 var chars=S.characters.filter(function(c){return mentions().indexOf(c.name)>=0});
 var parts=[S.prompt];
 if(S.mode==='ingredients'&&ingOn().length)
  parts.push('Ingredients locked for consistency: '+ingOn().map(function(i){
   return i.name+' ('+i.kind+')'}).join(', '));
 if(chars.length)parts.push('Reusable characters: '+chars.map(function(c){
  return '@'+c.name+' = '+c.desc}).join('; '));
 if(S.mode==='frames')parts.push('Animate from start frame "'+S.frames.start.name
  +'" to end frame "'+S.frames.end.name+'", motion between frames');
 if(S.mode==='extend')parts.push('Extend previous clip seamlessly: '+S.extendPrompt);
 parts.push('Camera: '+S.camera+', '+S.angle+', '+S.lens+' lens, move speed '+S.speed+'%');
 if(S.lines.length)parts.push('Dialogue: '+S.lines.map(function(l){
  return l.who+' ('+l.voice+'): "'+l.text+'"'}).join(' '));
 if(extra)parts.push(extra);
 parts.push(S.aspect+' vertical commercial, hyper-realistic, clean premium glass popups, '
  +'small task orbs only to their tasks, no profit promises');
 return parts.join('. ')}
function flowMeta(parentId,batchId){
 return{mode:S.mode,characters:mentions(),
  ingredients:ingOn().map(function(i){return i.name}),
  frames:S.mode==='frames'?{start:S.frames.start.name,end:S.frames.end.name}:null,
  camera:{move:S.camera,angle:S.angle,lens:S.lens,speed:S.speed},
  dialogue:S.lines,duration_sec:S.mode==='extend'?S.extendSec:S.duration,
  aspect:S.aspect,parent_id:parentId||null,batch_id:batchId||null,
  comfy_nodes:['CheckpointLoaderSimple','CLIPTextEncode','IPAdapter(ingredients)',
   'VAEEncode(start-frame)','AnimateDiff/WAN(video)','CameraLoRA','VHS_VideoCombine']}}
function healthChip(){
 if(!S.health)return '<span class="sf-chip blocked" id="sfHealth">STUDIO ENGINE · CHECKING…</span>';
 return S.health.comfyui&&S.health.comfyui.ok
  ?'<span class="sf-chip live" id="sfHealth">STUDIO ENGINE LIVE · OWN TOWER</span>'
  :'<span class="sf-chip blocked" id="sfHealth">GPU SEAT OWED · HONEST LOCAL-RENDER RECEIPTS</span>'}
function checkHealth(){
 fetch('/api/status?studio=1&action=health').then(function(r){return r.json()})
 .then(function(j){S.health=j;var el=document.getElementById('sfHealth');
  if(el)el.outerHTML=healthChip()})
 .catch(function(){S.health={comfyui:{ok:false}};var el=document.getElementById('sfHealth');
  if(el)el.outerHTML=healthChip()})}

function flowHtml(){
 var h='<div class="sf-wrap" id="sfWrap"><div class="sf-head"><div>'
  +'<h2>STUDIO <b>FLOW</b> · GENERATION DESK</h2>'
  +'<p class="sf-sub">Flow-type filmmaking on our own system: text / frames / ingredients / extend, '
  +'reusable characters with @name, camera controls, voices, versions, SceneBuilder, agent batch variations. '
  +'Visio expands the prompt on our own-host model → Studio Engine gateway queue on our towers. '
  +'No weekly-generation limits, no commercial fallback.</p></div>'+healthChip()+'</div>';
 h+='<div class="sf-modes" role="tablist" aria-label="Generation mode">'
  +MODES.map(function(m){return '<button type="button" data-sfmode="'+m[0]+'" class="'
   +(S.mode===m[0]?'on':'')+'" aria-pressed="'+(S.mode===m[0])+'">'+m[1]+'</button>'}).join('')+'</div>';

 /* prompt + generate */
 var gen='<div class="sf-card"><h3>SHOT PROMPT · @CHARACTER TO REUSE</h3>'
  +'<textarea id="sfPrompt" aria-label="Shot prompt">'+esc(S.prompt)+'</textarea>'
  +'<div class="sf-chips" style="margin-top:8px">'
  +S.characters.map(function(c){return '<button type="button" class="sf-ing" data-sfmention="'+esc(c.name)
    +'"><img src="'+esc(c.img)+'" alt=""><span><b>@'+esc(c.name)+'</b><small>'+esc(c.voice)+'</small></span></button>'}).join('')
  +'</div><div class="sf-row"><div><label class="sf-label">DURATION</label>'
  +'<select id="sfDur" aria-label="Duration seconds">'
  +[4,6,8,10].map(function(d){return '<option value="'+d+'"'+(S.duration===d?' selected':'')+'>'+d+'s</option>'}).join('')
  +'</select></div><div><label class="sf-label">ASPECT</label><select id="sfAspect" aria-label="Aspect">'
  +['9:16','16:9','1:1'].map(function(a){return '<option'+(S.aspect===a?' selected':'')+'>'+a+'</option>'}).join('')
  +'</select></div><div><label class="sf-label">CHECKPOINT</label><select id="sfProfile" aria-label="Checkpoint profile">'
  +'<option value="sdxl"'+(S.profile==='sdxl'?' selected':'')+'>SDXL / WAN video</option>'
  +'<option value="sd15"'+(S.profile==='sd15'?' selected':'')+'>SD1.5 / AnimateDiff</option></select></div>'
  +'<div><label class="sf-label">SEED (BLANK = RANDOM)</label>'
  +'<input type="number" id="sfSeed" value="'+esc(S.seed)+'" aria-label="Seed"></div></div>'
  +'<div class="sf-row"><button type="button" class="sf-btn hot" id="sfGenerate">◎ GENERATE SHOT</button>'
  +'<button type="button" class="sf-btn" id="sfPreviewPrompt">PREVIEW COMPOSED PROMPT</button></div>'
  +'<p class="sf-note" id="sfNote">'+esc(S.note||'Generate queues a version below with a receipt. '
   +'GPU seated = Studio Engine file receipt; not seated = local-render receipt labeled NOT STUDIO ENGINE.')+'</p></div>';

 /* characters */
 var chars='<div class="sf-card"><h3>REUSABLE CHARACTERS</h3>'
  +S.characters.map(function(c,i){return '<div class="sf-ver"><img src="'+esc(c.img)+'" alt="">'
    +'<div style="flex:1;min-width:0"><b>@'+esc(c.name)+'</b><p>'+esc(c.desc)+'</p>'
    +'<small>'+esc(c.voice)+'</small><div class="sf-row">'
    +'<button type="button" class="sf-btn" data-sfmention="'+esc(c.name)+'">USE @'+esc(c.name)+'</button>'
    +'<button type="button" class="sf-btn" data-sfdelchar="'+i+'">REMOVE</button></div></div></div>'}).join('')
  +'<label class="sf-label">NEW CHARACTER NAME</label><input type="text" id="sfCharName" placeholder="e.g. ReelForge">'
  +'<label class="sf-label">LOCKED LOOK / ROLE</label><input type="text" id="sfCharDesc" placeholder="face, outfit, role — reused every shot">'
  +'<label class="sf-label">VOICE</label><select id="sfCharVoice">'
  +VOICES.map(function(v){return '<option>'+esc(v)+'</option>'}).join('')+'</select>'
  +'<div class="sf-row"><button type="button" class="sf-btn go" id="sfAddChar">+ SAVE CHARACTER</button></div>'
  +'<small>Saved characters ride every prompt that @mentions them — same face, same voice, shot after shot.</small></div>';

 /* ingredients + frames */
 var ing='<div class="sf-card"><h3>INGREDIENTS · LOCK UP TO 3</h3><div class="sf-chips">'
  +S.ingredients.map(function(i){return '<button type="button" class="sf-ing'+(i.on?' on':'')
    +'" data-sfing="'+i.id+'" aria-pressed="'+!!i.on+'"><img src="'+esc(i.img)+'" alt="">'
    +'<span><b>'+esc(i.name)+'</b><small>'+esc(i.kind)+'</small></span>'
    +(i.on?'<span class="tick">✓</span>':'')+'</button>'}).join('')+'</div>'
  +'<div class="sf-row"><input type="text" id="sfIngName" placeholder="New ingredient name" aria-label="New ingredient name">'
  +'<select id="sfIngKind" aria-label="Ingredient kind"><option>character</option><option>object</option>'
  +'<option>setting</option><option>style</option></select>'
  +'<button type="button" class="sf-btn" id="sfAddIng">+ ADD</button></div>'
  +'<small id="sfIngNote">'+ingOn().length+'/3 locked. Ingredients keep characters, props and world consistent across shots.</small>'
  +'<h3 style="margin-top:16px">FRAMES → VIDEO</h3><div class="sf-frames">'
  +['start','end'].map(function(k){var f=S.frames[k];
    return '<div class="sf-frame"><b>'+k.toUpperCase()+' FRAME</b><img src="'+esc(f.img)+'" alt="">'
    +'<small>'+esc(f.name)+'</small><div class="sf-row">'
    +'<button type="button" class="sf-btn" data-sfframecap="'+k+'">USE PREVIEW</button>'
    +'<label class="sf-btn" style="display:inline-block">UPLOAD<input type="file" accept="image/*" '
    +'data-sfframeup="'+k+'" style="display:none"></label></div></div>'}).join('')
  +'</div><small>Start only, or start + end — Visio/Studio Engine fills the motion between.</small></div>';

 /* camera + voices */
 var cam='<div class="sf-card"><h3>CAMERA CONTROLS</h3><div class="sf-cam">'
  +CAMS.map(function(c){return '<button type="button" data-sfcam="'+esc(c)+'" class="'
   +(S.camera===c?'on':'')+'" aria-pressed="'+(S.camera===c)+'">'+esc(c)+'</button>'}).join('')+'</div>'
  +'<div class="sf-row"><div><label class="sf-label">ANGLE</label><select id="sfAngle">'
  +['Eye level','Low angle','High angle','Top-down','Dutch','Close-up','Wide']
   .map(function(a){return '<option'+(S.angle===a?' selected':'')+'>'+a+'</option>'}).join('')
  +'</select></div><div><label class="sf-label">LENS</label><select id="sfLens">'
  +['24mm','35mm','50mm','85mm'].map(function(a){return '<option'+(S.lens===a?' selected':'')+'>'+a+'</option>'}).join('')
  +'</select></div></div>'
  +'<label class="sf-label">MOVE SPEED · <span id="sfSpeedVal">'+S.speed+'%</span></label>'
  +'<input type="range" id="sfSpeed" min="0" max="100" value="'+S.speed+'" style="width:100%" aria-label="Camera move speed">'
  +'<h3 style="margin-top:16px">VOICES / DIALOGUE</h3><div id="sfLines">'
  +S.lines.map(function(l,i){return '<div class="sf-line">'
    +'<select data-sfwho="'+i+'" aria-label="Speaker">'
    +S.characters.map(function(c){return '<option'+(l.who===c.name?' selected':'')+'>'+esc(c.name)+'</option>'}).join('')
    +'<option'+(l.who==='Narrator'?' selected':'')+'>Narrator</option></select>'
    +'<input type="text" data-sfline="'+i+'" value="'+esc(l.text)+'" aria-label="Dialogue line">'
    +'<button type="button" class="sf-btn" data-sfdelline="'+i+'" aria-label="Remove line">✕</button></div>'}).join('')
  +'</div><div class="sf-row"><button type="button" class="sf-btn" id="sfAddLine">+ LINE</button>'
  +'<button type="button" class="sf-btn" id="sfSpeak">▶ SPEAK PREVIEW</button></div>'
  +'<small>Dialogue ships in the generation payload; speak preview uses this device voice, final voice renders on tower (Piper/Magpie seat).</small></div>';

 /* extend + batch */
 var ext='<div class="sf-card"><h3>EXTEND + AGENT BATCH VARIATIONS</h3>'
  +'<label class="sf-label">EXTEND SELECTED / LATEST VERSION BY</label>'
  +'<select id="sfExtendSec">'+[2,4,6,8].map(function(d){
    return '<option value="'+d+'"'+(S.extendSec===d?' selected':'')+'>+'+d+'s</option>'}).join('')+'</select>'
  +'<label class="sf-label">HOW ACTION CONTINUES</label>'
  +'<input type="text" id="sfExtendPrompt" value="'+esc(S.extendPrompt)+'">'
  +'<div class="sf-row"><button type="button" class="sf-btn hot" id="sfExtend">⇥ EXTEND CLIP</button></div>'
  +'<label class="sf-label">BATCH VARIATIONS · AGENTS IN UNISON</label>'
  +'<select id="sfBatchCount">'+[2,3,4,6,8].map(function(n){
    return '<option value="'+n+'"'+(S.batchCount===n?' selected':'')+'>'+n+' variations</option>'}).join('')+'</select>'
  +'<div class="sf-row"><button type="button" class="sf-btn go" id="sfBatch">◎ AGENT BATCH</button></div>'
  +'<small>ReelForge / Visio / ASI / FreeChat each take a variation — camera, hook and seed vary, '
  +'characters + ingredients stay locked. Queue cap 2/user on GPU; batch versions queue as receipts, never fake-done.</small></div>';

 /* versions */
 var vers='<div class="sf-card sf-wide"><h3>ASSET VERSIONS · HISTORY ('+S.versions.length+')</h3>'
  +(S.versions.length?S.versions.slice().reverse().map(function(v){
    return '<div class="sf-ver"><img src="'+esc(v.img||'/images/studio-thumb.jpg')+'" alt="">'
    +'<div style="flex:1;min-width:0"><b>'+esc(v.label)+'</b> '
    +'<span class="sf-chip '+(v.status==='done'?'live':'blocked')+'">'+esc(v.status.toUpperCase())+'</span>'
    +'<p>'+esc(v.prompt.slice(0,220))+'</p>'
    +'<small>'+esc(v.meta)+' · '+esc(v.created)+(v.parent?' · extends '+esc(v.parent):'')
    +(v.agent?' · agent '+esc(v.agent):'')+'</small>'
    +'<div class="sf-meter"><i style="width:'+(v.pct||0)+'%"></i></div>'
    +'<div class="sf-row"><button type="button" class="sf-btn" data-sfsceneadd="'+v.id+'">+ SCENE</button>'
    +'<button type="button" class="sf-btn" data-sfextendv="'+v.id+'">⇥ EXTEND</button>'
    +'<button type="button" class="sf-btn" data-sfrestore="'+v.id+'">RESTORE SETTINGS</button>'
    +'<button type="button" class="sf-btn" data-sfvary="'+v.id+'">VARIATION</button></div></div></div>'}).join('')
   :'<p class="sf-note">No versions yet — Generate a shot or run an agent batch. Every take lands here with prompt, settings and receipt.</p>')
  +'</div>';

 /* scenebuilder */
 var total=S.scene.reduce(function(a,c){return a+Math.max(0,(c.out-c.in))},0);
 var scene='<div class="sf-card sf-wide"><h3>SCENEBUILDER · '+S.scene.length+' CLIPS · '+total.toFixed(1)+'s</h3>'
  +(S.scene.length?'<div class="sf-scene">'+S.scene.map(function(c,i){
    return '<div class="sf-clip'+(S.scenePlay===i?' playing':'')+'"><img src="'+esc(c.img)+'" alt="">'
    +'<b>'+(i+1)+'. '+esc(c.label)+'</b><small>'+esc(c.status)+'</small>'
    +'<div class="sf-row"><div><label class="sf-label">IN s</label>'
    +'<input type="number" min="0" step="0.5" value="'+c.in+'" data-sftrim="'+i+':in" aria-label="Trim in"></div>'
    +'<div><label class="sf-label">OUT s</label>'
    +'<input type="number" min="0" step="0.5" value="'+c.out+'" data-sftrim="'+i+':out" aria-label="Trim out"></div></div>'
    +'<div class="sf-row"><button type="button" class="sf-btn" data-sfmove="'+i+':-1" aria-label="Move earlier">◀</button>'
    +'<button type="button" class="sf-btn" data-sfmove="'+i+':1" aria-label="Move later">▶</button>'
    +'<button type="button" class="sf-btn" data-sfscenedel="'+i+'">✕</button></div></div>'}).join('')+'</div>'
   :'<p class="sf-note">Scene empty — add versions with + SCENE, arrange, trim heads/tails, preview the sequence, export the scene manifest for the render pipeline.</p>')
  +'<div class="sf-row"><button type="button" class="sf-btn hot" id="sfScenePlay"'
  +(S.scene.length?'':' disabled')+'>▶ PREVIEW SEQUENCE</button>'
  +'<button type="button" class="sf-btn go" id="sfSceneExport"'
  +(S.scene.length?'':' disabled')+'>EXPORT SCENE MANIFEST</button>'
  +'<button type="button" class="sf-btn" id="sfSceneClear">CLEAR SCENE</button></div>'
  +'<small>Export = JSON manifest (clips, trims, dialogue, camera, ingredients) for the Vision render queue. '
  +'Final MP4 only with a rendered-file receipt; publish still needs Anthony exact approval.</small></div>';

 h+='<div class="sf-grid">'+gen+chars+ing+cam+ext+'</div>'
  +'<div class="sf-grid" style="margin-top:12px">'+vers+scene+'</div></div>';
 return h;
}

/* ---------- generation ---------- */
var seq=0;
function addVersion(label,prompt,status,meta,parent,agent,img,pct){
 var v={id:'sfv'+Date.now().toString(36)+(seq++),label:label,prompt:prompt,status:status,
  meta:meta,parent:parent||null,agent:agent||null,img:img||'/images/studio-thumb.jpg',
  pct:pct||0,created:new Date().toLocaleString('en-US',{timeZone:'America/Chicago'})+' CT',
  settings:JSON.parse(JSON.stringify({mode:S.mode,prompt:S.prompt,camera:S.camera,
   angle:S.angle,lens:S.lens,speed:S.speed,duration:S.duration,aspect:S.aspect}))};
 S.versions.push(v);save();return v}
function queueShot(label,extra,parent,agent,batchId){
 var prompt=compose(extra);
 var v=addVersion(label,prompt,'queued',
  S.mode+' · '+S.camera+' · '+(S.mode==='extend'?S.extendSec:S.duration)+'s · '+S.aspect,
  parent,agent,null,10);
 var body={prompt:prompt.slice(0,800),kind:'video',profile:S.profile,
  frames:Math.round((S.mode==='extend'?S.extendSec:S.duration)*8),
  flow:flowMeta(parent,batchId)};
 var sd=parseInt(S.seed,10);if(Number.isInteger(sd))body.seed=sd;
 return fetch('/api/status?studio=1&action=queue',{method:'POST',
  headers:{'content-type':'application/json'},body:JSON.stringify(body)})
 .then(function(r){return r.json().then(function(j){return{st:r.status,j:j}})})
 .then(function(x){var rc=x.j&&x.j.receipt;
   if(rc){v.status=rc.status;v.pct=rc.status==='done'?100:rc.status==='running'?55:30;
    v.meta+=' · engine '+rc.engine+' · receipt '+String(rc.id).slice(0,8);
    if(rc.poster)v.img=rc.poster;
    S.note=label+': '+rc.note}
   else{v.status='blocked';v.pct=0;
    S.note=label+': backend said '+(x.j&&x.j.error?x.j.error:'HTTP '+x.st)
     +' — sign in on Vision, generation is Allow signed-in / Deny unauthenticated.'}
   save();rerender();return v})
 .catch(function(){v.status='local_queued';v.pct=15;
   S.note=label+': Studio backend unreachable from this preview — version queued locally, '
    +'no fake render claimed. Deploy + sign in to queue on Studio Engine.';
   save();rerender();return v})}
function latest(){return S.versions[S.versions.length-1]}

/* ---------- events ---------- */
document.addEventListener('click',function(e){
 if(!pv||pv.dataset.design!=='studio'||!e.target.closest('#sfWrap'))return;
 var q=function(s){return e.target.closest(s)},el;
 if(el=q('[data-sfmode]')){S.mode=el.dataset.sfmode;save();rerender();return}
 if(el=q('[data-sfmention]')){var ta=document.getElementById('sfPrompt');
  S.prompt=(ta?ta.value:S.prompt).replace(/\s*$/,'')+' @'+el.dataset.sfmention+' ';
  save();rerender();return}
 if(el=q('[data-sfing]')){var ing=S.ingredients.filter(function(i){return i.id===el.dataset.sfing})[0];
  if(ing){if(!ing.on&&ingOn().length>=3){S.note='Ingredient lock is 3 max — unlock one first.'}
   else ing.on=!ing.on;save();rerender()}return}
 if(q('#sfAddIng')){var n=document.getElementById('sfIngName'),k=document.getElementById('sfIngKind');
  if(n&&n.value.trim()){S.ingredients.push({id:'ing'+Date.now().toString(36),
   name:n.value.trim().slice(0,40),kind:k?k.value:'object',img:'/images/studio-thumb.jpg',on:ingOn().length<3});
   save();rerender()}return}
 if(el=q('[data-sfframecap]')){var mon=document.getElementById('stMonImg');
  S.frames[el.dataset.sfframecap]={name:'Saved preview frame',
   img:mon?mon.getAttribute('src'):'/images/content-reel.jpg'};
  S.mode='frames';S.note=el.dataset.sfframecap+' frame saved from preview — usable as ingredient/start/end.';
  save();rerender();return}
 if(q('#sfAddChar')){var cn=document.getElementById('sfCharName'),
   cd=document.getElementById('sfCharDesc'),cv=document.getElementById('sfCharVoice');
  if(cn&&cn.value.trim()){var name=cn.value.trim().replace(/[^A-Za-z0-9_]/g,'').slice(0,24);
   if(name&&!S.characters.some(function(c){return c.name===name})){
    S.characters.push({name:name,desc:(cd&&cd.value.trim())||'locked reusable character',
     voice:cv?cv.value:VOICES[0],img:'/images/orb-globe.jpg'});
    S.note='@'+name+' saved — reusable in every shot.';save();rerender()}}return}
 if(el=q('[data-sfdelchar]')){S.characters.splice(+el.dataset.sfdelchar,1);save();rerender();return}
 if(el=q('[data-sfcam]')){S.camera=el.dataset.sfcam;save();rerender();return}
 if(q('#sfAddLine')){S.lines.push({who:S.characters[0]?S.characters[0].name:'Visio',
   voice:VOICES[0],text:'New line'});save();rerender();return}
 if(el=q('[data-sfdelline]')){S.lines.splice(+el.dataset.sfdelline,1);save();rerender();return}
 if(q('#sfSpeak')){try{var u=new SpeechSynthesisUtterance(
   S.lines.map(function(l){return l.who+': '+l.text}).join(' '));
   var vs=speechSynthesis.getVoices().filter(function(v){return /female|aria|zira|samantha/i.test(v.name)});
   if(vs[0])u.voice=vs[0];speechSynthesis.cancel();speechSynthesis.speak(u);
   S.note='Speaking dialogue preview on this device.'}catch(err){
   S.note='No speech voice on this device — dialogue still ships in payload.'}
  save();var nt=document.getElementById('sfNote');if(nt)nt.textContent=S.note;return}
 if(q('#sfPreviewPrompt')){S.note='Composed: '+compose();save();rerender();return}
 if(q('#sfGenerate')){syncInputs();
  queueShot('Shot v'+(S.versions.length+1)+' · '+S.mode,null,
   S.mode==='extend'&&latest()?latest().label:null,null,null);return}
 if(q('#sfExtend')||q('[data-sfextendv]')){syncInputs();S.mode='extend';
  var src=q('[data-sfextendv]')?S.versions.filter(function(v){
    return v.id===q('[data-sfextendv]').dataset.sfextendv})[0]:latest();
  queueShot('Extend +'+S.extendSec+'s',null,src?src.label:'latest clip',null,null);return}
 if(el=q('[data-sfvary]')){syncInputs();var base=S.versions.filter(function(v){
   return v.id===el.dataset.sfvary})[0];
  queueShot('Variation of '+(base?base.label:'shot'),
   'Variation: new seed, alternate camera energy, same locked characters/ingredients',
   base?base.label:null,'ReelForge',null);return}
 if(q('#sfBatch')){syncInputs();var n=S.batchCount,bid='batch'+Date.now().toString(36);
  var hooks=['hook: bad-buy stop','hook: wallet connect','hook: autonomous limits',
   'hook: kill switch','hook: Ledger scan','hook: pump.fun mover',
   'hook: guardian speaks','hook: end-card CTA'];
  var cams=['POV over-shoulder','Push-in','Orbit','Handheld','Dolly','Pan right','Crane','Static'];
  var chain=Promise.resolve();
  for(var i=0;i<n;i++)(function(i){chain=chain.then(function(){
   var keepCam=S.camera;S.camera=cams[i%cams.length];
   return queueShot('Batch '+(i+1)+'/'+n+' · '+hooks[i%hooks.length],
    'Batch variation '+(i+1)+': '+hooks[i%hooks.length]+', seed offset '+(i*7919),
    null,AGENTS[i%AGENTS.length],bid).then(function(){S.camera=keepCam})})})(i);
  return}
 if(el=q('[data-sfsceneadd]')){var v=S.versions.filter(function(x){
   return x.id===el.dataset.sfsceneadd})[0];
  if(v){S.scene.push({id:v.id,label:v.label,img:v.img,status:v.status,
   in:0,out:S.duration});save();rerender()}return}
 if(el=q('[data-sfmove]')){var p=el.dataset.sfmove.split(':'),i2=+p[0],j=i2+ +p[1];
  if(j>=0&&j<S.scene.length){var t=S.scene[i2];S.scene[i2]=S.scene[j];S.scene[j]=t;
   save();rerender()}return}
 if(el=q('[data-sfscenedel]')){S.scene.splice(+el.dataset.sfscenedel,1);save();rerender();return}
 if(q('#sfSceneClear')){S.scene=[];S.scenePlay=-1;save();rerender();return}
 if(q('#sfScenePlay')){S.scenePlay=0;rerender();
  var step=function(){if(S.scenePlay<0||S.scenePlay>=S.scene.length-1){
     S.scenePlay=-1;save();rerender();return}
    S.scenePlay++;rerender();setTimeout(step,1400)};
  setTimeout(step,1400);return}
 if(q('#sfSceneExport')){var manifest={project:'Vision Studio Flow scene',
   exported_ct:new Date().toLocaleString('en-US',{timeZone:'America/Chicago'})+' CT',
   aspect:S.aspect,characters:S.characters,ingredients:ingOn(),
   camera:{move:S.camera,angle:S.angle,lens:S.lens,speed:S.speed},
   dialogue:S.lines,clips:S.scene.map(function(c,i){return{order:i+1,label:c.label,
    version_id:c.id,status:c.status,trim_in:c.in,trim_out:c.out}}),
   note:'Manifest for the Vision render queue. MP4 only with rendered-file receipt; publish needs Anthony exact approval.'};
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(manifest,null,2)],{type:'application/json'}));
  a.download='vision-studio-scene-manifest.json';a.click();
  S.note='Scene manifest exported ('+S.scene.length+' clips).';save();rerender();return}
 if(el=q('[data-sfrestore]')){var rv=S.versions.filter(function(x){
   return x.id===el.dataset.sfrestore})[0];
  if(rv&&rv.settings){Object.assign(S,rv.settings);
   S.note='Settings restored from '+rv.label+'.';save();rerender()}return}
});
function syncInputs(){
 var g=function(id){return document.getElementById(id)};
 if(g('sfPrompt'))S.prompt=g('sfPrompt').value;
 if(g('sfDur'))S.duration=+g('sfDur').value;
 if(g('sfAspect'))S.aspect=g('sfAspect').value;
 if(g('sfProfile'))S.profile=g('sfProfile').value;
 if(g('sfSeed'))S.seed=g('sfSeed').value;
 if(g('sfAngle'))S.angle=g('sfAngle').value;
 if(g('sfLens'))S.lens=g('sfLens').value;
 if(g('sfSpeed'))S.speed=+g('sfSpeed').value;
 if(g('sfExtendSec'))S.extendSec=+g('sfExtendSec').value;
 if(g('sfExtendPrompt'))S.extendPrompt=g('sfExtendPrompt').value;
 if(g('sfBatchCount'))S.batchCount=+g('sfBatchCount').value;
 document.querySelectorAll('[data-sfline]').forEach(function(el){
  if(S.lines[+el.dataset.sfline])S.lines[+el.dataset.sfline].text=el.value});
 document.querySelectorAll('[data-sfwho]').forEach(function(el){
  if(S.lines[+el.dataset.sfwho])S.lines[+el.dataset.sfwho].who=el.value});
 save()}
document.addEventListener('input',function(e){
 if(!pv||pv.dataset.design!=='studio'||!e.target.closest('#sfWrap'))return;
 if(e.target.id==='sfSpeed'){var v=document.getElementById('sfSpeedVal');
  if(v)v.textContent=e.target.value+'%'}
 syncInputs()});
document.addEventListener('change',function(e){
 if(!pv||pv.dataset.design!=='studio')return;
 var el=e.target;
 if(el.dataset&&el.dataset.sfframeup&&el.files&&el.files[0]){
  var k=el.dataset.sfframeup,f=el.files[0];
  S.frames[k]={name:f.name,img:URL.createObjectURL(f)};S.mode='frames';
  S.note=k+' frame set from upload (session preview; tower upload seats with Studio Engine gateway).';
  save();rerender();return}
 if(el.dataset&&el.dataset.sftrim){var p=el.dataset.sftrim.split(':');
  var c=S.scene[+p[0]];if(c){c[p[1]]=Math.max(0,+el.value||0);
   if(c.out<c.in)c.out=c.in;save();rerender()}return}
 if(e.target.closest&&e.target.closest('#sfWrap'))syncInputs()});

/* ---------- hook: append Flow desk to studio page ---------- */
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 var html=prev(slug,p,slugs,PAGES);
 if(slug!=='studio')return html;
 setTimeout(checkHealth,0);
 return html+flowHtml();
};
window.__visionStudioFlow={state:function(){return{mode:S.mode,characters:S.characters.length,
 ingredients:ingOn().length,versions:S.versions.length,scene:S.scene.length,
 camera:S.camera,lines:S.lines.length,mentions:mentions()}},
 compose:compose,queueShot:queueShot};
if(location.hash==='#page/studio'&&window.__visionFlow)window.__visionFlow.openPage('studio');
})();
