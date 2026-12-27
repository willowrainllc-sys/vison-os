/* upgraded: crystal orb (render quality, our palette) */
/* Visio crystal orb — Anthony 2026-12-26 19:35: render quality first, clean design,
   OUR palette (onyx/ultra-white/highlighter/purple/magenta/cyan/teal/gold), not sample blue.
   Photoreal crystal plates (faceted eye orb + glass waveform orb), grade-mapped to palette. */
(function(){
var EYE='/images/orb-crystal-eye.jpg?v=fuller-eye-1948', WAVE='/images/orb-crystal-wave.jpg';
var css=""
/* clean: kill old flat orb drawings */
+".orb-eye,#orbEyeMain{display:none!important}"
+".orb .core,.orb .ring,.orb .wave{display:none!important}"
+".logo .orb:before,.logo .orb:after{display:none!important}"
/* crystal plate mount */
+".crystal-orb{position:absolute;inset:0;overflow:hidden;border-radius:50%;pointer-events:none;"
+"-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 62%,rgba(0,0,0,.85) 76%,transparent 98%);"
+"mask-image:radial-gradient(circle at 50% 50%,#000 62%,rgba(0,0,0,.85) 76%,transparent 98%)}"
+".crystal-orb img{position:absolute;inset:-6%;width:112%;height:112%;object-fit:cover;object-position:50% 50%;"
+"filter:saturate(1.12) contrast(1.06) brightness(1.05);animation:crystalBreathe 5.2s ease-in-out infinite;will-change:transform}"
+".crystal-orb.eye-full img{inset:-2%;width:104%;height:104%}"
+".crystal-orb.wide{-webkit-mask-image:radial-gradient(ellipse 72% 78% at 50% 50%,#000 58%,rgba(0,0,0,.8) 76%,transparent 98%);"
+"mask-image:radial-gradient(ellipse 72% 78% at 50% 50%,#000 58%,rgba(0,0,0,.8) 76%,transparent 98%)}"
/* specular sweep + depth */
+".crystal-orb:after{content:'';position:absolute;inset:0;border-radius:inherit;"
+"background:linear-gradient(115deg,transparent 32%,rgba(255,255,255,.20) 46%,transparent 60%);"
+"background-size:240% 100%;animation:crystalShine 7s ease-in-out infinite;mix-blend-mode:screen}"
+".crystal-orb:before{content:'';position:absolute;inset:0;border-radius:inherit;z-index:2;"
+"box-shadow:inset 0 0 0 1px rgba(216,255,61,.28),inset 0 -18px 34px rgba(5,6,7,.55),inset 0 14px 26px rgba(255,255,255,.14)}"
+"@keyframes crystalBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}"
+"@keyframes crystalShine{0%,55%{background-position:130% 0}85%,100%{background-position:-60% 0}}"
/* glow in our palette */
+".orb{filter:drop-shadow(0 18px 34px rgba(5,6,7,.55)) drop-shadow(0 0 26px rgba(139,61,255,.45)) drop-shadow(0 0 54px rgba(20,224,200,.28))}"
+".logo .orb{border:0!important;background:#050607!important;overflow:visible}"
/* one clean orbit ring, highlighter->teal->magenta */
+".crystal-ring{position:absolute;inset:-4% -13%;border-radius:50%;pointer-events:none;z-index:3;"
+"border:2px solid transparent;border-top-color:rgba(216,255,61,.85);border-right-color:rgba(20,224,200,.75);"
+"border-bottom-color:rgba(255,46,166,.55);border-left-color:rgba(139,61,255,.65);"
+"transform:rotate(-14deg) scaleY(.34);animation:crystalRing 14s linear infinite;"
+"filter:drop-shadow(0 0 8px rgba(20,224,200,.65))}"
+"@keyframes crystalRing{from{transform:rotate(-14deg) scaleY(.34) rotate(0)}to{transform:rotate(-14deg) scaleY(.34) rotate(360deg)}}"
/* waveform bars: only while speaking/listening, clean */
+".crystal-wave{position:absolute;left:22%;right:22%;top:50%;height:26%;transform:translateY(-50%);z-index:4;"
+"display:none;align-items:center;justify-content:center;gap:3px;pointer-events:none}"
+"body.visio-speaking .crystal-wave,body.visio-listening .crystal-wave,.orb.speaking .crystal-wave{display:flex}"
+".crystal-wave i{width:3px;border-radius:3px;background:linear-gradient(180deg,#f7f8f2,#14e0c8,#8b3dff);"
+"box-shadow:0 0 10px rgba(20,224,200,.9);animation:crystalWave 1s ease-in-out infinite}"
+"@keyframes crystalWave{0%,100%{height:18%}50%{height:96%}}"
/* ASI / big-three orb slots */
+".asi-orb,.morb{position:relative!important;overflow:visible!important;background:#050607!important;color:transparent!important;"
+"border:0!important;filter:drop-shadow(0 14px 28px rgba(5,6,7,.5)) drop-shadow(0 0 24px rgba(139,61,255,.5))}"
+".vg-orb-eye{background-image:url("+EYE+")!important;background-size:cover!important;background-position:center!important;"
+"border-radius:50%!important;-webkit-mask-image:radial-gradient(circle,#000 64%,transparent 98%);mask-image:radial-gradient(circle,#000 64%,transparent 98%)}"
+".orb{aspect-ratio:1}"
+".orb-wrap .orb{width:min(260px,62vw)!important;height:auto!important;aspect-ratio:1!important;margin:0 auto!important}"
+".center .globeImg,.center #globe{display:none!important}"
+".crystal-main{position:absolute;left:50%;top:9%;transform:translateX(-50%);width:min(500px,88%);aspect-ratio:1.45;z-index:1;pointer-events:none;"
+"filter:drop-shadow(0 24px 44px rgba(5,6,7,.6)) drop-shadow(0 0 40px rgba(139,61,255,.45))}"
+".crystal-main .crystal-orb{inset:0}"
+"@media(prefers-reduced-motion:reduce){.crystal-orb img,.crystal-ring,.crystal-orb:after{animation:none}}";
var st=document.createElement('style');st.id='vision-orb-crystal-css';st.textContent=css;document.head.appendChild(st);
function plate(wide){
 var d=document.createElement('div');d.className='crystal-orb'+(wide?' wide':' eye-full');
 d.innerHTML='<img alt="" src="'+(wide?WAVE:EYE)+'">';
 return d;
}
function waveBars(){
 var w=document.createElement('div');w.className='crystal-wave';
 for(var i=0;i<21;i++){var b=document.createElement('i');b.style.animationDelay=(i*0.055)+'s';w.appendChild(b)}
 return w;
}
function mount(){
 document.querySelectorAll('.orb,.asi-orb,.morb').forEach(function(o){
  if(o.querySelector('.crystal-orb'))return;
  var wide=o.offsetWidth>150;
  o.appendChild(plate(wide));
  if(wide){var r=document.createElement('div');r.className='crystal-ring';o.appendChild(r)}
  if(wide)o.appendChild(waveBars());
 });
 var center=document.querySelector('.center');
 if(center&&!center.querySelector('.crystal-main')){var cm=document.createElement('div');cm.className='crystal-main';cm.appendChild(plate(true));var cr=document.createElement('div');cr.className='crystal-ring';cm.appendChild(cr);cm.appendChild(waveBars());center.appendChild(cm)}
 var g=document.querySelector('.globeImg');
 if(g&&g.getAttribute('src')!==WAVE){g.setAttribute('src',WAVE);g.style.filter='saturate(1.12) contrast(1.06) brightness(1.05) drop-shadow(0 0 34px rgba(139,61,255,.45))'}
 var old=document.getElementById('orbEyeMain');if(old)old.remove();document.querySelectorAll('.orb-eye').forEach(function(e){e.remove()});
}
function track(x,y){
 document.querySelectorAll('.crystal-orb img').forEach(function(img){
  var r=img.parentElement.getBoundingClientRect();if(!r.width)return;
  var dx=Math.max(-1,Math.min(1,(x-(r.left+r.width/2))/420));
  var dy=Math.max(-1,Math.min(1,(y-(r.top+r.height/2))/420));
  img.style.translate=(dx*r.width*0.022)+'px '+(dy*r.height*0.022)+'px';
 });
}
addEventListener('pointermove',function(e){track(e.clientX,e.clientY)},{passive:true});
addEventListener('touchmove',function(e){if(e.touches[0])track(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
setInterval(mount,1200);
window.__orbCrystal={mounted:function(){return document.querySelectorAll('.crystal-orb').length},palette:'ours',render:'photoreal-crystal'};
})();
