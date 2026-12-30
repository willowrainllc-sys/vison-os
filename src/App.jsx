import React,{useEffect,useMemo,useRef,useState,createContext,useContext} from 'react';
import {createRootRoute,createRoute,createRouter,RouterProvider,Link,useNavigate,useParams,Outlet,createHashHistory} from '@tanstack/react-router';
import {motion,AnimatePresence} from 'framer-motion';
import {PAGES,AGENTS,SYMBOLS,HEADLINES} from './data.js';
import {useMarket,useLocal,speak} from './market.js';
import {Button,Button3DLink,Card,Input,Badge,Switch,Widget,ActionWidget,CandleChart,OrderBook,ExecutionDeck,Guide,AvatarMedallion,Sparkline,StatChip,fmt} from './widgets.jsx';
import {OnyxOverview,OnyxTrading,OnyxBrains,OnyxAgents,OnyxConnectors} from './onyx/OnyxPages.jsx';
import './onyx/onyx.css';

const Ctx=createContext(null);const useV=()=>useContext(Ctx);
const PAGE_WIDGETS={
 'overview':[['Vision Claw','Agent runtime lane','VISION CLAW'],['Forge','Build + ship lane','FORGE'],['Market City','Ledger market','LEDGER'],['Oversight','Towers watch','OVERSIGHT']],
 'all-systems':[['Vision Claw','Agent runtime lane','VISION CLAW'],['Forge','Build + ship lane','FORGE'],['Evolve','Self-improve lane','EVOLVE'],['Aegis','Guardian lane','AEGIS'],['Oversight','Towers watch','OVERSIGHT'],['Market City','Ledger market','LEDGER']],
 'team':[['Founder Desk','Command + briefings','FOUNDER DESK'],['Shared Brain','Team memory sync','SHARED BRAIN'],['Multiplayer','Crew sessions','MULTIPLAYER'],['Orchestration','Elite team routing','ORCHESTRATION']],
 'brains':[['Memory Core','Long-term recall','SHARED BRAIN'],['Training Room','Dataset → trainer','TRAINING ROOM'],['Model Lanes','In-house models','NANO'],['Render Box','Image + video models','RENDER BOX']],
 'infrastructure':[['Gateway Loop','Scoped agent keys','GATEWAY'],['Backend Spine','Queue + event bus','BACKEND SPINE'],['Notifications','Universal log','NOTIFICATIONS'],['Vault','Connector grants','VAULT']],
 'bounty':[['Aegis Sweep','Authorized targets only','AEGIS'],['Bounty Board','Active contracts','BOUNTY'],['Guardian','Scope + rules check','VISION AEGIS'],['Reports','Findings desk','BOUNTY']],
 'location':[['Live Map','Crew + towers','OVERSIGHT'],['Routes','Saved routes','GATEWAY'],['Places','Saved places','VISION BROWSER'],['Alerts','Arrival watch','NOTIFICATIONS']],
 'forever':[['Live Log','Ecosystem stream','NOTIFICATIONS'],['Ledger','Receipts + history','LEDGER'],['Missions','Active missions','ORCHESTRATION'],['Routines','Standing routines','OFFLINE WORKERS']],
 'metrics':[['Engine Health','Live telemetry','BACKEND SPINE'],['Agent Load','Fleet load','OVERSIGHT'],['Market Pulse','Desk metrics','MARKET CITY'],['Diagnostics','Full system check','FORGE']],
 'automation':[['Routines','Standing-by tasks','OFFLINE WORKERS'],['Schedules','Hourly lanes','ORCHESTRATION'],['Triggers','Event bus rules','BACKEND SPINE'],['Approvals','Money asks only','AEGIS']],
 'security':[['Guardian Sweep','Authorized scope','VISION AEGIS'],['Vault Audit','Grants + rotation','VAULT'],['Session Watch','Signed-in devices','AEGIS'],['Threat Log','Alerts desk','BOUNTY']],
 'towers':[['Tower Fleet','Compute nodes','TOWERS'],['GPU Lane','Render + models','RENDER BOX'],['Tailnet','Private mesh','GATEWAY'],['Capacity','RAM / CPU / GPU','OVERSIGHT']],
 'towers-two':[['Tower Fleet Two','Second deck','TOWERS'],['Image Lanes','Free render lanes','RENDER BOX'],['Model Hosts','In-house hosts','NANO'],['Failover','Health routing','BACKEND SPINE']],
 'swarm':[['Swarm Command','Deploy the fleet','VISION CLAW'],['Bot Lanes','Worker bots','OFFLINE WORKERS'],['Missions','Swarm missions','ORCHESTRATION'],['Recall','Bring them home','OVERSIGHT']],
 'control':[['Connector Hub','All services','VAULT'],['Agent Control','Fleet switches','VISIO'],['System Switches','Core systems','BACKEND SPINE'],['Emergency Stop','Halt all lanes','AEGIS']],
 'bot-farm':[['Operators','Avatar operators','COMPANY'],['Deploy Bots','Send workers out','OFFLINE WORKERS'],['Recall Bots','Bring workers back','OVERSIGHT'],['Farm Health','Bot telemetry','BACKEND SPINE']],
};

