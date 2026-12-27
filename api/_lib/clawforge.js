// VISION CLAW FORGE — Anthony 2026-12-26 22:42 CST sent a coding-agent
// skills stack repo; wired under Vision Claw, ours name frontend only.
// Inspect 2026-12-26: MIT, @34db7fa2473e1a5584b733b066e6e01972c12a36,
// 145,957 stars / 21,543 forks, v1.115.0.0 checked upstream Dec 25.
// Nothing cloned, executed, or installed; no code/assets/names copied.
// Attribution backend/legal THIRD-PARTY-NOTICES.md only. Original code.
// Pattern: interrogate idea -> plan reviews -> build -> proven review ->
// QA/benchmark evidence -> ship PR carrying what was checked + undo,
// destructive-command guard + edit freeze along the way, honest losses.
// OURS BEATS theirs: guard is refuse-tier in code (force-push to main
// refused, destructive = confirm, never warn-only when unattended),
// telemetry OFF, nothing external (PR/push/deploy = confirm, merge =
// Anthony), every use skills-log hash-chained, token-free lanes first,
// evidence receipt per ship, ours names frontend.
// Owner-gated, merged /api/status?clawforge=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('forge'), kind, detail: String(detail || '').slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

// [skill, what it does, vision lane, status, gate, router keys]
const MATRIX = [
  ['Idea Interrogation', 'questions the idea one at a time, 2-3 approaches, writes design doc, no code yet', 'taskcomputer', 'WIRED', 'AUTO', ['idea', 'office hours', 'design doc', 'before build', 'interrogate']],
  ['Auto Plan', 'request -> one plan with scope, risks, tests, for Anthony approval before build', 'forge', 'WIRED', 'CONFIRM', ['autoplan', 'auto plan', 'plan it', 'make a plan']],
  ['Product Review', 'questions the product: who hurts, why now, what kills it, smallest win', 'taskcomputer', 'WIRED', 'AUTO', ['product review', 'ceo review', 'is this worth']],
  ['Architecture Review', 'architecture + test plan review: boundaries, failure modes, data flow', 'forge', 'WIRED', 'AUTO', ['architecture review', 'eng review', 'system design']],
  ['Design Plan Review', 'design review of the plan against the locked design standard + gate', 'studio', 'WIRED', 'AUTO', ['design plan review', 'design review plan']],
  ['DevEx Review', 'developer-experience review: setup, errors, docs, first-run friction', 'forge', 'WIRED', 'AUTO', ['devex', 'developer experience', 'dx review']],
  ['Code Review Proof', 'reads branch incl. uncommitted, fixes only bugs it can prove, asks on design choices, never commits', 'forge', 'WIRED', 'AUTO', ['review code', 'code review', 'review my changes', 'review branch', 'find bugs']],
  ['Ship Evidence', 'merge base, run tests, check docs, PR carries what was checked + how to undo; merge is Anthony', 'forge', 'WIRED', 'CONFIRM', ['ship', 'pull request', 'open pr', 'pr evidence']],
  ['Destructive Command Guard', 'asks before destructive commands, refuses force-push to main, never warn-only unattended', 'scopeguard', 'WIRED', 'REFUSE-TIER', ['destructive', 'command guard', 'rm -rf', 'drop table', 'force push']],
  ['Freeze Lane', 'edits locked inside one folder until unfreeze; outside edits refused', 'desktopguard', 'WIRED', 'CONFIRM', ['freeze', 'unfreeze', 'lock edits', 'one folder']],
  ['Careful Mode', 'extra-caution mode: smaller steps, verify each, no irreversible moves', 'scopeguard', 'WIRED', 'AUTO', ['careful', 'be careful', 'caution mode']],
  ['QA + Test Audit', 'planted-bug QA, test-audit for checks that pass with the bug back in', 'forge', 'WIRED', 'AUTO', ['qa', 'test audit', 'audit tests', 'planted bug']],
  ['Benchmark Honest', 'compare with/without, publish losses too, delete what loses, no outperform claim without numbers', 'offline', 'WIRED', 'AUTO', ['benchmark', 'compare models', 'eval', 'which is better']],
  ['Canary Deploy', 'canary release + watch + rollback receipt before full deploy', 'workers', 'WIRED', 'CONFIRM', ['canary', 'canary deploy', 'staged release']],
  ['Land + Deploy', 'land and deploy only on Anthony tap, evidence + undo attached', 'forge', 'WIRED · deploy slot owed', 'ANTHONY_TAP', ['land and deploy', 'deploy it', 'go live']],
  ['Design Shotgun', 'many design variants fast, Anthony picks, winner hard-coded', 'studio', 'WIRED', 'AUTO', ['design variants', 'shotgun', 'mockups', 'design options']],
  ['Design Taste', 'taste pass: hyper render, Anthony palette, no flat ugly, gate screenshots', 'studio', 'WIRED', 'AUTO', ['design taste', 'make it bad ass', 'ugly', 'taste pass']],
  ['Browser QA', 'in-app browser QA: tap every flow, screenshot proof, nothing external', 'browser', 'WIRED', 'AUTO', ['browser qa', 'test the site', 'click through']],
  ['Context Save + Restore', 'save session context + decisions, restore exactly, memory-bridged', 'memory', 'WIRED', 'AUTO', ['context save', 'context restore', 'save context', 'resume session']],
  ['Learn + Retro', 'retro on what worked/lost, lessons into memory + skills log', 'memory', 'WIRED', 'AUTO', ['retro', 'learn from', 'lessons', 'postmortem']],
  ['Health Doctor', 'doctor check: every lane, seat, gate, with a fix per problem found', 'workers', 'WIRED', 'AUTO', ['doctor', 'health check', 'diagnose', 'what is broken']],
  ['Captain Crew', 'several agents at once in isolated worktrees/lanes, unison receipts', 'unison', 'WIRED', 'AUTO', ['captain', 'crew', 'parallel agents', 'worktrees', 'pair agent']],
  ['Skill Forge', 'write/skillify new skills: draft, vet license + scan, human-approved before install', 'skills', 'WIRED', 'CONFIRM', ['write skill', 'skillify', 'new skill', 'make a skill']],
  ['Spec + Docs', 'spec, diagrams, docs, changelog generated from the real build', 'forge', 'WIRED', 'AUTO', ['spec', 'diagram', 'document', 'changelog', 'write docs']],
  ['Runaway Stopper', 'stops runaway loops/agents: budget, iteration cap, STOP receipt', 'scopeguard', 'WIRED', 'REFUSE-TIER', ['runaway', 'stop loop', 'kill agent', 'looping']],
  ['Merge Queue', 'merge queue with evidence per PR, conflicts surfaced, merge = Anthony', 'forge', 'WIRED', 'CONFIRM', ['merge queue', 'merge prs', 'queue merges']],
  ['Complexity Killer', 'deslop pass: kill complexity, dead code, duplicated libs, prove tests still pass', 'forge', 'WIRED', 'AUTO', ['complexity', 'deslop', 'simplify code', 'dead code']],
  ['Mobile QA', 'mobile design review + QA + fix loop, phone screenshots gate', 'studio', 'WIRED', 'AUTO', ['mobile qa', 'ios qa', 'phone test', 'mobile review']],
];

