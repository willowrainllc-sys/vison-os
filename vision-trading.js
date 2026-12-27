/* Vision Trading terminal (Anthony Dec 26) — TradingView Lightweight Charts™ v4.2.3
   (Apache-2.0, vendored /vendor/lightweight-charts/ with LICENSE+NOTICE, attribution logo on).
   LIVE data only: DexScreener + pump.fun (via /api/status?trading=1 proxy,
   owner/session sealed) + GeckoTerminal OHLCV + Coinbase book/tape (SOL/BTC/ETH)
   + CoinGecko majors + Yahoo stock chart (via proxy). Every number timestamped.
   Ledger = BLOCK/WATCH/ALLOW(paper) scoring. Real executor LOCKED until funded
   wallet + Anthony exact trade approval + risk limits (money Ask). No fake
   trades, no fake profit. Paper $100 journal marks to live prices. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var $=function(id){return document.getElementById(id)};
function num(v){var n=parseFloat(v);return isFinite(n)?n:null}
function fmtUsd(v){if(v==null||!isFinite(v))return'—';var a=Math.abs(v);
 if(a>=1e9)return'$'+(v/1e9).toFixed(2)+'B';if(a>=1e6)return'$'+(v/1e6).toFixed(2)+'M';
 if(a>=1e3)return'$'+(v/1e3).toFixed(1)+'K';if(a>=0.01)return'$'+v.toFixed(2);if(a===0)return'$0.00';return'$'+v.toFixed(4)}
function fmtPrice(v){if(v==null||!isFinite(v))return'—';if(v>=1000)return'$'+v.toLocaleString('en-US',{maximumFractionDigits:0});
 if(v>=1)return'$'+v.toFixed(2);if(v>=0.01)return'$'+v.toFixed(4);
 if(v>=0.0001)return'$'+v.toFixed(6);return'$'+v.toExponential(2)}
function fmtPct(v){if(v==null||!isFinite(v))return'—';return(v>0?'+':'')+v.toFixed(Math.abs(v)>=100?0:1)+'%'}
function pctCls(v){return v==null?'vt-dim':v>=0?'vt-up':'vt-dn'}
function ageStr(ts){if(!ts)return'—';var s=Math.max(0,(Date.now()-ts)/1000);
 if(s<60)return Math.floor(s)+'s';if(s<3600)return Math.floor(s/60)+'m';
 if(s<86400)return Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m';return Math.floor(s/86400)+'d'}
function timeCT(d){return new Date(d).toLocaleTimeString('en-US',{hour12:false,timeZone:'America/Chicago'})+' CT'}

var state={coins:[],byMint:{},tab:'movers',sel:null,selKind:'coin',tf:'5m',
 ind:{ma:true,bb:true,fib:true,vprof:true,rsi:false,vol:true},draw:'none',activeSlot:0,layout:4,bottomTab:'screener',replay:false,replayIdx:0,replayTimer:null,news:[],drawings:[],fetchedAt:null,sourceNote:'',
 watch:JSON.parse(localStorage.getItem('vtWatch')||'[]'),
 paper:JSON.parse(localStorage.getItem('vtPaper')||'null')||{cash:100,positions:{},journal:[]},
 alerts:JSON.parse(localStorage.getItem('vtAlerts')||'[]'),
 candles:[],chartMeta:'',book:null,tape:[],majors:{},stocks:{},beat:0,lastListFetch:0,tickCount:0,lastTickAt:null,lastTickPrice:null,tickSource:''};
state.slots=[
  {kind:'stock',sym:'TSLA',name:'Tesla, Inc.',ex:'NASDAQ',candles:[],meta:''},
  {kind:'stock',sym:'NFLX',name:'Netflix, Inc.',ex:'NASDAQ',candles:[],meta:''},
  {kind:'stock',sym:'META',name:'Meta Platforms, Inc.',ex:'NASDAQ',candles:[],meta:''},
  {kind:'stock',sym:'KO',name:'Coca-Cola Company',ex:'NYSE',candles:[],meta:''}];
function savePaper(){localStorage.setItem('vtPaper',JSON.stringify(state.paper))}
function saveWatch(){localStorage.setItem('vtWatch',JSON.stringify(state.watch))}

/* ---------- normalize ---------- */
function fromDexPair(p){
 if(!p||!p.baseToken)return null;
 var tx=p.txns||{},pc=p.priceChange||{},vol=p.volume||{};
 return {mint:p.baseToken.address,symbol:p.baseToken.symbol||'?',name:p.baseToken.name||p.baseToken.symbol||'?',
  pair:p.pairAddress,dex:p.dexId,url:p.url,price:num(p.priceUsd),mcap:num(p.marketCap)||num(p.fdv),
  fdv:num(p.fdv),liq:p.liquidity?num(p.liquidity.usd):null,vol24:num(vol.h24),vol1h:num(vol.h1),vol5m:num(vol.m5),
  ch5:num(pc.m5),ch1:num(pc.h1),ch6:num(pc.h6),ch24:num(pc.h24),
  buys1:tx.h1?tx.h1.buys:null,sells1:tx.h1?tx.h1.sells:null,buys24:tx.h24?tx.h24.buys:null,sells24:tx.h24?tx.h24.sells:null,
  created:p.pairCreatedAt||null,icon:p.info&&p.info.imageUrl||null,boost:p._boost||0,
  socials:!!(p.info&&(p.info.socials||[]).length),src:'dex'};
}
function mergePump(c,pump){
 if(!pump)return c;
 c.pump=true;c.complete=!!pump.complete;c.live=!!pump.is_currently_live;
 if(c.price==null)c.price=num(pump.price_usd);
 if(c.mcap==null)c.mcap=num(pump.market_cap_usd);
 if(c.liq==null)c.liq=num(pump.canonical_pool_liquidity_usd);
 if(c.vol24==null)c.vol24=num(pump.volume_24h_usd);
 if(c.vol1h==null)c.vol1h=num(pump.volume_1h_usd);
 if(c.ch24==null&&pump.price_change_24h_bps!=null)c.ch24=pump.price_change_24h_bps/100;
 if(!c.created)c.created=pump.created_timestamp;
 if(!c.icon)c.icon=pump.image;
 if(!c.pair)c.pair=pump.pool_address;
 c.ath=num(pump.ath_market_cap);c.participants=pump.num_participants;
 c.verdict=pump.security_verdict;c.twitter=pump.twitter;
 c.url=c.url||('https://pump.fun/coin/'+c.mint);
 return c;
}
function fromPump(pump){
 return mergePump({mint:pump.mint,symbol:pump.symbol||'?',name:pump.name||pump.symbol||'?',
  pair:pump.pool_address,dex:pump.complete?'pumpswap':'pump.fun',url:'https://pump.fun/coin/'+pump.mint,
  price:null,mcap:null,liq:null,vol24:null,vol1h:null,ch5:null,ch1:null,ch6:null,ch24:null,
  buys1:null,sells1:null,buys24:null,sells24:null,created:pump.created_timestamp,icon:pump.image,boost:0,src:'pump'},pump);
}
function fromGecko(pool,kind){
 var a=pool.attributes||{},rel=pool.relationships||{};
 var baseId=rel.base_token&&rel.base_token.data&&rel.base_token.data.id||'';
 var mint=baseId.replace(/^solana_/,'');
 var name=(a.name||'').split('/')[0].trim();
 return {mint:mint,symbol:name.split(' ')[0]||'?',name:name,pair:a.address,dex:'gecko:'+kind,
  url:'https://www.geckoterminal.com/solana/pools/'+a.address,price:num(a.base_token_price_usd),
  mcap:num(a.market_cap_usd)||num(a.fdv_usd),fdv:num(a.fdv_usd),liq:num(a.reserve_in_usd),
  vol24:a.volume_usd?num(a.volume_usd.h24):null,vol1h:a.volume_usd?num(a.volume_usd.h1):null,
  ch5:a.price_change_percentage?num(a.price_change_percentage.m5):null,
  ch1:a.price_change_percentage?num(a.price_change_percentage.h1):null,
  ch6:a.price_change_percentage?num(a.price_change_percentage.h6):null,
  ch24:a.price_change_percentage?num(a.price_change_percentage.h24):null,
  buys1:a.transactions&&a.transactions.h1?a.transactions.h1.buys:null,
  sells1:a.transactions&&a.transactions.h1?a.transactions.h1.sells:null,
  buys24:a.transactions&&a.transactions.h24?a.transactions.h24.buys:null,
  sells24:a.transactions&&a.transactions.h24?a.transactions.h24.sells:null,
  created:a.pool_created_at?Date.parse(a.pool_created_at):null,icon:null,boost:0,src:'gecko'};
}
function ingest(body){
 var map={};
 (body.dex_pairs||[]).forEach(function(p){var c=fromDexPair(p);if(!c)return;
  var old=map[c.mint];if(!old||(c.liq||0)>(old.liq||0))map[c.mint]=c;});
 (body.gecko_trending||[]).concat(body.gecko_new||[]).forEach(function(pool,i){
  var c=fromGecko(pool,i<(body.gecko_trending||[]).length?'trending':'new');if(!c.mint)return;
  if(!map[c.mint])map[c.mint]=c;else{var o=map[c.mint];
   ['ch5','ch1','ch6','ch24','vol5m'].forEach(function(k){if(o[k]==null)o[k]=c[k]})}});
 (body.pump_coins||[]).forEach(function(pump){
  if(map[pump.mint])mergePump(map[pump.mint],pump);else map[pump.mint]=fromPump(pump);});
 Object.values(map).forEach(function(c){if(!c.pump&&/pump$/.test(c.mint||''))c.pump=true;
  if(c.dex==='pumpswap')c.complete=true;});
 state.coins=Object.values(map);state.byMint=map;
 state.fetchedAt=body.fetched_at||new Date().toISOString();
 if(body.sol&&body.sol.priceUsd)state.majors.SOL={price:num(body.sol.priceUsd),ch24:num(body.sol.priceChange&&body.sol.priceChange.h24)};
 state.sourceNote=body._direct?'direct DexScreener+GeckoTerminal (proxy unavailable — pump.fun list needs owner session proxy)'
  :'proxy: DexScreener + pump.fun + GeckoTerminal';
 if(!state._seededCoin){
  var top=sortedCoins('movers').find(function(c){return c.pair&&(c.liq||0)>=20000&&ledger(c).verdict!=='BLOCK'})
   ||sortedCoins('pump')[0]||sortedCoins('movers')[0]||state.coins[0];
  if(top){state._seededCoin=true;
   state.slots[3]={kind:'coin',mint:top.mint,sym:'$'+top.symbol,name:top.name,
    ex:top.pump?'pump.fun':(top.dex||'Solana'),candles:[],meta:'Loading live candles…'};
   if(!state.sel){state.sel=top.mint;state.selKind='coin'}
   fetchSlotCandles(state.slots[3]).then(drawChart);}
 }
}
function sortedCoins(tab){
 var arr=state.coins.slice();
 function age(c){return c.created?Date.now()-c.created:1e15}
 if(tab==='movers')return arr.filter(function(c){return c.ch1!=null&&(c.liq||0)>=3000})
   .sort(function(a,b){return (b.ch1||-1e9)-(a.ch1||-1e9)});
 if(tab==='new')return arr.filter(function(c){return c.created}).sort(function(a,b){return age(a)-age(b)});
 if(tab==='pump')return arr.filter(function(c){return c.pump}).sort(function(a,b){return age(a)-age(b)});
 if(tab==='grad')return arr.filter(function(c){return c.complete||c.dex==='pumpswap'})
   .sort(function(a,b){return (b.vol24||0)-(a.vol24||0)});
 if(tab==='boost')return arr.filter(function(c){return c.boost>0}).sort(function(a,b){return b.boost-a.boost});
 if(tab==='watch')return arr.filter(function(c){return state.watch.includes(c.mint)})
   .sort(function(a,b){return Math.abs(b.ch1||0)-Math.abs(a.ch1||0)});
 return arr.sort(function(a,b){return (b.vol24||0)-(a.vol24||0)});
}

/* ---------- Ledger scoring ---------- */
function ledger(c){
 var flags=[],score=55;
 if(!c)return{score:0,verdict:'BLOCK',flags:['No coin selected']};
 if(c.liq==null){flags.push('Liquidity unknown — cannot size safely');score-=25}
 else if(c.liq<5000){flags.push('Liquidity '+fmtUsd(c.liq)+' < $5K — exit trap / rug risk');score-=35}
 else if(c.liq<20000){flags.push('Thin liquidity '+fmtUsd(c.liq));score-=15}
 else if(c.liq>100000){flags.push('Deep liquidity '+fmtUsd(c.liq));score+=12}
 var ageMin=c.created?(Date.now()-c.created)/60000:null;
 if(ageMin!=null&&ageMin<10){flags.push('Age '+ageStr(c.created)+' — sniper/bot window');score-=18}
 else if(ageMin!=null&&ageMin<60){flags.push('Young coin, age '+ageStr(c.created));score-=6}
 else if(ageMin!=null&&ageMin>1440){flags.push('Survived '+ageStr(c.created));score+=8}
 if(c.vol24!=null&&c.liq){var vl=c.vol24/c.liq;
  if(vl>20){flags.push('Vol/Liq '+vl.toFixed(1)+'x — wash/bot churn flag');score-=25}
  else if(vl>6){flags.push('Vol/Liq '+vl.toFixed(1)+'x — hot churn, size small');score-=8}
  else if(vl>0.5){flags.push('Healthy Vol/Liq '+vl.toFixed(1)+'x');score+=8}}
 if(c.buys1!=null&&c.sells1!=null){var tot=c.buys1+c.sells1;
  if(tot>0){var br=c.buys1/tot;
   if(br>0.62){flags.push('Buy pressure 1h '+Math.round(br*100)+'% ('+c.buys1+'B/'+c.sells1+'S)');score+=12}
   else if(br<0.38){flags.push('Sell pressure 1h '+Math.round((1-br)*100)+'% ('+c.buys1+'B/'+c.sells1+'S)');score-=16}
   else flags.push('Balanced flow 1h '+c.buys1+'B/'+c.sells1+'S')}}
 if(c.ch1!=null){if(c.ch1>300){flags.push('1h +'+Math.round(c.ch1)+'% — chasing vertical, dump risk');score-=20}
  else if(c.ch1>40){flags.push('1h momentum '+fmtPct(c.ch1));score+=10}
  else if(c.ch1<-40){flags.push('1h bleeding '+fmtPct(c.ch1));score-=14}}
 if(c.mcap!=null&&c.mcap<15000){flags.push('Micro mcap '+fmtUsd(c.mcap)+' — lottery ticket only');score-=10}
 if(c.boost>0){flags.push('Paid Dex boost x'+c.boost+' — promotion, not proof');score-=6}
 if(c.pump&&!c.complete){var prog=c.mcap?Math.min(100,c.mcap/69000*100):null;
  flags.push('Bonding curve'+(prog!=null?' ~'+prog.toFixed(0)+'% to graduation (est.)':'')+' — not graduated');if(prog!=null&&prog>70)score+=6}
 if(c.complete)flags.push('Graduated (PumpSwap/Raydium) — LP migration done'),score+=8;
 if(c.verdict&&c.verdict!=='allow'){flags.push('pump.fun security verdict: '+c.verdict);score-=30}
 if(!c.socials&&!c.twitter)flags.push('No socials on profile');
 score=Math.max(0,Math.min(100,Math.round(score)));
 var verdict=(c.liq!=null&&c.liq<5000)||score<35?'BLOCK':score>=62?'ALLOW':'WATCH';
 return{score:score,verdict:verdict,flags:flags};
}
function signals(){
 return sortedCoins('movers').slice(0,40).map(function(c){return{c:c,l:ledger(c)}})
  .filter(function(x){return x.l.verdict!=='WATCH'||x.l.score>=55})
  .sort(function(a,b){return b.l.score-a.l.score}).slice(0,8);
}

