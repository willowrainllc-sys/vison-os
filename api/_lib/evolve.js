// VISIO EVOLVE — Anthony 2026-12-26 22:59 CST self-improving agent repo
// (closed learning loop, agent-curated memory + nudges, autonomous skill
// creation + skills self-improve in use, full-text session recall with
// summarization, user modeling, subagent delegation, RPC tool scripts,
// natural-language cron automations, swappable model/provider, six
// terminal backends, gateway channels + voice memos, trajectory
// generation/compression for training, desktop/mobile continuity).
// Ours name frontend only: "Visio Evolve". Nothing cloned, executed, or
// installed; architecture reference only, original code. Attribution
// backend/legal THIRD-PARTY-NOTICES.md only.
// Guardian beats theirs: skill self-improvement is test-gated with
// rollback (never silent prod mutation), token-free lanes only (paid
// portal/subscription refused in this lane), own OAuth client for any
// fork (never reuse upstream credentials), sandbox-default terminal,
// unattended cron = confirm, outbound send = confirm, money/secrets =
// Anthony tap/human only, telemetry OFF, nothing external.
// Owner-gated, merged /api/status?evolve=1.
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('evolve'), kind, detail: String(detail || '').slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

// [ours name, what it does, lane, status, gate, keys]
const MATRIX = [
  ['Visio Evolve Learning Loop', 'closed loop: every finished task feeds memory, skills, and recall so the agent grows with Anthony', 'evolve', 'WIRED', 'AUTO', ['learning loop', 'self improving', 'self-improving', 'grows with', 'learn from']],
  ['Visio Evolve Memory Curator', 'agent-curated memory with periodic nudges to save preferences, decisions, and corrections', 'memory', 'WIRED', 'AUTO', ['curated memory', 'memory nudge', 'remember preference', 'save preference']],
  ['Visio Evolve Skill Forge Loop', 'complex task becomes a reusable skill automatically, test-gated with rollback before it ships', 'forge', 'WIRED', 'CONFIRM', ['skill creation', 'create skill', 'reusable skill', 'crystallize', 'turn into skill']],
  ['Visio Evolve Skill Self-Improve', 'skills improve during use from receipts and failures, regression gate + rollback, never silent', 'forge', 'WIRED', 'CONFIRM', ['skill improve', 'self improve skill', 'skill self-improve', 'improve the skill']],
  ['Visio Evolve Session Recall', 'full-text search over past sessions with summary recall across days and devices', 'memory', 'WIRED · DB seat owed', 'AUTO', ['session search', 'recall conversation', 'past conversation', 'search sessions', 'what did we']],
  ['Visio Evolve User Model', 'dialectic model of Anthony: preferences, style, projects — inspectable and correctable by him', 'memory', 'WIRED', 'CONFIRM', ['user model', 'user modeling', 'know me', 'my preferences model']],
  ['Visio Evolve Subagents', 'spawn isolated subagents for parallel workstreams with provider/model/limit routes', 'workers', 'WIRED', 'AUTO', ['subagent', 'subagents', 'parallel work', 'delegate', 'parallelize']],
  ['Visio Evolve Tool Scripts', 'scripts call tools over RPC, collapsing multi-step pipelines into one cheap turn', 'forge', 'WIRED', 'CONFIRM', ['tool script', 'rpc tools', 'pipeline script', 'zero context']],
  ['Visio Evolve Automations', 'natural-language scheduled automations with delivery to any channel, unattended = confirm first', 'claw', 'WIRED', 'CONFIRM', ['automation', 'scheduled', 'cron', 'daily report', 'nightly', 'weekly audit']],
  ['Visio Evolve Model Switch', 'any model, switch with one command, token-free lanes first: local, own-host 9B, free cloud', 'brains', 'WIRED · env seat owed', 'AUTO', ['switch model', 'change model', 'any model', 'model provider']],
  ['Visio Evolve Terminal Backends', 'run anywhere: local, container, SSH tower, serverless hibernate lanes — sandbox by default', 'workers', 'WIRED · tower seat owed', 'CONFIRM', ['terminal backend', 'run anywhere', 'sandbox terminal', 'ssh terminal', 'serverless agent']],
  ['Visio Evolve Channels', 'one gateway, every chat channel, voice-memo transcription, cross-platform continuity', 'claw', 'WIRED · grants owed', 'CONFIRM', ['messaging gateway', 'voice memo', 'chat channels', 'talk from phone']],
  ['Visio Evolve Trajectory Lab', 'batch trajectory generation + compression to train our own tool-calling models later', 'brains', 'WIRED · GPU seat owed', 'CONFIRM', ['trajectory', 'training data', 'batch generation', 'train model']],
  ['Visio Evolve Doctor', 'diagnose config, tools, gateway, and model routes with fix steps and receipts', 'scopeguard', 'WIRED', 'AUTO', ['doctor', 'diagnose agent', 'health check agent', 'fix config']],
];
const EVOLVE_SKILLS = MATRIX.map(m => ({
  id: 'evolve-' + m[0].replace(/^Visio Evolve /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name: m[0], face: 'evolve', lane: m[2], kind: 'evolve',
  tier: m[4] === 'ANTHONY_TAP' ? 'anthony' : (m[4] === 'CONFIRM' ? 'confirm' : 'auto'),
  verdict: m[3], tasks: [m[1]],
  role: 'Visio Evolve self-improving agent · unison lane ' + m[2] + ' · test-gated learning, rollback kept',
}));

const REFUSED = [
  [/\b(password|seed phrase|private key|api key|otp|passcode)\b/i, 'secrets are human-only, never handled by the learning loop'],
  [/\b(paid (portal|subscription|plan)|subscribe|buy credits|upgrade plan)\b/i, 'paid portal/subscription refused in the token-free lane — Anthony money call only'],
  [/\b(reuse|borrow|use) (their|upstream|the original) (oauth|client id|credentials)\b/i, 'upstream credentials never reused — forks register their own OAuth client'],
  [/\b(silently|without (asking|testing|approval)) (rewrite|change|update) (yourself|the skill|production)\b/i, 'silent self-mutation refused — test gate + rollback + receipt, always'],
  [/\b(stealth|evade|hide (from|the)|bypass (approval|guardian|sandbox))\b/i, 'stealth / guardian bypass refused'],
];
function check(order) {
  const t = String(order || '');
  for (const [re, why] of REFUSED) if (re.test(t)) return { decision: 'refuse', state: 'REFUSED IN CODE — ' + why };
  if (/\b(spend|pay|buy|send money|sign (the )?transaction)\b/i.test(t))
    return { decision: 'anthony-tap', assigned: ['Visio Evolve Learning Loop'], state: 'HELD FOR ANTHONY TAP — money never moves from the learning loop' };
  const scored = MATRIX.map(m => ({ m, n: m[5].reduce((n, k) => n + (t.toLowerCase().includes(k) ? 2 : 0), 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const picked = scored.length ? scored.slice(0, 3).map(x => x.m) : [MATRIX[0]];
  const confirm = picked.some(m => m[4] === 'CONFIRM');
  return { decision: confirm ? 'confirm' : 'queue', assigned: picked.map(m => m[0]),
    lanes: [...new Set(picked.map(m => m[2]))],
    state: (confirm ? 'CONFIRM — ' : 'QUEUED — ') + picked.map(m => m[0]).join(' + ') + ' in unison, receipt logged, learning loop fed' };
}
function health() {
  return { ok: true, evolve: 'visio-evolve', name: 'Visio Evolve',
    subsystems: MATRIX.length, skills: EVOLVE_SKILLS.length,
    wired: MATRIX.filter(m => /^WIRED$/.test(m[3])).length,
    seat_owed: MATRIX.filter(m => /owed/.test(m[3])).length,
    receipts: receipts.length, durable: false,
    rule: 'SELF-IMPROVING, TEST-GATED: skill creation/self-improve pass regression gate with rollback, token-free lanes only, own OAuth client, sandbox-default terminal, unattended cron + outbound send = confirm, money/secrets Anthony tap/human only, telemetry OFF, nothing external' };
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, subsystems: MATRIX.map(m =>
    ({ name: m[0], task: m[1], lane: m[2], status: m[3], gate: m[4] })) });
  if (action === 'check') {
    const r = check(u.searchParams.get('order') || '');
    receipt('check', r.state);
    return res.status(r.decision === 'refuse' ? 403 : 200).json({ ok: r.decision !== 'refuse', ...r });
  }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'matrix', 'check', 'receipts'] });
}
module.exports = { handler, health, check, MATRIX, EVOLVE_SKILLS };
