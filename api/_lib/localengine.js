// Vision OFFLINE ENGINE wiring (2026-12-26 21:49 CST). Anthony: github.com/janhq/jan
// Jan inspected: 46,916 stars, Apache-2.0 (LICENSE opens with Menlo Research
// copyright header + attribution request, so GitHub detector shows NOASSERTION;
// README confirms Apache 2.0). Tauri desktop, bundled llama.cpp (+MLX Apple),
// 100% offline chat, model Hub w/ hardware-fit labels, custom assistants/
// projects/threads, OpenAI-compatible local API 127.0.0.1:1337/v1 (off default,
// optional key, Trusted Hosts + origin check), MCP host w/ inline tool approvals,
// cloud providers by own key, router load/unload + Max Concurrent Models,
// subagents, web search/fetch, CLI serve localhost:6767/v1.
// Vision mapping, ORIGINAL code, no Jan code/assets/names in frontend:
// "Vision Offline Engine" — own-host 9B first, free lanes next, paid spend-gated;
// model hub w/ fit estimator, router concurrency, assistants, local-API descriptor
// w/ trusted-hosts guard, MCP approval gate. Owner-gated, merged
// /api/status?local=1 (12-function Hobby limit). In-memory = durable:false.
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = []; const assistants = new Map(); const approvals = new Map();
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: String(detail || '').slice(0, 200), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

/* ---------- 1. MODEL HUB + hardware-fit labels ---------- */
// Jan Hub marks Fits / May be slow / Won't fit vs your hardware.
// Vision: same discipline over OUR lanes; weights never auto-downloaded.
const MODELS = [
  { id: 'visio-9b-exact', name: 'Visio 9B Exact (own host)', params_b: 9.0, quant: 'Q4_K_M', disk_gb: 5.4, ctx: 32768, lane: 'own-host', license: 'publisher terms kept', seated: 'tunnel seat owed' },
  { id: 'visio-code-4b', name: 'Visio Code 4B', params_b: 4, quant: 'Q4_K_M', disk_gb: 2.5, ctx: 262144, lane: 'own-host', license: 'Apache-2.0 class', seated: 'seat owed' },
  { id: 'visio-vision-4b', name: 'Visio Vision 4B', params_b: 4, quant: 'Q4_K_M', disk_gb: 2.8, ctx: 32768, lane: 'own-host', license: 'Apache-2.0 class', seated: 'seat owed' },
  { id: 'free-router', name: 'Free Router (hosted free lanes)', params_b: 0, quant: 'hosted', disk_gb: 0, ctx: 131072, lane: 'free', license: 'provider free tier', seated: 'wired, $0 verified' },
  { id: 'scope-35b', name: 'Visio Scope Guard 35B', params_b: 35, quant: 'MXFP4', disk_gb: 42.7, ctx: 131072, lane: 'own-host', license: 'Apache-2.0', seated: '24GB+ GPU seat owed, NOT downloaded' }
];
function fitLabel(model, ramGb, vramGb) {
  if (!model || model.disk_gb === 0) return { fit: 'fits', why: 'hosted free lane, no local weights' };
  const need = model.disk_gb * 1.25; // weights + KV cache + runtime headroom
  const have = Math.max(Number(ramGb) || 0, Number(vramGb) || 0);
  if (have >= need) return { fit: 'fits', why: 'needs ~' + need.toFixed(1) + 'GB, have ' + have + 'GB' };
  if (have >= model.disk_gb * 0.75) return { fit: 'may_be_slow', why: 'partial offload, needs ~' + need.toFixed(1) + 'GB, have ' + have + 'GB' };
  return { fit: 'wont_fit', why: 'needs ~' + need.toFixed(1) + 'GB, have ' + have + 'GB — not downloaded' };
}

/* ---------- 2. ROUTER: load/unload on demand, max concurrent ---------- */
// Jan v0.8 router: 1 = strict single model, 0 = unlimited.
// Vision: default 1 on CPU tower (RAM guard), LRU unload, receipts.
const router = { max_concurrent: 1, loaded: [] };
function routerLoad(id) {
  const m = MODELS.find(x => x.id === id);
  if (!m) return { ok: false, error: 'unknown model' };
  const evicted = [];
  router.loaded = router.loaded.filter(x => x !== id);
  router.loaded.unshift(id);
  if (router.max_concurrent > 0) {
    while (router.loaded.length > router.max_concurrent) evicted.push(router.loaded.pop());
  }
  receipt('router_load', id + (evicted.length ? ' evicted ' + evicted.join(',') : ''));
  return { ok: true, loaded: router.loaded.slice(), evicted, max_concurrent: router.max_concurrent,
    note: 'Seat = own-host gateway; load is a plan + receipt until tunnel seated' };
}

/* ---------- 3. CUSTOM ASSISTANTS / projects / threads ---------- */
function createAssistant(name, system, model) {
  const a = { id: rid('asst'), name: String(name || 'Visio Assistant').slice(0, 60),
    system: String(system || '').slice(0, 2000), model: String(model || 'visio-9b-exact'),
    threads: [], durable: false, at: new Date().toISOString() };
  assistants.set(a.id, a); receipt('assistant_create', a.name); return a;
}

