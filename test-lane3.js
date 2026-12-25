/* Lane3 Vision OS autonomous tests. Spawns server on :18794, hits live
   public pages (example.com + Wikipedia), exercises gates/routines/browser
   honesty. Run: node test-lane3.js   (exit 1 on any failure) */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const BASE = 'http://127.0.0.1:18794';
const STATE = path.join(require('os').tmpdir(), 'vision-os-test-state.json');
let pass = 0, fail = 0;
const check = (name, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
  cond ? pass++ : fail++;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function call(method, p, body, headers = {}) {
  const r = await fetch(BASE + p, { method, headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, text };
}
async function waitTask(id, want, timeoutMs = 90000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const { json } = await call('GET', `/api/os/tasks/${id}`);
    if (want.includes(json.task.status)) return json.task;
    await sleep(1000);
  }
  const { json } = await call('GET', `/api/os/tasks/${id}`);
  return json.task;
}

(async () => {
  try { fs.unlinkSync(STATE); } catch {}
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname,
    env: { ...process.env, PORT: '18794', VISION_OS_STATE_FILE: STATE }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  srv.stdout.on('data', (d) => log += d); srv.stderr.on('data', (d) => log += d);
  try {
    for (let i = 0; i < 30; i++) { try { const h = await call('GET', '/api/health'); if (h.json?.ok) break; } catch {} await sleep(300); }

    const home = await call('GET', '/');
    check('home loads vision-os-ui.js', home.text.includes('vision-os-ui.js'));
    const os = await call('GET', '/api/os/status');
    check('os/status frame + surfaces', os.json?.ok && /control plane/.test(os.json.frame) &&
      !!os.json.surfaces.desktop && !!os.json.surfaces.browser && !!os.json.surfaces.code && !!os.json.surfaces.agents,
      `desktop native: ${os.json.surfaces.desktop.nativeDesktopControl.slice(0, 40)}...`);
    check('extension bridge honest offline', os.json.surfaces.browser.extensionBridge.online === false);

    // Crawl live public pages
    const ex = await call('GET', '/api/crawl?url=' + encodeURIComponent('https://example.com'));
    check('crawl example.com', ex.json?.ok && ex.json.title === 'Example Domain' && ex.json.chars > 50,
      `${ex.json?.title} chars=${ex.json?.chars} robots=${ex.json?.robots} dns=${ex.json?.dnsCheck}`);
    const wiki = await call('GET', '/api/crawl?url=' + encodeURIComponent('https://en.wikipedia.org/wiki/Web_crawler'));
    check('crawl wikipedia real page', wiki.json?.ok && /Web crawler/.test(wiki.json.title) && wiki.json.headings.length > 2,
      `${wiki.json?.title} chars=${wiki.json?.chars} headings=${wiki.json?.headings?.length}`);
    await sleep(2200);
    const dis = await call('GET', '/api/crawl?url=' + encodeURIComponent('https://en.wikipedia.org/wiki/Special:Search'));
    check('robots disallowed path blocked', dis.status === 403 && /robots/.test(dis.json.error), dis.json?.error);
    const priv = await call('GET', '/api/crawl?url=' + encodeURIComponent('http://127.0.0.1:18794/api/health'));
    check('private host blocked', priv.status === 403, priv.json?.error);
    const cred = await call('GET', '/api/crawl?url=' + encodeURIComponent('https://user:pass@example.com/'));
    check('credentials-in-url refused', cred.status === 400, cred.json?.error);

    // Research endpoint (question -> wikipedia finder -> crawl -> brief)
    const res = await call('POST', '/api/research', { question: 'web crawler' });
    check('research brief with sources', res.json?.ok && res.json.sources.some((s) => !s.error) && res.json.brief.length > 100,
      `finder=${res.json?.finder} sources=${res.json?.sources?.map((s) => s.title || s.error).join(' | ')}`);

    // Autonomous research task end-to-end: plan -> act -> verify
    const t1 = await call('POST', '/api/os/tasks', { title: 'Research web crawlers and how robots.txt works', source: 'chat' });
    check('research task created with plan', t1.status === 201 && t1.json.task.plan.length >= 2,
      t1.json.task.plan.map((s) => s.kind).join('>'));
    const done1 = await waitTask(t1.json.task.id, ['DONE', 'FAILED', 'BLOCKED']);
    check('research task DONE + verified', done1.status === 'DONE' &&
      done1.plan.some((s) => s.kind === 'research' && s.verified) && !!done1.result,
      `status=${done1.status} steps=${done1.plan.map((s) => s.kind + ':' + s.status).join(',')}`);

    // Approval gate: send must stop, approve = honest handoff, nothing sent
    const t2 = await call('POST', '/api/os/tasks', { title: 'Crawl https://example.com and then email the summary to the team' });
    const gated = await waitTask(t2.json.task.id, ['AWAITING_APPROVAL', 'DONE', 'FAILED'], 60000);
    check('approval gate stops send step', gated.status === 'AWAITING_APPROVAL' && gated.waitingOn.gate === 'approval',
      gated.waitingOn?.label);
    const approved = await call('POST', `/api/os/tasks/${t2.json.task.id}/approve`, { by: 'Anthony' });
    const gatedStep = approved.json.task.plan.find((s) => s.kind === 'gated_action');
    check('approved send = honest handoff (not faked)', approved.json.task.status === 'DONE' &&
      gatedStep.evidence.executed === false && /Nothing was sent/.test(gatedStep.evidence.handoff));

    // Body gate: login needs Anthony himself
    const t3 = await call('POST', '/api/os/tasks', { title: 'Log in to the bank site and check balance' });
    const bodyTask = await waitTask(t3.json.task.id, ['AWAITING_BODY', 'DONE', 'FAILED'], 30000);
    check('body gate stops login', bodyTask.status === 'AWAITING_BODY' && bodyTask.waitingOn.gate === 'body');
    const noBody = await call('POST', `/api/os/tasks/${t3.json.task.id}/approve`, { by: 'Anthony' });
    check('body gate refuses approve without bodyDone', noBody.status === 409);

    // Video intake: transcript steps planned + gated, URL step crawled
    const t4 = await call('POST', '/api/os/tasks', { title: 'Do what this video shows', source: 'video',
      transcript: '1. Open https://example.com and read the page\n2. Post the summary to Facebook' });
    const vid = await waitTask(t4.json.task.id, ['AWAITING_APPROVAL', 'DONE', 'FAILED'], 60000);
    check('video steps planned, post gated', vid.plan.length >= 2 && vid.status === 'AWAITING_APPROVAL',
      vid.plan.map((s) => s.kind + ':' + s.gate).join(','));
    const t5 = await call('POST', '/api/os/tasks', { title: 'Watch this video and do it', source: 'video' });
    const vid2 = await waitTask(t5.json.task.id, ['AWAITING_BODY', 'DONE'], 30000);
    check('video without transcript = honest body gate', vid2.status === 'AWAITING_BODY' && /cannot watch/.test(vid2.plan[0].label));

    // Browser surface honesty + guards
    const bs = await call('GET', '/api/os/browser/status');
    check('browser status honest', bs.json?.ok && bs.json.obscuraOnline === false && bs.json.extensionBridge.online === false,
      `playwright=${bs.json.playwrightInstalled}`);
    const tab = await call('POST', '/api/os/browser/tabs', { url: 'https://example.com' });
    check('open tab without CDP = 503 honest + fallback', tab.status === 503 && /OPEN TAB/.test(tab.json.fallback), tab.json?.error);
    const ssrf = await call('GET', '/api/browser/status?cdpUrl=' + encodeURIComponent('http://169.254.169.254:9222'));
    check('non-loopback cdpUrl refused (SSRF)', ssrf.status === 403, ssrf.json?.error);
    const xorigin = await call('POST', '/api/os/tasks', { title: 'Research x' }, { Origin: 'https://evil.example' });
    check('cross-origin OS control refused', xorigin.status === 403, xorigin.json?.error);
    const hb = await call('POST', '/api/os/browser/bridge/heartbeat', { agent: 'test-extension', tabs: [{ url: 'https://example.com' }] },
      { Origin: 'chrome-extension://test' });
    const bs2 = await call('GET', '/api/os/browser/status');
    check('extension heartbeat seats bridge', hb.json?.ok && bs2.json.extensionBridge.online === true && bs2.json.extensionBridge.tabs.length === 1);

    // Routines + code surface
    const routines = await call('GET', '/api/os/routines');
    check('routines listed with nextRun', routines.json.routines.length >= 4 && routines.json.routines.every((r) => r.nextRun),
      routines.json.routines.map((r) => r.id + ':' + (r.enabled ? 'on' : 'off')).join(','));
    const runNow = await call('POST', '/api/os/routines/os-self-check/run-now', {});
    const selfTask = await waitTask(runNow.json.task.id, ['DONE', 'FAILED'], 30000);
    check('routine run-now executes self-check task', selfTask.status === 'DONE' &&
      selfTask.plan.some((s) => s.kind === 'self_check' && s.verified));
    const code = await call('POST', '/api/os/code/check', {});
    check('code check allowlist all OK', code.json?.ok && code.json.results.length >= 6,
      code.json.results.map((r) => r.file + ':' + r.ok).join(','));

    // Existing surfaces unbroken (model untouched)
    const eco = await call('GET', '/api/ecosystem/status');
    check('ecosystem status still 200', eco.json?.ok && eco.json.team.length === 7);
    const mn = await call('GET', '/api/muse-network/status');
    check('muse-network lane routes preserved', mn.json?.connector === 'muse-network' && mn.json.connected === false);
    const mm = await call('GET', '/api/my-model');
    check('my-model status unchanged shape', mm.json?.ok && Array.isArray(mm.json.slots));
  } finally {
    srv.kill();
    try { fs.unlinkSync(STATE); } catch {}
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
