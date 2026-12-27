// Vision MANUS-parity, better (2026-12-26). Anthony sent a Manus app link;
// public fetch returned no readable text (JS/auth wall) — no bypass attempted.
// Feature set extracted from Manus public docs (manus.im/docs): Projects,
// Wide Research parallel agents, Slides, Design View, Data Viz, Multimedia,
// Video Editor/Studio, Cloud Browser + Browser Operator, Web dev with managed
// backend/DB/storage/deploy, Skills, Automations (schedule + event triggers),
// MCP connectors, Flex BYOK. Vision maps each to its own wired system and
// beats it where Anthony's stack is stronger (125 connectors, 152 approved
// sites, team lanes, wallets/guardian, Khoj headless brain, own-host 9B,
// free generator router, nothing-external in-app, hourly self-test).
// Owner/API-key gated, merged into /api/status?manus=1. Honest seat labels.
'use strict';
const { isOwner, requireOwner } = require('./owner');
let seq = 0;
const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const projects = new Map(), tasks = new Map(), automations = new Map(), receipts = [];
function receipt(kind, detail){const r={id:rid('rcpt'),kind,detail,at:new Date().toISOString()};receipts.unshift(r);if(receipts.length>100)receipts.pop();return r;}

/* Manus feature -> Vision system matrix (honest status) */
const MATRIX = [
 {manus:'Projects (persistent workspace, shared instructions/files)',vision:'Vision Projects + Second Brain/Khoj index + memory bridge',status:'wired',beat:'Khoj headless + Vault + team memory, not one vendor silo'},
 {manus:'Wide Research (parallel multi-agent)',vision:'Team lanes Alpha/Omega/Ghost/Anthony Christopher + Visio fan-out',status:'wired',beat:'Named team + receipts per lane, hourly self-test'},
 {manus:'Slides from a brief',vision:'Studio templates/presets + generator router',status:'wired',beat:'Free Z-Image/Qwen/FLUX lanes, Anthony palette standard'},
 {manus:'Design View granular edit',vision:'Visio generator app: select/correct/inject in front of user',status:'wired',beat:'Bottom agent chat + upload image/video/text'},
 {manus:'Data analysis & visualization',vision:'Trading terminal + Metrics + News Live',status:'wired',beat:'Live market data, Ledger guardian, paper journal'},
 {manus:'Multimedia image/video/voice',vision:'Free-gen router + Studio timeline + Hey Visio man voice',status:'wired',beat:'Quality-first free lanes, keys seat owed labeled'},
 {manus:'Video Editor multi-track',vision:'Vision Studio V2-V1-A1-A2-CC split/trim/mixer/captions',status:'wired',beat:'Publish gate exact approval, retention auto-clear'},
 {manus:'Cloud Browser / Browser Operator',vision:'Vision Browser in-app, hand-back, 152 approved sites AUTO',status:'wired',beat:'Nothing goes external, no orb in browser, guardian'},
 {manus:'Web dev + managed backend/DB/storage/deploy',vision:'Obsidian/Vercel legit domains + Supabase + MCP 19/99/15',status:'wired',beat:'Anthony owns domains/repos, no credit burn'},
 {manus:'Skills',vision:'Custom skills + agent routines + self-heal test-gated patches',status:'wired',beat:'Skills learned from Anthony corrections'},
 {manus:'Automations schedule + event triggers',vision:'Cron fleet: hourly test/fix, briefings, retention, watches',status:'wired',beat:'Event hooks + cron, receipts, owner tap gates'},
 {manus:'MCP connectors (~79)',vision:'125 connectors + 192 plugins + 152 approved sites',status:'wired',beat:'More connectors, real logos embedded, Allow/Deny'},
 {manus:'Flex BYOK',vision:'Any-LLM registry own Ollama/LM Studio/vLLM/cloud spend-ack',status:'wired',beat:'Own-host 9B first, paid never silent'},
 {manus:'Cloud Computer persistent',vision:'Towers: gen-x Lenovo, AWS, Selena VM, Kaggle/Colab lanes',status:'seat_owed',beat:'Own towers, honest GPU seat owed, no hourly bills'},
 {manus:'Design View Mark tool (select region, precision edit, text edit, mobile press-hold)',vision:'Visio generator select/correct/inject + bottom agent chat upload image/video/text',status:'wired',beat:'Edit in front of user, before-after scan, free lanes, Anthony palette'},
 {manus:'Deployed manus.space site (vendor subdomain, credits)',vision:'Legit owned domains vision.anthonyasi.com + big three, own repos',status:'wired',beat:'Anthony owns domain/deploy, nothing external, no credit burn'},
 {manus:'Desktop Studio own computer',vision:'Lenovo + Tailscale team mesh + mobile APK',status:'seat_owed',beat:'Team mesh renames verified, phone signaling owed'},
];
const TOOLS = ['browser','code','slides','design','data-viz','image','video','voice','research','connectors','wallets','news','trading','studio','brains'];
function planTask(goal){
  const g=String(goal||'').toLowerCase();
  const pick=[]; const add=(t,why)=>{if(!pick.find(p=>p.tool===t))pick.push({tool:t,why})};
  if(/research|compare|find|market|news/.test(g))add('research','Wide Research fan-out team lanes');
  if(/slide|deck|present/.test(g))add('slides','Studio templates + generator visuals');
  if(/design|logo|image|poster|edit/.test(g))add('design','Visio generator select/correct/inject');
  if(/video|reel|clip/.test(g))add('video','Studio timeline + Wan/LTX batch honest queue');
  if(/website|app|build|code|deploy/.test(g))add('code','Repos + legit domains deploy, test-gated');
  if(/data|chart|spreadsheet|analy/.test(g))add('data-viz','Metrics/Trading live data');
  if(/buy|trade|wallet|crypto/.test(g))add('wallets','Guardian + Anthony signs, executor locked');
  if(!pick.length)add('research','Default: plan, search brains+web, deliverable');
  add('brains','Khoj/Vault/memory grounded');
  return {goal:String(goal||''),steps:pick.map((p,i)=>({n:i+1,...p,status:'queued'})),deliverable:'finished file/site/report with receipts, exact approval before publish/spend'};
}
async function handler(req,res){
  const u=new URL(req.url,'https://vision.anthonyasi.com');
  const action=u.searchParams.get('action')||'health';
  if(!requireOwner(req,res))return;
  if(action==='health')return res.status(200).json({ok:true,manus_parity:true,features:MATRIX.length,wired:MATRIX.filter(m=>m.status==='wired').length,seat_owed:MATRIX.filter(m=>m.status==='seat_owed').length,tools:TOOLS,durable:false,note:'in-memory projects/tasks until DB seat'});
  let body={}; if(req.method==='POST'){try{body=typeof req.body==='object'&&req.body?req.body:JSON.parse(await new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>r(d||'{}'))}))}catch(e){body={}}}
  if(action==='kinos')return res.status(200).json({ok:true,kinos:{url:'https://kinos-5wb5zfj8.manus.space',fetch:'JS app, no readable text extracted 2026-12-26 21:16 CST, no bypass',compare:['render depth','Anthony palette vs sample','real logos','mobile fit','floating/stacking','working flow receipts','live legit domain','credits burned'],ours:'Vision Task Computer + Visio generator + Studio, fuller-eye, dark onyx',verdict:'pending Anthony screenshot/export of kinos for visual verdict'}});
  if(action==='matrix')return res.status(200).json({ok:true,matrix:MATRIX});
  if(action==='plan')return res.status(200).json({ok:true,plan:planTask(body.goal||u.searchParams.get('goal')),receipt:receipt('plan',body.goal||'')});
  if(action==='project'&&req.method==='POST'){const p={id:rid('proj'),name:String(body.name||'Untitled'),instructions:String(body.instructions||''),files:Array.isArray(body.files)?body.files:[],at:new Date().toISOString()};projects.set(p.id,p);return res.status(200).json({ok:true,project:p,receipt:receipt('project',p.name)});}
  if(action==='projects')return res.status(200).json({ok:true,projects:[...projects.values()]});
  if(action==='task'&&req.method==='POST'){const t={id:rid('task'),goal:String(body.goal||''),project:body.project||null,plan:planTask(body.goal),status:'queued',at:new Date().toISOString()};tasks.set(t.id,t);return res.status(200).json({ok:true,task:t,receipt:receipt('task',t.goal)});}
  if(action==='tasks')return res.status(200).json({ok:true,tasks:[...tasks.values()]});
  if(action==='automation'&&req.method==='POST'){const a={id:rid('auto'),trigger:String(body.trigger||'schedule'),goal:String(body.goal||''),status:'armed',at:new Date().toISOString()};automations.set(a.id,a);return res.status(200).json({ok:true,automation:a,receipt:receipt('automation',a.trigger)});}
  if(action==='automations')return res.status(200).json({ok:true,automations:[...automations.values()]});
  if(action==='receipts')return res.status(200).json({ok:true,receipts});
  return res.status(400).json({ok:false,error:'unknown action',actions:['health','matrix','plan','project','projects','task','tasks','automation','automations','receipts','kinos']});
}
module.exports={handler,MATRIX,planTask,TOOLS};
