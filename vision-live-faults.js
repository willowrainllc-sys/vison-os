/* LIVE FAULTS FIX 2026-12-26 19:47 — loaded LAST.
   Dedupe plugins/saved-sites, broken-image fallback, trading empty state,
   Saved Sites reachable from Connectors, single help/unison stack. */
(function(){
'use strict';
var IMGS=window.__VISION_IMGS||{};var FALLBACK=IMGS['orb-globe.jpg']||'/images/orb-globe.jpg';
function embedded(src){var m=String(src||'').match(/([\w-]+\.(?:jpg|jpeg|png|webp))(?:\?|$)/i);return m?IMGS[m[1]]:null;}
/* broken images -> real fallback once, then hide icon box */
document.addEventListener('error',function(e){
 var t=e.target;
 if(t&&t.tagName==='IMG'){
  if(!t.dataset.vf){t.dataset.vf='1';t.classList.add('vf-imgfail');t.src=embedded(t.getAttribute('src'))||FALLBACK;}
  else{t.style.visibility='hidden';}
 }
},true);
function fixImgs(){
 document.querySelectorAll('img').forEach(function(im){
  var emb=embedded(im.getAttribute('src'));
  if(emb&&!im.dataset.vf&&!/^data:/.test(im.getAttribute('src')||'')){im.dataset.vf='1';im.src=emb;}
  else if(im.complete&&im.naturalWidth===0&&im.getAttribute('src')&&!im.dataset.vf){im.dataset.vf='1';im.src=FALLBACK;}
 });
}
/* plugins + saved sites: ONE copy, inside pageView only */
function dedupe(){
 ['.vpl','.saved-sites-panel'].forEach(function(sel){
  var all=[].slice.call(document.querySelectorAll(sel));
  var inPage=all.filter(function(el){return el.closest('#pageView')});
  all.forEach(function(el){
   if(!el.closest('#pageView')){el.remove();return;}
   if(inPage.indexOf(el)>0)el.remove();
  });
 });
 /* duplicate plugin sheets */
 var sheets=document.querySelectorAll('.vpl-sheet');
 sheets.forEach(function(s,i){if(i>0)s.remove();});
}
/* Saved Sites reachable: button + mount on Connectors page */
function savedSites(){
 var pv=document.getElementById('pageView');
 if(!pv||pv.dataset.page!=='connectors'||!pv.classList.contains('open'))return;
 if(pv.querySelector('.saved-sites-panel'))return;
 var host=pv.querySelector('.pv-body')||pv;
 var mount=document.createElement('div');
 mount.setAttribute('data-saved-sites-mount','1');
 mount.id='vfSavedSites';
 host.appendChild(mount);
 if(window.renderSavedSites)window.renderSavedSites(mount);
 if(!pv.querySelector('#vfSavedBtn')){
  var head=pv.querySelector('.pv-head');
  if(head){
   var b=document.createElement('button');
   b.id='vfSavedBtn';b.type='button';b.className='pv-back';
   b.textContent='◎ SAVED SITES · 152 AUTO ✓';
   b.onclick=function(){mount.scrollIntoView({behavior:'smooth',block:'start'});};
   head.appendChild(b);
  }
 }
}
/* trading: visible empty/loading state instead of black void */
function tradingEmpty(){
 document.querySelectorAll('.vt-pane').forEach(function(pane){
  var head=pane.querySelector('.vt-pane-sym');
  var txt=head?head.textContent:'';
  var empty=/Invalid Date|Loading|fetch failed|No pool/i.test(txt);
  var el=pane.querySelector('.vt-empty');
  if(empty){
   if(!el){el=document.createElement('div');el.className='vt-empty';pane.appendChild(el);}
   el.textContent=/Invalid Date/i.test(txt)
    ?'Chart data loading — live candles retrying, no fake candles.'
    :txt;
   el.style.display='grid';
  }else if(el){el.style.display='none';}
 });
}
/* single stack: opening Unison closes Help and vice versa */
function singleStack(){
 var vu=document.querySelector('.vu-drawer.open,.vu-modal');
 var vg=document.getElementById('vgPopup');
 if(vu&&vg&&getComputedStyle(vg).display!=='none'&&vg.offsetParent!==null){
  vg.style.display='none';
 }
}
function tick(){fixImgs();dedupe();savedSites();tradingEmpty();singleStack();}
tick();
new MutationObserver(function(){clearTimeout(window.__vfT);window.__vfT=setTimeout(tick,250);})
 .observe(document.body,{childList:true,subtree:true});
setInterval(tick,2000);
window.__visionFaultsFix={tick:tick,version:'live-faults-2026-12-26-1947'};
})();
