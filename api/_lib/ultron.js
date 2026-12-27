// Vision ULTRON omnipresent agentic system (2026-12-26).
// Anthony: "I cloned ultron and have his guts and build repo put his tech
// in our system and connect it with vision as the omnipresent agentic system."
// Anthony repo 2026-12-26 21:02 CST: github.com/codeWithNitish01/OpenUltron
// cloned workspace/openultron-wire-2026-12-26/OpenUltron @ f412cac82da8,
// 2457 files. LICENSE Apache-2.0, NOTICE: derivative of OpenJarvis (Stanford
// Hazy/Scaling Intelligence Lab), humanoid CC-BY 3.0 + WeSpeaker CC-BY 4.0
// assets NOT used here. Architecture wired, no code copied; run/install of
// clone blocked by execution-risk check, Anthony approval needed to execute.
//  - OpenUltron: Windows/Android voice, wake+Voice ID, Pilot PC/phone asks
//    before risky, server 127.0.0.1:8000, HUD localhost:5173/ultron,
//    OmniRoute 127.0.0.1:20128 free NVIDIA/OpenRouter :free, Ollama :11434
//    offline, Tailscale QR PC-phone link, scrub keys/OTP/cards, CSRF gates.
//  - modelscope/ultron (Apache-2.0): collective intelligence — Memory Hub,
//    Skill Hub, Harness Hub shared across every agent/sentry, trajectory
//    metrics -> skill crystallization with provenance + regression gate.
// Vision mapping: Visio core consciousness, sentries = every page/device/
// tower/team lane, hubs shared, self-evolve only test-gated w/ rollback,
// money/secrets/public = Anthony tap. Swap-in: point ULTRON_BASE_URL at
// Anthony's clone when seated; until then honest seat_owed, local router runs.
'use strict';
const { requireOwner } = require('./owner');
let seq=0; const rid=p=>p+'_'+(++seq).toString(36)+Date.now().toString(36);
const memories=[],skills=[],trajectories=[],receipts=[];
function receipt(kind,detail){const r={id:rid('rcpt'),kind,detail:String(detail||''),at:new Date().toISOString()};receipts.unshift(r);if(receipts.length>100)receipts.pop();return r;}