/* ---------- shell ---------- */
function panel(id,title,inner){return '<section class="vt-panel" id="'+id+'"><h3 title="Drag to move">'+title+'</h3>'+inner+'<span class="vt-resize" title="Drag corner to resize"></span></section>'}

function paneHtml(i){
 var sl=state.slots[i];
 return '<div class="vt-pane'+(i===state.activeSlot?' active':'')+'" data-pane="'+i+'">'
 +'<div class="vt-pane-head"><b class="vt-pane-sym" id="vtSym'+i+'">'+esc(sl.name)+' · '+state.tf+' · '+esc(sl.ex)+'</b>'
 +'<span class="vt-ohlc" id="vtOhlc'+i+'">O — H — L — C —</span></div>'
 +'<div class="vt-lwwrap"><div id="vtLW'+i+'" class="vt-lwchart" aria-label="Chart '+esc(sl.sym)+'"></div>'
 +'<canvas id="vtChart'+(i===0?'':i)+'" class="vt-canvas vt-overlay" data-canvas="'+i+'" width="700" height="300"></canvas></div>'
 +'</div>';
}
function shell(p){
 var tabs=[['movers','🔥 Top movers'],['new','🆕 Just created'],['pump','💊 pump.fun'],['grad','🎓 Graduated'],['boost','🚀 Boosted'],['watch','⭐ Watchlist']];
 var tools=[['none','✚','Cursor'],['trend','╱','Trend line'],['hline','☰','Horizontal line'],['fib','⑂','Fib retracement'],['measure','📐','Measure'],['text','T','Text note'],['magnet','🧲','Magnet'],['lock','🔒','Lock drawings'],['eye','👁','Show/hide drawings'],['clear','🗑','Clear drawings']];
 var inds=[['ma','MA 9/21'],['bb','Bollinger'],['fib','Fib'],['vprof','Vol Profile'],['rsi','RSI 14'],['vol','VOL']];
 return '<div class="vt" id="vtRoot">'
 +'<div class="vt-tape" id="vtTape"><span class="vt-dim">Loading live tape…</span></div>'
 +'<div class="vt-tv" id="vtTv">'
 /* top bar: symbol / timeframe / indicators / alert / replay (reference layout) */
 +'<div class="vt-tv-top"><span class="vt-tv-logo">VISION</span>'
 +'<input id="vtSearchTop" class="vt-tv-sym" value="TSLA" aria-label="Symbol search" title="Symbol search — stocks, crypto, memecoins">'
 +'<span class="vt-tv-sep"></span>'
 +['1m','5m','15m','1h','1d'].map(function(t){return '<button class="vt-tv-btn'+(t===state.tf?' on':'')+'" data-tf="'+t+'">'+t+'</button>'}).join('')
 +'<span class="vt-tv-sep"></span><span class="vt-tv-lab">Indicators</span>'
 +inds.map(function(x){return '<button class="vt-tv-btn'+(state.ind[x[0]]?' on':'')+'" data-ind="'+x[0]+'">'+x[1]+'</button>'}).join('')
 +'<span class="vt-tv-sep"></span>'
 +'<button class="vt-tv-btn" id="vtTopAlert">🔔 Alert</button>'
 +'<button class="vt-tv-btn" id="vtTopReplay">⏮ Replay</button>'
 +'<span class="vt-tv-sep"></span>'
 +[1,2,4].map(function(n){return '<button class="vt-tv-btn'+(n===state.layout?' on':'')+'" data-layout="'+n+'" title="'+n+' chart layout">▦ '+n+'</button>'}).join('')
 +'<button class="vt-tv-btn" id="vtThemeBtn" title="Day ultra-white / night onyx">◐ Theme</button>'
 +'<button class="vt-tv-publish" id="vtRefresh">⟳ Live</button>'
 +'<span class="vt-orb-cmd"><span class="vt-mini-orb" aria-hidden="true"></span>'
 +'<input id="vtOrbCmd" placeholder="◎ Tell Visio: “show pump.fun”, “paper buy 10”, “Bollinger off”, “scroll to Ledger”…" aria-label="Visio trading command">'
 +'<button class="vt-tv-btn" id="vtOrbMic" title="Voice command (Hey Visio)">🎙</button>'
 +'<button class="vt-tv-btn" id="vtOrbGo">◎ Visio</button></span></div>'
 +'<div class="vt-orb-status" id="vtOrbStatus" role="status">◎ Visio controls trading — voice/type: symbols · charts · timeframes · indicators · watchlist · alerts · Ledger scan · paper buy/sell · scroll. Real trade = money Ask, exact approval.</div>'
 +'<div class="vt-tv-body">'
 /* left drawing toolbar */
 +'<div class="vt-toolbar" role="toolbar" aria-label="Drawing tools">'
 +tools.map(function(t){return '<button class="vt-tool'+(t[0]==='none'?' on':'')+'" data-draw="'+t[0]+'" title="'+t[2]+'">'+t[1]+'</button>'}).join('')
 +'</div>'
 /* 4-chart grid */
 +'<div class="vt-charts layout'+state.layout+'" id="vtCharts">'+[0,1,2,3].map(paneHtml).join('')
 +'<div class="vt-legend" id="vtLegend">Loading candles…</div></div>'
 /* right watchlist / detail / news */
 +'<aside class="vt-rail"><div class="vt-rail-head"><b>Main Watchlist</b><span>⌄</span><button class="vt-tv-btn" id="vtWatchAdd" title="Add selected">＋</button></div>'
 +'<div class="vt-watch" id="vtWatch">Loading watchlist…</div>'
 +'<div class="vt-rail-detail" id="vtRailDetail"></div>'
 +'<div class="vt-buysell"><button class="vt-sellbtn" id="vtSellBtn">SELL<small id="vtSellPx">paper</small></button>'
 +'<span class="vt-spread" id="vtSpread">0.00</span>'
 +'<button class="vt-buybtn" id="vtBuyBtn">BUY<small id="vtBuyPx">paper</small></button></div>'
 +'<div class="vt-form" style="margin-top:8px"><label>AMOUNT (USD)<input class="vt-in" id="vtAmt" type="number" value="10" min="1" step="1"></label>'
 +'<label>SLIPPAGE %<input class="vt-in" id="vtSlip" type="number" value="3" min="0.1" max="50" step="0.1"></label></div>'
 +'<p class="vt-src">Buy/Sell = PAPER $100 journal. Real executor locked below (money Ask).</p>'
 +'<div class="vt-detail" id="vtDetail"></div>'
 +'<h3 class="vt-rail-h">Top News Stories</h3><div class="vt-news" id="vtNews">Loading CNBC Markets headlines…</div>'
 +'</aside></div>'
 /* bottom tabs */
 +'<div class="vt-tv-bottom" role="tablist">'
 +[['screener','Stock Screener'],['strategy','Pine Editor · Strategy Tester'],['replay','Replay Trading'],['paper','Paper Trading'],['trade','Trade']].map(function(t){
   return '<button class="vt-btab'+(t[0]===state.bottomTab?' on':'')+'" data-btab="'+t[0]+'">'+t[1]+'</button>'}).join('')
 +'<span class="vt-tv-clock" id="vtClock"></span></div>'
 +'<div class="vt-bpanel" data-bpanel="screener">'
 +'<div class="vt-tabs" id="vtTabs">'+tabs.map(function(t){return '<button class="vt-tab'+(t[0]===state.tab?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>'
 +'<div class="vt-search"><input id="vtSearch" placeholder="Search symbol / name / mint — stocks: SPY AAPL NVDA · crypto: SOL BTC ETH · or any memecoin…" aria-label="Symbol search">'
 +'<button class="vt-btn" id="vtSearchBtn">SEARCH</button></div>'
 +'<div class="vt-tablewrap"><table class="vt-table"><thead><tr><th></th><th>COIN</th><th>PRICE</th><th>5m%</th><th>1h%</th><th>24h%</th><th>MCAP</th><th>LIQ</th><th>VOL 24H</th><th>TXNS 1H B/S</th><th>AGE</th><th>LEDGER</th></tr></thead>'
 +'<tbody id="vtRows"><tr><td colspan="12" class="vt-dim">Fetching live coins…</td></tr></tbody></table></div>'
 +'<p class="vt-src" id="vtSrc" style="margin-top:8px"></p></div>'
 +'<div class="vt-bpanel" data-bpanel="strategy" hidden>'
 +'<div class="vt-strat"><textarea id="vtPine" rows="9" spellcheck="false">// Vision Pine-like strategy (paper backtest on active chart candles)&#10;strategy("Ledger MA Cross", overlay=true)&#10;fast = ta.ema(close, 9)&#10;slow = ta.ema(close, 21)&#10;if ta.crossover(fast, slow)&#10;    strategy.entry("Long", strategy.long)&#10;if ta.crossunder(fast, slow)&#10;    strategy.close("Long")</textarea>'
 +'<div><button class="vt-btn" id="vtStratRun">▶ RUN STRATEGY TESTER</button>'
 +'<div class="vt-journal" id="vtStratOut" style="margin-top:8px">Backtests EMA 9/21 crossover on the active pane real candles. Paper sim only — past candles ≠ profit promise.</div></div></div></div>'
 +'<div class="vt-bpanel" data-bpanel="replay" hidden>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
 +'<button class="vt-btn" id="vtReplayStart">⏮ REPLAY FROM START</button>'
 +'<button class="vt-btn" id="vtReplayPlay">▶ PLAY</button>'
 +'<button class="vt-btn" id="vtReplayStep">STEP ▸</button>'
 +'<button class="vt-btn" id="vtReplayExit">EXIT REPLAY</button>'
 +'<span class="vt-src" id="vtReplayInfo">Replay walks the active chart candle-by-candle. Paper only.</span></div></div>'
 +'<div class="vt-bpanel" data-bpanel="paper" hidden>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="vt-paperbuy" id="vtPaperBuy">PAPER BUY</button>'
 +'<button class="vt-papersell" id="vtPaperSell">PAPER SELL ALL</button>'
 +'<button class="vt-btn" id="vtPaperReset">RESET $100</button></div>'
 +'<div id="vtPositions" style="margin-top:10px"></div>'
 +'<h3 style="margin-top:12px">JOURNAL</h3><div class="vt-journal" id="vtJournal"></div></div>'
 +'<div class="vt-bpanel" data-bpanel="trade" hidden>'
 +'<div class="vt-form"><label>WALLET<input class="vt-in" value="Not connected" disabled></label>'
 +'<label>ROUTE<input class="vt-in" value="Jupiter / PumpSwap (seat owed)" disabled></label></div>'
 +'<button class="vt-lock" id="vtRealBtn" disabled>🔒 REAL BUY/SELL LOCKED — MONEY ASK</button>'
 +'<p class="vt-src" style="margin-top:8px">Unlock seat: ① funded Solana wallet (fresh, lose-able SOL only) ② Anthony exact trade approval per trade ③ risk limits seated (max/trade, daily stop) ④ Jupiter/pump.fun executor wired + test tx receipt. Until then Ledger runs paper only — no fake trades.</p></div>'
 +'</div>'
 +'<div class="vt-kpis" id="vtKpis" style="margin-top:10px"></div>'
 +'<div class="vt-grid"><div class="vt-col">'
 + panel('vtHeatPanel','⭐ WATCHLIST HEAT','<div class="vt-heat" id="vtHeat"></div>')
 + panel('vtAlertPanel','🔔 ALERTS',
    '<div class="vt-form"><label>ALERT IF 1h MOVE ≥ %<input class="vt-in" id="vtAlertPct" type="number" value="50" min="5"></label>'
    +'<label>&nbsp;<button class="vt-btn" id="vtAlertBtn">SET ON SELECTED</button></label></div>'
    +'<div class="vt-alerts" id="vtAlerts" style="margin-top:8px"></div>')
 +'</div><div class="vt-col">'
 + panel('vtLedgerPanel','♟ LEDGER AGENT · SIGNALS',
    '<div id="vtLedgerSel"></div><h3 style="margin-top:14px">TOP SIGNALS NOW</h3><div id="vtSignals" class="vt-journal">Scanning…</div>')
 + panel('vtBookPanel','📖 ORDER BOOK / DEPTH · <span id="vtBookSym">SOL-USD</span>',
    '<div id="vtBook" class="vt-book">Loading Coinbase book…</div>'
    +'<h3 style="margin-top:12px">TRADES TAPE</h3><div id="vtTape2" class="vt-tape2"></div>'
    +'<p class="vt-src">Book/tape: Coinbase Exchange SOL-USD (real CEX). Memecoin pools are AMM — depth = pool liquidity in detail panel, no fake book.</p>')
 +'</div></div>'
 +'<p class="vt-src" style="margin-top:10px">Sources: DexScreener (boosts/profiles/pairs) · pump.fun frontend-api-v3 currently-live · GeckoTerminal (new/trending + OHLCV candles) · Coinbase Exchange book/tape · CoinGecko majors · Yahoo chart stocks · CNBC Markets RSS. '
 +'Charts by <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer">TradingView Lightweight Charts™</a> v4.2.3, Apache-2.0 (<a href="/vendor/lightweight-charts/LICENSE">LICENSE</a> · <a href="/vendor/lightweight-charts/NOTICE">NOTICE</a>), attribution logo on. Live tick 2s (DexScreener pair / Coinbase ticker; Yahoo stocks delayed). '
 +'Most memecoins die same day — Ledger BLOCK means do not chase. Not financial advice.</p>'
 +'</div>';
}

/* ---------- render ---------- */
function spark(c){
 var pts=[c.ch24,c.ch6,c.ch1,c.ch5,0].filter(function(v){return v!=null});
 if(pts.length<2)return'';
 var mx=Math.max.apply(null,pts),mn=Math.min.apply(null,pts),rg=(mx-mn)||1;
 var d=pts.map(function(v,i){return (i/(pts.length-1)*46).toFixed(1)+','+(14-(v-mn)/rg*12).toFixed(1)}).join(' ');
 return '<svg width="48" height="16" style="vertical-align:middle"><polyline points="'+d+'" fill="none" stroke="'+((c.ch1||0)>=0?'#16c784':'#ea3943')+'" stroke-width="1.6"/></svg>';
}
function renderRows(){
 var tb=$('vtRows');if(!tb)return;
 var q=($('vtSearch')&&$('vtSearch').value||'').trim().toLowerCase();
 var arr=sortedCoins(state.tab);
 if(q)arr=state.coins.filter(function(c){return (c.symbol+' '+c.name+' '+c.mint).toLowerCase().includes(q)})
   .sort(function(a,b){return (b.vol24||0)-(a.vol24||0)});
 arr=arr.slice(0,60);
 tb.innerHTML=arr.length?arr.map(function(c){var l=ledger(c);
  return '<tr data-mint="'+esc(c.mint)+'" class="'+(c.mint===state.sel?'sel':'')+'">'
  +'<td><button class="vt-star'+(state.watch.includes(c.mint)?' on':'')+'" data-star="'+esc(c.mint)+'" title="Watchlist">★</button></td>'
  +'<td><span class="vt-coin">'+(c.icon?'<img src="'+esc(c.icon)+'" alt="" loading="lazy" onerror="this.remove()">':'')
  +'<span><b>$'+esc(c.symbol)+'</b> <span class="vt-dim">'+esc(String(c.name).slice(0,18))+'</span><br>'
  +(c.pump?'<span class="vt-badge pump">pump.fun</span> ':'')+(c.complete?'<span class="vt-badge grad">graduated</span> ':'')
  +(c.boost?'<span class="vt-badge boost">boost x'+c.boost+'</span> ':'')+'<span class="vt-badge">'+esc(c.dex||'')+'</span></span></span></td>'
  +'<td>'+fmtPrice(c.price)+'<br>'+spark(c)+'</td>'
  +'<td class="'+pctCls(c.ch5)+'">'+fmtPct(c.ch5)+'</td><td class="'+pctCls(c.ch1)+'">'+fmtPct(c.ch1)+'</td>'
  +'<td class="'+pctCls(c.ch24)+'">'+fmtPct(c.ch24)+'</td>'
  +'<td>'+fmtUsd(c.mcap)+'</td><td>'+fmtUsd(c.liq)+'</td><td>'+fmtUsd(c.vol24)+'</td>'
  +'<td>'+(c.buys1!=null?'<span class="vt-up">'+c.buys1+'</span>/<span class="vt-dn">'+c.sells1+'</span>':'—')+'</td>'
  +'<td>'+ageStr(c.created)+'</td>'
  +'<td><span class="vt-verdict '+l.verdict.toLowerCase()+'" style="padding:2px 7px">'+l.verdict+' '+l.score+'</span></td></tr>'}).join('')
  :'<tr><td colspan="12" class="vt-dim">No coins in this lane right now — honest empty, refetching…</td></tr>';
 var src=$('vtSrc');
 if(src)src.innerHTML='Fetched <b>'+(state.fetchedAt?timeCT(state.fetchedAt):'—')+'</b> · '+state.coins.length+' coins merged · '+esc(state.sourceNote)
  +' · beat <span id="vtBeat">'+state.beat+'</span> · next list refetch <span id="vtCount">15</span>s';
}
function renderTapeKpis(){
 var tape=$('vtTape');if(!tape)return;
 var movers=sortedCoins('movers').slice(0,12);
 var majors=Object.keys(state.majors).map(function(k){var m=state.majors[k];
  return '<span><b>'+k+'</b> '+fmtPrice(m.price)+' <span class="'+pctCls(m.ch24)+'">'+fmtPct(m.ch24)+'</span></span>'}).join('');
 var stocks=Object.keys(state.stocks).map(function(k){var s=state.stocks[k];
  return '<span><b>'+k+'</b> '+fmtPrice(s.price)+' <span class="'+pctCls(s.chg)+'">'+fmtPct(s.chg)+'</span></span>'}).join('');
 tape.innerHTML=(majors+' '+stocks+' '+movers.map(function(c){
  return '<span data-mint="'+esc(c.mint)+'" style="cursor:pointer"><b>$'+esc(c.symbol)+'</b> '+fmtPrice(c.price)
  +' <span class="'+pctCls(c.ch1)+'">'+fmtPct(c.ch1)+' 1h</span></span>'}).join(''))||'<span class="vt-dim">No tape yet</span>';
 var totalVol=state.coins.reduce(function(s,c){return s+(c.vol24||0)},0);
 var pumpN=state.coins.filter(function(c){return c.pump}).length;
 var gradN=state.coins.filter(function(c){return c.complete}).length;
 var allowN=signals().filter(function(x){return x.l.verdict==='ALLOW'}).length;
 var paperVal=paperValue();
 $('vtKpis').innerHTML=[
  ['SOL',state.majors.SOL?fmtPrice(state.majors.SOL.price):'—',state.majors.SOL?fmtPct(state.majors.SOL.ch24)+' 24h':''],
  ['COINS TRACKED',state.coins.length,pumpN+' pump.fun · '+gradN+' graduated'],
  ['VOL 24H (TRACKED)',fmtUsd(totalVol),'DexScreener/Gecko/pump merged'],
  ['LEDGER ALLOW',allowN,'paper only · executor locked'],
  ['PAPER PORTFOLIO',fmtUsd(paperVal.total),(paperVal.total>=100?'+':'')+fmtUsd(paperVal.total-100)+' vs $100 start'],
  ['UPDATED',state.fetchedAt?timeCT(state.fetchedAt):'—','1s heartbeat · 15s refetch'],
 ].map(function(k){return '<div class="vt-kpi"><small>'+k[0]+'</small><b>'+k[1]+'</b><br><span class="vt-dim">'+esc(k[2])+'</span></div>'}).join('');
}
function paperValue(){
 var posVal=0,rows=[];
 Object.keys(state.paper.positions).forEach(function(mint){
  var pos=state.paper.positions[mint],c=state.byMint[mint];
  var price=c?c.price:(state.stocks[mint]?state.stocks[mint].price:pos.entry),val=price?pos.qty*price:0;posVal+=val;
  rows.push({mint:mint,pos:pos,c:c,price:price,val:val,pnl:val-pos.cost});});
 return{cash:state.paper.cash,posVal:posVal,total:state.paper.cash+posVal,rows:rows};
}
function renderPaper(){
 var el=$('vtPositions');if(!el)return;var pv=paperValue();
 el.innerHTML='<div class="vt-detail" style="margin-top:0">'
  +'<div><small>CASH</small><b>'+fmtUsd(pv.cash)+'</b></div>'
  +'<div><small>POSITIONS</small><b>'+fmtUsd(pv.posVal)+'</b></div>'
  +'<div><small>TOTAL / P&L</small><b>'+fmtUsd(pv.total)+' <span class="'+pctCls(pv.total-100)+'">'+(pv.total>=100?'+':'')+fmtUsd(pv.total-100)+'</span></b></div></div>'
  +(pv.rows.length?'<table class="vt-table" style="margin-top:8px"><thead><tr><th>POS</th><th>ENTRY</th><th>NOW</th><th>VALUE</th><th>P&L</th></tr></thead><tbody>'
   +pv.rows.map(function(r){return '<tr data-mint="'+esc(r.mint)+'"><td><b>$'+esc(r.c?r.c.symbol:r.mint.slice(0,6))+'</b></td><td>'+fmtPrice(r.pos.entry)+'</td><td>'+fmtPrice(r.price)+'</td><td>'+fmtUsd(r.val)+'</td><td class="'+pctCls(r.pnl)+'">'+(r.pnl>=0?'+':'')+fmtUsd(r.pnl)+'</td></tr>'}).join('')
   +'</tbody></table>':'<p class="vt-src">No paper positions. Select a coin → PAPER BUY.</p>');
 $('vtJournal').innerHTML=state.paper.journal.slice(0,20).map(function(j){
  return '<div>'+esc(j.t)+' · '+esc(j.msg)+'</div>'}).join('')||'Journal empty — paper trades land here with timestamps.';
}
function renderLedger(){
 var el=$('vtLedgerSel');if(!el)return;
 var c=state.byMint[state.sel],l=ledger(c);
 var col=l.verdict==='ALLOW'?'#16c784':l.verdict==='BLOCK'?'#ea3943':'#ffb020';
 el.innerHTML=c?'<div class="vt-score"><div class="vt-ring" style="--v:'+l.score+';--c:'+col+'"><span>'+l.score+'</span></div>'
  +'<div><b style="color:#fff;font-size:15px">$'+esc(c.symbol)+'</b> <span class="vt-verdict '+l.verdict.toLowerCase()+'">'
  +l.verdict+(l.verdict==='ALLOW'?' (PAPER)':'')+'</span><br><span class="vt-dim">Ledger rug/momentum score · real trade still locked</span></div></div>'
  +'<ul class="vt-flags">'+l.flags.map(function(f){return '<li>'+esc(f)+'</li>'}).join('')+'</ul>'
  :'<p class="vt-src">Select a coin.</p>';
 $('vtSignals').innerHTML=signals().map(function(x){
  return '<div data-mint="'+esc(x.c.mint)+'" style="cursor:pointer;padding:3px 0;border-bottom:1px dashed #141f36">'
  +'<span class="vt-verdict '+x.l.verdict.toLowerCase()+'" style="padding:1px 7px">'+x.l.verdict+' '+x.l.score+'</span> '
  +'<b style="color:#fff">$'+esc(x.c.symbol)+'</b> '+fmtPrice(x.c.price)
  +' <span class="'+pctCls(x.c.ch1)+'">'+fmtPct(x.c.ch1)+' 1h</span> · liq '+fmtUsd(x.c.liq)+' · age '+ageStr(x.c.created)+'</div>'}).join('')
  ||'No ALLOW signals this scan — Ledger says sit out.';
}
function renderWatch(){
 var el=$('vtWatch');if(!el)return;
 function row(sym,name,price,chg,kind){
  return '<div class="vt-watchrow" data-watch="'+esc(sym)+'" data-wkind="'+kind+'" title="Load into active chart">'
  +'<span class="vt-watchsym">'+esc(sym)+'</span><span>'+fmtPrice(price)+'</span>'
  +'<span class="'+pctCls(chg)+'">'+fmtPct(chg)+'</span></div>'}
 var stocks=['AAPL','NFLX','TSLA','META','KO'].map(function(k){var v=state.stocks[k]||{};
  return row(k,k,v.price,v.chg,'stock')}).join('');
 var crypto=[['ETH','ETH-USD'],['BTC','BTC-USD'],['SOL','SOL-USD']].map(function(x){var v=state.majors[x[0]]||{};
  return row(x[0],x[1],v.price,v.ch24,'crypto')}).join('');
 var pump=sortedCoins('pump').slice(0,5).map(function(c){
  return '<div class="vt-watchrow" data-mint="'+esc(c.mint)+'"><span class="vt-watchsym">$'+esc(c.symbol)+'</span><span>'+fmtPrice(c.price)+'</span><span class="'+pctCls(c.ch1)+'">'+fmtPct(c.ch1)+'</span></div>'}).join('');
 el.innerHTML='<div class="vt-watchgroup">STOCKS</div>'+stocks
  +'<div class="vt-watchgroup">CRYPTO</div>'+crypto
  +'<div class="vt-watchgroup">PUMP.FUN · JUST CREATED</div>'+(pump||'<div class="vt-dim" style="padding:4px 8px">Loading…</div>');
 var rd=$('vtRailDetail');
 if(rd){var sl=state.slots[state.activeSlot],cs=sl.candles||[],last=cs.length?cs[cs.length-1][4]:null;
  var first=cs.length?cs[0][1]:null,chg=(last!=null&&first)?(last-first)/first*100:null;
  rd.innerHTML='<div class="vt-rail-sym">'+esc(sl.sym)+'</div><div class="vt-dim">'+esc(sl.name)+' · '+esc(sl.ex)+'</div>'
   +'<div class="vt-rail-price">'+fmtPrice(last)+' <span class="'+pctCls(chg)+'">'+fmtPct(chg)+'</span></div>'
   +'<div class="vt-dim">'+esc(sl.meta||'live candles')+'</div>';
  var bp=$('vtBuyPx'),sp=$('vtSellPx');
  if(bp)bp.textContent=fmtPrice(last);if(sp)sp.textContent=fmtPrice(last);}
 var clk=$('vtClock');if(clk)clk.textContent=timeCT(Date.now())+' · beat '+state.beat;
}
async function loadNews(){
 var el=$('vtNews');if(!el)return;
 try{var r=await fetch('/api/status?news=1');if(!r.ok)throw new Error('news '+r.status);
  var j=await r.json();var items=(j.feeds&&j.feeds.stocks&&j.feeds.stocks.items)||[];
  state.news=items;
  el.innerHTML=items.length?items.slice(0,6).map(function(n){
   return '<div class="vt-newsitem"><small>'+esc(n.source||'CNBC Markets')+' · '+esc(String(n.date||'').slice(0,25))+'</small>'
   +'<a href="'+esc(n.link||'#')+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login">'+esc(n.title)+'</a></div>'}).join('')
   :'No headlines returned — honest empty.';
 }catch(e){el.innerHTML='<span class="vt-dim">News feed unavailable here ('+esc(e.message)+') — live in production proxy.</span>'}
}
function renderDetail(){
 var el=$('vtDetail');if(!el)return;var c=state.byMint[state.sel];
 if(state.selKind==='stock'){var s=state.stocks[state.sel]||{};
  el.innerHTML=[['SYMBOL',state.sel],['PRICE',fmtPrice(s.price)],['DAY %',fmtPct(s.chg)],['SOURCE','Yahoo chart (proxy)']]
   .map(function(x){return '<div><small>'+x[0]+'</small><b>'+esc(x[1])+'</b></div>'}).join('');return}
 if(!c){el.innerHTML='';return}
 var items=[['PRICE',fmtPrice(c.price)],['MCAP',fmtUsd(c.mcap)],['LIQUIDITY',fmtUsd(c.liq)],
  ['VOL 24H',fmtUsd(c.vol24)],['VOL 1H',fmtUsd(c.vol1h)],['AGE',ageStr(c.created)],
  ['TXNS 24H B/S',(c.buys24!=null?c.buys24+'/'+c.sells24:'—')],
  ['ATH MCAP',c.ath?fmtUsd(c.ath):'—'],['DEX',c.dex||'—'],
  ['MINT',c.mint.slice(0,6)+'…'+c.mint.slice(-4)]];
 el.innerHTML=items.map(function(x){return '<div><small>'+x[0]+'</small><b>'+esc(x[1])+'</b></div>'}).join('')
  +'<div><small>LINKS</small><b><a href="'+esc(c.url||'#')+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s">Dex/pump (external, your login) ↗</a>'
  +(c.pump?' · <a href="https://pump.fun/coin/'+esc(c.mint)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s">pump.fun (external, your login) ↗</a>':'')+'</b></div>';
 var sym=$('vtChartSym');if(sym)sym.textContent='$'+c.symbol+' · '+state.tf;
}
function renderHeat(){
 var el=$('vtHeat');if(!el)return;
 var arr=state.watch.map(function(m){return state.byMint[m]}).filter(Boolean);
 el.innerHTML=arr.length?arr.map(function(c){var v=c.ch1||0;
  var bg=v>=0?'rgba(22,199,132,'+Math.min(.55,.15+Math.abs(v)/200)+')':'rgba(234,57,67,'+Math.min(.55,.15+Math.abs(v)/200)+')';
  return '<div data-mint="'+esc(c.mint)+'" style="background:'+bg+'"><b>$'+esc(c.symbol)+'</b><small>'+fmtPrice(c.price)+'<br>'+fmtPct(c.ch1)+' 1h</small></div>'}).join('')
  :'<p class="vt-src">Star any coin (★) — watchlist heat shows here, saved on this device.</p>';
}
function renderAlerts(){
 var el=$('vtAlerts');if(!el)return;
 el.innerHTML=state.alerts.length?state.alerts.map(function(a,i){
  return '<div>'+esc(a.msg)+' <button class="vt-btn" data-delalert="'+i+'" style="padding:1px 8px">✕</button></div>'}).join('')
  :'<span class="vt-dim">No alerts set.</span>';
}
function renderAll(){renderTapeKpis();renderWatch();renderRows();renderDetail();renderLedger();renderPaper();renderHeat();renderAlerts();drawChart()}

/* ---------- chart (canvas candles + MA + RSI + VOL + drawings) ---------- */
function ma(vals,n){return vals.map(function(_,i){if(i<n-1)return null;
 var s=0;for(var j=i-n+1;j<=i;j++)s+=vals[j];return s/n})}
function rsi(vals,n){var out=new Array(vals.length).fill(null);if(vals.length<=n)return out;
 var g=0,l=0;for(var i=1;i<=n;i++){var d=vals[i]-vals[i-1];if(d>0)g+=d;else l-=d}
 g/=n;l/=n;out[n]=l===0?100:100-100/(1+g/l);
 for(var i=n+1;i<vals.length;i++){var d=vals[i]-vals[i-1];
  g=(g*(n-1)+(d>0?d:0))/n;l=(l*(n-1)+(d<0?-d:0))/n;out[i]=l===0?100:100-100/(1+g/l)}return out}

function bollinger(vals,n,k){var m=ma(vals,n);return vals.map(function(_,i){
 if(m[i]==null)return null;var s=0;for(var j=i-n+1;j<=i;j++)s+=(vals[j]-m[i])*(vals[j]-m[i]);
 var sd=Math.sqrt(s/n);return{mid:m[i],up:m[i]+k*sd,dn:m[i]-k*sd}})}

/* ---------- TradingView Lightweight Charts (Apache-2.0) engine ---------- */
var lwCharts=[null,null,null,null],lwSeries=[null,null,null,null],lwSyncing=false;
function tfSec(){return {'1m':60,'5m':300,'15m':900,'1h':3600,'1d':86400}[state.tf]||300}
function lwData(cs){var seen={},out=[];
 cs.forEach(function(c){var t=Math.floor(c[0]);if(!t||seen[t])return;seen[t]=1;
  out.push({time:t,open:c[1],high:c[2],low:c[3],close:c[4]})});
 return out.sort(function(a,b){return a.time-b.time})}
function lineData(cs,vals){var out=[];cs.forEach(function(c,i){if(vals[i]!=null&&isFinite(vals[i]))out.push({time:Math.floor(c[0]),value:vals[i]})});return out}
function ensureLW(idx){
 var el=$('vtLW'+idx);if(!el||!window.LightweightCharts)return null;
 if(lwCharts[idx]&&lwCharts[idx]._el===el)return lwCharts[idx];
 if(lwCharts[idx]){try{lwCharts[idx].chart.remove()}catch(e){}lwCharts[idx]=null}
 var day=document.body&&document.body.dataset.mode==='day';
 var chart=LightweightCharts.createChart(el,{
  autoSize:true,
  layout:{background:{type:'solid',color:day?'#f7f8f2':'#050607'},textColor:day?'#5a6472':'#8a93a6',
   fontFamily:'ui-monospace,Menlo,monospace',fontSize:11,attributionLogo:true},
  grid:{vertLines:{color:day?'#e3e6da':'#1c1f26'},horzLines:{color:day?'#e3e6da':'#1c1f26'}},
  crosshair:{mode:LightweightCharts.CrosshairMode.Normal},
  rightPriceScale:{borderColor:day?'#d6dccb':'#2a2e39'},
  timeScale:{borderColor:day?'#d6dccb':'#2a2e39',timeVisible:true,secondsVisible:false,rightOffset:3},
  localization:{priceFormatter:function(v){return fmtPrice(v).replace('$','')}},
  handleScroll:true,handleScale:true});
 var candle=chart.addCandlestickSeries({upColor:'#089981',downColor:'#f23645',
  wickUpColor:'#089981',wickDownColor:'#f23645',borderVisible:false,
  priceFormat:{type:'custom',formatter:function(v){return fmtPrice(v).replace('$','')},minMove:0.00000001}});
 var vol=chart.addHistogramSeries({priceScaleId:'vol',priceFormat:{type:'volume'},lastValueVisible:false,priceLineVisible:false});
 chart.priceScale('vol').applyOptions({scaleMargins:{top:0.82,bottom:0}});
 var ma9=chart.addLineSeries({color:'#22d3ee',lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false});
 var ma21=chart.addLineSeries({color:'#ff2ea6',lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false});
 var bbU=chart.addLineSeries({color:'#2196f3',lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false});
 var bbM=chart.addLineSeries({color:'#ff9800',lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false});
 var bbD=chart.addLineSeries({color:'#2196f3',lineWidth:1,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false});
 var rsiS=chart.addLineSeries({color:'#8b3dff',lineWidth:1,priceScaleId:'rsi',priceLineVisible:false,lastValueVisible:true,crosshairMarkerVisible:false});
 chart.priceScale('rsi').applyOptions({scaleMargins:{top:0.78,bottom:0.02},visible:false});
 var rec={chart:chart,candle:candle,vol:vol,ma9:ma9,ma21:ma21,bbU:bbU,bbM:bbM,bbD:bbD,rsi:rsiS,_el:el,_key:''};
 lwCharts[idx]=rec;lwSeries[idx]=candle;
 /* multi-chart sync: time range + crosshair */
 chart.timeScale().subscribeVisibleLogicalRangeChange(function(range){
  if(lwSyncing||!range)return;lwSyncing=true;
  lwCharts.forEach(function(o,i){if(o&&i!==idx&&o._el&&o._el.offsetParent!==null){
   try{o.chart.timeScale().setVisibleLogicalRange(range)}catch(e){}}});
  lwSyncing=false;});
 chart.subscribeCrosshairMove(function(param){
  if(lwSyncing)return;
  var sl=state.slots[idx],cs=sl.candles||[];
  if(param&&param.time&&param.seriesData&&param.seriesData.get(candle)){
   var d=param.seriesData.get(candle),ohlc=$('vtOhlc'+idx);
   if(ohlc&&d.open!=null)ohlc.innerHTML='O '+fmtPrice(d.open)+' H '+fmtPrice(d.high)+' L '+fmtPrice(d.low)+' C '+fmtPrice(d.close)+' <span class="vt-dim">crosshair</span>';}
  lwCharts.forEach(function(o,i){if(!o||i===idx)return;
   try{if(param&&param.time&&param.point){
     var oc=state.slots[i].candles||[],last=oc.length?oc[oc.length-1][4]:null;
     if(last!=null)o.chart.setCrosshairPosition(last,param.time,o.candle);
    }else o.chart.clearCrosshairPosition();}catch(e){}});});
 return rec;
}
function drawLW(idx,cs){
 var rec=ensureLW(idx);if(!rec)return false;
 var sl=state.slots[idx],day=document.body&&document.body.dataset.mode==='day';
 rec.chart.applyOptions({layout:{background:{type:'solid',color:day?'#f7f8f2':'#050607'},
  textColor:day?'#5a6472':'#8a93a6',attributionLogo:true},
  grid:{vertLines:{color:day?'#e3e6da':'#1c1f26'},horzLines:{color:day?'#e3e6da':'#1c1f26'}}});
 var data=lwData(cs),closes=cs.map(function(c){return c[4]});
 var key=sl.sym+'|'+state.tf+'|'+data.length+'|'+(data.length?data[0].time:0)+'|'+JSON.stringify(state.ind)+'|'+(state.replay&&idx===state.activeSlot?state.replayIdx:'');
 if(rec._key!==key){rec._key=key;
  rec.candle.setData(data);
  rec.vol.setData(state.ind.vol?cs.map(function(c){return{time:Math.floor(c[0]),value:c[5]||0,
   color:c[4]>=c[1]?'rgba(8,153,129,.55)':'rgba(242,54,69,.55)'}}):[]);
  rec.ma9.setData(state.ind.ma?lineData(cs,ma(closes,9)):[]);
  rec.ma21.setData(state.ind.ma?lineData(cs,ma(closes,21)):[]);
  if(state.ind.bb){var bb=bollinger(closes,20,2);
   rec.bbU.setData(lineData(cs,bb.map(function(b){return b?b.up:null})));
   rec.bbM.setData(lineData(cs,bb.map(function(b){return b?b.mid:null})));
   rec.bbD.setData(lineData(cs,bb.map(function(b){return b?b.dn:null})));}
  else{rec.bbU.setData([]);rec.bbM.setData([]);rec.bbD.setData([])}
  var showRsi=state.ind.rsi&&idx===state.activeSlot;
  rec.rsi.setData(showRsi?lineData(cs,rsi(closes,14)):[]);
  rec.chart.priceScale('rsi').applyOptions({visible:!!showRsi});
  /* Fib + volume-profile POC as price lines */
  (rec._lines||[]).forEach(function(l){try{rec.candle.removePriceLine(l)}catch(e){}});rec._lines=[];
  if(cs.length&&(state.ind.fib&&idx===2)){
   var hi=Math.max.apply(null,cs.map(function(c){return c[2]})),lo=Math.min.apply(null,cs.map(function(c){return c[3]}));
   [0,0.236,0.382,0.5,0.618,0.786,1].forEach(function(f){
    rec._lines.push(rec.candle.createPriceLine({price:hi-(hi-lo)*f,color:'#ffb020',lineWidth:1,
     lineStyle:LightweightCharts.LineStyle.Dashed,axisLabelVisible:true,title:'Fib '+f.toFixed(3)}))});}
  if(cs.length&&state.ind.vprof){
   var bins=18,prof=new Array(bins).fill(0);
   var hi2=Math.max.apply(null,cs.map(function(c){return c[2]})),lo2=Math.min.apply(null,cs.map(function(c){return c[3]}));
   cs.forEach(function(c){var b=Math.min(bins-1,Math.max(0,Math.floor(((c[2]+c[3])/2-lo2)/((hi2-lo2)||1)*bins)));prof[b]+=c[5]||0});
   var poc=prof.indexOf(Math.max.apply(null,prof));
   rec._lines.push(rec.candle.createPriceLine({price:lo2+(poc+0.5)/bins*(hi2-lo2),color:'#ffb020',
    lineWidth:2,lineStyle:LightweightCharts.LineStyle.Solid,axisLabelVisible:true,title:'VP POC'}));}
  var fitKey=sl.sym+'|'+state.tf;if(rec._fitKey!==fitKey){rec._fitKey=fitKey;try{rec.chart.timeScale().fitContent()}catch(e){}}
 }
 return true;
}
/* live tick: update last candle in place (series.update) */
function applyTick(idx,price,source){
 var sl=state.slots[idx];if(!sl||price==null||!isFinite(price)||price<=0)return false;
 var cs=sl.candles||[];if(!cs.length)return false;
 var bucket=Math.floor(Date.now()/1000/tfSec())*tfSec();
 var last=cs[cs.length-1];
 if(bucket>last[0]){cs.push([bucket,price,price,price,price,0]);if(cs.length>400)cs.shift()}
 else{last[4]=price;if(price>last[2])last[2]=price;if(price<last[3])last[3]=price}
 sl.lastTick=price;sl.tickAt=Date.now();sl.tickSource=source;
 state.tickCount++;state.lastTickAt=new Date().toISOString();state.lastTickPrice=price;state.tickSource=source;
 var rec=lwCharts[idx];
 if(rec&&rec.candle){var c=cs[cs.length-1];
  try{rec.candle.update({time:Math.floor(c[0]),open:c[1],high:c[2],low:c[3],close:c[4]})}catch(e){rec._key='';drawChart()}}
 drawOverlay(idx);updatePaneHead(idx,cs);
 if(idx===state.activeSlot)renderWatch();
 return true;
}
function updatePaneHead(idx,cs){
 var sl=state.slots[idx],symEl=$('vtSym'+idx);
 if(symEl)symEl.textContent=sl.name+' · '+state.tf+' · '+sl.ex+(sl.tickAt?' · ● tick '+timeCT(sl.tickAt):'');
 if(!cs||!cs.length)return;
 var lastC=cs[cs.length-1],prevC=cs[0],chg=(lastC[4]-prevC[1])/prevC[1]*100,ohlc=$('vtOhlc'+idx);
 if(ohlc)ohlc.innerHTML='O '+fmtPrice(lastC[1])+' H '+fmtPrice(lastC[2])+' L '+fmtPrice(lastC[3])
  +' C '+fmtPrice(lastC[4])+' <span class="'+pctCls(chg)+'">('+fmtPct(chg)+')</span>';
}
async function tickSlots(){
 if(location.hash!=='#page/trading'||state.replay)return;
 await Promise.all(state.slots.map(async function(sl,idx){
  if(idx>=state.layout&&state.layout<4&&idx>0&&state.layout===1)return;
  try{
   if(sl.kind==='coin'){var c=state.byMint[sl.mint];if(!c)return;
    var r=await fetch('/api/status?trading=tick&pair='+encodeURIComponent(c.pair||'')+'&mint='+encodeURIComponent(sl.mint));
    if(r.ok){var j=await r.json();
     if(j.price){c.price=j.price;if(j.pair)c.pair=j.pair;applyTick(idx,j.price,'DexScreener tick (proxy)');return}}
    if(c.price)applyTick(idx,c.price,'DexScreener list price')}
   else if(sl.kind==='crypto'){
    var r2=await fetch('https://api.exchange.coinbase.com/products/'+sl.sym+'/ticker',{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r2.ok)return;var j2=await r2.json();applyTick(idx,num(j2.price),'Coinbase ticker')}
   else{var s=state.stocks[sl.sym];if(s&&s.price)applyTick(idx,s.price,'Yahoo delayed quote')}
  }catch(e){}
 }));
}
function drawOverlay(idx){
 var cv=$(idx===0?'vtChart':'vtChart'+idx);if(!cv)return;
 var dpr=window.devicePixelRatio||1,W=cv.clientWidth||700,H=cv.clientHeight||272;
 if(cv.width!==Math.round(W*dpr)){cv.width=W*dpr;cv.height=H*dpr}
 var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 if(idx!==state.activeSlot)return;
 ctx.strokeStyle='#d8ff3d';ctx.lineWidth=1.6;ctx.font='11px ui-monospace,monospace';
 state.drawings.forEach(function(d){
  if(d.type==='fib'){[0,0.236,0.382,0.5,0.618,0.786,1].forEach(function(f){
    var fy=(d.y1+(d.y2-d.y1)*f)*H;ctx.beginPath();ctx.moveTo(d.x1*W,fy);ctx.lineTo(d.x2*W,fy);ctx.stroke();
    ctx.fillStyle='#8a93a6';ctx.fillText(f.toFixed(3),d.x1*W+3,fy-2)});return}
  ctx.beginPath();
  if(d.type==='hline'||d.type==='measure'){ctx.moveTo(0,d.y1*H);ctx.lineTo(W,d.y1*H)}
  else{ctx.moveTo(d.x1*W,d.y1*H);ctx.lineTo(d.x2*W,d.y2*H)}
  ctx.stroke();
  if(d.type==='measure'){ctx.fillStyle='#8a93a6';ctx.fillText(((d.y1-d.y2)*100).toFixed(1)+'%',d.x2*W+4,d.y2*H)}});
 ctx.lineWidth=1;
}

function drawPane(idx){
 var cv=$(idx===0?'vtChart':'vtChart'+idx);if(!cv)return;
 var sl=state.slots[idx];
 if(window.LightweightCharts){
  var cs0=sl.candles||[];
  if(idx===state.activeSlot&&state.replay&&cs0.length)cs0=cs0.slice(0,Math.max(2,state.replayIdx));
  if(cs0.length>300)cs0=cs0.slice(-300);
  updatePaneHead(idx,cs0);
  if(cs0.length)drawLW(idx,cs0);
  else{var sym0=$('vtSym'+idx);if(sym0)sym0.textContent=sl.name+' · '+state.tf+' · '+sl.ex+' · '+(sl.meta||'loading…')}
  drawOverlay(idx);
  if(idx===state.activeSlot&&cs0.length){var last0=cs0[cs0.length-1],chg0=(last0[4]-cs0[0][1])/cs0[0][1]*100,leg0=$('vtLegend');
   if(leg0)leg0.innerHTML='<span>'+esc(sl.sym)+' O '+fmtPrice(last0[1])+'</span><span>H '+fmtPrice(last0[2])+'</span><span>L '+fmtPrice(last0[3])+'</span>'
    +'<span>C '+fmtPrice(last0[4])+'</span><span class="'+pctCls(chg0)+'">'+fmtPct(chg0)+' window</span>'
    +'<span>'+esc(sl.meta||'')+'</span><span>'+cs0.length+' candles · Lightweight Charts™</span>'
    +(state.tickCount?'<span class="vt-up">● tick '+state.tickCount+' '+esc(state.tickSource)+' '+timeCT(state.lastTickAt)+'</span>':'')
    +(state.replay?'<span class="vt-up">REPLAY '+state.replayIdx+'/'+(sl.candles||[]).length+'</span>':'');
   state.candles=sl.candles;state.chartMeta=sl.meta;}
  return;
 }
 var day=document.body&&document.body.dataset.mode==='day';
 var C=day?{bg:'#f7f8f2',grid:'#e3e6da',txt:'#5a6472',up:'#089981',dn:'#f23645'}
          :{bg:'#050607',grid:'#1c1f26',txt:'#8a93a6',up:'#089981',dn:'#f23645'};
 var dpr=window.devicePixelRatio||1,W=cv.clientWidth||700,H=cv.clientHeight||300;
 if(cv.width!==Math.round(W*dpr)){cv.width=W*dpr;cv.height=H*dpr}
 var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.clearRect(0,0,W,H);ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);
 ctx.font='11px ui-monospace,monospace';
 var cs=sl.candles||[];
 if(idx===state.activeSlot&&state.replay&&cs.length)cs=cs.slice(0,Math.max(2,state.replayIdx));
 if(cs.length>140)cs=cs.slice(-140);
 var symEl=$('vtSym'+idx);
 if(symEl)symEl.textContent=sl.name+' · '+state.tf+' · '+sl.ex;
 if(!cs.length){ctx.fillStyle=C.txt;ctx.fillText(sl.meta||'Loading live candles…',14,28);return}
 var lastC=cs[cs.length-1],prevC=cs[0];
 var chg=(lastC[4]-prevC[1])/prevC[1]*100;
 var ohlc=$('vtOhlc'+idx);
 if(ohlc)ohlc.innerHTML='O '+fmtPrice(lastC[1])+' H '+fmtPrice(lastC[2])+' L '+fmtPrice(lastC[3])
  +' C '+fmtPrice(lastC[4])+' <span class="'+pctCls(chg)+'">'+(lastC[4]-prevC[1]>=0?'+':'')+fmtPrice(Math.abs(lastC[4]-prevC[1])).slice(1)+' ('+fmtPct(chg)+')</span>';
 var padR=state.ind.vprof?92:64,padL=6,padT=10;
 var rsiH=(state.ind.rsi&&idx===state.activeSlot)?52:0,volH=state.ind.vol?40:0;
 var priceH=H-padT-rsiH-volH-20;
 var closes=cs.map(function(c){return c[4]});
 var hi=Math.max.apply(null,cs.map(function(c){return c[2]})),lo=Math.min.apply(null,cs.map(function(c){return c[3]}));
 if(hi===lo){hi*=1.01;lo*=0.99}
 var xw=(W-padL-padR)/cs.length;
 function X(i){return padL+xw*(i+0.5)}
 function Y(v){return padT+(hi-v)/(hi-lo)*priceH}
 ctx.strokeStyle=C.grid;ctx.fillStyle=C.txt;
 for(var g=0;g<=4;g++){var v=lo+(hi-lo)*g/4,y=Y(v);
  ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(W-padR,y);ctx.stroke();
  ctx.fillText(fmtPrice(v).replace('$',''),W-58,y+3)}
 /* Fib retracement levels (pane 2 default + toggle) */
 if(state.ind.fib&&idx===2){
  [0,0.236,0.382,0.5,0.618,0.786,1].forEach(function(f,i){
   var fv=hi-(hi-lo)*f,fy=Y(fv);
   ctx.fillStyle=['rgba(242,54,69,.13)','rgba(255,152,0,.10)','rgba(255,235,59,.08)','rgba(76,175,80,.10)','rgba(0,188,212,.10)','rgba(63,81,181,.13)','rgba(156,39,176,.13)'][i];
   ctx.fillRect(padL,fy,W-padL-padR,Math.max(2,priceH*0.09));
   ctx.fillStyle=C.txt;ctx.fillText(f.toFixed(3)+' ('+fmtPrice(fv).replace('$','')+')',padL+4,fy+11)});}
 var bw=Math.max(1,Math.min(9,xw*0.62));
 cs.forEach(function(c,i){var up=c[4]>=c[1];ctx.strokeStyle=ctx.fillStyle=up?C.up:C.dn;
  ctx.beginPath();ctx.moveTo(X(i),Y(c[2]));ctx.lineTo(X(i),Y(c[3]));ctx.stroke();
  var y1=Y(Math.max(c[1],c[4])),y2=Y(Math.min(c[1],c[4]));
  ctx.fillRect(X(i)-bw/2,y1,bw,Math.max(1,y2-y1))});
 /* Bollinger Bands */
 if(state.ind.bb){var bb=bollinger(closes,20,2);
  ctx.fillStyle=day?'rgba(33,150,243,.10)':'rgba(33,150,243,.16)';
  ctx.beginPath();var started=false;
  bb.forEach(function(b,i){if(!b)return;if(!started){ctx.moveTo(X(i),Y(b.up));started=true}else ctx.lineTo(X(i),Y(b.up))});
  for(var i=bb.length-1;i>=0;i--){if(bb[i])ctx.lineTo(X(i),Y(bb[i].dn))}
  ctx.closePath();ctx.fill();
  [['#2196f3','up'],['#ff9800','mid'],['#2196f3','dn']].forEach(function(cfg){
   ctx.strokeStyle=cfg[0];ctx.lineWidth=1.2;ctx.beginPath();var st=false;
   bb.forEach(function(b,i){if(!b)return;if(!st){ctx.moveTo(X(i),Y(b[cfg[1]]));st=true}else ctx.lineTo(X(i),Y(b[cfg[1]]))});
   ctx.stroke();ctx.lineWidth=1});}
 /* MA 9/21 */
 if(state.ind.ma){[['#22d3ee',9],['#ff2ea6',21]].forEach(function(cfg){
  var m=ma(closes,cfg[1]);ctx.strokeStyle=cfg[0];ctx.lineWidth=1.4;ctx.beginPath();var started=false;
  m.forEach(function(v,i){if(v==null)return;if(!started){ctx.moveTo(X(i),Y(v));started=true}else ctx.lineTo(X(i),Y(v))});
  ctx.stroke();ctx.lineWidth=1})}
 /* Volume profile (right side histogram by price) */
 if(state.ind.vprof){
  var bins=18,prof=new Array(bins).fill(0),vmax=0;
  cs.forEach(function(c){var mid=(c[2]+c[3])/2;
   var b=Math.min(bins-1,Math.max(0,Math.floor((mid-lo)/(hi-lo)*bins)));
   prof[b]+=c[5]||0;if(prof[b]>vmax)vmax=prof[b]});
  var poc=prof.indexOf(vmax);
  prof.forEach(function(v,b){if(!v)return;
   var yTop=padT+priceH-(b+1)/bins*priceH,bh=priceH/bins-1;
   var w=v/(vmax||1)*44;
   ctx.fillStyle=b===poc?'rgba(255,176,32,.85)':(b>poc?'rgba(8,153,129,.55)':'rgba(242,54,69,.55)');
   ctx.fillRect(W-padR+2,yTop,w,bh)});
  ctx.fillStyle=C.txt;ctx.fillText('VP',W-padR+2,padT+priceH+12);}
 var last=closes[closes.length-1];
 ctx.strokeStyle=last>=prevC[1]?'rgba(8,153,129,.8)':'rgba(242,54,69,.8)';ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.moveTo(padL,Y(last));ctx.lineTo(W-padR,Y(last));ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=last>=prevC[1]?C.up:C.dn;ctx.fillRect(W-62,Y(last)-8,60,16);
 ctx.fillStyle='#fff';ctx.fillText(fmtPrice(last).replace('$',''),W-58,Y(last)+3);
 if(state.ind.vol){var vmax2=Math.max.apply(null,cs.map(function(c){return c[5]||0}))||1;
  var vy0=padT+priceH+4;ctx.fillStyle=C.txt;ctx.fillText('Vol',padL+2,vy0+10);
  cs.forEach(function(c,i){ctx.fillStyle=c[4]>=c[1]?'rgba(8,153,129,.55)':'rgba(242,54,69,.55)';
   var h=(c[5]||0)/vmax2*(volH-6);ctx.fillRect(X(i)-bw/2,vy0+volH-h,bw,h)})}
 if(rsiH){var r=rsi(closes,14),ry0=H-rsiH-16;
  ctx.strokeStyle=C.grid;ctx.strokeRect(padL,ry0,W-padL-padR,rsiH-4);
  ctx.fillStyle=C.txt;ctx.fillText('RSI 14',padL+4,ry0+12);
  [30,70].forEach(function(lv){var y=ry0+(100-lv)/100*(rsiH-4);
   ctx.strokeStyle='rgba(138,147,166,.35)';ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(W-padR,y);ctx.stroke()});
  ctx.strokeStyle='#8b3dff';ctx.lineWidth=1.5;ctx.beginPath();var st=false;
  r.forEach(function(v,i){if(v==null)return;var y=ry0+(100-v)/100*(rsiH-4);
   if(!st){ctx.moveTo(X(i),y);st=true}else ctx.lineTo(X(i),y)});ctx.stroke();ctx.lineWidth=1}
 /* drawings on active pane only */
 if(idx===state.activeSlot){ctx.strokeStyle='#d8ff3d';ctx.lineWidth=1.6;
  state.drawings.forEach(function(d){
   if(d.type==='fib'){[0,0.236,0.382,0.5,0.618,0.786,1].forEach(function(f){
     var fy=(d.y1+(d.y2-d.y1)*f)*H;ctx.beginPath();ctx.moveTo(d.x1*W,fy);ctx.lineTo(d.x2*W,fy);ctx.stroke();
     ctx.fillStyle=C.txt;ctx.fillText(f.toFixed(3),d.x1*W+3,fy-2)});return}
   ctx.beginPath();
   if(d.type==='hline'||d.type==='measure'){ctx.moveTo(padL,d.y1*H);ctx.lineTo(W-padR,d.y1*H)}
   else{ctx.moveTo(d.x1*W,d.y1*H);ctx.lineTo(d.x2*W,d.y2*H)}
   ctx.stroke();
   if(d.type==='measure'){ctx.fillStyle=C.txt;
    ctx.fillText(((d.y1-d.y2)*100).toFixed(1)+'%',d.x2*W+4,d.y2*H)}});
  ctx.lineWidth=1}
 ctx.fillStyle=C.txt;
 ctx.fillText(timeCT(new Date(cs[0][0]*1000)),padL,H-4);
 ctx.fillText(timeCT(new Date(cs[cs.length-1][0]*1000)),Math.max(padL,W-padR-92),H-4);
 if(idx===state.activeSlot){
  var leg=$('vtLegend');
  if(leg)leg.innerHTML='<span>'+esc(sl.sym)+' O '+fmtPrice(lastC[1])+'</span><span>H '+fmtPrice(lastC[2])+'</span><span>L '+fmtPrice(lastC[3])+'</span>'
   +'<span>C '+fmtPrice(lastC[4])+'</span><span class="'+pctCls(chg)+'">'+fmtPct(chg)+' window</span>'
   +'<span>'+esc(sl.meta||'')+'</span><span>'+cs.length+' candles</span>'
   +(state.replay?'<span class="vt-up">REPLAY '+state.replayIdx+'/'+(sl.candles||[]).length+'</span>':'');
  state.candles=sl.candles;state.chartMeta=sl.meta;
 }
}
function drawChart(){for(var i=0;i<4;i++)drawPane(i)}

async function fetchSlotCandles(sl){
 try{
  if(sl.kind==='stock'||sl.kind==='crypto'){
   var im={'1m':'1m','5m':'5m','15m':'15m','1h':'60m','1d':'1d'}[state.tf];
   var r=await fetch('/api/status?trading=stock&symbol='+encodeURIComponent(sl.sym)+'&interval='+im);
   if(!r.ok)throw new Error('stock proxy '+r.status);
   var j=await r.json();sl.candles=j.candles||[];
   var m=j.meta||{};
   if(sl.kind==='stock')state.stocks[sl.sym]={price:m.regularMarketPrice,chg:m.regularMarketChangePercent};
   sl.meta='Yahoo chart · '+sl.sym+' · '+timeCT(j.fetched_at);
  }else{
   var c=state.byMint[sl.mint];
   if(!c||!c.pair){sl.meta='No pool address yet — chart seats when GeckoTerminal indexes it.';sl.candles=[];return}
   var tfMap={'1m':['minute',1],'5m':['minute',5],'15m':['minute',15],'1h':['hour',1],'1d':['day',1]};
   var t=tfMap[state.tf];
   var r2=await fetch('/api/status?trading=ohlcv&pool='+encodeURIComponent(c.pair)+'&tf='+state.tf);
   if(!r2.ok){r2=await fetch('https://api.geckoterminal.com/api/v2/networks/solana/pools/'+c.pair+
     '/ohlcv/'+t[0]+'?aggregate='+t[1]+'&limit=120',{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r2.ok)throw new Error('gecko ohlcv '+r2.status);
    var j2=await r2.json();
    sl.candles=((j2.data&&j2.data.attributes&&j2.data.attributes.ohlcv_list)||[]).slice().reverse();
   }else{var jp=await r2.json();sl.candles=jp.candles||[]}
   sl.meta='GeckoTerminal OHLCV · pool '+c.pair.slice(0,6)+'… · '+timeCT(Date.now());
  }
 }catch(e){sl.meta='Candle fetch failed ('+e.message+') — retrying, no fake candles.'}
}
async function loadCandles(){
 drawChart();
 await Promise.all(state.slots.map(fetchSlotCandles));
 var sl=state.slots[state.activeSlot];
 state.candles=sl.candles;state.chartMeta=sl.meta;
 drawChart();renderDetail();renderWatch();
}
function setActiveSlot(i){
 state.activeSlot=i;
 document.querySelectorAll('.vt-pane').forEach(function(pn){
  pn.classList.toggle('active',+pn.dataset.pane===i)});
 var sl=state.slots[i];
 if(sl.kind==='coin'){state.sel=sl.mint;state.selKind='coin'}
 else{state.sel=sl.sym;state.selKind='stock'}
 var top=$('vtSearchTop');if(top)top.value=sl.sym;
 state.candles=sl.candles;state.chartMeta=sl.meta;
 renderRows();renderDetail();renderLedger();renderWatch();drawChart();
}
function selectCoin(mint,skipLoad){
 var c=state.byMint[mint];
 state.slots[state.activeSlot]={kind:'coin',mint:mint,sym:c?'$'+c.symbol:mint.slice(0,6),
  name:c?c.name:mint.slice(0,8),ex:c&&c.pump?'pump.fun':(c?c.dex||'Solana':'Solana'),candles:[],meta:'Loading live candles…'};
 state.sel=mint;state.selKind='coin';state.drawings=[];
 var top=$('vtSearchTop');if(top&&c)top.value=c.symbol;
 renderRows();renderDetail();renderLedger();renderWatch();drawChart();
 if(!skipLoad)loadCandles();
}
function selectStock(sym){
 var names={TSLA:'Tesla, Inc.',NFLX:'Netflix, Inc.',META:'Meta Platforms, Inc.',KO:'Coca-Cola Company',
  AAPL:'Apple Inc.',SPY:'SPDR S&P 500 ETF',QQQ:'Invesco QQQ Trust',NVDA:'NVIDIA Corporation'};
 var crypto=/-(USD|USDT)$/.test(sym);
 state.slots[state.activeSlot]={kind:crypto?'crypto':'stock',sym:sym,name:names[sym]||sym,
  ex:crypto?'COINBASE':(sym==='KO'?'NYSE':'NASDAQ'),candles:[],meta:'Loading live candles…'};
 state.sel=sym;state.selKind='stock';state.drawings=[];
 var top=$('vtSearchTop');if(top)top.value=sym;
 renderDetail();renderWatch();drawChart();loadCandles();
}

/* ---------- book / tape / majors ---------- */
async function loadBookTape(){
 try{
  var book,trades;
  var rp=await fetch('/api/status?trading=book');
  if(rp.ok){var jp=await rp.json();book={asks:jp.asks,bids:jp.bids};trades=jp.trades;
   if(jp.majors){[['SOL','solana'],['BTC','bitcoin'],['ETH','ethereum']].forEach(function(x){
    if(jp.majors[x[1]])state.majors[x[0]]={price:jp.majors[x[1]].usd,ch24:jp.majors[x[1]].usd_24h_change}});renderTapeKpis()}}
  else{
   var rs=await Promise.all([
    fetch('https://api.exchange.coinbase.com/products/SOL-USD/book?level=2',{credentials:'omit',referrerPolicy:'no-referrer'}),
    fetch('https://api.exchange.coinbase.com/products/SOL-USD/trades?limit=18',{credentials:'omit',referrerPolicy:'no-referrer'})]);
   book=await rs[0].json();trades=await rs[1].json();}
  var asks=(book.asks||[]).slice(0,9).reverse(),bids=(book.bids||[]).slice(0,9);
  var maxQ=Math.max.apply(null,asks.concat(bids).map(function(x){return parseFloat(x[1])}))||1;
  function row(x,side){var p=parseFloat(x[0]),q=parseFloat(x[1]);
   return '<div class="vt-bookrow '+side+'"><i style="width:'+(q/maxQ*100)+'%"></i>'
   +'<span class="'+(side==='ask'?'vt-dn':'vt-up')+'">'+p.toFixed(2)+'</span><span>'+q.toFixed(2)+'</span><span class="vt-dim">'+fmtUsd(p*q)+'</span></div>'}
  var spread=asks.length&&bids.length?(parseFloat(asks[asks.length-1][0])-parseFloat(bids[0][0])):null;
  $('vtBook').innerHTML=asks.map(function(x){return row(x,'ask')}).join('')
   +'<div style="text-align:center;padding:4px" class="vt-dim">spread '+(spread!=null?'$'+spread.toFixed(2):'—')+' · '+timeCT(Date.now())+'</div>'
   +bids.map(function(x){return row(x,'bid')}).join('');
  $('vtTape2').innerHTML=(Array.isArray(trades)?trades:[]).map(function(t){
   return '<div><span class="'+(t.side==='buy'?'vt-up':'vt-dn')+'">'+t.side.toUpperCase()+'</span>'
   +'<span>'+parseFloat(t.size).toFixed(4)+' SOL</span><span>@ $'+parseFloat(t.price).toFixed(2)+'</span>'
   +'<span class="vt-dim" style="margin-left:auto">'+timeCT(t.time)+'</span></div>'}).join('');
 }catch(e){var b=$('vtBook');if(b)b.textContent='Coinbase book fetch failed — retrying, no fake book.'}
}
async function loadMajors(){
 try{
  var r=await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true',{credentials:'omit',referrerPolicy:'no-referrer'});
  var j=await r.json();
  [['SOL','solana'],['BTC','bitcoin'],['ETH','ethereum']].forEach(function(x){
   if(j[x[1]])state.majors[x[0]]={price:j[x[1]].usd,ch24:j[x[1]].usd_24h_change}});
 }catch(e){}
 ['SPY','QQQ','NVDA','AAPL','NFLX','TSLA','META','KO'].forEach(function(sym){
  fetch('/api/status?trading=stock&symbol='+sym+'&interval=1d').then(function(r){return r.ok?r.json():null})
   .then(function(j){if(j&&j.meta){state.stocks[sym]={price:j.meta.regularMarketPrice,chg:j.meta.regularMarketChangePercent};renderTapeKpis();renderWatch()}})
   .catch(function(){})});
}

/* ---------- data fetch ---------- */
async function directFallback(){
 var jobs=[
  fetch('https://api.dexscreener.com/token-boosts/top/v1',{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.json()}).catch(function(){return[]}),
  fetch('https://api.dexscreener.com/token-profiles/latest/v1',{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.json()}).catch(function(){return[]}),
  fetch('https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1',{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.json()}).catch(function(){return{data:[]}}),
  fetch('https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1',{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.json()}).catch(function(){return{data:[]}})];
 var res=await Promise.all(jobs);
 var addrs=[];res[0].concat(res[1]).forEach(function(x){
  if(x&&x.chainId==='solana'&&x.tokenAddress&&!addrs.includes(x.tokenAddress))addrs.push(x.tokenAddress)});
 var pairs=[];
 for(var i=0;i<Math.min(addrs.length,60);i+=30){
  try{var r=await fetch('https://api.dexscreener.com/latest/dex/tokens/'+addrs.slice(i,i+30).join(','));
   var j=await r.json();pairs=pairs.concat(j.pairs||[])}catch(e){}}
 return{_direct:true,fetched_at:new Date().toISOString(),dex_pairs:pairs,pump_coins:[],
  gecko_trending:res[2].data||[],gecko_new:res[3].data||[],sol:null};
}
async function loadCoins(){
 try{
  var r=await fetch('/api/status?trading=1');
  if(!r.ok)throw new Error('proxy '+r.status);
  ingest(await r.json());
 }catch(e){ingest(await directFallback())}
 state.lastListFetch=Date.now();
 checkAlerts();renderAll();
 if(state.selKind==='coin'&&!state.candles.length)loadCandles();
}
function checkAlerts(){
 var fired=false;
 state.alerts.forEach(function(a){
  var c=state.byMint[a.mint];if(!c||c.ch1==null)return;
  if(Math.abs(c.ch1)>=a.pct&&!a.fired){a.fired=true;fired=true;
   a.msg='🔔 $'+c.symbol+' 1h '+fmtPct(c.ch1)+' hit ±'+a.pct+'% · '+fmtPrice(c.price)+' · '+timeCT(Date.now());
   if(window.Notification&&Notification.permission==='granted')new Notification('Vision Trading alert',{body:a.msg});}});
 if(fired)localStorage.setItem('vtAlerts',JSON.stringify(state.alerts));
}

/* ---------- events ---------- */
function bind(root){
 root.addEventListener('click',function(e){
  var pane=e.target.closest('[data-pane]');
  if(pane&&!e.target.closest('button'))setActiveSlot(+pane.dataset.pane);
  var watchRow=e.target.closest('[data-watch]');
  if(watchRow){if(watchRow.dataset.wkind==='crypto')selectStock(watchRow.dataset.watch+'-USD');
   else selectStock(watchRow.dataset.watch);return}
  var btab=e.target.closest('[data-btab]');
  if(btab){state.bottomTab=btab.dataset.btab;
   root.querySelectorAll('[data-btab]').forEach(function(b){b.classList.toggle('on',b===btab)});
   root.querySelectorAll('[data-bpanel]').forEach(function(pn){pn.hidden=pn.dataset.bpanel!==state.bottomTab});
   drawChart();return}
  var lay=e.target.closest('[data-layout]');
  if(lay){state.layout=+lay.dataset.layout;
   root.querySelectorAll('[data-layout]').forEach(function(b){b.classList.toggle('on',b===lay)});
   var ch=$('vtCharts');if(ch)ch.className='vt-charts layout'+state.layout;
   setTimeout(drawChart,30);return}
  if(e.target.id==='vtThemeBtn'){
   var cur=document.body.dataset.mode==='day'?'night':'day';
   document.body.dataset.mode=cur;try{localStorage.setItem('vision_mode',cur)}catch(err){}
   drawChart();return}
  if(e.target.id==='vtBuyBtn'){paperTrade(true);return}
  if(e.target.id==='vtSellBtn'){paperTrade(false);return}
  if(e.target.id==='vtWatchAdd'){
   if(state.selKind==='coin'&&state.sel&&!state.watch.includes(state.sel)){
    state.watch.push(state.sel);saveWatch();renderRows();renderHeat()}
   var hp=$('vtHeatPanel');if(hp)hp.scrollIntoView({behavior:'smooth',block:'nearest'});return}
  if(e.target.id==='vtTopAlert'){
   var ap=$('vtAlertPanel');if(ap)ap.scrollIntoView({behavior:'smooth',block:'center'});
   var ab=$('vtAlertBtn');if(ab&&state.selKind==='coin')ab.click();return}
  if(e.target.id==='vtTopReplay'){
   var rb=root.querySelector('[data-btab="replay"]');if(rb)rb.click();
   var rs=$('vtReplayStart');if(rs)rs.click();return}
  if(e.target.id==='vtReplayStart'||e.target.id==='vtReplayPlay'||e.target.id==='vtReplayStep'||e.target.id==='vtReplayExit'){
   var sl2=state.slots[state.activeSlot],n=(sl2.candles||[]).length;
   if(e.target.id==='vtReplayExit'){state.replay=false;clearInterval(state.replayTimer)}
   else if(e.target.id==='vtReplayStart'){state.replay=true;state.replayIdx=Math.min(10,n)}
   else if(e.target.id==='vtReplayStep'){state.replay=true;state.replayIdx=Math.min(n,state.replayIdx+1)}
   else{state.replay=true;if(state.replayIdx>=n)state.replayIdx=Math.min(10,n);
    clearInterval(state.replayTimer);
    state.replayTimer=setInterval(function(){
     if(state.replayIdx>=(state.slots[state.activeSlot].candles||[]).length){clearInterval(state.replayTimer);return}
     state.replayIdx++;drawChart();
     var ri=$('vtReplayInfo');if(ri)ri.textContent='Replay candle '+state.replayIdx+'/'+n+' · '+state.slots[state.activeSlot].sym+' · paper only.';
    },350)}
   var ri2=$('vtReplayInfo');
   if(ri2)ri2.textContent=state.replay?('Replay candle '+state.replayIdx+'/'+n+' · '+sl2.sym+' · paper only.'):'Replay off — live chart.';
   drawChart();return}
  if(e.target.id==='vtStratRun'){
   var sl3=state.slots[state.activeSlot],cs3=sl3.candles||[],out=$('vtStratOut');
   if(cs3.length<25){if(out)out.textContent='Not enough candles ('+cs3.length+') for EMA 9/21 — pick a liquid symbol/timeframe.';return}
   var closes3=cs3.map(function(c){return c[4]}),f=ma(closes3,9),slo=ma(closes3,21);
   var cash=100,qty=0,trades=0,wins=0,entry=0,log=[];
   for(var i=22;i<cs3.length;i++){
    if(!qty&&f[i-1]<=slo[i-1]&&f[i]>slo[i]){qty=cash/closes3[i];entry=closes3[i];cash=0;trades++;
     log.push(timeCT(new Date(cs3[i][0]*1000))+' LONG '+sl3.sym+' @ '+fmtPrice(entry))}
    else if(qty&&f[i-1]>=slo[i-1]&&f[i]<slo[i]){cash=qty*closes3[i];
     if(closes3[i]>entry)wins++;log.push(timeCT(new Date(cs3[i][0]*1000))+' CLOSE @ '+fmtPrice(closes3[i])+' · equity '+fmtUsd(cash));qty=0}}
   var equity=cash+(qty?qty*closes3[closes3.length-1]:0);
   var closed=log.filter(function(x){return x.includes('CLOSE')}).length;
   if(out)out.innerHTML='Strategy Tester · '+esc(sl3.sym)+' · '+state.tf+' · '+cs3.length+' real candles<br>'
    +'Trades '+trades+' · closed '+closed+' · wins '+wins+(closed?' ('+Math.round(wins/closed*100)+'%)':'')
    +' · paper equity '+fmtUsd(equity)+' ('+fmtPct(equity-100)+' vs $100)<br>'
    +(log.slice(-8).join('<br>')||'No crossovers in window — Ledger sits out.')
    +'<br>Paper backtest only, fees/slippage excluded — not a profit promise.';
   return}

  var star=e.target.closest('[data-star]');
  if(star){e.stopPropagation();var m=star.dataset.star;
   state.watch=state.watch.includes(m)?state.watch.filter(function(x){return x!==m}):state.watch.concat(m);
   saveWatch();renderRows();renderHeat();return}
  var tab=e.target.closest('[data-tab]');
  if(tab){state.tab=tab.dataset.tab;
   root.querySelectorAll('[data-tab]').forEach(function(b){b.classList.toggle('on',b===tab)});renderRows();return}
  var tf=e.target.closest('[data-tf]');
  if(tf){state.tf=tf.dataset.tf;
   root.querySelectorAll('[data-tf]').forEach(function(b){b.classList.toggle('on',b===tf)});loadCandles();return}
  var ind=e.target.closest('[data-ind]');
  if(ind){state.ind[ind.dataset.ind]=!state.ind[ind.dataset.ind];ind.classList.toggle('on');drawChart();return}
  var dr=e.target.closest('[data-draw]');
  if(dr){var tool=dr.dataset.draw;
   if(tool==='clear'){state.drawings=[];drawChart()}
   else if(tool==='eye'){state._hideDraw=!state._hideDraw;dr.classList.toggle('on',state._hideDraw);
    if(state._hideDraw){state._savedDraw=state.drawings;state.drawings=[]}
    else state.drawings=state._savedDraw||[];drawChart()}
   else if(tool==='lock'){state._lockDraw=!state._lockDraw;dr.classList.toggle('on',state._lockDraw)}
   else if(tool==='magnet'){state._magnet=!state._magnet;dr.classList.toggle('on',state._magnet)}
   else{state.draw=tool;
    root.querySelectorAll('[data-draw]').forEach(function(b){
     if(['none','trend','hline','fib','measure','text'].includes(b.dataset.draw))b.classList.toggle('on',b===dr)});
    root.querySelectorAll('.vt-overlay').forEach(function(cv){cv.style.pointerEvents=tool==='none'?'none':'auto'})}
   return}
  var da=e.target.closest('[data-delalert]');
  if(da){state.alerts.splice(+da.dataset.delalert,1);
   localStorage.setItem('vtAlerts',JSON.stringify(state.alerts));renderAlerts();return}
  if(e.target.id==='vtRefresh'){loadCoins();loadBookTape();loadMajors();loadCandles();return}
  if(e.target.id==='vtSearchBtn'){doSearch();return}
  if(e.target.id==='vtPaperBuy'){paperTrade(true);return}
  if(e.target.id==='vtPaperSell'){paperTrade(false);return}
  if(e.target.id==='vtPaperReset'){state.paper={cash:100,positions:{},journal:[{t:timeCT(Date.now()),msg:'Paper reset to $100'}]};
   savePaper();renderPaper();renderTapeKpis();return}
  if(e.target.id==='vtAlertBtn'){
   var c=state.byMint[state.sel];if(!c)return;
   var pct=Math.max(5,parseFloat($('vtAlertPct').value)||50);
   state.alerts.push({mint:c.mint,pct:pct,fired:false,msg:'Watching $'+c.symbol+' for ±'+pct+'% 1h move · set '+timeCT(Date.now())});
   localStorage.setItem('vtAlerts',JSON.stringify(state.alerts));renderAlerts();
   if(window.Notification&&Notification.permission==='default')Notification.requestPermission();
   return}
  var row=e.target.closest('[data-mint]');
  if(row&&row.dataset.mint){selectCoin(row.dataset.mint);return}
 });
 var topSearch=$('vtSearchTop');
 if(topSearch)topSearch.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;var q=$('vtSearch');if(q)q.value=topSearch.value;doSearch()});
 var search=$('vtSearch');
 if(search){search.addEventListener('input',function(){renderRows()});
  search.addEventListener('keydown',function(e){if(e.key==='Enter')doSearch()})}
 /* chart drawing on any pane (click sets active pane first) */
 root.querySelectorAll('.vt-canvas').forEach(function(cv){
  var drawing=null;
  cv.addEventListener('pointerdown',function(e){
   setActiveSlot(+cv.dataset.canvas);
   cv.style.pointerEvents=(state.draw==='none'||state._lockDraw)?'none':'auto';
   if(state.draw==='none'||state._lockDraw)return;
   var r=cv.getBoundingClientRect();
   var y=(e.clientY-r.top)/r.height;
   if(state._magnet){var sl4=state.slots[state.activeSlot],cs4=sl4.candles||[];
    if(cs4.length){var hi4=Math.max.apply(null,cs4.map(function(c){return c[2]})),
     lo4=Math.min.apply(null,cs4.map(function(c){return c[3]}));
     var last4=cs4[cs4.length-1];
     var cands=[last4[1],last4[2],last4[3],last4[4]].map(function(v){return (hi4-v)/(hi4-lo4||1)});
     y=cands.reduce(function(a,b){return Math.abs(b-y)<Math.abs(a-y)?b:a},cands[0])}}
   drawing={type:state.draw==='text'?'hline':state.draw,
    x1:(e.clientX-r.left)/r.width,y1:y,x2:(e.clientX-r.left)/r.width,y2:y};
   state.drawings.push(drawing);try{cv.setPointerCapture(e.pointerId)}catch(err){}});
  cv.addEventListener('pointermove',function(e){
   if(!drawing)return;var r=cv.getBoundingClientRect();
   drawing.x2=(e.clientX-r.left)/r.width;drawing.y2=(e.clientY-r.top)/r.height;drawChart()});
  cv.addEventListener('pointerup',function(){drawing=null;drawChart()});
 });
 /* movable / resizable panels (orb + sidebar untouched) */
 root.querySelectorAll('.vt-panel').forEach(function(p){
  var h=p.querySelector('h3'),rz=p.querySelector('.vt-resize');
  function drag(e,mode){
   e.preventDefault();var sx=e.clientX,sy=e.clientY;
   var rect=p.getBoundingClientRect(),ox=parseFloat(p.dataset.dx||0),oy=parseFloat(p.dataset.dy||0);
   function mv(ev){
    if(mode==='move'){var dx=ox+ev.clientX-sx,dy=oy+ev.clientY-sy;
     p.dataset.dx=dx;p.dataset.dy=dy;p.style.transform='translate('+dx+'px,'+dy+'px)';p.style.zIndex=5}
    else{p.style.width=Math.max(260,rect.width+ev.clientX-sx)+'px';
     p.style.height=Math.max(120,rect.height+ev.clientY-sy)+'px';drawChart()}}
   function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up)}
   addEventListener('pointermove',mv);addEventListener('pointerup',up)}
  if(h)h.addEventListener('pointerdown',function(e){
   if(e.target.closest('button,input,a'))return;drag(e,'move')});
  if(rz)rz.addEventListener('pointerdown',function(e){drag(e,'resize')});
  h&&h.addEventListener('dblclick',function(){
   p.style.transform='';p.style.width='';p.style.height='';p.dataset.dx=0;p.dataset.dy=0;drawChart()});
 });
}
async function doSearch(){
 var q=($('vtSearch').value||'').trim();if(!q)return;
 var up=q.toUpperCase();
 var stockList=['SPY','QQQ','AAPL','NVDA','TSLA','MSFT','AMZN','META','GOOGL','AMD','COIN','MSTR','DIA','IWM','GLD','USO'];
 if(stockList.includes(up)||/^\^?[A-Z]{1,5}$/.test(up)&&state.coins.every(function(c){return c.symbol.toUpperCase()!==up})){
  /* try stock first only for known list; unknown tickers fall to dex search */
  if(stockList.includes(up)){selectStock(up);return}
 }
 try{
  var r=await fetch('https://api.dexscreener.com/latest/dex/search?q='+encodeURIComponent(q));
  var j=await r.json();var pairs=(j.pairs||[]).filter(function(p){return p.chainId==='solana'});
  pairs.sort(function(a,b){return ((b.liquidity&&b.liquidity.usd)||0)-((a.liquidity&&a.liquidity.usd)||0)});
  if(pairs.length){var c=fromDexPair(pairs[0]);state.byMint[c.mint]=c;
   if(!state.coins.some(function(x){return x.mint===c.mint}))state.coins.unshift(c);
   selectCoin(c.mint);renderAll();return}
 }catch(e){}
 if(/^[A-Z.\-^]{1,8}$/.test(up))selectStock(up);
}
async function paperTrade(buy){
 var c=state.byMint[state.sel],key=state.sel,sym,price,verdict=null,score=null;
 if(c&&state.selKind==='coin'){sym='$'+c.symbol;price=c.price;var l=ledger(c);verdict=l.verdict;score=l.score}
 else{var sl=state.slots[state.activeSlot];sym=sl.sym;key=sl.sym;
  price=sl.candles&&sl.candles.length?sl.candles[sl.candles.length-1][4]
   :(state.stocks[sym]?state.stocks[sym].price:null)}
 if(!price){state.paper.journal.unshift({t:timeCT(Date.now()),msg:'PAPER '+(buy?'BUY':'SELL')+' '+sym+' — no live price yet, nothing filled'});
  savePaper();renderPaper();return}
 var amt=parseFloat(($('vtAmt')||{}).value)||10;
 if(buy&&window.VisionGuardian){
  var lim=function(id){var v=parseFloat(($(id)||{}).value);return v>0?v:null};
  var g=await window.VisionGuardian.guardTrade({buy:true,isCoin:!!(c&&state.selKind==='coin'),symbol:sym,amount:amt,
   cash:state.paper.cash,verdict:verdict,score:score,liq:c?c.liq:null,ch1:c?c.ch1:null,vol24:c?c.vol24:null,
   mcap:c?c.mcap:null,ageMin:c&&c.created?(Date.now()-c.created)/60000:null,
   budget:lim('vtLimBudget'),maxTrade:lim('vtLimMax'),stopLoss:lim('vtLimSl')});
  if(!g.proceed){
   state.paper.journal.unshift({t:timeCT(Date.now()),msg:'◎ VISIO GUARDIAN STOPPED paper buy '+sym+' — '+g.flags.join('; ')});
   savePaper();renderPaper();return}
  if(g.overridden)state.paper.journal.unshift({t:timeCT(Date.now()),msg:'◎ GUARDIAN OVERRIDE paper buy '+sym+' — user proceeded past: '+g.flags.join('; ')});
 }
 if(buy){
  if(amt>state.paper.cash)amt=state.paper.cash;
  if(amt<=0)return;
  var pos=state.paper.positions[key]||{qty:0,cost:0,entry:price,sym:sym};
  pos.qty+=amt/price;pos.cost+=amt;pos.entry=pos.cost/pos.qty;pos.sym=sym;
  state.paper.positions[key]=pos;state.paper.cash-=amt;
  state.paper.journal.unshift({t:timeCT(Date.now()),msg:'PAPER BUY '+sym+' '+fmtUsd(amt)+' @ '+fmtPrice(price)+(verdict?' · Ledger '+verdict+' '+score:' · stock/crypto paper')});
 }else{
  var pos2=state.paper.positions[key];if(!pos2){
   state.paper.journal.unshift({t:timeCT(Date.now()),msg:'PAPER SELL '+sym+' — no position held, nothing filled'});
   savePaper();renderPaper();return}
  var val=pos2.qty*price,pnl=val-pos2.cost;
  state.paper.cash+=val;delete state.paper.positions[key];
  state.paper.journal.unshift({t:timeCT(Date.now()),msg:'PAPER SELL '+sym+' '+fmtUsd(val)+' @ '+fmtPrice(price)+' · P&L '+(pnl>=0?'+':'')+fmtUsd(pnl)});
 }
 savePaper();renderPaper();renderTapeKpis();
}


/* ---------- Visio controls trading (voice/type) ---------- */
function orbCursor(){
 var el=$('vtOrbCursor');
 if(!el){el=document.createElement('div');el.id='vtOrbCursor';
  el.innerHTML='<span class="vt-orb-ball"></span><span class="vt-orb-label"></span>';
  document.body.appendChild(el)}
 return el;
}
function orbGo(selector,label,action){
 return new Promise(function(resolve){
  var target=typeof selector==='string'?document.querySelector(selector):selector;
  var cur=orbCursor(),lab=cur.querySelector('.vt-orb-label');
  if(lab)lab.textContent=label||'';
  cur.classList.add('show');
  if(target){target.scrollIntoView({behavior:'smooth',block:'nearest'});
   var r=target.getBoundingClientRect();
   cur.style.left=(r.left+r.width/2)+'px';cur.style.top=(r.top+r.height/2)+'px';}
  setTimeout(function(){
   cur.classList.add('click');
   setTimeout(function(){cur.classList.remove('click');
    if(action)action();
    else if(target&&target.click)target.click();
    setTimeout(function(){cur.classList.remove('show');resolve(true)},650);
   },220);
  },480);
 });
}
function orbSay(msg){
 var st=$('vtOrbStatus');if(st)st.textContent='◎ '+msg;
 if(window.__visionOrb&&window.__visionOrb.speak)window.__visionOrb.speak(msg);
 return msg;
}
async function orbCommand(raw){
 var text=String(raw||'').trim();if(!text)return'';
 var t=text.toLowerCase().replace(/^(hey visio|hey vision|visio|vision|orb)[, ]+/,'');
 /* real money: money Ask, exact approval, never auto */
 if(/\breal (buy|sell|trade)\b/.test(t)||/\bbuy .*for real\b/.test(t)){
  await orbGo('#vtRealBtn','Real trade — money Ask');
  return orbSay('Real trade is money Ask, Anthony. Executor stays locked until funded wallet, your exact trade approval, and risk limits seat. Paper only right now.');}
 var m;
 if(m=t.match(/paper (buy|sell)(?:\s+\$?(\d+(?:\.\d+)?))?/)){
  if(m[2]){var amt=$('vtAmt');if(amt)amt.value=m[2]}
  await orbGo(m[1]==='buy'?'#vtBuyBtn':'#vtSellBtn','Paper '+m[1]);
  var j=state.paper.journal[0];
  return orbSay('Paper '+m[1]+' done. '+(j?j.msg:''));}
 if(/ledger|scan|signal/.test(t)&&!/scroll/.test(t)){
  await orbGo('#vtLedgerPanel','Ledger scan',function(){renderLedger();loadCoins()});
  var sig=signals()[0];
  return orbSay(sig?('Ledger scan: top signal $'+sig.c.symbol+' '+sig.l.verdict+' '+sig.l.score+', liquidity '+fmtUsd(sig.c.liq)+', age '+ageStr(sig.c.created)+'.')
   :'Ledger scan done. No ALLOW signal this scan — sit out.');}
 if(m=t.match(/(?:timeframe|tf)?\s*(1|5|15)\s*(?:m|min|minute)/)||t.match(/\b(1h|1 hour|hourly)\b/)||t.match(/\b(1d|1 day|daily)\b/)){
  var tf=/hour|1h/.test(t)?'1h':/day|daily|1d/.test(t)?'1d':m[1]+'m';
  await orbGo('[data-tf="'+tf+'"]','Timeframe '+tf);
  return orbSay('Timeframe '+tf+' on all charts.');}
 var indMap=[['bollinger','bb'],['fib','fib'],['volume profile','vprof'],['vprofile','vprof'],['rsi','rsi'],['moving average','ma'],['\bma\b','ma'],['volume','vol']];
 for(var ii=0;ii<indMap.length;ii++){
  if(new RegExp(indMap[ii][0]).test(t)){
   var key=indMap[ii][1],want=/\boff\b|hide|remove/.test(t)?false:/\bon\b|show|add/.test(t)?true:!state.ind[key];
   if(state.ind[key]!==want)await orbGo('[data-ind="'+key+'"]',indMap[ii][0].replace(/\\b/g,'')+' '+(want?'on':'off'));
   else await orbGo('[data-ind="'+key+'"]',key+' already '+(want?'on':'off'),function(){});
   return orbSay(indMap[ii][0].replace(/\\b/g,'')+' '+(want?'on':'off')+'.');}}
 if(m=t.match(/([124])\s*(?:chart|pane|grid)/)){
  await orbGo('[data-layout="'+m[1]+'"]',m[1]+' chart layout');
  return orbSay(m[1]+'-chart layout.');}
 if(m=t.match(/chart\s*([1-4])\b|pane\s*([1-4])\b/)){
  var idx=+(m[1]||m[2])-1;
  await orbGo('[data-pane="'+idx+'"]','Chart '+(idx+1),function(){setActiveSlot(idx)});
  return orbSay('Chart '+(idx+1)+' active: '+state.slots[idx].sym+'.');}
 var tabMap=[['pump','pump'],['top mover','movers'],['just created','new'],['new coin','new'],['graduat','grad'],['boost','boost'],['watchlist heat','watch']];
 for(var ti=0;ti<tabMap.length;ti++){
  if(t.includes(tabMap[ti][0])&&!/watchlist add|add.*watch/.test(t)){
   var bt=document.querySelector('[data-btab="screener"]');if(bt)bt.click();var sq=$('vtSearch');if(sq)sq.value='';
   await orbGo('[data-tab="'+tabMap[ti][1]+'"]',tabMap[ti][0]);
   return orbSay(tabMap[ti][0]+' lane open, '+sortedCoins(tabMap[ti][1]).length+' live coins.');}}
 if(/add.*watch|watchlist add|star/.test(t)){
  await orbGo('#vtWatchAdd','Add to watchlist');
  return orbSay('Added to watchlist heat.');}
 if(m=t.match(/alert(?:\s+(\d+))?/)){
  if(m[1]){var ap=$('vtAlertPct');if(ap)ap.value=m[1]}
  await orbGo('#vtAlertBtn','Set alert');
  return orbSay('Alert set on selected coin'+(m[1]?' at '+m[1]+'%':'')+'.');}
 var btabMap=[['strategy','strategy'],['pine','strategy'],['replay','replay'],['screener','screener'],['paper trading','paper'],['trade tab','trade']];
 for(var bi=0;bi<btabMap.length;bi++){
  if(t.includes(btabMap[bi][0])){
   await orbGo('[data-btab="'+btabMap[bi][1]+'"]',btabMap[bi][0]);
   if(btabMap[bi][1]==='strategy'){var sr=$('vtStratRun');if(sr)setTimeout(function(){sr.click()},300)}
   if(btabMap[bi][1]==='replay'){var rs=$('vtReplayStart');if(rs)setTimeout(function(){rs.click()},300)}
   return orbSay(btabMap[bi][0]+' open.');}}
 if(/scroll/.test(t)){
  var dest=/ledger/.test(t)?'#vtLedgerPanel':/book|depth|tape/.test(t)?'#vtBookPanel'
   :/watch/.test(t)?'#vtWatch':/news/.test(t)?'#vtNews':/screener|coin/.test(t)?'#vtRows'
   :/alert/.test(t)?'#vtAlertPanel':/heat/.test(t)?'#vtHeatPanel':null;
  if(dest){await orbGo(dest,'Scroll',function(){
    var el=document.querySelector(dest);if(el)el.scrollIntoView({behavior:'smooth',block:'center'})});
   return orbSay('Scrolled there.');}
  var dir=/up|top/.test(t)?-1:1;
  await orbGo('#vtTv','Scroll',function(){window.scrollBy({top:dir*600,behavior:'smooth'});
   var pv=document.getElementById('pageView');if(pv)pv.scrollBy({top:dir*600,behavior:'smooth'})});
  return orbSay('Scrolled '+(dir>0?'down':'up')+'.');}
 if(/day theme|ultra white|light mode/.test(t)||/night theme|onyx|dark mode/.test(t)){
  var wantDay=/day|ultra|light/.test(t);
  if((document.body.dataset.mode==='day')!==wantDay)await orbGo('#vtThemeBtn',wantDay?'Day ultra-white':'Night onyx');
  return orbSay(wantDay?'Day ultra-white theme.':'Night onyx theme.');}
 if(/refresh|reload|live data/.test(t)){
  await orbGo('#vtRefresh','Refresh live data');
  return orbSay('Live data refreshing.');}
 /* symbol switch: stocks/crypto/memecoin by name or ticker */
 var symMatch=t.match(/(?:show|open|chart|switch to|load|symbol)\s+\$?([a-z0-9.\-]{2,20})/)
  ||t.match(/^\$?([a-z]{2,6})$/);
 if(symMatch){
  var q=symMatch[1].toUpperCase();
  var coin=state.coins.find(function(c){return c.symbol.toUpperCase()===q});
  await orbGo('#vtSearchTop','Load '+q,function(){
   var top=$('vtSearchTop');if(top)top.value=q;
   var srch=$('vtSearch');if(srch)srch.value=q;
   if(coin)selectCoin(coin.mint);else doSearch();});
  return orbSay('Loading '+q+' into chart '+(state.activeSlot+1)+'.');}
 return orbSay('That one is not a trading control I can fire yet, Anthony. I can execute: show TSLA, pump.fun, 5 minute, Bollinger off, Ledger scan, paper buy 10, scroll to Ledger.');
}
function bindOrb(){
 var go=$('vtOrbGo'),inp=$('vtOrbCmd'),mic=$('vtOrbMic');
 if(go&&!go.dataset.bound){go.dataset.bound='1';
  go.addEventListener('click',function(){orbCommand(inp?inp.value:'')});
  if(inp)inp.addEventListener('keydown',function(e){if(e.key==='Enter')orbCommand(inp.value)});
  if(mic)mic.addEventListener('click',function(){
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){orbSay('Mic voice-in not available in this browser. Type the orb command.');return}
   var rec=new SR();rec.lang='en-US';rec.interimResults=false;
   orbSay('Listening, Anthony. Trading command?');
   rec.onresult=function(ev){var said=ev.results[0][0].transcript;
    if(inp)inp.value=said;orbCommand(said)};
   rec.onerror=function(){orbSay('Mic blocked or no speech heard. Type it.')};
   try{rec.start()}catch(e){orbSay('Mic blocked. Type it.')}});
 }
 /* Hey Visio / talkTurn routes trading commands here first */
 if(window.__visionTalk&&window.__visionTalk.talkTurn&&!window.__visionTalk._vtWrapped){
  var orig=window.__visionTalk.talkTurn;
  window.__visionTalk.talkTurn=function(text){
   var t=String(text||'').toLowerCase();
   if(location.hash==='#page/trading'||/trading|pump|memecoin|ledger|paper (buy|sell)|bollinger|watchlist|chart|ticker/.test(t)){
    if(location.hash!=='#page/trading'&&window.__visionFlow)window.__visionFlow.openPage('trading');
    setTimeout(function(){orbCommand(text)},location.hash==='#page/trading'?0:600);
    return}
   return orig(text)};
  window.__visionTalk._vtWrapped=true;
 }
}

/* ---------- heartbeat ---------- */
var timers=[];
function startLoops(){
 timers.forEach(clearInterval);timers=[];
 timers.push(setInterval(function(){ /* 1s heartbeat */
  if(location.hash!=='#page/trading')return;
  state.beat++;
  var b=$('vtBeat');if(b)b.textContent=state.beat;var ck=$('vtClock');if(ck)ck.textContent=timeCT(Date.now())+' · beat '+state.beat;
  var left=Math.max(0,15-Math.floor((Date.now()-state.lastListFetch)/1000));
  var cd=$('vtCount');if(cd)cd.textContent=left;
  if(state.beat%2===0)tickSlots();
  if(state.beat%5===0){loadBookTape();
   if(state.selKind==='coin'&&state.beat%15===0)loadCandles()}
  if(left<=0)loadCoins();
 },1000));
}
function init(){
 var root=$('vtRoot');if(!root||root.dataset.bound)return;
 root.dataset.bound='1';bind(root);bindOrb();
 if(window.MutationObserver&&!window._vtThemeObs){window._vtThemeObs=new MutationObserver(function(){drawChart()});
  window._vtThemeObs.observe(document.body,{attributes:true,attributeFilter:['data-mode']})}
 loadCoins();loadBookTape();loadMajors();loadNews();loadCandles();startLoops();
 addEventListener('resize',drawChart);
}

/* ---------- page override (after distinct/monitor, trading only) ---------- */
var prev=window.__hyperPage;
window.__hyperPage=function(slug,p,slugs,PAGES){
 if(slug!=='trading')return prev?prev(slug,p,slugs,PAGES):'';
 var pv=document.getElementById('pageView');if(pv)pv.dataset.design='trading';
 var head='<div class="pv-head"><div><div class="pv-crumb">VISION · MASTER COMMAND OS · PAGE '+(slugs.indexOf(slug)+1)+' / '+slugs.length+' · TRADING TERMINAL</div>'
  +'<h1>Trading <b>Terminal</b></h1></div>'
  +'<span class="pv-status">● LIVE DATA · PAPER $100 · REAL EXECUTOR LOCKED</span>'
  +'<button class="pv-back" data-close>← COMMAND DECK</button><button class="pv-back" data-flow>◎ FLOW CHART</button></div>'
  +'<p style="color:var(--dim);margin:0 0 12px">Real day-trading platform: pump.fun + DexScreener coins, TradingView-style candles, Ledger signals, order book/tape, positions/P&amp;L. Agents trade paper until wallet + exact approval + risk limits seat.</p>';
 setTimeout(init,0);
 return head+shell(p);
};
if(location.hash==='#page/trading'&&window.__visionFlow)window.__visionFlow.openPage('trading');
window.__visionTrading={state:state,ledger:ledger,loadCoins:loadCoins,selectCoin:selectCoin,selectStock:selectStock,command:orbCommand,orbGo:orbGo,tickSlots:tickSlots,applyTick:applyTick,lwCharts:lwCharts,drawChart:drawChart};
})();
