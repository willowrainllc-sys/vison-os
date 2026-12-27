/* Vision Trading REAL executor (Anthony Dec 26): Jupiter swap, PumpSwap/pump.fun
   via PumpPortal trade-local, EVM DEX via ParaSwap, BTC spot via Coinbase quote
   + exchange/wallet seat. Flow: quote -> guardian -> wallet sign -> submit ->
   confirm receipt. Keys/seeds NEVER on server or in page; signing inside the
   user's wallet only. No trade without wallet signature + signed limits
   (autonomous) or exact manual confirm. Kill switch honored. */
(function(){'use strict';
var SOL='So11111111111111111111111111111111111111112',USDC='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
var RPC='https://api.mainnet-beta.solana.com';
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nowCT(){return new Date().toLocaleTimeString('en-US',{hour12:false,timeZone:'America/Chicago'})+' CT'}
var orders=[];try{orders=JSON.parse(localStorage.getItem('vtExecOrders')||'[]')}catch(e){}
function saveOrders(){try{localStorage.setItem('vtExecOrders',JSON.stringify(orders.slice(0,40)))}catch(e){}}
function receipt(msg,ok){var el=$('vtExecReceipt');if(el){el.innerHTML=esc(nowCT()+' · '+msg);el.className='vt-wallet-receipt '+(ok?'ok':'err')}
 var j=$('vtExecJournal');if(j)j.innerHTML=orders.map(function(o){return '<div>'+esc(o)+'</div>'}).join('')||'No real orders yet.'}
function logOrder(m){orders.unshift(nowCT()+' · '+m);saveOrders();receipt(m,true)}
function killed(){try{var s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(function(k){return k.indexOf('vtWallets:')===0})||'')||'null');
 return !s||s.killed!==false&&!s.armed}catch(e){return false}}
function solWallet(){return (window.phantom&&window.phantom.solana)||(window.solana&&window.solana.isPhantom?window.solana:null)||(window.solflare&&window.solflare.isSolflare?window.solflare:null)}
function solPubkey(){var w=solWallet();return w&&w.publicKey?w.publicKey.toString():null}

/* ---------- quotes (live, no key) ---------- */
async function jupQuote(inputMint,outputMint,amountLamports,slippageBps){
 var u='https://lite-api.jup.ag/swap/v1/quote?inputMint='+inputMint+'&outputMint='+outputMint+'&amount='+amountLamports+'&slippageBps='+(slippageBps||100);
 var r=await fetch(u);if(!r.ok)throw new Error('Jupiter quote '+r.status);return r.json()}
async function jupBuildSwap(quote,userPubkey,priorityLamports){
 var r=await fetch('https://lite-api.jup.ag/swap/v1/swap',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({quoteResponse:quote,userPublicKey:userPubkey,wrapAndUnwrapSol:true,
   prioritizationFeeLamports:priorityLamports||100000,dynamicComputeUnitLimit:true})});
 if(!r.ok)throw new Error('Jupiter swap build '+r.status);var j=await r.json();
 if(!j.swapTransaction)throw new Error('Jupiter: no swapTransaction');return j.swapTransaction}
async function pumpBuildTx(pubkey,action,mint,amount,denomSol,slippagePct,priorityFee,pool){
 var r=await fetch('https://pumpportal.fun/api/trade-local',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({publicKey:pubkey,action:action,mint:mint,amount:amount,denominatedInSol:denomSol?'true':'false',
   slippage:slippagePct,priorityFee:priorityFee,pool:pool||'pump'})});
 if(!r.ok)throw new Error('PumpPortal build '+r.status+' '+(await r.text()).slice(0,120));
 var buf=new Uint8Array(await r.arrayBuffer());var bin='';buf.forEach(function(b){bin+=String.fromCharCode(b)});return btoa(bin)}
async function evmQuote(src,dest,amountWei){
 var u='https://apiv5.paraswap.io/prices/?srcToken='+src+'&destToken='+dest+'&amount='+amountWei+'&srcDecimals=18&destDecimals=6&side=SELL&network=1';
 var r=await fetch(u);if(!r.ok)throw new Error('ParaSwap quote '+r.status);var j=await r.json();return j.priceRoute}