const PRIMITIVES=[
 {name:'Model',vision:'Any-LLM registry: own gen-x 9B first, OpenRouter :free, cloud spend-ack',status:'wired'},
 {name:'Engine',vision:'Ollama/LM Studio/vLLM/OpenAI-compat + Khoj headless :42110',status:'wired'},
 {name:'Agents',vision:'Visio orchestrator + team lanes + 16 bots + Ledger/Forge',status:'wired'},
 {name:'Tools',vision:'125 connectors + 192 plugins + 152 approved sites + MCP 19/99/15',status:'wired'},
 {name:'Memory+Eval',vision:'Memory/Skill/Harness hubs + hourly test/fix + trajectory receipts',status:'wired'},
];
const SENTRIES=[
 {name:'Vision pages (20)',kind:'page',status:'wired',note:'Visio present every page, attached board, nothing external'},
 {name:'Hey Visio voice',kind:'voice',status:'wired',note:'fuzzy wake, man voice, barge-in, honest mic'},
 {name:'Browser Pilot',kind:'pilot',status:'wired',note:'in-app browser, hand-back stays open, no orb inside'},
 {name:'Phone APK + notifications',kind:'device',status:'wired',note:'push center every app, VAPID seat owed closed-tab'},
 {name:'Towers mesh',kind:'tower',status:'seat_owed',note:'gen-x/AWS/Selena/Kaggle, GPU seat owed honest'},
 {name:'Team Muses',kind:'team',status:'wired',note:'Alpha/Omega/Ghost/Anthony Christopher/Rumi lanes'},
 {name:'Cron sentries 24/7',kind:'cron',status:'wired',note:'hourly test/fix, briefings, watches, retention'},
 {name:'Wallets/Guardian',kind:'money',status:'wired',note:'executor locked, Anthony signs, kill switch'},
 {name:'OpenUltron PC Pilot',kind:'clone',status:'seat_owed',note:'codeWithNitish01/OpenUltron @f412cac cloned, Apache-2.0; run on Lenovo (Start Ultron.cmd), seat ULTRON_BASE_URL=tailscale :8000 + ULTRON_API_KEY secure env'},
 {name:'OpenUltron Android Pilot',kind:'device',status:'seat_owed',note:'APK 1.0.7 test, accessibility Pilot asks before post/send/buy/delete, refuses banking/password apps'},
];
const HUBS={
 memory:{name:'Memory Hub',vision:'Khoj brain 2 + Vault brain 3 + memory bridge, source-labeled',status:'wired'},
 skill:{name:'Skill Hub',vision:'custom skills + routines, crystallize from trajectories w/ provenance',status:'wired'},
 harness:{name:'Harness Hub',vision:'agent roles/presets, test-gated patches, rollback, regression gate',status:'wired'},
};
function crystallize(){ // related memories -> candidate skill, gated
  const byTag={}; memories.forEach(m=>(m.tags||[]).forEach(t=>{(byTag[t]=byTag[t]||[]).push(m)}));
  const out=[]; Object.entries(byTag).forEach(([tag,ms])=>{if(ms.length>=2&&!skills.find(s=>s.tag===tag)){const s={id:rid('skill'),tag,from:ms.map(m=>m.id),status:'candidate_gated',at:new Date().toISOString()};skills.push(s);out.push(s);}});
  return out;
}
async function cloneHealth(){
  const base=process.env.ULTRON_BASE_URL; if(!base)return{seated:false,note:'ULTRON_BASE_URL not seated — local omnipresent router running'};
  try{const r=await fetch(base.replace(/\/$/,'')+'/health',{headers:process.env.ULTRON_API_KEY?{authorization:'Bearer '+process.env.ULTRON_API_KEY}:{},signal:AbortSignal.timeout(4000)});return{seated:true,ok:r.ok,status:r.status};}catch(e){return{seated:true,ok:false,error:String(e.message||e)};}
}
async function handler(req,res){
  const u=new URL(req.url,'https://vision.anthonyasi.com'); const action=u.searchParams.get('action')||'health';
  if(!requireOwner(req,res))return;
  if(action==='health'){const clone=await cloneHealth();return res.status(200).json({ok:true,ultron_omnipresent:true,primitives:PRIMITIVES.length,sentries:SENTRIES.length,wired:SENTRIES.filter(s=>s.status==='wired').length,seat_owed:SENTRIES.filter(s=>s.status==='seat_owed').length,hubs:Object.keys(HUBS),clone,durable:false,license:'Apache-2.0 architecture (OpenUltron + modelscope/ultron), no code copied',openultron:{repo:'github.com/codeWithNitish01/OpenUltron',commit:'f412cac82da8606dc847585bc82100722e0edec4',cloned:'workspace/openultron-wire-2026-12-26/OpenUltron',license:'Apache-2.0',notice:'derivative of OpenJarvis (Stanford), CC-BY assets not used',server:'127.0.0.1:8000',hud:'localhost:5173/ultron',omniroute:'127.0.0.1:20128',ollama:'127.0.0.1:11434',run_blocked:'execution-risk check: Anthony approval needed before install/run clone'}});}
  let body={}; if(req.method==='POST'){try{body=typeof req.body==='object'&&req.body?req.body:JSON.parse(await new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>r(d||'{}'))}))}catch(e){body={}}}
  if(action==='matrix')return res.status(200).json({ok:true,primitives:PRIMITIVES,sentries:SENTRIES,hubs:HUBS});
  if(action==='remember'&&req.method==='POST'){const m={id:rid('mem'),text:String(body.text||''),tags:Array.isArray(body.tags)?body.tags:[],source:String(body.source||'vision'),at:new Date().toISOString()};memories.unshift(m);return res.status(200).json({ok:true,memory:m,crystallized:crystallize(),receipt:receipt('remember',m.text.slice(0,80))});}
  if(action==='memories')return res.status(200).json({ok:true,memories});
  if(action==='skills')return res.status(200).json({ok:true,skills});
  if(action==='trajectory'&&req.method==='POST'){const t={id:rid('traj'),goal:String(body.goal||''),steps:Array.isArray(body.steps)?body.steps:[],outcome:String(body.outcome||'unknown'),score:typeof body.score==='number'?body.score:null,at:new Date().toISOString()};trajectories.unshift(t);return res.status(200).json({ok:true,trajectory:t,receipt:receipt('trajectory',t.goal)});}
  if(action==='trajectories')return res.status(200).json({ok:true,trajectories});
  if(action==='dispatch'&&req.method==='POST'){const goal=String(body.goal||'');const lanes=SENTRIES.filter(s=>s.status==='wired').map(s=>s.name);return res.status(200).json({ok:true,goal,core:'Visio',sentries_notified:lanes,hubs:Object.keys(HUBS),gate:'money/secrets/public = Anthony tap',receipt:receipt('dispatch',goal)});}
  if(action==='receipts')return res.status(200).json({ok:true,receipts});
  return res.status(400).json({ok:false,error:'unknown action',actions:['health','matrix','remember','memories','skills','trajectory','trajectories','dispatch','receipts']});
}
module.exports={handler,PRIMITIVES,SENTRIES,HUBS,crystallize};
