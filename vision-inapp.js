/* In-app router — Anthony 2026-12-26: "Period nothing goes external" +
   "videos on the live feeds when tapped open full screen in our apps only,
   that's all four apps." Every external link / window.open / video tap
   opens INSIDE the app: videos + live in the FULLSCREEN in-app player,
   sites/articles/connectors in the in-app browser window.
   No external tabs, redirects, or apps. Ever. No outside app names. */
(function(){
'use strict';
if(window.__visionInApp)return;window.__visionInApp=true;
var css='#viModal{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(3,4,6,.72);backdrop-filter:blur(10px)}'
+'#viModal.on{display:flex}#viWin{width:min(1100px,96vw);height:min(88dvh,900px);display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:#050607;color:#f7f8f2;border:1px solid rgba(216,255,61,.45);box-shadow:0 30px 90px rgba(0,0,0,.65)}'
+'#viBar{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(90deg,rgba(139,61,255,.35),rgba(34,211,238,.22));font:700 13px system-ui}'
+'#viBar .dot{width:10px;height:10px;border-radius:50%;background:#d8ff3d;box-shadow:0 0 14px #d8ff3d;flex:none}'
+'#viTitle{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#viUrl{opacity:.65;font-weight:500;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:42vw}'
+'#viBar button{border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:6px 14px;font:700 12px system-ui;cursor:pointer;flex:none}'
+'#viFrame{flex:1;width:100%;border:0;background:#000}#viNote{padding:8px 14px;font:500 11px system-ui;opacity:.75}'
/* FULLSCREEN video/live: fills the whole app viewport, bar overlays top */
+'#viModal.fs{background:#000;backdrop-filter:none}'
+'#viModal.fs #viWin{width:100dvw;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0;box-shadow:none;position:relative}'
+'#viModal.fs #viBar{position:absolute;top:0;left:0;right:0;z-index:2;background:linear-gradient(180deg,rgba(0,0,0,.78),rgba(0,0,0,0));padding:12px 14px 26px}'
+'#viModal.fs #viFrame{position:absolute;inset:0;width:100%;height:100%}'
+'#viModal.fs #viNote{display:none}#viModal.fs #viUrl{display:none}'
+'#viWin:fullscreen{width:100%;height:100%;border:0;border-radius:0}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var modal=document.createElement('div');modal.id='viModal';modal.setAttribute('role','dialog');modal.setAttribute('aria-label','In-app player');
modal.innerHTML='<div id="viWin"><div id="viBar"><span class="dot"></span><span id="viTitle">IN-APP PLAYER</span><span id="viUrl"></span>'
+'<button id="viMin" type="button">— MIN</button><button id="viClose" type="button">✕ CLOSE</button></div>'
+'<iframe id="viFrame" title="In-app player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen referrerpolicy="no-referrer"></iframe>'
+'<div id="viNote">Playing inside the app — nothing leaves.</div></div>';
function mount(){if(!document.body){setTimeout(mount,50);return;}document.body.appendChild(modal);
 modal.querySelector('#viClose').onclick=close;
 modal.querySelector('#viMin').onclick=minimize;
 modal.addEventListener('click',function(e){if(e.target===modal&&!modal.classList.contains('fs'))close();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.fullscreenElement)close();});
 /* Esc out of native fullscreen shrinks back to the in-app window, still playing */
 document.addEventListener('fullscreenchange',function(){
  if(!document.fullscreenElement&&modal.classList.contains('on')&&modal.dataset.nativeFs==='1'){
   modal.dataset.nativeFs='';modal.classList.remove('fs');}});}
mount();
var frame=function(){return modal.querySelector('#viFrame');};
function close(){modal.classList.remove('on');modal.classList.remove('fs');modal.dataset.nativeFs='';
 var f=frame();if(f)f.src='about:blank';
 if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});}
function minimize(){/* fullscreen -> windowed in-app, keeps playing; windowed -> close */
 if(modal.classList.contains('fs')){modal.classList.remove('fs');modal.dataset.nativeFs='';
  if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});}
 else close();}
