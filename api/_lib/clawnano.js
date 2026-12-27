// VISION CLAW NANO — Anthony 2026-12-26 22:58 CST sent
// github.com/nanocoai/nanoclaw. Lightweight lane under Vision Claw:
// one small host process, every agent in its OWN container with only
// explicitly mounted folders, skills-over-features (add a channel or
// provider as a skill, trunk stays lean), per-agent workspace+memory,
// credential gateway (keys never enter the container), scheduled
// tasks with script gates, agent templates. Ours differs: token-free
// lanes first (local deterministic -> own-host 9B exact -> free
// :free only, paid refused in the claw lane), diagnostics/telemetry
// OFF by default (theirs is opt-out), no account/portal/perks,
// nothing external, unknown senders pair first, money/secrets =
// Anthony tap/human only, skills-log receipt per use.
// Nothing cloned, executed, or installed; architecture reference
// only, original code. Source attribution backend/legal
// THIRD-PARTY-NOTICES.md only; ours name frontend only.
// Owner-gated, merged /api/status?clawnano=1.
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('nano'), kind, detail: String(detail || '').slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

// [ours name, what it does, lane, status, gate, router keys]
const MATRIX = [
  ['Vision Claw Nano Containers', 'each agent runs in its own container, sees only explicitly mounted folders — OS isolation, not permission checks', 'clawnano', 'WIRED · tower seat owed', 'CONFIRM', ['container', 'isolated agent', 'sandbox agent', 'own container', 'mount']],
  ['Vision Claw Nano Router', 'one small host process routes chat -> agent group -> session through single-writer mailboxes, no microservice sprawl', 'clawnano', 'WIRED · tower seat owed', 'AUTO', ['router', 'host process', 'mailbox', 'session route', 'lightweight']],
  ['Vision Claw Nano Channel Skills', 'add a chat channel as a skill only when asked — trunk stays lean, no feature you did not ask for', 'clawnano', 'WIRED · channel grant owed', 'CONFIRM', ['add channel', 'channel skill', 'new chat app', 'connect chat']],
  ['Vision Claw Nano Provider Skills', 'pick the harness per agent group, own-host 9B exact and free lanes first, paid refused in the claw lane', 'clawnano', 'WIRED · env seat owed', 'CONFIRM', ['provider', 'harness', 'model per agent', 'token free', 'free model']],
  ['Vision Claw Nano Credential Vault', 'keys never enter the container — gateway injects at request time with per-agent policy', 'clawnano', 'WIRED · gateway seat owed', 'ANTHONY_TAP', ['credential', 'api key vault', 'key gateway', 'inject key']],
  ['Vision Claw Nano Workspaces', 'per-agent instructions, memory and working files — nothing crosses the boundary unless wired', 'clawnano', 'WIRED', 'AUTO', ['workspace', 'per agent memory', 'agent folder', 'instructions file']],
  ['Vision Claw Nano Isolation Modes', 'per-channel private agent, shared agent unified memory, or one session across surfaces — pick per channel', 'clawnano', 'WIRED', 'CONFIRM', ['isolation', 'private agent', 'shared memory', 'shared session']],
  ['Vision Claw Nano Schedules', 'one-off + recurring agent tasks with script gates that skip waking the agent when there is no work', 'clawnano', 'WIRED', 'AUTO', ['schedule', 'recurring task', 'cron agent', 'every morning', 'script gate']],
  ['Vision Claw Nano Templates', 'stamp a ready teammate from a bundle — instructions + tools + skills, never secrets', 'clawnano', 'WIRED', 'CONFIRM', ['template', 'stamp agent', 'new teammate', 'spawn teammate']],
  ['Vision Claw Nano Customize', 'small codebase, customization = code changes in our fork — tweak it better, no config sprawl', 'clawnano', 'WIRED', 'CONFIRM', ['customize', 'tweak', 'fork change', 'rename assistant']],
  ['Vision Claw Nano Setup', 'guided setup wizard with recovery handoff — failed step diagnosed, retry from where it broke', 'clawnano', 'WIRED · tower seat owed', 'CONFIRM', ['setup', 'install wizard', 'onboarding', 'recovery']],
  ['Vision Claw Nano Privacy', 'no account, diagnostics OFF by default, state on your towers, messages/files/keys never sent out', 'clawnano', 'WIRED', 'AUTO', ['privacy', 'no account', 'diagnostics off', 'telemetry off', 'self hosted']],
];
const NANO_SKILLS = MATRIX.map(m => ({
  id: 'nano-' + m[0].replace(/^Vision Claw Nano /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name: m[0], face: 'clawnano', lane: m[2], kind: 'clawnano',
  tier: m[4] === 'ANTHONY_TAP' ? 'anthony' : (m[4] === 'CONFIRM' ? 'confirm' : 'auto'),
  verdict: m[3], tasks: [m[1]],
  role: 'Vision Claw Nano lightweight container lane · unison under Vision Claw',
}));

const REFUSED = [
  [/\b(host shell|run on (the )?host|outside (the )?container|full access to my (machine|life|files))\b/i, 'host access refused — agents stay in their container, explicit mounts only'],
  [/\b(password|seed phrase|private key|api key|secret|otp|passcode)\b/i, 'secrets human-only — keys live in the credential vault, never in a container or chat'],
  [/\b(paid model|buy credits|charge my|spend)\b/i, 'paid lane refused in Vision Claw — token-free lanes only'],
  [/\b(telemetry on|send diagnostics|track me|portal account)\b/i, 'diagnostics/account refused — OFF by default, no portal'],
  [/\b(stealth|evade|hide from|without permission|someone else)\b/i, 'unauthorized/stealth refused'],
];
function check(order) {
  const t = String(order || '');
  for (const [re, why] of REFUSED) if (re.test(t)) return { decision: 'refuse', state: 'REFUSED IN CODE — ' + why };
  const money = /\b(buy|sell|pay|send money|transfer|withdraw|sign)\b/i.test(t);
  const scored = MATRIX.map(m => ({ m, n: m[5].reduce((n, k) => n + (t.toLowerCase().includes(k) ? 2 + Math.min(k.length, 12) / 12 : 0), 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const picked = scored.length ? scored.slice(0, 3).map(x => x.m) : [MATRIX[0]];
  const tap = money || picked.some(m => m[4] === 'ANTHONY_TAP');
  const confirm = !tap && picked.some(m => m[4] === 'CONFIRM');
  return { decision: tap ? 'anthony-tap' : (confirm ? 'confirm' : 'queue'),
    assigned: picked.map(m => m[0]),
    state: tap ? 'HELD FOR ANTHONY TAP — ' + picked.map(m => m[0]).join(' + ')
      : confirm ? 'CONFIRM — ' + picked.map(m => m[0]).join(' + ') + ' (grant/mount/install needs exact approval)'
      : 'QUEUED UNISON — ' + picked.map(m => m[0]).join(' + ') };
}
function health() {
  return { ok: true, clawnano: 'vision-claw-nano', name: 'Vision Claw Nano',
    subsystems: MATRIX.length, skills: NANO_SKILLS.length,
    confirm: MATRIX.filter(m => m[4] === 'CONFIRM').length,
    anthony_tap: MATRIX.filter(m => m[4] === 'ANTHONY_TAP').length,
    token_free: true, diagnostics: 'OFF by default', account: 'none',
    receipts: receipts.length, durable: false,
    rule: 'lightweight container lane under Vision Claw: own container + explicit mounts, skills-over-features, keys never in container, token-free first, diagnostics OFF, no account, nothing external, money/secrets Anthony tap/human' };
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
module.exports = { handler, health, check, MATRIX, NANO_SKILLS };