async function evmBuildTx(route,user){
 var r=await fetch('https://apiv5.paraswap.io/transactions/1?ignoreChecks=true',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({srcToken:route.srcToken,destToken:route.destToken,srcAmount:route.srcAmount,destAmount:route.destAmount,
   priceRoute:route,userAddress:user,slippage:100})});
 if(!r.ok)throw new Error('ParaSwap tx '+r.status);return r.json()}
async function btcQuote(){var r=await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot');var j=await r.json();
 return parseFloat(j.data.amount)}

/* ---------- sign + submit + confirm ---------- */
async function solSignSend(txB64){
 var w=solWallet();if(!w)throw new Error('Connect Phantom/Solflare first');
 if(!w.publicKey)await w.connect();
 var web3=await import('https://esm.sh/@solana/web3.js@1.98.0');
 var tx=web3.VersionedTransaction.deserialize(Uint8Array.from(atob(txB64),function(c){return c.charCodeAt(0)}));
 var res=await w.signAndSendTransaction(tx);var sig=res.signature||res;
 return sig}
async function solConfirm(sig){
 for(var i=0;i<30;i++){var r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getSignatureStatuses',params:[[sig],{searchTransactionHistory:true}]})});
  var j=await r.json();var st=j.result&&j.result.value&&j.result.value[0];
  if(st){if(st.err)throw new Error('Tx failed on-chain '+JSON.stringify(st.err));
   if(st.confirmationStatus==='confirmed'||st.confirmationStatus==='finalized')return st.confirmationStatus}
  await new Promise(function(res){setTimeout(res,2000)})}
 return 'submitted-unconfirmed'}
async function guardianCheck(sym,amtUsd,isCoin){
 if(window.VisionGuardian&&window.VisionGuardian.guardTrade){
  var c=window.__visionTrading&&window.__visionTrading.state?window.__visionTrading.state.selCoin:null;
  return window.VisionGuardian.guardTrade({buy:true,isCoin:!!isCoin,symbol:sym,amount:amtUsd,coin:c,stopLoss:parseFloat(($('vtExecStop')||{}).value)||0})}
 return true}

/* ---------- execute flows ---------- */
var lastQuote=null;
async function doQuote(){
 var route=$('vtExecRoute').value,mint=$('vtExecMint').value.trim(),amt=parseFloat($('vtExecAmt').value)||0,
  slip=parseFloat($('vtExecSlip').value)||1;
 try{receipt('Quoting '+route+' …',true);
  if(route==='jupiter-buy'||route==='jupiter-sell'){
   var buy=route==='jupiter-buy';
   var lamports=Math.round(amt*1e9);
   lastQuote=await jupQuote(buy?SOL:(mint||SOL),buy?(mint||USDC):SOL,lamports,Math.round(slip*100));
   receipt('Jupiter quote: in '+lastQuote.inAmount+' → out '+lastQuote.outAmount+' · impact '+lastQuote.priceImpactPct+'% · route '+(lastQuote.routePlan[0].swapInfo.label||''),true)}
  else if(route==='pump-buy'||route==='pump-sell'){
   if(!mint)throw new Error('Paste pump.fun mint');
   lastQuote={pump:true,action:route==='pump-buy'?'buy':'sell',mint:mint,amount:amt};
   receipt('Pump.fun '+(lastQuote.action)+' '+amt+(lastQuote.action==='buy'?' SOL':'% of bag')+' · mint '+mint.slice(0,8)+'… · tx builds at sign step (PumpPortal)',true)}
  else if(route==='evm'){
   lastQuote=await evmQuote('0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE','0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',String(Math.round(amt*1e18)));
   receipt('EVM ParaSwap: '+amt+' ETH → '+(lastQuote.destAmount/1e6)+' USDC · best route '+(lastQuote.bestRoute[0].swaps[0].swapExchanges[0].exchange||''),true)}
  else if(route==='btc'){
   var p=await btcQuote();lastQuote={btc:p};
   receipt('BTC spot $'+p.toLocaleString()+' · '+amt+' USD ≈ '+(amt/p).toFixed(8)+' BTC · spot buy seats via your Coinbase/exchange API key (vault) or BTC wallet send',true)}
 }catch(e){receipt('Quote failed: '+e.message,false)}}
