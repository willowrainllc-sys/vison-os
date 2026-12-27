// Vision FEED-TECH wiring (2026-12-26 21:27 CST). Anthony feed screenshots:
// Hermes Agent v1.1 computer-use + SSH machines, Agent-Venus 35B Apache 113.7GB,
// ComfyUI v0.50.0, Meme Sniper paper-default. Legit tech only, architecture
// mapped into Vision systems, NO huge download, no code copied, honest seats.
// Owner-gated, merged /api/status?feedtech=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq=0; const rid=p=>p+'_'+(++seq).toString(36)+Date.now().toString(36);
const receipts=[]; const machines=new Map(); const approvals=new Map(); const paperJournal=[];
function receipt(kind,detail){const r={id:rid('rcpt'),kind,detail:String(detail||'').slice(0,200),at:new Date().toISOString()};receipts.unshift(r);if(receipts.length>100)receipts.pop();return r;}

/* ---------- 1. HERMES v1.1: grouped computer-use + SSH machines ---------- */
// Hermes: plan up to 16 clicks/keystrokes, check each control before pressing,
// wait for named control, follow dialogs, return to original window.
// Vision better: same planner + Visio guardian tiers (auto/confirm/Anthony-tap/
// refuse), nothing-external browser, receipts per step, STOP/resume.
const MAX_GROUP=16;
const DANGER=/password|otp|seed|private.?key|bank|wire|send money|delete account|factory reset/i;
const CONFIRM=/send|post|publish|buy|pay|delete|submit|sign/i;
function planRun(goal,steps){
  const list=(Array.isArray(steps)&&steps.length?steps:[{action:'observe',target:'screen'}]).slice(0,MAX_GROUP);
  const planned=list.map((s,i)=>{
    const text=String(s.action||'')+' '+String(s.target||'');
    const tier=DANGER.test(text)?'refuse':CONFIRM.test(text)?'anthony_tap':'auto';
    return {n:i+1,action:String(s.action||'click'),target:String(s.target||''),
      verify_before_press:true,wait_for:String(s.wait_for||s.target||'control visible'),
      tier,status:tier==='refuse'?'refused':tier==='anthony_tap'?'awaiting_anthony':'queued'};
  });
  return {goal:String(goal||''),group_size:planned.length,max_group:MAX_GROUP,
    truncated:Array.isArray(steps)&&steps.length>MAX_GROUP,
    steps:planned,return_to_window:true,follow_dialogs:true,
    note:'Grouped run planned; execution seat = Browser Pilot / Lenovo Pilot gateway, receipts per step'};
}
// hermes machines add NAME user@host -> Vision machine registry. Host stored as
// label only in receipts; agent access OFF by default for pre-existing SSH,
// explicit allow per machine; remote first-touch = approval card (Anthony tap).
function addMachine(name,hostLabel,opts){
  opts=opts||{};
  const m={id:rid('mach'),name:String(name||'machine').slice(0,40),
    host_label:String(hostLabel||'').replace(/[^a-zA-Z0-9@._-]/g,'').slice(0,80),
    agent_allowed:opts.agent===true&&opts.no_agent!==true,
    first_touch_approved:false,seat:'ssh gateway env owed (VISION_SSH_GATEWAY_URL), never raw keys in chat',
    at:new Date().toISOString()};
  machines.set(m.id,m); return m;
}
function requestFirstTouch(machineId,agent){
  const m=machines.get(machineId); if(!m)return null;
  if(m.first_touch_approved&&m.agent_allowed)return {allowed:true,machine:m.name};
  const a={id:rid('appr'),machine:m.name,agent:String(agent||'visio'),status:'awaiting_anthony_tap',at:new Date().toISOString()};
  approvals.set(a.id,a); return {allowed:false,approval:a,note:'Nothing runs until Anthony allows — per-agent card, saved decision'};
}

