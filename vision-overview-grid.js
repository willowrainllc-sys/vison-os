/* OVERVIEW GRID REFLOW 2026-12-26
   Anthony: resize must push others into slots / fit / shrink — never overlay.
   Old free-floating (position:fixed) layout is dead: its saved rects are
   ignored + deleted, which restores the bad-ass Overview on first load.
   Resize = move a grid boundary (neighbour shrinks, total preserved).
   Drag header/grip = swap slots with the widget under the pointer.
   Orb dead-center + sidebar hard-coded, not movable. */
(function(){
'use strict';
var KEY='visionDeckGridV2',OLD='visionDeckLayoutV1';
try{localStorage.removeItem(OLD)}catch(e){}
var main=document.querySelector('main');if(!main)return;
var cards=[].slice.call(main.querySelectorAll('.card[id]'));
if(!cards.length)return;
var mid=main.querySelector('.mid'),bottom=main.querySelector('.bottom'),foot=main.querySelector('.foot');
var colL=main.querySelector('.colL'),colR=main.querySelector('.colR'),split=main.querySelector('.split');
var parents=[colL,colR,split,bottom,foot].filter(Boolean);
var pkey=function(el){return el===colL?'colL':el===colR?'colR':el===split?'split':el===bottom?'bottom':el===foot?'foot':el===mid?'mid':el===main?'main':'?'};
var origOrder={};parents.forEach(function(p){origOrder[pkey(p)]=[].slice.call(p.children).filter(function(c){return c.classList.contains('card')}).map(function(c){return c.id})});
function name(el){var h=el.querySelector('h2');return (h?h.textContent:'').replace(/[⠿→▾·]/g,' ').trim().split(/\s{2,}/)[0].slice(0,40)||el.id}
function tracks(el,axis){
  var v=getComputedStyle(el)[axis==='x'?'gridTemplateColumns':'gridTemplateRows'];
  return v.split(/\s+/).map(parseFloat).filter(function(n){return isFinite(n)});
}
function setTracks(el,axis,arr){
  var val=arr.map(function(n){return Math.round(n)+'px'}).join(' ');
  if(el===main)document.documentElement.style.setProperty('--vw-main-rows',val);
  else if(el===mid)document.documentElement.style.setProperty('--vw-mid-cols',val);
  else el.style.setProperty(axis==='x'?'grid-template-columns':'grid-template-rows',val,'important');
}
/* move boundary i (between track i-1 and i) by delta; neighbour absorbs it */
function boundary(el,axis,i,delta,minA,minB){
  var t=tracks(el,axis);if(i<1||i>=t.length||!delta)return 0;
  var d=Math.max(minA-t[i-1],Math.min(delta,t[i]-minB));
  if(!d)return 0;t[i-1]+=d;t[i]-=d;setTracks(el,axis,t);return d;
}
var MINC=175,MINR=84,MINCTR=300;
function deckScale(){var app=document.querySelector('.app');if(!app)return 1;var m=getComputedStyle(app).transform;var mm=/matrix\(([^,]+)/.exec(m||'');var v=mm?parseFloat(mm[1]):1;return v>0?v:1}
function resizeBy(el,dir,dx,dy){
  var p=el.parentElement,idx=[].indexOf.call(p.children,el);
  var cardIdx=[].slice.call(p.children).filter(function(c){return c.classList.contains('card')}).indexOf(el);
  if(dir.indexOf('e')>-1||dir.indexOf('w')>-1){
    var east=dir.indexOf('e')>-1,d=east?dx:-dx;
    if(p===bottom||p===foot||p===split){
      var n=p.children.length;
      if(east&&cardIdx<n-1)boundary(p,'x',cardIdx+1,dx,MINC,MINC);
      else if(east)boundary(p,'x',cardIdx,-dx,MINC,MINC); /* last: grow westward, prev shrinks */
      else if(cardIdx>0)boundary(p,'x',cardIdx,-dx,MINC,MINC);
      else boundary(p,'x',1,-dx,MINC,MINC);
    }else if(p===colL){boundary(mid,'x',1,d,240,MINCTR)}
    else if(p===colR){boundary(mid,'x',2,east?dx:-dx,MINCTR,300)}
  }
  if(dir.indexOf('s')>-1||dir.indexOf('n')>-1){
    var south=dir.indexOf('s')>-1;
    if(p===colL||p===colR){
      var rows=p.children.length;
      if(south&&idx<rows-1)boundary(p,'y',idx+1,dy,MINR,MINR);
      else if(!south&&idx>0)boundary(p,'y',idx,-dy,MINR,MINR);
      else if(south)boundary(main,'y',2,dy,300,120);       /* mid grows, bottom shrinks */
      else boundary(main,'y',2,-dy,300,120);
    }else if(p===split){
      var si=[].indexOf.call(colR.children,split);
      if(south&&si<colR.children.length-1)boundary(colR,'y',si+1,dy,MINR,MINR);
      else if(!south&&si>0)boundary(colR,'y',si,-dy,MINR,MINR);
      else boundary(main,'y',2,south?dy:-dy,300,120);
    }else if(p===bottom){
      if(south)boundary(main,'y',3,dy,120,64);             /* bottom grows, foot shrinks */
      else boundary(main,'y',2,-dy,300,120);               /* drag up: bottom grows, mid shrinks */
    }else if(p===foot){
      boundary(main,'y',3,south?dy:-dy,120,64);
    }
  }
}
function collect(){
  var out={order:{},tracks:{}};
  parents.forEach(function(p){
    out.order[pkey(p)]=[].slice.call(p.children).filter(function(c){return c.classList.contains('card')}).map(function(c){return c.id});
    out.tracks[pkey(p)]={x:tracks(p,'x'),y:tracks(p,'y')};
  });
  out.tracks.main={y:tracks(main,'y')};out.tracks.mid={x:tracks(mid,'x')};
  return out;
}
var saveT=null;
function save(){
  var layout=collect();
  try{localStorage.setItem(KEY,JSON.stringify(layout))}catch(e){}
  clearTimeout(saveT);
  saveT=setTimeout(function(){
    fetch('/api/auth/workspace-data').then(function(r){return r.ok?r.json():null}).then(function(j){
      if(!j||!j.ok)return;
      var data=Object.assign({},j.data||{},{deckGrid:layout});delete data.deckLayout;
      return fetch('/api/auth/workspace-data',{method:'POST',headers:{'content-type':'application/json','x-vision-auth':'1'},body:JSON.stringify({data:data})});
    }).catch(function(){});
  },700);
}
function applyLayout(L){
  if(!L||typeof L!=='object')return;
  if(L.order)parents.forEach(function(p){
    var ids=L.order[pkey(p)];if(!ids)return;
    ids.forEach(function(id){var el=document.getElementById(id);if(el&&el.classList.contains('card'))p.appendChild(el)});
  });
  if(L.tracks){
    parents.forEach(function(p){var t=L.tracks[pkey(p)];if(!t)return;
      if(t.x&&t.x.length===tracks(p,'x').length)setTracks(p,'x',t.x);
      if(t.y&&t.y.length===tracks(p,'y').length)setTracks(p,'y',t.y);});
    if(L.tracks.main&&L.tracks.main.y&&L.tracks.main.y.length===4)setTracks(main,'y',L.tracks.main.y);
    if(L.tracks.mid&&L.tracks.mid.x&&L.tracks.mid.x.length===3)setTracks(mid,'x',L.tracks.mid.x);
  }
}
function swap(a,b){
  if(!a||!b||a===b)return false;
  var pa=a.parentElement,pb=b.parentElement,na=a.nextSibling,nb=b.nextSibling;
  if(pa===pb){pa.insertBefore(a,nb);pa.insertBefore(b,na)}
  else{pa.insertBefore(b,na);pb.insertBefore(a,nb)}
  return true;
}
function startResize(el,dir,ev){
  ev.preventDefault();ev.stopPropagation();
  document.body.classList.add('vw-busy');el.classList.add('vw-dragging');
  var pid=ev.pointerId,lx=ev.clientX,ly=ev.clientY;
  function move(e){if(e.pointerId!==pid)return;var sc=deckScale();resizeBy(el,dir,(e.clientX-lx)/sc,(e.clientY-ly)/sc);lx=e.clientX;ly=e.clientY}
  function up(e){if(e.pointerId!==pid)return;
    removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    el.classList.remove('vw-dragging');document.body.classList.remove('vw-busy');save();
    try{log('Widget '+name(el)+' resized · neighbours pushed/shrunk in grid · layout saved')}catch(err){}}
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
function startMove(el,ev){
  ev.preventDefault();ev.stopPropagation();
  document.body.classList.add('vw-busy');el.classList.add('vw-dragging');
  var pid=ev.pointerId,sx=ev.clientX,sy=ev.clientY,target=null,moved=false;
  function move(e){if(e.pointerId!==pid)return;
    var dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
    /* BOARD LOCK: box never detaches/follows pointer — stays in its slot,
       target slot highlights, drop swaps. */
    el.style.pointerEvents='none';
    var under=document.elementFromPoint(e.clientX,e.clientY);
    el.style.pointerEvents='';
    var t=under?under.closest('main .card[id]'):null;
    if(t===el)t=null;
    if(target&&target!==t)target.classList.remove('vw-target');
    target=t;if(target)target.classList.add('vw-target');
  }
  function up(e){if(e.pointerId!==pid)return;
    removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    el.style.transform='';el.classList.remove('vw-dragging');document.body.classList.remove('vw-busy');
    if(target)target.classList.remove('vw-target');
    if(moved&&target&&swap(el,target)){save();
      try{log('Widget '+name(el)+' swapped slots with '+name(target)+' · grid reflowed, no overlay')}catch(err){}}
  }
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
var DIRS=[['nw','top-left'],['ne','top-right'],['sw','bottom-left'],['se','bottom-right'],
          ['n','top'],['s','bottom'],['w','left'],['e','right']];
cards.forEach(function(el){
  el.classList.add('vw');
  ['left','top','width','height','zIndex'].forEach(function(p){el.style[p]=''});
  el.classList.remove('vw-free');
  var label=name(el),head=el.querySelector(':scope>h2');
  var grip=document.createElement('button');
  grip.type='button';grip.className='vw-grip';grip.textContent='⠿';
  grip.title='Drag to swap '+label+' into another slot · arrow keys swap';
  grip.setAttribute('aria-label','Move '+label+' widget. Drag to swap slots, or focus and use arrow keys.');
  if(head)head.insertBefore(grip,head.firstChild);else el.insertBefore(grip,el.firstChild);
  grip.addEventListener('pointerdown',function(ev){startMove(el,ev)});
  grip.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation()});
  grip.addEventListener('keydown',function(ev){
    var sib=null;
    if(ev.key==='ArrowRight'||ev.key==='ArrowDown')sib=el.nextElementSibling;
    else if(ev.key==='ArrowLeft'||ev.key==='ArrowUp')sib=el.previousElementSibling;
    else return;
    ev.preventDefault();
    while(sib&&!sib.classList.contains('card'))sib=(ev.key==='ArrowRight'||ev.key==='ArrowDown')?sib.nextElementSibling:sib.previousElementSibling;
    if(sib&&swap(el,sib)){save();grip.focus({preventScroll:true})}
  });
  if(head){head.title='Drag to swap slots · grab any corner/edge to resize — neighbours push/shrink';
    head.addEventListener('pointerdown',function(ev){
      if(ev.target.closest('a,button,input,select,textarea,.vw-h'))return;
      startMove(el,ev);});}
  DIRS.forEach(function(d){
    var h=document.createElement('button');h.type='button';
    h.className='vw-h '+(d[0].length===2?'vw-c ':'')+'vw-'+d[0];
    h.title='Resize '+label+' from '+d[1]+(d[0].length===2?' corner':' edge')+' — neighbours push/shrink';
    h.setAttribute('aria-label',h.title);
    h.addEventListener('pointerdown',function(ev){startResize(el,d[0],ev)});
    h.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation()});
    h.addEventListener('keydown',function(ev){
      var s=ev.shiftKey?40:16,dx=0,dy=0;
      if(ev.key==='ArrowLeft')dx=-s;else if(ev.key==='ArrowRight')dx=s;
      else if(ev.key==='ArrowUp')dy=-s;else if(ev.key==='ArrowDown')dy=s;else return;
      ev.preventDefault();resizeBy(el,d[0],dx,dy);save();
    });
    el.appendChild(h);
  });
});
var top=main.querySelector('.top');
if(top&&!document.getElementById('vwReset')){
  var rb=document.createElement('button');rb.type='button';rb.id='vwReset';rb.textContent='⟲ RESET LAYOUT';
  rb.title='Restore the original bad-ass Overview grid';
  rb.addEventListener('click',function(){
    document.documentElement.style.removeProperty('--vw-main-rows');
    document.documentElement.style.removeProperty('--vw-mid-cols');
    parents.forEach(function(p){p.style.removeProperty('grid-template-columns');p.style.removeProperty('grid-template-rows')});
    applyLayout({order:origOrder});
    try{localStorage.removeItem(KEY);localStorage.removeItem(OLD)}catch(e){}
    try{log('Overview grid reset to original bad-ass layout')}catch(err){}
  });
  top.appendChild(rb);
}
try{applyLayout(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){}
fetch('/api/auth/workspace-data').then(function(r){return r.ok?r.json():null}).then(function(j){
  if(j&&j.ok&&j.data&&j.data.deckGrid)applyLayout(j.data.deckGrid);
}).catch(function(){});
window.__visionWidgets={cards:cards.map(function(c){return c.id}),layout:collect,mode:'grid-reflow',
  reset:function(){var b=document.getElementById('vwReset');if(b)b.click()}};
try{log('Overview grid live · drag swaps slots · resize pushes/shrinks neighbours · no overlay · orb + sidebar locked')}catch(e){}
})();