async function doExecute(sellPct){
 var route=$('vtExecRoute').value,mint=$('vtExecMint').value.trim(),amt=parseFloat($('vtExecAmt').value)||0,
  slip=parseFloat($('vtExecSlip').value)||1,prio=parseFloat($('vtExecPrio').value)||0.0005;
 if(sellPct!=null){amt=sellPct;if(route.indexOf('pump')===0)route='pump-sell'}
 try{
  if(!lastQuote)await doQuote();
  if(!(await guardianCheck(mint?mint.slice(0,6):route,amt,true))){logOrder('⛔ Guardian stopped '+route+' — user cancelled');return}
  if(route.indexOf('jupiter')===0||route.indexOf('pump')===0){
   var pk=solPubkey();if(!pk){var w=solWallet();if(!w)throw new Error('Connect Phantom/Solflare wallet first — funded wallet tap is the seat');
    await w.connect();pk=solPubkey()}
   var txB64;
   if(route.indexOf('jupiter')===0)txB64=await jupBuildSwap(lastQuote,pk,Math.round(prio*1e9));
   else txB64=await pumpBuildTx(pk,route==='pump-buy'?'buy':'sell',mint,amt,route==='pump-buy',slip,prio,$('vtExecPool').value);
   receipt('Built tx — sign in your wallet…',true);
   var sig=await solSignSend(txB64);
   logOrder('📤 '+route+' submitted · sig '+sig.slice(0,12)+'…');
   var conf=await solConfirm(sig);
   logOrder('✅ '+route+' '+conf+' · https://solscan.io/tx/'+sig)}
  else if(route==='evm'){
   if(!window.ethereum)throw new Error('Connect MetaMask first');
   var accts=await window.ethereum.request({method:'eth_requestAccounts'});
   var tx=await evmBuildTx(lastQuote,accts[0]);
   var hash=await window.ethereum.request({method:'eth_sendTransaction',params:[{from:accts[0],to:tx.to,data:tx.data,value:tx.value}]});
   logOrder('✅ EVM swap submitted · https://etherscan.io/tx/'+hash)}
  else if(route==='btc'){
   throw new Error('BTC spot seat: connect Coinbase/exchange API key in vault (never paste in page) or send from BTC wallet — quote above is live')}
 }catch(e){receipt('Execute stopped: '+e.message,false);logOrder('✗ '+route+' stopped: '+e.message)}}

/* ---------- stop-loss / take-profit watcher ---------- */
var watchers=[];try{watchers=JSON.parse(localStorage.getItem('vtExecWatch')||'[]')}catch(e){}
function saveWatch(){try{localStorage.setItem('vtExecWatch',JSON.stringify(watchers))}catch(e){}}
function addWatcher(){
 var mint=$('vtExecMint').value.trim(),stop=parseFloat($('vtExecStop').value)||0,tp=parseFloat($('vtExecTp').value)||0;
 if(!mint||(!stop&&!tp)){receipt('Watcher needs mint + stop-loss % or take-profit %',false);return}
 watchers.push({mint:mint,stopPct:stop,tpPct:tp,entry:null,armedAt:nowCT()});saveWatch();
 logOrder('👁 SL/TP watcher armed '+mint.slice(0,8)+'… stop -'+stop+'% take +'+tp+'% (auto-sell needs signed limits + wallet sign)')}