function Shell(){
  const market=useMarket();const nav=useNavigate();
  const [caption,setCaption]=useState('Vision online. Tell me what to handle.');
  const [voiceOn,setVoiceOn]=useLocal('voice',true);const [cmd,setCmd]=useState(false);const [q,setQ]=useState('');
  const [clockNow,setClockNow]=useState(()=>new Date());useEffect(()=>{const id=setInterval(()=>setClockNow(new Date()),1000);return()=>clearInterval(id)},[]);
  const clock=clockNow.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const [symbol,setSymbol]=useState('SOL');
  const [paper,setPaper]=useLocal('paper',{cash:10000,positions:[]});
  const [log,setLog]=useLocal('log',[]);
  const say=t=>{setCaption(t);speak(t,voiceOn);setLog(l=>[{t,at:new Date().toLocaleTimeString()},...l].slice(0,40))};
  const order=o=>{if(!o.amount||o.amount<=0)return say('Amount first, then I execute.');
    const cost=o.amount*o.price;
    if(o.side==='BUY'&&cost>paper.cash)return say(`Guardian blocked it. Need $${cost.toFixed(2)}, cash is $${paper.cash.toFixed(2)}.`);
    setPaper(p=>({cash:o.side==='BUY'?p.cash-cost:p.cash+cost,positions:[{...o,id:Date.now(),at:new Date().toLocaleTimeString()},...p.positions]}));
    say(`${o.side} ${o.amount} ${o.symbol} at ${fmt(o.symbol,o.price)}. Paper desk filled, guardian approved.`)};
  useEffect(()=>{const h=e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setCmd(c=>!c)}};addEventListener('keydown',h);return()=>removeEventListener('keydown',h)},[]);
  const ctx={...market,say,caption,voiceOn,setVoiceOn,symbol,setSymbol,paper,setPaper,order,log,nav};
  const ticker=[...SYMBOLS,...SYMBOLS].map((s,i)=><span key={i} className="mx-4 font-mono text-xs"><b>{s}</b> <span className="text-[#14e0c8]">{fmt(s,market.prices[s])}</span></span>);
  return <Ctx.Provider value={ctx}><div className="flex flex-col h-screen w-screen overflow-hidden bg-[#050607]">
    <div className="onyx-chrome">
      <div className="onyx-lights"><span className="onyx-light r"/><span className="onyx-light y"/><span className="onyx-light g"/></div>
      <div className="onyx-brand"><div className="orb"/>VISION</div>
      <div className="onyx-status">
        <span className="onyx-tag">🌙 NIGHT · ONYX BLACK</span>
        <span className="onyx-tag live">✦ MARKET CITY ACTIVE</span>
        <span className="onyx-tag hot">GUARDIAN · PAPER ONLY</span>
        <span className="onyx-clock">{clock}</span>
      </div>
    </div>
    <nav className="onyx-tabs">{PAGES.filter(p=>p.group!=='ENTRY').map(p=><Link key={p.id} to="/page/$id" params={{id:p.id}} className="onyx-tab" activeProps={{className:'onyx-tab on'}}>{p.title}</Link>)}</nav>
    <div className="flex flex-1 min-h-0 w-full">
    <aside className="w-[228px] shrink-0 hidden md:flex flex-col m-2 mr-0 rounded-2xl border border-white/10 bg-[#0a0c0f]/95 shadow-[0_24px_60px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.08)] overflow-hidden">
      <div className="px-4 pt-4 pb-1 flex items-center gap-2.5"><div className="orb" style={{width:30,height:30}}/>
          <div className="leading-none"><div className="chrome text-lg font-black tracking-[.22em]">VISION</div>
          <div className="text-[9px] font-bold tracking-[.3em] text-zinc-500 mt-0.5">OPERATING SYSTEM</div></div></div>
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {[['ENTRY',['download','login','age','account-setup','permissions','splash']],['COMMAND',['overview','all-systems','team','studio']],['BRAIN & AGENTS',['brains','bot-farm','agents','infrastructure','bounty','browser','code','connectors']],['WORK',['tasks','trading','memecoin','stores','content','automation','security','swarm','control']],['COMMS',['towers','towers-two','location','forever','metrics','news','settings']]].map(([g,ids])=><div key={g} className="mb-4">
          <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-[.18em] text-zinc-500">{g}</div>
          {ids.map(id=>{const p=PAGES.find(x=>x.id===id);return <Link key={id} to="/page/$id" params={{id}} className="flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-[13px] text-zinc-300 hover:bg-white/[.07] hover:text-white [&.active]:bg-white/10 [&.active]:text-white [&.active]:shadow-[inset_0_1px_0_rgba(255,255,255,.12)]">
            <span className="w-4 text-center text-zinc-500 text-[11px]">◈</span>{p.title}</Link>})}
        </div>)}
        <div className="mb-2"><div className="px-2 pb-1.5 text-[10px] font-semibold tracking-[.18em] text-zinc-500">DESKS</div>
        <Link to="/desk/superchart" className="flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-[13px] text-zinc-300 hover:bg-white/[.07] hover:text-white"><span className="w-4 text-center text-zinc-500 text-[11px]">▦</span>Desktop Superchart</Link>
        <Link to="/desk/mobile" className="flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-[13px] text-zinc-300 hover:bg-white/[.07] hover:text-white"><span className="w-4 text-center text-zinc-500 text-[11px]">▤</span>Mobile MT5 Desk</Link></div>
      </nav>
      <div className="p-3 border-t border-white/10 space-y-3"><TellVisio/>
        <div className="flex items-center gap-2.5 px-1"><div className="orb w-8 h-8 rounded-full shrink-0"/><div className="leading-tight"><div className="text-[13px] font-semibold text-white">Anthony</div><div className="text-[10px] text-zinc-500">Owner · VISION</div></div></div></div>
    </aside>
    <main className="flex-1 flex flex-col min-w-0">
      <header className="glass !rounded-none border-x-0 border-t-0 px-4 py-2 flex items-center gap-3 relative z-20">
        <button onClick={()=>setCmd(true)} className="text-xs text-zinc-300 bg-black/50 border border-white/15 rounded-xl px-3 py-2 cursor-pointer">⌘K Command…</button>
        <div className="flex-1 overflow-hidden whitespace-nowrap"><div className="ticker inline-block">{ticker}</div></div>
        <Badge>● LIVE STREAM</Badge><span className="hidden sm:block font-mono text-xs text-[#d8ff3d]">${paper.cash.toLocaleString(undefined,{maximumFractionDigits:0})}</span>
      </header>
      <div className="px-4 py-2 flex items-start gap-3"><div className="orb w-8 h-8 rounded-full shrink-0 mt-0.5"/>
        <motion.p key={caption} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className="text-sm text-zinc-100 glass rounded-2xl rounded-tl-md px-4 py-2 relative">{caption}</motion.p></div>
      <div className="flex-1 overflow-y-auto px-4 pb-24 md:pb-6"><Outlet/></div>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 glass !rounded-t-3xl flex justify-around py-2 text-[10px]">
        {[['overview','Home'],['agents','Agents'],['trading','Trading'],['browser','Browser'],['login','Entry']].map(([id,l])=>
        <Link key={id} to="/page/$id" params={{id}} className="px-3 py-1.5 rounded-lg [&.active]:bg-[#6d28ff]/60">{l}</Link>)}
        <Link to="/desk/mobile" className="px-3 py-1.5 rounded-lg">MT5</Link></nav>
    </main></div>
    <AnimatePresence>{cmd&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24" onClick={()=>setCmd(false)}>
      <motion.div initial={{y:-24,scale:.97}} animate={{y:0,scale:1}} transition={{type:'spring',stiffness:400,damping:28}} className="glass rounded-3xl w-[min(560px,92vw)] p-4 relative" onClick={e=>e.stopPropagation()}>
        <Input autoFocus placeholder="Search pages + actions…" value={q} onChange={e=>setQ(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'){const p=PAGES.find(p=>p.title.toLowerCase().includes(q.toLowerCase()));if(p){nav({to:'/page/$id',params:{id:p.id}});setCmd(false)}}}}/>
        <div className="mt-3 max-h-72 overflow-y-auto">{PAGES.filter(p=>p.title.toLowerCase().includes(q.toLowerCase())).map(p=>
          <button key={p.id} className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 text-sm cursor-pointer" onClick={()=>{nav({to:'/page/$id',params:{id:p.id}});setCmd(false)}}>
          <span className="font-mono text-[#14e0c8] text-xs mr-2">{String(p.n).padStart(2,'0')}</span>{p.title}</button>)}</div>
      </motion.div></motion.div>}</AnimatePresence>
    <footer className="onyx-statbar">
        <div className="onyx-stat"><b>{PAGES.length}</b><span>Systems</span></div>
        <div className="onyx-stat"><b>{AGENTS.length}</b><span>Agents</span></div>
        <div className="onyx-stat"><b>9</b><span>Connectors</span></div>
        <div className="onyx-stat"><b>${paper.cash.toLocaleString(undefined,{maximumFractionDigits:0})}</b><span>Paper Trading · {paper.positions.length} open</span></div>
        <div className="onyx-actions"><span className="navsection hidden lg:block">OPEN TASKS & QUICK ACTION BAR</span>
          <button className="onyx-act" onClick={()=>say('Brief queued. Visio is reading the house board.')}>▶ RUN BRIEF</button>
          <button className="onyx-act" onClick={()=>{say('Unison health check running across every lane.');nav({to:'/page/$id',params:{id:'all-systems'}})}}>◉ UNISON HEALTH</button>
          <button className="onyx-act" onClick={()=>say('Chief order noted. Routing to Visio now.')}>⌁ CHIEF ORDER</button>
        </div>
      </footer>
  </div></Ctx.Provider>;
}
function TellVisio(){const{say,nav,order,prices,symbol}=useV();const[t,setT]=useState('');
  const go=()=>{const s=t.toLowerCase();setT('');
    if(/time|date/.test(s))return say(new Date().toLocaleString());
    const p=PAGES.find(p=>s.includes(p.id)||s.includes(p.title.toLowerCase()));if(p){nav({to:'/page/$id',params:{id:p.id}});return say(`Opening ${p.title}.`)}
    const m=s.match(/(buy|sell)\s+([\d.]+)\s*(\w+)?/);if(m){const sym=(m[3]||symbol).toUpperCase();return order({side:m[1].toUpperCase(),amount:parseFloat(m[2]),symbol:sym,price:prices[sym]||prices[symbol]})}
    say(`On it. ${t} — routed to the owning agent lane.`)};
  return <div className="flex gap-1.5"><Input placeholder="Tell Visio…" value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()} className="!py-2 text-xs"/>
    <Button onClick={go} className="!px-3">➤</Button></div>}

