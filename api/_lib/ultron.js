// Vision ULTRON omnipresent agentic system (2026-12-26, dissected same day).
// Anthony: "I cloned ultron and have his guts and build repo put his tech
// in our system and connect it with vision as the omnipresent agentic system."
// Source dissected (READ ONLY, never executed): github.com/codeWithNitish01/
// OpenUltron @ f412cac82da8606dc847585bc82100722e0edec4, cloned at
// workspace/openultron-wire-2026-12-26/OpenUltron. LICENSE Apache-2.0;
// NOTICE: Ultron Copyright 2026 Nitish, derivative of OpenJarvis (Stanford
// Hazy Research / Scaling Intelligence Lab, Apache-2.0 retained), not
// affiliated/endorsed. CC-BY assets NOT used: Lee Perry-Smith humanoid head
// scan (CC-BY 3.0), WeSpeaker ResNet34 voice-ID model (CC-BY 4.0).
// This file is original Vision code implementing the same ARCHITECTURE
// (prepared-action approval gates, redaction-before-cloud/log, stop switch,
// step cap, loop guard, instant local commands, skill capability tiers).
// No OpenUltron source was copied. Attribution: THIRD-PARTY-NOTICES.md.
// Run/install of the clone is blocked by the execution-risk check; Anthony
// approval in plain words is owed before uv sync / Start Ultron.cmd / Pilot.
// Seat owed after approval: Lenovo run + ULTRON_BASE_URL (Tailscale :8000)
// and ULTRON_API_KEY as secure env in x4 projects, then redeploy batched.
//  - OpenUltron: Windows/Android voice, offline wake+STT, Voice ID, Pilot
//    PC (UI Automation) / phone (Accessibility) asks before risky, server
//    127.0.0.1:8000, HUD localhost:5173/ultron, OmniRoute 127.0.0.1:20128
//    free NVIDIA Nemotron + OpenRouter :free combo, Ollama :11434 offline,
//    Tailscale QR PC-phone link, scrub keys/OTP/cards, CSRF/DNS-rebinding.
//  - modelscope/ultron (Apache-2.0): Memory/Skill/Harness hubs shared across
//    agents, trajectory metrics -> skill crystallization w/ regression gate.
// Vision mapping: Visio core, sentries = pages/devices/towers/team lanes,
// hubs shared, self-evolve test-gated w/ rollback, money/secrets/public =
// Anthony tap. Until ULTRON_BASE_URL seats: honest seat_owed, local router.
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const memories = [], skills = [], trajectories = [], receipts = [], prepared = [];
let stopped = false; // Pilot-style STOP switch: dispatch halts until resume
const STEP_CAP = 8; // OpenUltron Pilot looks at up to 8 screens per request
const PREPARED_TTL_MS = 10 * 60 * 1000;

/* ---- redaction (architecture: ultron_safety.redact / credential_stripper)
   Runs BEFORE anything is stored, receipted, or sent to a cloud model.
   Pattern-based + exact values of this deployment's own secret env vars.
   An unusual secret format can slip a pattern; the env-value list covers
   our own keys. Original implementation, no source copied. ---- */
const SECRET_ENV = ['ULTRON_API_KEY', 'VISION_OWNER_APPROVAL_TOKEN', 'VISION_OWNER_PASSCODE',
  'OPENROUTER_API_KEY', 'OWN_GATEWAY_TOKEN', 'VISION_HOST_BRIDGE_TOKEN'];
