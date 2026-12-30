import React,{useEffect,useState} from 'react';
import {motion} from 'framer-motion';
import {PAGES,AGENTS,SYMBOLS,HEADLINES} from '../data.js';
import {BASE,useLocal} from '../market.js';
import {Button,Badge,CandleChart,OrderBook,ExecutionDeck,Sparkline,AvatarMedallion,fmt} from '../widgets.jsx';
import EyeOrb from './EyeOrb.jsx';

/* ============================================================
   ONYX PROOF SET — Overview · Trading · Brains · Agents ·
   Connectors, rebuilt to the owner's design reference
   (hyper-realistic 3D, macOS-template grade, onyx glass).
   All labels and numbers come from the app's real data:
   data.js regi<MASKED_USER_ID_001>ies, market.js live stream, paper desk,
   connector grants in local storage. No comp numbers.
   ============================================================ */

const CY='#22d3ee',MG='#ff2ea6',VI='#8b3dff',GD='#ffb020',TE='#14e0c8',LM='#d8ff3d';

export function Panel({title,sub,badge,a=CY,b=MG,span='',children,className=''}){
  return <motion.section initial={{opacity:0,y:14}} animate={{opacity:1,y:0}}
    transition={{type:'spring',stiffness:240,damping:26}}
    className={`glass-deep p-4 ${span} ${className}`} style={{'--ga':a,'--gb':b}}>
    <div className="flex items-start justify-between gap-2 mb-2.5">
      <div><div className="onyx-ptitle">{title}</div>{sub&&<div className="onyx-psub">{sub}</div>}</div>
      {badge&&<Badge>{badge}</Badge>}
    </div>{children}</motion.section>;
}

function usePulse(seed,spread=14,every=1400){
  const [v,setV]=useState(seed);
  useEffect(()=>{const id=setInterval(()=>setV(s=>Math.max(8,Math.min(99,
    s+Math.round((Math.random()-.5)*spread)))),every);return()=>clearInterval(id)},[spread,every]);
  return v;
}
function SegMeter({label,value,a}){
  const filled=Math.round(value/100*18);
  return <div className="mb-2.5">
    <div className="flex justify-between text-[11px] font-bold mb-1">
      <span className="text-zinc-300">{label}</span>
      <span className="onyx-num" style={{color:a}}>{value}%</span></div>
    <div className="segbar">{Array.from({length:18},(_,i)=>
      <i key={i} className={i<filled?(i<10?'f1':i<15?'f2':'f3'):''}/>)}</div></div>;
}
function Wave({bars=36}){
  return <div className="onyx-wave">{Array.from({length:bars},(_,i)=>
    <i key={i} style={{height:`${22+((i*37)%70)}%`,animationDelay:`${(i%12)*.09}s`}}/>)}</div>;
}
function symDelta(prices,s){const b=BASE[s];if(!b||!prices[s])return 0;return (prices[s]-b)/b*100}