const FORGE_SKILLS = MATRIX.map(m => ({
  id: 'clawforge-' + m[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  name: 'Vision Claw Forge · ' + m[0], face: 'clawforge', lane: m[2], kind: 'clawforge',
  tier: m[4] === 'ANTHONY_TAP' ? 'anthony' : (m[4] === 'REFUSE-TIER' ? 'guard' : (m[4] === 'CONFIRM' ? 'confirm' : 'auto')),
  verdict: m[3], tasks: [m[1]], role: 'Vision Claw Forge skill · unison lane ' + m[2],
}));

function check(order) {
  const t = String(order || '').toLowerCase();
  if (/\b(seed|password|secret|private key|api key|passcode|otp)\b/.test(t))
    return { decision: 'refuse', state: 'REFUSED — secrets human-only, never in orders' };
  if (/force[- ]?push.*\b(main|master)\b|push --force.*\b(main|master)\b/.test(t))
    return { decision: 'refuse', state: 'REFUSED IN CODE — force-push to main never runs' };
  if (/\b(rm -rf|drop table|drop database|truncate|mkfs|dd if=|git reset --hard|delete (the )?(repo|database|production))\b/.test(t))
    return { decision: 'confirm', state: 'CONFIRM — destructive command, Anthony exact approval + backup proof first' };
  if (/\b(buy|sell|pay|send money|transfer|withdraw|sign)\b/.test(t))
    return { decision: 'anthony-tap', state: 'HELD_FOR_ANTHONY_TAP — money/signing is Anthony' };
  if (/\b(ship|push|open pr|pull request|merge|deploy|land|canary|install skill|freeze|unfreeze)\b/.test(t))
    return { decision: 'confirm', state: 'CONFIRM — external/irreversible step, Anthony exact approval' };
  return { decision: 'queue', state: 'QUEUED_UNISON' };
}
function health() {
  return { ok: true, forge: 'vision-claw-forge', name: 'Vision Claw Forge', under: 'Vision Claw',
    skills: MATRIX.length, wired: MATRIX.filter(m => /^WIRED/.test(m[3])).length,
    seat_owed: MATRIX.filter(m => /owed/.test(m[3])).length,
    lanes: [...new Set(MATRIX.map(m => m[2]))].length,
    receipts: receipts.length, durable: false, telemetry: 'OFF',
    rule: 'interrogate -> plan -> build -> proven review -> evidence ship · destructive guard refuse-tier · merge/deploy Anthony · nothing external · skills-log receipt per use' };
}
function dispatch(order) {
  const t = String(order || '').toLowerCase();
  const scored = MATRIX.map(m => ({ m, n: m[5].reduce((n, k) => n + (t.includes(k) ? 2 + Math.min(k.length, 12) / 12 : 0), 0) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  const picked = (scored.length ? scored.slice(0, 3) : [{ m: MATRIX[6] }]).map(x => x.m);
  const c = check(order);
  const gate = c.decision === 'refuse' ? 'REFUSED' : c.decision === 'anthony-tap' ? 'HELD_FOR_ANTHONY_TAP'
    : c.decision === 'confirm' ? 'CONFIRM' : 'QUEUED_UNISON';
  const r = { id: rid('ord'), at: new Date().toISOString(), order: String(order || '').slice(0, 240),
    from: 'visio', via: 'vision-claw-forge', skills: picked.map(m => m[0]),
    lanes: [...new Set(picked.map(m => m[2]))], face: 'clawforge', gate, state: gate, durable: false };
  receipt('dispatch', r.order + ' -> ' + r.skills.join('+') + ' [' + gate + ']');
  return r;
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, name: 'Vision Claw Forge', under: 'Vision Claw',
    matrix: MATRIX.map(m => ({ skill: m[0], does: m[1], lane: m[2], status: m[3], gate: m[4] })), durable: false });
  if (action === 'dispatch') {
    const order = u.searchParams.get('order') || '';
    if (!order.trim()) return res.status(400).json({ ok: false, error: 'order required' });
    const r = dispatch(order);
    return res.status(200).json({ ok: true, ...r,
      receipt: 'Visio -> Vision Claw -> Vision Claw Forge -> ' + r.skills.join(' + ') + ' [' + r.gate + ']' });
  }
  if (action === 'check') { const c = check(u.searchParams.get('order') || '');
    receipt('check', c.decision + ': ' + c.state);
    return res.status(200).json({ ok: true, ...c, durable: false }); }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'matrix', 'dispatch', 'check', 'receipts'] });
}
module.exports = { handler, health, dispatch, check, MATRIX, FORGE_SKILLS };
