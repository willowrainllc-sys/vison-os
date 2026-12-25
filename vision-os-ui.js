/* VISION OS UI — control-plane panel. Vision is the OS shell; this panel is
   one surface (desktop/browser/code/agents/tasks/routines). Chat is an input.
   Own tabs: window.open handles Vision can close. Anthony's existing tabs:
   extension bridge (postMessage ping/ack, honest timeout) or Playwright CDP.
   Approval/body gates surface here; nothing sends/pays/posts from this UI. */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ownTabs = [];
  const api = async (path, opts) => {
    const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
  function speak(t) { if (window.VisionMerge && VisionMerge.speak) VisionMerge.speak(t); }

  /* Extension bridge v2: ping with id, ack or honest offline after 800ms. */
  function bridgePing() {
    return new Promise((resolve) => {
      const id = 'ping_' + Math.random().toString(36).slice(2, 9);
      const onMsg = (e) => {
        if (e.origin === window.location.origin && e.data && e.data.source === 'vision-extension' && e.data.id === id) {
          window.removeEventListener('message', onMsg);
          resolve({ online: true, tabs: e.data.tabs || [] });
        }
      };
      window.addEventListener('message', onMsg);
      window.postMessage({ source: 'vision-os', type: 'bridge.ping', id }, window.location.origin);
      setTimeout(() => { window.removeEventListener('message', onMsg); resolve({ online: false }); }, 800);
    });
  }
  window.VisionOS = {
    openTab(url) {
      const w = window.open(url, '_blank', 'noopener');
      if (w) ownTabs.push({ w, url });
      return !!w;
    },
    closeOwnTabs() {
      let n = 0;
      ownTabs.forEach((t) => { if (!t.w.closed) { t.w.close(); n++; } });
      ownTabs = [];
      return n;
    },
    ownTabCount: () => ownTabs.filter((t) => !t.w.closed).length,
    bridgePing,
    bridgeCommand(type, url) { window.postMessage({ source: 'vision-os', type, url }, window.location.origin); },
  };

  async function renderTasks() {
    const el = document.getElementById('vosTasks');
    if (!el) return;
    const { data } = await api('/api/os/tasks');
    const tasks = data.tasks || [];
    el.innerHTML = tasks.slice(0, 12).map((t) => `
      <div class="ve-card"><b>${esc(t.title)}</b>
      <p>${esc(t.source)} • ${esc(t.status)}${t.waitingOn ? ' • waiting: ' + esc(t.waitingOn.gate) + ' — ' + esc(t.waitingOn.reason || '') : ''}</p>
      <ol>${(t.plan || []).map((s) => `<li>${esc(s.label)} — <b>${esc(s.status)}</b>${s.gate !== 'none' ? ' [' + esc(s.gate) + ' gate' + (s.gateCleared ? ' cleared' : '') + ']' : ''}${s.verified ? ' ✓verified' : ''}</li>`).join('')}</ol>
      ${t.result ? '<pre class="ve-pre">' + esc(t.result.slice(0, 1500)) + '</pre>' : ''}
      ${t.status === 'AWAITING_APPROVAL' || t.status === 'AWAITING_BODY'
        ? `<button class="vm-btn" data-approve="${t.id}" data-gate="${esc(t.waitingOn.gate)}">${t.waitingOn.gate === 'body' ? 'I DID IT MYSELF — CONTINUE' : 'APPROVE'}</button>
           <button class="vm-btn alt" data-deny="${t.id}">DENY</button>` : ''}
      ${t.status === 'BLOCKED' || t.status === 'FAILED' ? `<button class="vm-btn alt" data-run="${t.id}">RETRY</button>` : ''}
      </div>`).join('') || '<p>No OS tasks yet. Give Vision a job below.</p>';
    el.querySelectorAll('[data-approve]').forEach((b) => b.onclick = async () => {
      await api(`/api/os/tasks/${b.dataset.approve}/approve`, { method: 'POST', body: JSON.stringify({ by: 'Anthony', bodyDone: b.dataset.gate === 'body' }) });
      renderTasks(); speak('Approved, Anthony. Continuing.');
    });
    el.querySelectorAll('[data-deny]').forEach((b) => b.onclick = async () => {
      await api(`/api/os/tasks/${b.dataset.deny}/deny`, { method: 'POST', body: '{}' }); renderTasks();
    });
    el.querySelectorAll('[data-run]').forEach((b) => b.onclick = async () => {
      await api(`/api/os/tasks/${b.dataset.run}/run`, { method: 'POST', body: '{}' }); renderTasks();
    });
  }

  async function renderStatus() {
    const el = document.getElementById('vosStatus');
    if (!el) return;
    try {
      const { data } = await api('/api/os/status');
      const s = data.surfaces || {};
      el.innerHTML =
        `<b>VISION OS control plane</b> — chat/voice/video are inputs; desktop/browser/code/agents are surfaces.<br>` +
        `Desktop: ${esc(s.desktop.status)} (${esc(s.desktop.platform)}) • native control: ${esc(s.desktop.nativeDesktopControl)}<br>` +
        `Browser: CDP ${s.browser.obscuraOnline ? 'ONLINE' : 'offline'} • Playwright ${s.browser.playwrightInstalled ? 'installed' : 'not installed'} • extension bridge ${s.browser.extensionBridge.online ? 'ONLINE' : 'offline (honest)'} • own tabs ${window.VisionOS.ownTabCount()}<br>` +
        `Code: ${esc(s.code.status)} • Agents queue: ${s.agents.queue} • Awaiting approval: ${s.tasks.awaitingApproval} • Awaiting Anthony body: ${s.tasks.awaitingBody}`;
      const rEl = document.getElementById('vosRoutines');
      if (rEl) rEl.innerHTML = (s.routines || []).map((r) =>
        `<div class="ve-card"><b>${esc(r.name)}</b><p>${r.enabled ? 'ON' : 'OFF'} • next ${esc(r.nextRun || '—')}</p>
         <button class="vm-btn alt" data-routine-run="${r.id}">RUN NOW</button>
         <button class="vm-btn alt" data-routine-toggle="${r.id}">${r.enabled ? 'DISABLE' : 'ENABLE'}</button></div>`).join('');
      rEl && rEl.querySelectorAll('[data-routine-run]').forEach((b) => b.onclick = async () => {
        await api(`/api/os/routines/${b.dataset.routineRun}/run-now`, { method: 'POST', body: '{}' });
        setTimeout(renderTasks, 600); renderStatus();
      });
      rEl && rEl.querySelectorAll('[data-routine-toggle]').forEach((b) => b.onclick = async () => {
        await api(`/api/os/routines/${b.dataset.routineToggle}/toggle`, { method: 'POST', body: '{}' }); renderStatus();
      });
    } catch { el.textContent = 'Vision OS API offline — restart the Vision server (node server.js).'; }
  }

  function mount() {
    const p = document.createElement('section');
    p.className = 'vm-panel'; p.id = 'vosPanel';
    p.innerHTML = `
    <h2>Vision OS — control plane (desktop • browser • code • agents)</h2>
    <p id="vosStatus">Checking OS surfaces…</p>
    <h3>Give Vision a job (autonomous: plan → act → verify)</h3>
    <form class="vm-task" id="vosTaskForm">
      <input id="vosTitle" placeholder="e.g. Research web crawlers / Crawl https://example.com / Open https://example.com" required style="flex:1;min-width:220px">
      <select id="vosSource"><option value="chat">Chat</option><option value="voice">Voice</option><option value="video">Video steps</option></select>
      <button class="vm-btn">RUN TASK</button>
    </form>
    <textarea id="vosTranscript" placeholder="Video transcript/steps (one step per line) — Vision cannot watch video yet, paste steps and it will plan + gate each one" style="width:100%;min-height:56px;margin-top:8px"></textarea>
    <p>Send/pay/delete/post/buy stops for your approval. Login/2FA/physical stops for you personally. Nothing is faked.</p>
    <div id="vosTasks" style="margin-top:10px"></div>
    <h3>Browser surface — own tabs + bridge</h3>
    <form class="vm-task" id="vosBrowserForm">
      <input id="vosUrl" placeholder="https://example.com" required style="flex:1;min-width:200px">
      <button class="vm-btn">OPEN OWN TAB</button>
      <button type="button" class="vm-btn alt" id="vosCloseTabs">CLOSE MY TABS</button>
      <button type="button" class="vm-btn alt" id="vosBridge">BRIDGE STATUS</button>
    </form>
    <p id="vosBrowserOut"></p>
    <h3>Research surface (public pages, robots respected)</h3>
    <form class="vm-task" id="vosResearchForm">
      <input id="vosQuestion" placeholder="Research question or paste URLs…" required style="flex:1;min-width:220px">
      <button class="vm-btn">RESEARCH</button>
    </form>
    <pre id="vosResearchOut" class="ve-pre"></pre>
    <h3>Routines (autonomous, local tasks only)</h3>
    <div class="vm-grid" id="vosRoutines"></div>
    <h3>Code surface</h3>
    <button class="vm-btn alt" id="vosCodeCheck">RUN CODE CHECK (allowlisted files)</button>
    <pre id="vosCodeOut" class="ve-pre"></pre>`;
    document.body.appendChild(p);

    document.getElementById('vosTaskForm').onsubmit = async (e) => {
      e.preventDefault();
      const source = document.getElementById('vosSource').value;
      const { data } = await api('/api/os/tasks', { method: 'POST', body: JSON.stringify({
        title: document.getElementById('vosTitle').value, source,
        transcript: document.getElementById('vosTranscript').value || undefined }) });
      e.target.reset();
      speak(data.task && data.task.status.startsWith('AWAITING') ? 'Task planned, Anthony. It needs you at a gate.' : 'On it, Anthony.');
      setTimeout(renderTasks, 800); renderTasks();
    };
    document.getElementById('vosBrowserForm').onsubmit = (e) => {
      e.preventDefault();
      let u = document.getElementById('vosUrl').value.trim();
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      const out = document.getElementById('vosBrowserOut');
      out.textContent = window.VisionOS.openTab(u)
        ? `Opened own tab ${u} — Vision tabs open: ${window.VisionOS.ownTabCount()}`
        : 'Popup blocked — allow popups for Vision, then retry.';
    };
    document.getElementById('vosCloseTabs').onclick = () => {
      document.getElementById('vosBrowserOut').textContent = `Closed ${window.VisionOS.closeOwnTabs()} Vision tab(s). Your own tabs were not touched.`;
    };
    document.getElementById('vosBridge').onclick = async () => {
      const out = document.getElementById('vosBrowserOut');
      out.textContent = 'Pinging extension bridge + CDP…';
      const ping = await bridgePing();
      const { data } = await api('/api/os/browser/status');
      out.textContent = `Extension bridge: ${ping.online ? 'ONLINE (' + ping.tabs.length + ' tabs)' : 'offline (no ack — install Anthony extension)'} • ` +
        `CDP/Obscura: ${data.obscuraOnline ? 'ONLINE' : 'offline'} • Playwright: ${data.playwrightInstalled ? 'installed' : 'not installed'} • ` +
        `Setup: ${(data.setupCommands || []).join(' ; ')}`;
    };
    document.getElementById('vosResearchForm').onsubmit = async (e) => {
      e.preventDefault();
      const q = document.getElementById('vosQuestion').value.trim();
      const out = document.getElementById('vosResearchOut');
      out.textContent = 'Researching public sources (robots check first)…';
      const urls = q.match(/https?:\/\/[^\s]+/g) || [];
      const { data } = await api('/api/research', { method: 'POST', body: JSON.stringify({ question: q, urls }) });
      out.textContent = data.ok
        ? `${data.brief}\n\nSources:\n${data.sources.map((s) => '- ' + (s.title || s.url) + ' ' + s.url).join('\n')}\n${data.note}`
        : 'Research blocked: ' + (data.error || 'unknown');
      if (data.ok) speak('Research done, Anthony. Brief is on screen.');
    };
    document.getElementById('vosCodeCheck').onclick = async () => {
      const { data } = await api('/api/os/code/check', { method: 'POST', body: '{}' });
      document.getElementById('vosCodeOut').textContent =
        (data.results || []).map((r) => `${r.ok ? 'OK  ' : 'FAIL'} ${r.file}${r.error ? ' — ' + r.error : ''}`).join('\n');
    };
    renderStatus(); renderTasks();
    setInterval(() => { renderTasks(); }, 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
