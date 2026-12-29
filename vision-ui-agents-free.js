'use strict';
/* Vision free-model agent lineup — verified subset of RitOnchain/awesome-free-ai-apis
   (checked 2026-12-28). Frontend names are ours; provider = backend attribution.
   Canonical local only: every lane seat-owed, no signup/spend/keys/pooling. */
const FREE_AGENTS=[
 {name:'VISIO',tier:'COMMAND',role:'Super-agentic core · uncensored default',provider:'Own-host tower',models:'gen-x 9B exact (Erik Tonon)',limits:'Unlimited own hardware',signup:'Tower seat owed',hue:265,eye:'#22d3ee',crest:'orb',status:'needs-tower'},
 {name:'NOVA',tier:'TIER 1 · PERMANENT',role:'Long-context + vision lead',provider:'Google AI Studio',models:'Gemini Flash-Lite · Gemma',limits:'Per-model daily cap (console-exact)',signup:'Email · no card',hue:210,eye:'#ffb020',crest:'halo',status:'seat-owed'},
 {name:'BLITZ',tier:'TIER 1 · PERMANENT',role:'Fastest response lane',provider:'Groq',models:'GPT-OSS 120B/20B · Qwen',limits:'~30 RPM · daily/token caps',signup:'Email · no card',hue:18,eye:'#d8ff3d',crest:'fin',status:'seat-owed'},
 {name:'JADE',tier:'TIER 1 · PERMANENT',role:'Coding + Anthropic-API lane',provider:'Z.AI (GLM)',models:'GLM Flash family',limits:'~1 req/s · ~1,000/day Flash',signup:'Email · no card',hue:150,eye:'#14e0c8',crest:'horns',status:'seat-owed'},
 {name:'ORBIT',tier:'TIER 1 · PERMANENT',role:'Anonymous EU lane',provider:'OVH AI Endpoints',models:'GPT-OSS · Qwen · Gemma',limits:'2 RPM/IP/model anonymous',signup:'None anonymous · no card',hue:190,eye:'#8b3dff',crest:'ring',status:'seat-owed'},
 {name:'KILO-9',tier:'TIER 1 · PERMANENT',role:'No-account scout',provider:'Kilo AI Gateway',models:'Nemotron free routes',limits:'~200 req/hr/IP free models',signup:'None anonymous · may train',hue:95,eye:'#ff2ea6',crest:'antenna',status:'seat-owed'},
 {name:'POLLEN',tier:'TIER 1 · PERMANENT',role:'Media + chat generalist',provider:'Pollinations.ai',models:'Free text/image routes',limits:'Key required · fair-use',signup:'Email · no card',hue:320,eye:'#22d3ee',crest:'petals',status:'seat-owed'},
 {name:'HORDE',tier:'TIER 1 · PERMANENT',role:'Volunteer swarm reserve',provider:'AI Horde',models:'Community-hosted open models',limits:'Queue-based · lowest anon priority',signup:'Email · no card',hue:45,eye:'#ff7a18',crest:'mohawk',status:'seat-owed'},
 {name:'ROUTER',tier:'TIER 2 · RENEWABLE',role:'Many models, one key',provider:'OpenRouter',models:':free routes (Gemma · Nemotron…)',limits:'20 RPM · 50/day free',signup:'Email · no card',hue:275,eye:'#d8ff3d',crest:'visor',status:'seat-owed'},
 {name:'VECTOR',tier:'TIER 2 · RENEWABLE',role:'Failover router',provider:'Requesty',models:'Free-model routes',limits:'20 RPM · 200/day new orgs',signup:'Email · no card',hue:240,eye:'#14e0c8',crest:'fin',status:'seat-owed'},
 {name:'LANTERN',tier:'TIER 2 · RENEWABLE',role:'Steady daily lane',provider:'Routeway',models:':free model route',limits:'5 RPM · 200/day',signup:'Email · no card',hue:55,eye:'#ff2ea6',crest:'halo',status:'seat-owed'},
 {name:'HARBOR',tier:'TIER 2 · RENEWABLE',role:'High-throughput dock',provider:'Token Harbor',models:'Free routes',limits:'60/min · 1,800/hr per account',signup:'Email · no card',hue:175,eye:'#ffb020',crest:'ring',status:'seat-owed'},
 {name:'SABLE',tier:'TIER 2 · RENEWABLE',role:'Embeddings + rerank',provider:'Voyage AI / Jina (one-time pools)',models:'Embedding + rerank models',limits:'Large one-time token pools — not recurring',signup:'Email · no card',hue:300,eye:'#22d3ee',crest:'horns',status:'trial-pool'}
];
function avatarSVG(a,i){
 const h=a.hue,c1=`hsl(${h} 90% 62%)`,c2=`hsl(${(h+70)%360} 95% 55%)`,id='g'+i;
 const crest={orb:`<circle cx="50" cy="14" r="7" fill="url(#${id})"/><circle cx="50" cy="14" r="12" fill="none" stroke="${c1}" stroke-opacity=".6"/>`,
 halo:`<ellipse cx="50" cy="16" rx="22" ry="6" fill="none" stroke="${c1}" stroke-width="3"/>`,
 fin:`<path d="M50 4 L60 26 L40 26 Z" fill="url(#${id})"/>`,
 horns:`<path d="M28 24 Q16 6 30 4 Q36 14 36 26Z M72 24 Q84 6 70 4 Q64 14 64 26Z" fill="url(#${id})"/>`,
 ring:`<circle cx="50" cy="50" r="44" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="6 5"/>`,
 antenna:`<path d="M50 24 V8" stroke="${c1}" stroke-width="3"/><circle cx="50" cy="7" r="4" fill="${a.eye}"/>`,
 petals:`<g fill="${c2}" opacity=".85"><ellipse cx="34" cy="16" rx="7" ry="12"/><ellipse cx="50" cy="11" rx="7" ry="12"/><ellipse cx="66" cy="16" rx="7" ry="12"/></g>`,
 mohawk:`<path d="M42 24 Q50 0 58 24 L54 24 Q50 10 46 24Z" fill="url(#${id})"/>`,
 visor:`<rect x="24" y="34" width="52" height="10" rx="5" fill="${c2}" opacity=".8"/>`}[a.crest]||'';
 const mouth=i%3===0?'<path d="M40 72 Q50 79 60 72" stroke="#e8ebf2" stroke-width="3" fill="none" stroke-linecap="round"/>':
   i%3===1?'<rect x="41" y="71" width="18" height="4" rx="2" fill="#e8ebf2"/>':
   '<path d="M42 74 Q50 69 58 74" stroke="#e8ebf2" stroke-width="3" fill="none" stroke-linecap="round"/>';
 return `<svg viewBox="0 0 100 100" role="img" aria-label="${a.name} avatar"><defs>
 <radialGradient id="${id}" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff"/><stop offset="35%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient>
 <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 45% 26%)"/><stop offset="1" stop-color="#050607"/></linearGradient></defs>
 <circle cx="50" cy="52" r="46" fill="url(#${id}s)" stroke="${c1}" stroke-opacity=".55"/>
 ${crest}
 <path d="M22 52 Q24 24 50 23 Q76 24 78 52 Q76 82 50 86 Q24 82 22 52Z" fill="url(#${id})" opacity=".92"/>
 <path d="M26 52 Q28 26 50 25 Q60 26 66 34 Q44 30 34 46 Q28 62 34 78 Q27 70 26 52Z" fill="#fff" opacity=".18"/>
 <ellipse cx="39" cy="54" rx="5.5" ry="7" fill="#050607"/><ellipse cx="61" cy="54" rx="5.5" ry="7" fill="#050607"/>
 <circle cx="39" cy="54" r="3.2" fill="${a.eye}"/><circle cx="61" cy="54" r="3.2" fill="${a.eye}"/>
 <circle cx="40.5" cy="51" r="1.2" fill="#fff"/><circle cx="62.5" cy="51" r="1.2" fill="#fff"/>
 ${mouth}<path d="M30 88 Q50 80 70 88 L74 100 L26 100Z" fill="url(#${id}s)" stroke="${c1}" stroke-opacity=".5"/></svg>`;
}
function buildAgents(){
 const g=document.getElementById('agentList');if(!g||g.dataset.done)return;g.dataset.done='1';
 g.innerHTML='<p class="dash">Full 48-agent lineup lives in the Page 07 left roster widget (scrollable). Placeholder faces from Anthony page art — final avatars by Anthony. Hierarchy: Visio command → Tier 1 permanent free → Tier 2 renewable. Every lane <b>seat-owed</b> — own account + vault key + terms check per owner, no pooling/bypass, no signup done. Source verified 2026-12-28: RitOnchain/awesome-free-ai-apis (MIT code / CC BY 4.0 data, credit @RitOnchain).</p>'+
 FREE_AGENTS.map((a,i)=>`<article class="agentCard"><div class="agentFace"><img src="assets-vision-ui/faces/face-${String(i+1).padStart(2,'0')}.jpg" alt="${a.name} placeholder face"></div>
 <div class="agentMeta"><span class="chip">${a.tier}</span><h3>${a.name}</h3><p>${a.role}</p>
 <small>Models: ${a.models}<br>Limits: ${a.limits}<br>Sign-up: ${a.signup}<br>Backend: ${a.provider}</small>
 <div class="chips"><span class="chip warn">${a.status}</span><button class="act alt agentRun" data-i="${i}" type="button">▶ Queue lane</button></div>
 <div class="agentOut" role="status"></div></div></article>`).join('');
 g.querySelectorAll('.agentRun').forEach(b=>b.onclick=()=>{
  const a=FREE_AGENTS[+b.dataset.i];
  const out=b.closest('.agentCard').querySelector('.agentOut');
  const detail=a.status==='needs-tower'?'Own-host 9B exact — tower/tunnel seat owed, no commercial fallback.':
   a.status==='trial-pool'?'One-time token pool — claim only with Anthony go, own account/vault.':
   'Gateway lane canonical — owner signup + vault key + terms check owed; nothing sent, $0.';
  if(typeof receipt==='function')receipt('workflow','Agents',a.name+' lane',a.status,detail);
  if(typeof toast==='function')toast(a.name+' — '+a.status);
  out.innerHTML='<div class="result"><b>'+a.status+'</b> — '+detail+'</div>';
 });
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
 const btn=document.getElementById('agentsBtn'),panel=document.getElementById('agents');
 if(btn&&panel)btn.onclick=()=>{buildAgents();panel.hidden=false};
 if(location.hash==='#agents'){buildAgents();if(panel)panel.hidden=false}
});
if(typeof module!=='undefined')module.exports={FREE_AGENTS,avatarSVG};