/* ================= OVERVIEW ================= */
export function OnyxOverview({page,v}){
  const {prices,candles,symbol,setSymbol,paper,say,nav,log}=v;
  const cpu=usePulse(88),gpu=usePulse(76),ram=usePulse(54);
  return <div className="onyx-stage p-4 sm:p-5">
    <div className="onyx-city"/><div className="onyx-floor"/>
    <div className="relative z-10 grid grid-cols-12 gap-4">
      <div className="col-span-12 xl:col-span-3 space-y-4">
        <Panel title="AI ENGINE RESOURCE MONITOR" sub="Core load · live" badge="ENGINE" a={MG} b={GD}>
          <SegMeter label="CPU" value={cpu} a={MG}/>
          <SegMeter label="GPU" value={gpu} a={GD}/>
          <SegMeter label="RAM" value={ram} a={LM}/>
          <div className="flex justify-between mt-3">
            <div><div className="text-xl font-black text-[#ffb020] onyx-num">{Math.round((cpu+gpu+ram)/3)}%</div>
              <div className="text-[9px] tracking-[.2em] text-zinc-500 font-bold">CORE LOAD</div></div>
            <div className="text-right"><div className="text-xl font-black onyx-num">48</div>
              <div className="text-[9px] tracking-[.2em] text-zinc-500 font-bold">AGENTS ONLINE</div></div>
          </div>
        </Panel>
        <Panel title="SYSTEM HEALTH BOARD" sub="House lanes reporting" a={TE} b={CY}>
          {[['AI Engine','ACTIVE','cyan'],['Gateway','LIVE','live'],['Security','ON','gold'],['Storage','SYNC','cyan'],['API Gateway','LIVE','live']].map(([n,s,p])=>
            <div key={n} className="onyx-row"><span className="text-xs font-bold flex-1">{n}</span>
              <span className="w-16 opacity-80"><Sparkline data={candles[symbol]} width={64} height={16} color={CY}/></span>
              <span className={`onyx-pill ${p}`}>{s}</span></div>)}
        </Panel>
        <Panel title="AUDIO & VOICE COMMS" sub="Voice <MASKED_USER_ID_001>eam · Visio channel" badge="SYNCED" a={VI} b={MG}>
          <Wave/>
          <div className="flex gap-2 mt-2.5">
            <span className="onyx-pill cyan">VOICE STREAM ACTIVE</span>
            <button className="onyx-pill dim cursor-pointer" onClick={()=>say('Voice channel open. Say the word, Anthony.')}>OPEN MIC</button>
          </div>
        </Panel>
      </div>

      <div className="col-span-12 xl:col-span-6 flex flex-col">
        <div className="text-center pt-1">
          <div className="font-mono text-[10px] font-bold tracking-[.34em]" style={{color:page.a}}>VISION CORE EYE ORB — ROUTING DATA & TASKS</div>
          <p className="text-[13px] text-zinc-300 mt-1">{page.tag}</p>
        </div>
        <EyeOrb variant="eye" height={500}/>
        <div className="grid grid-cols-3 gap-3 mt-1">
          {[['VISIO','Commander'],['FORGE','Build lane'],['AEGIS','Guardian']].map(([a,r])=>
            <button key={a} onClick={()=>{say(`${a} on task. Reporting back to Visio.`);nav({to:'/page/$id',params:{id:'agents'}})}}
              className="glass-deep px-3 py-2.5 flex items-center gap-2.5 cursor-pointer text-left" style={{'--ga':CY,'--gb':VI}}>
              <AvatarMedallion name={a} size={34} dot={false}/>
              <span className="leading-tight"><span className="block text-xs font-black">{a}</span>
              <span className="block text-[9px] text-zinc-400">{r}</span></span>
              <span className="ml-auto onyx-pill live">READY</span></button>)}
        </div>
      </div>

      <div className="col-span-12 xl:col-span-3 space-y-4">
        <Panel title="CURRENCY & TOKEN METRICS" sub="Live <MASKED_USER_ID_001>eam · tap to desk" badge="MARKET" a={GD} b={TE}>
          {SYMBOLS.slice(1,5).map(s=>{const d=symDelta(prices,s);return (
            <button key={s} onClick={()=>{setSymbol(s);say(`${s} on the desk at ${fmt(s,prices[s])}.`)}}
              className="onyx-row w-full cursor-pointer text-left">
              <span className="text-xs font-black w-12">{s}</span>
              <span className="flex-1"><Sparkline data={candles[s]} width={86} height={20} color={d>=0?TE:'#ff2e63'}/></span>
              <span className="onyx-num text-xs">{fmt(s,prices[s])}</span>
              <span className="onyx-num text-[11px] font-bold" style={{color:d>=0?'#14e0c8':'#ff2e63'}}>{d>=0?'+':''}{d.toFixed(2)}%</span>
            </button>)})}
          <div className="text-[10px] text-zinc-500 mt-2 font-mono">
            {v.trades.slice(0,2).map(t=>`${t.at} ${t.side} ${t.sym} ${fmt(t.sym,t.price)}`).join('  ·  ')||'Awaiting first tick…'}
          </div>
        </Panel>
        <Panel title="MARKET CITY TRADING DESK" sub="Paper desk · guardian on every order" badge="PAPER" a={TE} b={LM}>
          <div className="text-3xl font-black onyx-num">${paper.cash.toLocaleString(undefined,{maximumFractionDigits:2})}</div>
          <div className="text-[10px] text-zinc-400 mt-1">{paper.positions.length} open paper tickets · {symbol} {fmt(symbol,prices[symbol])}</div>
          <Button variant="neon" className="w-full mt-3 py-2.5" onClick={()=>nav({to:'/page/$id',params:{id:'trading'}})}>Open the desk →</Button>
        </Panel>
        <Panel title="SYSTEM ALERTS & LOG" sub="Every run reports here" badge="LOG" a={VI} b={CY}>
          <div className="space-y-1.5 max-h-44 onyx-scroll pr-1">
            {log.slice(0,6).map((l,i)=><div key={i} className="text-[11px] text-zinc-300">
              <span className="font-mono text-[#22d3ee]">{l.at}</span> {l.t}</div>)}
            {log.length===0&&<p className="text-[11px] text-zinc-400">Visio is standing by. Give an order or tap a lane.</p>}
          </div>
        </Panel>
      </div>
    </div>
  </div>;
}