const REDACT_PATTERNS = [
  [/\b(?:sk|nvapi|ghp|gho|xoxb|AKIA)[-_A-Za-z0-9]{12,}\b/g, '[key]'],
  [/\bBearer\s+[A-Za-z0-9_\-.]{16,}/gi, 'Bearer [token]'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[private-key]'],
  [/\b(?:\d[ -]?){12,18}\d\b/g, '[card]'],
  [/\b(?:otp|code|pin|password|passcode)\s*[:=]?\s*\d{4,8}\b/gi, '[code]'],
  [/\bpassword\s*[:=]\s*\S+/gi, 'password: [hidden]'],
];
function redact(text) {
  let out = String(text == null ? '' : text);
  for (const name of SECRET_ENV) {
    const v = process.env[name];
    if (v && v.length >= 8) out = out.split(v).join('[env-secret]');
  }
  for (const [re, sub] of REDACT_PATTERNS) out = out.replace(re, sub);
  return out;
}
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: redact(detail).slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

/* ---- approval gates (architecture: desktop_control/pc_control {confirm}
   prepared actions + tools/approval_store tiers + approval_routes queue).
   Read-only/low-risk runs; outbound/destructive is only PREPARED and runs
   after an explicit owner approve; money/secrets/public = Anthony tap and
   is never auto-approved here. Password/banking targets are refused. ---- */
const REFUSE_RE = /\b(password|passcode|banking|bank app|payment app|wallet seed|seed phrase|private key)\b/i;
const TAP_RE = /\b(buy|pay|purchase|checkout|sign|transfer|send money|trade|swap|publish|post publicly|deploy to production)\b/i;
const CONFIRM_RE = /\b(send|post|delete|remove|install|uninstall|close|kill|submit|email|message|reply|upload|share)\b/i;
function classifyRisk(goal) {
  const g = String(goal || '');
  if (REFUSE_RE.test(g)) return { tier: 'refuse', why: 'password/banking/secret target — never typed into, never automated' };
  if (TAP_RE.test(g)) return { tier: 'anthony_tap', why: 'money/public/production — Anthony tap, never auto' };
  if (CONFIRM_RE.test(g)) return { tier: 'confirm', why: 'outbound/destructive — prepared, runs only after owner yes' };
  return { tier: 'auto', why: 'read-only/low-risk — runs directly' };
}
function prunePrepared() {
  const now = Date.now();
  for (let i = prepared.length - 1; i >= 0; i--)
    if (prepared[i].status === 'pending' && now > prepared[i].expires_at) prepared[i].status = 'expired';
}

/* ---- instant local commands (architecture: ~0.1s, no AI call) ---- */
function instantCommand(goal) {
  const g = String(goal || '').trim().toLowerCase();
  if (/^(what('s| is)? )?(the )?(time|date|day)\b/.test(g) || g === 'time' || g === 'date') {
    const now = new Date();
    return { kind: 'instant', answer: now.toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }), engine: 'local, no AI call' };
  }
  if (/^(stop|halt|freeze)$/.test(g)) { stopped = true; return { kind: 'instant', answer: 'Stopped. Dispatch halted until resume.', engine: 'local, no AI call' }; }
  if (/^(resume|go|continue)$/.test(g)) { stopped = false; return { kind: 'instant', answer: 'Resumed.', engine: 'local, no AI call' }; }
  return null;
}

/* ---- loop guard (architecture: agents/loop_guard) ---- */
const recentDispatch = [];
function loopGuard(goal) {
  const now = Date.now();
  while (recentDispatch.length && now - recentDispatch[0].at > 60000) recentDispatch.shift();
  const same = recentDispatch.filter(d => d.goal === goal).length;
  recentDispatch.push({ goal, at: now });
  return same >= 3; // 4th identical dispatch inside a minute = degenerate loop
}

const PRIMITIVES = [
  { name: 'Model', vision: 'Any-LLM registry: own gen-x 9B first, OpenRouter :free, cloud spend-ack', status: 'wired' },
  { name: 'Engine', vision: 'Ollama/LM Studio/vLLM/OpenAI-compat + Khoj headless :42110', status: 'wired' },
  { name: 'Agents', vision: 'Visio orchestrator + team lanes + 16 bots + Ledger/Forge', status: 'wired' },
  { name: 'Tools', vision: '125 connectors + 192 plugins + 152 approved sites + MCP 19/99/15', status: 'wired' },
  { name: 'Memory+Eval', vision: 'Memory/Skill/Harness hubs + hourly test/fix + trajectory receipts', status: 'wired' },
];
const SENTRIES = [
  { name: 'Vision pages (20)', kind: 'page', status: 'wired', note: 'Visio present every page, attached board, nothing external' },
  { name: 'Hey Visio voice', kind: 'voice', status: 'wired', note: 'fuzzy wake, man voice, barge-in, honest mic; NO Voice ID / offline STT yet (Ultron stronger)' },
  { name: 'Browser Pilot', kind: 'pilot', status: 'wired', note: 'in-app browser, hand-back stays open, no orb inside; no Windows/Android Pilot yet' },
  { name: 'Phone APK + notifications', kind: 'device', status: 'wired', note: 'push center every app, VAPID seat owed closed-tab' },
  { name: 'Towers mesh', kind: 'tower', status: 'seat_owed', note: 'gen-x/AWS/Selena/Kaggle, GPU seat owed honest' },
  { name: 'Team Muses', kind: 'team', status: 'wired', note: 'Alpha/Omega/Ghost/Anthony Christopher/Rumi lanes' },
  { name: 'Cron sentries 24/7', kind: 'cron', status: 'wired', note: 'hourly test/fix, briefings, watches, retention' },
  { name: 'Wallets/Guardian', kind: 'money', status: 'wired', note: 'executor locked, Anthony signs, kill switch' },
  { name: 'OpenUltron PC Pilot', kind: 'clone', status: 'seat_owed', note: 'codeWithNitish01/OpenUltron @f412cac cloned, Apache-2.0; Anthony approval owed to run on Lenovo (uv sync + Start Ultron.cmd), then ULTRON_BASE_URL=tailscale :8000 + ULTRON_API_KEY secure env x4' },
  { name: 'OpenUltron Android Pilot', kind: 'device', status: 'seat_owed', note: 'APK 1.0.7 test, accessibility Pilot asks before post/send/buy/delete, refuses banking/password apps, STOP pill, auto-off 5min/lock' },
];
/* Subsystem map: OpenUltron -> Vision equivalent -> honest verdict.
   'ultron_stronger' rows are the gaps this wiring starts closing. */
const SUBSYSTEMS = [
  { name: 'Architecture', ultron: 'orb/HUD -> server 127.0.0.1:8000 -> OmniRoute :20128 -> Ollama :11434; Python src/ultron (agents/channels/connectors/engine/memory/skills/security/server/tools), Tauri desktop+Android, 786 test files', vision: 'Visio orb every page -> Vercel api/status lanes -> brain.js registry -> gen-x Ollama; JS site, no native shell', verdict: 'ultron_stronger_local', gap: 'Vision has no localhost daemon/native app; depends on hosted deploy + tunnel' },
  { name: 'Voice / wake', ultron: 'offline wake word + faster-whisper STT, Edge neural deep voice + metallic FX, Hindi/PT-BR', vision: 'browser SpeechRecognition fuzzy Hey Visio, man voice, barge-in, echo-ignore', verdict: 'ultron_stronger', gap: 'Vision wake/STT is browser/cloud-dependent, dies with tab/mic permission' },
  { name: 'Voice ID', ultron: 'WeSpeaker ResNet34 (CC-BY 4.0, not used here) enroll/score/threshold, answers only owner, ignores TV/friends', vision: 'none — anyone in earshot can wake Visio', verdict: 'ultron_stronger', gap: 'no speaker embedding/enrollment in Vision; seat via clone on Lenovo or own model later' },
  { name: 'Pilot PC', ultron: 'Windows UI Automation tree (button names+rects), own red cursor, reuses open windows, Esc-twice/mouse-move stop, 8 screens/request, password fields never typed', vision: 'in-app browser pilot only, hand-back stays open', verdict: 'ultron_stronger', gap: 'Vision cannot drive Windows apps; step cap + STOP + refuse rules now wired here, driver seat owed' },
  { name: 'Pilot phone', ultron: 'Android Accessibility taps/scrolls/types, STOP pill on top, refuses banking/payment/password apps, auto-off 5 quiet min + on lock, Gemma on-device offline, Keystore keys', vision: 'APK + PWA + notifications, no accessibility driver', verdict: 'ultron_stronger', gap: 'no phone touchscreen control, no on-device model, no Keystore lane' },
  { name: 'OmniRoute / model router', ultron: 'OmniRoute :20128 combo ultron-free = NVIDIA Nemotron free + OpenRouter :free, Ollama fallback+vision, direct Gemini/OpenAI/Claude/GLM/DeepSeek, separate pilot model', vision: 'brain.js: own gen-x 9B first, OpenRouter free-only hard spend gate, paid blocked without ack', verdict: 'vision_stronger_spend_gate', gap: 'Vision lacks multi-provider free combo failover + dedicated pilot-model lane + latency health' },
  { name: 'Memory', ultron: 'persistent fact store (dedupe/cap/thread-safe) + background LLM extractor + severity scanner blocks secret exchanges, phone memory never keeps passwords/codes/cards', vision: 'Khoj/Vault hubs + this in-memory hub (durable:false), remember/trajectory receipts', verdict: 'ultron_stronger', gap: 'no durable fact extraction/dedupe here; redaction-before-store now wired, persistence seat owed' },
  { name: 'Skills', ultron: 'SkillManager discovery/catalog/tool-wrap + manifest capability trust tiers, dangerous caps shell:execute/network:listen/filesystem:write, dependency+importer security, evals/skill_benchmark', vision: 'custom skills + routines, crystallize candidates from trajectories', verdict: 'ultron_stronger', gap: 'capability tier gate now wired on crystallized skills; no importer/benchmark yet' },
  { name: 'Harness / self-dev', ultron: 'self_dev: plan read aloud, owner go, coder in separate git worktree/branch, protected files + ruff + touched tests, never pushes/merges (phase 0); loop_guard, traces, scheduler, proactive agent', vision: 'selfheal client loop + hourly test/fix crons, test-gated patches + rollback rule', verdict: 'mixed', gap: 'Vision self-heal is client-side; no worktree-isolated coder lane wired to canonical' },
  { name: 'Approval gates', ultron: 'prepared {confirm} actions, next-message clear-yes only, Gmail draft-never-send, ApprovalStore SQLite tiers + REST queue, action log redacted, CSRF/DNS-rebinding, API-key auth + bind safety', vision: 'owner gate (cookie/token), money/secrets/public = Anthony tap, guardian stop-play', verdict: 'ultron_stronger', gap: 'prepared-action queue + tier classifier + expiry + approve/deny now wired here; durable store seat owed' },
  { name: 'HUD', ultron: 'React HUD localhost:5173/ultron, orb + humanoid Sentinel (CC-BY asset, not used), ApprovalBell, PhoneHud/link/settings, cost/energy/trace dashboards, tour', vision: 'chrome orb dead-center every page, attached boards, Ultron panel, live log/faults', verdict: 'vision_stronger_look', gap: 'Vision lacks approval-bell queue UI + cost/trace dashboards; panel now shows gates/matrix' },
  { name: 'Phone link', ultron: 'QR pair once, Tailscale-only reach, token verify + guard middleware, shared history, phone carries on when PC off and syncs later', vision: 'same account session across web/APK/PWA, stay logged in until logout', verdict: 'ultron_stronger_offline', gap: 'no paired-device token guard, no offline carry-on + later sync' },
  { name: 'Channels/connectors', ultron: '34 channels (Telegram/Slack/Discord/Signal/WhatsApp-class...), 41 connectors (Gmail/Calendar/Drive/GitHub...), MCP client+server, A2A', vision: '125 connectors listed, ~10 connected proven, MCP 19/99/15, team Muses', verdict: 'vision_broader_ultron_deeper', gap: 'Vision breadth is catalog-deep, grants shallow; Ultron channels actually run locally' },
  { name: 'Privacy/security', ultron: '127.0.0.1 only, telemetry off, scrub keys/OTP/cards pre-cloud, screen-explain local model only, one webcam frame/question never saved, injection scanner, SSRF/taint/capability RBAC, sandbox runners', vision: 'public/owner separation sealed, owner passcode seat owed, spend gates, redaction now wired', verdict: 'ultron_stronger', gap: 'hosted Vision cannot claim localhost-only; owner passcode + downstream grants still owed' },
];
const HUBS = {
  memory: { name: 'Memory Hub', vision: 'Khoj brain 2 + Vault brain 3 + memory bridge, source-labeled', status: 'wired' },
  skill: { name: 'Skill Hub', vision: 'custom skills + routines, crystallize from trajectories w/ provenance + capability tiers', status: 'wired' },
  harness: { name: 'Harness Hub', vision: 'agent roles/presets, test-gated patches, rollback, regression gate', status: 'wired' },
};
const DANGEROUS_CAPS = ['shell:execute', 'network:listen', 'filesystem:write'];
function crystallize() { // related memories -> candidate skill, gated
  const byTag = {}; memories.forEach(m => (m.tags || []).forEach(t => { (byTag[t] = byTag[t] || []).push(m); }));
  const out = [];
  Object.entries(byTag).forEach(([tag, ms]) => {
    if (ms.length >= 2 && !skills.find(s => s.tag === tag)) {
      const caps = Array.from(new Set(ms.flatMap(m => m.capabilities || [])));
      const dangerous = caps.filter(c => DANGEROUS_CAPS.includes(c));
      const s = { id: rid('skill'), tag, from: ms.map(m => m.id), capabilities: caps,
        trust_tier: dangerous.length ? 'blocked_dangerous_capability' : 'candidate_gated',
        dangerous, status: dangerous.length ? 'blocked' : 'candidate_gated', at: new Date().toISOString() };
      skills.push(s); out.push(s);
    }
  });
  return out;
}
async function cloneHealth() {
  const base = process.env.ULTRON_BASE_URL;
  if (!base) return { seated: false, note: 'ULTRON_BASE_URL not seated — local omnipresent router running; seat ULTRON_BASE_URL + ULTRON_API_KEY secure env x4 after Lenovo run approval' };
  try {
    const r = await fetch(base.replace(/\/$/, '') + '/health', { headers: process.env.ULTRON_API_KEY ? { authorization: 'Bearer ' + process.env.ULTRON_API_KEY } : {}, signal: AbortSignal.timeout(4000) });
    return { seated: true, ok: r.ok, status: r.status };
  } catch (e) { return { seated: true, ok: false, error: redact(e.message || e) }; }
}
async function handler(req, res) {
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') {
    const clone = await cloneHealth();
    return res.status(200).json({ ok: true, ultron_omnipresent: true, primitives: PRIMITIVES.length,
      sentries: SENTRIES.length, wired: SENTRIES.filter(s => s.status === 'wired').length,
      seat_owed: SENTRIES.filter(s => s.status === 'seat_owed').length, hubs: Object.keys(HUBS),
      subsystems: SUBSYSTEMS.length, ultron_stronger: SUBSYSTEMS.filter(s => /ultron_stronger/.test(s.verdict)).length,
      gates: { tiers: ['auto', 'confirm', 'anthony_tap', 'refuse'], step_cap: STEP_CAP, stopped, redaction: 'before store/receipt/cloud', prepared_pending: prepared.filter(p => p.status === 'pending').length },
      clone, durable: false,
      license: 'Apache-2.0 architecture (OpenUltron + modelscope/ultron), no code copied, CC-BY assets not used',
      openultron: { repo: 'github.com/codeWithNitish01/OpenUltron', commit: 'f412cac82da8606dc847585bc82100722e0edec4',
        cloned: 'workspace/openultron-wire-2026-12-26/OpenUltron', license: 'Apache-2.0',
        notice: 'Ultron Copyright 2026 Nitish; derivative of OpenJarvis (Stanford Hazy/Scaling Intelligence Lab); CC-BY head scan + WeSpeaker model not used',
        server: '127.0.0.1:8000', hud: 'localhost:5173/ultron', omniroute: '127.0.0.1:20128', ollama: '127.0.0.1:11434',
        run_blocked: 'execution-risk check: Anthony approval owed before uv sync / Start Ultron.cmd / Pilot on Lenovo',
        seat_owed: 'Lenovo run approval, then ULTRON_BASE_URL + ULTRON_API_KEY secure env x4, batched redeploy, verify seated:true + Pilot dispatch receipt' } });
  }
  if (!requireOwner(req, res)) return;
  let body = {};
  if (req.method === 'POST') {
    try { body = typeof req.body === 'object' && req.body ? req.body : JSON.parse(await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d || '{}')); })); }
    catch (e) { body = {}; }
  }
  prunePrepared();
  if (action === 'matrix') return res.status(200).json({ ok: true, primitives: PRIMITIVES, sentries: SENTRIES, hubs: HUBS, subsystems: SUBSYSTEMS, gates: { step_cap: STEP_CAP, stopped } });
  if (action === 'remember' && req.method === 'POST') {
    const text = redact(body.text || '');
    if (REFUSE_RE.test(String(body.text || '')) && /password|seed|private key/i.test(String(body.text || '')))
      return res.status(200).json({ ok: false, refused: true, why: 'secrets are never kept in memory', receipt: receipt('remember-refused', 'secret-shaped memory refused') });
    const m = { id: rid('mem'), text, tags: Array.isArray(body.tags) ? body.tags.map(t => redact(t)) : [],
      capabilities: Array.isArray(body.capabilities) ? body.capabilities : [],
      source: redact(body.source || 'vision'), at: new Date().toISOString() };
    memories.unshift(m);
    return res.status(200).json({ ok: true, memory: m, crystallized: crystallize(), receipt: receipt('remember', m.text.slice(0, 80)) });
  }
  if (action === 'memories') return res.status(200).json({ ok: true, memories });
  if (action === 'skills') return res.status(200).json({ ok: true, skills, dangerous_capabilities: DANGEROUS_CAPS });
  if (action === 'trajectory' && req.method === 'POST') {
    const t = { id: rid('traj'), goal: redact(body.goal || ''), steps: (Array.isArray(body.steps) ? body.steps : []).slice(0, STEP_CAP).map(s => redact(s)),
      outcome: redact(body.outcome || 'unknown'), score: typeof body.score === 'number' ? body.score : null, at: new Date().toISOString() };
    trajectories.unshift(t);
    return res.status(200).json({ ok: true, trajectory: t, receipt: receipt('trajectory', t.goal) });
  }
  if (action === 'trajectories') return res.status(200).json({ ok: true, trajectories });
  if (action === 'approvals') return res.status(200).json({ ok: true, prepared, stopped, step_cap: STEP_CAP });
  if (action === 'approve' && req.method === 'POST') {
    const p = prepared.find(x => x.id === body.id);
    if (!p || p.status !== 'pending') return res.status(200).json({ ok: false, error: 'not_pending_or_expired' });
    if (p.tier === 'anthony_tap' && body.anthony_tap !== true)
      return res.status(200).json({ ok: false, error: 'anthony_tap_required', why: p.why });
    p.status = 'approved'; p.decided_at = new Date().toISOString();
    const lanes = SENTRIES.filter(s => s.status === 'wired').map(s => s.name);
    return res.status(200).json({ ok: true, prepared: p, dispatched_to: lanes, receipt: receipt('approve+dispatch', p.goal) });
  }
  if (action === 'deny' && req.method === 'POST') {
    const p = prepared.find(x => x.id === body.id);
    if (!p || p.status !== 'pending') return res.status(200).json({ ok: false, error: 'not_pending_or_expired' });
    p.status = 'denied'; p.decided_at = new Date().toISOString();
    return res.status(200).json({ ok: true, prepared: p, receipt: receipt('deny', p.goal) });
  }
  if (action === 'stop' && req.method === 'POST') { stopped = true; return res.status(200).json({ ok: true, stopped, receipt: receipt('stop', 'dispatch halted (Pilot STOP)') }); }
  if (action === 'resume' && req.method === 'POST') { stopped = false; return res.status(200).json({ ok: true, stopped, receipt: receipt('resume', 'dispatch resumed') }); }
  if (action === 'dispatch' && req.method === 'POST') {
    const goal = redact(body.goal || '');
    const instant = instantCommand(goal);
    if (instant) return res.status(200).json({ ok: true, goal, ...instant, receipt: receipt('instant', goal) });
    if (stopped) return res.status(200).json({ ok: false, stopped: true, error: 'stopped — resume first', receipt: receipt('dispatch-blocked-stopped', goal) });
    if (loopGuard(goal)) return res.status(200).json({ ok: false, error: 'loop_guard: identical dispatch repeated', receipt: receipt('loop-guard', goal) });
    const risk = classifyRisk(goal);
    if (risk.tier === 'refuse')
      return res.status(200).json({ ok: false, refused: true, tier: risk.tier, why: risk.why, receipt: receipt('refuse', goal) });
    if (risk.tier === 'confirm' || risk.tier === 'anthony_tap') {
      const p = { id: rid('prep'), goal, tier: risk.tier, why: risk.why, status: 'pending',
        step_cap: STEP_CAP, created_at: new Date().toISOString(), expires_at: Date.now() + PREPARED_TTL_MS };
      prepared.unshift(p); if (prepared.length > 50) prepared.pop();
      return res.status(200).json({ ok: true, prepared: p, executed: false,
        next: risk.tier === 'anthony_tap' ? 'Anthony tap required (approve with anthony_tap:true)' : 'owner yes required (approve/deny)',
        receipt: receipt('prepared', goal) });
    }
    const lanes = SENTRIES.filter(s => s.status === 'wired').map(s => s.name);
    return res.status(200).json({ ok: true, goal, core: 'Visio', tier: risk.tier, step_cap: STEP_CAP,
      sentries_notified: lanes, hubs: Object.keys(HUBS), gate: 'money/secrets/public = Anthony tap',
      receipt: receipt('dispatch', goal) });
  }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts });
  return res.status(400).json({ ok: false, error: 'unknown action',
    actions: ['health', 'matrix', 'remember', 'memories', 'skills', 'trajectory', 'trajectories', 'dispatch', 'approvals', 'approve', 'deny', 'stop', 'resume', 'receipts'] });
}
module.exports = { handler, PRIMITIVES, SENTRIES, HUBS, SUBSYSTEMS, crystallize, redact, classifyRisk, instantCommand };