/* ---------- 2. AGENT-VENUS 35B: scope brain, NO 113.7GB download ---------- */
// inclusionAI/Agent-Venus-35BA3B Apache-2.0, 35B total/3B active, BF16 disk
// 113.7GB (56.8B stored params), no first-party hosted API, benchmarks vendor
// self-reported. 125B sibling = Qwen Community License, NOT Apache — avoided.
// Vision: register as future brain lane + steal the permission-scope discipline
// now (scope guard below runs on own 9B/OpenRouter-free today). Quant path:
// community MXFP4 ~23.63GiB GPU / 42.7GiB disk still needs 24GB+ GPU seat owed.
const VENUS={model:'inclusionAI/Agent-Venus-35BA3B',license:'Apache-2.0',params:'35B total / 3B active (56.8B stored)',
  disk_gb:113.7,downloaded:false,hosted_api:false,benchmarks:'vendor self-reported, not reproduced',
  quant_path:'MXFP4 community build ~23.63GiB GPU / 42.7GiB disk — 24GB+ GPU seat owed, not downloaded',
  sibling_125b:'Qwen Community License 1.0 — not Apache, avoided',
  trust_remote_code:'review repo code before any --trust-remote-code, never blind',
  vision_lane:'brains registry seat_owed; scope-guard discipline wired now on own lanes'};
function scopeGuard(action,scope){
  scope=scope||{}; const allowed=Array.isArray(scope.allow)?scope.allow:[];
  const a=String(action||'').toLowerCase();
  if(DANGER.test(a))return {verdict:'refuse',why:'secrets/money/destructive always refused'};
  if(allowed.length&&!allowed.some(x=>a.includes(String(x).toLowerCase())))
    return {verdict:'out_of_scope',why:'action outside granted scope: '+allowed.join(', ')};
  if(CONFIRM.test(a))return {verdict:'anthony_tap',why:'send/post/buy/delete/sign needs Anthony'};
  return {verdict:'allow',why:'inside permission scope'};
}

/* ---------- 3. COMFYUI v0.50.0: /api prefix + tokenizers ---------- */
// v0.50.0 (2026-12-23): transformers removed, tokenizers direct; API routes
// without /api prefix warn once, removal no earlier than ~6 months.
// Exceptions: /ws stays unprefixed, /internal/* no twin, custom-node routes.
function comfyRoute(path){
  const p='/'+String(path||'').replace(/^\/+/,'');
  if(p.startsWith('/api/'))return {route:p,changed:false};
  if(p==='/ws'||p.startsWith('/ws?')||p.startsWith('/internal/'))
    return {route:p,changed:false,exception:'ws/internal never prefixed'};
  return {route:'/api'+p,changed:true,note:'v0.50 deprecation: unprefixed warns once, use /api'};
}
const COMFY_V050={version:'0.50.0',released:'2026-12-23',
  changes:['transformers removed -> tokenizers direct (custom nodes importing transformers must ship own dep)',
    'API routes without /api prefix warn once; migrate now, removal >=6 months out',
    'ForecastCache step-skipping node','Kandinsky ImageSR 2.0 one-step upscaler',
    'Muse-Glimmer text model support','Chat nodes experimental'],
  vision:'Studio gateway routes via comfyRoute(); GPU/checkpoint seat still owed, free-gen router primary'};

/* ---------- 4. MEME SNIPER: paper-default, guardian, own brain ---------- */
// Feed: scans new Solana launches, rug-checks, suggests buy/sell, paper trades
// default not live signing, brain any OpenAI-compatible or local Ollama.
// Vision better: Ledger guardian scoring + paper journal + Anthony signs live.
function sniperScore(c){
  c=c||{}; let s=50; const flags=[];
  const liq=+c.liquidity_usd||0, top10=+c.top10_pct||0, ageH=+c.age_hours||0, vol=+c.volume_24h||0;
  if(liq>=100000)s+=15; else if(liq<20000){s-=20;flags.push('thin liquidity');}
  if(top10>50){s-=18;flags.push('top-10 concentration '+top10+'%');} else if(top10&&top10<30)s+=10;
  if(ageH&&ageH<1){s-=10;flags.push('under 1h old');}
  if(vol&&liq&&vol/liq>8){s-=12;flags.push('wash-volume smell');}
  if(c.mint_revoked)s+=8; else flags.push('mint not proven revoked');
  if(c.freeze_revoked)s+=7; else flags.push('freeze not proven revoked');
  s=Math.max(0,Math.min(100,s));
  return {symbol:String(c.symbol||'?'),score:s,flags,
    verdict:s>=65?'PAPER WATCH':s>=45?'PAPER ONLY — weak':'BLOCK',
    mode:'paper',live_signing:'refused here — Anthony signs in wallet after guardian, executor locked'};
}
function paperTrade(c,usd){
  const sc=sniperScore(c);
  const t={id:rid('paper'),symbol:sc.symbol,usd:Math.min(+usd||25,100),score:sc.score,
    verdict:sc.verdict,flags:sc.flags,mode:'paper',at:new Date().toISOString()};
  paperJournal.unshift(t); if(paperJournal.length>100)paperJournal.pop();
  return t;
}

