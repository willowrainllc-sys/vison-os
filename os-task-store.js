'use strict';
/* Vision OS task store (Lane 6, 2026-12-25) — additive, zero-dep.
   Vision is the OS layer (desktop/browser/code/agents/docker pipeline);
   desktop and phone are terminals into THIS one server-side store, so both
   see the same session state. In-memory by design: state resets on server
   restart (honest label in UI/report), no secrets, model untouched.
   Mount in existing server.js:  const osTasks = require('./os-task-store');
   then inside request handler:  if (await osTasks.handle(req,res,reqUrl)) return;
   Standalone test server: lane6-server.js */
const crypto = require('crypto');

const LANES = ['agents', 'browser', 'code', 'docker', 'desktop'];
/* Approval policy - Tony's Dec 25, 2026 order, applied Dec 30, 2026 on his
   "Handle it": routine tasks AUTO-APPROVE by default. Owner approval is
   reserved for body-gate classes only: payments, legal signatures,
   gov-ID/selfie steps, secrets entry, seed phrases. A creator may also flag
   a task explicitly (requiresApproval / bodyGate / gate:'owner'). */
const BODY_GATE_RE = /\b(pay|payment|charge|checkout|purchase|refund|sign|signature|contract|legal|agreement|government id|gov id|id verification|selfie|kyc|seed phrase|private key|mnemonic|secret|password|credential|api key)\b/i;
function isBodyGate(body) {
  if (body.requiresApproval === true || body.bodyGate === true || body.gate === 'owner') return true;
  return BODY_GATE_RE.test(String(body.title || '') + ' ' + String(body.detail || ''));
}
const tasks = new Map();       // id -> task
const receipts = new Map();    // taskId -> receipt
const activity = [];           // newest last, capped
const transcript = [];         // shared call transcript, capped
const sseClients = new Set();
let seq = 0;

const now = () => new Date().toISOString();
const id = (p) => p + '-' + Date.now().toString(36) + '-' + (++seq).toString(36) + crypto.randomBytes(2).toString('hex');
const clean = (v, n) => String(v == null ? '' : v).slice(0, n).trim();