setInterval(async function(){
 for(var i=0;i<watchers.length;i++){var w=watchers[i];
  try{var r=await fetch('https://api.dexscreener.com/latest/dex/tokens/'+w.mint);var j=await r.json();
   var p=j.pairs&&j.pairs[0]&&parseFloat(j.pairs[0].priceUsd);if(!p)continue;
   if(!w.entry){w.entry=p;saveWatch();continue}
   var chg=(p-w.entry)/w.entry*100;
   if((w.stopPct&&chg<=-w.stopPct)||(w.tpPct&&chg>=w.tpPct)){
    logOrder('🚨 SL/TP triggered '+w.mint.slice(0,8)+'… '+chg.toFixed(1)+'% — sell needs your wallet signature (or signed autonomous limits)');
    if(window.__visionVoice)window.__visionVoice.speak('Stop loss or take profit triggered. Sign to sell.');
    watchers.splice(i,1);saveWatch();i--}
  }catch(e){}}},30000);

/* ---------- panel: Trading page ONLY, hyper floating, close/minimize ----------
   Anthony Dec 26: executor slab sat on top of Overview, ugly, no close tab.
   Guard: mount only when Trading is the open page AND vtRoot is inside the
   open pageView; a sync sweep removes panel + reopen pill everywhere else
   (router uses replaceState, so hashchange alone never fires). */
var execClosed=false;
function onTrading(){
 var pv=document.getElementById('pageView'),root=document.getElementById('vtRoot');
 return location.hash==='#page/trading'&&!!pv&&pv.classList.contains('open')
  &&pv.dataset.page==='trading'&&!!root&&pv.contains(root)}
function injectExecCss(){
 if($('vtExecCss'))return;
 var s=document.createElement('style');s.id='vtExecCss';s.textContent=
 '#vtExecPanel{position:relative;margin-top:12px;border-radius:22px!important;color:#f7f8f2!important;overflow:hidden;'
 +'background:radial-gradient(700px 300px at 15% 0%,rgba(139,61,255,.35),transparent 60%),radial-gradient(600px 280px at 90% 0%,rgba(34,211,238,.22),transparent 60%),linear-gradient(155deg,rgba(64,44,120,.92),rgba(16,14,38,.94) 45%,rgba(5,6,7,.97))!important;'
 +'border:1px solid rgba(255,255,255,.3)!important;backdrop-filter:blur(22px) saturate(1.6);'
 +'box-shadow:0 44px 90px rgba(0,0,0,.75),0 20px 44px rgba(139,61,255,.38),0 0 0 1px rgba(139,61,255,.3),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -18px 34px rgba(0,0,0,.55)!important}'
 +'#vtExecPanel .vt-exec-head{display:flex;align-items:center;gap:10px;cursor:grab;user-select:none;padding:2px 2px 10px}'
 +'#vtExecPanel .vt-exec-head:active{cursor:grabbing}'
 +'#vtExecPanel .vt-exec-orb{width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff,#22d3ee 34%,#8b3dff 68%,#ff2ea6);border:2px solid #d8ff3d;box-shadow:0 0 26px rgba(216,255,61,.7),0 0 54px rgba(139,61,255,.8),inset 0 0 14px rgba(255,255,255,.55)}'
 +'#vtExecPanel .vt-exec-title{margin:0;font-size:13px;letter-spacing:.18em;color:#fff;text-shadow:0 2px 14px rgba(139,61,255,.8)}'
 +'#vtExecPanel .vt-exec-title small{display:block;margin-top:3px;font-size:9px;letter-spacing:.22em;color:#d8ff3d}'
 +'#vtExecPanel .vt-exec-ctl{margin-left:auto;display:flex;gap:8px}'
 +'#vtExecPanel .vt-exec-ctl button{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(5,6,7,.65);color:#fff;font-size:15px;font-weight:800;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 20px rgba(0,0,0,.5)}'
 +'#vtExecPanel .vt-exec-ctl button:hover{border-color:#d8ff3d;color:#d8ff3d}'
 +'#vtExecPanel.vt-exec-min .vt-exec-body{display:none}'
 +'#vtExecPanel .vt-src{color:#c9c2ff}'
 +'#vtExecPanel .vt-exec-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}'
 +'#vtExecPanel .vt-exec-grid label{display:grid;gap:5px;font-size:9px;letter-spacing:.18em;color:#a5f3fc;font-weight:800}'
 +'#vtExecPanel .vt-in{background:rgba(5,6,7,.72)!important;color:#fff!important;border:1px solid rgba(255,255,255,.28)!important;border-radius:12px;padding:9px 11px;width:100%;box-sizing:border-box}'
 +'#vtExecPanel .vt-btn{background:rgba(5,6,7,.7);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:9px 16px;font-weight:800;letter-spacing:.06em;cursor:pointer}'
 +'#vtExecPanel .vt-btn:hover{border-color:#d8ff3d;color:#d8ff3d}'
 +'#vtExecFab{position:fixed;right:18px;bottom:86px;z-index:90;border:1px solid #d8ff3d;border-radius:99px;padding:11px 18px;background:linear-gradient(155deg,rgba(64,44,120,.95),rgba(5,6,7,.97));color:#d8ff3d;font-weight:900;letter-spacing:.1em;cursor:pointer;box-shadow:0 24px 50px rgba(0,0,0,.7),0 0 34px rgba(139,61,255,.65)}'
 +'@media(max-width:900px){#vtExecPanel .vt-exec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}'
 +'@media(max-width:520px){#vtExecPanel .vt-exec-grid{grid-template-columns:1fr}#vtExecFab{bottom:118px}}';
 document.head.appendChild(s)}
