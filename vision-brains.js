/* Vision BRAINS page — Anthony 2026-12-26 20:28 CST:
   "My second brain is now my third from before. I want all the best brains
   on the brain page with the image of their logo and their brains info."
   Hierarchy: 1 VISIO core · 2 MEMORY ENGINE headless (new second brain) ·
   3 VISION MEMORY VAULT (the old second brain, now third) + full roster
   of the best brains, each with logo image, info, status and wiring.
   Dark onyx render, Anthony palette, fuller-eye standard. Logos: embedded
   BrandLogos map where seated (no favicon/external requests); distinctive
   inline SVG marks for brains not in the map. Honest status labels only. */
(function(){'use strict';if(window.__visionBrains)return;window.__visionBrains=1;
var css=document.createElement('style');css.textContent=
'#brainsPage{color:#f7f8f2;font:13px/1.5 system-ui}'+
'#brainsPage .br-hero{position:relative;border-radius:22px;padding:22px;overflow:hidden;background:radial-gradient(700px 340px at 50% -10%,rgba(139,61,255,.5),transparent 65%),radial-gradient(520px 300px at 88% 110%,rgba(255,46,166,.35),transparent 60%),radial-gradient(520px 300px at 8% 110%,rgba(20,224,200,.3),transparent 60%),linear-gradient(160deg,#120826,#050607 70%);border:1px solid rgba(216,255,61,.45);box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.18)}'+
'#brainsPage .br-crumb{font-size:10px;letter-spacing:.22em;color:#14e0c8;font-weight:900}'+
'#brainsPage h1{margin:4px 0 2px;font-size:clamp(30px,5vw,52px);line-height:1;font-weight:950;letter-spacing:.01em;background:linear-gradient(92deg,#f7f8f2,#d8ff3d 45%,#22d3ee 75%,#ff2ea6);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#brainsPage .br-sub{color:#cfd3c8;max-width:760px}'+
'#brainsPage .br-core{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:16px}'+
'@media(max-width:900px){#brainsPage .br-core{grid-template-columns:1fr}}'+
'#brainsPage .br-corecard{position:relative;border-radius:18px;padding:16px;background:linear-gradient(155deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.2);box-shadow:0 16px 38px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(8px)}'+
'#brainsPage .br-rank{font-size:10px;font-weight:950;letter-spacing:.18em;color:#d8ff3d}'+
'#brainsPage .br-logoplate{height:96px;display:flex;align-items:center;justify-content:center;margin:8px 0}'+
'#brainsPage .br-logoplate img{max-height:96px;max-width:150px;border-radius:50%;box-shadow:0 0 42px rgba(139,61,255,.75),0 14px 30px rgba(0,0,0,.55)}'+
'#brainsPage .br-logoplate svg{height:88px;width:88px;filter:drop-shadow(0 10px 22px rgba(0,0,0,.55))}'+
'#brainsPage .br-corecard h2{margin:2px 0;font-size:21px;font-weight:950}'+
'#brainsPage .br-corecard p{margin:4px 0;color:#dfe3d8;font-size:12.5px}'+
'#brainsPage .chip{display:inline-block;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:900;letter-spacing:.05em;margin:2px 3px 2px 0;background:rgba(255,255,255,.12);color:#e8ebdf}'+
'#brainsPage .chip.on{background:linear-gradient(90deg,#14e0c8,#22d3ee);color:#04140f}'+
'#brainsPage .chip.owed{background:linear-gradient(90deg,#ffb020,#ff7a18);color:#1c0e00}'+
'#brainsPage .chip.spend{background:linear-gradient(90deg,#8b3dff,#ff2ea6);color:#fff}'+
'#brainsPage .chip.cat{background:rgba(139,61,255,.35);color:#e6dcff}'+
'#brainsPage .br-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:16px 0 4px}'+
'#brainsPage .br-tools input{flex:1;min-width:190px;background:rgba(0,0,0,.5);border:1px solid rgba(216,255,61,.4);border-radius:12px;color:#f7f8f2;padding:10px 13px;font:13px system-ui;outline:0}'+
'#brainsPage .br-f{cursor:pointer;border:1px solid rgba(139,61,255,.6);background:rgba(139,61,255,.16);color:#f7f8f2;border-radius:99px;padding:6px 12px;font:850 10.5px system-ui;letter-spacing:.05em}'+
'#brainsPage .br-f.act{background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#0a1206;border-color:transparent}'+
'#brainsPage .br-cat{margin:18px 0 8px;font-size:12px;font-weight:950;letter-spacing:.2em;color:#22d3ee}'+
'#brainsPage .br-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(238px,1fr));gap:12px}'+
'#brainsPage .br-card{cursor:pointer;border-radius:16px;padding:13px;background:linear-gradient(155deg,rgba(24,10,48,.92),rgba(5,6,7,.96));border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.14);transition:transform .15s,border-color .15s}'+
'#brainsPage .br-card:hover{transform:translateY(-2px);border-color:rgba(216,255,61,.55)}'+
'#brainsPage .br-top{display:flex;gap:10px;align-items:center}'+
'#brainsPage .br-plate{flex:0 0 52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:radial-gradient(60px 40px at 50% 0,rgba(255,255,255,.28),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 8px 18px rgba(0,0,0,.4)}'+
'#brainsPage .br-plate img{width:38px;height:38px;object-fit:contain;border-radius:9px}'+
'#brainsPage .br-plate svg{width:40px;height:40px}'+
'#brainsPage .br-card h3{margin:0;font-size:15.5px;font-weight:950;line-height:1.15}'+
'#brainsPage .br-kind{font-size:9.5px;letter-spacing:.14em;color:#ffb020;font-weight:900}'+
'#brainsPage .br-card p{margin:8px 0 4px;color:#d7dccf;font-size:12px}'+
'#brainsPage .br-wire{display:none;margin-top:8px;padding:9px;border-radius:11px;background:rgba(20,224,200,.08);border:1px solid rgba(20,224,200,.35);color:#eafffa;font-size:11.5px}'+
'#brainsPage .br-card.open .br-wire{display:block}'+
'#brainsPage .br-foot{margin-top:18px;padding:13px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#cfd3c8;font-size:12px}'+
'#brainsPage .br-foot b{color:#d8ff3d}';
document.head.appendChild(css);
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* Distinctive inline marks for brains not in the embedded logo map. */
function mark(kind,c1,c2){
 var g='<defs><linearGradient id="bg-'+kind+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs>';
 var f='fill="url(#bg-'+kind+')"';
 var shapes={
  lantern:'<path '+f+' d="M32 4h16l4 8H28z"/><path '+f+' d="M26 16h28l6 30a10 10 0 0 1-10 12H30a10 10 0 0 1-10-12z" opacity=".92"/><ellipse cx="40" cy="38" rx="9" ry="14" fill="#fff7c2"/><path '+f+' d="M28 62h24l4 10H24z"/>',
  crystal:'<path '+f+' d="M40 4 66 30 52 76H28L14 30z"/><path d="M40 4 52 76H28z" fill="rgba(255,255,255,.35)"/><path d="M14 30h52" stroke="rgba(255,255,255,.6)" stroke-width="3"/>',
  nodes:'<circle cx="24" cy="24" r="11" '+f+'/><circle cx="58" cy="20" r="8" '+f+' opacity=".8"/><circle cx="40" cy="52" r="13" '+f+'/><circle cx="64" cy="60" r="7" '+f+' opacity=".7"/><path d="M32 30 50 24M30 34l6 8M50 48l8 7" stroke="'+c2+'" stroke-width="4" stroke-linecap="round"/>',
  rings:'<circle cx="40" cy="40" r="30" fill="none" stroke="'+c1+'" stroke-width="8"/><circle cx="40" cy="40" r="17" fill="none" stroke="'+c2+'" stroke-width="8"/><circle cx="40" cy="40" r="6" '+f+'/>',
  llama:'<path '+f+' d="M26 74V34c0-10 6-16 14-16s14 6 14 16v40H42V46H38v28z"/><circle cx="34" cy="30" r="3.4" fill="#0b0618"/><circle cx="46" cy="30" r="3.4" fill="#0b0618"/><path d="M24 20l-6-12M56 20l6-12" stroke="'+c2+'" stroke-width="6" stroke-linecap="round"/>',
  parrot:'<path '+f+' d="M22 70c-4-24 6-44 24-52 12-5 24 2 24 14 0 10-8 16-18 16-8 0-12 6-12 14v8z"/><circle cx="56" cy="28" r="4" fill="#0b0618"/><path d="M30 70l-8 8M44 70l-2 9" stroke="'+c2+'" stroke-width="6" stroke-linecap="round"/>',
  cube:'<path '+f+' d="M40 6 72 24v36L40 78 8 60V24z"/><path d="M8 24l32 18 32-18M40 42v36" stroke="rgba(255,255,255,.55)" stroke-width="4" fill="none"/>',
  wave:'<path d="M6 52c10-26 18-26 26 0s16 26 26 0 12-20 16-14" fill="none" stroke="'+c1+'" stroke-width="9" stroke-linecap="round"/><path d="M6 30c10-18 18-18 26 0" fill="none" stroke="'+c2+'" stroke-width="7" stroke-linecap="round" opacity=".8"/>',
  pine:'<path '+f+' d="M40 4 60 34H48l16 24H16L32 34H20z"/><rect x="34" y="60" width="12" height="16" rx="3" '+f+'/>',
  bolt:'<path '+f+' d="M46 4 16 46h18l-8 30L60 30H40z"/>',
  eye:'<ellipse cx="40" cy="40" rx="34" ry="22" fill="none" stroke="'+c1+'" stroke-width="7"/><circle cx="40" cy="40" r="14" '+f+'/><circle cx="40" cy="40" r="6" fill="#0b0618"/>',
  grid:'<rect x="10" y="10" width="26" height="26" rx="7" '+f+'/><rect x="44" y="10" width="26" height="26" rx="13" '+f+' opacity=".75"/><rect x="10" y="44" width="26" height="26" rx="13" '+f+' opacity=".75"/><rect x="44" y="44" width="26" height="26" rx="7" '+f+'/>',
  spark:'<path '+f+' d="M40 4l7 26 26 10-26 10-7 26-7-26L7 40l26-10z"/>'
 };
 return '<svg viewBox="0 0 80 80" role="img" aria-label="logo">'+g+(shapes[kind]||shapes.nodes)+'</svg>';
}
function logo(b){
 if(b.domain&&window.BrandLogos){var src=window.BrandLogos.forDomain(b.domain);
  if(src)return '<img alt="'+esc(b.name)+' logo" src="'+src+'">';}
 if(b.img)return '<img alt="'+esc(b.name)+' logo" src="'+b.img+'">';
 return mark(b.mark||'nodes',b.c1||'#8b3dff',b.c2||'#14e0c8');
}
var CORE=[
 {rank:'BRAIN 1 · THE MIND',name:'Visio',img:'/images/orb-fuller-eye.jpg',
  info:'Orb agent and main handler. Talks, executes, routes every task to the right brain, tool and tower — receipts, never echo.',
  chips:[['on','EXECUTION WIRED'],['','FULLER-EYE STANDARD'],['','MAN VOICE · HEY VISIO']],
  wire:'Front door for everything below: local router first, brain split (clean chat lane / uncensored execution lane), backend silent.'},
 {rank:'BRAIN 2 · NEW SECOND BRAIN',name:'Vision Memory Engine',mark:'lantern',c1:'#ffb020',c2:'#ff7a18',
  info:'Personal AI second brain, headless backend: any LLM, knowledge index (Markdown/PDF/Word/Notion/GitHub/images/web), research loops, custom agents + MCP, automations, voice.',
  chips:[['owed','SEAT OWED · DOCKER :42110'],['','HEADLESS BACKEND'],['','VAULT FORCE SYNC']],
  wire:'Bridge wired owner-only (/api/status?brain=vision). Seat: memory-engine service on gen-x/AWS + memory-engine secure env (backend names in seat report). Until then honest Vision-memory fallback, labeled.'},
 {rank:'BRAIN 3 · WAS SECOND, NOW THIRD',name:'Vision Memory Vault',mark:'crystal',c1:'#8b3dff',c2:'#22d3ee',
  info:'The old second brain: memory + topic files, strategy OS, client vault, ideas/sparks, team-synced sanitized bridge (16 items).',
  chips:[['on','LIVE · SEARCHABLE'],['','TEAM-SYNCED'],['','NO SECRETS IN BRIDGE']],
  wire:'Feeds the memory-engine index + Visio answers today; durable DB seat still owed (in-memory index labeled durable:false).'}
];
/* status: on=wired/live · owed=seat owed · spend=spend-ack gated · cat=catalog */
var BRAINS=[
 /* Knowledge brains */
 {cat:'KNOWLEDGE BRAINS',name:'Obsidian',mark:'crystal',c1:'#7c3aed',c2:'#c084fc',kind:'VAULT · MARKDOWN',st:'owed',info:'Local Markdown vault, graph view, community plugins. vault-sync plugin Force Syncs the vault into Brain 2.',wire:'Install vault-sync plugin → URL http://127.0.0.1:42110 (anonymous local) or kk- key → Force Sync.'},
 {cat:'KNOWLEDGE BRAINS',name:'Notion',domain:'notion.so',kind:'WORKSPACE · DOCS',st:'owed',info:'Pages, databases, wikis. Brain index ingests Notion pages beside notes and repos.',wire:'NOTION_API_KEY secure env → Index tab → INDEX NOTION. Seat owed.'},
 {cat:'KNOWLEDGE BRAINS',name:'Logseq',mark:'nodes',c1:'#14e0c8',c2:'#22d3ee',kind:'OUTLINER · GRAPH',st:'cat',info:'Open-source outliner, daily journal, block graph. Markdown/Org files index straight into Vision.',wire:'Point index at Logseq graph folder (Markdown) — no plugin needed.'},
 {cat:'KNOWLEDGE BRAINS',name:'Anytype',mark:'cube',c1:'#ff2ea6',c2:'#8b3dff',kind:'LOCAL-FIRST · OBJECTS',st:'cat',info:'Local-first object workspace, encrypted sync, graph of types and relations.',wire:'Export Markdown → brain index ingest.'},
 {cat:'KNOWLEDGE BRAINS',name:'Capacities',mark:'grid',c1:'#22d3ee',c2:'#8b3dff',kind:'OBJECT NOTES',st:'cat',info:'Object-based notes with calendar and media libraries, clean daily capture.',wire:'Export/API → index ingest when seated.'},
 {cat:'KNOWLEDGE BRAINS',name:'Tana',mark:'spark',c1:'#d8ff3d',c2:'#14e0c8',kind:'SUPERTAGS · AI NODES',st:'cat',info:'Supertag knowledge graph with AI fields and voice capture.',wire:'Export → index; supertags map to brain kinds.'},
 {cat:'KNOWLEDGE BRAINS',name:'Reflect',mark:'rings',c1:'#8b3dff',c2:'#ff2ea6',kind:'NETWORKED NOTES',st:'cat',info:'Fast networked notes, backlinks, AI assistant, Kindle highlights sync.',wire:'Export Markdown → index ingest.'},
 {cat:'KNOWLEDGE BRAINS',name:'Roam Research',mark:'nodes',c1:'#ffb020',c2:'#ff2ea6',kind:'BLOCK GRAPH',st:'cat',info:'The original block-reference graph brain; daily notes and queries.',wire:'Export Markdown/EDN → index ingest.'},
 {cat:'KNOWLEDGE BRAINS',name:'Heptabase',mark:'grid',c1:'#14e0c8',c2:'#d8ff3d',kind:'WHITEBOARD BRAIN',st:'cat',info:'Visual whiteboards over a card knowledge base — map systems spatially.',wire:'Export → index; boards become brain maps.'},
 {cat:'KNOWLEDGE BRAINS',name:'Evernote',domain:'evernote.com',kind:'CAPTURE · OCR',st:'cat',info:'Capture everything: notes, scans, web clips with OCR search.',wire:'Connector catalog; export → index.'},
 {cat:'KNOWLEDGE BRAINS',name:'Readwise',domain:'readwise.io',kind:'HIGHLIGHTS · READING',st:'cat',info:'Highlights from Kindle/web/PDF resurfaced daily — reading memory.',wire:'Sync highlights → index as knowledge chunks.'},
 {cat:'KNOWLEDGE BRAINS',name:'GitHub',domain:'github.com',kind:'REPOS · CODE BRAIN',st:'on',info:'Every repo is knowledge: code, issues, docs. Brain indexes owner/repo files on demand.',wire:'Index tab → GitHub owner/repo. Vision/big-three repos private, originals stay private.'},
 /* Memory engines */
 {cat:'MEMORY ENGINES',name:'Mem0',mark:'rings',c1:'#8b3dff',c2:'#22d3ee',kind:'AGENT MEMORY LAYER',st:'cat',info:'Long-term memory layer for agents: extract, store, recall user facts across sessions.',wire:'Candidate durable memory store behind Visio; self-host or API key seat.'},
 {cat:'MEMORY ENGINES',name:'Letta (MemGPT)',mark:'cube',c1:'#ff7a18',c2:'#ffb020',kind:'STATEFUL AGENTS',st:'cat',info:'Stateful agents with core/archival memory tiers and self-editing context.',wire:'Self-host service beside the memory engine; Visio routes long-memory agents to it.'},
 {cat:'MEMORY ENGINES',name:'LlamaIndex',mark:'llama',c1:'#ff2ea6',c2:'#8b3dff',kind:'RAG FRAMEWORK',st:'cat',info:'Data framework for LLM apps: loaders, indexes, query engines over private data.',wire:'Python service on tower for heavy ingest; Vision index already covers light lane.'},
 {cat:'MEMORY ENGINES',name:'LangChain / LangGraph',mark:'parrot',c1:'#14e0c8',c2:'#d8ff3d',kind:'AGENT GRAPHS',st:'cat',info:'Agent orchestration graphs, tools, memory and tracing (LangSmith).',wire:'Optional graph lane for multi-step research; receipts stay in Vision.'},
 {cat:'MEMORY ENGINES',name:'Supabase pgvector',domain:'supabase.com',kind:'VECTOR DB · POSTGRES',st:'owed',info:'Postgres + pgvector embeddings — the durable home for the brain index.',wire:'Supabase connected; seat table + embeddings job, flip durable:true.'},
 {cat:'MEMORY ENGINES',name:'Qdrant',mark:'spark',c1:'#ff2ea6',c2:'#ff7a18',kind:'VECTOR SEARCH',st:'cat',info:'Rust vector database, fast filtered similarity search, self-hostable.',wire:'Docker on tower if index outgrows pgvector.'},
 {cat:'MEMORY ENGINES',name:'Weaviate',mark:'nodes',c1:'#14e0c8',c2:'#8b3dff',kind:'VECTOR DB · HYBRID',st:'cat',info:'Vector + keyword hybrid search with modules for embeddings and RAG.',wire:'Self-host candidate; hybrid search mirrors brain search.'},
 {cat:'MEMORY ENGINES',name:'Pinecone',mark:'pine',c1:'#14e0c8',c2:'#22d3ee',kind:'MANAGED VECTORS',st:'spend',info:'Managed vector database, serverless indexes at scale.',wire:'Paid lane — spend ack before any key seats.'},
 {cat:'MEMORY ENGINES',name:'Chroma',mark:'rings',c1:'#ffb020',c2:'#ff2ea6',kind:'EMBEDDINGS DB',st:'cat',info:'Open-source embeddings database, simple local-first RAG store.',wire:'Local tower service candidate for memory-engine vectors.'},
 /* Model brains */
 {cat:'MODEL BRAINS',name:'Ollama · gen-x 9B',domain:'ollama.com',kind:'OWN-HOST · UNCENSORED LANE',st:'owed',info:'Own-host exact 9B (eriktonon/deepseek-v4.1-flash-1017, CPU) — the uncensored execution brain. Not 763B, never relabeled.',wire:'Permanent funnel owed: Lenovo Tailscale + Ollama tray, seat OWN_OLLAMA_BASE_URL/token x4.'},
 {cat:'MODEL BRAINS',name:'Jan',mark:'eye',c1:'#22d3ee',c2:'#14e0c8',kind:'LOCAL AI DESKTOP',st:'cat',info:'Free open-source local AI chat, offline models, OpenAI-compatible local API.',wire:'OPENAI_COMPAT_BASE_URL lane in brain registry — seat when running.'},
 {cat:'MODEL BRAINS',name:'Hugging Face',domain:'huggingface.co',kind:'MODELS · SPACES',st:'owed',info:'Model hub + ZeroGPU Spaces: Z-Image/Qwen/FLUX generator brains and open weights.',wire:'Token Vault-seated for Muse; app env HF_TOKEN x4 owed.'},
 {cat:'MODEL BRAINS',name:'OpenAI',domain:'openai.com',kind:'CLOUD LLM',st:'spend',info:'GPT models + embeddings. Clean basic-chat lane candidate.',wire:'OPENAI_API_KEY + BRAIN_PAID_ACK=1 — spend ack gated, never silent.'},
 {cat:'MODEL BRAINS',name:'Anthropic Claude',domain:'anthropic.com',kind:'CLOUD LLM',st:'spend',info:'Claude models for reasoning, coding and long documents.',wire:'ANTHROPIC_API_KEY + BRAIN_PAID_ACK=1 — spend ack gated.'},
 {cat:'MODEL BRAINS',name:'Gemini',domain:'ai.google.dev',kind:'CLOUD LLM · NANO BANANA',st:'spend',info:'Gemini + Nano Banana image brain. AI Pro is browser lane only — no API credits.',wire:'GEMINI_API_KEY + spend ack for API; Pro Flow/Gemini app manual lane tracked.'},
 {cat:'MODEL BRAINS',name:'DeepSeek',domain:'deepseek.com',kind:'CLOUD LLM',st:'spend',info:'Strong cheap reasoning/chat models, OpenAI-compatible API.',wire:'DEEPSEEK_API_KEY + BRAIN_PAID_ACK=1 — spend ack gated.'},
 {cat:'MODEL BRAINS',name:'Groq',domain:'groq.com',kind:'FAST INFERENCE',st:'cat',info:'LPU inference — very fast open-model chat lane.',wire:'Free-tier key seat candidate for basic chat speed.'},
 {cat:'MODEL BRAINS',name:'OpenRouter',domain:'openrouter.ai',kind:'MODEL ROUTER · FREE ONLY',st:'owed',info:'Free models only wired: openrouter/free + :free variants, $0 (20/min, 50/day on $0 account). Keys vision os api + spare key exist, $0.000 never used.',wire:'OPENROUTER_API_KEY secure env x4. Paid model/fallback hard-blocked unless BRAIN_PAID_ACK=1 + OPENROUTER_ALLOW_PAID=1.'},
 {cat:'MODEL BRAINS',name:'Together AI',domain:'together.ai',kind:'OPEN MODELS API',st:'spend',info:'Open-model inference + fine-tuning API.',wire:'No free API verified — spend ack gated.'},
 /* Capture + research */
 {cat:'CAPTURE + RESEARCH',name:'Granola',domain:'granola.ai',kind:'MEETING NOTES AI',st:'cat',info:'AI meeting notes that enhance your own notes from call audio.',wire:'Export notes → brain index.'},
 {cat:'CAPTURE + RESEARCH',name:'Otter.ai',domain:'otter.ai',kind:'TRANSCRIPTS',st:'cat',info:'Meeting transcription, summaries and searchable conversation memory.',wire:'Transcripts → index chunks with source labels.'},
 {cat:'CAPTURE + RESEARCH',name:'Exa',domain:'exa.ai',kind:'NEURAL WEB SEARCH',st:'cat',info:'Neural search API built for agents — research loop web lane.',wire:'API key seat candidate for research briefings.'},
 {cat:'CAPTURE + RESEARCH',name:'Remember',domain:'rememberapp.com',kind:'AI MEMORY APP',st:'cat',info:'Personal AI memory app — save anything, ask your memory.',wire:'Catalog; export → index.'},
 {cat:'CAPTURE + RESEARCH',name:'Cursor',domain:'cursor.com',kind:'CODE BRAIN · IDE',st:'cat',info:'AI code editor with codebase indexing — the coding brain beside Vision Code page.',wire:'Repos stay private; index summaries only.'}
];
var ST={on:['on','WIRED / LIVE'],owed:['owed','SEAT OWED'],spend:['spend','SPEND-ACK GATED'],cat:['cat','CATALOG']};
var filter='ALL',query='';
function card(b){
 return '<article class="br-card" data-cat="'+esc(b.cat)+'" data-name="'+esc((b.name+' '+b.kind+' '+b.info).toLowerCase())+'">'
 +'<div class="br-top"><span class="br-plate">'+logo(b)+'</span><div><div class="br-kind">'+esc(b.kind)+'</div><h3>'+esc(b.name)+'</h3>'
 +'<span class="chip '+ST[b.st][0]+'">'+ST[b.st][1]+'</span></div></div>'
 +'<p>'+esc(b.info)+'</p><div class="br-wire"><b style="color:#d8ff3d">WIRING →</b> '+esc(b.wire)+'</div></article>';
}
function render(){
 var cats=[];BRAINS.forEach(function(b){if(cats.indexOf(b.cat)<0)cats.push(b.cat)});
 var shown=BRAINS.filter(function(b){
   return (filter==='ALL'||b.cat===filter||(filter==='SEAT OWED'&&b.st==='owed')||(filter==='WIRED'&&b.st==='on'))
     &&(!query||(b.name+' '+b.kind+' '+b.info).toLowerCase().indexOf(query)>=0);});
 var html='<div class="br-hero"><div class="br-crumb">VISION · MASTER COMMAND OS · BRAIN PAGE</div>'
  +'<h1>ALL THE BEST BRAINS</h1><div class="br-sub">Second brain is now third: <b style="color:#d8ff3d">Visio</b> runs the show, '
  +'<b style="color:#ffb020">Vision Memory Engine</b> is the new second brain headless in the backend, and the old '
  +'<b style="color:#22d3ee">Vision Memory Vault</b> drops to third — with every best brain below it, logo, info, status and wiring. Tap a card for its wiring.</div>'
  +'<div class="br-core">'+CORE.map(function(c){
     return '<div class="br-corecard"><div class="br-rank">'+esc(c.rank)+'</div><div class="br-logoplate">'+logo(c)+'</div>'
      +'<h2>'+esc(c.name)+'</h2><p>'+esc(c.info)+'</p>'
      +c.chips.map(function(ch){return '<span class="chip '+ch[0]+'"'+(c.name==='Vision Memory Engine'&&ch[1].indexOf('SEAT')===0?' id="memoryChip"':'')+'>'+esc(ch[1])+'</span>'}).join('')
      +'<p style="color:#9fe8dc;font-size:11.5px">'+esc(c.wire)+'</p></div>'}).join('')+'</div></div>'
  +'<div class="br-tools"><input id="brSearch" placeholder="Search brains — memory engine, vector, vector, local…" value="'+esc(query)+'">'
  +['ALL','WIRED','SEAT OWED'].concat(cats).map(function(f){
     return '<button class="br-f'+(filter===f?' act':'')+'" data-f="'+esc(f)+'">'+esc(f)+'</button>'}).join('')
  +'<span class="chip on">'+shown.length+' / '+BRAINS.length+' BRAINS</span></div>';
 cats.forEach(function(cat){
   var rows=shown.filter(function(b){return b.cat===cat});
   if(rows.length)html+='<div class="br-cat">'+esc(cat)+' · '+rows.length+'</div><div class="br-grid">'+rows.map(card).join('')+'</div>';
 });
 if(!shown.length)html+='<div class="br-foot">No brains match — clear the search.</div>';
 html+='<div class="br-foot"><b>Honest seat list:</b> memory-engine service + env, Obsidian Force Sync, Notion key, Ollama permanent funnel, '
  +'Supabase pgvector durable index, HF app env x4. Paid model brains stay spend-ack gated. Nothing here is claimed live until its receipt lands — hourly test lane verifies.</div>';
 return '<div id="brainsPage">'+html+'</div>';
}
function wire(){
 var s=document.getElementById('brSearch');
 if(s)s.oninput=function(){query=s.value.trim().toLowerCase();refresh(true)};
 document.querySelectorAll('#brainsPage .br-f').forEach(function(b){
   b.onclick=function(){filter=b.getAttribute('data-f');refresh()}});
 document.querySelectorAll('#brainsPage .br-card').forEach(function(c){
   c.onclick=function(){c.classList.toggle('open')}});
 /* Live Vision Memory Engine seat check — honest chip flip only on real health. */
 fetch('/api/status?brain=vision&action=health').then(function(r){return r.json()}).then(function(j){
   var chip=document.getElementById('memoryChip');if(!chip)return;
   var seated=j&&j.khoj_headless&&j.khoj_headless.seated;
   if(seated){chip.className='chip on';chip.textContent='MEMORY ENGINE SEATED';}
 }).catch(function(){});
}
function refresh(keepFocus){
 var pv=document.getElementById('pageView');if(!pv||pv.dataset.page!=='second-brain')return;
 var pos=safeScroll(pv);pv.innerHTML=render();wire();pv.scrollTop=pos;
 if(keepFocus){var s=document.getElementById('brSearch');if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length)}}
}
function safeScroll(pv){return pv?pv.scrollTop:0}
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 if(slug!=='second-brain')return prev?prev(slug,p,slugs,PAGES):'';
 setTimeout(wire,0);
 return render();
};
window.VisionBrains={render:render,count:BRAINS.length,core:CORE.length};
})();
