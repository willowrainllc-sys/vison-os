// Vision SYSTEMS REGISTRY — Anthony 2026-12-26 22:10 CST.
// "I'm definitely finding all the bad ass systems wire these to [ours] and
// add there tasks and agent avatars and tasks they do"
// One registry for EVERY system Anthony finds: ours name frontend only,
// face/avatar, role, tasks it does, lane, honest status, gate. Visio takes
// the order, registry router assigns up to 3 systems in unison, receipt
// returns. INTAKE: any new system Anthony finds gets registered here first
// (ours name + tasks + face-pending) then wired — never frontend-branded
// with an outside name; source attribution backend/legal
// THIRD-PARTY-NOTICES.md only. Money/secrets/public/mining-start = Anthony
// tap. In-memory receipts/intake durable:false until DB seat.
// Owner-gated, merged /api/status?registry=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = []; const intake = [];
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: String(detail || '').slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

// id, ours name, face, role, tasks[], lane, status, gate, router keys
const SYSTEMS = [
  { id:'visio', name:'Visio', face:'visio', role:'Orb agent · main handler · takes every order first', lane:'command', status:'WIRED', gate:'AUTO',
    tasks:['take orders','route to systems','execute local tasks','voice wake','receipts'], keys:['vision','visio','order','everything'] },
  { id:'omnipresent', name:'Visio Omnipresent', face:'omnipresent', role:'Everywhere sentry · voice, pilot, gates, STOP', lane:'omnipresent', status:'WIRED · clone seat owed', gate:'AUTO',
    tasks:['voice sentry','PC + phone pilot','approval gates','STOP switch','memory + skill hubs'], keys:['omnipresent','everywhere','sentinel','watch','stop'] },
  { id:'taskcomputer', name:'Visio Task Computer', face:'taskcomputer', role:'Research, slides, design, websites, automations', lane:'taskcomputer', status:'WIRED', gate:'AUTO',
    tasks:['wide research','slides + decks','design mark edits','build websites','automations','data viz'], keys:['research','slides','website','design','report','automation','deck','build site'] },
  { id:'memory', name:'Vision Memory Engine', face:'memory', role:'Second brain · search, index, briefings, recall', lane:'secondbrain', status:'WIRED · headless seat owed', gate:'AUTO',
    tasks:['index notes + docs','semantic search','research briefings','custom agents','automations'], keys:['memory','remember','index','briefing','recall','brain','search notes'] },
  { id:'offline', name:'Visio Offline Engine', face:'offline', role:'Local models on your towers · private, no account', lane:'localengine', status:'WIRED · tower seat owed', gate:'AUTO',
    tasks:['offline chat','model hub + fit labels','local API','assistants','MCP approvals'], keys:['offline','local model','private','on device','tower model'] },
  { id:'workers', name:'Offline Workers', face:'workers', role:'Tower workers · skilled lanes help the online work', lane:'workers', status:'WIRED · tower seat owed', gate:'AUTO',
    tasks:['dispatch to towers','skill routing','queues + receipts','RAM guard','batch jobs'], keys:['worker','workers','tower','queue','batch','server job'] },
  { id:'pilot', name:'Visio Pilot', face:'pilot', role:'Grouped computer-use · clicks, keys, SSH machines', lane:'agenttech', status:'WIRED', gate:'CONFIRM',
    tasks:['grouped click plans','form filling','SSH machines','verify each step'], keys:['click','computer','ssh','machine','type','form','screenshot','capture screen'] },
  { id:'browser', name:'Vision Browser', face:'browser', role:'In-app browser · nothing goes external', lane:'browser', status:'WIRED', gate:'AUTO',
    tasks:['open sites in-app','fullscreen video in-app','hand back to Visio','saved sites auto-allow'], keys:['browser','open site','video','watch','saved sites'] },
  { id:'scopeguard', name:'Visio Scope Guard', face:'scopeguard', role:'Permission scope · refuses out-of-scope', lane:'agenttech', status:'WIRED', gate:'REFUSE-TIER',
    tasks:['scope checks','money + secret gates','refuse out-of-scope','approval tiers'], keys:['permission','scope','guard','approve','safety','refuse'] },
  { id:'studio', name:'Studio Engine', face:'studio', role:'Image/video · correct + inject in front of you', lane:'studio', status:'WIRED · GPU seat owed', gate:'AUTO',
    tasks:['generate images','generate video','select + correct + inject','templates + presets','render queue'], keys:['image','video','generate','render','studio','poster','edit photo'] },
  { id:'forge', name:'Forge', face:'forge', role:'Code + models · builds, fixes, deploys', lane:'code', status:'WIRED', gate:'AUTO',
    tasks:['write + fix code','build apps','deploy','model work','scripts'], keys:['code','bug','fix','deploy','repo','build app','script'] },
  { id:'ledger', name:'Ledger', face:'ledger', role:'Trading analyst · charts, guardian, paper journal', lane:'trading', status:'WIRED · executor locked', gate:'ANTHONY_TAP',
    tasks:['charts + analysis','guardian rug checks','paper journal','alerts'], keys:['trade','chart','stock','crypto','price','portfolio','market'] },
  { id:'sniper', name:'Ledger Sniper', face:'sniper', role:'Memecoin scout · rug-check, paper only', lane:'trading', status:'WIRED · paper only', gate:'ANTHONY_TAP',
    tasks:['memecoin scans','rug scoring','paper trades','breadcrumb alerts'], keys:['memecoin','snipe','rug','pump','coin scan','token'] },
  { id:'miner', name:'Vision Miner', face:'miner', role:'Own-tower miner · consent only, OFF default', lane:'miner', status:'WIRED · install + wallet owed', gate:'ANTHONY_TAP',
    tasks:['mine own tower only','idle-only schedule','pool stats','consent record'], keys:['mine','miner','mining','hashrate','mine idle','idle mining','pool stats'] },
  { id:'desktop', name:'Vision Desktop', face:'desktop', role:'Native desktop app · tray, updater, deep links', lane:'desktop', status:'WIRED · CI build owed', gate:'AUTO',
    tasks:['native shell','tray + STOP','signed updater endpoint','staged rollout','native notifications','vision:// links'], keys:['desktop','native app','installer','tray','updater','update check','signed update'] },
  { id:'desktopsenses', name:'Vision Desktop Senses', face:'pilot', role:'Camera scan, location, NFC, haptics, bluetooth, serial', lane:'desktopplugins', status:'WIRED · desktop build owed', gate:'CONFIRM',
    tasks:['scan QR + barcodes','location on grant','NFC tags','bluetooth + serial devices','window + monitor screenshots (consent, local-only, auto-clear)'], keys:['scan','qr','barcode','location','nfc','bluetooth','serial','printer','screenshot','capture screen','screen grab','monitor shot'] },
  { id:'desktopvault', name:'Vision Desktop Vault', face:'scopeguard', role:'Encrypted vault, SQL + vector memory, store, cache', lane:'desktopplugins', status:'WIRED · desktop build owed', gate:'ANTHONY_TAP',
    tasks:['encrypted vault human unlock','local SQL memory','offline vector search','persistent store + cache'], keys:['vault','encrypted','sql','vector','store','cache','stronghold'] },
  { id:'desktopwindows', name:'Vision Desktop Windows', face:'desktop', role:'Tray, windows, widgets, shortcuts, autostart, updater', lane:'desktopplugins', status:'WIRED · desktop build owed', gate:'AUTO',
    tasks:['tray + STOP','window position + state','home widgets','global wake shortcut','signed updater'], keys:['tray','window','widget','shortcut','autostart','updater','menubar','spotlight'] },
  { id:'desktoplinks', name:'Vision Desktop Links', face:'workers', role:'Deep links, sockets, MQTT/TCP/UDP, RPC to towers', lane:'desktopplugins', status:'WIRED · desktop build owed', gate:'CONFIRM',
    tasks:['vision:// deep links in-app','live sockets to towers','mqtt tcp udp approved hosts','typed RPC bridge'], keys:['deep link','websocket','mqtt','tcp','udp','rpc','socket'] },
  { id:'desktopbuilder', name:'Vision Desktop Builder', face:'forge', role:'Typesafe IPC, build bridges, MCP debug, update server', lane:'desktopplugins', status:'WIRED · desktop build owed', gate:'AUTO',
    tasks:['typesafe commands codegen','build integration','owner-gated MCP debug','self-hosted signed updates'], keys:['typesafe','codegen','build bridge','mcp debug','update server','graphql ipc'] },
  { id:'desktopguard', name:'Vision Desktop Guard', face:'scopeguard', role:'Capability allowlist · shell/external/secrets refused', lane:'desktopplugins', status:'WIRED', gate:'REFUSE-TIER',
    tasks:['capability allowlist default deny','refuse arbitrary shell','refuse external opener','biometric human unlock','permission checks'], keys:['capability','allowlist','biometric','permissions','refuse shell'] },
  { id:'asi', name:'Anthony ASI', face:'asi', role:'Big three · reports to Visio, 99 tools', lane:'asi', status:'WIRED · deploy owed', gate:'AUTO',
    tasks:['agent chat + tools','live TV + feed','connectors 125','reports to Visio'], keys:['asi','feed','tv'] },
  { id:'anthony', name:'Anthony Uncensored', face:'anthony', role:'Big three · reports to Visio, 15 tools', lane:'anthony', status:'WIRED · deploy owed', gate:'AUTO',
    tasks:['uncensored agent chat','tools + connectors','reports to Visio'], keys:['anthony uncensored','uncensored chat'] },
  { id:'freechat', name:'FreeChat Uncensored', face:'freechat', role:'Big three · reports to Visio, 15 tools', lane:'freechat', status:'WIRED · deploy owed', gate:'AUTO',
    tasks:['free agent chat','tools + connectors','reports to Visio'], keys:['freechat','free chat'] },
  { id:'claw', name:'Vision Claw', face:'claw', role:'Top agent · gateway, channels, agents, tools, skills, plugins — wired to everything in unison', lane:'claw', status:'WIRED · channel + tower seat owed', gate:'CONFIRM',
    tasks:['gateway control plane every chat','multi-agent bindings + sessions','tool policy + sandbox exec','skills + plugins vetting','device nodes voice + canvas','cron heartbeat automations','model failover own-host first','pair unknown senders first'], keys:['claw','vision claw','gateway','channel','whatsapp','telegram','discord','slack','imessage','message me','text me','chat app','pairing','node','subagent','heartbeat','bindings','meet me in'] },  { id:'clawforge', name:'Vision Claw Forge', face:'clawforge', role:'Under Vision Claw · coding trust stack: interrogate, plan, proven review, evidence ship', lane:'clawforge', status:'WIRED', gate:'CONFIRM',
    tasks:['idea interrogation + design doc','auto plan + product/architecture/design reviews','code review proof (fix only proven bugs)','ship evidence PR + undo','destructive command guard + freeze lane','QA test audit + honest benchmarks','captain crew parallel agents','skill forge vet-first'], keys:['claw forge','code review','review code','ship','pull request','open pr','destructive','command guard','freeze','autoplan','benchmark','qa','test audit','design doc','office hours','merge queue','canary'] },
  { id:'clawnano', name:'Vision Claw Nano', face:'clawnano', role:'Lightweight container lane under Vision Claw · own container per agent, skills-over-features, token-free', lane:'clawnano', status:'WIRED · tower seat owed', gate:'CONFIRM',
    tasks:['own container per agent, explicit mounts only','channel + provider skills on demand','credential vault, keys never in container','per-agent workspace + memory','scheduled tasks with script gates','stamp teammates from templates'], keys:['nano','lightweight agent','container agent','isolated agent','small agent','own container','stamp teammate','channel skill'] },
  { id:'aegis', name:'Vision Aegis', face:'aegis', role:'Authorized-only security checks · scope record or refused, detect + fix', lane:'aegis', status:'WIRED · tower seat owed', gate:'ANTHONY_TAP',
    tasks:['passive subdomain + surface map','host probe + crawl in scope','proxy + template vuln checks','fuzz + injection detect-only','findings + fix guidance to owner','bounty engagement egress-locked','alert triage ranked proof','second-model review + report pack','proof video storyboard redacted','fix retest + weekly watch','submission held Anthony tap'], keys:['aegis','security scan','vuln scan','pentest','security testing','subdomain','attack surface','sql injection','fuzz','proxy scan','crawl site','host probe','bounty','bug bounty','pentest framework','engagement','triage alerts','proof pack','proof video','fix retest','weekly watch','bounty chain'] },
  { id:'evolve', name:'Visio Evolve', face:'evolve', role:'Self-improving agent · closed learning loop, skill crystallization, session recall', lane:'evolve', status:'WIRED · DB + tower seat owed', gate:'CONFIRM',
    tasks:['closed learning loop every task','curated memory + nudges','skill creation + self-improve test-gated','full-text session recall','subagents + tool scripts','natural-language automations','model switch token-free first','trajectory lab for our models'], keys:['evolve','self improving','self-improving','learning loop','skill creation','create skill','session recall','recall conversation','user model','trajectory','grows with me','learn from this'] },
  { id:'oversight', name:'Vision Oversight', face:'selena', role:'Muses oversee only · Vision teams/systems/towers execute · every tower inventoried $0', lane:'team', status:'WIRED · tower seats owed', gate:'AUTO',
    tasks:['route every task to a Vision system + tower','assign an overseer watch/correct/fix/verify','towers + servers inventory honest seat state','tap in free server lanes, paid refused','stalled lane reroute + receipts'], keys:['oversight','oversee','route task','towers inventory','servers','who watches','keep smooth','tap in'] },
  { id:'selena', name:'Selena', face:'selena', role:'Manager / oversight · team lanes + receipts', lane:'team', status:'WIRED', gate:'AUTO',
    tasks:['coordinate team','push lanes','status + receipts','hourly self-test'], keys:['team','selena','coordinate','lanes','status report'] },
];

