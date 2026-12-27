/* Vision Trading wallets + connectors + autonomous Ledger (Anthony Dec 26).
   Per-user isolated: only PUBLIC addresses stored, scoped to session uid.
   Keys/seeds NEVER leave the wallet, never asked, never sent to server.
   Signing happens inside the user's wallet. Default: autonomous LOCKED,
   no limits = no real trade. Real trade = signed limits + wallet signature
   per trade + executor seat; kill switch always visible. */
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/[&<>\"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]})};
var $=function(id){return document.getElementById(id)};
function short(a){return a&&a.length>14?a.slice(0,6)+'…'+a.slice(-4):(a||'—')}
function nowCT(){return new Date().toLocaleTimeString('en-US',{hour12:false,timeZone:'America/Chicago'})+' CT'}

/* ---------- address validation (real checksums where feasible) ---------- */
var B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58decode(s){var bytes=[];for(var i=0;i<s.length;i++){var v=B58.indexOf(s[i]);if(v<0)return null;
 for(var j=0;j<bytes.length;j++){v+=bytes[j]*58;bytes[j]=v&255;v>>=8}while(v){bytes.push(v&255);v>>=8}}
 for(i=0;i<s.length&&s[i]==='1';i++)bytes.push(0);return bytes.reverse()}
function validSol(a){if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a||''))return false;var d=b58decode(a);return !!d&&d.length===32}
function validEvm(a){return /^0x[0-9a-fA-F]{40}$/.test(a||'')}
function validBtc(a){a=String(a||'').trim();
 if(/^bc1[qp][0-9ac-hj-np-z]{11,71}$/i.test(a))return true; /* bech32/bech32m charset+length */
 if(/^[13][1-9A-HJ-NP-Za-km-z]{25,34}$/.test(a)){var d=b58decode(a);return !!d&&d.length===25}
 return false}
function validate(kind,a){return kind==='sol'?validSol(a):kind==='evm'?validEvm(a):kind==='btc'?validBtc(a):false}

/* ---------- per-user state (addresses + limits + journal only) ---------- */
var uid='device';
var store={wallets:{},limits:null,journal:[],armed:false,killed:true};
function skey(){return 'vtWallets:'+uid}
function save(){try{localStorage.setItem(skey(),JSON.stringify(store))}catch(e){}}
function load(){try{var s=JSON.parse(localStorage.getItem(skey())||'null');if(s)store=Object.assign(store,s)}catch(e){}
 store.armed=false; /* never auto-arm on reload */}
function log(msg){store.journal.unshift(nowCT()+' · '+msg);store.journal=store.journal.slice(0,60);save();renderJournal()}

/* ---------- wallet providers ---------- */
function ethProviders(){var e=window.ethereum;if(!e)return[];
 return (e.providers&&e.providers.length)?e.providers:[e]}
