// Vision SKILLS + SKILLS LOG — Anthony 2026-12-26 22:25-22:27 CST:
// "These are all skills" / "the skills page needs all these" /
// "So we keep a skills log".
// One skills registry: 99 desktop capabilities (vetted manifest, ours
// names) + every registry system with its tasks, each face-bound to an
// agent lane. Guardian tiers enforced: refuse never runs, evaluate = vet
// first, anthony = his tap, adopt/system = queued receipt.
// SKILLS LOG: append-only, hash-chained. EVERY use attempt (queue, vet,
// anthony-tap, refuse, unknown-deny) and every later status update is a
// new log entry — entries are never edited or deleted. Each entry carries
// receipt id, skill, decision, status, proof text, prev_hash + entry_hash
// (sha256 chain), so tampering or a dropped entry breaks verification.
// Persistence rides the sessions durable store: Firestore
// (vision_skills_log collection) or Supabase (vision_skills_log table,
// SQL in workspace/skills-log-2026-12-26/schema.sql) when seated; neither
// seated => warm-instance memory, durable:false labeled honestly, export
// action still returns the full chain. Owner-gated /api/status?skills=1.
'use strict';
const crypto = require('crypto');
const { requireOwner } = require('./owner');
const { CATALOG } = require('./desktop-plugins');
const { allSystems } = require('./registry');
const { CLAW_SKILLS } = require('./claw');
const { FORGE_SKILLS } = require('./clawforge');
const { AEGIS_SKILLS } = require('./aegis');
const { NANO_SKILLS } = require('./clawnano');
const { EVOLVE_SKILLS } = require('./evolve');
const store = require('./sessions');
const COLLECTION = 'vision_skills_log';
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').slice(0, n || 300);
const SECRET_RE = /(token|password|secret|seed phrase|private key|api[_-]?key|cvv|otp|passcode)/i;
function scrub(v, n) { const s = clean(v, n); return SECRET_RE.test(s) ? '[redacted: secret-shaped text never logged]' : s; }

function skills() {
  const a = CATALOG.map(c => ({ id: 'skill-' + c.id, name: c.name, face: c.face, lane: c.system,
    kind: c.kind, tier: c.tier, verdict: c.verdict, tasks: [c.task] }));
  const b = allSystems().map(s => ({ id: 'sys-' + s.id, name: s.name, face: s.face, lane: s.lane,
    kind: 'system', tier: /TAP/.test(s.gate || '') ? 'anthony' : (/CONFIRM/.test(s.gate || '') ? 'confirm' : 'auto'), verdict: s.status,
    tasks: s.tasks.map(t => t.replace(/mqtt tcp udp/i, 'message-bus + sockets')), role: String(s.role||'').replace(/MQTT\/TCP\/UDP/g, 'message bus + sockets') }));
  return a.concat(b).concat(CLAW_SKILLS).concat(FORGE_SKILLS).concat(AEGIS_SKILLS).concat(NANO_SKILLS).concat(EVOLVE_SKILLS);
}
function search(q, kind) {
  q = String(q || '').toLowerCase().trim();
  return skills().filter(s => (!kind || s.kind === kind || s.verdict === kind) &&
    (!q || (s.name + ' ' + s.lane + ' ' + s.kind + ' ' + s.tasks.join(' ')).toLowerCase().includes(q)));
}

