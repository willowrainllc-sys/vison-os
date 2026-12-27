/* Vision engines — ours names frontend, attribution in THIRD-PARTY-NOTICES.md.
   License registry kept backend/legal only. */
(function(){
'use strict';
var OSS=[
 {page:'Studio',name:'Vision Studio Editor',lic:'MIT',use:'Timeline editor → Vision Studio',st:'FORK READY · host seat owed'},
 {page:'Studio',name:'Vision Lossless Trim',lic:'GPL-2.0',use:'Lossless trim/cut desktop lane',st:'DESKTOP LANE'},
 {page:'Studio',name:'Vision Pro Editor',lic:'GPL-3.0',use:'Pro NLE desktop lane',st:'DESKTOP LANE'},
 {page:'Trading',name:'Vision Candles',lic:'Apache-2.0',use:'Candlestick charts',st:'WIRE NEXT'},
 {page:'Trading',name:'Vision Gauges',lic:'Apache-2.0',use:'Depth/heat/gauges',st:'WIRE NEXT'},
 {page:'Browser',name:'Visio Browser Skills',lic:'Apache-2.0',use:'Visio-agent browser skills',st:'HOST SEAT OWED'},
 {page:'Code',name:'Vision Code Editor',lic:'MIT',use:'Code editor in Vision',st:'WIRE NEXT'},
 {page:'Code',name:'Vision Code Tower',lic:'MIT',use:'Full code editor on tower',st:'TOWER LANE'},
 {page:'Terminal',name:'Vision Terminal',lic:'MIT',use:'Real web terminal',st:'WIRE NEXT'},
 {page:'Location',name:'Vision Maps',lic:'BSD-2-Clause',use:'Maps (OSM tiles, attribution)',st:'WIRE NEXT'},
 {page:'Location',name:'Vision Vector Maps',lic:'BSD-3-Clause*',use:'Vector maps',st:'ALT'},
 {page:'Tasks',name:'Vision Projects',lic:'AGPL-3.0',use:'Kanban/projects self-host',st:'SELF-HOST · AGPL duties'},
 {page:'Metrics',name:'Vision Health Monitor',lic:'MIT',use:'1s health/status',st:'WIRE NEXT'},
 {page:'Metrics',name:'Vision Dashboards',lic:'AGPL-3.0',use:'Dashboards self-host',st:'SELF-HOST · AGPL duties'},
 {page:'Voice',name:'Vision Captions',lic:'MIT',use:'Speech-to-text / captions',st:'TOWER LANE'},
 {page:'Voice',name:'Vision Voice',lic:'MIT',use:'Local female TTS',st:'TOWER LANE'},
 {page:'Second Brain',name:'Vision Knowledge Graph',lic:'AGPL-3.0',use:'Knowledge graph/notes',st:'SELF-HOST · AGPL duties'},
 {page:'Second Brain',name:'Vision Whiteboard',lic:'MIT',use:'Whiteboard/diagrams',st:'WIRE NEXT'},
 {page:'Stores',name:'Vision Commerce',lic:'MIT*',use:'Commerce backend',st:'SELF-HOST'},
 {page:'Stores',name:'Vision Storefront',lic:'BSD-3-Clause',use:'Headless commerce',st:'ALT'},
 {page:'Connectors',name:'Vision API Tester',lic:'MIT',use:'API tester per connector',st:'WIRE NEXT'},
 {page:'Connectors',name:'Vision API Collections',lic:'MIT',use:'API collections in git',st:'DESKTOP LANE'},
 {page:'Towers',name:'Studio Engine',lic:'GPL-3.0',use:'Generations on GPU tower',st:'BLOCKED · GPU owed'},
 {page:'Agents',name:'Vision Own-Host Models',lic:'MIT',use:'Own-host models gen-x',st:'LIVE ON GEN-X'},
 {page:'Agents',name:'Vision Local Inference',lic:'MIT',use:'Fast local inference',st:'TOWER LANE'},
 {page:'Phone',name:'Vision Remote Desktop',lic:'AGPL-3.0',use:'Remote desktop own devices',st:'SELF-HOST · AGPL duties'},
 {page:'News Live',name:'Vision Stream Resolver',lic:'Unlicense',use:'Stream resolve/play lanes',st:'TOWER LANE'},
 {page:'All Systems',name:'Vision Backend',lic:'MIT',use:'1-file backend/auth/db',st:'WIRE NEXT'}
];
window.VISION_OSS=OSS;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function panelHTML(){
 var rows=OSS.filter(function(x){return x.page==='Studio'||x.page==='Towers'}).map(function(x){
  return '<div style="display:flex;gap:8px;justify-content:space-between;padding:7px 0;border-bottom:1px solid #ffffff14">'
  +'<span><b>'+esc(x.name)+'</b> <small style="color:#ffb020">'+esc(x.lic)+'</small><br><small style="color:var(--dim)">'
  +esc(x.use)+'</small></span>'
  +'<span class="st-chip" style="white-space:nowrap">'+esc(x.st)+'</span></div>'}).join('');
 return '<section class="st-panel" data-stpanel="oss" id="visionOssPanel"><h3>'
  +'<button type="button" class="st-grip" data-stgrip aria-label="Move Vision engines panel">⠿</button>'
  +'VISION ENGINES · LEGIT LICENSES</h3>'
  +'<p style="margin:0 0 8px"><b style="color:#d8ff3d">Vision Studio Editor</b> '
  +'<small style="color:var(--dim)">Vision-branded editor lane. '
  +'Timeline/preview/media/captions/export; engine attribution in third-party notices (backend). '
  +'Studio Engine + calendar + publish gate stay Vision layers on top.</small></p>'
  +rows
  +'<p style="margin:9px 0 0"><small><b style="color:#ffb020">Honest:</b> fork not hosted yet — '
  +'seat = host the editor build under willowrainllc-sys, deploy as '
  +'studio route, wire media bin/render queue. No creators stripped, ever.</small></p>'
  +'<button type="button" class="st-rz" data-strz aria-label="Resize Vision engines panel">⤡</button></section>';
}
function inject(){
 var wrap=document.querySelector('.st-wrap');
 if(!wrap||document.getElementById('visionOssPanel'))return;
 var d=document.createElement('div');
 d.className='st-grid';d.style.cssText='margin-top:12px;grid-template-columns:1fr';
 d.innerHTML='<div class="st-col">'+panelHTML()+'</div>';
 wrap.appendChild(d);
}
new MutationObserver(inject).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',inject);inject();
})();
