/* Vision G theme: night = onyx black (not blue), day = ultra white, highlighter accents. */
(function(){
"use strict";
function cur(){try{return localStorage.getItem("vision_mode")||"night"}catch(e){return "night"}}
function apply(m){document.documentElement.dataset.mode=m;
  try{localStorage.setItem("vision_mode",m)}catch(e){}
  var b=document.getElementById("vision-mode-btn");
  if(b)b.textContent=m==="day"?"☾ NIGHT · ONYX":"☀ DAY · ULTRA WHITE";}
function build(){var host=document.querySelector(".navright");
  if(host&&!document.getElementById("vision-mode-btn")){
    var b=document.createElement("button");b.type="button";b.id="vision-mode-btn";b.className="ghcat";
    b.title="Day ultra white / night onyx";b.style.cursor="pointer";b.style.font="inherit";
    b.onclick=function(){apply(cur()==="day"?"night":"day")};
    host.insertBefore(b,host.querySelector(".vl-wrap")||host.querySelector(".get")||null);}
  apply(cur());}
apply(cur());
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
window.VisionTheme={apply:apply,current:cur};
})();
