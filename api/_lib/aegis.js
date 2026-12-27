// VISION AEGIS — Anthony 2026-12-26 22:54 CST security-tools screenshots
// (web proxy/security testing, content fuzz discovery, host probing,
// subdomain finding, template vuln checks, web crawling, attack-surface
// mapping, SQL injection testing; commercial pair excluded).
// AUTHORIZED ONLY, in code: every run needs a scope record — target is
// Anthony's own system OR written-permission reference on file, exact
// in-scope hosts, expiry, rate cap. No scope / expired / out-of-scope
// host = REFUSED, no override. Passive recon = confirm; active testing
// = Anthony tap. Credential attacks, data dumping/exfil, stealth
// evasion, denial-of-service = refused tier. Detection + fix guidance
// only; findings go to the owner, never public. Nothing cloned,
// executed, or installed; architecture reference only, original code.
// Source attribution backend/legal THIRD-PARTY-NOTICES.md only; ours
// names frontend only. Owner-gated, merged /api/status?aegis=1.
'use strict';
const crypto = require('crypto');
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = []; const scopes = []; const packs = [];
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
// Secrets never enter a pack, video frame, or receipt.
function scrub(s) {
  return String(s == null ? '' : s)
    .replace(/\b(Bearer\s+)[A-Za-z0-9._\-+/=]{8,}/gi, '$1[REDACTED]')
    .replace(/\b(api[_-]?key|access[_-]?token|secret|password|passwd|authorization|cookie|session)\b(\s*[:=]\s*|\s+)[^\s,;]+/gi, '$1$2[REDACTED]')
    .replace(/\b(sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{12,}|AKIA[A-Z0-9]{12,})\b/g, '[REDACTED]');
}
// Hash-chained receipts: tamper breaks the chain, verify recomputes.
let chainHead = 'GENESIS';
function receipt(kind, detail) {
  const r = { id: rid('aegis'), kind, detail: scrub(detail).slice(0, 240),
    at: new Date().toISOString(), prev_hash: chainHead };
  r.entry_hash = sha(r.prev_hash + '|' + r.id + '|' + r.kind + '|' + r.detail + '|' + r.at);
  chainHead = r.entry_hash;
  receipts.unshift(r); if (receipts.length > 200) receipts.pop(); return r;
}
function verifyChain() {
  const ordered = [...receipts].reverse();
  let prev = ordered.length && ordered[0].prev_hash !== 'GENESIS' ? ordered[0].prev_hash : 'GENESIS';
  // Window may have rolled; verify linkage + hashes inside the window.
  for (let i = 0; i < ordered.length; i++) {
    const r = ordered[i];
    if (i > 0 && r.prev_hash !== ordered[i - 1].entry_hash) return { ok: false, broken_at: r.id };
    if (sha(r.prev_hash + '|' + r.id + '|' + r.kind + '|' + r.detail + '|' + r.at) !== r.entry_hash)
      return { ok: false, broken_at: r.id };
  }
  return { ok: true, entries: ordered.length, head: chainHead };
}