function ytId(u){var m=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{6,})/);return m?m[1]:null;}
function embedFor(url){
 var id=ytId(url);
 if(id)return{kind:'video',src:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&modestbranding=1&playsinline=1',title:'▶ VIDEO · FULLSCREEN IN-APP'};
 var ch=url.match(/youtube\.com\/channel\/([\w-]+)\/live/);
 if(ch)return{kind:'video',src:'https://www.youtube-nocookie.com/embed/live_stream?channel='+ch[1]+'&autoplay=1&rel=0&playsinline=1',title:'● LIVE · FULLSCREEN IN-APP'};
 var ig=url.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/);
 if(ig)return{kind:'video',src:'https://www.instagram.com/reel/'+ig[1]+'/embed',title:'▶ REEL · FULLSCREEN IN-APP'};
 var tt=url.match(/tiktok\.com\/@[\w.]+\/video\/(\d+)/);
 if(tt)return{kind:'video',src:'https://www.tiktok.com/embed/v2/'+tt[1],title:'▶ VIDEO · FULLSCREEN IN-APP'};
 if(/\.(mp4|webm|mov)(\?|$)/i.test(url))return{kind:'video',src:url,title:'▶ VIDEO · FULLSCREEN IN-APP'};
 return{kind:'site',src:url,title:'IN-APP BROWSER'};
}
function openInApp(url,label,opts){
 if(!url)return;
 var abs;try{abs=new URL(url,location.href).href;}catch(e){return;}
 var e=embedFor(abs);
 var fs=e.kind==='video'||!!(opts&&opts.fullscreen);
 modal.querySelector('#viTitle').textContent=label||e.title;
 modal.querySelector('#viUrl').textContent=abs;
 var f=frame();f.src=e.src;
 modal.classList.toggle('fs',fs);
 modal.classList.add('on');
 if(fs){/* native fullscreen on the tap gesture; CSS fs fills viewport where native is unavailable (iOS) */
  var win=modal.querySelector('#viWin');
  if(win.requestFullscreen){modal.dataset.nativeFs='1';
   var p=win.requestFullscreen();if(p&&p.catch)p.catch(function(){modal.dataset.nativeFs='';});}}
 try{window.dispatchEvent(new CustomEvent('vision:inapp',{detail:{url:abs,embed:e.src,kind:e.kind,fullscreen:fs}}));}catch(x){}
}
window.__visionOpenInApp=openInApp;
window.__visionCloseInApp=close;
/* Payment + owner consoles NEVER open external and never iframe a hosted
   payment page (that can surface the browser's saved Link card / owner
   stuff). Payment taps go to OUR in-app embedded checkout; owner
   dashboards are refused in-app. Anthony 2026-12-26. */
function paymentRoute(url){
 try{var u=new URL(url,location.href);var h=u.hostname.toLowerCase();
  if(h==='dashboard.stripe.com'||h==='connect.stripe.com')
   return{blocked:true,label:'OWNER AREA — NOT OPENED IN APP'};
  if(h==='buy.stripe.com'||h==='checkout.stripe.com'||h==='billing.stripe.com'){
   var plan=/freechat/i.test(url)?'freechat-pro':/anthony/i.test(url)&&!/asi/i.test(url)?'anthony-pro':'asi-unlimited';
   return{checkout:'/checkout.html?plan='+plan,label:'SUBSCRIBE · IN-APP CHECKOUT'};}
 }catch(e){}
 return null;
}
function openPayment(url,label){
 var r=paymentRoute(url);if(!r)return false;
 if(r.blocked){openInApp('about:blank',r.label);var f=frame();
  if(f){f.removeAttribute('src');f.srcdoc='<body style="background:#050607;color:#f7f8f2;font-family:system-ui;padding:32px"><h2>Owner area stays closed</h2><p>Payment dashboards never open inside the app or from a payment tap.</p></body>';}
  return true;}
 /* same-origin checkout page inside the in-app window — never a new tab */
 openInApp(location.origin+r.checkout,label||r.label);
 return true;
}
function isExternal(url){
 try{var u=new URL(url,location.href);
  if(!/^https?:$/.test(u.protocol))return false;
  return u.origin!==location.origin;}catch(e){return false;}
}
/* 1) Every external anchor tap stays in-app (capture, before anything else).
      Video/live anchors open FULLSCREEN. Ctrl/cmd/middle-click too. */
function anchorTap(ev){
 var a=ev.target.closest&&ev.target.closest('a[href]');
 if(a){var href=a.getAttribute('href')||'';
  if(href.charAt(0)==='#'||href.indexOf('javascript:')===0)return;
  if(!isExternal(href))return;
  ev.preventDefault();ev.stopPropagation();
  if(openPayment(href,(a.textContent||'').trim().slice(0,60)||null))return;
  openInApp(href,(a.textContent||'').trim().slice(0,60)||null);
  return;}
 /* feed cards/thumbs that carry the video URL in data attrs (no anchor) */
 var c=ev.target.closest&&ev.target.closest('[data-video-url],[data-inapp-url]');
 if(c){var u=c.getAttribute('data-video-url')||c.getAttribute('data-inapp-url');
  if(u&&isExternal(u)){ev.preventDefault();ev.stopPropagation();
   if(openPayment(u))return;
   openInApp(u,(c.getAttribute('data-video-title')||'').slice(0,60)||null,
    {fullscreen:!!c.getAttribute('data-video-url')});}}
}
document.addEventListener('click',anchorTap,true);
document.addEventListener('auxclick',function(ev){if(ev.button===1)anchorTap(ev);},true);
/* 2) window.open external -> in-app (video = fullscreen). Internal passes. */
var nativeOpen=window.open;
window.open=function(url,target,features){
 if(url&&isExternal(String(url))){if(!openPayment(String(url)))openInApp(String(url));return{closed:false,close:close,focus:function(){},postMessage:function(){}};}
 return nativeOpen.call(window,url,target,features);
};
/* 3) Forms targeting a new tab stay in-app. */
document.addEventListener('submit',function(ev){
 var f=ev.target;
 if(f&&f.action&&isExternal(f.action)){ev.preventDefault();if(!openPayment(f.action))openInApp(f.action);}
},true);
})();
