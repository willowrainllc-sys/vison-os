// Vision OFFLINE WORKERS — Anthony 2026-12-26 21:52 CST.
// "wire to are servers so we have offline workers and chat agents and more
// with bad ass skills we use them to the fullest"
// Towers registry + skills roster + dispatch queue. Ours names frontend only.
// No spend: hourly/paid lanes hard-refused. Money/secrets = Anthony tap.
// In-memory queue durable:false until DB seat. Owner-gated, merged
// /api/status?workers=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const queue = []; const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: String(detail || '').slice(0, 220), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

/* ---------- TOWERS: our servers, honest seat state ---------- */
const TOWERS = [
  { id: 'gen-x', name: 'Gen-X Tower (Lenovo)', kind: 'own-host', ram_gb: 16, gpu: 'CPU only (last-known)',
    role: 'Offline chat + workers, 9B exact model', cost: '$0 own hardware',
    seat: 'tunnel funnel + local API install owed', env: ['OWN_OLLAMA_BASE_URL', 'OWN_GATEWAY_TOKEN', 'VISION_LOCAL_BASE_URL', 'VISION_LOCAL_API_KEY'],
    max_concurrent: 1, install: 'INSTALL-LENOVO.ps1' },
  { id: 'aws', name: 'AWS Tower', kind: 'cloud-credits', ram_gb: 2, gpu: 'none',
    role: 'Always-on light workers, memory engine, queues', cost: 'credits to ~2027-04-21, stop before exhaust',
    seat: 'verify running + SSH/Docker/tailnet owed', env: ['VISION_TOWER_AWS_URL', 'VISION_TOWER_TOKEN'],
    max_concurrent: 2, install: 'install-tower.sh' },
  { id: 'selena-vm', name: 'Selena VM', kind: 'control', ram_gb: 7.8, gpu: 'none',
    role: 'Control plane, dispatch, receipts, hourly self-test', cost: '$0 included',
    seat: 'wired (this system)', env: [], max_concurrent: 2, install: 'none — control only, RAM guard 1-2 heavy lanes' },
  { id: 'kaggle', name: 'Batch GPU Lane', kind: 'batch', ram_gb: 30, gpu: '2xT4 16GB session',
    role: 'Studio renders, training batches, video queue', cost: '$0 free quota ~30 GPU-h/week',
    seat: 'gateway seat owed', env: ['VISION_BATCH_GPU_URL', 'VISION_BATCH_GPU_TOKEN'],
    max_concurrent: 1, install: 'batch notebook gateway (seat owed)' },
  { id: 'oracle', name: 'Oracle Tower', kind: 'cloud', ram_gb: 0, gpu: 'none',
    role: 'Future worker', cost: '$0 only', seat: 'BLOCKED no VM seated', env: [], max_concurrent: 0, install: 'blocked' },
  { id: 'azure', name: 'Azure Tower', kind: 'cloud', ram_gb: 0, gpu: 'none',
    role: 'Future worker', cost: '$0 only', seat: 'BLOCKED quota 0', env: [], max_concurrent: 0, install: 'blocked' },
  { id: 'google', name: 'Google Tower', kind: 'cloud', ram_gb: 0, gpu: 'none',
    role: 'Future worker', cost: '$0 only', seat: 'BLOCKED billing suspended', env: [], max_concurrent: 0, install: 'blocked' }
];

