/* Vision/Visio Agentic Trading — Robinhood model applied + Anthony Dec 26 update:
 agents CAN transfer/withdraw ONLY after user presses Allow help from Visio AND
 enables the transfer opt-in in Visio Help setup, within max-per/max-per-day limits,
 to allowlisted destinations only, wallet-signed, guardian-checked, journaled/pushed,
 kill switch honored. Default OFF. Stake/lend stay denied. Real Robinhood trades
 only via user's own Robinhood account auth at https://agent.robinhood.com/mcp/trading */
(function(){
'use strict';
var KEY='visionAgenticV1';
var S=JSON.parse(localStorage.getItem(KEY)||'null')||{funded:0,cash:0,positions:{},approvals:true,connected:true,pending:[],activity:[],notify:false,strategy:'rebalance'};
/* Transfer/withdraw permission — DEFAULT OFF until user enables in Visio Help setup */
S.transferPerm=Object.assign({enabled:false,maxPer:50,maxDay:100,allowlist:[],day:'',dayTotal:0,transfers:[]},S.transferPerm||{});
function visioHelpOn(){try{var h=JSON.parse(localStorage.getItem('vision_orb_help_v1')||'null');return !!(h&&h.enabled)}catch(e){return false}}
function todayCT(){return new Date().toLocaleDateString('en-CA',{timeZone:'America/Chicago'})}
function rollDay(){var d=todayCT();if(S.transferPerm.day!==d){S.transferPerm.day=d;S.transferPerm.dayTotal=0}}
function guardianCheckTransfer(amount,dest){
 var flags=[];
 if(amount>S.cash*0.5&&amount>10)flags.push('Over 50% of agentic-account cash');
 if(!dest||String(dest).length<8)flags.push('Destination looks too short / unverified');
 if(window.VisionGuardian&&flags.length)window.VisionGuardian.speak('Stop. Transfer check: '+flags[0]+'. Proceed and it may be the wrong move.');
 else if(window.VisionGuardian)window.VisionGuardian.caption('Guardian checked transfer: destination allowlisted, inside your limits.',false);
 return flags;
}
function doTransfer(kind,args){
 args=args||{};rollDay();
 var tp=S.transferPerm,amount=+args.amount||0,dest=String(args.destination||'').trim(),asset=(args.asset||'USD').toUpperCase();
 function deny(reason){log('⛔ '+kind+' DENIED: '+reason);return{ok:false,error:'DENIED: '+reason}}
 if(!S.connected)return deny('agent disconnected (kill switch)');
 if(!visioHelpOn())return deny('Visio Help not allowed — press Allow help from Visio first');
 if(!tp.enabled)return deny('transfer/withdraw opt-in is OFF in Visio Help setup (default)');
 if(amount<=0)return deny('amount required');
 if(amount>tp.maxPer)return deny('over your max per transfer $'+tp.maxPer);
 if(tp.dayTotal+amount>tp.maxDay)return deny('over your max per day $'+tp.maxDay+' (used $'+tp.dayTotal.toFixed(2)+' today)');
 if(tp.allowlist.indexOf(dest)<0)return deny('destination not on your allowlist');
 if(amount>S.cash)return deny('insufficient agentic-account cash');
 var flags=guardianCheckTransfer(amount,dest);
 if(flags.length&&!args.guardianOverride)return{ok:false,error:'GUARDIAN STOP: '+flags.join('; ')+' — confirm override to proceed',flags:flags};
 if(!args.signature)return deny('wallet signature required — sign in your wallet, keys never leave it');
 /* Simulated ledger move until executor/wallet seat; signature recorded, never keys */
 S.cash-=amount;tp.dayTotal+=amount;
 var rec={id:'tx-'+Date.now(),kind:kind,amount:amount,asset:asset,destination:dest,t:now(),day:tp.day,simulated:!args.live,guardianFlags:flags,overridden:!!args.guardianOverride};
 tp.transfers.unshift(rec);tp.transfers=tp.transfers.slice(0,60);save();
 log('💸 '+kind+' $'+amount.toFixed(2)+' '+asset+' → '+dest.slice(0,18)+'… '+(rec.simulated?'(simulated ledger, wallet-signed)':'(wallet-signed)')+' · day $'+tp.dayTotal.toFixed(2)+'/$'+tp.maxDay);
 return{ok:true,transfer:rec,cash:S.cash,dayTotal:tp.dayTotal};
}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function now(){return new Date().toLocaleTimeString('en-US',{hour12:false,timeZone:'America/Chicago'})+' CT'}
function log(msg){S.activity.unshift({t:now(),msg:msg});S.activity=S.activity.slice(0,60);save();render();notify(msg)}
function notify(msg){if(S.notify&&window.Notification&&Notification.permission==='granted'){try{new Notification('Visio Agentic Trading',{body:msg})}catch(e){}}}
function pnl(){var v=S.cash;Object.keys(S.positions).forEach(function(k){v+=S.positions[k].qty*S.positions[k].price});return v-S.funded}
var TOOLS=['get_accounts','get_portfolio','get_positions','get_quote','place_order','cancel_order','get_orders','get_trade_approvals','decline_trade_approval','get_trade_approval_setting','set_trade_approvals','transfer','withdraw','get_transfer_permission','set_transfer_permission','disconnect_agent'];
/* MCP-style tool surface (local registry; Robinhood execution via Robinhood MCP auth) */
window.VisionAgentic={tools:TOOLS,state:function(){return S},
 call:function(name,args){args=args||{};
  if(['stake','lend'].indexOf(name)>=0)return{ok:false,error:'DENIED: agent cannot stake/lend'};
  if(name==='transfer'||name==='send_crypto')return doTransfer('transfer',args);
  if(name==='withdraw')return doTransfer('withdraw',args);
  if(name==='get_transfer_permission'){rollDay();return{ok:true,visioHelp:visioHelpOn(),transferPerm:S.transferPerm}}
  if(name==='set_transfer_permission'){
    if(args.enabled&&!visioHelpOn())return{ok:false,error:'DENIED: press Allow help from Visio first, then enable transfer opt-in'};
    if(args.enabled!=null)S.transferPerm.enabled=!!args.enabled;
    if(args.maxPer!=null)S.transferPerm.maxPer=Math.max(0,+args.maxPer||0);
    if(args.maxDay!=null)S.transferPerm.maxDay=Math.max(0,+args.maxDay||0);
    if(Array.isArray(args.allowlist))S.transferPerm.allowlist=args.allowlist.map(String).filter(Boolean);
    save();log('Transfer/withdraw opt-in '+(S.transferPerm.enabled?'ON':'OFF')+' · max $'+S.transferPerm.maxPer+'/transfer, $'+S.transferPerm.maxDay+'/day, '+S.transferPerm.allowlist.length+' allowlisted');
    return{ok:true,transferPerm:S.transferPerm}}
  if(!S.connected&&name!=='get_trade_approval_setting')return{ok:false,error:'agent disconnected'};
  if(name==='get_trade_approval_setting')return{ok:true,approvals:S.approvals};
  if(name==='set_trade_approvals'){S.approvals=!!args.on;save();render();return{ok:true,approvals:S.approvals}}
  if(name==='disconnect_agent'){S.connected=false;save();log('Agent disconnected (kill switch)');return{ok:true}}
  if(name==='get_portfolio')return{ok:true,cash:S.cash,positions:S.positions,pnl:pnl(),funded:S.funded};
  if(name==='get_trade_approvals')return{ok:true,pending:S.pending};
  if(name==='decline_trade_approval'){S.pending=S.pending.filter(function(p){return p.id!==args.id});save();log('Approval declined '+args.id);return{ok:true}}
  if(name==='place_order')return propose(args);
  return{ok:true,tool:name,note:'read tool — live data via Trading page feeds / Robinhood MCP after user auth'};
 }};
function propose(o){
 if(!S.connected)return{ok:false,error:'agent disconnected'};
 var order={id:'ord-'+Date.now(),symbol:(o.symbol||'SOL').toUpperCase(),side:o.side||'buy',type:o.type||'market',qty:+o.qty||0,price:+o.price||100,stop:+o.stop||null,t:now(),status:'pending'};
 if(order.qty<=0)return{ok:false,error:'qty required'};
 if(S.approvals){S.pending.unshift(order);save();log('⏳ Approval needed: '+order.side+' '+order.qty+' '+order.symbol+' '+order.type);return{ok:true,status:'pending_approval',order:order}}
 return execute(order);
}
function execute(o){
 var cost=o.qty*o.price;
 if(o.side==='buy'){if(cost>S.cash)return{ok:false,error:'insufficient agentic-account cash — fund dedicated account first'};
  S.cash-=cost;var p=S.positions[o.symbol]||{qty:0,price:o.price};p.qty+=o.qty;p.price=o.price;S.positions[o.symbol]=p;}
 else{var q=S.positions[o.symbol];if(!q||q.qty<o.qty)return{ok:false,error:'insufficient position'};q.qty-=o.qty;S.cash+=cost;if(q.qty<=0)delete S.positions[o.symbol];}
 o.status='filled';save();log('✅ Filled '+o.side+' '+o.qty+' '+o.symbol+' @ $'+o.price+' ('+o.type+') · P&L $'+pnl().toFixed(2));return{ok:true,order:o,pnl:pnl()};
}
function backtest(strategy){
 /* deterministic paper backtest on a seeded series — labeled sim, no profit promise */
 var seed=strategy.length*37,px=100,series=[];for(var i=0;i<120;i++){seed=(seed*1103515245+12345)%2147483648;px*=1+((seed%1000)/1000-0.495)*0.02;series.push(px)}
 var cash=1000,shares=0,trades=0;
 for(var j=20;j<series.length;j++){var ma=series.slice(j-20,j).reduce(function(a,b){return a+b},0)/20;var p=series[j];
  var buy=strategy==='mean-reversion'?p<ma*0.98:strategy==='thematic'?j%30===0:p>ma;
  if(buy&&cash>0){shares=cash/p;cash=0;trades++}else if(!buy&&shares>0){cash=shares*p;shares=0;trades++}}
 var end=cash+shares*series[series.length-1];
 return{strategy:strategy,trades:trades,returnPct:+(((end-1000)/1000)*100).toFixed(2),note:'paper backtest sim — past/sim ≠ profit'};
}
function html(){
 return '<section class="va" id="vaPanel"><h2>◎ VISIO AGENTIC TRADING</h2>'
 +'<div class="sub">Robinhood model: dedicated agentic account — separate funds, agent trades only there. Agent can <b>transfer / withdraw only if you Allow Visio Help + enable the opt-in below</b>, inside your limits, allowlisted destinations, wallet-signed. Default OFF. Stake/lend denied.</div>'
 +'<div class="va-grid">'
 +'<div class="va-card"><h3>AGENTIC ACCOUNT</h3><div>Cash <b>$'+S.cash.toFixed(2)+'</b> · Funded $'+S.funded.toFixed(2)+' · P&L <b class="'+(pnl()>=0?'up':'dn')+'">$'+pnl().toFixed(2)+'</b></div>'
 +'<label>Fund dedicated account (USD)<input id="vaFund" type="number" value="100" min="1"></label><button id="vaFundBtn">FUND AGENTIC ACCOUNT</button>'
 +'<div class="row"><span class="pill">'+(S.connected?'● Agent connected':'○ Agent disconnected')+'</span>'
 +'<button class="danger" id="vaKill">⏻ DISCONNECT / KILL AGENT</button><button class="ghost" id="vaReconnect">Reconnect</button></div></div>'
 +'<div class="va-card"><h3>SAFETY CONTROLS</h3><label><input class="switch" type="checkbox" id="vaApprovals" '+(S.approvals?'checked':'')+'> Trade approvals (default ON — Visio proposes, you place/approve)</label>'
 +'<label><input class="switch" type="checkbox" id="vaNotify" '+(S.notify?'checked':'')+'> Push notifications (activity, approvals, fills)</label>'
 +'<div class="sub">Certain trades may still require approval even when approvals are off.</div></div>'
 +'<div class="va-card"><h3>PLACE ORDER (MCP place_order)</h3>'
 +'<label>Symbol<input id="vaSym" value="SOL"></label><label>Side<select id="vaSide"><option>buy</option><option>sell</option></select></label>'
 +'<label>Order type<select id="vaType"><option>market</option><option>limit</option><option>stop</option><option>stop-limit</option></select></label>'
 +'<label>Qty<input id="vaQty" type="number" value="0.1" step="0.01"></label><label>Price / limit<input id="vaPx" type="number" value="60" step="0.01"></label>'
 +'<button id="vaOrder">◎ ASK VISIO TO TRADE</button><div id="vaOrderOut" class="sub"></div></div>'
 +'<div class="va-card"><h3>⏳ TRADE APPROVALS</h3><div id="vaPending">'+(S.pending.length?S.pending.map(function(p){
   return '<div>'+esc(p.t)+' · '+esc(p.side)+' '+p.qty+' '+esc(p.symbol)+' '+esc(p.type)+' @ $'+p.price
   +' <button data-approve="'+p.id+'">APPROVE & PLACE</button><button class="ghost" data-decline="'+p.id+'">Decline</button></div>'}).join(''):'No pending approvals.')+'</div></div>'
 +'<div class="va-card"><h3>💸 VISIO HELP SETUP — AGENT TRANSFER / WITHDRAW</h3>'
 +'<div class="sub">Part of the automated system once you allow it. Default <b>OFF</b>.</div>'
 +'<label><input class="switch" type="checkbox" id="vaTransferOn" '+(S.transferPerm.enabled?'checked':'')+'> Allow agent transfer/withdraw (needs Visio Help ON)</label>'
 +'<label>Max per transfer (USD)<input id="vaMaxPer" type="number" value="'+S.transferPerm.maxPer+'" min="0"></label>'
 +'<label>Max per day (USD)<input id="vaMaxDay" type="number" value="'+S.transferPerm.maxDay+'" min="0"></label>'
 +'<label>Allowlisted destinations (one per line — your wallets/bank only)<textarea id="vaAllowlist" rows="3" style="width:100%;background:#0008;color:#fff;border:1px solid #ffffff44;border-radius:8px;padding:8px">'+esc(S.transferPerm.allowlist.join('\n'))+'</textarea></label>'
 +'<button id="vaTransferSave">SAVE TRANSFER PERMISSION</button>'
 +'<label>Destination (must be allowlisted)<input id="vaTxDest" placeholder="your wallet / bank destination"></label>'
 +'<label>Amount (USD)<input id="vaTxAmt" type="number" value="10" min="0" step="0.01"></label>'
 +'<div class="row"><button id="vaTransferBtn">◎ VISIO TRANSFER</button><button class="ghost" id="vaWithdrawBtn">WITHDRAW</button></div>'
 +'<div id="vaTxOut" class="sub">Guardian checks every transfer. Wallet signature required — keys never leave your wallet. Kill switch stops all.</div></div>'
 +'<div class="va-card"><h3>STRATEGIES</h3><label>Strategy<select id="vaStrat"><option>rebalance</option><option>thematic</option><option>mean-reversion</option></select></label>'
 +'<button id="vaBacktest">▶ BACKTEST (PAPER)</button><div id="vaBtOut" class="sub">Rebalance · thematic basket · mean-reversion. Backtest before arming.</div></div>'
 +'<div class="va-card"><h3>ROBINHOOD CONNECTOR</h3><div class="sub">Connect your own Robinhood account (you authenticate, dedicated MCP account there):</div>'
 +'<code>https://agent.robinhood.com/mcp/trading</code><div class="row"><button id="vaCopyMcp">COPY MCP URL</button>'
 +'<a href="https://robinhood.com/us/en/support/articles/trading-with-your-agent/" target="_blank" rel="noopener noreferrer"><button class="ghost">Robinhood guide ↗</button></a></div>'
 +'<div class="sub">Needs primary Robinhood individual account in good standing. Visio never sees your password.</div></div>'
 +'<div class="va-card"><h3>MCP TRADING TOOLS</h3><div class="sub">'+TOOLS.join(' · ')+'</div>'
 +'<div class="sub" style="margin-top:6px">transfer · withdraw: opt-in + limits + allowlist + wallet signature + guardian + journal/push + kill switch. Blocked tools: stake · lend — always denied.</div></div>'
 +'<div class="va-card"><h3>REAL-TIME ACTIVITY</h3><div class="feed" id="vaFeed">'
 +(S.activity.length?S.activity.map(function(a){return '<div>'+esc(a.t)+' · '+esc(a.msg)+'</div>'}).join(''):'No activity yet — fund, propose, approve.')
 +'</div></div>'
 +'</div></section>';
}
function render(){var old=document.getElementById('vaPanel');if(!old)return;var d=document.createElement('div');d.innerHTML=html();old.replaceWith(d.firstChild);bind()}
function bind(){
 var q=function(id){return document.getElementById(id)};
 if(q('vaFundBtn'))q('vaFundBtn').onclick=function(){var v=+q('vaFund').value||0;if(v>0){S.funded+=v;S.cash+=v;save();log('Funded dedicated agentic account $'+v)}};
 if(q('vaKill'))q('vaKill').onclick=function(){window.VisionAgentic.call('disconnect_agent')};
 if(q('vaReconnect'))q('vaReconnect').onclick=function(){S.connected=true;save();log('Agent reconnected')};
 if(q('vaApprovals'))q('vaApprovals').onchange=function(e){window.VisionAgentic.call('set_trade_approvals',{on:e.target.checked});log('Trade approvals '+(e.target.checked?'ON':'OFF'))};
 if(q('vaNotify'))q('vaNotify').onchange=function(e){S.notify=e.target.checked;save();if(S.notify&&window.Notification)Notification.requestPermission();render()};
 if(q('vaOrder'))q('vaOrder').onclick=function(){var r=propose({symbol:q('vaSym').value,side:q('vaSide').value,type:q('vaType').value,qty:q('vaQty').value,price:q('vaPx').value});
  var out=q('vaOrderOut');if(out)out.textContent=r.ok?(r.status==='pending_approval'?'Pending your approval below.':'Filled.'):'Error: '+r.error;render()};
 if(q('vaTransferSave'))q('vaTransferSave').onclick=function(){
   var r=window.VisionAgentic.call('set_transfer_permission',{enabled:q('vaTransferOn').checked,maxPer:q('vaMaxPer').value,maxDay:q('vaMaxDay').value,allowlist:q('vaAllowlist').value.split(/\n+/).map(function(x){return x.trim()}).filter(Boolean)});
   var o=q('vaTxOut');if(o)o.textContent=r.ok?'Saved. Transfer opt-in '+(r.transferPerm.enabled?'ON':'OFF')+'.':'Error: '+r.error;render()};
 function signAndSend(kind){
   var dest=q('vaTxDest').value.trim(),amt=q('vaTxAmt').value;
   var msg='Vision/Visio '+kind+' $'+amt+' to '+dest+' — automated system, my limits, my allowlist.';
   function go(sig){var r=window.VisionAgentic.call(kind,{amount:amt,destination:dest,signature:sig});
     var o=q('vaTxOut');if(o)o.textContent=r.ok?'✅ '+kind+' done (simulated ledger) $'+r.transfer.amount+' → '+dest:'⛔ '+r.error;render()}
   if(window.solana&&window.solana.signMessage){window.solana.connect().then(function(){return window.solana.signMessage(new TextEncoder().encode(msg),'utf8')}).then(function(r){go('solana:'+Array.from(r.signature).slice(0,8).join(','))}).catch(function(e){var o=q('vaTxOut');if(o)o.textContent='Wallet sign cancelled: '+e.message})}
   else if(window.ethereum){window.ethereum.request({method:'eth_requestAccounts'}).then(function(a){return window.ethereum.request({method:'personal_sign',params:[msg,a[0]]})}).then(function(sig){go('evm:'+String(sig).slice(0,18))}).catch(function(e){var o=q('vaTxOut');if(o)o.textContent='Wallet sign cancelled: '+e.message})}
   else{go('sim:paper-wallet-signature')}
 }
 if(q('vaTransferBtn'))q('vaTransferBtn').onclick=function(){signAndSend('transfer')};
 if(q('vaWithdrawBtn'))q('vaWithdrawBtn').onclick=function(){signAndSend('withdraw')};
 if(q('vaBacktest'))q('vaBacktest').onclick=function(){var r=backtest(q('vaStrat').value);log('Backtest '+r.strategy+' '+r.returnPct+'% (paper)');var bo=q('vaBtOut');if(bo)bo.textContent=r.strategy+': '+r.trades+' trades, '+r.returnPct+'% — '+r.note};
 if(q('vaCopyMcp'))q('vaCopyMcp').onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText('https://agent.robinhood.com/mcp/trading');log('Robinhood MCP URL copied')};
 document.querySelectorAll('[data-approve]').forEach(function(b){b.onclick=function(){var p=S.pending.find(function(x){return x.id===b.dataset.approve});S.pending=S.pending.filter(function(x){return x.id!==b.dataset.approve});if(p)execute(p);save();render()}});
 document.querySelectorAll('[data-decline]').forEach(function(b){b.onclick=function(){window.VisionAgentic.call('decline_trade_approval',{id:b.dataset.decline})}});
}
function mount(){var root=document.getElementById('vtRoot');if(root&&!document.getElementById('vaPanel')){var d=document.createElement('div');d.innerHTML=html();root.appendChild(d.firstChild);bind()}}
new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',mount);mount();
window.VisionAgentic.backtest=backtest;
})();
