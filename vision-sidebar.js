/* Sidebar polish: real SVG icons, clean groups, collapse rail.
   Nav buttons/order/handlers untouched — decoration only. */
(function(){
'use strict';
var ICONS={
 overview:'<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 4"/>',
 'all-systems':'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
 team:'<circle cx="9" cy="8" r="3.4"/><path d="M3.5 20c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 15.2c2.4.2 4 1.8 4.5 4.8"/>',
 studio:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
 'second-brain':'<path d="M12 4a4 4 0 0 1 4 4c2.4.4 4 2.3 4 4.6 0 2.8-2 4.4-4 4.4a4 4 0 0 1-8 0c-2 0-4-1.6-4-4.4C4 10.3 5.6 8.4 8 8a4 4 0 0 1 4-4z"/><path d="M12 4v16"/>',
 bots:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M8.5 13h.01M15.5 13h.01M9 16.5h6"/>',
 agents:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
 skills:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 browser:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>',
 code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
 connectors:'<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0zM12 16v5"/>',
 tasks:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5.5"/>',
 trading:'<path d="M4 19V5M4 19h16"/><path d="M7 15l4-5 3 3 5-7"/><path d="M15 6h4v4"/>',
 stores:'<path d="M4 9l1.2-4h13.6L20 9M4 9h16v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9 20v-6h6v6"/>',
 content:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
 towers:'<path d="M12 21V9M8 21l4-12 4 12M6 15h12"/><path d="M8.5 5.5a5 5 0 0 1 7 0M6 3a8.5 8.5 0 0 1 12 0"/>',
 location:'<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
 'live-log':'<path d="M5 4h14v16H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/>',
 metrics:'<path d="M5 20V11M12 20V4M19 20v-7"/>',
 'news-live':'<rect x="3" y="6" width="14" height="12" rx="2.5"/><path d="M17 10.5l4-2.5v8l-4-2.5"/><circle cx="10" cy="12" r="2.2"/>',
 settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>'};
var SLUGS=['overview','all-systems','team','studio','second-brain','bots','agents','skills','browser','code','connectors','tasks','trading','stores','content','towers','location','live-log','metrics','news-live','settings'];
var GROUPS={0:'Command',4:'Brain + Agents',12:'Work',16:'Comms',19:'System'};
function build(){
 var nav=document.getElementById('nav');if(!nav||nav.dataset.polished)return;
 nav.dataset.polished='1';
 var btns=[].slice.call(nav.querySelectorAll('.nav'));
 btns.forEach(function(b,i){
  var slug=SLUGS[i]||'overview';
  var clone=b.cloneNode(true);clone.querySelectorAll('i,em').forEach(function(x){x.remove()});
  var label=clone.textContent.trim();
  var em=b.querySelector('em');
  b.innerHTML='<i aria-hidden="true"><svg viewBox="0 0 24 24">'+(ICONS[slug]||ICONS.overview)+'</svg></i><span>'+label+'</span>'+(em?em.outerHTML:'');
  b.title=label;b.setAttribute('aria-label',label);
  if(GROUPS[i]!==undefined){
   var g=document.createElement('div');g.className='nav-group';g.textContent=GROUPS[i];
   nav.insertBefore(g,b)}});
 var side=document.querySelector('.side');
 if(side&&!document.getElementById('sideCollapse')){
  var c=document.createElement('button');c.id='sideCollapse';c.type='button';
  c.setAttribute('aria-label','Collapse or expand sidebar');
  function render(){var on=document.body.classList.contains('side-collapsed');
   c.textContent=on?'›':'‹';c.title=on?'Expand sidebar':'Collapse sidebar'}
  if(localStorage.getItem('visionSideCollapsed')==='1')document.body.classList.add('side-collapsed');
  render();
  c.onclick=function(){var on=document.body.classList.toggle('side-collapsed');
   localStorage.setItem('visionSideCollapsed',on?'1':'0');render()};
  side.appendChild(c)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
window.__visionSidebar={build:build,icons:Object.keys(ICONS).length};
})();