/* ---------- SKILLS ROSTER: offline workers + chat agents ---------- */
const WORKERS = [
  { id: 'visio-chat', name: 'Visio Chat', face: 'orb', tower: 'gen-x', model: 'visio-9b-exact',
    skills: ['chat', 'talk', 'answer', 'explain', 'write', 'summarize'], gate: 'AUTO' },
  { id: 'forge-code', name: 'Forge', face: 'forge', tower: 'gen-x', model: 'visio-code-4b',
    skills: ['code', 'bug', 'fix', 'deploy', 'repo', 'script', 'build app'], gate: 'AUTO' },
  { id: 'memory-worker', name: 'Vision Memory Engine', face: 'memory', tower: 'aws', model: 'visio-9b-exact',
    skills: ['memory', 'remember', 'recall', 'index', 'briefing', 'search notes', 'brain'], gate: 'AUTO' },
  { id: 'task-worker', name: 'Visio Task Computer', face: 'taskcomputer', tower: 'selena-vm', model: 'free-router',
    skills: ['research', 'slides', 'website', 'design', 'report', 'automation', 'deck'], gate: 'AUTO' },
  { id: 'pilot-worker', name: 'Visio Pilot', face: 'pilot', tower: 'gen-x', model: 'visio-vision-4b',
    skills: ['click', 'browser task', 'computer', 'ssh', 'machine', 'form', 'type'], gate: 'AUTO' },
  { id: 'studio-worker', name: 'Studio Engine', face: 'studio', tower: 'kaggle', model: 'batch-gpu',
    skills: ['image', 'video', 'generate', 'render', 'poster', 'edit photo', 'studio'], gate: 'AUTO' },
  { id: 'ledger-worker', name: 'Ledger', face: 'ledger', tower: 'selena-vm', model: 'free-router',
    skills: ['trade', 'chart', 'stock', 'crypto', 'price', 'portfolio', 'market'], gate: 'PAPER_ONLY' },
  { id: 'sniper-worker', name: 'Ledger Sniper', face: 'sniper', tower: 'selena-vm', model: 'free-router',
    skills: ['memecoin', 'snipe', 'rug', 'pump', 'coin scan', 'token'], gate: 'PAPER_ONLY' },
  { id: 'scope-worker', name: 'Visio Scope Guard', face: 'scopeguard', tower: 'selena-vm', model: 'free-router',
    skills: ['permission', 'scope', 'guard', 'approve', 'safety', 'refuse'], gate: 'AUTO' },
  { id: 'omni-worker', name: 'Visio Omnipresent', face: 'omnipresent', tower: 'gen-x', model: 'visio-9b-exact',
    skills: ['voice', 'phone', 'pc', 'watch', 'sentinel', 'everywhere', 'pilot'], gate: 'AUTO' },
  { id: 'offline-worker', name: 'Visio Offline Engine', face: 'offline', tower: 'gen-x', model: 'visio-9b-exact',
    skills: ['offline', 'local model', 'private', 'tower model', 'on device'], gate: 'AUTO' },
  { id: 'team-worker', name: 'Selena', face: 'selena', tower: 'selena-vm', model: 'free-router',
    skills: ['team', 'coordinate', 'status report', 'lanes', 'selena'], gate: 'AUTO' }
];

const MONEY = /\b(buy|sell|pay|send money|transfer|withdraw|sign|seed|password|secret|private key)\b/i;
const HOURLY = /\b(hourly|brev|rent gpu|paid gpu|upgrade plan|raise plan)\b/i;