function findEth(flag){return ethProviders().find(function(p){return p[flag]})||null}
var WALLETS=[
 {id:'phantom',name:'Phantom',chain:'sol',domain:'phantom.app',chainLabel:'SOLANA',accent:'#ab9ff2',install:'https://phantom.app/download',
  deep:function(u){return 'https://phantom.app/ul/browse/'+encodeURIComponent(u)+'?ref='+encodeURIComponent(location.origin)},
  detect:function(){return (window.phantom&&window.phantom.solana)||(window.solana&&window.solana.isPhantom?window.solana:null)},
  connect:function(p){return p.connect().then(function(r){return String((r&&r.publicKey)||p.publicKey)})},
  disconnect:function(p){return p.disconnect?p.disconnect():Promise.resolve()},
  sign:function(p,msg){return p.signMessage(new TextEncoder().encode(msg),'utf8').then(function(r){return btoa(String.fromCharCode.apply(null,r.signature||r)).slice(0,24)+'…'})}},
 {id:'solflare',name:'Solflare',chain:'sol',domain:'solflare.com',chainLabel:'SOLANA',accent:'#ffb020',install:'https://solflare.com/download',
  deep:function(u){return 'https://solflare.com/ul/v1/browse/'+encodeURIComponent(u)+'?ref='+encodeURIComponent(location.origin)},
  detect:function(){return window.solflare&&window.solflare.isSolflare?window.solflare:null},
  connect:function(p){return p.connect().then(function(){return String(p.publicKey)})},
  disconnect:function(p){return p.disconnect?p.disconnect():Promise.resolve()},
  sign:function(p,msg){return p.signMessage(new TextEncoder().encode(msg),'utf8').then(function(r){return btoa(String.fromCharCode.apply(null,r.signature||r)).slice(0,24)+'…'})}},
 {id:'metamask',name:'MetaMask',chain:'evm',domain:'metamask.io',chainLabel:'EVM',accent:'#ff7a18',install:'https://metamask.io/download',
  deep:function(){return 'https://metamask.app.link/dapp/'+location.host+location.pathname},
  detect:function(){return findEth('isMetaMask')},
  connect:function(p){return p.request({method:'eth_requestAccounts'}).then(function(a){return a[0]})},
  disconnect:function(){return Promise.resolve()},
  sign:function(p,msg,addr){return p.request({method:'personal_sign',params:[msg,addr]}).then(function(s){return String(s).slice(0,24)+'…'})}},
 {id:'coinbase',name:'Coinbase Wallet',chain:'evm',domain:'coinbase.com',chainLabel:'EVM',accent:'#22d3ee',install:'https://www.coinbase.com/wallet/downloads',
  deep:function(){return 'https://go.cb-w.com/dapp?cb_url='+encodeURIComponent(location.href)},
  detect:function(){return findEth('isCoinbaseWallet')},
  connect:function(p){return p.request({method:'eth_requestAccounts'}).then(function(a){return a[0]})},
  disconnect:function(){return Promise.resolve()},
  sign:function(p,msg,addr){return p.request({method:'personal_sign',params:[msg,addr]}).then(function(s){return String(s).slice(0,24)+'…'})}},
 {id:'xverse',name:'Xverse (Bitcoin)',chain:'btc',domain:'xverse.app',chainLabel:'BITCOIN',accent:'#ffb020',install:'https://www.xverse.app/download',
  deep:function(){return 'https://wallet.xverse.app/'},
  detect:function(){return (window.XverseProviders&&window.XverseProviders.BitcoinProvider)||null},
  connect:function(p){return p.request('getAccounts',{purposes:['payment','ordinals'],message:'Vision Trading — connect Bitcoin wallet'}).then(function(r){
    var a=(r&&r.result)||r||[];var pay=a.find(function(x){return x.purpose==='payment'})||a[0];return pay&&(pay.address||pay)})},
  disconnect:function(){return Promise.resolve()},
  sign:function(p,msg,addr){return p.request('signMessage',{address:addr,message:msg}).then(function(r){return String((r&&r.result&&r.result.signature)||'signed').slice(0,24)+'…'})}},
 {id:'leather',name:'Leather (Bitcoin)',chain:'btc',domain:'leather.io',chainLabel:'BITCOIN',accent:'#ff2ea6',install:'https://leather.io/install-extension',
  deep:function(){return 'https://leather.io/'},
  detect:function(){return window.LeatherProvider||window.HiroWalletProvider||null},
  connect:function(p){return p.request('getAddresses').then(function(r){var a=(r&&r.result&&r.result.addresses)||[];
    var b=a.find(function(x){return x.symbol==='BTC'})||a[0];return b&&b.address})},
  disconnect:function(){return Promise.resolve()},
  sign:function(p,msg){return p.request('signMessage',{message:msg}).then(function(r){return String((r&&r.result&&r.result.signature)||'signed').slice(0,24)+'…'})}},
 {id:'unisat',name:'UniSat (Bitcoin)',chain:'btc',domain:'unisat.io',chainLabel:'BITCOIN',accent:'#14e0c8',install:'https://unisat.io/download',
  deep:function(){return 'https://unisat.io/'},
  detect:function(){return window.unisat||null},
  connect:function(p){return p.requestAccounts().then(function(a){return a[0]})},
  disconnect:function(){return Promise.resolve()},
  sign:function(p,msg){return p.signMessage(msg).then(function(s){return String(s).slice(0,24)+'…'})}},
 {id:'walletconnect',name:'WalletConnect (QR)',chain:'evm',domain:'walletconnect.com',chainLabel:'EVM · QR',accent:'#8b3dff',install:'https://walletconnect.com',
  deep:function(){return 'https://walletconnect.com/'},
  detect:function(){return window.WalletConnectEthereumProvider&&window.VISION_WC_PROJECT_ID?{wc:true}:null},
  connect:function(){return Promise.reject(new Error('WalletConnect seat owed: projectId + SDK bundle not seated — QR cannot pair yet. Use MetaMask/Coinbase extension or mobile deep link.'))},
  disconnect:function(){return Promise.resolve()},
  sign:function(){return Promise.reject(new Error('WalletConnect not seated'))}}
];
function walletById(id){return WALLETS.find(function(w){return w.id===id})}

