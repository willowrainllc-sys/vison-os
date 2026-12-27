/* BOARD LOCK 2026-12-26 — Anthony: "boxes that resize and move and change
   out never detach from the board, just move around and resize and shrink."
   Drag handle = swap slots with panel under pointer (highlighted).
   Resize corner = move grid column boundary (neighbour column shrinks,
   total preserved) + height trade with panel below (it shrinks).
   NEVER position:fixed, NEVER transform-translate, NEVER overlay/void.
   Overview has its own grid engine (vision-overview-grid.js), same rule. */
(function(){
'use strict';
var css=document.createElement('style');
css.textContent='.bl-target{outline:3px solid #d8ff3d!important;outline-offset:-3px}'
 +'.bl-dragging{opacity:.55}';
document.head.appendChild(css);
function keyOf(el,i){return el.id||el.dataset.nlWidget||el.dataset.stpanel||('p'+i)}
function attach(root,panelSel,opts){
 opts=opts||{};
 var panels=[].slice.call(root.querySelectorAll(panelSel));
 if(!panels.length)return null;
 (opts.oldKeys||[]).forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
 panels.forEach(function(el,i){
  el.classList.remove('nl-free','st-free');
  el.style.position='';el.style.left='';el.style.top='';el.style.transform='';el.style.zIndex='';
  el.dataset.blKey=keyOf(el,i);
 });
 /* slots: fixed board positions panels swap between */
 var slots=panels.map(function(el){return{parent:el.parentElement}});
 var origOrder=panels.map(function(el){return el.dataset.blKey});
 function byKey(k){return panels.filter(function(el){return el.dataset.blKey===k})[0]}
 function place(order){
  order.forEach(function(k,i){var el=byKey(k);if(el&&slots[i])slots[i].parent.appendChild(el)});
  /* appendChild in slot order preserves column grouping; re-sort each parent */
  var seen=[];
  slots.forEach(function(s){if(seen.indexOf(s.parent)<0)seen.push(s.parent)});
  seen.forEach(function(p){
   var want=order.filter(function(k){var el=byKey(k);return el&&slots[order.indexOf(k)].parent===p});
   want.forEach(function(k){p.appendChild(byKey(k))});
  });
 }
 function gridAncestors(el){
  var out=[],n=el.parentElement;
  while(n&&n!==document.body){
   var cs=getComputedStyle(n);
   if(cs.display==='grid'&&cs.gridTemplateColumns.split(/\s+/).length>1)out.push(n);
   n=n.parentElement;
  }
  return out;
 }
 function save(){
  if(!opts.key)return;
  var grids={};
  panels.forEach(function(el){gridAncestors(el).forEach(function(g){
   if(g.id||g.className)grids[g.id||g.className]=g.style.gridTemplateColumns||''})});
  var data={order:panels.slice().sort(function(a,b){
     return (a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)?-1:1})
    .map(function(el){return el.dataset.blKey}),
   heights:{},grids:grids};
  /* order by slot: slot i holds whichever panel currently sits there */
  data.order=slots.map(function(s,i){
   var inParent=[].slice.call(s.parent.children).filter(function(c){return panels.indexOf(c)>=0});
   var slotIdx=slots.slice(0,i).filter(function(x){return x.parent===s.parent}).length;
   return inParent[slotIdx]?inParent[slotIdx].dataset.blKey:origOrder[i]});
  panels.forEach(function(el){if(el.style.height)data.heights[el.dataset.blKey]=el.style.height});
  try{localStorage.setItem(opts.key,JSON.stringify(data))}catch(e){}
 }
 function restore(){
  if(!opts.key)return;
  var d;try{d=JSON.parse(localStorage.getItem(opts.key)||'null')}catch(e){}
  if(!d)return;
  if(d.order&&d.order.length===panels.length)place(d.order);
  if(d.heights)Object.keys(d.heights).forEach(function(k){var el=byKey(k);if(el)el.style.height=d.heights[k]});
  if(d.grids)Object.keys(d.grids).forEach(function(sel){
   if(!d.grids[sel])return;
   var g=document.getElementById(sel)||root.querySelector('.'+String(sel).trim().split(/\s+/).join('.'));
   if(g)g.style.gridTemplateColumns=d.grids[sel]});
 }
 function swap(a,b){
  if(a===b)return;
  var pa=a.parentElement,pb=b.parentElement;
  var ma=document.createComment('bl'),mb=document.createComment('bl');
  pa.insertBefore(ma,a);pb.insertBefore(mb,b);
  pa.insertBefore(b,ma);pb.insertBefore(a,mb);
  ma.remove();mb.remove();save();
 }
 function resizeBy(el,dx,dy){
  if(dx){
   var grids=gridAncestors(el);
   for(var gi=0;gi<grids.length;gi++){
    var g=grids[gi],cols=getComputedStyle(g).gridTemplateColumns.split(/\s+/).map(parseFloat);
    if(cols.length<2||cols.some(function(n){return!isFinite(n)}))continue;
    /* which column is el in: nearest ancestor child of g */
    var node=el;while(node.parentElement!==g)node=node.parentElement;
    var kids=[].slice.call(g.children),ci=kids.indexOf(node);
    if(ci<0)continue;
    var bi=ci<cols.length-1?ci:ci-1,delta=ci<cols.length-1?dx:-dx;
    var d=Math.max(220-cols[bi],Math.min(delta,cols[bi+1]-220));
    if(d){cols[bi]+=d;cols[bi+1]-=d;
     g.style.gridTemplateColumns=cols.map(function(n){return Math.round(n)+'px'}).join(' ')}
    break;
   }
  }
  if(dy){
   var next=el.nextElementSibling;
   while(next&&panels.indexOf(next)<0)next=next.nextElementSibling;
   var h=el.getBoundingClientRect().height;
   var nh=Math.max(120,Math.min(1000,h+dy)),applied=nh-h;
   if(next&&applied>0){
    var nH=next.getBoundingClientRect().height;
    var shrink=Math.min(applied,Math.max(0,nH-120));
    if(shrink>0){next.style.minHeight='120px';next.style.height=Math.round(nH-shrink)+'px';next.style.overflow='auto'}
   }
   el.style.height=Math.round(nh)+'px';el.style.overflow='auto';
  }
  if(opts.onResize)try{opts.onResize()}catch(e){}
 }
 panels.forEach(function(el){
  var handle=opts.handle?el.querySelector(opts.handle):null;
  var grip=opts.resizer?el.querySelector(opts.resizer):null;
  if(handle&&!handle.dataset.blBound){
   handle.dataset.blBound='1';handle.style.touchAction='none';
   handle.addEventListener('pointerdown',function(e){
    if(e.target.closest('button,a,input,select,textarea')&&e.target!==handle)return;
    e.preventDefault();el.classList.add('bl-dragging');
    var target=null;
    function mv(ev){
     var under=document.elementFromPoint(ev.clientX,ev.clientY);
     var t=under?under.closest(panelSel):null;
     if(t&&panels.indexOf(t)<0)t=null;
     if(target&&target!==t)target.classList.remove('bl-target');
     target=(t&&t!==el)?t:null;
     if(target)target.classList.add('bl-target');
    }
    function up(){
     removeEventListener('pointermove',mv);removeEventListener('pointerup',up);
     el.classList.remove('bl-dragging');
     if(target){target.classList.remove('bl-target');swap(el,target)}
    }
    addEventListener('pointermove',mv);addEventListener('pointerup',up);
   });
  }
  if(grip&&!grip.dataset.blBound){
   grip.dataset.blBound='1';grip.style.touchAction='none';
   grip.addEventListener('pointerdown',function(e){
    e.preventDefault();e.stopPropagation();
    var sx=e.clientX,sy=e.clientY,lx=0,ly=0;
    function mv(ev){resizeBy(el,ev.clientX-sx-lx,ev.clientY-sy-ly);lx=ev.clientX-sx;ly=ev.clientY-sy}
    function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);save()}
    addEventListener('pointermove',mv);addEventListener('pointerup',up);
   });
   grip.addEventListener('keydown',function(e){
    var st=e.shiftKey?32:8,dx=0,dy=0;
    if(e.key==='ArrowRight')dx=st;else if(e.key==='ArrowLeft')dx=-st;
    else if(e.key==='ArrowDown')dy=st;else if(e.key==='ArrowUp')dy=-st;else return;
    e.preventDefault();resizeBy(el,dx,dy);save();
   });
  }
 });
 restore();
 return{panels:panels,swap:swap,resizeBy:resizeBy,save:save,
  reset:function(){
   if(opts.key)try{localStorage.removeItem(opts.key)}catch(e){}
   panels.forEach(function(el){el.style.height='';el.style.overflow='';
    gridAncestors(el).forEach(function(g){g.style.gridTemplateColumns=''})});
   place(origOrder);
  },
  state:function(){return{attached:panels.length,
   detached:panels.filter(function(el){var cs=getComputedStyle(el);
    return cs.position==='fixed'||(el.style.transform&&el.style.transform!=='none')}).length}}};
}
window.__boardLock={attach:attach};
})();