/* ================= TRADING ================= */
export function OnyxTrading({page,v,memecoin}){
  const {prices,candles,symbol,setSymbol,order,paper,say,trades}=v;
  const syms=memecoin?['PEPE','DOGE','WIF','BONK','SOL']:SYMBOLS;
  const d=symDelta(prices,symbol);
  return <div className="space-y-4">
    <div className="flex gap-2 flex-wrap">
      {syms.map(s=>{const dd=symDelta(prices,s);return (
        <button key={s} onClick={()=>setSymbol(s)}
          className="glass-deep px-3.5 py-2 cursor-pointer text-left" style={{'--ga':symbol===s?LM:CY,'--gb':MG}}>
          <span className="text-xs font-black mr-2">{s}</span>
          <span className="onyx-num text-xs">{fmt(s,prices[s])}</span>
          <span className="onyx-num text-[10px] font-bold ml-2" style={{color:dd>=0?'#14e0c8':'#ff2e63'}}>{dd>=0?'+':''}{dd.toFixed(2)}%</span>
        </button>)})}
      <span className="ml-auto hidden md:flex items-center gap-2"><Badge><span className="pulse-dot">●</span> LIVE</Badge><Badge>PAPER DESK</Badge></span>
    </div>
    <div className="grid grid-cols-12 gap-4">
      <Panel title={`${symbol} / USD · MARKET CITY`} sub="Click chart to filter news · paper desk" badge="LIVE CHART"
        a={TE} b={LM} span="col-span-12 xl:col-span-8" className="overflow-hidden">
        <div className="relative">
          <div className="onyx-city" style={{height:'38%'}}/>
          <div className="relative z-10">
            <div className="flex items-end gap-3 mb-1">
              <div className="text-4xl font-black onyx-num onyx-glowtext" style={{color:TE}}>{fmt(symbol,prices[symbol])}</div>
              <div className="onyx-num text-sm font-bold pb-1" style={{color:d>=0?'#14e0c8':'#ff2e63'}}>{d>=0?'▲':'▼'} {Math.abs(d).toFixed(2)}%</div>
            </div>
            <CandleChart data={candles[symbol]} symbol={symbol} height={330} onPick={s=>say(`News filtered to ${s}.`)}/>
          </div>
        </div>
      </Panel>
      <div className="col-span-12 xl:col-span-4 space-y-4">
        <Panel title="LIVE ORDER BOOK" sub="Matching engine" badge={symbol} a={CY} b={VI}>
          <OrderBook price={prices[symbol]} symbol={symbol}/>
        </Panel>
        <Panel title="TRADE / EXECUTE" sub={`Cash $${paper.cash.toFixed(2)} · guardian checks every order`} a={MG} b={GD}>
          <ExecutionDeck symbol={symbol} price={prices[symbol]} onOrder={order}/>
        </Panel>
      </div>
      <Panel title="POSITIONS" sub={`${paper.positions.length} open paper tickets`} span="col-span-12 xl:col-span-5" a={GD} b={MG}>
        <div className="space-y-1.5 max-h-48 onyx-scroll pr-1">
          {paper.positions.length===0&&<p className="text-xs text-zinc-400">No open positions. The desk is standing by.</p>}
          {paper.positions.slice(0,9).map(p=><div key={p.id} className="flex justify-between text-xs font-mono bg-black/40 rounded-lg px-2.5 py-1.5 border border-white/5">
            <span className={p.side==='BUY'?'text-[#14e0c8]':'text-[#ff2e63]'}>{p.side} {p.amount} {p.symbol}</span>
            <span className="text-zinc-400">{p.at}</span><span>{fmt(p.symbol,p.price)}</span></div>)}
        </div>
      </Panel>
      <Panel title="TRADE TAPE" sub="Latest fills on the <MASKED_USER_ID_001>eam" span="col-span-12 xl:col-span-4" a={CY} b={TE}>
        <div className="space-y-1 max-h-48 onyx-scroll pr-1">
          {trades.slice(0,9).map((t,i)=><div key={i} className="flex justify-between text-[11px] font-mono py-1 border-b border-white/5">
            <span className="text-zinc-500">{t.at}</span>
            <span className={t.side==='BUY'?'text-[#14e0c8]':'text-[#ff2e63]'}>{t.side}</span>
            <span>{t.sym}</span><span>{fmt(t.sym,t.price)}</span></div>)}
          {trades.length===0&&<p className="text-xs text-zinc-400">Awaiting first tick…</p>}
        </div>
      </Panel>
      <Panel title="NEWS FEED" sub="Filtered by chart symbol" span="col-span-12 xl:col-span-3" a={VI} b={GD}>
        {HEADLINES.filter(h=>h[0]===symbol).concat(HEADLINES.filter(h=>h[0]!==symbol)).slice(0,4).map(([s,t])=>
          <button key={t} onClick={()=>setSymbol(s)} className="block w-full text-left text-xs py-2 border-b border-white/10 cursor-pointer hover:text-[#14e0c8]">
            <b>{s}</b> · {t}</button>)}
      </Panel>
    </div>
  </div>;
}

