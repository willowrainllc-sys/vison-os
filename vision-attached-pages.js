/* VISION ATTACHED PAGES 2026-12-26 — dock wake/help pills into the
   sidebar (attached, in flow) instead of floating over pages.
   Page-switch clearing itself lives in command.html clearOverlays(). */
(function(){
'use strict';
function dock(){
  var side=document.querySelector('.side'); if(!side)return;
  var lvl=side.querySelector('.lvl');
  ['visionWakePill','vgToggle'].forEach(function(id){
    var el=document.getElementById(id);
    if(el&&el.parentNode!==side){
      if(lvl)side.insertBefore(el,lvl); else side.appendChild(el);
    }
  });
}
dock();
new MutationObserver(dock).observe(document.body,{childList:true});
setInterval(dock,1500);
window.__visionAttached={dock:dock};
})();
