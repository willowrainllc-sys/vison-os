/* In-chat remote browser — Vision / Anthony ASI / Anthony / FreeChat.
   Real window: live embedded page (iframe) + agent view driven through
   /api/browser (fetched extract, links, forms; hosted Chromium screenshot
   when seated). Take control pauses the agent; Hand back NEVER closes.
   Only explicit ✕ closes. No orb overlay. Secrets human-only, money Ask. */
(function () {
  'use strict';
  if (window.__inchatBrowser) return; window.__inchatBrowser = true;
  var host = location.hostname;
  var APP =
    /freechat/.test(host) ? { id:'freechat', name:'FreeChat', agent:'FreeChat Agent', a:'#b6ff2e', b:'#22d3ee', c:'#14e0c8' } :
    /anthonyuncensored/.test(host) ? { id:'anthony', name:'Anthony', agent:'Anthony Agent', a:'#ff2ea6', b:'#ffb020', c:'#8b3dff' } :
    /anthonyasi/.test(host) && !/vision\./.test(host) ? { id:'asi', name:'Anthony ASI', agent:'ASI Agent', a:'#8b3dff', b:'#14e0c8', c:'#22d3ee' } :
    { id:'vision', name:'VISION', agent:'Visio', a:'#6d28ff', b:'#22d3ee', c:'#ff2ea6' };

  var css = `
  #icb-launch{position:fixed;right:16px;bottom:96px;z-index:2147483000;display:flex;align-items:center;gap:9px;
    padding:11px 16px;border-radius:16px;cursor:pointer;color:#f7f8f2;font:700 14px/1 system-ui,sans-serif;
    background:linear-gradient(160deg,rgba(30,32,44,.92),rgba(5,6,7,.94));border:1px solid transparent;
    background-clip:padding-box;box-shadow:0 14px 38px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.28),0 0 0 1px ${APP.a}66,0 0 22px ${APP.a}44;
    backdrop-filter:blur(14px) saturate(1.5);transition:transform .15s,box-shadow .15s}
  #icb-launch:hover{transform:translateY(-2px);box-shadow:0 18px 44px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.35),0 0 0 1px ${APP.b},0 0 30px ${APP.b}66}
  #icb-launch .dot{width:9px;height:9px;border-radius:50%;background:#b6ff2e;box-shadow:0 0 10px #b6ff2e}
  #icb{position:fixed;inset:0;z-index:2147483001;display:none;padding:18px;box-sizing:border-box;
    background:radial-gradient(1100px 620px at 18% -10%,${APP.a}38,transparent 60%),radial-gradient(900px 560px at 105% 110%,${APP.c}30,transparent 55%),rgba(3,4,5,.72);
    backdrop-filter:blur(10px) saturate(1.3);font-family:system-ui,-apple-system,sans-serif;color:#f7f8f2}
  #icb.open{display:flex}
  #icb-shell{margin:auto;width:min(1440px,100%);height:min(920px,100%);display:flex;flex-direction:column;border-radius:24px;overflow:hidden;
    background:linear-gradient(165deg,rgba(26,28,40,.96),rgba(5,6,7,.97) 55%);border:1px solid rgba(255,255,255,.14);
    box-shadow:0 40px 110px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.22),0 0 0 1px ${APP.a}55,0 0 60px ${APP.a}33}
  #icb-top{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.1);
    background:linear-gradient(90deg,${APP.a}26,transparent 45%,${APP.b}1f)}
  #icb-top b{letter-spacing:.14em;font-size:13px} #icb-top small{color:#c9cdd6}
  .icb-chip{padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid ${APP.b}88;color:#dff9ff;background:${APP.b}1a}
  .icb-chip.warn{border-color:#ffb02099;color:#ffe2ae;background:#ffb0201a}
  #icb-main{flex:1;display:flex;min-height:0}
  #icb-side{width:320px;flex:0 0 320px;display:flex;flex-direction:column;border-right:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.025)}
  #icb-bubbles{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
  .icb-bub{max-width:92%;padding:10px 13px;border-radius:16px 16px 16px 5px;font-size:13.5px;line-height:1.45;
    background:linear-gradient(155deg,rgba(255,255,255,.11),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.13);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 20px rgba(0,0,0,.35);word-break:break-word}
  .icb-bub.me{align-self:flex-end;border-radius:16px 16px 5px 16px;background:linear-gradient(155deg,${APP.a}66,${APP.b}33);border-color:${APP.b}66}
  .icb-bub small{display:block;color:${APP.b};font-weight:800;letter-spacing:.08em;font-size:10px;margin-bottom:3px}
  #icb-ask{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(255,255,255,.09)}
  #icb-ask input{flex:1;min-width:0;padding:11px 13px;border-radius:13px;border:1px solid rgba(255,255,255,.16);
    background:rgba(0,0,0,.45);color:#f7f8f2;font-size:14px;outline:none}
  #icb-ask input:focus{border-color:${APP.b};box-shadow:0 0 0 2px ${APP.b}55}
  .icb-btn{padding:10px 15px;border-radius:13px;cursor:pointer;color:#f7f8f2;font:700 13px system-ui;
    background:linear-gradient(165deg,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.2);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 8px 18px rgba(0,0,0,.4);transition:transform .12s,box-shadow .12s}
  .icb-btn:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 10px 22px rgba(0,0,0,.45),0 0 16px ${APP.b}55}
  .icb-btn.primary{background:linear-gradient(165deg,#eaff8a,#d8ff3d 55%,#9fe870);color:#131a05;border-color:#f4ffb8}
  .icb-btn:disabled{opacity:.45;cursor:default;transform:none}
  #icb-win{flex:1;display:flex;flex-direction:column;min-width:0;background:#0a0b0e}
  #icb-tabs{display:flex;align-items:flex-end;gap:6px;padding:9px 12px 0;overflow-x:auto;scrollbar-width:none}
  .icb-tab{display:flex;align-items:center;gap:8px;max-width:230px;padding:9px 12px;border-radius:13px 13px 0 0;cursor:pointer;
    font-size:12.5px;font-weight:650;color:#c9cdd6;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-bottom:0;white-space:nowrap}
  .icb-tab.on{color:#fff;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.07));box-shadow:inset 0 2px 0 ${APP.b},0 -6px 18px rgba(0,0,0,.35)}
  .icb-tab .fav{width:18px;height:18px;flex:0 0 18px;border-radius:6px;display:grid;place-items:center;font-size:10px;font-weight:900;color:#0b0d10;
    background:linear-gradient(145deg,${APP.b},${APP.a});box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}
  .icb-tab .tx{overflow:hidden;text-overflow:ellipsis} .icb-tab .xx{opacity:.65;padding:0 2px} .icb-tab .xx:hover{opacity:1;color:#ff8fb8}
  #icb-bar{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));
    border-top:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.1)}
  .icb-nav{width:38px;height:38px;flex:0 0 38px;border-radius:12px;display:grid;place-items:center;font-size:17px;padding:0}
  #icb-url{flex:1;min-width:0;display:flex;align-items:center;gap:9px;padding:0 14px;height:42px;border-radius:14px;
    background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 2px 8px rgba(0,0,0,.6)}
  #icb-url:focus-within{border-color:${APP.b};box-shadow:inset 0 2px 8px rgba(0,0,0,.6),0 0 0 2px ${APP.b}55}
  #icb-url input{flex:1;min-width:0;background:none;border:0;outline:none;color:#fff;font-size:14.5px}
  #icb-view{flex:1;position:relative;min-height:0;background:#fff}
  #icb-frame{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
  #icb-agentview{position:absolute;inset:0;overflow:auto;padding:26px clamp(18px,4vw,54px);background:
    radial-gradient(800px 420px at 85% -10%,${APP.a}2b,transparent 60%),linear-gradient(170deg,#10121a,#050607 70%);color:#f7f8f2;display:none}
  #icb-agentview h1{font-size:clamp(22px,3vw,34px);line-height:1.15;margin:6px 0 14px}
  #icb-agentview pre{white-space:pre-wrap;font:15px/1.65 system-ui;color:#e8ebf2;max-width:860px}
  #icb-agentview .links{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0;max-width:960px}
  #icb-agentview .links button{padding:8px 13px;border-radius:999px;cursor:pointer;color:#eafcff;font:650 12.5px system-ui;
    background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.04));border:1px solid ${APP.b}66}
  #icb-agentview .links button:hover{border-color:${APP.b};box-shadow:0 0 14px ${APP.b}55}
  #icb-shot{max-width:100%;border-radius:14px;border:1px solid rgba(255,255,255,.2);display:none;margin:14px 0}
  #icb-loading{position:absolute;inset:0;display:none;place-items:center;background:rgba(5,6,7,.55);backdrop-filter:blur(3px);z-index:3}
  #icb-loading .ring{width:54px;height:54px;border-radius:50%;border:4px solid rgba(255,255,255,.15);border-top-color:${APP.b};
    border-right-color:${APP.c};animation:icbspin .8s linear infinite;box-shadow:0 0 26px ${APP.b}66}
  @keyframes icbspin{to{transform:rotate(360deg)}}
  #icb-foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;border-top:1px solid rgba(255,255,255,.1);
    background:linear-gradient(90deg,${APP.c}1f,transparent 50%,${APP.a}24)}
  #icb-foot .sp{flex:1} #icb-state{font-size:12.5px;color:#c9cdd6}
  #icb-takeover{position:absolute;inset:0;z-index:5;display:none;place-items:center;background:rgba(3,4,5,.55);backdrop-filter:blur(5px)}
  #icb-takeover .card{width:min(440px,92%);padding:26px;border-radius:22px;text-align:center;
    background:linear-gradient(165deg,rgba(34,36,52,.97),rgba(8,9,12,.97));border:1px solid ${APP.b}77;
    box-shadow:0 34px 90px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.25),0 0 44px ${APP.b}44}
  #icb-takeover h2{margin:0 0 8px;font-size:22px} #icb-takeover p{color:#c9cdd6;line-height:1.55;font-size:14px}
  #icb button,#icb-launch{width:auto;background-color:#14161f;text-transform:none;letter-spacing:normal}
  #icb input{width:auto;background-color:transparent}
  #icb-ask input,#icb-url input{flex:1}
  #icb .icb-btn.primary{background-color:#d8ff3d}
  #icb-foot .icb-btn{flex:0 0 auto}
  @media(max-width:820px){#icb{padding:0}#icb-shell{border-radius:0;height:100%}
    #icb-main{flex-direction:column}#icb-side{width:auto;flex:0 0 auto;max-height:31%;border-right:0;border-bottom:1px solid rgba(255,255,255,.09)}
    #icb-launch{bottom:86px;right:12px} #icb-top small{display:none} #icb-backend{display:none} #icb-mode{padding:9px 10px;font-size:12px} .icb-nav{width:34px;height:34px;flex-basis:34px}}`;

  var root = document.createElement('div');
  root.innerHTML =
    '<style>' + css + '</style>' +
    '<button id="icb-launch" aria-label="Open in-chat browser"><span class="dot"></span>🌐 Browser</button>' +
    '<div id="icb" role="dialog" aria-label="' + APP.name + ' in-chat browser"><div id="icb-shell">' +
      '<div id="icb-top"><b>' + APP.name + ' · BROWSER</b><small>agent drives in chat — you can take the wheel anytime</small>' +
      '<span class="icb-chip" id="icb-backend">checking backend…</span><span style="flex:1"></span>' +
      '<button class="icb-btn" id="icb-min" title="Minimize — browser stays open">—</button>' +
      '<button class="icb-btn" id="icb-close" title="Close browser">✕</button></div>' +
      '<div id="icb-main"><aside id="icb-side"><div id="icb-bubbles"></div>' +
        '<form id="icb-ask"><input id="icb-askin" placeholder="Tell ' + APP.agent + ' where to go…" autocomplete="off">' +
        '<button class="icb-btn primary" type="submit">Go</button></form></aside>' +
      '<section id="icb-win"><div id="icb-tabs"></div>' +
        '<div id="icb-bar"><button class="icb-btn icb-nav" id="icb-back" title="Back">‹</button>' +
        '<button class="icb-btn icb-nav" id="icb-fwd" title="Forward">›</button>' +
        '<button class="icb-btn icb-nav" id="icb-reload" title="Reload">⟳</button>' +
        '<form id="icb-url"><span id="icb-lock" title="Secure">🔒</span><input id="icb-urlin" spellcheck="false" autocomplete="off" placeholder="Search or type a URL"></form>' +
        '<button class="icb-btn" id="icb-mode" title="Switch live page / agent view">Agent view</button></div>' +
        '<div id="icb-view"><iframe id="icb-frame" title="Live browser page" sandbox="allow-scripts allow-forms allow-popups allow-modals allow-downloads" referrerpolicy="no-referrer"></iframe>' +
        '<div id="icb-agentview"></div><div id="icb-loading"><div class="ring"></div></div>' +
        '<div id="icb-takeover"><div class="card"><h2>✋ You\'re driving</h2>' +
        '<p>' + APP.agent + ' is paused. Sign in, solve checks, and confirm things yourself — passwords and codes are never typed by the agent. Hand back when ready; the browser stays open on this same tab.</p>' +
        '<button class="icb-btn primary" id="icb-handback2">Hand back to ' + APP.agent + '</button></div></div></div>' +
        '<div id="icb-foot"><span id="icb-state">Agent driving</span><span class="sp"></span>' +
        '<button class="icb-btn" id="icb-shotbtn">📸 Screenshot</button>' +
        '<button class="icb-btn primary" id="icb-take">✋ Take control</button>' +
        '<button class="icb-btn" id="icb-handback" disabled>Hand back</button></div>' +
      '</section></div></div></div>';
  document.body.appendChild(root);
  var $ = function (id) { return document.getElementById(id); };
  var tabs = [], active = 0, driving = 'agent', mode = 'live', backend = 'unknown';

  function bubble(text, me) {
    var d = document.createElement('div'); d.className = 'icb-bub' + (me ? ' me' : '');
    d.innerHTML = '<small>' + (me ? 'YOU' : APP.agent.toUpperCase()) + '</small>';
    d.appendChild(document.createTextNode(text));
    $('icb-bubbles').appendChild(d); $('icb-bubbles').scrollTop = 1e9;
  }
  function norm(u) {
    u = String(u || '').trim(); if (!u) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) && !/^https?:\/\//i.test(u)) return '';
    if (!/^https?:\/\//i.test(u)) {
      if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(u)) u = 'https://' + u;
      else return 'search:' + u;
    }
    try { var x = new URL(u); if (x.username || x.password) return ''; return x.href; } catch (e) { return ''; }
  }
  function api(body) {
    return fetch('/api/browser', { method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'non-JSON response' }; }); });
  }
  function renderTabs() {
    var w = $('icb-tabs'); w.innerHTML = '';
    tabs.forEach(function (t, i) {
      var el = document.createElement('div'); el.className = 'icb-tab' + (i === active ? ' on' : '');
      var hostTxt = t.url.replace(/^https?:\/\//, '').split('/')[0] || 'new tab';
      el.innerHTML = '<span class="fav">' + hostTxt.charAt(0).toUpperCase() + '</span><span class="tx"></span><span class="xx" title="Close tab">✕</span>';
      el.querySelector('.tx').textContent = t.title || hostTxt;
      el.onclick = function () { active = i; show(); };
      el.querySelector('.xx').onclick = function (e) { e.stopPropagation(); closeTab(i); };
      w.appendChild(el);
    });
    var add = document.createElement('button'); add.className = 'icb-btn'; add.textContent = '+';
    add.title = 'New tab'; add.style.marginBottom = '4px';
    add.onclick = function () { newTab('https://example.com/'); };
    w.appendChild(add);
    var t = tabs[active];
    $('icb-back').disabled = !t || t.hi <= 0;
    $('icb-fwd').disabled = !t || t.hi >= t.hist.length - 1;
  }
  function show() {
    var t = tabs[active]; if (!t) return;
    $('icb-urlin').value = t.url;
    $('icb-lock').textContent = /^https:/.test(t.url) ? '🔒' : '⚠️';
    if (mode === 'live') { $('icb-frame').style.display = 'block'; $('icb-agentview').style.display = 'none';
      if ($('icb-frame').dataset.url !== t.url) { $('icb-frame').dataset.url = t.url; $('icb-frame').src = t.url; } }
    else { $('icb-frame').style.display = 'none'; $('icb-agentview').style.display = 'block'; renderAgent(t); }
    renderTabs();
  }
  function renderAgent(t) {
    var v = $('icb-agentview'); v.innerHTML = '';
    var chip = document.createElement('span'); chip.className = 'icb-chip' + (t.hostSeated ? '' : ' warn');
    chip.textContent = t.hostSeated ? 'HOSTED CHROMIUM' : 'AGENT VIEW · CHROMIUM SEAT OWED';
    v.appendChild(chip);
    var h = document.createElement('h1'); h.textContent = t.title || t.url; v.appendChild(h);
    if (t.shot) { var im = document.createElement('img'); im.id = 'icb-shot'; im.style.display = 'block';
      im.src = 'data:image/png;base64,' + t.shot; v.appendChild(im); }
    var pre = document.createElement('pre');
    pre.textContent = t.extract || (t.error ? ('⚠ ' + t.error) : 'Agent is reading this page…');
    v.appendChild(pre);
    if (t.links && t.links.length) {
      var lw = document.createElement('div'); lw.className = 'links';
      t.links.slice(0, 40).forEach(function (l) {
        var b = document.createElement('button'); b.textContent = l.text || l.href;
        b.onclick = function () { navigate(l.href); }; lw.appendChild(b);
      });
      v.appendChild(lw);
    }
    var note = document.createElement('p'); note.style.color = '#9aa1b1'; note.style.fontSize = '12.5px';
    note.textContent = t.hostSeated ? 'Real hosted Chromium session.' :
      'Live page runs in the window (Live view). Sites that block embedding, logins and pixel screenshots need the hosted Chromium seat — labeled, never faked.';
    v.appendChild(note);
  }
  function navigate(raw, push) {
    var u = norm(raw);
    if (!u) { bubble('That address is not safe to open (https only, no credentials in the URL).'); return; }
    var t = tabs[active]; if (!t) { newTab(u); return; }
    var isSearch = u.indexOf('search:') === 0;
    var target = isSearch ? 'https://www.bing.com/search?q=' + encodeURIComponent(u.slice(7)) : u;
    if (push !== false) { t.hist = t.hist.slice(0, t.hi + 1); t.hist.push(target); t.hi++; }
    t.url = target; t.title = ''; t.extract = ''; t.links = []; t.error = ''; t.shot = '';
    bubble('Opening ' + target.replace(/^https?:\/\//, '') + ' now…');
    $('icb-loading').style.display = 'grid'; show();
    api({ action: 'navigate', url: isSearch ? u.slice(7) : target, driver: driving })
      .then(function (j) {
        $('icb-loading').style.display = 'none';
        backend = j.backend || backend; updateBackend(j);
        if (j.ok || j.extract) {
          t.title = j.title || t.title; t.extract = j.extract || '';
          t.links = (j.elements && j.elements.links) || [];
          t.hostSeated = !!j.host_seated; if (j.base64) t.shot = j.base64;
          if (j.final_url && !isSearch) t.url = j.final_url;
          bubble('Loaded “' + (t.title || t.url) + '”' + (j.status ? ' · HTTP ' + j.status : '') +
            (j.host_seated ? ' in hosted Chromium.' : '. Live page is in the window; Agent view has the readable extract + clickable links.'));
        } else if (j.error === 'sign_in_required') {
          t.error = 'Sign in to ' + APP.name + ' first — the agent browser is auto-Allow for signed-in sessions, Deny signed-out.';
          bubble(t.error);
        } else { t.error = j.error || 'fetch failed'; bubble('⚠ ' + t.error + ' — not faked. Try Live view or another address.'); }
        show();
      })
      .catch(function () { $('icb-loading').style.display = 'none';
        t.error = 'Browser backend unreachable from here.'; bubble('⚠ ' + t.error); show(); });
  }
  function updateBackend(j) {
    var el = $('icb-backend');
    if (j && j.host_seated) { el.textContent = '● HOSTED CHROMIUM LIVE'; el.className = 'icb-chip'; }
    else if (backend === 'fetched-preview') { el.textContent = '● LIVE WINDOW + AGENT VIEW · CHROMIUM SEAT OWED'; el.className = 'icb-chip warn'; }
    else if (j && j.error === 'sign_in_required') { el.textContent = 'SIGN IN TO DRIVE'; el.className = 'icb-chip warn'; }
  }
  function newTab(url) {
    tabs.push({ url: url, title: '', hist: [url], hi: 0, extract: '', links: [] });
    active = tabs.length - 1; navigate(url, false);
  }
  function closeTab(i) {
    tabs.splice(i, 1);
    if (!tabs.length) { newTab('https://example.com/'); return; }
    active = Math.max(0, Math.min(active, tabs.length - 1)); show();
  }
  function setDriving(who) {
    driving = who;
    $('icb-take').disabled = who === 'user';
    $('icb-handback').disabled = who !== 'user';
    $('icb-state').textContent = who === 'user' ? '✋ You are driving — agent paused' : 'Agent driving';
    $('icb-takeover').style.display = who === 'user' ? 'grid' : 'none';
  }
  function open(url) {
    $('icb').classList.add('open');
    if (!tabs.length) {
      bubble('Browser ready. Tell me a site or a search and I will open it right here in chat.');
      newTab(url || 'https://example.com/');
      api({ action: 'status' }).then(updateBackend).catch(function () {});
    } else if (url) navigate(url);
    show();
  }
  window.openInChatBrowser = open;

  $('icb-launch').onclick = function () { open(); };
  $('icb-min').onclick = function () { $('icb').classList.remove('open');
    bubble('Minimized — session stays open. Tap Browser to come back.'); };
  $('icb-close').onclick = function () { $('icb').classList.remove('open'); tabs = []; active = 0;
    api({ action: 'close' }).catch(function () {}); };
  $('icb-url').onsubmit = function (e) { e.preventDefault(); navigate($('icb-urlin').value); };
  $('icb-ask').onsubmit = function (e) { e.preventDefault();
    var v = $('icb-askin').value.trim(); if (!v) return; $('icb-askin').value = '';
    bubble(v, true);
    var m = v.match(/(?:open|go to|visit|browse)\s+(\S+)/i);
    navigate(m ? m[1] : v); };
  $('icb-back').onclick = function () { var t = tabs[active]; if (t && t.hi > 0) { t.hi--; navigate(t.hist[t.hi], false); } };
  $('icb-fwd').onclick = function () { var t = tabs[active]; if (t && t.hi < t.hist.length - 1) { t.hi++; navigate(t.hist[t.hi], false); } };
  $('icb-reload').onclick = function () { var t = tabs[active]; if (t) { $('icb-frame').dataset.url = ''; navigate(t.url, false); } };
  $('icb-mode').onclick = function () { mode = mode === 'live' ? 'agent' : 'live';
    $('icb-mode').textContent = mode === 'live' ? 'Agent view' : 'Live view'; show(); };
  $('icb-take').onclick = function () { setDriving('user');
    bubble('You have the wheel. I am paused — hand back when ready, I will not close the browser.');
    api({ action: 'take-wheel', url: tabs[active] && tabs[active].url }).catch(function () {}); };
  function handBack() { setDriving('agent');
    bubble('Handed back — I am driving again on the same tab. Browser stayed open.');
    api({ action: 'hand-back', url: tabs[active] && tabs[active].url }).catch(function () {}); }
  $('icb-handback').onclick = handBack; $('icb-handback2').onclick = handBack;
  $('icb-shotbtn').onclick = function () {
    api({ action: 'screenshot', url: tabs[active] && tabs[active].url }).then(function (j) {
      if (j.base64) { tabs[active].shot = j.base64; mode = 'agent';
        $('icb-mode').textContent = 'Live view'; bubble('Screenshot captured from hosted Chromium.'); show(); }
      else bubble('📸 ' + (j.error || 'Pixel screenshot needs the hosted Chromium seat — not faked.'));
    }).catch(function () { bubble('📸 Screenshot backend unreachable — not faked.'); });
  };
  $('icb-frame').addEventListener('load', function () { $('icb-loading').style.display = 'none'; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('icb').classList.contains('open')) $('icb').classList.remove('open');
  });
  /* Existing Browser nav/buttons open this window instead of the old card. */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button,[data-go]');
    if (!el || el.closest('#icb') || el.id === 'icb-launch') return;
    var label = (el.getAttribute('data-go') || '') + ' ' + (el.textContent || '');
    if (/^\s*browser\b|browser sessions|new browser/i.test(label) && !/extension/i.test(label)) {
      /* let the app switch views too, then open the real window on top */
      setTimeout(function () { open(); }, 60);
    }
  }, true);
  if (/#\/?browser/.test(location.hash)) open();
})();
