import React,{useEffect,useMemo,useRef,useState,createContext,useContext} from 'react';
import {createRootRoute,createRoute,createRouter,RouterProvider,Link,useNavigate,useParams,Outlet,createHashHistory} from '@tanstack/react-router';
import {motion,AnimatePresence} from 'framer-motion';
import {PAGES,AGENTS,SYMBOLS,HEADLINES} from './data.js';
import {useMarket,useLocal,speak} from './market.js';
import {Button,Card,Input,Badge,Switch,Widget,ActionWidget,CandleChart,OrderBook,ExecutionDeck,Guide,fmt} from './widgets.jsx';

const Ctx=createContext(null);const useV=()=>useContext(Ctx);
const PAGE_WIDGETS={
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
  return <Ctx.Provider value={ctx}><div className="flex h-screen w-screen overflow-hidden bg-[#050607]">
    <aside className="w-[228px] shrink-0 hidden md:flex flex-col m-2 mr-0 rounded-2xl border border-white/10 bg-[#0a0c0f]/95 shadow-[0_24px_60px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.08)] overflow-hidden">
      <nav className="flex-1 overflow-y-auto px-3 py-4">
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
    </main>
    <AnimatePresence>{cmd&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24" onClick={()=>setCmd(false)}>
      <motion.div initial={{y:-24,scale:.97}} animate={{y:0,scale:1}} transition={{type:'spring',stiffness:400,damping:28}} className="glass rounded-3xl w-[min(560px,92vw)] p-4 relative" onClick={e=>e.stopPropagation()}>
        <Input autoFocus placeholder="Search pages + actions…" value={q} onChange={e=>setQ(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'){const p=PAGES.find(p=>p.title.toLowerCase().includes(q.toLowerCase()));if(p){nav({to:'/page/$id',params:{id:p.id}});setCmd(false)}}}}/>
        <div className="mt-3 max-h-72 overflow-y-auto">{PAGES.filter(p=>p.title.toLowerCase().includes(q.toLowerCase())).map(p=>
          <button key={p.id} className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 text-sm cursor-pointer" onClick={()=>{nav({to:'/page/$id',params:{id:p.id}});setCmd(false)}}>
          <span className="font-mono text-[#14e0c8] text-xs mr-2">{String(p.n).padStart(2,'0')}</span>{p.title}</button>)}</div>
      </motion.div></motion.div>}</AnimatePresence>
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

function Hero({page,children}){
  return <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{type:'spring',stiffness:260,damping:26}}>
    <div className="relative rounded-[2rem] overflow-hidden border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,.7)] mb-4 min-h-[180px]">
      <img src={page.img} alt="" className="absolute inset-0 w-full h-full object-cover"/>
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent"/>
      <div className="absolute inset-y-0 w-1/3 bg-white/10 blur-2xl sheen pointer-events-none"/>
      <div className="relative p-6 flex flex-col justify-end min-h-[180px]">
        <div className="font-mono text-xs text-[#d8ff3d] tracking-[.25em]">VISION OS</div>
        <h1 className="text-4xl font-black tracking-tight drop-shadow-[0_4px_18px_rgba(0,0,0,.9)]">{page.title}</h1>
        {children}</div></div></motion.div>;
}
const Grid=({children})=><div className="grid grid-cols-12 gap-4">{children}</div>;

function LoginPage({page}){const{say,nav}=useV();const[u,setU]=useState(''),[pw,setPw]=useState(''),[show,setShow]=useState(false);
  const go=()=>{if(!u||!pw)return say('Username and password first.');setPw('');say(`Welcome back, ${u}.`);nav({to:'/page/$id',params:{id:'overview'}})};
  return <><Hero page={page}/><Grid><Widget title="WELCOME BACK" sub="Google / GitHub / owner entry" span="lg:col-span-5" badge="VISION">
    <div className="space-y-3"><Input placeholder="Username" value={u} onChange={e=>setU(e.target.value)} autoComplete="username"/>
    <div className="relative"><Input type={show?'text':'password'} placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()} autoComplete="current-password"/>
    <button className="absolute right-3 top-2.5 text-xs cursor-pointer" onClick={()=>setShow(s=>!s)}>{show?'Hide':'Show'}</button></div>
    <Button className="w-full py-3" onClick={go}>LOG IN</Button>
    <div className="grid grid-cols-2 gap-2"><Button variant="ghost" onClick={()=>say('Google sign-in opens in the secure browser window.')}>G · Google</Button>
    <Button variant="ghost" onClick={()=>say('GitHub sign-in opens in the secure browser window.')}>◆ · GitHub</Button></div>
    <Button variant="violet" className="w-full" onClick={()=>nav({to:'/page/$id',params:{id:'account-setup'}})}>CREATE ACCOUNT</Button></div></Widget>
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
    {AGENTS.map((a,i)=><motion.button key={a} whileHover={{y:-4,scale:1.04}} whileTap={{scale:.95}} onClick={()=>{setSel(a);say(`${a} on task. Reporting back to Visio.`)}} className="glass rounded-2xl p-2 text-center cursor-pointer relative">
      <img src={`./assets-vision-ui/faces/face-${String(i%30+1).padStart(2,'0')}.jpg`} alt="" className="w-full h-16 object-cover rounded-xl"/>
      <div className="text-[9px] font-black mt-1.5 leading-tight">{a}</div><div className="text-[9px] text-[#14e0c8]">● READY</div></motion.button>)}</div></Widget>
  <Widget title={sel||'VISIO'} sub="Command lane" span="lg:col-span-4" badge="COMMAND">
    <div className="orb w-24 h-24 rounded-full mx-auto my-3"/><p className="text-sm text-zinc-300 text-center">{sel?`${sel} is working its lane under Visio.`:'Visio commands the fleet. Pick an agent.'}</p>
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
    <div className="h-24 rounded-2xl bg-gradient-to-br from-[#6d28ff]/50 via-black to-[#14e0c8]/40 flex items-center justify-center text-3xl font-black rainbow">V</div>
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

function GenericPage({page}){const{say,log}=useV();const widgets=PAGE_WIDGETS[page.id]||[[page.title+' Core','Main lane','VISIO'],['Agent Lane','Owning team','ORCHESTRATION'],['Schedule','Hourly routines','OFFLINE WORKERS'],['Receipts','Work log','LEDGER']];
  return <><Hero page={page}/><Grid>
    {widgets.map(([t,s,a],i)=><ActionWidget key={t} title={t} sub={s} agent={a} say={say} span={i%3===0?'lg:col-span-5':'lg:col-span-3'}/>)}
    <Widget title="LIVE LOG" sub="Every run reports here" span="lg:col-span-4" badge="LOG">
      <div className="space-y-1.5 max-h-40 overflow-y-auto">{log.slice(0,6).map((l,i)=><div key={i} className="text-xs text-zinc-300"><span className="font-mono text-[#14e0c8]">{l.at}</span> {l.t}</div>)}</div></Widget>
  </Grid></>}

function FlowPage({page}){const{say,nav}=useV();const[age,setAge]=useState('');
  if(page.id==='download')return <><Hero page={page}><p className="text-zinc-200 mt-1">Mac · Phone · Computer · GitHub repo</p></Hero><Grid>
    {[['Download for Mac','Vision desktop'],['Download for Phone','Play Store build'],['Download for Computer','Windows / Linux'],['GitHub Repo','Source + releases']].map(([t,s])=>
    <Widget key={t} title={t.toUpperCase()} sub={s} span="lg:col-span-3"><Button variant="violet" className="w-full" onClick={()=>say(`${t} — package building from the release lane.`)}>{t}</Button></Widget>)}
    <Widget title="ENTER VISION" sub="Already have it?" span="lg:col-span-12"><Button className="w-full py-3" onClick={()=>nav({to:'/page/$id',params:{id:'login'}})}>Open Vision →</Button></Widget></Grid></>;
  if(page.id==='age')return <><Hero page={page}/><Grid><Widget title="AGE VERIFICATION" sub="21+ operator check" span="lg:col-span-6" badge="VISION">
    <Input placeholder="Birth year" inputMode="numeric" value={age} onChange={e=>setAge(e.target.value)}/>
    <Button className="w-full py-3 mt-3" onClick={()=>{const y=parseInt(age);if(y&&new Date().getFullYear()-y>=21){say('Verified. Welcome, operator.');nav({to:'/page/$id',params:{id:'account-setup'}})}else say('Enter a valid birth year, 21+.')}}>CONTINUE</Button></Widget></Grid></>;
  if(page.id==='splash')return <><Hero page={page}/><Grid><Widget title="VISION" sub="Loading your command deck…" span="lg:col-span-12">
    <div className="orb w-28 h-28 rounded-full mx-auto my-4"/>
    <motion.div className="h-2 rounded-full bg-gradient-to-r from-[#d8ff3d] via-[#14e0c8] to-[#ff2ea6]" initial={{width:'4%'}} animate={{width:'100%'}} transition={{duration:1.6}}
      onAnimationComplete={()=>nav({to:'/page/$id',params:{id:'overview'}})}/></Widget></Grid></>;
  return <GenericPage page={page}/>}

function PageView(){const{id}=useParams({from:'/page/$id'});const page=PAGES.find(p=>p.id===id)||PAGES[6];
  useEffect(()=>{scrollTo(0,0)},[id]);
  const key=page.id;
  return <motion.div key={key} initial={{opacity:0,x:24}} animate={{opacity:1,x:0}} transition={{type:'spring',stiffness:300,damping:28}}>
    {key==='login'?<LoginPage page={page}/>:key==='account-setup'?<SetupPage page={page}/>:key==='permissions'?<PermissionsPage page={page}/>
    :key==='agents'||key==='team'?<AgentsPage page={page}/>:key==='trading'?<TradingPage page={page}/>:key==='memecoin'?<TradingPage page={page} memecoin/>
    :key==='browser'?<BrowserPage page={page}/>:key==='studio'||key==='content'?<StudioPage page={page}/>:key==='code'?<CodePage page={page}/>
    :key==='connectors'?<ConnectorsPage page={page}/>:key==='tasks'?<TasksPage page={page}/>:key==='stores'?<StoresPage page={page}/>
    :key==='news'?<NewsPage page={page}/>:key==='settings'?<SettingsPage page={page}/>
    :['download','age','splash'].includes(key)?<FlowPage page={page}/>:<GenericPage page={page}/>}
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
