/* Vision session isolation (2026-12-26, Anthony: Open Chart landed in his
   TradingView login; others must never be logged into his/team stuff).
   Rules enforced client-side on every page that loads this:
   - External links open in a NEW tab with rel="noopener noreferrer" and
     referrerpolicy="no-referrer", labeled "external site — your own login".
     A new tab on YOUR device uses YOUR cookies for that site, never
     Anthony's; Vision never passes its owner/user cookies to external
     sites (they are host-only httpOnly cookies for vision.anthonyasi.com).
   - External embeds (iframes) are sandboxed + credentialless where the
     browser supports it, so embed cookies are partitioned/empty, not the
     signed-in account on this device.
   - [data-owner-only] elements stay hidden until /api/auth/me proves the
     owner role; public/user roles never see owner links.
   - window.open to external sites is forced noopener,noreferrer. */
(function(){
'use strict';
var LABEL='External site — opens in a new tab with YOUR own login, never Anthony\u2019s or the team\u2019s';
function isExternal(u){
  try{var x=new URL(u,location.href);return /^https?:$/.test(x.protocol)&&x.origin!==location.origin;}catch(e){return false;}
}
function hardenLink(a){
  if(!a||a.__visionIso)return;
  var href=a.getAttribute&&a.getAttribute('href');
  if(!href||!isExternal(href))return;
  a.__visionIso=1;
  a.target='_blank';
  a.rel='noopener noreferrer';
  a.referrerPolicy='no-referrer';
  if(!a.title)a.title=LABEL;
  var al=a.getAttribute('aria-label');
  if(!al)a.setAttribute('aria-label',((a.textContent||'External link').trim().slice(0,80))+' — '+LABEL);
  a.dataset.external='own-login';
}
function hardenFrame(f){
  if(!f||f.__visionIso)return;
  var src=f.getAttribute&&f.getAttribute('src');
  if(!src||!isExternal(src))return;
  f.__visionIso=1;
  /* Trusted public embeds (YouTube live, TradingView, OSM): credentialless +
     no-referrer breaks playback (YouTube error 153). They get strict-origin
     referrer only; cross-origin iframe cookies are third-party/partitioned
     by the browser, never Vision owner cookies (host-only httpOnly). */
  var trusted=/^https:\/\/([^/]+\.)?(youtube-nocookie\.com|youtube\.com|tradingview\.com|openstreetmap\.org)\//.test(src)
    ||f.dataset.visionEmbed==='trusted';
  if(trusted){f.referrerPolicy='strict-origin-when-cross-origin';}
  else{
    try{f.credentialless=true;}catch(e){}
    f.setAttribute('credentialless','');
    if(!f.getAttribute('sandbox'))f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups');
    f.referrerPolicy='no-referrer';
  }
  f.loading=f.loading||'lazy';
  f.dataset.external='own-login';
}
function scan(root){
  (root||document).querySelectorAll('a[href]').forEach(hardenLink);
  (root||document).querySelectorAll('iframe[src]').forEach(hardenFrame);
}
/* Owner-only UI: hidden by default, revealed only for proven owner role. */
function gateOwnerOnly(){
  var els=document.querySelectorAll('[data-owner-only]');
  if(!els.length)return;
  els.forEach(function(el){el.hidden=true;el.setAttribute('aria-hidden','true');});
  fetch('/api/auth/me',{cache:'no-store',credentials:'same-origin'})
    .then(function(r){return r.ok?r.json():null;})
    .then(function(j){
      var owner=!!(j&&j.owner);
      document.documentElement.dataset.visionRole=owner?'owner':(j?'user':'public');
      if(owner)els.forEach(function(el){el.hidden=false;el.removeAttribute('aria-hidden');});
    }).catch(function(){document.documentElement.dataset.visionRole='public';});
}
/* Force noopener/noreferrer on programmatic external opens. */
var nativeOpen=window.open;
window.open=function(url,target,features){
  if(url&&isExternal(url)){
    var f=String(features||'');
    if(!/noopener/.test(f))f+=(f?',':'')+'noopener';
    if(!/noreferrer/.test(f))f+=',noreferrer';
    return nativeOpen.call(window,url,'_blank',f);
  }
  return nativeOpen.apply(window,arguments);
};
function boot(){scan(document);gateOwnerOnly();
  new MutationObserver(function(muts){
    muts.forEach(function(m){
      m.addedNodes.forEach(function(n){
        if(n.nodeType!==1)return;
        if(n.tagName==='A')hardenLink(n);
        if(n.tagName==='IFRAME')hardenFrame(n);
        if(n.querySelectorAll)scan(n);
      });
    });
  }).observe(document.documentElement,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.__visionIsolation={
  label:LABEL,isExternal:isExternal,scan:function(){scan(document);},
  audit:function(){
    var bad=[];
    document.querySelectorAll('a[href]').forEach(function(a){
      if(isExternal(a.getAttribute('href'))&&(!/noopener/.test(a.rel)||!/noreferrer/.test(a.rel)||a.target!=='_blank'))bad.push('link:'+a.href);
    });
    document.querySelectorAll('iframe[src]').forEach(function(f){
      if(isExternal(f.getAttribute('src'))&&!f.getAttribute('sandbox')&&f.dataset.visionEmbed!=='trusted')bad.push('iframe:'+f.src);
    });
    return {ok:bad.length===0,bad:bad,role:document.documentElement.dataset.visionRole||'unknown',
      rule:'external = new tab, your own login; embeds sandboxed/credentialless; owner links owner-only'};
  }
};
})();
