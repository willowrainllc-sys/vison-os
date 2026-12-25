/* LANE5 Vision Command OS home. OS shell control surface: orb + agent
   branches + windows drive browser/code/automation/agents; chat is the
   secondary console below. All metrics come from /api/command-os/status,
   /api/command-os/log and this browser's task store — no demo numbers. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  if (params.has('noboot')) { var b = $('bootOverlay'); if (b) b.classList.add('hidden'); }

  var LANES = [
    { id: 'tech',    name: 'Tech & Firmware',     sub: 'Devices · towers · hardware', x: 15, y: 14 },
    { id: 'code',    name: 'Code & App Builder',  sub: 'Editor · build · deploy',     x: 30, y: 8,  open: 'code', check: 'deploy3000' },
    { id: 'voice',   name: 'Voice · PersonaPlex', sub: 'Wake word · duplex talk',     x: 45, y: 8,  check: 'voice' },
    { id: 'browser', name: 'Browser · Playwright',sub: 'Automated browser window',    x: 60, y: 13, open: 'browser', check: 'obscura' },
    { id: 'connectors', name: 'Connectors',       sub: '125-lane hub · grants',       x: 69, y: 30, check: 'hf' },
    { id: 'team',    name: 'Team · Muses',        sub: 'Selena · Alpha · Omega · Ghost', x: 69, y: 52 },
    { id: 'finance', name: 'Finance & Coins',     sub: 'Money guard · wallets',       x: 63, y: 75 },
    { id: 'docker',  name: 'Docker · Deploy',     sub: 'Containers · pipelines',      x: 52, y: 89, open: 'pipeline', check: 'docker' },
    { id: 'automation', name: 'Automation Pipeline', sub: 'Routines · checks · timers', x: 36, y: 91, open: 'pipeline' },
    { id: 'stores',  name: 'Stores · Commerce',   sub: 'Shopify · Stripe · sales',    x: 20, y: 85 },
    { id: 'security',name: 'Security · White-Hat',sub: 'Authorized scope only',       x: 11, y: 61 },
    { id: 'marketing', name: 'Marketing & Content', sub: 'Reels · posts · growth',    x: 11, y: 35 }
  ];
  var ORB = { x: 44, y: 47 };
  var status = null, statusAt = 0, previewUntil = 0;

  function logEvent(source, message) {
    fetch('/api/command-os/event', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: source, message: message }) }).then(refreshLog).catch(function () {});
  }

  /* ---- branch map ---- */
  var lanesEl = $('cosLanes'), svg = $('cosBranches'), stage = $('cosStage');
  LANES.forEach(function (lane) {
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'cos-lane'; btn.dataset.lane = lane.id;
    btn.style.left = lane.x + '%'; btn.style.top = lane.y + '%';
    btn.innerHTML = '<b><span class="dot off"></span></b><small></small>'; // amber until a real check backs it
    btn.querySelector('b').appendChild(document.createTextNode(lane.name));
    btn.querySelector('small').textContent = lane.sub;
    btn.addEventListener('click', function () { activateLane(lane, btn); });
    lanesEl.appendChild(btn); lane.el = btn;
  });
  function drawBranches() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || w <= 760) { svg.innerHTML = ''; return; }
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.innerHTML = LANES.map(function (l) {
      var x1 = ORB.x / 100 * w, y1 = ORB.y / 100 * h, x2 = l.x / 100 * w, y2 = l.y / 100 * h;
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 26;
      return '<path data-lane="' + l.id + '" d="M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '"/>';
    }).join('');
  }
  window.addEventListener('resize', drawBranches);

  function activateLane(lane, btn) {
    document.querySelectorAll('.cos-lane.active').forEach(function (e) { e.classList.remove('active'); });
    btn.classList.add('active');
    svg.querySelectorAll('path').forEach(function (p) { p.classList.toggle('hot', p.dataset.lane === lane.id); });
    logEvent('lane', 'Lane selected: ' + lane.name);
    if (lane.open) return openWindow(lane.open);
    if (lane.id === 'connectors') { var c = $('connectorsTopBtn'); if (c) c.click(); return; }
    if (lane.id === 'voice') return tapOrb();
    setOrbState('thinking', 1400);
    $('cosLogFoot').textContent = 'Central Kernel: ' + lane.name + ' lane armed — give the command by voice or console.';
  }

  /* ---- windows ---- */
  var WIN = { browser: 'cosWinBrowser', code: 'cosWinCode', pipeline: 'cosWinPipeline' };
  function openWindow(name) {
    var el = $(WIN[name]); if (!el) return;
    el.hidden = false; el.style.zIndex = 6 + (++openWindow.z);
    logEvent('window', 'Opened ' + name + ' window');
    if (window.innerWidth <= 760) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  openWindow.z = 0;
  document.querySelectorAll('[data-cos-open]').forEach(function (b) {
    b.addEventListener('click', function () { openWindow(b.dataset.cosOpen); });
  });
  document.querySelectorAll('[data-cos-close]').forEach(function (b) {
    b.addEventListener('click', function () { $(WIN[b.dataset.cosClose]).hidden = true; });
  });
  function toConsole() { $('consoleGrid').scrollIntoView({ behavior: 'smooth' }); var i = $('cmdInput'); if (i) i.focus({ preventScroll: true }); }
  $('cosConsoleBtn').addEventListener('click', toConsole);
  $('cosDockConsole').addEventListener('click', toConsole);
  $('cosConnectorsBtn').addEventListener('click', function () { var c = $('connectorsTopBtn'); if (c) c.click(); });

  /* ---- voice orb ---- */
  var orb = $('cosOrb'), orbState = 'idle';
  var LABELS = { idle: 'STANDBY', listening: 'LISTENING', thinking: 'THINKING', speaking: 'SPEAKING', alert: 'LOCKDOWN' };
  function setOrbState(state, previewMs) {
    orbState = LABELS[state] ? state : 'idle';
    orb.dataset.state = orbState;
    $('cosOrbState').textContent = LABELS[orbState];
    if (previewMs) previewUntil = Date.now() + previewMs;
  }
  document.querySelectorAll('[data-cos-state]').forEach(function (b) {
    b.addEventListener('click', function () {
      setOrbState(b.dataset.cosState, 6000);
      logEvent('orb', 'Orb state preview: ' + b.dataset.cosState);
    });
  });
  function tapOrb() {
    logEvent('orb', 'Orb tapped — routing to voice input');
    var mic = $('micBtn'); if (mic) mic.click();
    else setOrbState('listening', 3000);
  }
  orb.addEventListener('click', tapOrb);
  $('cosDockVoice').addEventListener('click', tapOrb);
  var pill = $('aiStatePill');
  if (pill && window.MutationObserver) {
    new MutationObserver(function () {
      if (Date.now() < previewUntil) return;
      setOrbState(pill.dataset.state || 'idle');
    }).observe(pill, { attributes: true, attributeFilter: ['data-state'] });
  }
  (function drawOrb() {
    var cv = $('cosOrbCanvas'), ctx = cv.getContext('2d'), t = 0;
    (function frame() {
      t += 0.045; ctx.clearRect(0, 0, 360, 360);
      var amp = { idle: 16, listening: 52, thinking: 34, speaking: 74, alert: 44 }[orbState] || 16;
      var speed = orbState === 'speaking' ? 2.4 : orbState === 'thinking' ? 1.7 : 1;
      ctx.strokeStyle = 'rgba(251,255,242,.96)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(182,255,46,.95)'; ctx.shadowBlur = 13;
      for (var i = 0; i < 25; i++) {
        var x = 78 + i * 8.5, env = Math.sin(Math.PI * i / 24);
        var h = 7 + env * amp * Math.abs(Math.sin(t * speed + i * 0.55)) *
                (0.65 + 0.35 * Math.sin(t * 0.7 + i * 1.7));
        ctx.beginPath(); ctx.moveTo(x, 168 - h); ctx.lineTo(x, 168 + h); ctx.stroke();
      }
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(228,255,176,.45)'; ctx.lineWidth = 2;
      [128, 148].forEach(function (r, k) {
        ctx.beginPath();
        ctx.arc(180, 180, r, t * (k ? -0.35 : 0.5), t * (k ? -0.35 : 0.5) + Math.PI * 1.35);
        ctx.stroke();
      });
      requestAnimationFrame(frame);
    })();
  })();

  /* ---- browser + code windows (honest actions only) ---- */
  $('cosBrowserGo').addEventListener('click', function () {
    var url = $('cosBrowserUrl').value.trim(), out = $('cosBrowserOut'), st = $('cosBrowserStatus');
    st.textContent = 'Running Playwright extract via /api/browser/run…';
    fetch('/api/browser/run', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'extract', url: url }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok) { st.textContent = 'Read OK: ' + (d.title || d.url); out.textContent = d.text || '(no text)'; }
        else { st.textContent = 'Not run: ' + (d.error || 'browser bridge unavailable'); out.textContent = d.hint || ''; }
        refreshStatus(); refreshLog();
      })
      .catch(function (e) { st.textContent = 'Request failed: ' + e.message; });
  });
  $('cosCodeCheck').addEventListener('click', function () {
    var st = $('cosCodeStatus');
    try {
      new Function($('cosCodeText').value); /* parse only, never executed */
      st.textContent = 'Syntax OK (parsed in browser, not executed). ' + deployLine();
      logEvent('code', 'Scratchpad syntax check passed');
    } catch (e) {
      st.textContent = 'Syntax error: ' + e.message;
      logEvent('code', 'Scratchpad syntax check failed');
    }
  });
  function deployLine() {
    if (!status) return 'Deploy status unknown yet.';
    return status.ports.app3000 ? 'localhost:3000 is listening (real port check).'
      : 'No deploy claimed: localhost:3000 not listening; Vision shell itself serves on :' + status.port + '.';
  }

  /* ---- status / metrics / pipeline / log ---- */
  function fmtUptime(s) {
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + 'h ' : '') + m + 'm ' + x + 's';
  }
  function taskCounts() {
    try {
      var tasks = JSON.parse(localStorage.getItem('vision_os_tasks_v1') || '[]');
      if (!Array.isArray(tasks)) return null;
      var done = tasks.filter(function (t) { return t && (t.done || t.status === 'done' || t.completed); }).length;
      return { done: done, total: tasks.length };
    } catch (e) { return null; }
  }
  function refreshStatus() {
    return fetch('/api/command-os/status').then(function (r) { return r.json(); }).then(function (d) {
      status = d; statusAt = Date.now();
      $('cosPillNodes').textContent = 'NODES ' + d.checksOk + '/' + d.checksTotal + ' ONLINE';
      $('cosPillNodes').classList.toggle('ok', d.checksOk === d.checksTotal);
      var apis = (d.model.seated ? 1 : 0) + (d.checks.find(function (c) { return c.id === 'hf'; }).ok ? 1 : 0);
      $('cosPillApis').textContent = 'APIS ' + apis + ' SEATED';
      $('cosMetricNodes').textContent = d.checksOk + '/' + d.checksTotal;
      $('cosMetricEvents').textContent = d.eventCount;
      $('cosMetricUptime').textContent = fmtUptime(d.uptimeSec);
      var tc = taskCounts();
      $('cosMetricTasks').textContent = tc ? tc.done + '/' + tc.total : '—';
      $('cosModelNote').textContent = d.model.seated
        ? 'Model seated: ' + d.model.model
        : 'Model NOT seated on this host — set MY_1214_*/OWN_OLLAMA_* env. No fallback claimed.';
      var bb = $('cosBrowserBadge');
      bb.textContent = d.browser.obscuraOnline ? 'CDP ONLINE' : (d.browser.playwrightInstalled ? 'PLAYWRIGHT OK · CDP OFFLINE' : 'NOT INSTALLED');
      bb.classList.toggle('ok', d.browser.obscuraOnline);
      $('cosBrowserStatus').textContent = 'Playwright ' + (d.browser.playwrightInstalled ? 'installed' : 'NOT installed (npm install playwright)') +
        ' · Obscura CDP ' + d.browser.cdpUrl + ' ' + (d.browser.obscuraOnline ? 'online' : 'offline (obscura serve --port 9222)') +
        '. Authorized/public/own pages only, no stealth.';
      var cb = $('cosCodeBadge');
      cb.textContent = d.ports.app3000 ? 'DEPLOYED :3000' : 'SHELL :' + d.port + ' · :3000 DOWN';
      cb.classList.toggle('ok', d.ports.app3000);
      $('cosCodeStatus').textContent = deployLine();
      $('cosPipeBadge').textContent = d.checksOk + '/' + d.checksTotal + ' CHECKS PASS';
      $('cosPipeBadge').classList.toggle('ok', d.checksOk === d.checksTotal);
      var docker = d.checks.find(function (c) { return c.id === 'docker'; });
      $('cosDockerLabel').textContent = 'Docker: ' + (docker.ok ? 'CLI present on this host' : 'not found on this host — cubes are UI only');
      $('cosChecks').innerHTML = d.checks.map(function (c) {
        return '<li><span class="' + (c.ok ? 'ck">✓' : 'warn">!') + '</span><span>' +
          c.label.replace(/</g, '&lt;') + '<small>' + String(c.detail).replace(/</g, '&lt;') + '</small></span></li>';
      }).join('');
      LANES.forEach(function (lane) {
        if (!lane.check || !lane.el) return;
        var c = d.checks.find(function (x) { return x.id === lane.check; });
        lane.el.querySelector('.dot').classList.toggle('off', !(c && c.ok));
      });
    }).catch(function () {
      $('cosLiveBadge').textContent = '○ OFFLINE';
      $('cosModelNote').textContent = 'Status endpoint unreachable — is node server.js running on :8787?';
    });
  }
  function refreshLog() {
    return fetch('/api/command-os/log').then(function (r) { return r.json(); }).then(function (d) {
      $('cosLogFeed').innerHTML = d.events.slice(-14).map(function (e) {
        var t = new Date(e.at).toTimeString().slice(0, 8);
        return '<div><span class="t">[' + t + ']</span> <span class="s">' +
          String(e.source).replace(/</g, '&lt;') + '</span> ' + String(e.message).replace(/</g, '&lt;') + '</div>';
      }).join('');
      var feed = $('cosLogFeed'); feed.scrollTop = feed.scrollHeight;
    }).catch(function () {});
  }
  setInterval(function () {
    $('cosClock').textContent = new Date().toTimeString().slice(0, 8);
    if (status) $('cosMetricUptime').textContent = fmtUptime(status.uptimeSec + Math.floor((Date.now() - statusAt) / 1000));
  }, 1000);

  drawBranches();
  refreshStatus(); refreshLog();
  setInterval(refreshStatus, 15000);
  setInterval(refreshLog, 4000);
  if (params.get('state')) setOrbState(params.get('state'), 600000);
  (params.get('open') || '').split(',').forEach(function (name) { if (WIN[name]) $(WIN[name]).hidden = false; });
})();
