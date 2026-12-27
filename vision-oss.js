/* Vision OSS engines — legit forks, attribution kept, never stripped.
   Registry: /vision-oss-registry.json (same data, machine-readable). */
(function(){
'use strict';
var OSS=[
 {page:'Studio',name:'OpenCut',repo:'opencut-app/opencut',lic:'MIT',use:'CapCut-style timeline editor → Vision Studio',st:'FORK READY · host seat owed'},
 {page:'Studio',name:'LosslessCut',repo:'mifi/lossless-cut',lic:'GPL-2.0',use:'Lossless trim/cut desktop lane',st:'DESKTOP LANE'},
 {page:'Studio',name:'Kdenlive',repo:'KDE/kdenlive',lic:'GPL-3.0',use:'Pro NLE desktop lane',st:'DESKTOP LANE'},
 {page:'Trading',name:'Lightweight Charts',repo:'tradingview/lightweight-charts',lic:'Apache-2.0',use:'TradingView-style candlesticks',st:'WIRE NEXT'},
 {page:'Trading',name:'ECharts',repo:'apache/echarts',lic:'Apache-2.0',use:'Depth/heat/gauges',st:'WIRE NEXT'},
 {page:'Browser',name:'Playwright',repo:'microsoft/playwright',lic:'Apache-2.0',use:'Visio-agent browser skills',st:'HOST SEAT OWED'},
 {page:'Code',name:'Monaco Editor',repo:'microsoft/monaco-editor',lic:'MIT',use:'VS Code editor in Vision',st:'WIRE NEXT'},
 {page:'Code',name:'code-server',repo:'coder/code-server',lic:'MIT',use:'Full VS Code on tower',st:'TOWER LANE'},
 {page:'Terminal',name:'xterm.js',repo:'xtermjs/xterm.js',lic:'MIT',use:'Real web terminal',st:'WIRE NEXT'},
 {page:'Location',name:'Leaflet',repo:'Leaflet/Leaflet',lic:'BSD-2-Clause',use:'Maps (OSM tiles, attribution)',st:'WIRE NEXT'},
 {page:'Location',name:'MapLibre GL',repo:'maplibre/maplibre-gl-js',lic:'BSD-3-Clause*',use:'Vector maps',st:'ALT'},
 {page:'Tasks',name:'Plane',repo:'makeplane/plane',lic:'AGPL-3.0',use:'Kanban/projects self-host',st:'SELF-HOST · AGPL duties'},
 {page:'Metrics',name:'Uptime Kuma',repo:'louislam/uptime-kuma',lic:'MIT',use:'1s health/status',st:'WIRE NEXT'},
 {page:'Metrics',name:'Grafana',repo:'grafana/grafana',lic:'AGPL-3.0',use:'Dashboards self-host',st:'SELF-HOST · AGPL duties'},
 {page:'Voice',name:'Whisper',repo:'openai/whisper',lic:'MIT',use:'Speech-to-text / captions',st:'TOWER LANE'},
 {page:'Voice',name:'Piper',repo:'rhasspy/piper',lic:'MIT',use:'Local female TTS',st:'TOWER LANE'},
 {page:'Second Brain',name:'Logseq',repo:'logseq/logseq',lic:'AGPL-3.0',use:'Knowledge graph/notes',st:'SELF-HOST · AGPL duties'},
 {page:'Second Brain',name:'Excalidraw',repo:'excalidraw/excalidraw',lic:'MIT',use:'Whiteboard/diagrams',st:'WIRE NEXT'},
 {page:'Stores',name:'Medusa',repo:'medusajs/medusa',lic:'MIT*',use:'Commerce backend',st:'SELF-HOST'},
 {page:'Stores',name:'Saleor',repo:'saleor/saleor',lic:'BSD-3-Clause',use:'Headless commerce',st:'ALT'},
 {page:'Connectors',name:'Hoppscotch',repo:'hoppscotch/hoppscotch',lic:'MIT',use:'API tester per connector',st:'WIRE NEXT'},
 {page:'Connectors',name:'Bruno',repo:'usebruno/bruno',lic:'MIT',use:'API collections in git',st:'DESKTOP LANE'},
 {page:'Towers',name:'ComfyUI',repo:'comfy-org/ComfyUI',lic:'GPL-3.0',use:'Generations on GPU tower',st:'BLOCKED · GPU owed'},
 {page:'Agents',name:'Ollama',repo:'ollama/ollama',lic:'MIT',use:'Own-host models gen-x',st:'LIVE ON GEN-X'},
 {page:'Agents',name:'llama.cpp',repo:'ggml-org/llama.cpp',lic:'MIT',use:'Fast local inference',st:'TOWER LANE'},
 {page:'Phone',name:'RustDesk',repo:'rustdesk/rustdesk',lic:'AGPL-3.0',use:'Remote desktop own devices',st:'SELF-HOST · AGPL duties'},
 {page:'News Live',name:'mpv / yt-dlp',repo:'yt-dlp/yt-dlp',lic:'Unlicense',use:'Stream resolve/play lanes',st:'TOWER LANE'},
 {page:'All Systems',name:'PocketBase',repo:'pocketbase/pocketbase',lic:'MIT',use:'1-file backend/auth/db',st:'WIRE NEXT'}
];
window.VISION_OSS=OSS;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function panelHTML(){
 var rows=OSS.filter(function(x){return x.page==='Studio'||x.page==='Towers'}).map(function(x){
  return '<div style="display:flex;gap:8px;justify-content:space-between;padding:7px 0;border-bottom:1px solid #ffffff14">'
  +'<span><b>'+esc(x.name)+'</b> <small style="color:#ffb020">'+esc(x.lic)+'</small><br><small style="color:var(--dim)">'
  +esc(x.use)+' · github.com/'+esc(x.repo)+'</small></span>'
  +'<span class="st-chip" style="white-space:nowrap">'+esc(x.st)+'</span></div>'}).join('');
 return '<section class="st-panel" data-stpanel="oss" id="visionOssPanel"><h3>'
  +'<button type="button" class="st-grip" data-stgrip aria-label="Move OSS engines panel">⠿</button>'
  +'OSS ENGINES · LEGIT FORKS</h3>'
  +'<p style="margin:0 0 8px"><b style="color:#d8ff3d">OpenCut → Vision Studio</b> '
  +'<small style="color:var(--dim)">MIT fork, rebrand Vision, keep LICENSE + attribution '
  +'(“Built on OpenCut, MIT”). Timeline/preview/media/captions/export from the fork; '
  +'ComfyUI + calendar + publish gate stay Vision layers on top.</small></p>'
  +rows
  +'<p style="margin:9px 0 0"><small><b style="color:#ffb020">Honest:</b> fork not hosted yet — '
  +'seat = fork opencut-app/opencut under willowrainllc-sys, build web app, deploy as '
  +'studio route, wire media bin/render queue. No creators stripped, ever.</small></p>'
  +'<button type="button" class="st-rz" data-strz aria-label="Resize OSS engines panel">⤡</button></section>';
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