function towerLoad(towerId) {
  return queue.filter(q => q.tower === towerId && q.state === 'QUEUED_OFFLINE').length;
}
function assign(order) {
  const t = String(order || '').toLowerCase();
  if (HOURLY.test(t)) return { refused: true, why: 'hourly/paid lanes hard-refused — $0 own towers + free lanes only, Anthony money approval required' };
  const hits = WORKERS.filter(w => w.skills.some(k => t.includes(k)));
  const picked = hits.length ? hits.slice(0, 3) : [WORKERS[0]];
  const gate = MONEY.test(t) ? 'ANTHONY_TAP' : (picked.some(w => w.gate === 'PAPER_ONLY') ? 'PAPER_ONLY' : 'AUTO');
  return { picked, gate };
}
function dispatch(order) {
  const a = assign(order);
  if (a.refused) { receipt('dispatch_refused', a.why); return { ok: false, refused: true, why: a.why, spent: 0 }; }
  const jobs = a.picked.map(w => {
    const tower = TOWERS.find(x => x.id === w.tower);
    const load = towerLoad(w.tower);
    const seatOwed = /owed|BLOCKED/.test(tower.seat);
    const job = { id: rid('job'), at: new Date().toISOString(), order: String(order || '').slice(0, 240),
      worker: w.id, worker_name: w.name, face: w.face, tower: w.tower, tower_name: tower.name,
      model: w.model, gate: a.gate,
      state: a.gate === 'ANTHONY_TAP' ? 'HELD_FOR_ANTHONY_TAP' : 'QUEUED_OFFLINE',
      seat: seatOwed ? 'SEAT_OWED_QUEUE_HONEST' : 'SEATED',
      tower_load: load, tower_max_concurrent: tower.max_concurrent,
      ram_guard: load >= tower.max_concurrent ? 'queued behind RAM guard, runs in turn' : 'slot open',
      cost: '$0', durable: false };
    queue.unshift(job); return job;
  });
  if (queue.length > 120) queue.length = 120;
  const r = receipt('dispatch', jobs.map(j => j.worker_name + '@' + j.tower).join(' + ') + ' gate=' + a.gate);
  return { ok: true, jobs, gate: a.gate, receipt: r, spent: 0,
    note: 'Offline workers queue on our towers; seat-owed towers hold jobs honest, never faked done. Money/secrets Anthony tap.' };
}
function installPlan() {
  return TOWERS.map(t => ({ tower: t.id, name: t.name, seat: t.seat, install: t.install,
    env_names_only: t.env, cost: t.cost, max_concurrent: t.max_concurrent,
    steps: t.id === 'gen-x'
      ? ['1. Lenovo on + tailnet connected + local model tray running',
         '2. Run INSTALL-LENOVO.ps1 (installs local API + gateway, prompts for token, never prints it)',
         '3. Seat env names in Vercel x4 secure (values never chat): ' + t.env.join(', '),
         '4. Verify health: /api/status?workers=1&action=health + offline chat test',
         '5. Batched deploy, Anthony retest Hey Visio date/time + offline chat']
      : t.id === 'aws'
      ? ['1. Verify tower running (credits guard: stop before ~2027-04-21 exhaust)',
         '2. SSH in, run install-tower.sh (Docker + memory engine + worker queue)',
         '3. Join tailnet, seat env names secure: ' + t.env.join(', '),
         '4. Verify worker heartbeat receipt in Vision Towers']
      : t.id === 'kaggle'
      ? ['1. Batch notebook gateway seat (free quota only)', '2. Seat env names secure: ' + t.env.join(', '),
         '3. Studio queue drains in batch, receipts per render']
      : ['Blocked/seated as labeled — no spend, no hourly, Anthony money call to change'] }));
}
function health() {
  const seated = TOWERS.filter(t => !/owed|BLOCKED/.test(t.seat)).length;
  return { ok: true, offline_workers: true, towers: TOWERS.length, towers_seated: seated,
    towers_seat_owed: TOWERS.length - seated, workers: WORKERS.length,
    skills: WORKERS.reduce((n, w) => n + w.skills.length, 0),
    queued: queue.filter(q => q.state === 'QUEUED_OFFLINE').length,
    held: queue.filter(q => q.state === 'HELD_FOR_ANTHONY_TAP').length,
    env_seated: { own_host: !!(process.env.OWN_OLLAMA_BASE_URL && process.env.OWN_GATEWAY_TOKEN),
      local_api: !!process.env.VISION_LOCAL_BASE_URL, aws_tower: !!process.env.VISION_TOWER_AWS_URL,
      batch_gpu: !!process.env.VISION_BATCH_GPU_URL },
    spend_guard: '$0 — hourly/paid hard-refused, paid lanes spend-ack gated',
    durable: false, note: 'Ours names frontend; attribution backend/legal only' };
}
function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'towers') return res.status(200).json({ ok: true, towers: TOWERS.map(t => ({ ...t, load: towerLoad(t.id) })) });
  if (action === 'roster') return res.status(200).json({ ok: true, workers: WORKERS, count: WORKERS.length });
  if (action === 'install') return res.status(200).json({ ok: true, plan: installPlan() });
  if (action === 'dispatch') {
    const order = u.searchParams.get('order') || '';
    if (!order) return res.status(400).json({ ok: false, error: 'order required' });
    return res.status(200).json(dispatch(order));
  }
  if (action === 'queue') return res.status(200).json({ ok: true, queue: queue.slice(0, 40), durable: false });
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 20) });
  return res.status(400).json({ ok: false, error: 'unknown action' });
}
module.exports = { handler, health, dispatch, assign, installPlan, TOWERS, WORKERS };