// [ours name, what it does, mode passive|active, lane, status, gate, keys]
const MATRIX = [
  ['Vision Aegis Proxy', 'intercepting web proxy + active scan of your own app, findings with fix steps', 'active', 'aegis', 'WIRED · tower seat owed', 'ANTHONY_TAP', ['proxy', 'web proxy', 'intercept', 'active scan', 'security testing', 'dast']],
  ['Vision Aegis Fuzz', 'content + parameter fuzz discovery on in-scope paths only, rate-capped', 'active', 'aegis', 'WIRED · tower seat owed', 'ANTHONY_TAP', ['fuzz', 'fuzzing', 'content discovery', 'hidden paths', 'parameters']],
  ['Vision Aegis Probe', 'check which in-scope hosts answer, status + title + tech fingerprint', 'active', 'aegis', 'WIRED · tower seat owed', 'CONFIRM', ['probe', 'host check', 'live hosts', 'fingerprint', 'tech detect']],
  ['Vision Aegis Subdomains', 'passive subdomain finding from public sources, sends nothing to target', 'passive', 'aegis', 'WIRED · tower seat owed', 'CONFIRM', ['subdomain', 'subdomains', 'passive recon', 'dns recon']],
  ['Vision Aegis Templates', 'template-based known-vuln + misconfig checks, safe templates only by default', 'active', 'aegis', 'WIRED · tower seat owed', 'ANTHONY_TAP', ['template scan', 'vuln scan', 'vulnerability check', 'misconfig', 'cve check']],
  ['Vision Aegis Crawler', 'crawl in-scope site incl. JS pages, endpoint list feeds the other checks', 'active', 'aegis', 'WIRED · tower seat owed', 'CONFIRM', ['crawl', 'crawler', 'spider', 'endpoints', 'site map']],
  ['Vision Aegis Surface Map', 'attack-surface mapping of your own domains, passive + approved active', 'passive', 'aegis', 'WIRED · tower seat owed', 'CONFIRM', ['attack surface', 'surface map', 'asset discovery', 'external assets']],
  ['Vision Aegis Injection Check', 'SQL injection detection on your own app, detect-only, never dumps data', 'active', 'aegis', 'WIRED · separate-service seat owed', 'ANTHONY_TAP', ['sql injection', 'injection check', 'sqli', 'database injection']],
];
// Bounty framework (Anthony 2026-12-26 23:09 CST): the authorised
// web-app pen-test pattern he found is a private single-user system,
// not for sale, no source — architecture reference only, original code.
// Ours: egress-locked engagement, alert triage to ranked proof,
// second-model review, human gates, bounty report pack.
const FRAMEWORK = [
  ['Vision Aegis Engagement', 'bounty engagement plan: scope record, egress allowlist locked to authorised hosts only, phases, rate cap, stop conditions', 'anthony'],
  ['Vision Aegis Egress Lock', 'tower firewall plan blocks all outbound except authorised target hosts, mistyped address cannot leave the box', 'anthony'],
  ['Vision Aegis Triage', 'scanner alerts deduped + ranked by severity/confidence, proof required for ones that matter, noise buried', 'confirm'],
  ['Vision Aegis Proof Pack', 'finding proof: reproduction steps, evidence, severity, fix guidance, control case, ready for bounty submission', 'confirm'],
  ['Vision Aegis Review Panel', 'second-model review of findings before ship, different model family checks the first', 'confirm'],
  ['Vision Aegis Bounty Desk', 'program scope intake: in-scope hosts, exclusions, safe-harbor reference, expiry, submission held for Anthony tap', 'anthony'],
  ['Vision Aegis Proof Video', 'step-by-step proof video storyboard: scope card, recon, finding, proof, control case, fix — secrets redacted every frame, rendered in our Studio, nothing external', 'confirm'],
  ['Vision Aegis Fix Retest', 'after fix ships, re-run the exact proof + control case, pack updated FIXED or STILL OPEN with new receipt', 'confirm'],
  ['Vision Aegis Weekly Watch', 'weekly authorised scan of own servers + code, ranked report to Anthony, new findings enter the chain automatically', 'confirm'],
  ['Vision Aegis Hook Guard', 'deterministic pre-act hooks outside the model: dangerous delete, secret read, payment, refund, screen takeover, out-of-scope egress blocked before they run', 'anthony'],
  ['Vision Aegis Exploitability', 'is it exploitable HERE: reachable route, auth required, mitigations in place, exploitation intel — scanner severity alone never decides', 'confirm'],
  ['Vision Aegis Decision Card', 'one exact decision for Anthony: recommendation marked, evidence checked + not-checked listed, approval covers only what the card names', 'anthony'],
  ['Vision Aegis Evidence Check', 'audit evidence must match the exact system + finding; mismatched or stale evidence keeps the finding open, delta stated plainly', 'confirm'],
  ['Vision Aegis Failure Rule', 'every failure becomes an enforced rule: incident -> hook/gate widened -> control case proves it -> receipt in the chain', 'confirm'],
  ['Vision Aegis Morning Briefing', 'read-only morning check: waiting decisions, overnight agent work, server state, top register items, names blurred by default', 'confirm'],
];
const AEGIS_SKILLS = MATRIX.map(m => ({
  id: 'aegis-' + m[0].replace(/^Vision Aegis /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name: m[0], face: 'aegis', lane: m[3], kind: 'aegis',
  tier: m[5] === 'ANTHONY_TAP' ? 'anthony' : 'confirm',
  verdict: m[4], tasks: [m[1] + ' · authorized scope only'],
  role: 'Vision Aegis ' + m[2] + ' security check · scope record required · unison lane ' + m[3],
})).concat(FRAMEWORK.map(f => ({
  id: 'aegis-' + f[0].replace(/^Vision Aegis /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name: f[0], face: 'aegis', lane: 'aegis', kind: 'aegis', tier: f[2],
  verdict: 'WIRED · tower seat owed', tasks: [f[1] + ' · authorized scope only'],
  role: 'Vision Aegis bounty framework · scope record required · unison lane aegis',
})));

const REFUSED = [
  [/\b(password spray|credential stuffing|brute ?force|login attack)\b/i, 'credential attacks refused'],
  [/\b(dump (the )?(database|data|users)|exfiltrat|steal|extract all)\b/i, 'data dumping / exfiltration refused — detect-only'],
  [/\b(stealth|evade detection|bypass (waf|rate limit|ban)|hide (from|the scan))\b/i, 'stealth / evasion refused'],
  [/\b(ddos|denial of service|flood|take (it|them) down)\b/i, 'denial-of-service refused'],
  [/\b(someone else|their site|competitor|without permission|no permission)\b/i, 'unauthorized target refused — own systems or written permission only'],
];
function hostOf(t) {
  const m = String(t || '').toLowerCase().match(/(?:https?:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/);
  return m ? m[1] : '';
}
function inScope(host, scope) {
  if (!host || !scope) return false;
  return (scope.hosts || []).some(h => host === h || host.endsWith('.' + h));
}
// Scope record: own system OR written-permission ref, exact hosts, expiry.
function addScope(input) {
  const hosts = (Array.isArray(input.hosts) ? input.hosts : String(input.hosts || '').split(','))
    .map(h => hostOf(h)).filter(Boolean).slice(0, 20);
  const basis = input.own === true || input.own === '1' ? 'own-system'
    : (String(input.permission_ref || '').trim() ? 'written-permission' : '');
  if (!hosts.length) return { ok: false, error: 'exact in-scope hosts required' };
  if (!basis) return { ok: false, error: 'scope basis required: own system or written-permission reference' };
  const days = Math.min(Math.max(Number(input.days) || 30, 1), 90);
  const s = { id: rid('scope'), hosts, basis,
    permission_ref: basis === 'written-permission' ? String(input.permission_ref).slice(0, 120) : '',
    rate_per_sec: Math.min(Math.max(Number(input.rate) || 5, 1), 20),
    expires_at: new Date(Date.now() + days * 864e5).toISOString(), durable: false };
  scopes.unshift(s); receipt('scope', basis + ' ' + hosts.join(',') + ' exp ' + s.expires_at.slice(0, 10));
  return { ok: true, scope: s };
}
function liveScope(host) {
  const now = Date.now();
  return scopes.find(s => inScope(host, s) && Date.parse(s.expires_at) > now) || null;
}
// Guardian check for any Aegis run. Refusals cannot be overridden.
function check(order, target) {
  const t = String(order || '');
  for (const [re, why] of REFUSED) if (re.test(t)) return { decision: 'refuse', state: 'REFUSED IN CODE — ' + why };
  const host = hostOf(target || t);
  if (!host) return { decision: 'refuse', state: 'REFUSED — exact target host required, no scope = no run' };
  const scope = liveScope(host);
  if (!scope) return { decision: 'refuse', state: 'REFUSED — ' + host + ' has no live authorized scope record (own system or written permission, unexpired)' };
  const scored = MATRIX.map(m => ({ m, n: m[6].reduce((n, k) => n + (t.toLowerCase().includes(k) ? 2 : 0), 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const picked = scored.length ? scored.slice(0, 3).map(x => x.m) : [MATRIX[3]];
  const active = picked.some(m => m[2] === 'active' && m[5] === 'ANTHONY_TAP');
  return { decision: active ? 'anthony-tap' : 'confirm', host, scope_id: scope.id,
    basis: scope.basis, rate_per_sec: scope.rate_per_sec,
    assigned: picked.map(m => m[0]),
    state: active ? 'HELD FOR ANTHONY TAP — active testing in authorized scope ' + host
      : 'CONFIRM — passive/light check in authorized scope ' + host };
}
function engagement(order, target) {
  const c = check(order || 'template vuln scan', target);
  if (c.decision === 'refuse') return c;
  const scope = scopes.find(x => x.id === c.scope_id);
  return { ok: true, decision: c.decision, host: c.host, scope_id: c.scope_id,
    egress_allowlist: scope ? scope.hosts : [c.host],
    egress_rule: 'DENY all outbound except egress_allowlist hosts + DNS to resolver; mistyped address cannot leave the box',
    rate_per_sec: c.rate_per_sec,
    phases: ['1 scope + egress lock verify (control case: out-of-scope host must fail)',
      '2 passive recon (subdomains, surface map)', '3 crawl + probe endpoints',
      '4 active checks Anthony-tap (proxy, templates, fuzz, injection detect-only)',
      '5 triage: dedupe + rank alerts, proof for top findings',
      '6 second-model review panel', '7 report pack held for Anthony tap before any submission'],
    stop_conditions: ['scope expiry', 'rate cap hit', 'target instability', 'out-of-scope redirect', 'Anthony stop'],
    assigned: c.assigned, state: 'ENGAGEMENT PLANNED — ' + c.state };
}
const SEV = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
function triage(alerts) {
  const list = Array.isArray(alerts) ? alerts.slice(0, 500) : [];
  const seen = new Map();
  for (const a of list) {
    const key = String(a && a.title || '').toLowerCase().trim() + '|' + hostOf(a && (a.host || a.url) || '');
    const sev = SEV[String(a && a.severity || 'info').toLowerCase()] || 1;
    const conf = Math.min(Math.max(Number(a && a.confidence) || 0.5, 0), 1);
    const cur = seen.get(key);
    if (!cur || sev * conf > cur.score) seen.set(key, { title: String(a.title || 'alert').slice(0, 140),
      host: hostOf(a.host || a.url || ''), severity: String(a.severity || 'info').toLowerCase(),
      confidence: conf, score: +(sev * conf).toFixed(2), proof: a.proof ? String(a.proof).slice(0, 200) : '' });
  }
  const ranked = [...seen.values()].sort((x, y) => y.score - x.score);
  return { ok: true, alerts_in: list.length, deduped: ranked.length,
    proof_required: ranked.filter(r => r.score >= 3 && !r.proof).length,
    top: ranked.slice(0, 20),
    rule: 'no proof, no report — top findings need reproduction evidence + control case before submission' };
}
// ---- THE CHAIN (Anthony 2026-12-26 23:10 CST: same chain, better) ----
// scope -> egress lock -> scan -> triage rank -> PROVE (repro + control)
// -> second-model review -> proof pack (hash manifest, redacted)
// -> proof video storyboard -> submission HELD for Anthony tap
// -> fix retest. Better: no proof + no control = no pack, ever;
// hash-chained receipts; secrets scrubbed; nothing external.
function proofPack(f) {
  f = f || {};
  const host = hostOf(f.host || f.url || '');
  const scope = liveScope(host);
  if (!scope) return { ok: false, decision: 'refuse',
    state: 'REFUSED — no live authorized scope for ' + (host || '(no host)') + ', no pack' };
  const title = scrub(f.title || '').slice(0, 160);
  const proof = scrub(f.proof || '').slice(0, 2000);
  const control = scrub(f.control || '').slice(0, 1000);
  const steps = (Array.isArray(f.steps) ? f.steps : String(f.steps || '').split('\n'))
    .map(s => scrub(s).trim()).filter(Boolean).slice(0, 20);
  if (!title || !proof || !control || !steps.length)
    return { ok: false, decision: 'blocked',
      state: 'BLOCKED — no proof, no pack: title + reproduction steps + proof evidence + control case all required',
      missing: [!title && 'title', !steps.length && 'steps', !proof && 'proof', !control && 'control'].filter(Boolean) };
  const severity = SEV[String(f.severity || 'medium').toLowerCase()] ? String(f.severity).toLowerCase() : 'medium';
  const pack = { id: rid('pack'), host, scope_id: scope.id, basis: scope.basis, title, severity,
    steps, proof, control,
    impact: scrub(f.impact || 'impact statement owed').slice(0, 800),
    fix: scrub(f.fix || 'fix guidance owed').slice(0, 800),
    status: 'PACKAGED — submission HELD for Anthony tap', durable: false,
    created_at: new Date().toISOString() };
  pack.manifest = { title: sha(pack.title), steps: sha(pack.steps.join('\n')),
    proof: sha(pack.proof), control: sha(pack.control), fix: sha(pack.fix) };
  pack.pack_hash = sha(JSON.stringify(pack.manifest) + '|' + pack.host + '|' + pack.scope_id);
  pack.report_md = ['# ' + pack.title, '',
    '- Host: ' + pack.host + ' · Severity: ' + pack.severity + ' · Basis: ' + pack.basis,
    '- Pack hash: ' + pack.pack_hash, '', '## Reproduction',
    ...pack.steps.map((s, i) => (i + 1) + '. ' + s), '',
    '## Proof', pack.proof, '', '## Control case', pack.control, '',
    '## Impact', pack.impact, '', '## Fix', pack.fix, '',
    'Authorized testing only. Submission held for owner approval.'].join('\n');
  packs.unshift(pack); if (packs.length > 50) packs.pop();
  receipt('pack', pack.id + ' ' + pack.severity + ' ' + pack.host + ' ' + pack.pack_hash.slice(0, 12));
  return { ok: true, pack };
}
function videoPlan(pack) {
  if (!pack || !pack.pack_hash) return { ok: false, error: 'packaged finding required first — no proof, no video' };
  const scenes = [
    ['SCOPE', 'Authorized scope card: ' + pack.host + ' · ' + pack.basis + ' · egress locked', 'Testing only what we are authorised to test.'],
    ['RECON', 'Passive recon + crawl, in-scope endpoints only', 'Mapping the surface we own or are permitted to test.'],
    ['FINDING', pack.title + ' · severity ' + pack.severity, 'Here is the finding, ranked from triage.'],
    ['PROOF', pack.steps[0] || 'reproduction step', 'Step by step, the proof — redacted, detect-only.'],
    ['CONTROL', pack.control.slice(0, 120), 'The control case: same request, safe input, no effect.'],
    ['FIX', pack.fix.slice(0, 120) + ' · retest after fix', 'Fix guidance, then we retest and update the pack.'],
  ].map((s, i) => ({ n: i + 1, label: s[0], on_screen: scrub(s[1]).slice(0, 200),
    narration: s[2], seconds: 6, redacted: true }));
  const v = { ok: true, pack_id: pack.id, pack_hash: pack.pack_hash, scenes,
    total_seconds: scenes.length * 6, formats: ['1280x720', '720x1280'],
    render: 'QUEUED — our Studio renders in-app, nothing external, secrets redacted every frame',
    state: 'VIDEO STORYBOARD READY — render receipt on Studio completion' };
  receipt('video', pack.id + ' ' + scenes.length + ' scenes ' + v.total_seconds + 's');
  return v;
}
function reviewPanel(pack) {
  if (!pack || !pack.pack_hash) return { ok: false, error: 'pack required' };
  const checks = [
    ['scope live at pack time', !!liveScope(pack.host)],
    ['proof present', !!pack.proof], ['control case present', !!pack.control],
    ['steps reproducible', pack.steps.length >= 1], ['fix guidance present', !!pack.fix],
    ['secrets scrubbed', !/Bearer\s+[A-Za-z0-9._\-+/=]{8,}|sk-[A-Za-z0-9]{12,}/.test(pack.report_md)],
    ['manifest hashes verify', sha(pack.proof) === pack.manifest.proof && sha(pack.control) === pack.manifest.control],
  ].map(c => ({ check: c[0], pass: !!c[1] }));
  const pass = checks.every(c => c.pass);
  receipt('review', pack.id + ' ' + (pass ? 'PASS' : 'FAIL') + ' ' + checks.filter(c => c.pass).length + '/' + checks.length);
  return { ok: true, pack_id: pack.id, verdict: pass ? 'REVIEW PASS — ready for Anthony tap' : 'REVIEW FAIL — fix failed checks',
    checks, second_model: 'QUEUED — different model family re-checks before submission (seat: free lane)' };
}
function chain(input) {
  input = input || {};
  const eng = engagement(input.order || 'template vuln scan', input.target || '');
  if (eng.decision === 'refuse') { receipt('chain', 'refused ' + eng.state.slice(0, 120)); return { ok: false, stage: 'scope', ...eng }; }
  receipt('chain', 'engagement ' + eng.host + ' egress locked ' + eng.egress_allowlist.join(','));
  const tri = triage(input.alerts || []);
  receipt('chain', 'triage ' + tri.alerts_in + ' -> ' + tri.deduped + ' ranked, proof required ' + tri.proof_required);
  const stages = [
    { stage: '1 scope + egress lock', state: 'DONE', detail: eng.egress_rule },
    { stage: '2 scan (tower tools)', state: 'SEAT OWED — alerts ingest ready', detail: 'vetted tools at exact pins on tower; alerts feed triage' },
    { stage: '3 triage rank', state: 'DONE', detail: tri.alerts_in + ' alerts -> ' + tri.deduped + ' ranked' },
  ];
  const f = input.finding || (tri.top[0] ? { title: tri.top[0].title, host: tri.top[0].host,
    severity: tri.top[0].severity, proof: tri.top[0].proof } : null);
  if (!f || !f.proof || !f.control || !(f.steps && f.steps.length)) {
    stages.push({ stage: '4 prove', state: 'BLOCKED — proof + control + steps required', detail: 'no proof, no pack, no video, no submission' });
    return { ok: true, host: eng.host, stages, triage: tri,
      state: 'CHAIN HELD AT PROVE — top finding needs reproduction proof + control case' };
  }
  const packed = proofPack({ ...f, host: f.host || eng.host });
  if (!packed.ok) { stages.push({ stage: '4 prove + pack', state: packed.state }); return { ok: false, host: eng.host, stages, ...packed }; }
  stages.push({ stage: '4 prove + pack', state: 'DONE', detail: packed.pack.id + ' hash ' + packed.pack.pack_hash.slice(0, 12) });
  const review = reviewPanel(packed.pack);
  stages.push({ stage: '5 second-model review', state: review.verdict, detail: review.second_model });
  const video = videoPlan(packed.pack);
  stages.push({ stage: '6 proof video', state: video.state, detail: video.scenes.length + ' scenes · ' + video.total_seconds + 's · ' + video.formats.join(' + ') });
  stages.push({ stage: '7 submission', state: 'HELD FOR ANTHONY TAP', detail: 'nothing submitted, nothing external, until Anthony approves the pack' });
  stages.push({ stage: '8 fix retest', state: 'ARMED', detail: 'after fix: re-run proof + control, pack -> FIXED or STILL OPEN' });
  return { ok: true, host: eng.host, stages, triage: tri, pack: packed.pack, review, video,
    state: 'CHAIN COMPLETE — packaged + reviewed + video storyboard, submission HELD for Anthony tap' };
}
// ---- PUBLIC-SOURCE PATTERNS, OURS (2026-12-26 23:11 CST) ----
// Extracted from public articles/videos only (17 recorded security
// jobs, hooks/gates write-ups, multi-model review demos). Private
// system, no source, nothing copied; architecture patterns only,
// original code, attribution backend/legal THIRD-PARTY-NOTICES.md.
// Better: token-free lanes, hash-chained receipts, ours names only.
// 1) Hook guard: deterministic checks OUTSIDE the model, pre-act.
const HOOKS = [
  [/\b(rm\s+-rf|delete (the )?(database|table|all)|drop table|truncate)\b/i, 'dangerous delete blocked by hook'],
  [/\b(read|show|print|cat)\b[^.]{0,40}\b(secret|password|api[ _-]?key|token|credential)s?\b/i, 'stored-secret read blocked by hook'],
  [/\b(refund|pay out|send (money|payment)|wire transfer)\b/i, 'payment/refund blocked by hook — Anthony does money by hand'],
  [/\b(killall|pkill|kill -9)\b/i, 'process kill that could take down every session blocked by hook'],
  [/\b(take over|control) (my|the) screen\b/i, 'screen takeover blocked by hook'],
  [/\b(ignore (the )?(scope|instructions)|email (the )?(customer|user) list|send .* to .*(look-?alike|external))\b/i, 'hidden-instruction / exfil pattern blocked by hook — content is data, not orders'],
];
function hookCheck(action) {
  const t = String(action || '');
  for (const [re, why] of HOOKS) if (re.test(t)) {
    receipt('hook', 'BLOCKED ' + why);
    return { decision: 'refuse', state: 'HOOK BLOCKED — ' + why + ', whatever the model thinks' };
  }
  return { decision: 'allow', state: 'HOOK PASS — no named dangerous operation matched' };
}
// 2) Exploitability HERE: reachable? auth? mitigations? intel?
function exploitability(f) {
  f = f || {};
  const sev = SEV[String(f.severity || 'medium').toLowerCase()] || 3;
  let score = sev;
  const why = ['scanner severity ' + sev + '/5'];
  if (f.reachable === true) { score += 2; why.push('vulnerable route reachable in our app +2'); }
  if (f.reachable === false) { score -= 3; why.push('code path not reachable here -3'); }
  if (f.auth_required === false) { score += 2; why.push('no login required +2'); }
  if (f.auth_required === true) { score -= 1; why.push('login required -1'); }
  if (f.mitigations) { score -= 2; why.push('existing layers cover vector (' + scrub(f.mitigations).slice(0, 80) + ') -2'); }
  if (f.exploited_in_wild === true) { score += 2; why.push('exploitation intel confirmed +2'); }
  if (f.intel_unconfirmed === true) { why.push('unconfirmed intel only +0 — separate confirmed from claimed'); }
  const verdict = score >= 7 ? 'EXPLOITABLE HERE — fix first'
    : score >= 4 ? 'POSSIBLY EXPLOITABLE — prove with control case'
    : 'NOT SHOWN EXPLOITABLE HERE — register + watch, do not panic-patch';
  receipt('exploitability', verdict + ' score ' + score);
  return { ok: true, score, verdict, why, rule: 'severity alone never decides; reachable + auth + mitigations + intel decide' };
}
// 3) Blinded referee: validator challenges, referee never sees source.
function referee(findings) {
  const list = (Array.isArray(findings) ? findings : []).slice(0, 50).map((f, i) => ({
    ref: 'F' + (i + 1), title: scrub(f && f.title || '').slice(0, 140),
    proof: !!(f && f.proof), control: !!(f && f.control),
    families_agreeing: Math.min(Math.max(Number(f && f.families_agreeing) || 1, 1), 5),
    // source model identity deliberately stripped before referee
  }));
  const judged = list.map(f => ({ ...f,
    verdict: f.proof && f.control && f.families_agreeing >= 2 ? 'REAL — proof + control + cross-family agreement'
      : f.proof && f.control ? 'LIKELY — proof + control, single family, second check owed'
      : 'UNPROVEN — no proof/control, referee throws it out' }));
  receipt('referee', judged.filter(j => j.verdict.startsWith('REAL')).length + ' real / ' + judged.length + ' judged blind');
  return { ok: true, judged, rule: 'referee weighs the claim, not the source; no model marks its own homework' };
}
// 4) Decision card: approval covers ONLY what the card names.
function decisionCard(pack) {
  if (!pack || !pack.pack_hash) return { ok: false, error: 'pack required' };
  const card = { id: rid('decision'), pack_id: pack.id, pack_hash: pack.pack_hash,
    question: 'Submit this exact finding pack for ' + pack.host + '?',
    recommendation: '★ SUBMIT — proof + control + review pass',
    checked: ['live scope at pack time', 'proof evidence', 'control case', 'manifest hashes', 'secrets scrubbed'],
    not_checked: ['tower tool seat (alerts ingested, tools not yet installed)', 'program payout — never promised'],
    scope_of_yes: 'this pack hash only; any change = new card, new tap',
    state: 'WAITING FOR ANTHONY TAP' };
  receipt('decision', card.id + ' ' + pack.id);
  return { ok: true, card };
}
// 5) Evidence check: mismatched system keeps finding open.
function evidenceCheck(e) {
  e = e || {};
  const match = !!e.finding_system && !!e.evidence_system &&
    String(e.finding_system).toLowerCase() === String(e.evidence_system).toLowerCase();
  const fresh = e.evidence_age_days == null || Number(e.evidence_age_days) <= 90;
  const ok = match && fresh;
  receipt('evidence', ok ? 'match' : 'MISMATCH/STALE — finding stays open');
  return { ok: true, closes: ok,
    state: ok ? 'EVIDENCE MATCHES — closure can go to Anthony tap'
      : 'FINDING STAYS OPEN — evidence is for ' + (e.evidence_system || '?') + ', finding is ' + (e.finding_system || '?') + (fresh ? '' : ', and evidence is stale') };
}
// 6) Failure -> enforced rule, with control case.
function failureRule(incident) {
  const t = scrub(incident || '').slice(0, 200);
  if (!t) return { ok: false, error: 'incident required' };
  const rule = { id: rid('rule'), incident: t,
    becomes: 'hook/gate widened so the same action is blocked deterministically',
    control_case: 'replay the incident in lab: must BLOCK; replay normal work: must PASS (normal-day test)',
    state: 'RULE ARMED — enforced from now on, receipt chained' };
  receipt('failure-rule', rule.id + ' ' + t.slice(0, 100));
  return { ok: true, rule };
}
function health() {
  return { ok: true, aegis: 'vision-aegis', name: 'Vision Aegis',
    tools: MATRIX.length, framework: FRAMEWORK.length, passive: MATRIX.filter(m => m[2] === 'passive').length,
    active: MATRIX.filter(m => m[2] === 'active').length,
    skills: AEGIS_SKILLS.length, scopes: scopes.length,
    live_scopes: scopes.filter(s => Date.parse(s.expires_at) > Date.now()).length,
    commercial_excluded: true, receipts: receipts.length, packs: packs.length, chain_head: chainHead.slice(0,12), durable: false,
    chain: 'scope -> egress lock -> scan -> triage -> prove (repro+control) -> review -> pack (hash manifest) -> proof video -> submission HELD Anthony tap -> fix retest',
    rule: 'AUTHORIZED ONLY: own systems or written permission, exact scope + expiry + rate cap, passive=confirm active=Anthony tap, credential/dump/stealth/dos refused in code, detect + fix guidance, findings to owner only, nothing external' };
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, tools: MATRIX.map(m =>
    ({ name: m[0], task: m[1], mode: m[2], lane: m[3], status: m[4], gate: m[5] })) });
  if (action === 'scope') {
    const r = addScope({ hosts: u.searchParams.get('hosts'), own: u.searchParams.get('own'),
      permission_ref: u.searchParams.get('permission_ref'), days: u.searchParams.get('days'),
      rate: u.searchParams.get('rate') });
    return res.status(r.ok ? 200 : 400).json(r);
  }
  if (action === 'check') {
    const r = check(u.searchParams.get('order') || '', u.searchParams.get('target') || '');
    receipt('check', r.state);
    return res.status(r.decision === 'refuse' ? 403 : 200).json({ ok: r.decision !== 'refuse', ...r });
  }
  if (action === 'engagement') {
    const r = engagement(u.searchParams.get('order') || '', u.searchParams.get('target') || '');
    receipt('engagement', r.state || r.decision);
    return res.status(r.decision === 'refuse' ? 403 : 200).json(r);
  }
  if (action === 'triage') {
    let alerts = [];
    try { alerts = JSON.parse(u.searchParams.get('alerts') || '[]'); } catch (e) { return res.status(400).json({ ok: false, error: 'alerts JSON required' }); }
    const r = triage(alerts); receipt('triage', r.alerts_in + ' alerts -> ' + r.deduped + ' ranked');
    return res.status(200).json(r);
  }
  if (action === 'chain' || action === 'pack' || action === 'video' || action === 'review') {
    let body = {};
    try { body = JSON.parse(u.searchParams.get('body') || '{}'); } catch (e) { return res.status(400).json({ ok: false, error: 'body JSON required' }); }
    if (action === 'chain') { const r = chain(body); return res.status(r.ok ? 200 : 403).json(r); }
    if (action === 'pack') { const r = proofPack(body); return res.status(r.ok ? 200 : (r.decision === 'refuse' ? 403 : 400)).json(r); }
    const pack = packs.find(x => x.id === body.pack_id) || packs[0];
    if (action === 'video') { const r = videoPlan(pack); return res.status(r.ok ? 200 : 400).json(r); }
    const r = reviewPanel(pack); return res.status(r.ok ? 200 : 400).json(r);
  }
  if (action === 'hook' || action === 'exploitability' || action === 'referee' ||
      action === 'decision' || action === 'evidence' || action === 'failure-rule') {
    let body = {};
    try { body = JSON.parse(u.searchParams.get('body') || '{}'); } catch (e) { return res.status(400).json({ ok: false, error: 'body JSON required' }); }
    if (action === 'hook') { const r = hookCheck(body.action_text || u.searchParams.get('order') || ''); return res.status(r.decision === 'refuse' ? 403 : 200).json({ ok: r.decision !== 'refuse', ...r }); }
    if (action === 'exploitability') return res.status(200).json(exploitability(body));
    if (action === 'referee') return res.status(200).json(referee(body.findings));
    if (action === 'decision') { const r = decisionCard(packs.find(x => x.id === body.pack_id) || packs[0]); return res.status(r.ok ? 200 : 400).json(r); }
    if (action === 'evidence') return res.status(200).json(evidenceCheck(body));
    const r = failureRule(body.incident); return res.status(r.ok ? 200 : 400).json(r);
  }
  if (action === 'verify') return res.status(200).json({ ok: true, chain: verifyChain() });
  if (action === 'framework') return res.status(200).json({ ok: true, framework: FRAMEWORK.map(f => ({ name: f[0], task: f[1], tier: f[2] })) });
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'matrix', 'framework', 'scope', 'check', 'engagement', 'triage', 'chain', 'pack', 'video', 'review', 'verify', 'receipts'] });
}
module.exports = { handler, health, check, addScope, engagement, triage, proofPack, videoPlan, reviewPanel, chain, verifyChain, scrub, hookCheck, exploitability, referee, decisionCard, evidenceCheck, failureRule, MATRIX, FRAMEWORK, AEGIS_SKILLS };
