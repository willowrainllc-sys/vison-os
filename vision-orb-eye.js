/* Vision orb eye — Anthony 2026-12-26: eye inside the orb, iris tracking, blink. */
(function(){
var css=".orb-eye{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:3}"
+".orb-eye .sclera{width:58%;height:40%;background:radial-gradient(ellipse at 50% 42%,#fff 0 55%,#d8f6ff 78%,#6fd8c8 100%);border-radius:50%/60%;box-shadow:inset 0 -6px 14px #14e0c855,inset 0 4px 10px #0003,0 0 22px #ffffff99;position:relative;overflow:hidden;animation:visioBlink 5.4s infinite}"
+".orb-eye .iris{position:absolute;left:50%;top:50%;width:46%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);background:conic-gradient(from 20deg,#14e0c8,#8b3dff,#22d3ee,#ff2ea6,#d8ff3d,#14e0c8);box-shadow:0 0 0 2px #05060788,inset 0 0 12px #000c;transition:transform .12s ease-out}"
+".orb-eye .iris::before{content:'';position:absolute;inset:30%;border-radius:50%;background:radial-gradient(circle at 38% 34%,#334,#000 65%)}"
+".orb-eye .iris::after{content:'';position:absolute;left:24%;top:16%;width:22%;height:22%;border-radius:50%;background:#fff;opacity:.95}"
+"@keyframes visioBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}"
+"#orbEyeMain{position:fixed;left:50%;top:50%;width:min(17vmin,170px);aspect-ratio:1;transform:translate(-50%,-50%);top:37%;pointer-events:none;z-index:4}";
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function eyeHTML(){return '<div class="orb-eye"><div class="sclera"><div class="iris"></div></div></div>'}
function mount(){
  document.querySelectorAll('.logo .orb,.orb:not(:has(.orb-eye))').forEach(function(o){if(o.offsetWidth<=80&&!o.querySelector('.orb-eye'))o.insertAdjacentHTML('beforeend',eyeHTML())});
  var c=document.getElementById('orbFx');
  if(c&&!document.getElementById('orbEyeMain')){
    var d=document.createElement('div');d.id='orbEyeMain';d.innerHTML=eyeHTML();document.body.appendChild(d);
  }
}
function track(x,y){document.querySelectorAll('.orb-eye .iris').forEach(function(ir){var r=ir.parentElement.getBoundingClientRect();if(!r.width)return;var cx=r.left+r.width/2,cy=r.top+r.height/2,dx=Math.max(-1,Math.min(1,(x-cx)/320)),dy=Math.max(-1,Math.min(1,(y-cy)/320));ir.style.transform='translate(calc(-50% + '+(dx*r.width*.18)+'px),calc(-50% + '+(dy*r.height*.18)+'px))'})}
addEventListener('pointermove',function(e){track(e.clientX,e.clientY)},{passive:true});
addEventListener('touchmove',function(e){if(e.touches[0])track(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
setInterval(function(){if(!document.hidden)track(innerWidth*(.3+Math.random()*.4),innerHeight*(.3+Math.random()*.4))},3400);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
setInterval(mount,3000);
window.__orbEye={mounted:function(){return document.querySelectorAll('.orb-eye').length}};
})();