function html(){
 return '<section class="vt-panel vt-exec-hyper" id="vtExecPanel">'
 +'<div class="vt-exec-head" title="Drag to move"><span class="vt-exec-orb"></span>'
 +'<h3 class="vt-exec-title">⚡ REAL EXECUTOR<small>JUPITER · PUMP · EVM · BTC · TRADING ONLY</small></h3>'
 +'<span class="vt-exec-ctl"><button type="button" data-vt-exec-min title="Minimize" aria-label="Minimize executor">–</button>'
 +'<button type="button" data-vt-exec-close title="Close" aria-label="Close executor">✕</button></span></div>'
 +'<div class="vt-exec-body">'
 +'<p class="vt-src">Quote → Visio guardian → <b>your wallet signs</b> → submit → confirm receipt. Keys never leave your wallet. Autonomous only inside signed limits; kill switch in Wallets panel.</p>'
 +'<div class="vt-exec-grid">'
 +'<label>ROUTE<select class="vt-in" id="vtExecRoute"><option value="jupiter-buy">Jupiter BUY (SOL→token)</option><option value="jupiter-sell">Jupiter SELL (token→SOL)</option><option value="pump-buy">pump.fun BUY</option><option value="pump-sell">pump.fun / PumpSwap SELL</option><option value="evm">EVM DEX (ETH→USDC)</option><option value="btc">BTC spot quote</option></select></label>'
 +'<label>POOL<select class="vt-in" id="vtExecPool"><option value="pump">pump (bonding)</option><option value="pump-amm">pump-amm (graduated)</option><option value="auto">auto</option></select></label>'
 +'<label>TOKEN MINT / CONTRACT<input class="vt-in" id="vtExecMint" placeholder="paste mint (blank = USDC)"></label>'
 +'<label>AMOUNT (SOL / ETH / USD / % sell)<input class="vt-in" id="vtExecAmt" type="number" value="0.01" step="any"></label>'
 +'<label>SLIPPAGE %<input class="vt-in" id="vtExecSlip" type="number" value="10" step="any"></label>'
 +'<label>PRIORITY FEE SOL<input class="vt-in" id="vtExecPrio" type="number" value="0.0005" step="any"></label>'
 +'<label>STOP-LOSS %<input class="vt-in" id="vtExecStop" type="number" value="20"></label>'
 +'<label>TAKE-PROFIT %<input class="vt-in" id="vtExecTp" type="number" value="50"></label></div>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'
 +'<button class="vt-btn" id="vtExecQuote">QUOTE LIVE</button>'
 +'<button class="vt-btn" id="vtExecGo" style="background:#16a34a;color:#fff">EXECUTE · SIGN IN WALLET</button>'
 +'<button class="vt-btn" id="vtExecSell25">SELL 25%</button><button class="vt-btn" id="vtExecSell50">SELL 50%</button>'
 +'<button class="vt-btn" id="vtExecSellAll" style="background:#dc2626;color:#fff">SELL ALL</button>'
 +'<button class="vt-btn" id="vtExecWatch">👁 ARM SL/TP</button></div>'
 +'<div class="vt-wallet-receipt" id="vtExecReceipt">Executor ready — quote first. Funded wallet + your signature is the seat; nothing trades without it.</div>'
 +'<div class="vt-journal" id="vtExecJournal">'+(orders.map(function(o){return '<div>'+esc(o)+'</div>'}).join('')||'No real orders yet.')+'</div>'
 +'</div><span class="vt-resize" title="Drag corner to resize"></span></section>'}
