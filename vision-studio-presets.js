/* VISION STUDIO PRESETS — preset library like CapCut/TikTok (Anthony Dec 26:
   "CapCut has preset designs, trending designs and more" + TikTok effects tray
   screenshot: Add sound, Save, Trending / Games tabs).
   Trending row + Templates / Effects / Filters / Sounds / Games / Saved.
   Apply = real preview change (filter + overlay + caption style + aspect).
   Save = bookmark persisted. Add sound = A2 track chip + WebAudio preview.
   All presets Vision originals — no copied TikTok/CapCut effects or sounds.
   Nothing posts from here; publish gate + Anthony exact approval unchanged. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* cat: template|effect|filter|sound|game · fx: CSS filter applied to preview
   img · cap: caption style · aspect optional · tone: [freq...] sound preview */
var P=[
 /* TRENDING / TEMPLATES */
 {id:'visio-glow',cat:'template',name:'Visio Orb Glow',glyph:'◎',uses:'HOT',dur:'0:15',trend:1,
  bg:'radial-gradient(circle at 50% 38%,#22d3ee,#8b3dff 55%,#0a0524)',fx:'saturate(1.35) contrast(1.08)',
  cap:'VISIO IS WATCHING',aspect:'9:16'},
 {id:'chrome-vision',cat:'template',name:'Chrome VISION',glyph:'V',uses:'HOT',dur:'0:12',trend:2,
  bg:'linear-gradient(160deg,#e8f6ff,#8b3dff 55%,#160a33)',fx:'contrast(1.18) saturate(1.1)',
  cap:'VISION',aspect:'9:16'},
 {id:'pov-desk',cat:'template',name:'POV Trading Desk',glyph:'▦',uses:'PRO',dur:'0:30',trend:3,
  bg:'linear-gradient(150deg,#123,#8b3dff 60%,#ff2ea6)',fx:'saturate(1.25) brightness(1.05)',
  cap:'POV: VISIO TRADES YOUR LIMITS',aspect:'16:9'},
 {id:'guardian-stop',cat:'template',name:'Guardian Stop',glyph:'⛔',uses:'HOT',dur:'0:09',trend:4,
  bg:'linear-gradient(150deg,#3a0a2a,#ff2ea6 65%,#ff7a18)',fx:'contrast(1.22) saturate(1.3)',
  cap:'VISIO STOPPED THIS PLAY',aspect:'9:16'},
 {id:'day-one',cat:'template',name:'Day One Build',glyph:'①',uses:'NEW',dur:'0:38',trend:5,
  bg:'linear-gradient(150deg,#0a2a1a,#14e0c8 60%,#d8ff3d)',fx:'saturate(1.2)',
  cap:'DAY 1 · BUILDING IN PUBLIC',aspect:'9:16'},
 {id:'hello-2027',cat:'template',name:'Hello 2027',glyph:'✦',uses:'NEW',dur:'0:10',trend:6,
  bg:'linear-gradient(150deg,#0d3b12,#2ee66b 60%,#d8ff3d)',fx:'brightness(1.1) saturate(1.3)',
  cap:'HELLO 2027',aspect:'9:16'},
 {id:'neon-holiday',cat:'template',name:'Neon Holiday',glyph:'🎄',uses:'NEW',dur:'0:14',trend:7,
  bg:'linear-gradient(150deg,#081a3a,#22d3ee 45%,#ff2ea6)',fx:'saturate(1.45) contrast(1.1)',
  cap:'NEON HOLIDAY',aspect:'9:16'},
 {id:'ledger-scan',cat:'template',name:'Ledger Scan',glyph:'⌖',uses:'PRO',dur:'0:11',trend:8,
  bg:'linear-gradient(150deg,#2a1a05,#ffb020 60%,#ff7a18)',fx:'contrast(1.15) sepia(.25)',
  cap:'LEDGER SCAN · PAPER ONLY',aspect:'9:16'},
 /* EFFECTS */
 {id:'fx-orb-trail',cat:'effect',name:'Orb Trail',glyph:'☄',uses:'NEW',dur:'FX',
  bg:'radial-gradient(circle at 30% 30%,#fff,#ff2ea6 55%,#2a0a33)',fx:'saturate(1.5) hue-rotate(-12deg)',cap:'ORB TRAIL'},
 {id:'fx-glitch',cat:'effect',name:'Signal Glitch',glyph:'≋',uses:'NEW',dur:'FX',
  bg:'linear-gradient(120deg,#22d3ee,#050607 55%,#ff2ea6)',fx:'contrast(1.35) saturate(1.6)',cap:'SIGNAL GLITCH'},
 {id:'fx-zoom-punch',cat:'effect',name:'Zoom Punch',glyph:'⊕',uses:'NEW',dur:'FX',
  bg:'radial-gradient(circle,#d8ff3d,#14e0c8 55%,#062a24)',fx:'brightness(1.12) contrast(1.12)',cap:'ZOOM PUNCH'},
 {id:'fx-sparkle',cat:'effect',name:'Sparkle Pop',glyph:'✧',uses:'NEW',dur:'FX',
  bg:'linear-gradient(150deg,#3a2a05,#ffb020 60%,#fff3c4)',fx:'brightness(1.16) saturate(1.25)',cap:'SPARKLE POP'},
 {id:'fx-rain-neon',cat:'effect',name:'Neon Rain',glyph:'☔',uses:'NEW',dur:'FX',
  bg:'linear-gradient(180deg,#0a1a3a,#6d28ff 70%,#22d3ee)',fx:'saturate(1.4) brightness(.96)',cap:'NEON RAIN'},
 {id:'fx-3d-tilt',cat:'effect',name:'3D Float Tilt',glyph:'◇',uses:'NEW',dur:'FX',
  bg:'linear-gradient(150deg,#160a33,#8b3dff 55%,#22d3ee)',fx:'contrast(1.1) saturate(1.3)',cap:'3D FLOAT'},
 /* FILTERS */
 {id:'f-onyx',cat:'filter',name:'Onyx Night',glyph:'●',uses:'NEW',dur:'LUT',
  bg:'linear-gradient(160deg,#1a1d2e,#050607)',fx:'contrast(1.28) brightness(.92) saturate(1.1)',cap:'ONYX NIGHT'},
 {id:'f-ultra',cat:'filter',name:'Ultra White G',glyph:'○',uses:'NEW',dur:'LUT',
  bg:'linear-gradient(160deg,#ffffff,#c9d6ff)',fx:'brightness(1.18) contrast(.96) saturate(.92)',cap:'ULTRA WHITE'},
 {id:'f-highlighter',cat:'filter',name:'Highlighter',glyph:'▮',uses:'NEW',dur:'LUT',
  bg:'linear-gradient(160deg,#d8ff3d,#14e0c8)',fx:'saturate(1.55) hue-rotate(8deg)',cap:'HIGHLIGHTER'},
 {id:'f-magenta',cat:'filter',name:'Magenta Heat',glyph:'♥',uses:'NEW',dur:'LUT',
  bg:'linear-gradient(160deg,#ff2ea6,#ff7a18)',fx:'saturate(1.5) hue-rotate(-18deg) contrast(1.1)',cap:'MAGENTA HEAT'},
 {id:'f-cyan',cat:'filter',name:'Cyan Frost',glyph:'❄',uses:'NEW',dur:'LUT',
  bg:'linear-gradient(160deg,#22d3ee,#e8f6ff)',fx:'brightness(1.08) hue-rotate(12deg) saturate(1.2)',cap:'CYAN FROST'},
 {id:'f-gold',cat:'filter',name:'Gold Hour',glyph:'☀',uses:'NEW',dur:'LUT',
  bg:'linear-gradient(160deg,#ffb020,#ff7a18)',fx:'sepia(.38) saturate(1.3) brightness(1.06)',cap:'GOLD HOUR'},
 /* SOUNDS — Vision original synth beds, preview plays real WebAudio tones */
 {id:'s-visio-pulse',cat:'sound',name:'Visio Pulse',glyph:'♪',uses:'HOT',dur:'0:15',trend:9,
  bg:'linear-gradient(150deg,#160a33,#8b3dff 60%,#22d3ee)',tone:[440,554,659,880],cap:'♪ VISIO PULSE'},
 {id:'s-ledger-tick',cat:'sound',name:'Ledger Tick',glyph:'♬',uses:'NEW',dur:'0:12',
  bg:'linear-gradient(150deg,#2a1a05,#ffb020 65%,#d8ff3d)',tone:[880,880,1175,880],cap:'♪ LEDGER TICK'},
 {id:'s-neon-drive',cat:'sound',name:'Neon Drive',glyph:'♫',uses:'NEW',dur:'0:20',
  bg:'linear-gradient(150deg,#3a0a2a,#ff2ea6 60%,#6d28ff)',tone:[330,392,494,659],cap:'♪ NEON DRIVE'},
 {id:'s-orb-chime',cat:'sound',name:'Orb Chime',glyph:'🔔',uses:'NEW',dur:'0:08',
  bg:'radial-gradient(circle at 50% 35%,#fff,#22d3ee 55%,#0a2a3a)',tone:[1047,1319,1568],cap:'♪ ORB CHIME'},
 {id:'s-day-one-beat',cat:'sound',name:'Day One Beat',glyph:'🥁',uses:'NEW',dur:'0:30',
  bg:'linear-gradient(150deg,#0a2a1a,#14e0c8 60%,#d8ff3d)',tone:[262,262,392,523],cap:'♪ DAY ONE BEAT'},
 /* GAMES — interactive overlay prompts */
 {id:'g-rug-or-clean',cat:'game',name:'Rug or Clean?',glyph:'🎮',uses:'HOT',dur:'GAME',trend:10,
  bg:'linear-gradient(150deg,#3a0a2a,#ff2ea6 55%,#14e0c8)',fx:'saturate(1.35)',cap:'RUG OR CLEAN? COMMENT YOUR PICK'},
 {id:'g-name-coin',cat:'game',name:'Name The Coin',glyph:'🪙',uses:'NEW',dur:'GAME',
  bg:'linear-gradient(150deg,#2a1a05,#ffb020 60%,#fff3c4)',fx:'brightness(1.1) saturate(1.3)',cap:'NAME THE COIN · BEST NAME WINS'},
 {id:'g-orb-dodge',cat:'game',name:'Orb Dodge',glyph:'🕹',uses:'NEW',dur:'GAME',
  bg:'radial-gradient(circle at 50% 40%,#22d3ee,#6d28ff 60%,#0a0524)',fx:'contrast(1.15) saturate(1.4)',cap:'ORB DODGE · TAP TO PLAY'},
 {id:'g-ledger-vote',cat:'game',name:'Ledger Vote',glyph:'☑',uses:'NEW',dur:'GAME',
  bg:'linear-gradient(150deg,#0d2a12,#2ee66b 60%,#d8ff3d)',fx:'saturate(1.3)',cap:'LEDGER VOTE · BUY / WATCH / BLOCK'}
];
var TABS=[['trending','Trending'],['template','Templates'],['effect','Effects'],
 ['filter','Filters'],['sound','Sounds'],['game','Games'],['saved','Saved']];