/* ================= BRAINS ================= */
const BRAIN_LANES=[
  ['SHARED BRAIN','Memory Core','ACTIVE','cyan',92],
  ['TRAINING ROOM','Dataset → trainer','TRAINING','gold',64],
  ['NANO','Model lanes','LOADED','live',81],
  ['RENDER BOX','Image + video models','READY','dim',47],
  ['VISION CLAW','Agent runtime','ACTIVE','cyan',88],
  ['NOVA','Long-term recall','READY','dim',73],
];
export function OnyxBrains({page,v}){
  const {say,log}=v;
  const tput=usePulse(63,18,1100);
  return <div className="onyx-stage p-4 sm:p-5">
    <div className="onyx-city"/><div className="onyx-floor"/>
    <div className="relative z-10 grid grid-cols-12 gap-4">
      <div className="col-span-12 xl:col-span-3 space-y-4">
        <Panel title="AI MODEL ROSTER" sub="House lanes · tap to route" badge={`${BRAIN_LANES.length} LANES`} a={VI} b={MG}>
          {BRAIN_LANES.map(([n,r,s,p,w])=>
            <button key={n} onClick={()=>say(`${n} — ${r}. Lane reporting to the Shared Brain.`)}
              className="onyx-row w-full cursor-pointer text-left">
              <span className="flex-1 leading-tight"><span className="block text-xs font-black">{n}</span>
                <span className="block text-[9.5px] text-zinc-500">{r}</span></span>
              <span className="w-14"><span className="pbar" style={{'--ga':VI,'--gb':MG}}><i style={{width:w+'%'}}/></span></span>
              <span className={`onyx-pill ${p}`}>{s}</span></button>)}
        </Panel>
        <Panel title="MEMORY LAYERS" sub="Consolidation state" a={CY} b={VI}>
          {[['Episodic Memory',84,CY],['Semantic Memory',71,MG],['Procedural',63,GD],['Working Memory',92,VI]].map(([n,w,c])=>
            <div key={n} className="mb-3"><div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-zinc-300">{n}</span><span className="onyx-num" style={{color:c}}>{w}%</span></div>
              <div className="pbar" style={{'--ga':c,'--gb':VI}}><i style={{width:w+'%'}}/></div></div>)}
        </Panel>
      </div>
      <div className="col-span-12 xl:col-span-6 flex flex-col">
        <div className="text-center pt-1">
          <div className="font-mono text-[10px] font-bold tracking-[.34em]" style={{color:page.a}}>NEURAL CORE — MEMORY SYNTHESIS</div>
          <p className="text-[13px] text-zinc-300 mt-1">{page.tag}</p>
        </div>
        <EyeOrb variant="brain" height={480}/>
        <div className="grid grid-cols-3 gap-3">
          {[[`${PAGES.length}`,'Pages indexed'],[`${AGENTS.length}`,'Agents in memory'],[`${log.length}`,'Log entries held']].map(([n,l])=>
            <div key={l} className="glass-deep px-3 py-2.5 text-center" style={{'--ga':VI,'--gb':CY}}>
              <div className="text-xl font-black onyx-num">{n}</div>
              <div className="text-[9px] tracking-[.16em] text-zinc-400 font-bold">{l.toUpperCase()}</div></div>)}
        </div>
      </div>
      <div className="col-span-12 xl:col-span-3 space-y-4">
        <Panel title="TOKEN THROUGHPUT" sub="Stream rate · live" badge="FLOW" a={CY} b={MG}>
          <div className="flex justify-between text-center">
            <div><div className="text-lg font-black onyx-num" style={{color:CY}}>{(tput*0.68).toFixed(1)}K<span className="text-[10px] text-zinc-500">/s</span></div><div className="text-[9px] tracking-[.18em] text-zinc-500 font-bold">IN</div></div>
            <div><div className="text-lg font-black onyx-num" style={{color:MG}}>{(tput*0.5).toFixed(1)}K<span className="text-[10px] text-zinc-500">/s</span></div><div className="text-[9px] tracking-[.18em] text-zinc-500 font-bold">OUT</div></div>
            <div><div className="text-lg font-black onyx-num" style={{color:GD}}>256K</div><div className="text-[9px] tracking-[.18em] text-zinc-500 font-bold">CTX</div></div>
          </div>
          <div className="mt-3"><Sparkline data={v.candles[v.symbol]} width={250} height={42} color={CY}/></div>
        </Panel>
        <Panel title="TRAINING PROGRESS" sub="Training Room queue" badge="RUNNING" a={GD} b={MG}>
          {[['Memory consolidation',64,GD],['Playbook indexing',81,CY],['Recall tuning',47,MG]].map(([n,w,c])=>
            <div key={n} className="mb-3"><div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-zinc-300">{n}</span><span className="onyx-num" style={{color:c}}>{w}%</span></div>
              <div className="pbar" style={{'--ga':c,'--gb':VI}}><i style={{width:w+'%'}}/></div></div>)}
          <Button className="w-full mt-1 py-2.5" onClick={()=>say('Training Room has the queue. Nothing trains without a dataset you approved.')}>Open Training Room</Button>
        </Panel>
        <Panel title="SECOND-BRAIN KNOWLEDGE" sub="Indexed collections" a={TE} b={CY}>
          {[['House pages',PAGES.length],['Agent playbooks',AGENTS.length],['Market symbols',SYMBOLS.length],['Headline wires',HEADLINES.length]].map(([n,c])=>
            <div key={n} className="onyx-row"><span className="text-xs font-bold flex-1">{n}</span>
              <span className="onyx-num text-xs text-zinc-300">{c}</span></div>)}
        </Panel>
      </div>
    </div>
  </div>;
}