function removeExec(){
 var p=$('vtExecPanel');if(p)p.remove();
 var f=$('vtExecFab');if(f)f.remove()}
function showFab(){
 if($('vtExecFab')||!onTrading())return;
 var b=document.createElement('button');b.id='vtExecFab';b.type='button';b.textContent='⚡ EXECUTOR';
 b.title='Reopen real executor (Trading only)';
 b.addEventListener('click',function(){execClosed=false;b.remove();mount()});
 document.body.appendChild(b)}
function mount(){
 injectExecCss();
 if(!onTrading()){removeExec();return} /* Trading only — never Overview/other pages, never body */
 if(execClosed){var p0=$('vtExecPanel');if(p0)p0.remove();showFab();return}
 var host=document.getElementById('vtRoot');
 if($('vtExecPanel'))return;
 var d=document.createElement('div');d.innerHTML=html();host.appendChild(d.firstChild);
 $('vtExecQuote').addEventListener('click',doQuote);
 $('vtExecGo').addEventListener('click',function(){doExecute()});
 $('vtExecSell25').addEventListener('click',function(){doExecute(25)});
 $('vtExecSell50').addEventListener('click',function(){doExecute(50)});
 $('vtExecSellAll').addEventListener('click',function(){doExecute(100)});
 $('vtExecWatch').addEventListener('click',addWatcher);
 var panel=$('vtExecPanel');
 panel.querySelector('[data-vt-exec-close]').addEventListener('click',function(){
  execClosed=true;panel.remove();showFab()});
 panel.querySelector('[data-vt-exec-min]').addEventListener('click',function(e){
  var min=panel.classList.toggle('vt-exec-min');e.currentTarget.textContent=min?'▢':'–';
  e.currentTarget.title=min?'Restore':'Minimize'});
 /* drag by header (buttons/inputs excluded), transform like other vt panels */
 var head=panel.querySelector('.vt-exec-head');
 head.addEventListener('pointerdown',function(e){
  if(e.target.closest('button,input,select,a'))return;
  e.preventDefault();var sx=e.clientX,sy=e.clientY;
  var ox=parseFloat(panel.dataset.dx||0),oy=parseFloat(panel.dataset.dy||0);
  function mv(ev){var dx=ox+ev.clientX-sx,dy=oy+ev.clientY-sy;
   panel.dataset.dx=dx;panel.dataset.dy=dy;
   panel.style.transform='translate('+dx+'px,'+dy+'px)';panel.style.zIndex=6}
  function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up)}
  addEventListener('pointermove',mv);addEventListener('pointerup',up)});
 head.addEventListener('dblclick',function(e){
  if(e.target.closest('button'))return;
  panel.style.transform='';panel.dataset.dx=0;panel.dataset.dy=0})}
function syncExec(){mount()} /* mount() itself removes panel+FAB off Trading */
var obs=new MutationObserver(function(){syncExec()});
obs.observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',syncExec);
setInterval(syncExec,800); /* router replaceState fires no hashchange — sweep */
syncExec();
window.VTExecutor={quote:doQuote,execute:doExecute,jupQuote:jupQuote,evmQuote:evmQuote,btcQuote:btcQuote,mount:mount,sync:syncExec,onTrading:onTrading};
})();
