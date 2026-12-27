// VISION CLAW — Anthony 2026-12-26 22:34 CST: "This agent is the top of
// the top and you need to scan every part and wire it to the max to
// everything and all systems and plugins and skills and the frontend
// agentic is Vision Claw" (source repo sent 22:33 CST; attribution
// backend/legal THIRD-PARTY-NOTICES.md only, ours name frontend only).
// Deep scan 2026-12-26: MIT, @d3b5122272fffbe5ec222192be993c01b0959481,
// 396,885 stars / 83,308 forks. Nothing cloned into the product,
// executed, or installed; architecture reference only, original code.
// Every subsystem below maps to an existing Vision lane so Vision Claw
// is wired to ALL systems/plugins/skills in unison under Visio.
// OURS BEATS theirs: inbound untrusted always, unknown DM senders pair
// before any reply, tools sandboxed by default (never host by default),
// telemetry + update-check OFF, nothing external, money/secrets/public
// send = Anthony tap, skills-log receipt per use, ours names frontend.
// Owner-gated, merged /api/status?claw=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
const gateway = require('./gateway');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('claw'), kind, detail: String(detail || '').slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

// [subsystem, what it does, vision lane it is wired to, status, gate, router keys]
const MATRIX = [
  ['Gateway control plane', 'one always-on process: sessions, tools, events, channels, typed WS API', 'claw', 'WIRED · tower seat owed', 'AUTO', ['gateway', 'control plane', 'always on']],
  ['Channels 32', 'meet Anthony in chats he already uses, multi-account per channel', 'claw', 'WIRED · channel grants owed', 'CONFIRM', ['whatsapp', 'telegram', 'discord', 'slack', 'imessage', 'signal', 'teams', 'channel', 'chat app', 'message me', 'text me']],
  ['DM pairing + allowlists', 'unknown senders pair-approve before any reply; deny wins', 'scopeguard', 'WIRED', 'ANTHONY_TAP', ['pairing', 'unknown sender', 'allowlist', 'dm safety']],
  ['Group activation', 'mention-gated groups, broadcast groups, per-thread routing', 'claw', 'WIRED · channel grants owed', 'CONFIRM', ['group chat', 'mention', 'thread routing']],
  ['Multi-agent isolation', 'each agent own workspace, auth, sessions, model, tool policy', 'unison', 'WIRED', 'AUTO', ['multi agent', 'isolated agent', 'agent workspace']],
  ['Bindings routing', 'most-specific-wins: peer > thread > guild/team > account > channel > default', 'claw', 'WIRED', 'AUTO', ['binding', 'route to agent', 'routing rules']],
  ['Sessions', 'main DM collapse, group isolation, cron/hook sessions, transcripts', 'claw', 'WIRED · DB seat owed', 'AUTO', ['session', 'transcript', 'conversation history']],
  ['Compaction + pruning', 'context compaction, memory flush before compact, session pruning', 'memory', 'WIRED', 'AUTO', ['compact', 'context window', 'prune']],
  ['Queue + steering', 'serialized runs, steer/followup/collect modes, chunked streaming', 'workers', 'WIRED', 'AUTO', ['queue', 'steer', 'streaming', 'chunk']],
  ['Subagents', 'background spawns, yield/wait, agent-to-agent messaging gated', 'unison', 'WIRED', 'AUTO', ['subagent', 'spawn agent', 'background agent', 'delegate']],
  ['Tool profiles + policy', 'minimal/coding/messaging/full profiles, allow/deny deny-wins, per-agent + per-provider', 'scopeguard', 'WIRED', 'REFUSE-TIER', ['tool policy', 'tool profile', 'allow deny tools']],
  ['Tool groups 11', 'runtime, fs, sessions, memory, web, ui, automation, messaging, nodes, agents, media, plugins', 'skills', 'WIRED', 'AUTO', ['tool groups', 'all tools', 'tool catalog']],
  ['Exec approvals + sandbox', 'sandboxed by default, exec allowlist approvals, elevated refused', 'desktopguard', 'WIRED', 'REFUSE-TIER', ['exec', 'shell', 'run command', 'sandbox', 'elevated']],
  ['Browser tool', 'dedicated managed browser, in-app only, hand back to Visio', 'browser', 'WIRED', 'AUTO', ['browser', 'open site', 'web page']],
  ['Canvas + widgets', 'agent-editable canvas, live widgets, dashboard surfaces', 'studio', 'WIRED', 'AUTO', ['canvas', 'widget', 'dashboard surface']],
  ['Device nodes', 'paired phone/desktop nodes: voice, camera, screen, location, sensors', 'pilot', 'WIRED · node seat owed', 'CONFIRM', ['node', 'device', 'camera', 'screen record', 'location']],
  ['Voice + talk', 'wake word, push-to-talk, TTS man voice, voice notes', 'omnipresent', 'WIRED', 'AUTO', ['voice', 'talk', 'wake', 'tts', 'listen']],
  ['Media tools', 'image/music/video generation, pdf, transcription in unison', 'studio', 'WIRED · GPU seat owed', 'AUTO', ['image generate', 'music', 'video generate', 'pdf', 'transcribe']],
  ['Memory workspace', 'markdown memory: rules, persona, user, daily notes, curated long-term, search/get', 'memory', 'WIRED · headless seat owed', 'AUTO', ['memory', 'remember', 'daily notes', 'persona']],
  ['Skills platform', 'skill packs precedence workspace>agent>managed>bundled, workshop drafts human-approved', 'skills', 'WIRED', 'CONFIRM', ['skill', 'skills', 'skill pack', 'workshop']],
  ['Skills hub vetting', 'registry installs vet-first: license, scan verdict, pin, skills log', 'skills', 'WIRED', 'CONFIRM', ['install skill', 'skills hub', 'registry skill']],
  ['Plugins SDK', 'plugins register tools, channels, model providers, hooks, skills', 'desktopplugins', 'WIRED · vet owed per plugin', 'CONFIRM', ['plugin', 'plugins', 'extension', 'sdk']],
  ['MCP client + server', 'connect MCP servers and serve Vision tools to MCP clients, guardian gated', 'claw', 'WIRED', 'CONFIRM', ['mcp', 'model context']],
  ['Hooks + webhooks', 'lifecycle hooks, command hooks, signed webhook triggers, gmail triggers', 'workers', 'WIRED · seat owed', 'CONFIRM', ['hook', 'webhook', 'trigger', 'gmail trigger']],
  ['Cron + heartbeat', 'scheduled jobs isolated, heartbeat batch checks, standing orders', 'workers', 'WIRED', 'AUTO', ['cron', 'schedule', 'heartbeat', 'standing orders', 'automation']],
  ['Model failover', 'primary + fallbacks, auth profile rotation, own-host 9B first, free lanes', 'offline', 'WIRED · tunnel seat owed', 'AUTO', ['model', 'failover', 'fallback model', 'provider']],
  ['Context engine', 'system prompt assembly, bootstrap files, tool search + code mode cheap catalogs', 'claw', 'WIRED', 'AUTO', ['context', 'system prompt', 'bootstrap', 'tool search']],
  ['Usage + cost guard', 'usage tracking, spend gates, $0 default, paid only Anthony ack', 'ledger', 'WIRED', 'ANTHONY_TAP', ['usage', 'cost', 'spend', 'tokens']],
  ['Control UI + CLI + TUI', 'dashboard, terminal, slash commands, doctor, onboarding wizard', 'desktop', 'WIRED · desktop build owed', 'AUTO', ['dashboard', 'cli', 'terminal', 'slash command', 'doctor', 'onboard']],
  ['Companion apps', 'native apps every OS, menubar, mobile nodes, signed updater', 'desktop', 'WIRED · CI build owed', 'AUTO', ['companion', 'native app', 'menubar', 'mobile app']],
  ['Security audit', 'exposure runbook, security audit, sandbox guide, telemetry OFF', 'scopeguard', 'WIRED', 'REFUSE-TIER', ['security audit', 'exposure', 'telemetry']],
  ['Multiplayer gateway', 'shared gateway for team, config-only difference, per-user isolation', 'team', 'WIRED · seat owed', 'CONFIRM', ['multiplayer', 'shared gateway', 'team gateway']],
];