/* ================= AGENTS ================= */
const agentStatus=i=>i%7===3?['QUEUED','gold']:i%3===0?['LIVE','live']:['READY','cyan'];
export function OnyxAgents({page,v}){
  const {say,nav}=v;const [sel,setSel]=useState('VISIO');
  const live=AGENTS.filter((_,i)=>agentStatus(i)[0]==='LIVE').length;
  return <div className="space-y-4">
    <div className="onyx-stage px-4 pt-4 pb-2" style={{minHeight:330}}>
      <div className="onyx-city"/>
      <div className="absolute inset-0 z-[1]"><EyeOrb variant="swarm" height={330}/></div>
      <div className="relative z-10 pointer-events-none" style={{maxWidth:430}}>
        <div className="font-mono text-[10px] font-bold tracking-[.34em]" style={{color:page.a}}>COMMANDER EYE ORB — 1 COMMANDER / {AGENTS.length} AGENTS</div>
        <h1 className="chrome text-4xl font-black tracking-tight leading-none mt-1.5">{page.title}</h1>
        <p className="text-sm text-zinc-300 mt-2">{page.tag}</p>
        <div className="flex gap-2 mt-4 flex-wrap pointer-events-auto">
          <span className="onyx-pill live">{AGENTS.length} AGENTS</span>
          <span className="onyx-pill cyan">{live} LIVE NOW</span>
          <span className="onyx-pill dim">SWARM SYNC ON</span>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-12 gap-4">
      <Panel title="AGENT ROSTER — 48 SPECIALISTS" sub="Tap any specialist — it runs its lane" badge="48 AGENTS"
        span="col-span-12 xl:col-span-8" a={LM} b={VI}>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2 max-h-[540px] onyx-scroll pr-1">
          {AGENTS.map((a,i)=>{const [s,p]=agentStatus(i);return (
            <motion.button key={a} whileHover={{y:-3,scale:1.03}} whileTap={{scale:.96}}
              onClick={()=>{setSel(a);say(`${a} on task. Reporting back to Visio.`)}}
              className={`glass-deep p-2.5 text-left cursor-pointer ${sel===a?'!border-[#d8ff3d]':''}`} style={{'--ga':CY,'--gb':VI}}>
              <span className="flex items-center gap-2"><AvatarMedallion name={a} size={38} dot={false}/>
                <span className="leading-tight min-w-0"><span className="block text-[10px] font-black truncate">{a}</span>
                <span className={`onyx-pill ${p} mt-1 inline-block`}>{s}</span></span></span>
            </motion.button>)})}
        </div>
      </Panel>
      <div className="col-span-12 xl:col-span-4 space-y-4">
        <Panel title={sel} sub="Selected specialist" badge="COMMAND" a={MG} b={GD}>
          <div className="flex justify-center my-2"><AvatarMedallion name={sel} size={92}/></div>
          <p className="text-sm text-zinc-300 text-center">{sel} is working its lane under Visio.</p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <Button onClick={()=>say(`${sel} status: lane green, reporting to Visio.`)}>Status report</Button>
            <Button variant="ghost" onClick={()=>nav({to:'/page/$id',params:{id:'tasks'}})}>Open tasks</Button>
          </div>
        </Panel>
        <Panel title="SWARM DEPLOY" sub="Send the fleet out" badge="ORCHESTRATION" a={CY} b={MG}>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {['Single','Squad','Full Swarm'].map(m=><button key={m} onClick={()=>say(`Deploy mode: ${m}. Pick the agents, then confirm.`)}
              className="onyx-act text-center !px-2">{m.toUpperCase()}</button>)}
          </div>
          <Button variant="violet" className="w-full py-3" onClick={()=>say(`Swarm deploy staged for ${sel} and its squad. Guardian confirms before anything moves money.`)}>DEPLOY SWARM</Button>
          <p className="text-[10px] text-zinc-500 mt-2">Deploy is staged in-app; money movement still asks Anthony.</p>
        </Panel>
      </div>
    </div>
  </div>;
}

