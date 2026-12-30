'use strict';
/* Page 07 left widget — ACTIVE AGENT FLEET & ROSTER, scrollable lineup.
   36 registry systems (vision-founder-team registry.js) + 13 free-model lanes
   (VISIO merged into Visio command card) = 48 cards, hierarchy grouped.
   Faces are PLACEHOLDER crops from Anthony's chosen page art (Team / Bot Farm /
   Page 07) — Anthony does the final avatars. Canonical local, not live. */
const REGISTRY_AGENTS=[
 {
  "id": "visio",
  "name": "Visio",
  "role": "Orb agent \u00b7 main handler \u00b7 takes every order first",
  "lane": "command",
  "status": "WIRED",
  "gate": "AUTO",
  "group": "COMMAND",
  "tasks": [
   "take orders",
   "route to systems",
   "execute local tasks",
   "voice wake",
   "receipts"
  ],
  "target": "overview"
 },
 {
  "id": "selena",
  "name": "Selena",
  "role": "Manager / oversight \u00b7 team lanes + receipts",
  "lane": "team",
  "status": "WIRED",
  "gate": "AUTO",
  "group": "COMMAND",
  "tasks": [
   "coordinate team",
   "push lanes",
   "status + receipts",
   "hourly self-test"
  ],
  "target": "team"
 },
 {
  "id": "omnipresent",
  "name": "Visio Omnipresent",
  "role": "Everywhere sentry \u00b7 voice, pilot, gates, STOP",
  "lane": "omnipresent",
  "status": "WIRED \u00b7 clone seat owed",
  "gate": "AUTO",
  "group": "COMMAND",
  "tasks": [
   "voice sentry",
   "PC + phone pilot",
   "approval gates",
   "STOP switch",
   "memory + skill hubs"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "oversight",
  "name": "Vision Oversight",
  "role": "Muses oversee only \u00b7 Vision teams/systems/towers execute \u00b7 every tower inventoried $0",
  "lane": "team",
  "status": "WIRED \u00b7 tower seats owed",
  "gate": "AUTO",
  "group": "COMMAND",
  "tasks": [
   "route every task to a Vision system + tower",
   "assign an overseer watch/correct/fix/verify",
   "towers + servers inventory honest seat state",
   "tap in free server lanes, paid refused",
   "stalled lane reroute + receipts"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "asi",
  "name": "Anthony ASI",
  "role": "Big three \u00b7 reports to Visio, 99 tools",
  "lane": "asi",
  "status": "WIRED \u00b7 deploy owed",
  "gate": "AUTO",
  "group": "BIG THREE",
  "tasks": [
   "agent chat + tools",
   "live TV + feed",
   "connectors 125",
   "reports to Visio"
  ],
  "target": "overview"
 },
 {
  "id": "anthony",
  "name": "Anthony Uncensored",
  "role": "Big three \u00b7 reports to Visio, 15 tools",
  "lane": "anthony",
  "status": "WIRED \u00b7 deploy owed",
  "gate": "AUTO",
  "group": "BIG THREE",
  "tasks": [
   "uncensored agent chat",
   "tools + connectors",
   "reports to Visio"
  ],
  "target": "overview"
 },
 {
  "id": "freechat",
  "name": "FreeChat Uncensored",
  "role": "Big three \u00b7 reports to Visio, 15 tools",
  "lane": "freechat",
  "status": "WIRED \u00b7 deploy owed",
  "gate": "AUTO",
  "group": "BIG THREE",
  "tasks": [
   "free agent chat",
   "tools + connectors",
   "reports to Visio"
  ],
  "target": "overview"
 },
 {
  "id": "taskcomputer",
  "name": "Visio Task Computer",
  "role": "Research, slides, design, websites, automations",
  "lane": "taskcomputer",
  "status": "WIRED",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "wide research",
   "slides + decks",
   "design mark edits",
   "build websites",
   "automations",
   "data viz"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "memory",
  "name": "Vision Memory Engine",
  "role": "Second brain \u00b7 search, index, briefings, recall",
  "lane": "secondbrain",
  "status": "WIRED \u00b7 headless seat owed",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "index notes + docs",
   "semantic search",
   "research briefings",
   "custom agents",
   "automations"
  ],
  "target": "brains"
 },
 {
  "id": "offline",
  "name": "Visio Offline Engine",
  "role": "Local models on your towers \u00b7 private, no account",
  "lane": "localengine",
  "status": "WIRED \u00b7 tower seat owed",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "offline chat",
   "model hub + fit labels",
   "local API",
   "assistants",
   "MCP approvals"
  ],
  "target": "brains"
 },
 {
  "id": "workers",
  "name": "Offline Workers",
  "role": "Tower workers \u00b7 skilled lanes help the online work",
  "lane": "workers",
  "status": "WIRED \u00b7 tower seat owed",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "dispatch to towers",
   "skill routing",
   "queues + receipts",
   "RAM guard",
   "batch jobs"
  ],
  "target": "page19-towers"
 },
 {
  "id": "pilot",
  "name": "Visio Pilot",
  "role": "Grouped computer-use \u00b7 clicks, keys, SSH machines",
  "lane": "agenttech",
  "status": "WIRED",
  "gate": "CONFIRM",
  "group": "CORE SYSTEMS",
  "tasks": [
   "grouped click plans",
   "form filling",
   "SSH machines",
   "verify each step"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "browser",
  "name": "Vision Browser",
  "role": "In-app browser \u00b7 nothing goes external",
  "lane": "browser",
  "status": "WIRED",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "open sites in-app",
   "fullscreen video in-app",
   "hand back to Visio",
   "saved sites auto-allow"
  ],
  "target": "page11-browser"
 },
 {
  "id": "scopeguard",
  "name": "Visio Scope Guard",
  "role": "Permission scope \u00b7 refuses out-of-scope",
  "lane": "agenttech",
  "status": "WIRED",
  "gate": "REFUSE-TIER",
  "group": "CORE SYSTEMS",
  "tasks": [
   "scope checks",
   "money + secret gates",
   "refuse out-of-scope",
   "approval tiers"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "studio",
  "name": "Studio Engine",
  "role": "Image/video \u00b7 correct + inject in front of you",
  "lane": "studio",
  "status": "WIRED \u00b7 GPU seat owed",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "generate images",
   "generate video",
   "select + correct + inject",
   "templates + presets",
   "render queue"
  ],
  "target": "studio"
 },
 {
  "id": "forge",
  "name": "Forge",
  "role": "Code + models \u00b7 builds, fixes, deploys",
  "lane": "code",
  "status": "WIRED",
  "gate": "AUTO",
  "group": "CORE SYSTEMS",
  "tasks": [
   "write + fix code",
   "build apps",
   "deploy",
   "model work",
   "scripts"
  ],
  "target": "page12-code"
 },
 {
  "id": "ledger",
  "name": "Ledger",
  "role": "Trading analyst \u00b7 charts, guardian, paper journal",
  "lane": "trading",
  "status": "WIRED \u00b7 executor locked",
  "gate": "ANTHONY_TAP",
  "group": "CORE SYSTEMS",
  "tasks": [
   "charts + analysis",
   "guardian rug checks",
   "paper journal",
   "alerts"
  ],
  "target": "page14-trading"
 },
 {
  "id": "sniper",
  "name": "Ledger Sniper",
  "role": "Memecoin scout \u00b7 rug-check, paper only",
  "lane": "trading",
  "status": "WIRED \u00b7 paper only",
  "gate": "ANTHONY_TAP",
  "group": "CORE SYSTEMS",
  "tasks": [
   "memecoin scans",
   "rug scoring",
   "paper trades",
   "breadcrumb alerts"
  ],
  "target": "page33-memecoin-trading"
 },
 {
  "id": "miner",
  "name": "Vision Miner",
  "role": "Own-tower miner \u00b7 consent only, OFF default",
  "lane": "miner",
  "status": "WIRED \u00b7 install + wallet owed",
  "gate": "ANTHONY_TAP",
  "group": "CORE SYSTEMS",
  "tasks": [
   "mine own tower only",
   "idle-only schedule",
   "pool stats",
   "consent record"
  ],
  "target": "page19-towers"
 },
 {
  "id": "desktop",
  "name": "Vision Desktop",
  "role": "Native desktop app \u00b7 tray, updater, deep links",
  "lane": "desktop",
  "status": "WIRED \u00b7 CI build owed",
  "gate": "AUTO",
  "group": "DESKTOP",
  "tasks": [
   "native shell",
   "tray + STOP",
   "signed updater endpoint",
   "staged rollout",
   "native notifications",
   "vision:// links"
  ],
  "target": "control-panel"
 },
 {
  "id": "desktopsenses",
  "name": "Vision Desktop Senses",
  "role": "Camera scan, location, NFC, haptics, bluetooth, serial",
  "lane": "desktopplugins",
  "status": "WIRED \u00b7 desktop build owed",
  "gate": "CONFIRM",
  "group": "DESKTOP",
  "tasks": [
   "scan QR + barcodes",
   "location on grant",
   "NFC tags",
   "bluetooth + serial devices",
   "window + monitor screenshots (consent, local-only, auto-clear)"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "desktopvault",
  "name": "Vision Desktop Vault",
  "role": "Encrypted vault, SQL + vector memory, store, cache",
  "lane": "desktopplugins",
  "status": "WIRED \u00b7 desktop build owed",
  "gate": "ANTHONY_TAP",
  "group": "DESKTOP",
  "tasks": [
   "encrypted vault human unlock",
   "local SQL memory",
   "offline vector search",
   "persistent store + cache"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "desktopwindows",
  "name": "Vision Desktop Windows",
  "role": "Tray, windows, widgets, shortcuts, autostart, updater",
  "lane": "desktopplugins",
  "status": "WIRED \u00b7 desktop build owed",
  "gate": "AUTO",
  "group": "DESKTOP",
  "tasks": [
   "tray + STOP",
   "window position + state",
   "home widgets",
   "global wake shortcut",
   "signed updater"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "desktoplinks",
  "name": "Vision Desktop Links",
  "role": "Deep links, sockets, MQTT/TCP/UDP, RPC to towers",
  "lane": "desktopplugins",
  "status": "WIRED \u00b7 desktop build owed",
  "gate": "CONFIRM",
  "group": "DESKTOP",
  "tasks": [
   "vision:// deep links in-app",
   "live sockets to towers",
   "mqtt tcp udp approved hosts",
   "typed RPC bridge"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "desktopbuilder",
  "name": "Vision Desktop Builder",
  "role": "Typesafe IPC, build bridges, MCP debug, update server",
  "lane": "desktopplugins",
  "status": "WIRED \u00b7 desktop build owed",
  "gate": "AUTO",
  "group": "DESKTOP",
  "tasks": [
   "typesafe commands codegen",
   "build integration",
   "owner-gated MCP debug",
   "self-hosted signed updates"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "desktopguard",
  "name": "Vision Desktop Guard",
  "role": "Capability allowlist \u00b7 shell/external/secrets refused",
  "lane": "desktopplugins",
  "status": "WIRED",
  "gate": "REFUSE-TIER",
  "group": "DESKTOP",
  "tasks": [
   "capability allowlist default deny",
   "refuse arbitrary shell",
   "refuse external opener",
   "biometric human unlock",
   "permission checks"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "claw",
  "name": "Vision Claw",
  "role": "Top agent \u00b7 gateway, channels, agents, tools, skills, plugins \u2014 wired to everything in unison",
  "lane": "claw",
  "status": "WIRED \u00b7 channel + tower seat owed",
  "gate": "CONFIRM",
  "group": "CLAW \u00b7 SECURITY \u00b7 EVOLVE",
  "tasks": [
   "gateway control plane every chat",
   "multi-agent bindings + sessions",
   "tool policy + sandbox exec",
   "skills + plugins vetting",
   "device nodes voice + canvas",
   "cron heartbeat automations",
   "model failover own-host first",
   "pair unknown senders first"
  ],
  "target": "agent-swarm"
 },
 {
  "id": "clawforge",
  "name": "Vision Claw Forge",
  "role": "Under Vision Claw \u00b7 coding trust stack: interrogate, plan, proven review, evidence ship",
  "lane": "clawforge",
  "status": "WIRED",
  "gate": "CONFIRM",
  "group": "CLAW \u00b7 SECURITY \u00b7 EVOLVE",
  "tasks": [
   "idea interrogation + design doc",
   "auto plan + product/architecture/design reviews",
   "code review proof (fix only proven bugs)",
   "ship evidence PR + undo",
   "destructive command guard + freeze lane",
   "QA test audit + honest benchmarks",
   "captain crew parallel agents",
   "skill forge vet-first"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "clawnano",
  "name": "Vision Claw Nano",
  "role": "Lightweight container lane under Vision Claw \u00b7 own container per agent, skills-over-features, token-free",
  "lane": "clawnano",
  "status": "WIRED \u00b7 tower seat owed",
  "gate": "CONFIRM",
  "group": "CLAW \u00b7 SECURITY \u00b7 EVOLVE",
  "tasks": [
   "own container per agent, explicit mounts only",
   "channel + provider skills on demand",
   "credential vault, keys never in container",
   "per-agent workspace + memory",
   "scheduled tasks with script gates",
   "stamp teammates from templates"
  ],
  "target": "agent-swarm"
 },
 {
  "id": "aegis",
  "name": "Vision Aegis",
  "role": "Authorized-only security checks \u00b7 scope record or refused, detect + fix",
  "lane": "aegis",
  "status": "WIRED \u00b7 tower seat owed",
  "gate": "ANTHONY_TAP",
  "group": "CLAW \u00b7 SECURITY \u00b7 EVOLVE",
  "tasks": [
   "passive subdomain + surface map",
   "host probe + crawl in scope",
   "proxy + template vuln checks",
   "fuzz + injection detect-only",
   "findings + fix guidance to owner",
   "bounty engagement egress-locked",
   "alert triage ranked proof",
   "second-model review + report pack",
   "proof video storyboard redacted",
   "fix retest + weekly watch",
   "submission held Anthony tap"
  ],
  "target": "page09-bounty-security"
 },
 {
  "id": "evolve",
  "name": "Visio Evolve",
  "role": "Self-improving agent \u00b7 closed learning loop, skill crystallization, session recall",
  "lane": "evolve",
  "status": "WIRED \u00b7 DB + tower seat owed",
  "gate": "CONFIRM",
  "group": "CLAW \u00b7 SECURITY \u00b7 EVOLVE",
  "tasks": [
   "closed learning loop every task",
   "curated memory + nudges",
   "skill creation + self-improve test-gated",
   "full-text session recall",
   "subagents + tool scripts",
   "natural-language automations",
   "model switch token-free first",
   "trajectory lab for our models"
  ],
  "target": "page13-tasks"
 },
 {
  "id": "company",
  "name": "Vision Company",
  "role": "Company of agents \\u00b7 org chart, goals, task threads, heartbeats, governance, $0 budgets",
  "lane": "team",
  "status": "WIRED \\u00b7 DB seat owed",
  "gate": "CONFIRM",
  "group": "COMPANY & WORLD",
  "tasks": [
   "org chart + reporting lines",
   "goal-aligned task threads",
   "atomic checkout, one assignee",
   "heartbeat wakeups + routines",
   "governance approvals + rollback",
   "budget hard-stop $0",
   "skill studio + ready teams",
   "private projects + portable orgs"
  ],
  "target": "team"
 },
 {
  "id": "sharedbrain",
  "name": "Vision Shared Brain",
  "role": "Shared company brain \\u00b7 whole team queries one brain, each member only their slice, cited answers + gaps",
  "lane": "memory",
  "status": "WIRED \\u00b7 DB seat owed",
  "gate": "CONFIRM",
  "group": "COMPANY & WORLD",
  "tasks": [
   "scoped slices read/write/client-only",
   "cited synthesis, answer not chunks",
   "gap + staleness analysis",
   "self-wiring typed knowledge graph",
   "hybrid retrieval keyless first",
   "markdown vault owned + portable",
   "ingest + entity enrichment",
   "dream-cycle consolidation"
  ],
  "target": "brains"
 },
 {
  "id": "multiplayer",
  "name": "Vision Multiplayer",
  "role": "Multiplayer team harness \\u00b7 isolated scope per person/channel/bot, own sandbox, always-on",
  "lane": "team",
  "status": "WIRED \\u00b7 DB + tower seat owed",
  "gate": "CONFIRM",
  "group": "COMPANY & WORLD",
  "tasks": [
   "personal + shared isolated scopes",
   "chat + web surfaces, identity carries",
   "admin posture, scopes only tighten",
   "internal apps scoped to named people",
   "shared skills by grant, admin promotion",
   "background schedules + webhook work",
   "per-scope sandbox, explicit mounts",
   "durable sessions, memory, queue"
  ],
  "target": "team"
 },
 {
  "id": "founderdesk",
  "name": "Vision Founder Desk",
  "role": "Single-operator command center \\u00b7 AI departments comms/funnel/social/finances/agents/knowledge graph, clean data",
  "lane": "team",
  "status": "WIRED \\u00b7 DB + tower seat owed",
  "gate": "CONFIRM",
  "group": "COMPANY & WORLD",
  "tasks": [
   "operator home, departments at a glance",
   "comms + funnel + social desks, approval-gated",
   "finance desk, money Anthony tap",
   "agents desk + knowledge graph",
   "isolated workspaces, roles and teams",
   "custom module builder + board-lock windows",
   "governed memory, content lab, build canvas",
   "build log + blockers with proof"
  ],
  "target": "team"
 },
 {
  "id": "marketcity",
  "name": "Ledger Market City",
  "role": "Trading city districts \\u00b7 equities/fixed income/regime/macro/options/currencies/energy/global/spreads/research, paper only",
  "lane": "ledger",
  "status": "WIRED \\u00b7 PAPER ONLY \\u00b7 executor locked",
  "gate": "ANTHONY_TAP",
  "group": "COMPANY & WORLD",
  "tasks": [
   "district towers market watch",
   "regime risk-on risk-off call with proof",
   "signals scan + backtest notes",
   "paper $100 journal, no money moved",
   "live trade held for Anthony tap"
  ],
  "target": "page14-trading"
 }
];
const ROSTER_GROUP_COLORS={'COMMAND':'#d8ff3d','BIG THREE':'#ff2ea6','CORE SYSTEMS':'#22d3ee','DESKTOP':'#8b3dff','CLAW · SECURITY · EVOLVE':'#14e0c8','COMPANY & WORLD':'#ffb020','FREE LANES · TIER 1':'#b6ff2e','FREE LANES · TIER 2':'#ff7a18'};
function rosterAgents(free){
 const list=(free||(typeof FREE_AGENTS!=='undefined'?FREE_AGENTS:[]))
  .filter(a=>a.name!=='VISIO')
  .map(a=>({id:'free-'+a.name.toLowerCase(),name:a.name,role:a.role,lane:a.provider,status:a.status,gate:'AUTO',
   group:a.tier.indexOf('TIER 1')>=0?'FREE LANES · TIER 1':'FREE LANES · TIER 2',
   tasks:['Models: '+a.models,'Limits: '+a.limits,'Sign-up: '+a.signup],target:'page13-connectors',free:true}));
 return REGISTRY_AGENTS.concat(list);
}
function rosterFace(i){return 'assets/faces/face-'+String((i%30)+1).padStart(2,'0')+'.jpg'}
function rosterShortStatus(s){
 if(/paper/i.test(s))return 'PAPER';
 if(/tower|GPU/i.test(s))return 'NEEDS TOWER';
 if(/seat|owed|deploy|install|CI|channel|clone|DB/i.test(s))return 'SEAT OWED';
 if(s==='trial-pool')return 'TRIAL POOL';
 if(s==='needs-tower')return 'NEEDS TOWER';
 if(s==='seat-owed')return 'SEAT OWED';
 return 'CANONICAL';
}
function buildAgentRoster(){
 const el=document.getElementById('agentRoster');if(!el||el.dataset.done)return;
 el.dataset.done='1';
 const agents=rosterAgents();let html='',lastGroup='';
 html+='<div class="rosterHead"><b>AGENT LINEUP · '+agents.length+'</b><span>36 registry + 13 free lanes · scroll ↕</span>'+
  '<button type="button" id="rosterExpand" title="Expand lineup" aria-label="Expand agent lineup">⤢</button></div>'+
  '<div class="rosterNote">Placeholder faces from your page art — final avatars: Anthony</div><div class="rosterScroll" id="rosterScroll" tabindex="0" aria-label="Scrollable agent lineup">';
 agents.forEach((a,i)=>{
  if(a.group!==lastGroup){lastGroup=a.group;
   html+='<div class="rosterGroup" style="--gc:'+ROSTER_GROUP_COLORS[a.group]+'">'+a.group+'</div>';}
  const hue=i>=30?'filter:hue-rotate('+(40+(i-30)*17)+'deg) saturate(1.2);':'';
  html+='<button type="button" class="rosterCard" data-i="'+i+'" style="--gc:'+ROSTER_GROUP_COLORS[a.group]+'" aria-label="'+a.name+' — '+a.role+'">'+
   '<span class="rosterFace"><img loading="lazy" decoding="async" src="'+rosterFace(i)+'" alt="" style="'+hue+'"></span>'+
   '<span class="rosterMeta"><b>'+(i+1)+' · '+a.name+'</b><small>'+a.role+'</small>'+
   '<em>'+rosterShortStatus(a.status)+'</em></span></button>';
 });
 html+='</div>';
 el.innerHTML=html;
 el.querySelectorAll('.rosterCard').forEach(c=>c.onclick=()=>openAgentCard(agents[+c.dataset.i],+c.dataset.i));
 const ex=document.getElementById('rosterExpand');
 if(ex)ex.onclick=e=>{e.stopPropagation();el.classList.toggle('expanded');if(typeof fit==='function')fit();
  if(typeof toast==='function')toast(el.classList.contains('expanded')?'Lineup expanded — scroll the fleet':'Lineup back in left widget')};
 const sc=document.getElementById('rosterScroll');
 if(sc){sc.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
  sc.addEventListener('touchmove',e=>e.stopPropagation(),{passive:true});}
}
function renderAgentRoster(pageId){
 const el=document.getElementById('agentRoster');if(!el)return;
 if(pageId!=='page07-agents'){el.hidden=true;el.classList.remove('expanded');return}
 buildAgentRoster();el.hidden=false;
}
function openAgentCard(a,i){
 const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pop=document.getElementById('popup');if(!pop)return;
 document.getElementById('popKicker').textContent='AGENT LINEUP · '+(i+1)+' / 48 · '+a.group+' · CANONICAL LOCAL — NOT LIVE';
 document.getElementById('popTitle').textContent=a.name;
 document.getElementById('popBody').innerHTML=
  '<div class="agentPopFace"><img src="'+rosterFace(i)+'" alt=""><span>Placeholder face — final avatar by Anthony</span></div>'+
  '<div class="chips"><span class="chip">Lane: '+esc2(a.lane)+'</span><span class="chip warn">'+esc2(a.status)+'</span><span class="chip">Gate: '+esc2(a.gate)+'</span></div>'+
  '<p class="dash">'+esc2(a.role)+'</p>'+
  (a.tasks||[]).map((t,j)=>'<div class="step"><i>'+(j+1)+'</i><span>'+esc2(t)+'</span></div>').join('')+
  '<div id="popResult" role="status"></div>';
 const acts=document.getElementById('popActions');acts.innerHTML='';
 const run=document.createElement('button');run.className='act';run.textContent='▶ Run agent lane';
 run.onclick=()=>{if(run.disabled)return;run.disabled=true;run.textContent='Working…';
  const st=/paper/i.test(a.status)?'paper-queued':/tower|GPU/i.test(a.status)?'needs-tower':'seat-owed';
  const detail=st==='paper-queued'?'Paper only — live refused, money Ask + Anthony signs, agent never keys.':
   st==='needs-tower'?'Tower/GPU seat owed — canonical lane queued local, nothing faked live.':
   'Canonical lane queued local — seat/grant/backend owed before live, $0, no secrets.';
  setTimeout(()=>{let rid='';
   if(typeof receipt==='function')rid=receipt('workflow','Page 07 — Agents',a.name+' lane',st,detail).id;
   const box=document.getElementById('popResult');
   if(box)box.innerHTML='<div class="result"><b>'+st+'</b> — '+detail+'<small>Receipt '+rid+' · Tasks</small></div>';
   run.disabled=false;run.textContent='▶ Run agent lane';
   if(typeof toast==='function')toast(a.name+' — '+st)},650)};
 const sched=document.createElement('button');sched.className='act alt';sched.textContent='◷ Schedule hourly';
 sched.onclick=()=>{let rid='';if(typeof receipt==='function')rid=receipt('schedule','Page 07 — Agents',a.name+' lane','hourly-local','Local schedule record; live scheduler seat owed.').id;
  if(typeof toast==='function')toast('Scheduled hourly (local) — '+rid)};
 acts.append(run,sched);
 if(a.target&&typeof PAGES!=='undefined'){const t=PAGES.find(q=>q.id===a.target);
  if(t){const go=document.createElement('button');go.className='act alt';go.textContent='Open '+t.title+' →';
   go.onclick=()=>{pop.hidden=true;show(PAGES.indexOf(t))};acts.appendChild(go)}}
 document.getElementById('popFoot').textContent='Exact Page 07 art behind the left roster widget. Placeholder face crop — Anthony final avatars. Seat-owed labels are truth until batch deploy + backends seated.';
 pop.hidden=false;
}
if(typeof window!=='undefined'){window.renderAgentRoster=renderAgentRoster;window.rosterAgents=rosterAgents}
if(typeof module!=='undefined')module.exports={REGISTRY_AGENTS,rosterAgents,rosterFace,rosterShortStatus};