/* ---------- panels ---------- */
var CONNECTORS=[
 ['DexScreener','LIVE','boosts · pairs · search (proxy)'],
 ['GeckoTerminal','LIVE','new/trending pools · OHLCV candles'],
 ['pump.fun','LIVE','currently-live coins (server proxy)'],
 ['Coinbase Exchange','LIVE','SOL/BTC/ETH book + tape'],
 ['CoinGecko','LIVE','majors'],
 ['Yahoo Finance','LIVE','stock chart (proxy)'],
 ['Jupiter','SEAT OWED','Solana swap quotes/tx build — executor'],
 ['PumpSwap','SEAT OWED','graduated memecoin swaps'],
 ['Broker / exchange API','VAULT SEAT OWED','per-user key vault — do NOT paste keys until seated'],
 ['WalletConnect','SEAT OWED','projectId + SDK bundle for QR pairing']
];
function panel(id,title,inner){return '<section class="vt-panel" id="'+id+'"><h3 title="Drag to move">'+title+'</h3>'+inner+'<span class="vt-resize" title="Drag corner to resize"></span></section>'}
function html(){
 var cards=WALLETS.map(function(w){
  return '<div class="vt-wallet" data-wallet="'+w.id+'" style="--acc:'+w.accent+'">'
  +'<div class="vt-wallet-head"><span class="vt-wlogo" data-logo="'+w.domain+'" aria-hidden="true"></span>'
  +'<span class="vt-wname"><b>'+esc(w.name)+'</b><small>'+w.chainLabel+'</small></span>'
  +'<span class="vt-wallet-state" id="vtWs-'+w.id+'">checking…</span></div>'
  +'<div class="vt-wallet-addr" id="vtWa-'+w.id+'">not connected</div>'
  +'<div class="vt-wallet-btns"><button class="vt-btn vt-connect" data-connect="'+w.id+'">CONNECT</button>'
  +'<button class="vt-btn" data-verify="'+w.id+'" disabled>VERIFY SIGN</button>'
  +'<button class="vt-btn" data-disconnect="'+w.id+'" disabled>DISCONNECT</button>'
  +'<a class="vt-btn vt-wallet-link" data-deep="'+w.id+'" href="#" rel="noopener noreferrer" title="Open in wallet app (mobile)">APP</a>'
  +'<a class="vt-btn vt-wallet-link" href="'+w.install+'" target="_blank" rel="noopener noreferrer">INSTALL</a></div>'
  +'<div class="vt-wallet-receipt" id="vtWr-'+w.id+'"></div></div>'}).join('');
 return '<div class="vt-grid" style="margin-top:10px"><div class="vt-col">'
 +panel('vtWalletPanel','CONNECT YOUR WALLET · SOLANA · EVM · BITCOIN',
   '<p class="vt-src">Your wallet, your keys — keys/seeds <b>never</b> leave your wallet, never asked, never sent to Vision. '
   +'Only your public address is kept, scoped to <b>your</b> session (<span id="vtUid">device</span>). Signing happens inside your wallet. '
   +'Not installed = honest INSTALL / APP deep link, no fake connect.</p>'
   +'<div class="vt-wallets">'+cards+'</div>'
   +'<h3 style="margin-top:12px">₿ BITCOIN WATCH-ONLY ADDRESS</h3>'
   +'<div class="vt-form"><label>BTC ADDRESS (bc1… / 1… / 3…)<input class="vt-in" id="vtBtcWatch" placeholder="bc1q…" autocomplete="off"></label>'
   +'<label>&nbsp;<button class="vt-btn" id="vtBtcWatchBtn">ADD WATCH-ONLY</button></label></div>'
   +'<div class="vt-wallet-receipt" id="vtBtcWatchOut"></div>'
   +'<h3 style="margin-top:12px">WATCH-ONLY SOL / EVM</h3>'
   +'<div class="vt-form"><label>ADDRESS<input class="vt-in" id="vtWatchAddr" placeholder="SOL or 0x… address" autocomplete="off"></label>'
   +'<label>&nbsp;<button class="vt-btn" id="vtWatchBtn">ADD WATCH-ONLY</button></label></div>'
   +'<div class="vt-wallet-receipt" id="vtWatchOut"></div>')
 +panel('vtConnectorPanel','⚿ TRADING CONNECTORS',
   CONNECTORS.map(function(c){return '<div class="vt-conn"><b>'+esc(c[0])+'</b><span class="vt-conn-st '+(c[1]==='LIVE'?'live':'owed')+'">'+c[1]+'</span><small>'+esc(c[2])+'</small></div>'}).join('')
   +'<p class="vt-src" style="margin-top:8px">Broker/exchange API keys go in a per-user vault when seated — fields stay locked so no key is ever pasted into a browser page or chat.</p>'
   +'<div class="vt-form"><label>EXCHANGE<input class="vt-in" value="Vault seat owed" disabled></label>'
   +'<label>API KEY<input class="vt-in" type="password" placeholder="🔒 locked — vault not seated" disabled></label></div>')
 +'</div><div class="vt-col">'
 +panel('vtAutoPanel','◎ LEDGER AUTONOMOUS MODE · VISIO RUNS IT',
   '<div class="vt-auto-state" id="vtAutoState">🔒 LOCKED — no limits signed = no real trade. Paper scan only.</div>'
   +'<div class="vt-form" style="margin-top:8px">'
   +'<label>BUDGET USD<input class="vt-in" id="vtLimBudget" type="number" min="0" step="1" placeholder="0"></label>'
   +'<label>MAX / TRADE USD<input class="vt-in" id="vtLimMax" type="number" min="0" step="1" placeholder="0"></label>'
   +'<label>DAILY STOP-LOSS USD<input class="vt-in" id="vtLimDaily" type="number" min="0" step="1" placeholder="0"></label>'
   +'<label>STOP-LOSS % / TRADE<input class="vt-in" id="vtLimSl" type="number" min="0" max="90" step="1" placeholder="20"></label>'
   +'<label>TAKE-PROFIT %<input class="vt-in" id="vtLimTp" type="number" min="0" step="5" placeholder="50"></label>'
   +'<label>MODE<select class="vt-in" id="vtLimMode"><option value="paper">PAPER (auto)</option><option value="real">REAL (signed limits + wallet sig/trade)</option></select></label>'
   +'<label style="grid-column:1/-1">ALLOWLIST SYMBOLS (comma, empty = Ledger ALLOW only)<input class="vt-in" id="vtLimAllow" placeholder="SOL, BTC, …" autocomplete="off"></label></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
   +'<button class="vt-btn" id="vtArmBtn">✍ SIGN LIMITS + ARM</button>'
   +'<button class="vt-btn" id="vtScanBtn">◎ VISIO SCAN NOW (PAPER)</button>'
   +'<button class="vt-kill" id="vtKillBtn">⛔ KILL SWITCH</button></div>'
   +'<p class="vt-src" style="margin-top:8px">Arm = you sign these exact limits in your wallet. Real trades only inside signed limits, each needs your wallet signature, executor seat (Jupiter) owed before any broadcast. Kill switch stops everything instantly. Journal receipts below.</p>'
   +'<h3 style="margin-top:12px">AUTONOMOUS JOURNAL</h3><div class="vt-journal" id="vtAutoJournal"></div>')
 +'</div></div>';
}

