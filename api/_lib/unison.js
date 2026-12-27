// Vision AGENT FACES + UNISON roster — Anthony 2026-12-26 21:51 CST.
// "all these agents need faces... renamed on the frontend and wired across
// and bridged and connected unison to all be used by vision and take orders
// and more and help and take on tasks"
// Open-source tech Anthony supplied is renamed ours-only in frontend; source
// attribution lives in THIRD-PARTY-NOTICES.md backend/legal only, never
// rendered. Faces generated 2026-12-26 (Muse image model target render,
// Anthony palette) — free-lane regeneration seat still owed, labeled honest.
// Visio orders -> keyword router assigns agent(s) -> receipt. Money/secrets/
// public = Anthony tap. In-memory receipts durable:false until DB seat.
'use strict';
const { requireOwner } = require('./owner');
let seq=0; const rid=p=>p+'_'+(++seq).toString(36)+Date.now().toString(36);
const receipts=[];
const ROSTER=[
 {id:'visio',name:'Visio',face:'orb',role:'Orb agent · main handler · takes every order first',lane:'command',status:'WIRED',keys:['vision','visio','order','help','task','everything']},
 {id:'omnipresent',name:'Visio Omnipresent',face:'omnipresent',role:'Everywhere sentry · voice, pilot, gates, STOP switch',lane:'omnipresent',status:'WIRED · clone seat owed',keys:['omnipresent','everywhere','pilot','voice','phone','pc','sentinel','watch']},
 {id:'taskcomputer',name:'Visio Task Computer',face:'taskcomputer',role:'Research, slides, design mark, websites, automations',lane:'taskcomputer',status:'WIRED',keys:['research','slides','website','design','report','automation','build site','deck']},
 {id:'memory',name:'Vision Memory Engine',face:'memory',role:'Second brain · search, index, briefings, recall',lane:'secondbrain',status:'WIRED · headless seat owed',keys:['memory','remember','search notes','index','briefing','recall','brain']},
 {id:'offline',name:'Visio Offline Engine',face:'offline',role:'Local models on your towers · private, no account',lane:'localengine',status:'WIRED · tower seat owed',keys:['offline','local model','private','tower model','on device']},
 {id:'pilot',name:'Visio Pilot',face:'pilot',role:'Grouped computer-use · clicks, keys, SSH machines',lane:'agenttech',status:'WIRED',keys:['click','browser task','computer','ssh','machine','type','form']},
 {id:'scopeguard',name:'Visio Scope Guard',face:'scopeguard',role:'Permission scope · refuses out-of-scope, money, secrets',lane:'agenttech',status:'WIRED',keys:['permission','scope','guard','approve','safety','refuse']},
 {id:'sniper',name:'Ledger Sniper',face:'sniper',role:'Memecoin scout · rug-check, paper trades only',lane:'trading',status:'WIRED · paper only',keys:['memecoin','snipe','rug','pump','coin scan','token']},
 {id:'studio',name:'Studio Engine',face:'studio',role:'Image/video generation · correct + inject in front of you',lane:'studio',status:'WIRED · GPU seat owed',keys:['image','video','generate','edit photo','render','studio','poster']},
 {id:'forge',name:'Forge',face:'forge',role:'Code + models · builds, fixes, deploys',lane:'code',status:'WIRED',keys:['code','bug','fix','deploy','repo','build app','script']},
 {id:'ledger',name:'Ledger',face:'ledger',role:'Trading analyst · charts, guardian, paper journal',lane:'trading',status:'WIRED · executor locked',keys:['trade','chart','stock','crypto','price','portfolio','market']},
 {id:'asi',name:'Anthony ASI',face:'asi',role:'Big three · reports to Visio, 99 tools',lane:'asi',status:'WIRED · deploy owed',keys:['asi','big three','feed','tv']},
 {id:'selena',name:'Selena',face:'selena',role:'Manager / oversight · team lanes + receipts',lane:'team',status:'WIRED',keys:['team','selena','coordinate','status report','lanes']},
];
function assign(order){
  const t=String(order||'').toLowerCase();
  const hits=ROSTER.filter(a=>a.id!=='visio'&&a.keys.some(k=>t.includes(k)));
  const money=/\b(buy|sell|pay|send money|transfer|withdraw|sign|seed|password|secret)\b/.test(t);
  const picked=hits.length?hits.slice(0,3):[ROSTER.find(a=>a.id==='taskcomputer')];
  return {picked,gate:money?'ANTHONY_TAP':'AUTO',money};
}
function dispatch(order){
  const {picked,gate}=assign(order);
  const r={id:rid('ord'),at:new Date().toISOString(),order:String(order||'').slice(0,240),
    from:'visio',to:picked.map(a=>a.id),gate,
    state:gate==='ANTHONY_TAP'?'HELD_FOR_ANTHONY_TAP':'QUEUED_UNISON',
    receipt:'Visio -> '+picked.map(a=>a.name).join(' + ')+' · '+(gate==='ANTHONY_TAP'?'held, your tap signs':'queued, working in unison'),
    durable:false};
  receipts.unshift(r); if(receipts.length>60)receipts.pop();
  return r;
}
function handler(req,res){
  if(!requireOwner(req,res))return;
  const u=new URL(req.url,'https://vision.anthonyasi.com');
  const action=u.searchParams.get('action')||'health';
  if(action==='roster')return res.status(200).json({ok:true,agents:ROSTER.map(({keys,...a})=>a),count:ROSTER.length,faces:ROSTER.length,unison:true});
  if(action==='dispatch'){
    const order=u.searchParams.get('order')||'';
    if(!order)return res.status(400).json({ok:false,error:'order required'});
    return res.status(200).json({ok:true,...dispatch(order)});
  }
  if(action==='receipts')return res.status(200).json({ok:true,receipts,durable:false});
  if(action==='help')return res.status(200).json({ok:true,help:'Say or type: Visio, [order]. Visio assigns the right face(s), they work in unison, receipt returns here. Money/secrets/public held for Anthony tap.',examples:['Visio, research memecoins and make a poster','Visio, fix the login bug and deploy','Visio, remember this and brief me tomorrow']});
  return res.status(200).json({ok:true,unison:true,agents:ROSTER.length,faces:ROSTER.length,
    wired:ROSTER.filter(a=>a.status.startsWith('WIRED')).length,
    seat_owed:ROSTER.filter(a=>a.status.includes('seat owed')||a.status.includes('deploy owed')).length,
    receipts:receipts.length,durable:false,
    note:'Faces generated render, free-lane regeneration seat owed. Orders queue in unison; money/secrets Anthony tap.'});
}
module.exports={handler,ROSTER,dispatch,assign};