// ---- skills log (append-only, hash-chained) ----
function canonical(e) {
  return [e.id, e.ts, e.type, e.skill, e.name, e.decision, e.status,
    e.ref || '', e.proof || '', e.prev_hash].join('|');
}
async function readLog(limit) {
  try { return await store.listCollection(COLLECTION, limit || 500); }
  catch (e) { return []; }
}
async function appendLog(fields) {
  const prev = (await readLog(1))[0];
  const ts = Math.max(Date.now(), prev ? Number(prev.ts || 0) + 1 : 0); // monotonic: chain order never ties
  const e = {
    id: rid('skilllog'), collection: COLLECTION,
    ts, at: new Date(ts).toISOString(),
    type: fields.type || 'use',               // use | status
    skill: clean(fields.skill, 120), name: clean(fields.name, 160),
    face: clean(fields.face, 60), lane: clean(fields.lane, 80),
    kind: clean(fields.kind, 40), tier: clean(fields.tier, 40),
    verdict: clean(fields.verdict, 80),
    decision: clean(fields.decision, 40),     // queue|vet|anthony-tap|refuse|deny|status
    status: clean(fields.status, 200),        // QUEUED…/HELD…/REFUSED…/DONE/FAILED/BLOCKED
    ref: clean(fields.ref, 80),               // receipt id a status entry updates
    proof: scrub(fields.proof, 500),          // test/receipt/evidence text, secrets scrubbed
    actor: 'owner', source: clean(fields.source || 'skills-page', 60),
    prev_hash: prev ? prev.entry_hash : 'genesis',
  };
  e.entry_hash = sha(canonical(e));
  let durable = store.durable(), storeError = null;
  try { await store.putRecord(COLLECTION, e.id, e); }
  catch (err) { durable = false; storeError = 'log_store_write_failed'; }
  return { ...e, durable, store: store.storeKind(), ...(storeError ? { store_error: storeError } : {}) };
}
async function verifyLog(limit) {
  const rows = (await readLog(limit || 1000)).slice().reverse(); // oldest first
  let prev = 'genesis', bad = [];
  for (const e of rows) {
    if (e.prev_hash !== prev) bad.push({ id: e.id, why: 'prev_hash_mismatch' });
    if (sha(canonical(e)) !== e.entry_hash) bad.push({ id: e.id, why: 'entry_hash_mismatch' });
    prev = e.entry_hash;
  }
  return { ok: bad.length === 0, entries: rows.length, head_hash: prev,
    durable: store.durable(), store: store.storeKind(), bad };
}
async function health() {
  const all = skills();
  const by = k => all.filter(s => s.kind === k).length;
  const log = await readLog(1000);
  return { ok: true, skills: 'vision', total: all.length, official: by('official'),
    community: by('community'), integrations: by('integration'), systems: by('system'), claw: by('claw'), clawforge: by('clawforge'), aegis: by('aegis'), clawnano: by('clawnano'), evolve: by('evolve'),
    faces: new Set(all.map(s => s.face)).size,
    tasks: all.reduce((n, s) => n + s.tasks.length, 0),
    adopt: all.filter(s => s.verdict === 'adopt').length,
    evaluate: all.filter(s => s.verdict === 'evaluate').length,
    refuse: all.filter(s => s.tier === 'refuse').length,
    log_entries: log.length, log_head: log[0] ? log[0].entry_hash : 'genesis',
    durable: store.durable(), store: store.storeKind(),
    rule: 'every skill: ours name + face + tasks + lane + guardian tier; every use logged append-only hash-chained; nothing external' };
}
async function use(id, source) {
  const s = skills().find(x => x.id === id);
  if (!s) {
    const e = await appendLog({ skill: id, name: 'unknown skill', decision: 'deny',
      status: 'DENIED — unknown skill, default deny', proof: 'guardian: unknown id never runs', source });
    return { ok: false, status: 404, error: 'unknown skill', decision: 'deny',
      state: e.status, receipt: e.id, log: e, durable: e.durable };
  }
  let decision, state, proof;
  if (s.tier === 'refuse') { decision = 'refuse'; state = 'REFUSED IN CODE — never runs'; proof = 'guardian tier=refuse'; }
  else if (s.verdict === 'evaluate') { decision = 'vet'; state = 'VET FIRST — license + audit + pin owed, not installed'; proof = 'guardian verdict=evaluate'; }
  else if (s.tier === 'confirm') { decision = 'confirm'; state = 'CONFIRM — Anthony exact approval before send/install/grant'; proof = 'guardian tier=confirm'; }
  else if (s.tier === 'anthony') { decision = 'anthony-tap'; state = 'HELD FOR ANTHONY TAP'; proof = 'guardian tier=anthony (money/secrets/human)'; }
  else { decision = 'queue'; state = 'QUEUED TO ' + s.lane.toUpperCase() + ' LANE'; proof = 'guardian tier=' + s.tier + ' verdict=' + s.verdict; }
  const e = await appendLog({ skill: s.id, name: s.name, face: s.face, lane: s.lane,
    kind: s.kind, tier: s.tier, verdict: s.verdict, decision, status: state, proof, source });
  return { ok: decision === 'queue', status: decision === 'queue' ? 200 : 403,
    id: e.id, receipt: e.id, skill: s.id, name: s.name, decision, state,
    at: e.at, entry_hash: e.entry_hash, prev_hash: e.prev_hash,
    durable: e.durable, store: e.store };
}
// Status lifecycle: DONE/FAILED/BLOCKED/RUNNING appended against a receipt.
async function updateStatus(ref, status, proof, source) {
  const okStatus = ['RUNNING', 'DONE', 'FAILED', 'BLOCKED', 'APPROVED', 'DENIED'];
  status = clean(status, 40).toUpperCase();
  if (!ref || !okStatus.includes(status))
    return { ok: false, status: 400, error: 'need ref + status in ' + okStatus.join('/') };
  const rows = await readLog(1000);
  const orig = rows.find(r => r.id === ref);
  if (!orig) return { ok: false, status: 404, error: 'receipt not in skills log' };
  const e = await appendLog({ type: 'status', skill: orig.skill, name: orig.name,
    face: orig.face, lane: orig.lane, kind: orig.kind, tier: orig.tier,
    verdict: orig.verdict, decision: 'status', status, ref,
    proof: proof || ('status update for ' + ref), source: source || 'skills-log' });
  return { ok: true, status: 200, id: e.id, ref, state: status,
    entry_hash: e.entry_hash, durable: e.durable, store: e.store };
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(await health());
  if (action === 'list') { const l = search(u.searchParams.get('q'), u.searchParams.get('kind'));
    return res.status(200).json({ ok: true, count: l.length, skills: l, durable: store.durable() }); }
  if (action === 'use') { const r = await use(u.searchParams.get('id') || '', u.searchParams.get('source'));
    return res.status(r.status).json(r); }
  if (action === 'status') { const r = await updateStatus(u.searchParams.get('ref'),
    u.searchParams.get('status'), u.searchParams.get('proof'), u.searchParams.get('source'));
    return res.status(r.status).json(r); }
  if (action === 'log' || action === 'receipts') {
    const limit = Math.min(Number(u.searchParams.get('limit')) || 50, 500);
    let rows = await readLog(1000);
    const q = String(u.searchParams.get('q') || '').toLowerCase();
    const f = u.searchParams.get('decision') || u.searchParams.get('status') || '';
    if (q) rows = rows.filter(r => (r.name + ' ' + r.skill + ' ' + r.lane + ' ' + r.status + ' ' + r.proof).toLowerCase().includes(q));
    if (f) rows = rows.filter(r => r.decision === f || r.status === f);
    if (u.searchParams.get('format') === 'jsonl') {
      res.setHeader('content-type', 'application/x-ndjson');
      return res.status(200).send(rows.slice().reverse().map(r => JSON.stringify(r)).join('\n') + '\n');
    }
    return res.status(200).json({ ok: true, count: rows.length,
      entries: rows.slice(0, limit), receipts: rows.slice(0, limit),
      durable: store.durable(), store: store.storeKind() });
  }
  if (action === 'verify') return res.status(200).json(await verifyLog());
  return res.status(404).json({ ok: false, error: 'unknown action',
    actions: ['health', 'list', 'use', 'status', 'log', 'receipts', 'verify'] });
}
module.exports = { handler, health, search, use, skills, appendLog, readLog, verifyLog, updateStatus, COLLECTION };