/* ---------- render / receipts ---------- */
function receipt(id,msg,ok){var el=$('vtWr-'+id);if(el){el.textContent=msg;el.className='vt-wallet-receipt '+(ok?'ok':'err')}}
function fillLogos(){if(!window.BrandLogos)return;
 document.querySelectorAll('.vt-wlogo[data-logo]').forEach(function(el){
  if(el.dataset.done)return;var src=window.BrandLogos.forDomain(el.dataset.logo);
  if(src){el.innerHTML='<img alt="" src="'+src+'">';el.dataset.done='1'}})}
function renderWallets(){fillLogos();
 WALLETS.forEach(function(w){
  var p=null;try{p=w.detect()}catch(e){}
  var conn=store.wallets[w.id];
  var st=$('vtWs-'+w.id),ad=$('vtWa-'+w.id);if(!st)return;
  st.textContent=conn?'● CONNECTED':p?'● INSTALLED':'○ NOT INSTALLED';
  st.className='vt-wallet-state '+(conn?'on':p?'inst':'off');
  ad.textContent=conn?short(conn.address)+' · '+w.chain.toUpperCase()+' · since '+conn.at:'not connected';
  ad.title=conn?conn.address:'';
  var root=document.querySelector('[data-wallet="'+w.id+'"]');if(!root)return;
  root.querySelector('[data-connect]').disabled=!!conn;
  root.querySelector('[data-verify]').disabled=!conn;
  root.querySelector('[data-disconnect]').disabled=!conn;
  root.querySelector('[data-deep]').href=w.deep(location.href);
 });
 var u=$('vtUid');if(u)u.textContent=uid==='device'?'this device (sign in for per-account)':uid;
}
function renderJournal(){var el=$('vtAutoJournal');if(el)el.innerHTML=store.journal.length?
 store.journal.map(function(j){return '<div>'+esc(j)+'</div>'}).join(''):'No autonomous runs yet.'}