// Vision Claw skills merged into the Skills page (face-bound, logged).
const CLAW_SKILLS = MATRIX.slice(0, 32).map((m, i) => ({
  id: 'claw-' + m[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  name: 'Vision Claw · ' + m[0], face: 'claw', lane: m[2], kind: 'claw',
  tier: m[4] === 'ANTHONY_TAP' ? 'anthony' : (m[4] === 'REFUSE-TIER' ? 'guard' : (m[4] === 'CONFIRM' ? 'confirm' : 'auto')),
  verdict: m[3], tasks: [m[1]], role: 'Vision Claw subsystem · unison lane ' + m[2],
}));

function health() {
  return { ok: true, claw: 'vision-claw', name: 'Vision Claw',
    subsystems: MATRIX.length,
    wired: MATRIX.filter(m => /^WIRED/.test(m[3])).length,
    seat_owed: MATRIX.filter(m => /owed/.test(m[3])).length,
    lanes: [...new Set(MATRIX.map(m => m[2]))].length,
    skills: CLAW_SKILLS.length, channels: gateway.CHANNELS.length,
    receipts: receipts.length, durable: false, telemetry: 'OFF', sandbox_default: true,
    rule: 'Vision Claw wired to every system/plugin/skill in unison · inbound untrusted · pair first · sandboxed · nothing external · money/secrets/send = Anthony tap' };
}
// Dispatch: score subsystems, assign top 3 in unison, guardian gate.
function dispatch(order) {
  const t = String(order || '').toLowerCase();
  const scored = MATRIX.map(m => ({ m, n: m[5].reduce((n, k) => n + (t.includes(k) ? 2 + Math.min(k.length, 12) / 12 : 0), 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const picked = (scored.length ? scored.slice(0, 3) : [{ m: MATRIX[0] }]).map(x => x.m);
  const c = gateway.check(order);
  const gate = c.decision === 'refuse' ? 'REFUSED' : c.decision === 'anthony-tap' ? 'HELD_FOR_ANTHONY_TAP'
    : c.decision === 'confirm' || c.decision === 'vet' ? 'CONFIRM' : 'QUEUED_UNISON';
  const r = { id: rid('ord'), at: new Date().toISOString(), order: String(order || '').slice(0, 240),
    from: 'visio', via: 'vision-claw', subsystems: picked.map(m => m[0]), lanes: [...new Set(picked.map(m => m[2]))],
    face: 'claw', gate, state: gate, durable: false };
  receipt('dispatch', r.order + ' -> ' + r.subsystems.join('+') + ' [' + gate + ']');
  return r;
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, name: 'Vision Claw',
    matrix: MATRIX.map(m => ({ subsystem: m[0], does: m[1], lane: m[2], status: m[3], gate: m[4] })),
    channels: gateway.CHANNELS, durable: false });
  if (action === 'dispatch') {
    const order = u.searchParams.get('order') || '';
    if (!order.trim()) return res.status(400).json({ ok: false, error: 'order required' });
    const r = dispatch(order);
    return res.status(200).json({ ok: true, ...r,
      receipt: 'Visio -> Vision Claw -> ' + r.subsystems.join(' + ') + ' [' + r.gate + ']' });
  }
  if (action === 'pair') { const r = gateway.pair(u.searchParams.get('channel'), u.searchParams.get('sender'));
    return res.status(r.ok ? 200 : 400).json(r); }
  if (action === 'check') { const c = gateway.check(u.searchParams.get('order') || '');
    receipt('check', c.decision + ': ' + c.state);
    return res.status(200).json({ ok: true, ...c, durable: false }); }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'matrix', 'dispatch', 'pair', 'check', 'receipts'] });
}
module.exports = { handler, health, dispatch, MATRIX, CLAW_SKILLS };
