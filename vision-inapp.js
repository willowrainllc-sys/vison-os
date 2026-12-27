/* Vision in-app router — Anthony 2026-12-26: "Period nothing goes external".
   Every external link / window.open / video tap opens INSIDE the app:
   videos in the in-page player, sites/articles/connectors in the Vision
   Browser window. No external tabs, redirects, or apps. Ever. */
(function(){
'use strict';
if(window.__visionInApp)return;window.__visionInApp=true;
var css='#viModal{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(3,4,6,.72);backdrop-filter:blur(10px)}'
+'#viModal.on{display:flex}#viWin{width:min(1100px,96vw);height:min(88dvh,900px);display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:#0a0c10;color:#f7f8f2;border:1px solid rgba(216,255,61,.45);box-shadow:0 30px 90px rgba(0,0,0,.65)}'
+'#viBar{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(90deg,rgba(139,61,255,.35),rgba(34,211,238,.22));font:700 13px system-ui}'
+'#viBar .dot{width:10px;height:10px;border-radius:50%;background:#d8ff3d;box-shadow:0 0 14px #d8ff3d}'
+'#viTitle{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#viUrl{opacity:.65;font-weight:500;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:42vw}'
+'#viBar button{border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:6px 14px;font:700 12px system-ui;cursor:pointer}'
+'#viFrame{flex:1;width:100%;border:0;background:#000}#viNote{padding:8px 14px;font:500 11px system-ui;opacity:.75}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var modal=document.createElement('div');modal.id='viModal';modal.setAttribute('role','dialog');modal.setAttribute('aria-label','Vision in-app window');
modal.innerHTML='<div id="viWin"><div id="viBar"><span class="dot"></span><span id="viTitle">VISION</span><span id="viUrl"></span>'
+'<button id="viMin" type="button">— MIN</button><button id="viClose" type="button">✕ CLOSE</button></div>'
+'<iframe id="viFrame" title="Vision in-app player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen referrerpolicy="no-referrer"></iframe>'
+'<div id="viNote">Playing inside Vision — nothing leaves the app.</div></div>';
function mount(){if(!document.body){setTimeout(mount,50);return;}document.body.appendChild(modal);
 modal.querySelector('#viClose').onclick=close;
 modal.querySelector('#viMin').onclick=close;
 modal.addEventListener('click',function(e){if(e.target===modal)close();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});}
mount();
var frame=function(){return modal.querySelector('#viFrame');};
function close(){modal.classList.remove('on');var f=frame();if(f)f.src='about:blank';}
function ytId(u){var m=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{6,})/);return m?m[1]:null;}
function embedFor(url){
 var id=ytId(url);
 if(id)return{src:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&modestbranding=1&playsinline=1',title:'▶ VIDEO · IN-APP PLAYER'};
 var ch=url.match(/youtube\.com\/channel\/([\w-]+)\/live/);
 if(ch)return{src:'https://www.youtube-nocookie.com/embed/live_stream?channel='+ch[1]+'&autoplay=1&rel=0&playsinline=1',title:'● LIVE · IN-APP PLAYER'};
 var ig=url.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/);
 if(ig)return{src:'https://www.instagram.com/reel/'+ig[1]+'/embed',title:'▶ REEL · IN-APP PLAYER'};
 var tt=url.match(/tiktok\.com\/@[\w.]+\/video\/(\d+)/);
 if(tt)return{src:'https://www.tiktok.com/embed/v2/'+tt[1],title:'▶ VIDEO · IN-APP PLAYER'};
 if(/\.(mp4|webm|mov)(\?|$)/i.test(url))return{src:url,title:'▶ VIDEO · IN-APP PLAYER'};
 return{src:url,title:'VISION BROWSER · IN-APP'};
}
function openInApp(url,label){
 if(!url)return;
 var abs;try{abs=new URL(url,location.href).href;}catch(e){return;}
 var e=embedFor(abs);
 modal.querySelector('#viTitle').textContent=label||e.title;
 modal.querySelector('#viUrl').textContent=abs;
 var f=frame();f.src=e.src;
 modal.classList.add('on');
 try{window.dispatchEvent(new CustomEvent('vision:inapp',{detail:{url:abs,embed:e.src}}));}catch(x){}
}
window.__visionOpenInApp=openInApp;
window.__visionCloseInApp=close;
function isExternal(url){
 try{var u=new URL(url,location.href);
  if(!/^https?:$/.test(u.protocol))return false;
  return u.origin!==location.origin;}catch(e){return false;}
}
/* 1) Every external anchor tap stays in-app (capture, before anything else). */
document.addEventListener('click',function(ev){
 var a=ev.target.closest&&ev.target.closest('a[href]');
 if(!a)return;
 var href=a.getAttribute('href')||'';
 if(href.charAt(0)==='#'||href.indexOf('javascript:')===0)return;
 if(!isExternal(href))return;
 ev.preventDefault();ev.stopPropagation();
 openInApp(href,(a.textContent||'').trim().slice(0,60)||null);
},true);
/* 2) window.open external -> in-app window. Internal passes through. */
var nativeOpen=window.open;
window.open=function(url,target,features){
 if(url&&isExternal(String(url))){openInApp(String(url));return{closed:false,close:close,focus:function(){},postMessage:function(){}};}
 return nativeOpen.call(window,url,target,features);
};
/* 3) Forms targeting a new tab stay in-app. */
document.addEventListener('submit',function(ev){
 var f=ev.target;
 if(f&&f.action&&isExternal(f.action)){ev.preventDefault();openInApp(f.action);}
},true);
})();