const ENTRY=['download','login','age','account-setup','permissions','splash'];
function OrbStage({size=128,ring=true}){
  return <div className="relative grid place-items-center float-slow" style={{width:size*1.9,height:size*1.55}}>
    <div className="orb-halo" style={{width:size*1.9,height:size*1.9}}/>
    {ring&&<><div className="orb-ring dash" style={{width:size*1.62,height:size*1.62}}/>
    <div className="orb-ring dash2" style={{width:size*1.34,height:size*1.34}}/></>}
    <div className="orb" style={{width:size,height:size}}/>
    <div className="orb-floor" style={{width:size*1.25,height:size*.3,bottom:-size*.16}}/></div>;
}
function SceneShell({page,children,tall}){
  return <motion.section initial={{opacity:0,y:18}} animate={{opacity:1,y:0}}
    transition={{type:'spring',stiffness:260,damping:26}}
    className="scene mb-4" style={{'--a':page.a,'--b':page.b}}>
    <div className="scene-stars"/><div className="scene-grid"/><div className="scene-sheen"/>
    <div className={`relative z-10 ${tall?'min-h-[340px]':'min-h-[228px]'}`}>{children}</div>
  </motion.section>;
}
function SceneTitle({page,center}){
  return <div className={center?'text-center':''}>
    <div className="font-mono text-[11px] font-bold tracking-[.34em]" style={{color:page.a}}>VISION OS</div>
    <h1 className="chrome text-4xl sm:text-5xl font-black tracking-tight leading-none mt-1.5">{page.title}</h1>
    <p className="text-sm text-zinc-300 mt-2 max-w-md" style={center?{marginInline:'auto'}:{}}>{page.tag}</p></div>;
}
function FloatPanels(){
  const{prices,symbol,setSymbol,say,nav}=useV();
  return <>
    <div className="hidden xl:block absolute left-7 top-1/2 -translate-y-1/2 chip3d px-4 py-3.5 w-[218px] float-slow z-10">
      <div className="text-[9px] font-black tracking-[.24em] text-[#ff2ea6] mb-2.5">FLEET ON TASK</div>
      {['VISIO','SELENA','FORGE','AEGIS'].map(a=><button key={a}
        onClick={()=>{say(`${a} on task. Reporting back to Visio.`);nav({to:'/page/$id',params:{id:'agents'}})}}
        className="flex items-center gap-2.5 w-full py-1.5 cursor-pointer hover:text-[#14e0c8] text-left">
        <AvatarMedallion name={a} size={30} dot={false}/>
        <span className="text-xs font-black">{a}</span>
        <span className="ml-auto text-[9px] font-black text-[#14e0c8]"><span className="pulse-dot">●</span> READY</span></button>)}
    </div>
    <div className="hidden xl:block absolute right-7 top-1/2 -translate-y-1/2 chip3d px-4 py-3.5 w-[218px] float-slower z-10">
      <div className="text-[9px] font-black tracking-[.24em] text-[#22d3ee] mb-2.5">MARKET PULSE</div>
      {['BTC','ETH','SOL','PEPE'].map(sym=><button key={sym}
        onClick={()=>{setSymbol(sym);say(`${sym} on the desk at ${fmt(sym,prices[sym])}.`)}}
        className={`flex w-full justify-between py-1.5 text-xs font-mono cursor-pointer hover:text-[#14e0c8] ${symbol===sym?'text-[#d8ff3d]':''}`}>
        <span className="font-black">{sym}</span><span>{fmt(sym,prices[sym])}</span></button>)}
    </div></>;
}
function Hero({page,children}){
  const{prices,candles,symbol,paper,say,nav}=useV();
  const stats=<div className="flex gap-2.5 flex-wrap">
    <StatChip label="AGENT FLEET" value="48" sub="all lanes reporting" accent={page.a}/>
    <StatChip label="PAPER DESK" value={`$${paper.cash.toLocaleString(undefined,{maximumFractionDigits:0})}`} sub={`${paper.positions.length} open tickets`} accent="#d8ff3d"/>
    <StatChip label={symbol} value={fmt(symbol,prices[symbol])} sub="live stream" accent={page.b}/></div>;
  if(ENTRY.includes(page.id))return <SceneShell page={page} tall><FloatPanels/>
    <div className="relative flex flex-col items-center px-6 pt-5 pb-7">
      <OrbStage size={page.id==='splash'?150:118}/>
      <div className="-mt-3"><SceneTitle page={page} center/></div>
      {children&&<div className="mt-4 flex justify-center w-full">{children}</div>}
    </div></SceneShell>;
  if(page.id==='overview'){
    const orbit=['VISIO','SELENA','FORGE','AEGIS','LEDGER','NOVA'];
    return <SceneShell page={page} tall><FloatPanels/><div className="relative flex flex-col items-center px-6 pt-4 pb-7">
      <div className="relative">
        <OrbStage size={138}/>
        {orbit.map((a,i)=>{const ang=i/orbit.length*Math.PI*2-Math.PI/2;
          return <motion.button key={a} whileHover={{scale:1.14}} whileTap={{scale:.94}}
            onClick={()=>{say(`${a} on task. Reporting back to Visio.`);nav({to:'/page/$id',params:{id:'agents'}})}}
            className="absolute cursor-pointer" title={a}
            style={{left:`calc(50% + ${Math.cos(ang)*168}px - 24px)`,top:`calc(50% + ${Math.sin(ang)*94}px - 24px)`}}>
            <AvatarMedallion name={a} size={48}/></motion.button>})}
      </div>
      <div className="mt-1"><SceneTitle page={page} center/></div>
      <div className="mt-5 flex justify-center">{stats}</div>
      {children}
    </div></SceneShell>;}
  if(page.id==='trading'||page.id==='memecoin')return <SceneShell page={page}>
    <div className="flex flex-wrap items-center gap-6 px-6 sm:px-8 py-6">
      <div className="min-w-[240px]"><SceneTitle page={page}/>
        <div className="mt-4 flex items-end gap-3">
          <div><div className="text-[10px] font-black tracking-[.24em] text-zinc-400">{symbol} / USD</div>
          <div className="text-4xl font-black font-mono text-[#14e0c8] drop-shadow-[0_0_18px_rgba(20,224,200,.45)]">{fmt(symbol,prices[symbol])}</div></div>
          <Badge><span className="pulse-dot">●</span> LIVE</Badge></div></div>
      <div className="hidden 2xl:flex">{stats}</div>
      <div className="chip3d px-4 py-3 ml-auto"><div className="text-[9px] font-black tracking-[.22em] text-zinc-400 mb-1">{symbol} MOMENTUM</div>
        <Sparkline data={candles[symbol]} width={300} height={72} color={page.a}/></div>
      <div className="hidden xl:block"><OrbStage size={84}/></div>
    </div>{children}</SceneShell>;
  if(['agents','team','swarm','bot-farm'].includes(page.id))return <SceneShell page={page}>
    <div className="flex flex-wrap items-center gap-6 px-6 sm:px-8 py-6">
      <div className="min-w-[240px]"><SceneTitle page={page}/><div className="mt-4">{stats}</div></div>
      <div className="ml-auto flex items-center gap-4">
        <div className="grid grid-cols-4 gap-2.5">
          {AGENTS.slice(0,8).map(a=><motion.button key={a} whileHover={{y:-4,scale:1.08}} whileTap={{scale:.94}}
            className="cursor-pointer" title={a} onClick={()=>say(`${a} on task. Reporting back to Visio.`)}>
            <AvatarMedallion name={a} size={56}/></motion.button>)}
        </div>
        <div className="hidden lg:block"><OrbStage size={92}/></div>
      </div>
    </div>{children}</SceneShell>;
  return <SceneShell page={page}>
    <div className="flex flex-wrap items-center gap-6 px-6 sm:px-8 py-6">
      <div className="glyph-tile float-slower" style={{'--a':page.a,'--b':page.b,width:92,height:92,fontSize:34,color:'#f7f8f2'}}>{page.glyph}</div>
      <div className="min-w-[240px] flex-1"><SceneTitle page={page}/><div className="mt-4">{stats}</div></div>
      <div className="hidden lg:block ml-auto"><OrbStage size={96}/></div>
    </div>{children}</SceneShell>;
}
const Grid=({children})=><div className="grid grid-cols-12 gap-4">{children}</div>;

