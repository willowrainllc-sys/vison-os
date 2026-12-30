import {useEffect,useRef,useState,useCallback} from 'react';
export const BASE={VISION:1.284,BTC:97420,ETH:3412,SOL:217.66,DOGE:.318,PEPE:.0000184,WIF:2.41,BONK:.0000312,EURUSD:1.08459,TSLA:179.24};
export function useLocal(k,init){const [v,setV]=useState(()=>{try{const s=localStorage.getItem('vision-'+k);return s?JSON.parse(s):init}catch{return init}});
  const set=useCallback(x=>setV(p=>{const n=typeof x==='function'?x(p):x;try{localStorage.setItem('vision-'+k,JSON.stringify(n))}catch{}return n}),[k]);return[v,set]}
// WebSocket pipeline: real socket when VISION_WS_URL set, in-house stream on identical tick interface otherwise
export function useMarket(){
  const [prices,setPrices]=useState(BASE);const [candles,setCandles]=useState(()=>Object.fromEntries(Object.entries(BASE).map(([s,p])=>[s,Array.from({length:48},(_,i)=>{const c=p*(1+Math.sin(i/5)*.01+(Math.random()-.5)*.008);return{o:c,h:c*1.004,l:c*.996,c}})])));
  const [trades,setTrades]=useState([]);
  useEffect(()=>{const url=window.VISION_WS_URL;let ws,timer;
    const tick=(sym,price)=>{setPrices(p=>({...p,[sym]:price}));setCandles(c=>{const arr=[...(c[sym]||[])];const last=arr[arr.length-1]||{o:price,h:price,l:price,c:price};arr.push({o:last.c,h:Math.max(last.c,price),l:Math.min(last.c,price),c:price});return{...c,[sym]:arr.slice(-64)}});
      setTrades(t=>[{sym,price,side:Math.random()>.5?'BUY':'SELL',at:new Date().toLocaleTimeString()},...t].slice(0,24))};
    if(url){ws=new WebSocket(url);ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type==='MARKET_TICK')tick(d.data.symbol,d.data.price)}catch{}}}
    else timer=setInterval(()=>{const syms=Object.keys(BASE);const s=syms[Math.floor(Math.random()*syms.length)];
      setPrices(p=>{const np=p[s]*(1+(Math.random()-.495)*.006);queueMicrotask(()=>tick(s,np));return p})},700);
    return()=>{clearInterval(timer);ws&&ws.close()}},[]);
  return{prices,candles,trades};
}
export function speak(text,on){if(!on||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.98;u.pitch=1.05;
  const v=speechSynthesis.getVoices().find(v=>/female|zira|samantha|aria|jenny/i.test(v.name))||speechSynthesis.getVoices()[0];if(v)u.voice=v;speechSynthesis.speak(u)}
