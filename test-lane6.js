'use strict';
/* Lane 6 proof: desktop creates task -> phone approves -> OS starts ->
   complete -> receipt fetched -> activity + transcript contain proof.
   Run: node test-lane6.js  (spawns integrated server.js on :8796, phone routes /api/phone/*) */
const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path');
const BASE = 'http://127.0.0.1:8796';
const proof = { at: new Date().toISOString(), steps: [] };
let failures = 0;
const check = (name, cond, extra) => { proof.steps.push({ name, ok: !!cond, extra: extra || null }); console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if (!cond) failures++; };
const j = async (p, opts) => { const r = await fetch(BASE + p, { headers: { 'Content-Type': 'application/json' }, ...opts }); return { status: r.status, body: await r.json() }; };
const post = (p, body) => j(p, { method: 'POST', body: JSON.stringify(body || {}) });

(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, 'server.js')], { cwd: __dirname, env: { ...process.env, PORT: '8796' }, stdio: 'pipe' });
  try {
    for (let i = 0; i < 50; i++) { try { if ((await j('/api/phone/state')).body.ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }

    const phone = await (await fetch(BASE + '/phone')).text();
    check('phone page serves orb+controls', phone.includes('id="orb"') && phone.includes('Call Vision') && phone.includes('id="receiptCard"'));

    // SSE hello carries shared state
    const sse = await new Promise((resolve) => {
      fetch(BASE + '/api/phone/events').then(async (r) => {
        const reader = r.body.getReader(); const { value } = await reader.read();
        reader.cancel(); resolve(new TextDecoder().decode(value));
      }).catch(() => resolve(''));
    });
    check('SSE hello with state', sse.includes('event: hello') && sse.includes('VISION-PHONE-1'));

    // Desktop queues pipeline task (video flow: agents/browser/code/docker)
    const created = await post('/api/phone/tasks', { title: 'Docker build + deploy check', lane: 'docker', source: 'desktop', detail: 'Pipeline running on desktop' });
    check('create task 201 awaiting-approval', created.status === 201 && created.body.task.status === 'awaiting-approval', created.body.task && created.body.task.id);
    const tid = created.body.task.id;

    const noReceipt = await j('/api/phone/tasks/' + tid + '/receipt');
    check('receipt 404 before done (honest)', noReceipt.status === 404);

    const approved = await post('/api/phone/tasks/' + tid + '/approve', { source: 'phone' });
    check('phone approve -> queued', approved.body.task.status === 'queued');
    const started = await post('/api/phone/tasks/' + tid + '/start', { source: 'desktop' });
    check('OS start -> running', started.body.task.status === 'running');

    await post('/api/phone/transcript', { role: 'anthony', text: 'Hello Vision, is the docker build done?', source: 'phone' });

    const done = await post('/api/phone/tasks/' + tid + '/complete', { source: 'desktop', result: 'Build successful, app deployed to localhost:3000, all checks green' });
    check('complete -> done + receipt', done.body.task.status === 'done' && !!done.body.receipt, done.body.receipt && done.body.receipt.id);
    check('receipt spoken text', /Task complete, Anthony/.test(done.body.receipt.spokenText), done.body.receipt.spokenText);
    check('receipt checklist all ok', done.body.receipt.checklist.every((c) => c.ok));

    const fetched = await j('/api/phone/tasks/' + tid + '/receipt');
    check('fetch receipt by task id', fetched.status === 200 && fetched.body.receipt.id === done.body.receipt.id);

    const again = await post('/api/phone/tasks/' + tid + '/complete', {});
    check('double-complete 409', again.status === 409);

    const state = (await j('/api/phone/state')).body;
    check('state: docker lane done', state.pipeline.find((p) => p.lane === 'docker').status === 'done');
    check('activity log has completion', state.activity.some((a) => a.kind === 'task.completed' && a.taskId === tid));
    check('transcript shared', state.transcript.some((l) => l.role === 'anthony' && /Hello Vision/.test(l.text)));
    proof.receipt = done.body.receipt; proof.stateSummary = { pipeline: state.pipeline, tasks: state.tasks.length, activity: state.activity.length };

    // Deny path
    const c2 = await post('/api/phone/tasks', { title: 'Browser scrape example.com', lane: 'browser', source: 'phone' });
    const denied = await post('/api/phone/tasks/' + c2.body.task.id + '/deny', { source: 'phone', reason: 'Not now' });
    check('deny path', denied.body.task.status === 'denied');
  } catch (e) { failures++; console.log('FAIL exception ' + (e && e.stack || e)); } finally {
    srv.kill();
    /* integrated: proof printed, not written into repo */
    console.log(failures ? failures + ' FAILURES' : 'ALL PASS');
    process.exit(failures ? 1 : 0);
  }
})();