function LoginPage({page}){const{say,nav}=useV();const[u,setU]=useState(''),[pw,setPw]=useState(''),[show,setShow]=useState(false);
  const go=()=>{if(!u||!pw)return say('Username and password first.');setPw('');say(`Welcome back, ${u}.`);nav({to:'/page/$id',params:{id:'overview'}})};
  return <><Hero page={page}/><Grid><Widget title="WELCOME BACK" sub="Google / GitHub / owner entry" span="lg:col-span-5" badge="VISION">
    <div className="space-y-3"><Input placeholder="Username" value={u} onChange={e=>setU(e.target.value)} autoComplete="username"/>
    <div className="relative"><Input type={show?'text':'password'} placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()} autoComplete="current-password"/>
    <button className="absolute right-3 top-2.5 text-xs cursor-pointer" onClick={()=>setShow(s=>!s)}>{show?'Hide':'Show'}</button></div>
    <Button variant="neon" className="w-full py-3 text-sm" onClick={go}>LOG IN</Button>
    <div className="grid grid-cols-2 gap-2"><Button variant="ghost" onClick={()=>say('Google sign-in opens in the secure browser window.')}>G · Google</Button>
    <Button variant="ghost" onClick={()=>say('GitHub sign-in opens in the secure browser window.')}>◆ · GitHub</Button></div>
    <Button variant="primary" className="w-full py-3" onClick={()=>nav({to:'/page/$id',params:{id:'account-setup'}})}>CREATE ACCOUNT</Button></div></Widget>
    <ActionWidget title="Owner Deck" sub="Anthony command entry" agent="VISIO" say={say} span="lg:col-span-7"/></Grid></>}

function SetupPage({page}){const{say,voiceOn,nav}=useV();const[style,setStyle]=useLocal('style','AI Agents & Ops');
  const styles=['Trading Desk','Creator Studio','AI Agents & Ops','Media Studio','Hybrid Command'];
  return <><Hero page={page}><div className="mt-3"><Guide line="Pick what you run — I will tune your VISION layout." voiceOn={voiceOn}/></div></Hero>
  <Grid>{styles.map(s=><motion.button key={s} whileHover={{y:-5,scale:1.02}} whileTap={{scale:.97}} transition={{type:'spring',stiffness:400,damping:22}}
    onClick={()=>{setStyle(s);say(`${s}. Locked in.`)}} className={`col-span-6 lg:col-span-4 glass rounded-3xl p-5 text-left cursor-pointer relative ${style===s?'!border-[#d8ff3d] shadow-[0_0_30px_rgba(216,255,61,.35)]':''}`}>
    <div className="font-black">{s}</div><div className="text-xs text-zinc-400 mt-1">{style===s?'✓ Selected':'Tap to select'}</div></motion.button>)}
  <Widget title="LAUNCH" sub={style} span="lg:col-span-4"><Button variant="violet" className="w-full py-3" onClick={()=>nav({to:'/page/$id',params:{id:'permissions'}})}>Continue → Permissions</Button></Widget></Grid></>}

function PermissionsPage({page}){const{say,voiceOn,nav}=useV();const[perms,setPerms]=useLocal('perms',{Agents:true,Connectors:true,Browser:true,Trading:true,Memory:true});
  return <><Hero page={page}><div className="mt-3"><Guide line="Let's configure your agent permissions and data access before launching." voiceOn={voiceOn}/></div></Hero>
  <Grid><Widget title="AGENT PERMISSIONS & PRIVACY" sub="Flip them right here" span="lg:col-span-7" badge="VISION">
    <div className="space-y-3">{Object.entries(perms).map(([k,v])=><div key={k} className="flex items-center justify-between bg-black/40 border border-white/10 rounded-2xl px-4 py-3">
      <span className="font-bold text-sm">{k}</span><Switch on={v} label={k} onClick={()=>{setPerms(p=>({...p,[k]:!v}));say(`${k} ${v?'off':'on'}.`)}}/></div>)}</div>
    <Button variant="violet" className="w-full py-3 mt-4" onClick={()=>nav({to:'/page/$id',params:{id:'splash'}})}>LAUNCH VISION</Button></Widget>
  <ActionWidget title="Privacy Guardian" sub="Money + secrets always ask Anthony" agent="AEGIS" say={say} span="lg:col-span-5"/></Grid></>}

function AgentsPage({page}){const{say}=useV();const[sel,setSel]=useState(null);
  return <><Hero page={page}/><Grid><Widget title="ACTIVE AGENT FLEET & ROSTER" sub="48 agents · tap any card, it runs" span="lg:col-span-8" badge="48 AGENTS">
    <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-6 gap-2 max-h-[560px] overflow-y-auto pr-1">
    {AGENTS.map((a)=><motion.button key={a} whileHover={{y:-4,scale:1.04}} whileTap={{scale:.95}} onClick={()=>{setSel(a);say(`${a} on task. Reporting back to Visio.`)}} className="glass rounded-2xl p-2 text-center cursor-pointer relative">
      <span className="flex justify-center py-1"><AvatarMedallion name={a} size={58}/></span>
      <div className="text-[9px] font-black mt-1.5 leading-tight">{a}</div><div className="text-[9px] text-[#14e0c8]">● READY</div></motion.button>)}</div></Widget>
  <Widget title={sel||'VISIO'} sub="Command lane" span="lg:col-span-4" badge="COMMAND">
    {sel?<div className="flex justify-center my-3"><AvatarMedallion name={sel} size={96}/></div>
      :<div className="flex justify-center my-1"><OrbStage size={82}/></div>}<p className="text-sm text-zinc-300 text-center">{sel?`${sel} is working its lane under Visio.`:'Visio commands the fleet. Pick an agent.'}</p>
    <Button className="w-full mt-3" onClick={()=>say(`${sel||'VISIO'} status: all lanes green.`)}>Status report</Button></Widget></Grid></>}