function emit(type, data) {
  const payload = 'event: ' + type + '\ndata: ' + JSON.stringify({ type, at: now(), ...data }) + '\n\n';
  for (const res of sseClients) { try { res.write(payload); } catch { sseClients.delete(res); } }
}
function log(kind, text, taskId) {
  const entry = { id: id('act'), at: now(), kind, text: clean(text, 300), taskId: taskId || null };
  activity.push(entry); if (activity.length > 200) activity.shift();
  emit('activity', { entry });
  return entry;
}
function publicTask(t) { return { ...t }; }
function pipeline() {
  return LANES.map((lane) => {
    const list = [...tasks.values()].filter((t) => t.lane === lane);
    const running = list.filter((t) => t.status === 'running').length;
    const waiting = list.filter((t) => t.status === 'awaiting-approval' || t.status === 'queued').length;
    const done = list.filter((t) => t.status === 'done').length;
    return { lane, status: running ? 'running' : waiting ? 'waiting' : done ? 'done' : 'idle', running, waiting, done };
  });
}
function state() {
  return {
    ok: true, service: 'VISION-PHONE-1', name: 'Vision', nickname: 'Visio',
    wakePhrases: ['Hello Vision', 'Hello Visio'],
    store: 'server in-memory (resets on restart); desktop+phone share this state via SSE + poll',
    pipeline: pipeline(),
    tasks: [...tasks.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(publicTask),
    receipts: [...receipts.values()].sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
    activity: activity.slice(-50), transcript: transcript.slice(-50),
  };
}

function createTask(body) {
  const title = clean(body.title, 160);
  if (!title) return { status: 400, json: { ok: false, error: 'title required' } };
  const lane = LANES.includes(body.lane) ? body.lane : 'agents';
  const needsApproval = isBodyGate(body); // Dec 30, 2026 policy: routine auto-approves; body-gate classes wait for the owner
  const t = {
    id: id('task'), title, lane, detail: clean(body.detail, 500),
    source: body.source === 'phone' ? 'phone' : 'desktop',
    gate: needsApproval ? 'body-gate' : 'routine',
    status: needsApproval ? 'awaiting-approval' : 'queued',
    history: needsApproval
      ? [{ action: 'created', at: now(), from: body.source === 'phone' ? 'phone' : 'desktop' }]
      : [{ action: 'created', at: now(), from: body.source === 'phone' ? 'phone' : 'desktop' },
         { action: 'approve', at: now(), from: 'auto-policy' }],
    createdAt: now(), updatedAt: now(), startedAt: null, completedAt: null, result: null,
  };
  if (tasks.size >= 500) return { status: 429, json: { ok: false, error: 'task store full (500) - complete/deny tasks first' } };
  tasks.set(t.id, t);
  log('task.created', 'Task ' + t.status + ' [' + lane + '] ' + title + ' (from ' + t.source + ')', t.id);
  emit('task.created', { task: publicTask(t) });
  return { status: 201, json: { ok: true, task: publicTask(t) } };
}

function transition(taskId, action, body) {
  const t = tasks.get(taskId);
  if (!t) return { status: 404, json: { ok: false, error: 'task not found' } };
  const from = clean(body && body.source, 20) || 'desktop';
  if (action === 'approve') {
    if (t.status !== 'awaiting-approval') return { status: 409, json: { ok: false, error: 'not awaiting approval (status=' + t.status + ')' } };
    t.status = 'queued';
  } else if (action === 'deny') {
    if (['done', 'denied'].includes(t.status)) return { status: 409, json: { ok: false, error: 'already ' + t.status } };
    t.status = 'denied'; t.result = clean(body && body.reason, 300) || 'Denied by Anthony';
  } else if (action === 'start') {
    if (t.status !== 'queued') return { status: 409, json: { ok: false, error: 'cannot start from ' + t.status + ' (approve first)' } };
    t.status = 'running'; t.startedAt = now();
  } else if (action === 'complete') {
    if (t.status !== 'running') return { status: 409, json: { ok: false, error: 'cannot complete from ' + t.status + ' (approve + start first)' } };
    if (!t.startedAt) t.startedAt = t.createdAt;
    t.status = 'done'; t.completedAt = now();
    t.result = clean(body && body.result, 500) || 'Completed by Vision OS pipeline';
    const durationMs = Math.max(0, Date.parse(t.completedAt) - Date.parse(t.startedAt));
    const spokenText = clean(body && body.spoken, 300) ||
      ('Task complete, Anthony. ' + t.title + ' is done on the ' + t.lane + ' lane. ' + t.result);
    const entry = log('task.completed', '✓ Done [' + t.lane + '] ' + t.title + ' — ' + t.result, t.id);
    const receipt = {
      id: id('rcpt'), taskId: t.id, title: t.title, lane: t.lane, status: 'done',
      createdAt: t.createdAt, startedAt: t.startedAt, completedAt: t.completedAt, durationMs,
      result: t.result, spokenText, activityId: entry.id, source: t.source, completedFrom: from,
      checklist: [
        { step: 'Task received by Vision OS', ok: true },
        { step: 'Approved (owner or auto-policy)', ok: (t.history || []).some((h) => h.action === 'approve') },
        { step: 'Pipeline lane: ' + t.lane, ok: true },
        { step: 'Result recorded', ok: true },
        { step: 'Receipt sent to phone + activity log', ok: true },
      ],
    };
    receipts.set(t.id, receipt);
    t.updatedAt = now();
    emit('task.completed', { task: publicTask(t), receipt });
    return { status: 200, json: { ok: true, task: publicTask(t), receipt } };
  } else return { status: 400, json: { ok: false, error: 'unknown action' } };
  (t.history = t.history || []).push({ action, at: now(), from });
  t.updatedAt = now();
  log('task.' + action, 'Task ' + action + ' [' + t.lane + '] ' + t.title + ' (via ' + from + ')', t.id);
  emit('task.updated', { task: publicTask(t) });
  return { status: 200, json: { ok: true, task: publicTask(t) } };
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Vary': 'Origin', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' });
  res.end(JSON.stringify(obj));
}
function readJson(req) {
  return new Promise((resolve) => {
    let d = ''; req.on('data', (c) => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}

/* Returns true if handled. reqUrl is a URL object. */
async function handle(req, res, reqUrl) {
  const p = reqUrl.pathname;
  if (!p.startsWith('/api/phone/')) return false;
  // Cross-origin drive-by guard: mutating phone/OS control only from Vision's own origin (localhost/tailscale page).
  if (req.method !== 'GET' && req.method !== 'OPTIONS') {
    const origin = String(req.headers.origin || '');
    if (origin) { try { const o = new URL(origin); const host = String(req.headers.host || '');
      if (o.host !== host) { sendJson(res, 403, { ok: false, error: 'Cross-origin phone control refused. Open Vision on this computer/phone.' }); return true; }
    } catch { sendJson(res, 403, { ok: false, error: 'Bad origin refused.' }); return true; } }
  }
  if (req.method === 'OPTIONS') { sendJson(res, 204, {}); return true; }
  if (p === '/api/phone/state' && req.method === 'GET') { sendJson(res, 200, state()); return true; }
  if (p === '/api/phone/tasks' && req.method === 'GET') { sendJson(res, 200, { ok: true, tasks: state().tasks }); return true; }
  if (p === '/api/phone/tasks' && req.method === 'POST') { const r = createTask(await readJson(req)); sendJson(res, r.status, r.json); return true; }
  if (p === '/api/phone/activity' && req.method === 'GET') { sendJson(res, 200, { ok: true, activity: activity.slice(-100) }); return true; }
  if (p === '/api/phone/transcript' && req.method === 'GET') { sendJson(res, 200, { ok: true, transcript: transcript.slice(-100) }); return true; }
  if (p === '/api/phone/transcript' && req.method === 'POST') {
    const b = await readJson(req);
    const role = ['anthony', 'vision', 'system'].includes(b.role) ? b.role : 'system';
    const text = clean(b.text, 500);
    if (!text) { sendJson(res, 400, { ok: false, error: 'text required' }); return true; }
    const line = { id: id('line'), at: now(), role, text, source: b.source === 'desktop' ? 'desktop' : 'phone' };
    transcript.push(line); if (transcript.length > 200) transcript.shift();
    emit('transcript', { line });
    sendJson(res, 201, { ok: true, line }); return true;
  }
  if (p === '/api/phone/events' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': (req.headers.origin && (()=>{try{return new URL(req.headers.origin).host===String(req.headers.host||'')}catch{return false}})() ? req.headers.origin : 'null') });
    res.write('event: hello\ndata: ' + JSON.stringify({ type: 'hello', at: now(), state: state() }) + '\n\n');
    if (sseClients.size >= 50) { res.writeHead(429); res.end('too many event clients'); return true; }
    sseClients.add(res);
    const beat = setInterval(() => { try { res.write(': ping\n\n'); } catch { clearInterval(beat); } }, 25000);
    req.on('close', () => { clearInterval(beat); sseClients.delete(res); });
    return true;
  }
  const m = p.match(/^\/api\/phone\/tasks\/([^/]+)(?:\/(approve|deny|start|complete|receipt))?$/);
  if (m) {
    const [, taskId, action] = m;
    if (!action && req.method === 'GET') {
      const t = tasks.get(taskId);
      sendJson(res, t ? 200 : 404, t ? { ok: true, task: publicTask(t), receipt: receipts.get(taskId) || null } : { ok: false, error: 'task not found' });
      return true;
    }
    if (action === 'receipt' && req.method === 'GET') {
      const r = receipts.get(taskId);
      sendJson(res, r ? 200 : 404, r ? { ok: true, receipt: r } : { ok: false, error: 'no receipt yet (task not done)' });
      return true;
    }
    if (action && action !== 'receipt' && req.method === 'POST') {
      const r = transition(taskId, action, await readJson(req));
      sendJson(res, r.status, r.json); return true;
    }
  }
  sendJson(res, 404, { ok: false, error: 'unknown /api/phone route' });
  return true;
}

module.exports = { handle, state, createTask, transition, LANES, isBodyGate, BODY_GATE_RE, _reset() { tasks.clear(); receipts.clear(); activity.length = 0; transcript.length = 0; } };
