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
  var css = document.createElement('style');
  css.textContent = [
    '#appNotifyBell{position:fixed;right:18px;bottom:158px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:1px solid rgba(216,255,61,.55);background:linear-gradient(145deg,rgba(20,16,40,.92),rgba(5,6,7,.94));color:#d8ff3d;font-size:22px;cursor:pointer;box-shadow:0 12px 34px rgba(0,0,0,.55),0 0 22px rgba(139,61,255,.35);backdrop-filter:blur(14px)}',
    '#appNotifyBell .dot{position:absolute;top:8px;right:9px;width:10px;height:10px;border-radius:50%;background:#ff2ea6;box-shadow:0 0 10px #ff2ea6;display:none}',
    '#appNotifyPanel{position:fixed;right:18px;bottom:220px;z-index:2147483001;width:min(360px,calc(100vw - 36px));max-height:min(560px,78dvh);overflow:auto;border-radius:22px;padding:18px;color:#f7f8f2;background:linear-gradient(160deg,rgba(32,20,64,.96),rgba(5,6,7,.97));border:1px solid rgba(216,255,61,.4);box-shadow:0 28px 70px rgba(0,0,0,.65),0 0 34px rgba(139,61,255,.3);backdrop-filter:blur(18px);font-family:system-ui,sans-serif;display:none}',
    '#appNotifyPanel h3{margin:0 0 4px;font-size:19px;letter-spacing:.04em}#appNotifyPanel p{margin:0 0 12px;color:#c9cdd6;font-size:13px;line-height:1.45}',
    '.an-row{display:flex;justify-content:space-between;align-items:center;padding:10px 2px;border-top:1px solid rgba(255,255,255,.09);font-size:14px}',
    '.an-sw{width:48px;height:27px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:#262a33;cursor:pointer;position:relative;flex:none}',
    '.an-sw::after{content:"";position:absolute;top:2px;left:2px;width:21px;height:21px;border-radius:50%;background:#f7f8f2;transition:.18s}',
    '.an-sw[aria-checked="true"]{background:#d8ff3d}.an-sw[aria-checked="true"]::after{left:23px;background:#050607}',
    '.an-btn{width:100%;margin-top:12px;padding:13px;border:0;border-radius:14px;background:linear-gradient(90deg,#d8ff3d,#14e0c8);color:#050607;font-weight:800;font-size:15px;cursor:pointer}',
    '.an-btn.alt{background:rgba(255,255,255,.1);color:#f7f8f2;border:1px solid rgba(255,255,255,.2)}',
    '#anStatus{font-size:12px;color:#14e0c8;margin-top:10px;min-height:16px}',
    '#anReceipts{font-size:11px;color:#9aa1af;margin-top:8px;line-height:1.6;word-break:break-word}'
  ].join('');
  document.head.appendChild(css);
  var bell = document.createElement('button');
  bell.id = 'appNotifyBell'; bell.type = 'button'; bell.setAttribute('aria-label', APP + ' notifications');
  bell.innerHTML = '&#128276;<span class="dot"></span>';
  var panel = document.createElement('section');
  panel.id = 'appNotifyPanel'; panel.setAttribute('aria-label', APP + ' notification center');
  panel.innerHTML = '<h3>' + APP + ' Notifications</h3><p>Alerts for tasks, trading, news, team and system — only what you allow, per app.</p>' +
    CATS.map(function(c){ return '<div class="an-row"><span>'+c[1]+'</span><button type="button" class="an-sw" role="switch" data-cat="'+c[0]+'" aria-checked="'+!!state[c[0]]+'" aria-label="'+c[1]+'"></button></div>'; }).join('') +
    '<button type="button" class="an-btn" id="anEnable">Enable notifications</button>' +
    '<button type="button" class="an-btn alt" id="anTest">Send test notification</button>' +
    '<div id="anStatus"></div><div id="anReceipts"></div>';
  function mount(){ document.body.appendChild(bell); document.body.appendChild(panel); wire(); refresh(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  var reg = null;
  function status(t){ var el=document.getElementById('anStatus'); if(el) el.textContent=t; }
  function renderReceipts(){
    var el=document.getElementById('anReceipts'); if(!el) return;
    var r=[]; try{r=JSON.parse(localStorage.getItem(RKEY)||'[]');}catch(e){}
    el.innerHTML = r.slice(0,5).map(function(x){ return '✓ '+x.kind+' · '+new Date(x.at).toLocaleTimeString()+(x.detail?' · '+x.detail:''); }).join('<br>');
  }
  function refresh(){
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    bell.querySelector('.dot').style.display = (perm !== 'granted' && state.master) ? 'block' : 'none';
    status(perm === 'granted' ? '● Notifications on for ' + APP : perm === 'denied' ? 'Blocked in browser settings for this site' : 'Not enabled yet — tap Enable');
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
