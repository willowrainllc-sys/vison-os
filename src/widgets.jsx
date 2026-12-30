import React,{useEffect,useRef,useState} from 'react';
import {motion,AnimatePresence} from 'framer-motion';
import {Button,Button3D,Button3DLink,Card,Input,Badge,Switch,AvatarMedallion} from './components/ui/ui.jsx';
import {speak} from './market.js';
export const fmt=(s,p)=>p>=1000?p.toLocaleString(undefined,{maximumFractionDigits:0}):p>=1?p.toFixed(2):p.toPrecision(3);

export function CandleChart({data=[],symbol,onPick,height=260}){
  const ref=useRef();
  useEffect(()=>{const cv=ref.current;if(!cv||!data.length)return;const dpr=devicePixelRatio||1;const w=cv.clientWidth,h=height;
    cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
    const hi=Math.max(...data.map(d=>d.h)),lo=Math.min(...data.map(d=>d.l)),rg=hi-lo||1;
    x.strokeStyle='rgba(255,255,255,.07)';for(let i=1;i<6;i++){x.beginPath();x.moveTo(0,h*i/6);x.lineTo(w,h*i/6);x.stroke()}
    const cw=w/data.length;
    data.forEach((d,i)=>{const up=d.c>=d.o,col=up?'#14e0c8':'#ff2e63';const Y=v=>h-((v-lo)/rg)*(h-24)-12;
      x.strokeStyle=col;x.fillStyle=col;x.beginPath();x.moveTo(i*cw+cw/2,Y(d.h));x.lineTo(i*cw+cw/2,Y(d.l));x.stroke();
      const t=Y(Math.max(d.o,d.c)),b=Y(Math.min(d.o,d.c));x.shadowColor=col;x.shadowBlur=6;x.fillRect(i*cw+1,t,Math.max(2,cw-2),Math.max(2,b-t));x.shadowBlur=0});
    // EMA line
    x.strokeStyle='#ffb020';x.lineWidth=1.6;x.beginPath();let ema=data[0].c;
    data.forEach((d,i)=>{ema=ema+(d.c-ema)*.12;const Y=h-((ema-lo)/rg)*(h-24)-12;i?x.lineTo(i*cw+cw/2,Y):x.moveTo(i*cw+cw/2,Y)});x.stroke();
  },[data,height]);
  return <canvas ref={ref} onClick={()=>onPick&&onPick(symbol)} style={{width:'100%',height}} className="cursor-crosshair rounded-xl bg-black/40"/>;
}
export function OrderBook({price,symbol}){
  const rows=Array.from({length:8},(_,i)=>({p:price*(1+(8-i)*.0008),q:(Math.random()*9+1).toFixed(2)}));
  const bids=Array.from({length:8},(_,i)=>({p:price*(1-(i+1)*.0008),q:(Math.random()*9+1).toFixed(2)}));
  const Row=({r,c})=><div className="flex justify-between font-mono text-[11px] relative"><span className="absolute inset-y-0 right-0 opacity-20" style={{width:`${r.q*9}%`,background:c}}/><span style={{color:c}}>{fmt(symbol,r.p)}</span><span className="text-zinc-300">{r.q}</span></div>;
  return <div className="space-y-0.5">{rows.map((r,i)=><Row key={i} r={r} c="#ff2e63"/>)}
    <div className="text-center font-mono font-black text-[#14e0c8] py-1 border-y border-white/10">{fmt(symbol,price)}</div>
    {bids.map((r,i)=><Row key={i} r={r} c="#14e0c8"/>)}</div>;
}
export function ExecutionDeck({symbol,price,onOrder}){
  const [amount,setAmount]=useState('0.14'),[tp,setTp]=useState(''),[sl,setSl]=useState('');
  return <div className="space-y-3">
    <div className="grid grid-cols-3 gap-2"><label className="text-[10px] text-zinc-400">AMOUNT<Input value={amount} onChange={e=>setAmount(e.target.value)} inputMode="decimal"/></label>
    <label className="text-[10px] text-zinc-400">TAKE PROFIT<Input value={tp} onChange={e=>setTp(e.target.value)} placeholder="Optional"/></label>
    <label className="text-[10px] text-zinc-400">STOP LOSS<Input value={sl} onChange={e=>setSl(e.target.value)} placeholder="Optional"/></label></div>
    <div className="grid grid-cols-2 gap-3">
      <Button variant="buy" className="py-3 text-sm" onClick={()=>onOrder({side:'BUY',symbol,amount:parseFloat(amount)||0,price,tp,sl})}>LONG / BUY<div className="font-mono text-[10px] opacity-90">{fmt(symbol,price)}</div></Button>
      <Button variant="sell" className="py-3 text-sm" onClick={()=>onOrder({side:'SELL',symbol,amount:parseFloat(amount)||0,price,tp,sl})}>SHORT / SELL<div className="font-mono text-[10px] opacity-90">{fmt(symbol,price)}</div></Button>
    </div></div>;
}
export function Guide({line,voiceOn}){
  const words=line.split(' ');const [n,setN]=useState(0);
  useEffect(()=>{setN(0);const t=setInterval(()=>setN(v=>{if(v>=words.length){clearInterval(t);return v}return v+1}),190);return()=>clearInterval(t)},[line]);
  return <motion.button whileHover={{scale:1.02}} whileTap={{scale:.98}} onClick={()=>speak(line,voiceOn)}
    className="glass rounded-3xl rounded-bl-md px-5 py-4 text-left max-w-md cursor-pointer">
    <div className="text-[10px] font-black tracking-widest text-[#ff2ea6] mb-1">VISION GUIDE · TAP TO HEAR HER</div>
    <p className="text-lg font-semibold leading-snug">{words.slice(0,n).join(' ')}<span className="animate-pulse text-[#14e0c8]">▌</span></p></motion.button>;
}
export function Widget({title,sub,children,span='lg:col-span-4',badge}){
  return <Card className={`col-span-12 ${span}`}>
    <div className="flex items-center justify-between mb-3 relative z-10"><div><h3 className="text-xs font-black tracking-widest">{title}</h3>{sub&&<p className="text-[11px] text-zinc-400">{sub}</p>}</div>{badge&&<Badge>{badge}</Badge>}</div>
    <div className="relative z-10">{children}</div></Card>;
}
export function ActionWidget({title,sub,agent,say,span}){
  const [state,setState]=useState('Ready'),[sched,setSched]=useState(false),[runs,setRuns]=useState(0);
  const run=()=>{setState('Working…');setTimeout(()=>{setRuns(r=>r+1);setState('Done ✓ '+new Date().toLocaleTimeString());say(`${title} done. ${agent} reported back.`)},650)};
  return <Widget title={title} sub={sub} span={span} badge={agent}>
    <div className="flex items-center gap-2 flex-wrap"><Button onClick={run}>Run it</Button>
    <Button variant="ghost" onClick={()=>{setSched(s=>!s);say(sched?`${title} schedule off.`:`${title} runs every hour.`)}}>{sched?'Every hour ✓':'Every hour'}</Button>
    <span className="text-[11px] text-zinc-400">{state}{runs?` · ${runs} run${runs>1?'s':''}`:''}</span></div></Widget>;
}
export function Sparkline({data=[],width=260,height=64,color='#14e0c8'}){
  const ref=useRef();
  useEffect(()=>{const cv=ref.current;if(!cv||data.length<2)return;const dpr=devicePixelRatio||1;
    cv.width=width*dpr;cv.height=height*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
    const vals=data.map(d=>d.c),hi=Math.max(...vals),lo=Math.min(...vals),rg=hi-lo||1;
    const X=i=>i/(vals.length-1)*(width-8)+4,Y=v=>height-6-((v-lo)/rg)*(height-14);
    const fill=x.createLinearGradient(0,0,0,height);fill.addColorStop(0,color+'55');fill.addColorStop(1,color+'00');
    x.beginPath();vals.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));
    x.lineTo(X(vals.length-1),height);x.lineTo(X(0),height);x.closePath();x.fillStyle=fill;x.fill();
    x.beginPath();vals.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));
    x.strokeStyle=color;x.lineWidth=2.2;x.shadowColor=color;x.shadowBlur=8;x.stroke();x.shadowBlur=0;
    x.fillStyle='#f7f8f2';x.beginPath();x.arc(X(vals.length-1),Y(vals[vals.length-1]),3.4,0,7);x.fill();
  },[data,width,height,color]);
  return <canvas ref={ref} style={{width,height}} className="max-w-full"/>;
}
export function StatChip({label,value,sub,accent='#14e0c8'}){
  return <div className="chip3d px-4 py-3 min-w-[128px]">
    <div className="text-[9px] font-black tracking-[.2em]" style={{color:accent}}>{label}</div>
    <div className="text-xl font-black leading-tight mt-0.5">{value}</div>
    {sub&&<div className="text-[10px] text-zinc-400">{sub}</div>}</div>;
}
export {Button,Button3D,Button3DLink,Card,Input,Badge,Switch,AvatarMedallion,motion,AnimatePresence};