function allSystems() { return SYSTEMS.concat(intake); }
function assign(order) {
  const t = String(order || '').toLowerCase();
  const scored = allSystems().filter(s => s.id !== 'visio')
    .map(s => ({ s, n: s.keys.reduce((n, k) => n + (t.includes(k) ? 2 + Math.min(k.length, 12) / 12 : 0), 0)
      + (new RegExp('\\b' + s.id + '\\b').test(t) ? 3 : 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const money = /\b(buy|sell|pay|send money|transfer|withdraw|sign|seed|password|secret|start mining)\b/.test(t);
  const picked = scored.length ? scored.slice(0, 3).map(x => x.s) : [SYSTEMS.find(s => s.id === 'taskcomputer')];
  return { picked, gate: money ? 'ANTHONY_TAP' : 'AUTO', money };
}
function dispatch(order) {
  const { picked, gate } = assign(order);
  const r = { id: rid('ord'), at: new Date().toISOString(), order: String(order || '').slice(0, 240),
    from: 'visio', to: picked.map(s => s.id), faces: picked.map(s => s.face), gate,
    state: gate === 'ANTHONY_TAP' ? 'HELD_FOR_ANTHONY_TAP' : 'QUEUED_UNISON', durable: false };
  receipt('dispatch', r.order + ' -> ' + r.to.join('+') + ' [' + r.state + ']');
  return r;
}
// Intake: Anthony finds a new bad-ass system -> register ours-first.
// Outside name is NEVER stored for frontend; caller passes OUR name.
function register(input) {
  const name = String((input && input.name) || '').trim().slice(0, 60);
  if (!name) return { ok: false, error: 'ours name required — outside names never go frontend' };
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  if (allSystems().some(s => s.id === id)) return { ok: false, error: 'already registered: ' + id };
  const tasks = (Array.isArray(input.tasks) ? input.tasks : String(input.tasks || '').split(','))
    .map(x => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 8);
  const sys = { id, name, face: 'visio', face_pending: true,
    role: String(input.role || 'New system · wiring in unison').slice(0, 120),
    tasks: tasks.length ? tasks : ['take tasks in unison'],
    lane: id, status: 'REGISTERED · face + wiring owed', gate: 'AUTO',
    keys: [id.replace(/-/g, ' ')].concat(tasks.map(t => t.toLowerCase())) };
  intake.push(sys);
  receipt('intake', name + ' registered, face+wiring owed');
  return { ok: true, system: sys, durable: false };
}

async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') {
    const all = allSystems();
    return res.status(200).json({ ok: true, registry: 'systems', systems: all.length,
      faces: all.filter(s => !s.face_pending).length, face_pending: all.filter(s => s.face_pending).length,
      wired: all.filter(s => /^WIRED/.test(s.status)).length,
      seat_owed: all.filter(s => /owed|REGISTERED/.test(s.status)).length,
      tasks: all.reduce((n, s) => n + s.tasks.length, 0),
      receipts: receipts.length, durable: false,
      rule: 'every system Anthony finds: ours name + face + tasks + unison lane, attribution backend/legal only' });
  }
  if (action === 'list') return res.status(200).json({ ok: true, systems: allSystems(), durable: false });
  if (action === 'dispatch') {
    const order = u.searchParams.get('order') || '';
    if (!order.trim()) return res.status(400).json({ ok: false, error: 'order required' });
    const r = dispatch(order);
    return res.status(200).json({ ok: true, id: r.id, state: r.state, gate: r.gate,
      assigned: r.to, faces: r.faces,
      receipt: 'Visio -> ' + r.to.map(id => (allSystems().find(s => s.id === id) || {}).name || id).join(' + ') +
        ' [' + r.state + ']' });
  }
  if (action === 'intake') {
    const r = register({ name: u.searchParams.get('name'), role: u.searchParams.get('role'),
      tasks: u.searchParams.get('tasks') || '' });
    return res.status(r.ok ? 200 : 400).json(r);
  }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'list', 'dispatch', 'intake', 'receipts'] });
}
module.exports = { handler, SYSTEMS, assign, dispatch, register, allSystems };