const MATRIX=[
 {feed:'Hermes grouped computer-use (16 steps, verify, wait)',vision:'Visio grouped planner + guardian tiers + receipts + STOP',status:'wired',beat:'Refuse/tap tiers Hermes lacks, nothing-external browser'},
 {feed:'hermes machines add SSH by name',vision:'Machine registry, agent OFF default, first-touch Anthony card',status:'wired',beat:'Per-agent approval + towers mesh, seat gateway owed labeled'},
 {feed:'Agent-Venus 35B Apache 113.7GB scope agent',vision:'Brains registry seat-owed + scope guard live on own lanes',status:'seat_owed',beat:'No 113GB download, no GPU bill; discipline now, weights when GPU seats'},
 {feed:'ComfyUI v0.50 tokenizers + /api prefix',vision:'comfyRoute() mapper + Studio gateway, free-gen primary',status:'wired',beat:'Migrated before removal, ws/internal exceptions handled'},
 {feed:'Meme Sniper paper-default rug scan',vision:'Ledger guardian score + paper journal, live = Anthony signs',status:'wired',beat:'Own 9B/OpenRouter-free brain, executor locked, journal receipts'},
];

async function handler(req,res){
  const u=new URL(req.url,'https://vision.anthonyasi.com');
  const action=u.searchParams.get('action')||'health';
  if(!requireOwner(req,res))return;
  let body={}; if(req.method==='POST'){try{body=typeof req.body==='object'&&req.body?req.body:JSON.parse(await new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>r(d||'{}'))}))}catch(e){body={}}}
  if(action==='health')return res.status(200).json({ok:true,feedtech:true,features:MATRIX.length,
    wired:MATRIX.filter(m=>m.status==='wired').length,seat_owed:MATRIX.filter(m=>m.status==='seat_owed').length,
    venus_downloaded:false,durable:false,note:'in-memory machines/approvals/paper until DB seat'});
  if(action==='matrix')return res.status(200).json({ok:true,matrix:MATRIX,venus:VENUS,comfy:COMFY_V050});
  if(action==='plan-run')return res.status(200).json({ok:true,run:planRun(body.goal,body.steps),receipt:receipt('plan-run',body.goal)});
  if(action==='machine-add'&&req.method==='POST'){const m=addMachine(body.name,body.host,body);return res.status(200).json({ok:true,machine:m,receipt:receipt('machine-add',m.name)});}
  if(action==='machines')return res.status(200).json({ok:true,machines:[...machines.values()]});
  if(action==='first-touch'){const r=requestFirstTouch(body.machine_id||u.searchParams.get('machine_id'),body.agent);if(!r)return res.status(404).json({ok:false,error:'machine not found'});return res.status(200).json({ok:true,...r,receipt:receipt('first-touch',r.machine||'')});}
  if(action==='scope')return res.status(200).json({ok:true,guard:scopeGuard(body.action||u.searchParams.get('do'),body.scope),venus:VENUS});
  if(action==='comfy-route')return res.status(200).json({ok:true,mapped:comfyRoute(body.path||u.searchParams.get('path')||'/prompt'),comfy:COMFY_V050});
  if(action==='sniper')return res.status(200).json({ok:true,scan:sniperScore(body.coin||body),receipt:receipt('sniper',(body.coin||body).symbol)});
  if(action==='paper'&&req.method==='POST'){const t=paperTrade(body.coin||body,body.usd);return res.status(200).json({ok:true,paper:t,receipt:receipt('paper',t.symbol)});}
  if(action==='paper-journal')return res.status(200).json({ok:true,journal:paperJournal});
  if(action==='receipts')return res.status(200).json({ok:true,receipts});
  return res.status(400).json({ok:false,error:'unknown action',actions:['health','matrix','plan-run','machine-add','machines','first-touch','scope','comfy-route','sniper','paper','paper-journal','receipts']});
}
module.exports={handler,MATRIX,VENUS,COMFY_V050,planRun,addMachine,requestFirstTouch,scopeGuard,comfyRoute,sniperScore,paperTrade};
