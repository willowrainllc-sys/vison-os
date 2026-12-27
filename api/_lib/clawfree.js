// VISION CLAW TOKEN-FREE — Anthony 2026-12-26 22:37 CST: clone wired
// as our own Vision Claw, "token free and runs in our system".
// Original Vision code. Hard rule: Vision Claw NEVER spends tokens/$.
// Lanes in order: local deterministic -> own-host 9B (tower) ->
// OpenRouter :free only. Any paid model/provider is REFUSED in this
// lane (stricter than brain.js spend-ack; claw has no paid path).
// Attribution backend/legal THIRD-PARTY-NOTICES.md only; frontend
// name is Vision Claw only. Owner-gated /api/status?clawfree=1.
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('clawfree'), kind, detail: String(detail || '').slice(0, 240),
    cost_usd: 0, at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}
const env = process.env;
const LANES = [
  { id: 'local-deterministic', name: 'Vision Claw local answers', kind: 'local',
    cost_usd: 0, seated: true, seat: 'none — date/time/status/orders execute in-system' },
  { id: 'own-host-9b', name: 'Own-host 9B exact (tower)', kind: 'own-host',
    cost_usd: 0, seated: !!(env.OWN_OLLAMA_BASE_URL || env.VISION_OWN_HOST_URL),
    seat: 'OWN_OLLAMA_BASE_URL + OWN_GATEWAY_TOKEN secure env (funnel owed)' },
  { id: 'openrouter-free', name: 'Free cloud models ($0, :free only)', kind: 'cloud-free',
    cost_usd: 0, seated: !!env.OPENROUTER_API_KEY,
    seat: 'OPENROUTER_API_KEY secure env x4; free models only, hard gate below' },
];
// A model is token-free iff local/own-host or explicitly :free.
function checkModel(model) {
  const m = String(model || '').trim();
  if (!m) return { ok: false, decision: 'refuse', state: 'model required' };
  if (m === 'openrouter/free' || /:free$/.test(m) ||
      /^(local|own-host|ollama)\//.test(m) || /deepseek-v4\.1-flash-1017/.test(m))
    return { ok: true, decision: 'allow', model: m, cost_usd: 0, state: 'TOKEN-FREE lane' };
  return { ok: false, decision: 'refuse', model: m, cost_usd: 0,
    state: 'REFUSED — Vision Claw is token-free; paid models never run in this lane' };
}
// Config template for the private duplicate (ours names, $0 defaults).
// Env NAMES only — values seat via secure env, never in repo/chat.
function configTemplate() {
  return { name: 'Vision Claw', telemetry: 'OFF', update_check: 'OFF',
    sandbox_default: true, dm_pairing: 'unknown senders pair before any reply',
    nothing_external: true, money_secrets_send: 'Anthony tap',
    model: { primary: 'own-host/eriktonon/deepseek-v4.1-flash-1017:latest',
      fallbacks: ['openrouter/free'], paid_models: 'REFUSED in claw lane',
      env_names: ['OWN_OLLAMA_BASE_URL', 'OWN_GATEWAY_TOKEN', 'OPENROUTER_API_KEY'] },
    gateway: { bind: 'tower/tailnet only, never public raw', env_names: ['VISION_CLAW_BASE_URL', 'VISION_CLAW_TOKEN'] },
    license_notice: 'Keep upstream LICENSE + copyright in private duplicate (MIT); frontend renamed Vision Claw' };
}
function health() {
  return { ok: true, claw: 'vision-claw', name: 'Vision Claw', token_free: true,
    cost_usd: 0, lanes: LANES.map(l => ({ id: l.id, seated: l.seated, cost_usd: 0 })),
    seated_lanes: LANES.filter(l => l.seated).length, total_lanes: LANES.length,
    paid_path: 'NONE — refused in code', receipts: receipts.length, durable: false,
    rule: 'local -> own-host 9B -> :free only · paid refused · $0 always' };
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'lanes') return res.status(200).json({ ok: true, name: 'Vision Claw', lanes: LANES, durable: false });
  if (action === 'config') return res.status(200).json({ ok: true, config: configTemplate(), durable: false });
  if (action === 'check') {
    const c = checkModel(u.searchParams.get('model') || '');
    receipt('check', c.decision + ' ' + (c.model || ''));
    return res.status(c.ok ? 200 : 403).json({ ...c, durable: false });
  }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'lanes', 'config', 'check', 'receipts'] });
}
module.exports = { handler, health, checkModel, configTemplate, LANES };