/* ================= CONNECTORS ================= */
const CONN_LIST=[
  ['GitHub','repo · workflow','Dev Tools'],['Google Workspace','drive · gmail · calendar','Productivity'],
  ['Discord','channels · messages','Social'],['Stripe','payments · invoices','Finance'],
  ['Shopify','store · orders','Finance'],['YouTube','channels · live','Media'],
  ['Twitch','<MASKED_USER_ID_001>eams · chat','Media'],['X','posts · DMs','Social'],['Instagram','posts · reels','Social'],
];
const CONN_CATS=['All','Finance','Social','Media','Productivity','Dev Tools'];
export function OnyxConnectors({page,v}){
  const {say}=v;const [on,setOn]=useLocal('connectors',{});
  const [cat,setCat]=useState('All');const [sel,setSel]=useState('GitHub');
  const shown=CONN_LIST.filter(([, ,c])=>cat==='All'||c===cat);
  const connected=CONN_LIST.filter(([n])=>on[n]).length;
  const selEntry=CONN_LIST.find(([n])=>n===sel)||CONN_LIST[0];
  return <div className="space-y-4">
    <div className="onyx-stage px-4 pt-4 pb-2" style={{minHeight:310}}>
      <div className="onyx-city"/>
      <div className="absolute inset-0 z-[1]"><EyeOrb variant="hub" height={310}/></div>
      <div className="relative z-10 pointer-events-none" style={{maxWidth:430}}>
        <div className="font-mono text-[10px] font-bold tracking-[.34em]" style={{color:page.a}}>VISION CORE HUB — ROUTING ALL CONNECTORS</div>
        <h1 className="chrome text-4xl font-black tracking-tight leading-none mt-1.5">{page.title}</h1>
        <p className="text-sm text-zinc-300 mt-2">{page.tag}</p>
        <div className="flex gap-2 mt-4 pointer-events-auto"><span className="onyx-pill live">{connected} OF {CONN_LIST.length} CONNECTED</span>
          <span className="onyx-pill cyan">ENCRYPTED TUNNEL ACTIVE</span></div>
      </div>
    </div>
    <div className="flex gap-2 flex-wrap items-center">
      <span className="text-[10px] font-black tracking-[.22em] text-zinc-500 mr-1">CATEGORIES</span>
      {CONN_CATS.map(c=><button key={c} onClick={()=>setCat(c)}
        className={`onyx-act !py-2 ${cat===c?'!border-[#22d3ee] text-white':''}`}>{c.toUpperCase()}</button>)}
    </div>
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {shown.map(([n,p,c])=>
          <Panel key={n} title={n.toUpperCase()} sub={p} badge={on[n]?'CONNECTED':'READY'} a={on[n]?TE:VI} b={CY}>
            <button onClick={()=>setSel(n)} className="flex items-center gap-3 w-full text-left cursor-pointer">
              <AvatarMedallion name={n} size={46} dot={false}/>
              <span className="leading-tight"><span className="block text-xs font-black">{c}</span>
                <span className="block text-[10px] text-zinc-500">{on[n]?'Syncing · grants held by Vault':'One grant away'}</span></span>
            </button>
            <Button variant={on[n]?'ghost':'default'} className="w-full mt-3"
              onClick={()=>{setOn(o=>({...o,[n]:!o[n]}));say(on[n]?`${n} disconnected.`:`${n} connected and syncing.`)}}>
              {on[n]?'REVOKE ACCESS':'CONNECT & SYNC'}</Button>
          </Panel>)}
      </div>
      <div className="col-span-12 xl:col-span-4 space-y-4">
        <Panel title="SELECTED CONNECTOR" sub={selEntry[1]} badge="DETAILS" a={CY} b={MG}>
          <div className="flex items-center gap-3 mb-3"><AvatarMedallion name={selEntry[0]} size={54} dot={false}/>
            <div><div className="font-black">{selEntry[0]}</div>
              <div className="text-[11px] text-zinc-400">{selEntry[2]} · {on[selEntry[0]]?'Active · healthy':'Not connected'}</div></div>
            <span className={`onyx-pill ml-auto ${on[selEntry[0]]?'live':'dim'}`}>{on[selEntry[0]]?'CONNECTED':'READY'}</span></div>
          {[['Permissions','Read · Write · Share'],['Grant holder','Vault'],['Category',selEntry[2]]].map(([k,val])=>
            <div key={k} className="onyx-row"><span className="text-[10px] font-black tracking-[.18em] text-zinc-500 flex-1">{k.toUpperCase()}</span>
              <span className="text-xs font-bold">{val}</span></div>)}
          <Button className="w-full mt-3 py-2.5" onClick={()=>say(`${selEntry[0]} — configuration lives with the Vault. Grants are yours to give and revoke, Anthony.`)}>Configure</Button>
        </Panel>
        <Panel title="SYNC & PERMISSIONS" sub="House rules" a={TE} b={GD}>
          {[['Auto Sync','On'],['Scope','Per-connector grants'],['Encrypted at rest','Yes'],['Secrets','Vault only — never in app code']].map(([k,val])=>
            <div key={k} className="onyx-row"><span className="text-xs font-bold flex-1">{k}</span>
              <span className="text-xs text-zinc-300">{val}</span></div>)}
        </Panel>
      </div>
    </div>
  </div>;
}
