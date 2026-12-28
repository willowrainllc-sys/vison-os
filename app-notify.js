/* Website notifications — every app. Bell + center + per-app toggles + clean permission + receipts.
   Config: <script src="/app-notify.js" data-app="Vision" data-accent="#d8ff3d"></script> */
(function () {
  'use strict';
  var script = document.currentScript || {};
  var APP = (script.dataset && script.dataset.app) || location.hostname.split('.')[0] || 'App';
  var KEY = 'appNotify:' + APP, RKEY = 'appNotifyReceipts:' + APP;
  var CATS = [['master','All notifications'],['tasks','Tasks & agents'],['trading','Trading alerts'],['news','News Live'],['team','Team'],['system','System']];
  var state = { master:true, tasks:true, trading:true, news:false, team:true, system:true, asked:false };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch(e){}
  function save(){ try{localStorage.setItem(KEY, JSON.stringify(state));}catch(e){} }
  function receipt(kind, detail){
    var r=[]; try{r=JSON.parse(localStorage.getItem(RKEY)||'[]');}catch(e){}
    r.unshift({at:new Date().toISOString(), app:APP, kind:kind, detail:detail||''});
    try{localStorage.setItem(RKEY, JSON.stringify(r.slice(0,50)));}catch(e){}
    renderReceipts();
  }
  var ICONS = {master:'ALL',tasks:'TSK',trading:'TRD',news:'NEW',team:'TEM',system:'SYS'};
  var SUBS = {master:'Every alert, one switch',tasks:'Agents finish + receipts',trading:'Guardian stops + fills',news:'Live channels + headlines',team:'Missions + mentions',system:'Health + security'};
  var css = document.createElement('style');
  css.textContent = [
    '#appNotifyBell{position:fixed;right:18px;bottom:158px;z-index:2147483000;width:64px;height:64px;border-radius:50%;border:2px solid #d8ff3d!important;background:radial-gradient(circle at 32% 26%,#3b2a6e,#050607 72%);color:#f7f8f2;cursor:pointer;box-shadow:0 14px 36px rgba(0,0,0,.75),0 0 26px rgba(139,61,255,.65),inset 0 1px 0 rgba(255,255,255,.65);padding:0;display:grid;place-items:center}',
    '#appNotifyBell svg{width:32px;height:32px;display:block;filter:drop-shadow(0 2px 5px rgba(0,0,0,.85))}',
    '#appNotifyBell .an-bell-label{position:absolute;left:50%;transform:translateX(-50%);bottom:-9px;background:#d8ff3d;color:#050607;font:900 9px/1 system-ui,sans-serif;letter-spacing:.12em;padding:3px 7px;border-radius:99px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.6)}',
    '#appNotifyBell:focus-visible{outline:3px solid #22d3ee;outline-offset:3px}',
    '#appNotifyBell .dot{position:absolute;top:2px;right:2px;width:13px;height:13px;border-radius:50%;background:#ff2ea6;border:2px solid #050607;box-shadow:0 0 12px #ff2ea6;display:none}',
    '#appNotifyPanel{box-sizing:border-box;position:fixed;right:86px;top:18px;bottom:18px;z-index:2147483001;width:min(384px,calc(100vw - 104px));max-height:calc(100dvh - 36px);overflow-y:auto;overflow-x:hidden;border-radius:30px;padding:22px 20px 18px;color:#f7f8f2;font-family:system-ui,sans-serif;display:none;border:1px solid rgba(216,255,61,.45);background:radial-gradient(120% 70% at 15% 0%,rgba(139,61,255,.5),transparent 55%),radial-gradient(90% 60% at 100% 18%,rgba(20,224,200,.28),transparent 55%),radial-gradient(80% 55% at 85% 105%,rgba(255,46,166,.24),transparent 60%),linear-gradient(165deg,rgba(34,20,72,.97),rgba(5,6,7,.98) 62%);box-shadow:0 34px 90px rgba(0,0,0,.75),0 0 44px rgba(139,61,255,.4),inset 0 1px 0 rgba(255,255,255,.4),inset 0 -1px 0 rgba(216,255,61,.25);backdrop-filter:blur(22px) saturate(1.5)}',
    '.an-head{display:flex;gap:14px;align-items:center;margin-bottom:6px}',
    '.an-orb{width:64px;height:64px;border-radius:50%;object-fit:cover;flex:none;box-shadow:0 12px 32px rgba(0,0,0,.7),0 0 30px rgba(139,61,255,.65);border:1px solid rgba(255,255,255,.35)}',
    '#appNotifyPanel h3{margin:0;font-size:25px;line-height:1.05;letter-spacing:.02em;font-weight:900;background:linear-gradient(180deg,#fff 15%,#c9d4e8 42%,#7d8aa5 55%,#eef4ff 72%,#9fb2cc);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}',
    '.an-chip{white-space:nowrap;display:inline-block;margin-top:7px;padding:4px 11px;border-radius:99px;font-size:10px;font-weight:900;letter-spacing:.14em;color:#050607;background:linear-gradient(90deg,#d8ff3d,#b6ff2e);box-shadow:0 0 18px rgba(216,255,61,.55)}',
    '#appNotifyPanel p{margin:8px 2px 14px;color:#d5d9e4;font-size:13px;line-height:1.5}',
    '.an-ctl{margin-left:auto;align-self:flex-start;display:flex;gap:7px}.an-ctl button{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.04));color:#fff;font-size:15px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 6px 16px rgba(0,0,0,.45)}',
    '.an-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 13px;margin:8px 0;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 24px rgba(0,0,0,.35)}',
    '.an-lab{display:flex;gap:11px;align-items:center;min-width:0}.an-ico{width:38px;height:38px;flex:none;border-radius:13px;display:grid;place-items:center;font-size:17px;color:#050607;background:linear-gradient(145deg,#d8ff3d,#14e0c8);box-shadow:0 6px 16px rgba(20,224,200,.35),inset 0 1px 0 rgba(255,255,255,.7)}',
    '.an-row b{display:block;font-size:14.5px}.an-row small{display:block;color:#aeb6c6;font-size:11px;margin-top:1px}',
    '.an-sw{width:54px;height:30px;border-radius:99px;border:1px solid rgba(255,255,255,.3);background:linear-gradient(180deg,#2b3040,#161a24);cursor:pointer;position:relative;flex:none;box-shadow:inset 0 2px 6px rgba(0,0,0,.6)}',
    '.an-sw::after{content:"";position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff,#c7cede 70%);transition:.2s;box-shadow:0 3px 9px rgba(0,0,0,.55)}',
    '.an-sw[aria-checked="true"]{background:linear-gradient(90deg,#b6ff2e,#d8ff3d 55%,#14e0c8);box-shadow:0 0 18px rgba(216,255,61,.5),inset 0 1px 0 rgba(255,255,255,.7)}.an-sw[aria-checked="true"]::after{left:26px;background:radial-gradient(circle at 32% 28%,#3a4152,#050607 72%)}',
    '.an-btn{width:100%;margin-top:12px;padding:15px;border:0;border-radius:18px;background:linear-gradient(180deg,#eaff7a,#d8ff3d 45%,#8fe81e);color:#050607;font-weight:900;font-size:15.5px;cursor:pointer;box-shadow:0 14px 34px rgba(182,255,46,.35),inset 0 1px 0 rgba(255,255,255,.85)}',
    '.an-btn.alt{background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.05));color:#f7f8f2;border:1px solid rgba(255,255,255,.24);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 24px rgba(0,0,0,.4)}',
    '#anStatus{font-size:12px;color:#14e0c8;margin-top:12px;min-height:16px;font-weight:700}',
    '@media(max-width:520px){#appNotifyPanel{right:14px;top:14px;bottom:118px;width:calc(100vw - 28px);max-height:calc(100dvh - 132px);padding:16px 14px 14px}.an-orb{width:62px;height:62px}#appNotifyPanel h3{font-size:21px}.an-chip{font-size:8.5px;padding:3px 8px}#appNotifyPanel p{margin:6px 2px 8px;font-size:12px}.an-row{padding:8px 10px;margin:6px 0}.an-ico{width:32px;height:32px;border-radius:11px}.an-btn{padding:12px;margin-top:9px}}',
    '@media(max-height:720px){#appNotifyPanel{padding:14px 16px 12px}.an-orb{width:44px;height:44px}#appNotifyPanel h3{font-size:19px}.an-chip{margin-top:4px;padding:3px 8px;font-size:8.5px}#appNotifyPanel p{margin:5px 2px 7px;font-size:12px;line-height:1.35}.an-row{padding:6px 10px;margin:5px 0;border-radius:14px}.an-ico{width:28px;height:28px;border-radius:9px;font-size:9px;font-weight:900}.an-row b{font-size:13px}.an-row small{font-size:10px}.an-sw{width:46px;height:26px}.an-sw::after{width:20px;height:20px}.an-sw[aria-checked="true"]::after{left:22px}.an-btn{padding:10px;margin-top:8px;font-size:14px}#anStatus{margin-top:7px}}',
    '#anReceipts{font-size:11px;color:#9aa1af;margin-top:6px;line-height:1.7;word-break:break-word}'
  ].join('');
  document.head.appendChild(css);
  var bell = document.createElement('button');
  bell.id = 'appNotifyBell'; bell.type = 'button'; bell.setAttribute('aria-label', APP + ' notifications');
  bell.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">'+'<path d="M12 3a6 6 0 0 0-6 6v3.6c0 .5-.2 1-.5 1.4L4 16h16l-1.5-2c-.3-.4-.5-.9-.5-1.4V9a6 6 0 0 0-6-6Z" fill="#f7f8f2" stroke="#050607" stroke-width="1.1"/>'+'<path d="M9.5 19a2.6 2.6 0 0 0 5 0Z" fill="#d8ff3d" stroke="#050607" stroke-width="1"/>'+'<circle cx="12" cy="3" r="1.4" fill="#ff2ea6"/></svg>'+'<span class="an-bell-label">ALERTS</span><span class="dot"></span>';
  var panel = document.createElement('section');
  panel.id = 'appNotifyPanel'; panel.setAttribute('aria-label', APP + ' notification center');
  panel.innerHTML = '<div class="an-head"><img class="an-orb" src="/images/orb-fuller-eye.jpg" alt=""><div><h3>' + APP + '<br>Notifications</h3><span class="an-chip">CRYSTAL EYE - WATCHING</span></div><div class="an-ctl"><button type="button" id="anMin" aria-label="Minimize">-</button><button type="button" id="anClose" aria-label="Close">x</button></div></div><p>Alerts for tasks, trading, news, team and system — only what you allow, per app.</p>' +
    CATS.map(function(c){ return '<div class="an-row"><span class="an-lab"><span class="an-ico">'+ICONS[c[0]]+'</span><span><b>'+c[1]+'</b><small>'+SUBS[c[0]]+'</small></span></span><button type="button" class="an-sw" role="switch" data-cat="'+c[0]+'" aria-checked="'+!!state[c[0]]+'" aria-label="'+c[1]+'"></button></div>'; }).join('') +
    '<button type="button" class="an-btn" id="anEnable">✓ Enable notifications</button>' +
    '<button type="button" class="an-btn alt" id="anTest">Send test notification</button>' +
    '<div id="anStatus"></div><div id="anReceipts"></div>';
  function mount(){ document.body.appendChild(bell); document.body.appendChild(panel); wire(); refresh(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  var reg = null;
  function status(t){ var el=document.getElementById('anStatus'); if(el) el.textContent=t; }
  function renderReceipts(){
    var el=document.getElementById('anReceipts'); if(!el) return;
    var r=[]; try{r=JSON.parse(localStorage.getItem(RKEY)||'[]');}catch(e){}
    el.innerHTML = r.slice(0,5).map(function(x){ return x.kind+' · '+new Date(x.at).toLocaleTimeString()+(x.detail?' · '+x.detail:''); }).join('<br>');
  }
  function refresh(){
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    bell.querySelector('.dot').style.display = (perm !== 'granted' && state.master) ? 'block' : 'none';
    status(perm === 'granted' ? 'Notifications on for ' + APP : perm === 'denied' ? 'Blocked in browser settings for this site' : 'Not enabled yet — tap Enable');
    renderReceipts();
  }
  async function registerSW(){
    if (!('serviceWorker' in navigator)) { status('Service worker unsupported in this browser'); return null; }
    if (!reg) { reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' }); await navigator.serviceWorker.ready; }
    return reg;
  }
  function b64ToBytes(s){ var p='='.repeat((4-s.length%4)%4); var b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(b,function(c){return c.charCodeAt(0);}); }
  async function subscribePush(){
    try {
      var r = await fetch('/api/notify?action=config'); if (!r.ok) return;
      var cfg = await r.json();
      if (!cfg.vapidPublicKey) { receipt('push-seat-owed','VAPID env not seated; local notifications on'); return; }
      var sub = await reg.pushManager.getSubscription() ||
        await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64ToBytes(cfg.vapidPublicKey) });
      await fetch('/api/notify?action=subscribe', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ app:APP, subscription:sub.toJSON(), toggles:state }) });
      receipt('push-subscribed', APP);
    } catch(e){ receipt('push-subscribe-failed', String(e && e.message || e)); }
  }
  async function enable(){
    state.asked = true; save();
    if (!('Notification' in window)) { status('Notifications unsupported here'); return; }
    await registerSW();
    var perm = await Notification.requestPermission();
    receipt('permission', perm);
    if (perm === 'granted') { await subscribePush(); await test(); }
    refresh();
  }
  async function test(){
    if (!state.master) { status('All notifications are off for ' + APP); return; }
    await registerSW();
    if (Notification.permission === 'denied') { status('Blocked in browser settings for this site'); refresh(); return; }
    if (Notification.permission !== 'granted') { await enable(); return; }
    var opts = { body: APP + ' notifications are working.', icon:'/icons/icon-512.png', tag:'app-notify-test', renotify:true, data:{url:location.pathname} };
    if (reg && reg.showNotification) await reg.showNotification(APP + ' test', opts);
    else new Notification(APP + ' test', opts);
    receipt('test-sent', APP); refresh();
  }
  function wire(){
    bell.addEventListener('click', function(){ panel.style.display = panel.style.display === 'block' ? 'none' : 'block'; refresh(); });
    panel.querySelectorAll('.an-sw').forEach(function(sw){
      sw.addEventListener('click', function(){
        var c = sw.dataset.cat; state[c] = !state[c];
        sw.setAttribute('aria-checked', !!state[c]); save(); receipt('toggle', c + '=' + state[c]); refresh();
      });
    });
    document.getElementById('anEnable').addEventListener('click', enable);
    document.getElementById('anClose').addEventListener('click', function(){ panel.style.display='none'; });
    document.getElementById('anMin').addEventListener('click', function(){ panel.style.display='none'; });
    document.getElementById('anTest').addEventListener('click', test);
    registerSW().then(refresh).catch(function(){});
  }
  window.AppNotify = {
    app: APP, enable: enable, test: test,
    notify: async function(cat, title, body, url){
      if (!state.master || state[cat] === false) { receipt('suppressed', cat); return false; }
      await registerSW();
      if (Notification.permission !== 'granted') return false;
      await reg.showNotification(title, { body:body||'', icon:'/icons/icon-512.png', tag:'app-'+cat, renotify:true, data:{url:url||location.pathname} });
      receipt('sent', cat + ': ' + title); return true;
    },
    state: function(){ return Object.assign({}, state); }
  };
})();