var SKEY='visionStudioPresetsSavedV1',AKEY='visionStudioPresetAppliedV1';
var state={tab:'trending',q:'',saved:{},applied:null,sound:null};
try{state.saved=JSON.parse(localStorage.getItem(SKEY)||'{}')}catch(e){}
try{state.applied=JSON.parse(localStorage.getItem(AKEY)||'null')}catch(e){}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(state.saved));
 localStorage.setItem(AKEY,JSON.stringify(state.applied))}catch(e){}}
function byId(id){return P.filter(function(x){return x.id===id})[0]}
function list(){
 var items=P.slice();
 if(state.tab==='trending')items=items.filter(function(x){return x.trend})
   .sort(function(a,b){return a.trend-b.trend});
 else if(state.tab==='saved')items=items.filter(function(x){return state.saved[x.id]});
 else items=items.filter(function(x){return x.cat===state.tab});
 if(state.q){var q=state.q.toLowerCase();
  items=items.filter(function(x){return (x.name+' '+x.cat).toLowerCase().indexOf(q)>-1})}
 return items;
}
function card(x){
 var saved=!!state.saved[x.id];
 return '<div class="stp-card" data-stp-card="'+x.id+'">'
  +'<button type="button" class="stp-thumb" data-stp-apply="'+x.id+'" style="background:'+x.bg+';width:100%" '
  +'aria-label="Apply preset '+esc(x.name)+'"><span class="glyph" aria-hidden="true">'+esc(x.glyph)+'</span>'
  +'<span class="shade"></span>'
  +(x.trend?'<span class="rank">#'+x.trend+' TRENDING</span>':'')
  +'<span class="dur">'+esc(x.dur)+'</span>'
  +'<span class="tname">'+esc(x.name)+'</span></button>'
  +'<div class="stp-meta"><span class="uses">'+esc(x.uses)+'</span><span>uses · Vision</span>'
  +'<button type="button" class="stp-save'+(saved?' on':'')+'" data-stp-save="'+x.id+'" '
  +'aria-pressed="'+saved+'">'+(saved?'✓ Saved':'Save')+'</button></div>'
  +'<button type="button" class="stp-apply" data-stp-apply="'+x.id+'">'
  +(x.cat==='sound'?'♪ ADD SOUND':'USE PRESET')+'</button></div>';
}
function html(){
 var items=list(),savedN=Object.keys(state.saved).filter(function(k){return state.saved[k]}).length;
 var now=state.applied?byId(state.applied.id):null;
 return '<section class="stp" id="stPresets" aria-label="Vision Studio preset library">'
  +'<div class="stp-head"><span class="stp-orb" aria-hidden="true"></span>'
  +'<h3>PRESET <b>LIBRARY</b></h3><span class="stp-pill on">TRENDING DESIGNS</span>'
  +'<span class="stp-pill">'+P.length+' VISION ORIGINALS</span>'
  +'<span class="stp-sound"><input class="stp-search" id="stpSearch" type="search" '
  +'placeholder="Search presets…" value="'+esc(state.q)+'" aria-label="Search presets">'
  +'<button type="button" class="stp-addsound" id="stpAddSound">♪ Add sound</button></span></div>'
  +'<div class="stp-tabs" role="tablist">'+TABS.map(function(t){
     return '<button type="button" role="tab" class="stp-tab'+(state.tab===t[0]?' on':'')+'" '
     +'data-stp-tab="'+t[0]+'" aria-selected="'+(state.tab===t[0])+'">'+t[1]
     +(t[0]==='saved'&&savedN?'<span class="n">'+savedN+'</span>':'')+'</button>'}).join('')+'</div>'
  +(state.tab==='trending'?'<div class="stp-rowlabel">🔥 TRENDING NOW · SWIPE →</div>'
    +'<div class="stp-row">'+items.map(card).join('')+'</div>'
    :items.length?'<div class="stp-grid">'+items.map(card).join('')+'</div>'
    :'<div class="stp-empty">'+(state.tab==='saved'
      ?'Nothing saved yet — tap Save on any preset and it lives here.'
      :'No presets match “'+esc(state.q)+'”.')+'</div>')
  +'<div class="stp-now'+(now||state.sound?' show':'')+'" id="stpNow">'
  +(now?'<span>Applied: <b>'+esc(now.name)+'</b> on preview</span>':'')
  +(state.sound?'<span>Sound on A2: <b>♪ '+esc(state.sound)+'</b></span>':'')
  +'<button type="button" id="stpClear">✕ Clear preset</button></div>'
  +'<p class="stp-note">Tap a preset to apply it to the preview monitor for real — filter, overlay, '
  +'caption style'+' and aspect change live. <b>Save</b> bookmarks it. <b>Add sound</b> puts a Vision-original '
  +'bed on the A2 music track with a real preview. Nothing posts — publish gate + Anthony exact approval still rule.</p>'
  +'</section>';
}
function mount(){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.design!=='studio')return;
 var wrap=pv.querySelector('.st-wrap');if(!wrap)return;
 var old=document.getElementById('stPresets');
 if(old){var fresh=document.createElement('div');fresh.innerHTML=html();
  old.replaceWith(fresh.firstChild)}
 else{var host=document.createElement('div');host.innerHTML=html();
  var transport=wrap.querySelector('.st-transport');
  if(transport&&transport.nextSibling)wrap.insertBefore(host.firstChild,transport.nextSibling);
  else wrap.insertBefore(host.firstChild,wrap.firstChild)}
 if(state.applied)paintApplied();
}
function paintApplied(){
 var x=state.applied?byId(state.applied.id):null;if(!x)return;
 var img=document.getElementById('stMonImg');
 if(img&&x.fx)img.style.filter=x.fx;
 var mon=document.getElementById('stMonitor');
 if(mon){var ov=mon.querySelector('.stp-overlay');
  if(!ov){ov=document.createElement('div');ov.className='stp-overlay';mon.appendChild(ov)}
  ov.innerHTML='<span>'+esc(x.cap||x.name)+'</span>'}
 var cap=document.getElementById('stCap');
 if(cap&&x.cap)cap.innerHTML='<b>'+esc(x.cap)+'</b>';
}
function clearApplied(){
 state.applied=null;state.sound=null;persist();
 var img=document.getElementById('stMonImg');if(img)img.style.filter='';
 var ov=document.querySelector('.stp-overlay');if(ov)ov.remove();
 mount();
}
var audioCtx=null;
function previewTone(notes){
 try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  notes.forEach(function(f,i){var o=audioCtx.createOscillator(),g=audioCtx.createGain();
   o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,audioCtx.currentTime+i*.22);
   g.gain.exponentialRampToValueAtTime(.16,audioCtx.currentTime+i*.22+.03);
   g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+i*.22+.34);
   o.connect(g).connect(audioCtx.destination);
   o.start(audioCtx.currentTime+i*.22);o.stop(audioCtx.currentTime+i*.22+.36)});
 }catch(e){}
}
function apply(id){
 var x=byId(id);if(!x)return;
 if(x.cat==='sound'){state.sound=x.name;previewTone(x.tone||[440]);
  var lane=document.querySelector('[data-stlane="A2"]');
  if(lane){var tag=lane.querySelector('.stp-a2tag');
   if(!tag){tag=document.createElement('span');tag.className='stp-a2tag';
    tag.style.cssText='position:absolute;left:8px;top:4px;z-index:4;background:#d8ff3d;color:#050607;'
     +'font:950 11px system-ui;padding:3px 10px;border-radius:99px';lane.appendChild(tag)}
   tag.textContent='♪ '+x.name+' · A2'}}
 else{state.applied={id:x.id,at:Date.now()};
  if(x.aspect){var btn=document.querySelector('[data-staspect="'+x.aspect+'"]');
   if(btn&&!btn.classList.contains('on')){btn.click();
    setTimeout(function(){mount()},60);persist();return}}}
 persist();mount();
}
document.addEventListener('click',function(e){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.design!=='studio')return;
 var q=function(s){return e.target.closest(s)};
 var tab=q('[data-stp-tab]');if(tab){state.tab=tab.dataset.stpTab;mount();return}
 var save=q('[data-stp-save]');
 if(save){var id=save.dataset.stpSave;state.saved[id]=!state.saved[id];
  if(!state.saved[id])delete state.saved[id];persist();mount();return}
 var ap=q('[data-stp-apply]');if(ap){apply(ap.dataset.stpApply);return}
 if(q('#stpAddSound')){state.tab='sound';mount();
  var el=document.getElementById('stPresets');
  if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(q('#stpClear')){clearApplied();return}
});
document.addEventListener('input',function(e){
 if(e.target.id!=='stpSearch')return;
 state.q=e.target.value;var pos=e.target.selectionStart;mount();
 var s=document.getElementById('stpSearch');
 if(s){s.focus();try{s.setSelectionRange(pos,pos)}catch(err){}}
});
/* re-mount after studio re-renders (project/aspect/trim rerender wipes DOM) */
var pv=document.getElementById('pageView');
if(pv)new MutationObserver(function(){
 if(pv.dataset.design==='studio'&&pv.querySelector('.st-wrap')
  &&!document.getElementById('stPresets'))mount();
}).observe(pv,{childList:true,subtree:true});
window.__visionStudioPresets={list:function(){return P.map(function(x){return x.id})},
 apply:apply,mount:mount,
 state:function(){return{tab:state.tab,saved:Object.keys(state.saved),
  applied:state.applied,sound:state.sound,count:P.length}}};
})();
