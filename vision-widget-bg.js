/* VISION WIDGET BACKGROUNDS tagger — Anthony 2026-12-26 21:49 CST
   Bad ass hyper images on every widget background, all over the app.
   Rotates 16 embedded renders; page-preferred image leads each page. */
(function(){
"use strict";
var ALL=["overview","trading","brains","studio","towers","agents","tasks","news","connectors","wallets","content","team","code","stores","settings","browser"];
var PAGE_BG={"overview":"overview","trading":"trading","second-brain":"brains","studio":"studio","towers":"towers","all-systems":"towers","agents":"agents","bots":"agents","tasks":"tasks","news-live":"news","live-log":"news","connectors":"connectors","content":"content","team":"team","code":"code","stores":"stores","settings":"settings","metrics":"settings","location":"settings","browser":"browser"};
var SEL=".dp,.tile,.card,.widget,.panel,.featcard,.livecard,.bcard,.group,[class*='card'],[class*='widget'],[class*='panel']";
function page(){
  var h=(location.hash||"").replace(/^#\/?/,"");
  var m=h.match(/(?:page\/)?([a-z-]+)/);
  if(m&&PAGE_BG[m[1]])return m[1];
  var on=document.querySelector(".navitem.on[data-page],.navitem.active[data-page]");
  if(on&&PAGE_BG[on.getAttribute("data-page")])return on.getAttribute("data-page");
  return document.body.getAttribute("data-vpage")||"overview";
}
function tag(){
  var p=page();
  document.body.setAttribute("data-vpage",p);
  var lead=PAGE_BG[p]||"overview";
  var order=[lead].concat(ALL.filter(function(n){return n!==lead;}));
  var els=document.querySelectorAll(SEL),i=0;
  els.forEach(function(el){
    if(el.closest("aside,.sidebar,header,nav,button"))return;
    var r=el.getBoundingClientRect();
    if(r.width<130||r.height<44)return;
    if(el.querySelector("video,iframe"))return; /* never wash over live video/browser */
    el.setAttribute("data-wbg",order[i%order.length]);
    i++;
  });
  return i;
}
var t=null;
function schedule(){clearTimeout(t);t=setTimeout(tag,120);}
window.addEventListener("hashchange",schedule);
document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest("[data-page],.navitem"))setTimeout(tag,350);
},true);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tag);else tag();
var pv=document.getElementById("pageView");
if(pv&&window.MutationObserver)new MutationObserver(schedule).observe(pv,{childList:true,subtree:false});
setInterval(tag,4000); /* panels injected late still get backgrounds */
window.__visionWidgetBg={tag:tag,page:page,images:ALL.slice()};
})();