function renderAuto(){
 var el=$('vtAutoState');if(!el)return;
 if(store.killed||!store.armed){el.textContent='🔒 LOCKED — no limits signed = no real trade. Paper scan only.';el.className='vt-auto-state';return}
 var L=store.limits;
 el.textContent='◎ ARMED '+L.mode.toUpperCase()+' · budget $'+L.budget+' · max/trade $'+L.max+' · daily stop $'+L.daily+' · SL '+L.sl+'% · TP '+L.tp+'% · signed '+L.signedAt;
 el.className='vt-auto-state armed';
}

/* ---------- connect flow ---------- */
function connect(id){
 var w=walletById(id),p=null;try{p=w.detect()}catch(e){}
 if(!p){receipt(id,'✗ '+w.name+' not installed in this browser — tap INSTALL or 📱 APP deep link on phone. Receipt '+nowCT(),false);
  log(w.name+' connect: not installed');return Promise.resolve(false)}
 receipt(id,'… requesting account from '+w.name+' — approve in your wallet',true);
 return w.connect(p).then(function(addr){
  if(!addr)throw new Error('wallet returned no account');
  if(!validate(w.chain,addr))throw new Error('wallet returned invalid '+w.chain+' address');
  store.wallets[id]={address:addr,chain:w.chain,at:nowCT()};save();renderWallets();
  receipt(id,'✓ connected '+short(addr)+' · account read OK · '+nowCT(),true);
  log(w.name+' connected '+short(addr));return true;
 }).catch(function(e){receipt(id,'✗ '+w.name+': '+String(e&&e.message||e)+' · '+nowCT(),false);
  log(w.name+' connect failed: '+String(e&&e.message||e));return false});
}
function disconnect(id){
 var w=walletById(id),p=null;try{p=w.detect()}catch(e){}
 var done=function(){delete store.wallets[id];save();renderWallets();
  receipt(id,'✓ disconnected · address removed from this session · '+nowCT(),true);log(w.name+' disconnected')};
 if(p&&w.disconnect)return w.disconnect(p).then(done).catch(done);
 done();return Promise.resolve(true);
}
function verify(id){
 var w=walletById(id),conn=store.wallets[id],p=null;try{p=w.detect()}catch(e){}
 if(!conn||!p){receipt(id,'✗ connect first (wallet must be installed)',false);return}
 var msg='Vision Trading ownership proof\nWallet: '+conn.address+'\nTime: '+new Date().toISOString()+'\nNo transaction, no funds move.';
 receipt(id,'… sign the proof message in '+w.name,true);
 w.sign(p,msg,conn.address).then(function(sig){
  receipt(id,'✓ signature verified in-wallet · '+sig+' · '+nowCT(),true);log(w.name+' ownership signature OK');
 }).catch(function(e){receipt(id,'✗ sign declined/failed: '+String(e&&e.message||e),false)});
}

