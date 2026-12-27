/* IMAGES EMBEDDED SWAP 2026-12-26 — loaded in <head> after vision-images-embedded.js.
   Text-only deploy drops binaries (/images/* 404 live), so every local image
   is swapped to its embedded data-URI before it can show a broken icon. */
(function(){
'use strict';
var IMGS=window.__VISION_IMGS||{};
function lookup(src){
 if(!src||/^data:|^https?:|^blob:/i.test(src))return null;
 var p=String(src).split('?')[0].replace(/^\.?\//,'');
 if(IMGS[p])return IMGS[p];
 var base=p.split('/').pop();
 // g-day/g-night variants + any folder -> base image
 for(var k in IMGS){if(k.split('/').pop()===base)return IMGS[k];}
 return null;
}
window.__visionImg=lookup;
function swapEl(el){
 if(!el||!el.getAttribute)return;
 ['src','poster'].forEach(function(a){
  var v=el.getAttribute(a);var u=lookup(v);
  if(u){el.setAttribute('data-embedded-src',v);el.setAttribute(a,u);}
 });
 if(el.tagName==='LINK'&&/icon/i.test(el.rel||'')){
  var u2=lookup(el.getAttribute('href'));if(u2)el.setAttribute('href',u2);
 }
}
function scan(root){
 if(!root)return;
 if(root.tagName==='IMG'||root.tagName==='VIDEO'||root.tagName==='LINK')swapEl(root);
 if(root.querySelectorAll)root.querySelectorAll('img,video,link[rel*="icon"]').forEach(swapEl);
}
/* CSS background orbs -> embedded */
function cssBg(){
 var eye=IMGS['images/orb-fuller-eye.jpg']||IMGS['images/orb-crystal-eye.jpg'];
 var wave=IMGS['images/orb-crystal-wave.jpg'];
 if(!eye&&!wave)return;
 var s=document.createElement('style');s.id='visionEmbeddedBg';
 s.textContent=
  (eye?'.vg-orb-eye{background-image:url('+eye+')!important}.tw3-orb{background-image:url('+eye+')!important}#appNotifyBell{background-image:url('+eye+')!important}':'')+
  (wave?'.orb{background-image:url('+wave+')!important}':'');
 (document.head||document.documentElement).appendChild(s);
}
document.addEventListener('error',function(e){
 var t=e.target;
 if(t&&t.tagName==='IMG'){
  var u=lookup(t.getAttribute('data-embedded-src')||t.getAttribute('src'))||IMGS['images/orb-globe.jpg'];
  if(u&&t.getAttribute('src')!==u)t.src=u;
  else if(u)t.style.visibility='hidden';
 }
},true);
function boot(){scan(document);cssBg();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
new MutationObserver(function(muts){
 muts.forEach(function(m){
  m.addedNodes&&m.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n);});
  if(m.type==='attributes')swapEl(m.target);
 });
}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','poster']});
window.__visionImagesSwap={lookup:lookup,scan:scan,count:Object.keys(IMGS).length,version:'embedded-all-2026-12-26'};
})();
