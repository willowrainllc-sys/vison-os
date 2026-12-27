// Vision MINER — Anthony 2026-12-26 21:55 CST fork "vision trading".
// Architecture inspected from AmethystMiner (MIT, Copyright 2026 Yassin,
// github.com/C-Yassin/AmethystMiner @ f911404) wrapping XMRig (GPL-3.0).
// No code/binaries copied. Ours name frontend only: "Vision Miner".
//
// HARD RULES (Anthony + safety):
// - OFF by default. Never hidden, never background-without-consent.
// - OWN towers only, explicit Anthony consent record + Anthony tap to START.
// - No mining on other people's machines, no cloud-credit/free-quota abuse,
//   no shared/control VM. Those towers are REFUSED in code, not just labeled.
// - Wallet = public receive address only, seated via env, never seed/key.
// - 1% dev/donate fee disclosed (upstream wrapper + engine default).
// - MSR/root driver mods refused by default. Bundled exe/driver not used:
//   install official signed release or build from source, verify checksum.
// Owner-gated, merged /api/status?miner=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = []; const consents = new Map();
let state = { mining: false, tower: null, since: null, consent_id: null };
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: String(detail || '').slice(0, 220), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

const TOWERS = [
  { id: 'gen-x', name: 'Gen-X Tower (Lenovo)', own: true, eligible: true,
    seat: 'miner install + wallet env + Anthony consent owed',
    note: 'Own hardware, $0 but electricity + heat/wear are real costs' },
  { id: 'selena-vm', name: 'Selena VM', own: false, eligible: false,
    seat: 'REFUSED', note: 'Shared/control host, RAM-guarded — never mine here' },
  { id: 'aws', name: 'AWS Tower', own: false, eligible: false,
    seat: 'REFUSED', note: 'Cloud credits — mining burns credits, provider terms risk' },
  { id: 'kaggle', name: 'Batch GPU Lane', own: false, eligible: false,
    seat: 'REFUSED', note: 'Free quota is for renders/training, not mining' },
  { id: 'oracle', name: 'Oracle Tower', own: false, eligible: false, seat: 'REFUSED', note: 'Blocked, no VM seated' },
  { id: 'azure', name: 'Azure Tower', own: false, eligible: false, seat: 'REFUSED', note: 'Blocked, quota 0' },
  { id: 'google', name: 'Google Tower', own: false, eligible: false, seat: 'REFUSED', note: 'Blocked, billing suspended' }
];

const FEATURES = [
  { id: 'consent', name: 'Explicit consent + Anthony tap start', wired: true },
  { id: 'own-only', name: 'Own towers only, others refused in code', wired: true },
  { id: 'idle', name: 'Idle-only mining, pause on activity', wired: true },
  { id: 'schedule', name: 'Time schedule window', wired: true },
  { id: 'threads', name: 'Thread cap, leave cores free, idle priority', wired: true },
  { id: 'fee', name: '1% dev/donate fee disclosed', wired: true },
  { id: 'wallet', name: 'Wallet receive address seat (env)', wired: false, seat: 'VISION_XMR_WALLET env owed' },
  { id: 'install', name: 'Engine install on Gen-X (signed/source, checksum)', wired: false, seat: 'Anthony Lenovo install owed' },
  { id: 'stats', name: 'Hashrate / pool balance / earnings estimate', wired: false, seat: 'after install + pool seat' },
  { id: 'msr', name: 'MSR/root hardware mod', wired: false, seat: 'REFUSED by default, separate Anthony call' }
];

function walletSeated() { return !!(process.env.VISION_XMR_WALLET || '').trim(); }
function pool() { return (process.env.VISION_XMR_POOL || 'pool.supportxmr.com:3333').trim(); }

function configFor(towerId, opts) {
  const o = opts || {};
  const cores = Math.max(2, Math.min(64, Number(o.cores) || 8));
  const threads = Math.max(1, Math.min(cores - 2, Number(o.threads) || Math.max(1, cores - 2)));
  return {
    tower: towerId, algo: 'rx/0', pool: pool(),
    wallet: walletSeated() ? 'seated (env, not shown)' : 'SEAT OWED — VISION_XMR_WALLET',
    worker: 'vision-' + towerId,
    threads, cores, leave_free: cores - threads, priority: 0,
    idle_only: o.idle_only !== false, idle_minutes: Math.max(1, Math.min(60, Number(o.idle_minutes) || 10)),
    schedule: o.schedule || null,
    donate_level_percent: 1, fee_disclosed: true,
    msr: false, huge_pages: false, background_hidden: false,
    start_requires: 'Anthony consent record + Anthony tap'
  };
}

function consent(towerId, body) {
  const t = TOWERS.find(x => x.id === towerId);
  if (!t) return { ok: false, error: 'unknown tower' };
  if (!t.eligible) { receipt('miner-refused', towerId + ' not own/eligible'); return { ok: false, error: 'REFUSED: own towers only — ' + t.note }; }
  if (!body || body.i_own_this_tower !== true || body.consent !== true)
    return { ok: false, error: 'explicit consent required: i_own_this_tower + consent' };
  const c = { id: rid('consent'), tower: towerId, at: new Date().toISOString(),
    idle_only: body.idle_only !== false, config: configFor(towerId, body) };
  consents.set(c.id, c); receipt('miner-consent', towerId + ' ' + c.id);
  return { ok: true, consent: c };
}

function start(consentId) {
  const c = consents.get(consentId);
  if (!c) return { ok: false, error: 'no consent record — mining stays OFF' };
  if (!walletSeated()) return { ok: false, error: 'SEAT OWED: VISION_XMR_WALLET env — mining stays OFF', consent_id: c.id };
  if (!process.env.VISION_MINER_INSTALLED) return { ok: false, error: 'SEAT OWED: engine install on Gen-X + VISION_MINER_INSTALLED — mining stays OFF', consent_id: c.id };
  state = { mining: true, tower: c.tower, since: new Date().toISOString(), consent_id: c.id };
  receipt('miner-start', c.tower);
  return { ok: true, state, config: c.config };
}
function stop() {
  const was = state.mining; state = { mining: false, tower: null, since: null, consent_id: null };
  receipt('miner-stop', was ? 'stopped' : 'already off');
  return { ok: true, state, was_mining: was };
}

function health() {
  return { ok: true, kind: 'vision_miner', name: 'Vision Miner', state,
    wallet_seated: walletSeated(), pool: pool(),
    features_wired: FEATURES.filter(f => f.wired).length, features_total: FEATURES.length,
    towers_eligible: TOWERS.filter(t => t.eligible).map(t => t.id),
    fee: '1% dev/donate disclosed', durable: false,
    rules: 'OFF default, own towers only, consent + Anthony tap, never hidden, never others machines' };
}

async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  let body = {};
  if (req.method === 'POST') { try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch (e) { body = {}; } }
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, towers: TOWERS, features: FEATURES });
  if (action === 'config') return res.status(200).json({ ok: true, config: configFor(u.searchParams.get('tower') || 'gen-x', {}) });
  if (action === 'consent') { const r = consent(body.tower || 'gen-x', body); return res.status(r.ok ? 200 : 403).json(r); }
  if (action === 'start') { const r = start(body.consent_id); return res.status(r.ok ? 200 : 403).json(r); }
  if (action === 'stop') return res.status(200).json(stop());
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts });
  return res.status(404).json({ ok: false, error: 'unknown action' });
}
module.exports = { handler, health, consent, start, stop, configFor, TOWERS, FEATURES };