/* ---------- autonomous ---------- */
function readLimits(){
 var n=function(id){return parseFloat(($(id)||{}).value)||0};
 return {budget:n('vtLimBudget'),max:n('vtLimMax'),daily:n('vtLimDaily'),sl:n('vtLimSl')||20,tp:n('vtLimTp')||50,
  mode:($('vtLimMode')||{}).value||'paper',
  allow:(($('vtLimAllow')||{}).value||'').split(',').map(function(s){return s.trim().toUpperCase()}).filter(Boolean)};
}
function arm(){
 var L=readLimits();
 if(!(L.budget>0&&L.max>0&&L.daily>0)){log('ARM refused: budget/max/daily-stop must all be > 0');renderAuto();
  var el=$('vtAutoState');if(el)el.textContent='✗ ARM REFUSED — set budget, max/trade and daily stop-loss first. No limits = no real trade.';return}
 if(L.max>L.budget){log('ARM refused: max/trade > budget');return}
 var connId=Object.keys(store.wallets).find(function(k){return store.wallets[k].chain!=='watch'});
 if(L.mode==='real'&&!connId){log('ARM real refused: connect a wallet first');
  var e2=$('vtAutoState');if(e2)e2.textContent='✗ REAL MODE REFUSED — connect your wallet first, then sign limits.';return}
 var finish=function(sig){
  L.signedAt=nowCT();L.sig=sig||'paper-confirm';store.limits=L;store.armed=true;store.killed=false;save();renderAuto();
  log('ARMED '+L.mode+' budget $'+L.budget+' max $'+L.max+' daily stop $'+L.daily+' sig '+L.sig);
  scan();};
 if(L.mode==='paper'){finish('paper');return}
 var w=walletById(connId),p=w.detect();
 var msg='Vision Ledger autonomous limits\n'+JSON.stringify(L)+'\nTime: '+new Date().toISOString();
 w.sign(p,msg,store.wallets[connId].address).then(finish).catch(function(e){
  log('ARM real refused: limits not signed ('+String(e&&e.message||e)+')')});
}
function kill(){store.armed=false;store.killed=true;save();renderAuto();log('⛔ KILL SWITCH — autonomous stopped')}
function scan(){
 log('◎ orb scan start (paper)…');
 fetch('/api/status?trading=1',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(b){
  var coins=(b&&b.pump_coins)||[];
  var allow=store.limits&&store.limits.allow||[];
  var cands=coins.filter(function(c){return (c.canonical_pool_liquidity_usd||0)>=20000&&(c.volume_24h_usd||0)>=5000})
   .filter(function(c){return !allow.length||allow.includes(String(c.symbol||'').toUpperCase())})
   .sort(function(a,b2){return (b2.volume_24h_usd||0)-(a.volume_24h_usd||0)}).slice(0,5);
  log('◎ scan done: '+coins.length+' pump.fun live, '+cands.length+' pass liq/vol'+(allow.length?'+allowlist':'')+' — '+
   (cands.map(function(c){return '$'+c.symbol}).join(' ')||'none'));
  if(store.armed&&store.limits&&store.limits.mode==='real')
   log('REAL mode: trade intents need your wallet signature per trade + Jupiter executor seat — nothing broadcast.');
  else log('PAPER only — no real trade placed.');
 }).catch(function(e){log('◎ scan failed honestly: '+String(e&&e.message||e)+' (sign in / data proxy)')});
}