/* ---------- 4. LOCAL API SERVER descriptor + Trusted Hosts guard ---------- */
// Jan: 127.0.0.1:1337/v1 off by default, optional bearer key, Trusted Hosts,
// origin check so random web pages cannot call your local models.
// Vision: descriptor for the Lenovo/tower seat; guard logic wired + tested now.
const LOCAL_API = { base_url: 'http://127.0.0.1:1337/v1', cli_base_url: 'http://127.0.0.1:6767/v1',
  enabled_default: false, auth: 'optional bearer, secure env only (VISION_LOCAL_API_KEY)',
  seat: 'Lenovo/tower install + VISION_LOCAL_BASE_URL env owed' };
const TRUSTED_HOSTS = ['127.0.0.1', 'localhost', 'vision.anthonyasi.com'];
function trustedOrigin(origin) {
  if (!origin) return { allowed: true, why: 'non-browser client, bearer key still required when seated' };
  try {
    const h = new URL(origin).hostname;
    return TRUSTED_HOSTS.includes(h)
      ? { allowed: true, why: 'trusted host ' + h }
      : { allowed: false, why: 'untrusted origin ' + h + ' refused — web pages cannot call local models' };
  } catch (e) { return { allowed: false, why: 'bad origin refused' }; }
}

/* ---------- 5. MCP HOST: inline tool approval gate ---------- */
// Jan: every MCP tool call gated by inline approval panel; Allow-All per session.
// Vision better: guardian tiers — read auto, send/post/buy/delete Anthony tap,
// secrets/money/destructive refuse. Allow-all never covers refuse tier.
const DANGER = /password|otp|seed|private.?key|bank|wire|send money|delete account|factory reset/i;
const CONFIRM = /send|post|publish|buy|pay|delete|submit|sign/i;
function mcpGate(tool, argsText, allowAllSession) {
  const text = String(tool || '') + ' ' + String(argsText || '');
  if (DANGER.test(text)) return { verdict: 'refuse', why: 'secrets/money/destructive always refused, allow-all cannot override' };
  if (CONFIRM.test(text) && !allowAllSession) {
    const a = { id: rid('mcp'), tool: String(tool || ''), status: 'awaiting_anthony_tap', at: new Date().toISOString() };
    approvals.set(a.id, a);
    return { verdict: 'anthony_tap', approval: a, why: 'inline approval panel — nothing runs until Anthony allows' };
  }
  return { verdict: 'allow', why: allowAllSession ? 'session allow-all (refuse tier still blocked)' : 'read-only tool' };
}

/* ---------- matrix / health ---------- */
const MATRIX = [
  ['Offline local models (bundled engine)', 'wired', 'Own-host 9B exact first; tunnel seat owed, never faked'],
  ['Model Hub + hardware-fit labels', 'wired', 'Fit estimator + honest disk/RAM math, no auto-download'],
  ['Router load/unload + max concurrent', 'wired', 'Default 1 on CPU tower RAM guard, LRU evict + receipts'],
  ['Custom assistants / projects / threads', 'wired', 'In-memory durable:false until DB seat'],
  ['Local OpenAI-compatible API server', 'seat_owed', '127.0.0.1:1337/v1 descriptor + trusted-hosts guard wired; tower install owed'],
  ['MCP host + inline tool approvals', 'wired', 'Guardian tiers beat allow-all; refuse tier unoverridable'],
  ['Cloud providers by own key', 'wired', 'Free lanes $0 verified; paid spend-ack gated, keys secure env'],
  ['Subagents (explore/research/review/debug)', 'wired', 'Team lanes + receipts already; per-lane model pick'],
  ['Web search/fetch tools', 'wired', 'Nothing-external in-app browser, fullscreen video'],
  ['Desktop installer (Win/Mac/Linux)', 'seat_owed', 'Vision mobile APK exists; desktop shell seat owed']
];
function health() {
  const wired = MATRIX.filter(r => r[1] === 'wired').length;
  return { ok: true, offline_engine: true, features: MATRIX.length, wired,
    seat_owed: MATRIX.length - wired, models: MODELS.length,
    router: { max_concurrent: router.max_concurrent, loaded: router.loaded.slice() },
    local_api: LOCAL_API, durable: false,
    note: 'Vision Offline Engine — ours names frontend; attribution backend/legal only' };
}

async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, matrix: MATRIX.map(r => ({ feature: r[0], status: r[1], note: r[2] })) });
  if (action === 'models') {
    const ram = Number(u.searchParams.get('ram_gb') || 16), vram = Number(u.searchParams.get('vram_gb') || 0);
    return res.status(200).json({ ok: true, ram_gb: ram, vram_gb: vram,
      models: MODELS.map(m => Object.assign({}, m, fitLabel(m, ram, vram))) });
  }
  if (action === 'load') return res.status(200).json(routerLoad(u.searchParams.get('model') || 'visio-9b-exact'));
  if (action === 'assistant') return res.status(200).json({ ok: true, assistant: createAssistant(u.searchParams.get('name'), u.searchParams.get('system'), u.searchParams.get('model')) });
  if (action === 'origin') return res.status(200).json({ ok: true, guard: trustedOrigin(u.searchParams.get('origin') || '') });
  if (action === 'mcp') return res.status(200).json({ ok: true, gate: mcpGate(u.searchParams.get('tool') || 'read_file', u.searchParams.get('args') || '', u.searchParams.get('allow_all') === '1') });
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 20) });
  return res.status(400).json({ ok: false, error: 'unknown action' });
}
module.exports = { handler, health, fitLabel, routerLoad, trustedOrigin, mcpGate, createAssistant, MODELS, MATRIX };