function TradingPage({page,memecoin}){const{prices,candles,symbol,setSymbol,order,paper,say,trades,nav}=useV();
  const syms=memecoin?['PEPE','DOGE','WIF','BONK','SOL']:SYMBOLS;
  return <><Hero page={page}/><Grid>
    <Widget title={`${symbol} LIVE CHART`} sub="Click chart to filter news · paper desk" span="lg:col-span-7" badge="PAPER DESK">
      <div className="flex gap-1.5 flex-wrap mb-2">{syms.map(s=><button key={s} onClick={()=>setSymbol(s)} className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${symbol===s?'bg-[#d8ff3d] text-black':'bg-white/10'}`}>{s} {fmt(s,prices[s])}</button>)}</div>
      <CandleChart data={candles[symbol]} symbol={symbol} onPick={s=>say(`News filtered to ${s}.`)}/></Widget>
    <Widget title="LIVE ORDER BOOK" sub="Matching engine" span="lg:col-span-5" badge={symbol}><OrderBook price={prices[symbol]} symbol={symbol}/></Widget>
    <Widget title="EXECUTION TERMINAL" sub={`Cash $${paper.cash.toFixed(2)} · guardian checks every order`} span="lg:col-span-5"><ExecutionDeck symbol={symbol} price={prices[symbol]} onOrder={order}/></Widget>
    <Widget title="POSITIONS" sub={`${paper.positions.length} open paper tickets`} span="lg:col-span-4">
      <div className="space-y-1.5 max-h-44 overflow-y-auto">{paper.positions.slice(0,8).map(p=><div key={p.id} className="flex justify-between text-xs font-mono bg-black/40 rounded-lg px-2.5 py-1.5"><span className={p.side==='BUY'?'text-[#14e0c8]':'text-[#ff2e63]'}>{p.side} {p.amount} {p.symbol}</span><span>{fmt(p.symbol,p.price)}</span></div>)||'None'}</div>
      <div className="grid grid-cols-2 gap-2 mt-3"><Button variant="ghost" onClick={()=>nav({to:'/desk/superchart'})}>Desktop Superchart</Button><Button variant="ghost" onClick={()=>nav({to:'/desk/mobile'})}>Mobile MT5 Desk</Button></div></Widget>
    <Widget title="NEWS FEED" sub="Filtered by chart symbol" span="lg:col-span-3">
      {HEADLINES.filter(h=>h[0]===symbol).concat(HEADLINES.filter(h=>h[0]!==symbol)).slice(0,4).map(([s,t])=>
      <button key={t} onClick={()=>setSymbol(s)} className="block w-full text-left text-xs py-2 border-b border-white/10 cursor-pointer hover:text-[#14e0c8]"><b>{s}</b> · {t}</button>)}
      <div className="text-[10px] text-zinc-500 mt-2 font-mono">{trades.slice(0,3).map(t=>`${t.side} ${t.sym} ${fmt(t.sym,t.price)}`).join(' · ')}</div></Widget>
  </Grid></>}

function BrowserPage({page}){const{say}=useV();const[url,setUrl]=useState('https://example.com'),[src,setSrc]=useState('https://example.com'),[ctl,setCtl]=useState(false),[saved,setSaved]=useLocal('sites',['https://example.com']);
  return <><Hero page={page}/><Grid><Widget title="VISION BROWSER" sub={ctl?'You have control — agent paused':'Agent driving'} span="lg:col-span-8" badge="IN-APP">
    <div className="flex gap-2 mb-2"><Input value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setSrc(url.startsWith('http')?url:'https://'+url)}/>
    <Button onClick={()=>setSrc(url.startsWith('http')?url:'https://'+url)}>Go</Button>
    <Button variant="violet" onClick={()=>{setCtl(c=>!c);say(ctl?'Handed back. Browser stays open.':'You have control. Passwords and codes are yours only.')}}>{ctl?'Hand back':'Take control'}</Button></div>
    <iframe title="Vision Browser" src={src} sandbox="allow-scripts allow-same-origin allow-forms" className="w-full h-[420px] rounded-2xl bg-white border border-white/20"/></Widget>
  <Widget title="SAVED SITES" sub="One tap reopen" span="lg:col-span-4">
    {saved.map(s=><button key={s} onClick={()=>{setUrl(s);setSrc(s)}} className="block w-full text-left text-xs py-2 border-b border-white/10 cursor-pointer hover:text-[#14e0c8]">{s}</button>)}
    <Button className="w-full mt-3" onClick={()=>{setSaved(s=>[...new Set([src,...s])]);say('Site saved.')}}>Save current site</Button></Widget></Grid></>}

function StudioPage({page}){const{say}=useV();const[prompt,setPrompt]=useState('crystal orb city at night, hyper realistic');const ref=useRef();const[queue,setQueue]=useState([]);
  const render=()=>{const cv=ref.current,x=cv.getContext('2d');cv.width=900;cv.height=520;let seed=[...prompt].reduce((a,c)=>a+c.charCodeAt(0),7);
    const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
    const g=x.createLinearGradient(0,0,900,520);g.addColorStop(0,'#050607');g.addColorStop(.6,'#1b0533');g.addColorStop(1,'#04202a');x.fillStyle=g;x.fillRect(0,0,900,520);
    for(let i=0;i<70;i++){x.fillStyle=`hsla(${260+rnd()*120},100%,65%,${.25+rnd()*.6})`;x.beginPath();x.arc(rnd()*900,rnd()*520,2+rnd()*46,0,7);x.fill()}
    const og=x.createRadialGradient(420,220,10,450,260,190);og.addColorStop(0,'#fff');og.addColorStop(.25,'#22d3ee');og.addColorStop(.6,'#8b3dff');og.addColorStop(1,'rgba(255,46,166,0)');x.fillStyle=og;x.beginPath();x.arc(450,260,190,0,7);x.fill();
    x.fillStyle='#f7f8f2';x.font='bold 30px system-ui';x.fillText(prompt.slice(0,44),36,478);
    setQueue(q=>[{prompt,at:new Date().toLocaleTimeString()},...q]);say('Render done. Studio Engine delivered it.')};
  return <><Hero page={page}/><Grid><Widget title="STUDIO ENGINE" sub="Chat with the render agents · Nano Banana class models" span="lg:col-span-8" badge="RENDER">
    <div className="flex gap-2 mb-3"><Input value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&render()}/><Button variant="violet" onClick={render}>Render</Button></div>
    <canvas ref={ref} className="w-full rounded-2xl border border-white/15 bg-black"/></Widget>
  <Widget title="RENDER QUEUE" sub="Creations" span="lg:col-span-4">{queue.map((q,i)=><div key={i} className="text-xs py-2 border-b border-white/10">{q.prompt}<div className="text-zinc-500">{q.at}</div></div>)}
    <Button className="w-full mt-3" onClick={render}>Render variation</Button></Widget></Grid></>}

function CodePage({page}){const{say}=useV();const[code,setCode]=useState("const fleet = 48;\nconsole.log('Vision agents ready:', fleet);\nreturn fleet * 2;");const[out,setOut]=useState('');
  const run=()=>{const lines=[];try{const r=new Function('console',code)({log:(...a)=>lines.push(a.join(' '))});setOut(lines.join('\n')+'\n→ '+r);say('Code ran clean.')}catch(e){setOut('Error: '+e.message)}};
  return <><Hero page={page}/><Grid><Widget title="CODE & RUNTIME" sub="Forge lane · runs right here" span="lg:col-span-7" badge="FORGE">
    <textarea value={code} onChange={e=>setCode(e.target.value)} className="w-full h-52 bg-black/60 border border-white/15 rounded-2xl p-4 font-mono text-sm focus:outline-none focus:border-[#14e0c8]"/>
    <Button className="mt-3" onClick={run}>▶ Run</Button><pre className="mt-3 bg-black/60 rounded-2xl p-4 font-mono text-xs text-[#d8ff3d] min-h-16">{out||'Output…'}</pre></Widget>
  <ActionWidget title="Ship Lane" sub="Build → test → deploy batch" agent="FORGE" say={say} span="lg:col-span-5"/></Grid></>}

function ConnectorsPage({page}){const{say}=useV();const[on,setOn]=useLocal('connectors',{});
  const list=[['GitHub','repo · workflow'],['Google Workspace','drive · gmail · calendar'],['Discord','channels · messages'],['Stripe','payments · invoices'],['Shopify','store · orders'],['YouTube','channels · live'],['Twitch','streams · chat'],['X','posts · DMs'],['Instagram','posts · reels']];
  return <><Hero page={page}/><Grid>{list.map(([n,p])=><Widget key={n} title={n.toUpperCase()} sub={p} span="lg:col-span-4" badge={on[n]?'CONNECTED':'READY'}>
    <Button variant={on[n]?'ghost':'default'} className="w-full" onClick={()=>{setOn(o=>({...o,[n]:!o[n]}));say(on[n]?`${n} disconnected.`:`${n} connected and syncing.`)}}>{on[n]?'REVOKE ACCESS':'CONNECT & SYNC'}</Button></Widget>)}</Grid></>}

function TasksPage({page}){const{say}=useV();const[tasks,setTasks]=useLocal('tasks',[{t:'Test every Vision page',done:false},{t:'Wire trading desk agents',done:false}]);const[t,setT]=useState('');
  return <><Hero page={page}/><Grid><Widget title="STANDING-BY TASKS" sub="Upcoming · tap to complete" span="lg:col-span-7" badge="TASKS">
    <div className="flex gap-2 mb-3"><Input placeholder="New task…" value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&t&&(setTasks(x=>[{t,done:false},...x]),setT(''))}/>
    <Button onClick={()=>t&&(setTasks(x=>[{t,done:false},...x]),setT(''),say('Task queued to the team.'))}>Add</Button></div>
    {tasks.map((x,i)=><button key={i} onClick={()=>setTasks(a=>a.map((y,j)=>j===i?{...y,done:!y.done}:y))} className="flex w-full items-center gap-3 text-left py-2.5 border-b border-white/10 cursor-pointer">
      <span className={`w-5 h-5 rounded-md border ${x.done?'bg-[#14e0c8] text-black':'border-white/30'} text-center text-xs font-black`}>{x.done?'✓':''}</span>
      <span className={x.done?'line-through text-zinc-500':''}>{x.t}</span></button>)}</Widget>
  <ActionWidget title="Hourly QA" sub="Test pages + buttons every hour" agent="OVERSIGHT" say={say} span="lg:col-span-5"/></Grid></>}

function StoresPage({page}){const{say}=useV();const[cart,setCart]=useLocal('cart',[]);
  const items=[['Vision Hoodie',64],['Orb Tee',38],['Operator Jacket',120],['Visio Cap',28],['Market City Crew',54],['Guardian Windbreaker',88]];
  return <><Hero page={page}/><Grid>{items.map(([n,p])=><Widget key={n} title={n.toUpperCase()} sub={`$${p}`} span="lg:col-span-4" badge="STORE">
    <div className="glyph-tile h-24 text-4xl" style={{'--a':'#ffb020','--b':'#ff2ea6'}}><span className="rainbow">V</span></div>
    <Button className="w-full mt-3" onClick={()=>{setCart(c=>[...c,n]);say(`${n} in cart. Checkout stays in-app.`)}}>Add to cart</Button></Widget>)}
  <Widget title="CART" sub={`${cart.length} items · in-app checkout`} span="lg:col-span-12">
    <div className="flex gap-2 flex-wrap items-center">{cart.map((c,i)=><Badge key={i}>{c}</Badge>)}
    <Button variant="violet" onClick={()=>say(cart.length?'Checkout ready. Money tap is yours, Anthony.':'Cart is empty.')}>Checkout</Button></div></Widget></Grid></>}

function NewsPage({page}){const{symbol,setSymbol,say}=useV();
  return <><Hero page={page}/><Grid><Widget title="NEWS LIVE MEDIA" sub="Embedded in-app · tap headline, chart follows" span="lg:col-span-7" badge="LIVE">
    {HEADLINES.map(([s,t])=><button key={t} onClick={()=>{setSymbol(s);say(`${s} on the desk.`)}} className={`block w-full text-left py-3 border-b border-white/10 cursor-pointer ${symbol===s?'text-[#d8ff3d]':''}`}><Badge>{s}</Badge> <span className="text-sm font-semibold">{t}</span></button>)}</Widget>
  <ActionWidget title="Live TV Deck" sub="Stock · tech · world channels in-app" agent="LIVE TV" say={say} span="lg:col-span-5"/></Grid></>}

function SettingsPage({page}){const{voiceOn,setVoiceOn,say}=useV();const[s,setS]=useLocal('settings',{captions:true,motion:true,ticker:true});
  const Row=({k,label,on,flip})=><div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-2xl px-4 py-3"><span className="font-bold text-sm">{label}</span><Switch on={on} label={label} onClick={flip}/></div>;
  return <><Hero page={page}/><Grid><Widget title="SETTINGS" sub="Voice · captions · motion" span="lg:col-span-7" badge="VISION"><div className="space-y-3">
    <Row label="Visio voice" on={voiceOn} flip={()=>{setVoiceOn(v=>!v);say('Voice '+(voiceOn?'off':'on')+'.')}}/>
    {Object.entries(s).map(([k,v])=><Row key={k} label={k[0].toUpperCase()+k.slice(1)} on={v} flip={()=>setS(x=>({...x,[k]:!v}))}/>)}</div></Widget>
  <ActionWidget title="Language" sub="Auto-match device + switcher" agent="VISIO" say={say} span="lg:col-span-5"/></Grid></>}

function OverviewPage({page}){const{say,nav,prices,symbol,setSymbol,log}=useV();
  return <><Hero page={page}/><Grid>
    <Widget title="AGENT FLEET" sub="Tap any specialist — it runs its lane" span="lg:col-span-5" badge="48 AGENTS">
      <div className="grid grid-cols-4 gap-2.5">
        {AGENTS.slice(0,12).map(a=><motion.button key={a} whileHover={{y:-4,scale:1.06}} whileTap={{scale:.94}}
          className="cursor-pointer flex flex-col items-center gap-1" onClick={()=>say(`${a} on task. Reporting back to Visio.`)}>
          <AvatarMedallion name={a} size={52}/>
          <span className="text-[8px] font-black leading-tight text-center">{a}</span></motion.button>)}
      </div>
      <Button variant="primary" className="w-full mt-3 py-3" onClick={()=>nav({to:'/page/$id',params:{id:'agents'}})}>Full roster →</Button></Widget>
    <Widget title="MARKET PULSE" sub="Tap a symbol, the desk follows" span="lg:col-span-4" badge="LIVE">
      {SYMBOLS.map(sym=><button key={sym} onClick={()=>{setSymbol(sym);say(`${sym} on the desk at ${fmt(sym,prices[sym])}.`)}}
        className={`flex w-full justify-between py-2 border-b border-white/10 text-sm font-mono cursor-pointer hover:text-[#14e0c8] ${symbol===sym?'text-[#d8ff3d]':''}`}>
        <span className="font-bold">{sym}</span><span>{fmt(sym,prices[sym])}</span></button>)}
      <Button variant="neon" className="w-full mt-3 py-3" onClick={()=>nav({to:'/page/$id',params:{id:'trading'}})}>Open trading desk →</Button></Widget>
    <Widget title="LIVE LOG" sub="Every run reports here" span="lg:col-span-3" badge="LOG">
      <div className="space-y-1.5 max-h-52 overflow-y-auto">{log.slice(0,8).map((l,i)=>
        <div key={i} className="text-xs text-zinc-300"><span className="font-mono text-[#14e0c8]">{l.at}</span> {l.t}</div>)}
        {log.length===0&&<p className="text-xs text-zinc-400">Visio is standing by. Give an order below or tap a lane.</p>}</div></Widget>
    {PAGE_WIDGETS.overview.map(([t,sub,a])=><ActionWidget key={t} title={t} sub={sub} agent={a} say={say} span="lg:col-span-3"/>)}
  </Grid></>}

function GenericPage({page}){const{say,log}=useV();const widgets=PAGE_WIDGETS[page.id]||[[page.title+' Core','Main lane','VISIO'],['Agent Lane','Owning team','ORCHESTRATION'],['Schedule','Hourly routines','OFFLINE WORKERS'],['Receipts','Work log','LEDGER']];
  return <><Hero page={page}/><Grid>
    {widgets.map(([t,s,a],i)=><ActionWidget key={t} title={t} sub={s} agent={a} say={say} span={i%3===0?'lg:col-span-5':'lg:col-span-3'}/>)}
    <Widget title="LIVE LOG" sub="Every run reports here" span="lg:col-span-4" badge="LOG">
      <div className="space-y-1.5 max-h-40 overflow-y-auto">{log.slice(0,6).map((l,i)=><div key={i} className="text-xs text-zinc-300"><span className="font-mono text-[#14e0c8]">{l.at}</span> {l.t}</div>)}</div></Widget>
  </Grid></>}

function FlowPage({page}){const{say,nav}=useV();const[age,setAge]=useState('');
  if(page.id==='download'){
    const repo='https://github.com/willowrainllc-sys/vison-os';
    const plats=[
      ['Mac','Vision desktop for macOS','M4 5h16v11H4z M2 20h20','#22d3ee','#8b3dff','neon'],
      ['Windows','Vision desktop for Windows','M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z','#14e0c8','#22d3ee','primary'],
      ['Phone','Vision in your pocket','M8 3h8v18H8z M11 18h2','#ff2ea6','#ffb020','gold'],
      ['GitHub','Source, releases and builds','M8 4 4 8l4 4 M16 4l4 4-4 4 M13 3l-2 18','#d8ff3d','#14e0c8','ghost']];
    return <><Hero page={page}>
      <div className="flex gap-2.5 flex-wrap justify-center">
        <StatChip label="AGENT FLEET" value="48" sub="specialists included" accent="#d8ff3d"/>
        <StatChip label="PLATFORMS" value="Mac · Win · Phone" sub="one account, every screen" accent="#22d3ee"/>
        <StatChip label="SOURCE" value="GitHub" sub="willowrainllc-sys/vison-os" accent="#ff2ea6"/></div>
    </Hero><Grid>
    {plats.map(([t,sub,d,a,b,v])=><Widget key={t} title={t.toUpperCase()} sub={sub} span="lg:col-span-3" badge="VISION OS">
      <div className="glyph-tile h-28 mb-3" style={{'--a':a,'--b':b}}>
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#f7f8f2" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round" style={{filter:`drop-shadow(0 0 10px ${a})`}}><path d={d}/></svg></div>
      <Button3DLink variant={v} href={repo} target="_blank" rel="noreferrer" className="w-full py-3">
        {t==='GitHub'?'Open the repo':`Download for ${t}`}</Button3DLink></Widget>)}
    <Widget title="EVERYTHING IN THE BOX" sub="One download, the whole command deck" span="lg:col-span-8" badge="VISION OS">
      <div className="flex flex-wrap gap-2">{['48-agent fleet','Trading desks','Studio renders','Vision Browser','Connectors','Tasks + routines','News live media','Voice command'].map(f=>
        <span key={f} className="chip3d px-3.5 py-2 text-xs font-bold">{f}</span>)}</div></Widget>
    <Widget title="ALREADY HAVE IT?" sub="Jump straight into your deck" span="lg:col-span-4">
      <Button variant="neon" className="w-full py-3.5 text-sm" onClick={()=>nav({to:'/page/$id',params:{id:'login'}})}>Open Vision →</Button></Widget>
    </Grid></>;}
  if(page.id==='age')return <><Hero page={page}/><Grid><Widget title="AGE VERIFICATION" sub="21+ operator check" span="lg:col-span-6" badge="VISION">
    <Input placeholder="Birth year" inputMode="numeric" value={age} onChange={e=>setAge(e.target.value)}/>
    <Button className="w-full py-3 mt-3" onClick={()=>{const y=parseInt(age);if(y&&new Date().getFullYear()-y>=21){say('Verified. Welcome, operator.');nav({to:'/page/$id',params:{id:'account-setup'}})}else say('Enter a valid birth year, 21+.')}}>CONTINUE</Button></Widget></Grid></>;
  if(page.id==='splash')return <><Hero page={page}/><Grid><Widget title="VISION" sub="Loading your command deck…" span="lg:col-span-12">
    <div className="orb w-28 h-28 rounded-full mx-auto my-4"/>
    <motion.div className="h-2 rounded-full bg-gradient-to-r from-[#d8ff3d] via-[#14e0c8] to-[#ff2ea6]" initial={{width:'4%'}} animate={{width:'100%'}} transition={{duration:1.6}}
      onAnimationComplete={()=>nav({to:'/page/$id',params:{id:'overview'}})}/></Widget></Grid></>;
  return <GenericPage page={page}/>}

function PageView(){const{id}=useParams({from:'/page/$id'});const page=PAGES.find(p=>p.id===id)||PAGES[6];const v=useV();
  useEffect(()=>{scrollTo(0,0)},[id]);
  const key=page.id;
  return <motion.div key={key} initial={{opacity:0,x:24}} animate={{opacity:1,x:0}} transition={{type:'spring',stiffness:300,damping:28}}>
    {key==='login'?<LoginPage page={page}/>:key==='account-setup'?<SetupPage page={page}/>:key==='permissions'?<PermissionsPage page={page}/>
    :key==='agents'||key==='team'?<OnyxAgents page={page} v={v}/>:key==='trading'?<OnyxTrading page={page} v={v}/>:key==='memecoin'?<OnyxTrading page={page} v={v} memecoin/>
    :key==='overview'?<OnyxOverview page={page} v={v}/>:key==='browser'?<BrowserPage page={page}/>:key==='studio'||key==='content'?<StudioPage page={page}/>:key==='code'?<CodePage page={page}/>
    :key==='connectors'?<OnyxConnectors page={page} v={v}/>:key==='tasks'?<TasksPage page={page}/>:key==='stores'?<StoresPage page={page}/>
    :key==='news'?<NewsPage page={page}/>:key==='settings'?<SettingsPage page={page}/>
    :['download','age','splash'].includes(key)?<FlowPage page={page}/>:key==='brains'?<OnyxBrains page={page} v={v}/>:<GenericPage page={page}/>}
  </motion.div>}

function Superchart(){const{prices,candles,symbol,setSymbol,order,paper,say}=useV();
  const charts=['BTC','ETH','SOL','TSLA'];
  return <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
    <div className="flex items-center gap-3 mb-3 flex-wrap"><h1 className="text-2xl font-black">Desktop <span className="rainbow">Superchart</span></h1>
    <Badge>4-CHART GRID</Badge><Badge>PAPER DESK</Badge><span className="font-mono text-sm text-[#d8ff3d]">Cash ${paper.cash.toFixed(2)}</span></div>
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-12 xl:col-span-9 grid grid-cols-12 gap-3">
        {charts.map(s=><Widget key={s} title={`${s} · 5m`} sub={fmt(s,prices[s])} span="lg:col-span-6" badge={symbol===s?'ACTIVE':'CHART'}>
          <CandleChart data={candles[s]} symbol={s} height={210} onPick={x=>{setSymbol(x);say(`${x} active on the desk. News filtered.`)}}/></Widget>)}
      </div>
      <div className="col-span-12 xl:col-span-3 space-y-3">
        <Widget title="MAIN WATCHLIST" sub="Stocks · Crypto · Forex · Memecoins" span="">
          {Object.keys(prices).map(s=><button key={s} onClick={()=>setSymbol(s)} className={`flex w-full justify-between py-2 border-b border-white/10 text-sm font-mono cursor-pointer ${symbol===s?'text-[#d8ff3d]':''}`}>
            <span className="font-bold">{s}</span><span>{fmt(s,prices[s])}</span></button>)}</Widget>
        <Widget title={`EXECUTION · ${symbol}`} sub="Guardian checked" span=""><ExecutionDeck symbol={symbol} price={prices[symbol]} onOrder={order}/></Widget>
        <Widget title="ORDER BOOK" sub={symbol} span=""><OrderBook price={prices[symbol]} symbol={symbol}/></Widget>
      </div></div></motion.div>}

function MobileDesk(){const{prices,candles,symbol,setSymbol,order,paper,say}=useV();
  const[tab,setTab]=useState('chart'),[drawer,setDrawer]=useState(false),[edit,setEdit]=useState(null);
  const pairs=['SOL','BTC','ETH','PEPE','DOGE','WIF','BONK','EURUSD'];
  return <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="max-w-md mx-auto">
    <div className="glass rounded-[2rem] overflow-hidden relative">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <button className="font-black cursor-pointer" onClick={()=>setDrawer(d=>!d)}>{symbol}USD ▾</button>
        <div className="text-center"><div className="text-[9px] text-zinc-400">Balance · Vision</div>
        <div className="font-mono font-black text-[#14e0c8]">${paper.cash.toLocaleString(undefined,{maximumFractionDigits:2})}</div></div>
        <Badge>PAPER</Badge></div>
      <AnimatePresence>{drawer&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-b border-white/10">
        <div className="p-2">{pairs.map(s=><button key={s} onClick={()=>{setSymbol(s);setDrawer(false)}} className="flex w-full justify-between px-3 py-2.5 rounded-xl hover:bg-white/10 text-sm cursor-pointer">
          <span className="font-bold">{s}/USD</span><span className="font-mono text-[#14e0c8]">{fmt(s,prices[s])}</span><span className="text-[#ffb020]">★</span></button>)}</div></motion.div>}</AnimatePresence>
      <div className="flex gap-1 px-3 py-2">{['1m','5m','15m','1h','4h','1D'].map((t,i)=><button key={t} className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${i===1?'bg-white text-black font-bold':'text-zinc-400'}`}>{t}</button>)}
        <span className="ml-auto font-mono text-xs text-[#14e0c8]">{fmt(symbol,prices[symbol])}</span></div>
      {tab==='chart'&&<div className="px-2"><CandleChart data={candles[symbol]} symbol={symbol} height={300}/>
        <div className="p-3"><ExecutionDeck symbol={symbol} price={prices[symbol]} onOrder={order}/></div></div>}
      {tab==='positions'&&<div className="p-3 space-y-2 min-h-[380px]">
        <div className="flex gap-2"><span className="flex-1 text-center bg-white text-black font-bold rounded-lg py-1.5 text-xs">Open positions</span><span className="flex-1 text-center bg-white/10 rounded-lg py-1.5 text-xs">History</span></div>
        {paper.positions.length===0&&<p className="text-zinc-400 text-sm text-center py-8">No open positions. Agents standing by.</p>}
        {paper.positions.map(p=><button key={p.id} onClick={()=>setEdit(p)} className="w-full text-left bg-black/40 border border-white/10 rounded-2xl px-3 py-2.5 cursor-pointer">
          <div className="flex justify-between text-sm"><b>{p.symbol}USD</b><span className={p.side==='BUY'?'text-[#14e0c8]':'text-[#ff2e63]'}>{p.side} {p.amount}</span></div>
          <div className="flex justify-between text-xs font-mono text-zinc-400"><span>{p.at}</span><span>{fmt(p.symbol,p.price)}</span><span>TP {p.tp||'—'} · SL {p.sl||'—'}</span></div></button>)}
        <AnimatePresence>{edit&&<motion.div initial={{y:60,opacity:0}} animate={{y:0,opacity:1}} exit={{y:60,opacity:0}} className="glass rounded-3xl p-4 relative">
          <div className="flex justify-between mb-3"><b>Edit position · {edit.symbol}</b><button className="cursor-pointer" onClick={()=>setEdit(null)}>✕</button></div>
          <div className="grid grid-cols-2 gap-2"><label className="text-[10px] text-zinc-400">TAKE PROFIT<Input defaultValue={edit.tp}/></label>
          <label className="text-[10px] text-zinc-400">STOP LOSS<Input defaultValue={edit.sl}/></label></div>
          <div className="grid grid-cols-2 gap-2 mt-3"><Button variant="ghost" onClick={()=>setEdit(null)}>Discard</Button>
          <Button onClick={()=>{say(`Position updated. Trail, stop loss and take profit armed on ${edit.symbol}.`);setEdit(null)}}>Confirm</Button></div></motion.div>}</AnimatePresence></div>}
      {tab==='agents'&&<div className="p-3 space-y-2 min-h-[380px]">{AGENTS.slice(18,26).map(a=>
        <div key={a} className="flex items-center justify-between bg-black/40 border border-white/10 rounded-2xl px-3 py-2.5">
        <span className="font-bold text-sm">{a}</span><Badge>TRADING</Badge>
        <Button className="!px-3" onClick={()=>say(`${a} scanning ${symbol}. Guardian armed, paper first.`)}>Run</Button></div>)}</div>}
      <div className="grid grid-cols-3 border-t border-white/10 text-xs font-bold">
        {[['chart','Chart'],['positions','Trades'],['agents','Agents']].map(([t,l])=>
        <button key={t} onClick={()=>setTab(t)} className={`py-3 cursor-pointer ${tab===t?'text-[#14e0c8] bg-white/5':'text-zinc-400'}`}>{l}</button>)}</div>
    </div><p className="text-center text-xs text-zinc-500 mt-3">Mobile agent desk · crypto + memecoins · MT5 style</p></motion.div>}

const rootRoute=createRootRoute({component:Shell});
const indexRoute=createRoute({getParentRoute:()=>rootRoute,path:'/',component:()=>{const nav=useNavigate();useEffect(()=>{nav({to:'/page/$id',params:{id:'overview'},replace:true})},[]);return null}});
const pageRoute=createRoute({getParentRoute:()=>rootRoute,path:'/page/$id',component:PageView});
const superRoute=createRoute({getParentRoute:()=>rootRoute,path:'/desk/superchart',component:Superchart});
const mobileRoute=createRoute({getParentRoute:()=>rootRoute,path:'/desk/mobile',component:MobileDesk});
const router=createRouter({routeTree:rootRoute.addChildren([indexRoute,pageRoute,superRoute,mobileRoute]),history:createHashHistory()});
export default function App(){return <RouterProvider router={router}/>}