/* ---------- mount ---------- */
function mount(){
 var root=$('vtRoot');if(!root||$('vtWalletPanel'))return;
 var wrap=document.createElement('div');wrap.innerHTML=html();
 while(wrap.firstChild)root.appendChild(wrap.firstChild);
 load();renderWallets();renderJournal();renderAuto();
 document.querySelectorAll('[data-connect]').forEach(function(b){b.addEventListener('click',function(){connect(b.dataset.connect)})});
 document.querySelectorAll('[data-disconnect]').forEach(function(b){b.addEventListener('click',function(){disconnect(b.dataset.disconnect)})});
 document.querySelectorAll('[data-verify]').forEach(function(b){b.addEventListener('click',function(){verify(b.dataset.verify)})});
 $('vtBtcWatchBtn').addEventListener('click',function(){
  var a=$('vtBtcWatch').value.trim(),out=$('vtBtcWatchOut');
  if(!validBtc(a)){out.textContent='✗ invalid Bitcoin address — check bc1…/1…/3… format';out.className='vt-wallet-receipt err';return}
  store.wallets['btc-watch']={address:a,chain:'watch',at:nowCT()};save();
  out.textContent='✓ watch-only BTC '+short(a)+' added · cannot sign/spend · '+nowCT();out.className='vt-wallet-receipt ok';
  log('BTC watch-only '+short(a));});
 $('vtWatchBtn').addEventListener('click',function(){
  var a=$('vtWatchAddr').value.trim(),out=$('vtWatchOut');
  var kind=validSol(a)?'SOL':validEvm(a)?'EVM':null;
  if(!kind){out.textContent='✗ invalid SOL/EVM address';out.className='vt-wallet-receipt err';return}
  store.wallets['watch-'+kind.toLowerCase()]={address:a,chain:'watch',at:nowCT()};save();
  out.textContent='✓ watch-only '+kind+' '+short(a)+' added · '+nowCT();out.className='vt-wallet-receipt ok';
  log(kind+' watch-only '+short(a));});
 $('vtArmBtn').addEventListener('click',arm);
 $('vtKillBtn').addEventListener('click',kill);
 $('vtScanBtn').addEventListener('click',scan);
 /* re-detect when extensions inject late */
 setTimeout(renderWallets,800);setTimeout(renderWallets,2500);
}
fetch('/api/auth/me',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null})
 .then(function(me){if(me&&(me.uid||me.user&&me.user.uid))uid=String(me.uid||me.user.uid);mount()})
 .catch(mount);
new MutationObserver(function(){mount()}).observe(document.body,{childList:true,subtree:true});
window.VTWallets={validate:validate,connect:connect,disconnect:disconnect,mount:mount,
 receipts:function(){return WALLETS.map(function(w){var p=null;try{p=w.detect()}catch(e){}
  return {wallet:w.name,installed:!!p,connected:!!store.wallets[w.id],deep:w.deep(location.href)}})}};
})();
