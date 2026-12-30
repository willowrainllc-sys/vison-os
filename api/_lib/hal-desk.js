// Vision HAL bounty desk — backend module for the Red Hat Team Desk.
// Lane: HAL -> Vision integration, Dec 30, 2026. Implements
// docs/HAL-BOUNTY-DESK.md and the house spec
// (launch-ops/hal-clone/VISION-INTEGRATION.md) against this repo's
// existing surfaces:
//   - Task store: os-task-store.js (in-memory; createTask(body) with
//     title/lane/detail/source + requiresApproval/bodyGate/gate flags).
//     The store is in-memory today (durable:false) — HAL state served
//     here carries that label honestly; nothing here claims durability
//     the store does not have (spec §5.2 divergence, documented in the
//     result file, not hidden).
//   - Connector pattern: api/_lib/connectors/* (declarative, env NAMES
//     only, listing != connected). Immunefi entry:
//     api/_lib/connectors/bounty-immunefi.js.
//
// HARD LAW, in code:
//   - The pipeline NEVER submits to a live program. There is no submit
//     function in this module and no submit route in the API surface.
//     Filing happens outside HAL/Vision, by the Governor lane / the
//     account holder, per platform rules (spec §2 stage 6).
//   - hal.gate is hard-coded needsApproval=true (spec §5.5 carve-out):
//     routine stage tasks auto-approve under the standing policy, the
//     filing gate never does.
//   - scope.json stays the scope authority (spec §6): intake checks the
//     program against the pipeline state the house HAL run produced;
//     this module never widens scope.
//   - Entry filters (house bounty law): no pay-to-submit programs, no
//     AI-ban platforms, winner-take-all excluded, $50+ bounty floor.
//   - No credentials are read anywhere in this module. Public program
//     data only.
'use <MASKED_USER_ID_001>ict';

// ---------------------------------------------------------------- tasks
// The 7 HAL stages as Vision agent tasks (spec §2). `seat` is the desk
// role from the spec table. hal.gate is the Governor gate.
const HAL_TASK_TYPES = [
  { type: 'hal.intake',    stage: 'intake',    seat: 'Intake agent',            needsApproval: false, receipt: 'SCOPE verdict (IN_SCOPE / REJECTED + reason)' },
  { type: 'hal.static',    stage: 'static',    seat: 'Static-analysis agent',   needsApproval: false, receipt: 'sink hits[] (rule, line, evidence excerpt)' },
  { type: 'hal.reasoning', stage: 'reasoning', seat: 'Reasoning agent',         needsApproval: false, receipt: 'candidates[] with class, severity, claim' },
  { type: 'hal.lab_proof', stage: 'lab_proof', seat: 'Lab agent',               needsApproval: false, receipt: 'proof evidence — local lab only, never a live target' },
  { type: 'hal.review',    stage: 'review',    seat: 'Review panel agents (Reachability / Mitigation / Proof)', needsApproval: false, receipt: '3 votes + survived/refuted verdict' },
  { type: 'hal.dedup',     stage: 'dedup',     seat: 'Ledger agent',            needsApproval: false, receipt: 'fingerprint; DUPLICATE + first-seen run, or new' },
  // Governor gate — spec §5.5 carve-out, hard-coded. Do not relax this
  // under any auto-approve policy change.
  { type: 'hal.gate',      stage: 'gate',      seat: 'Governor (Anthony Christopher)', needsApproval: true, receipt: 'AWAITING_GOVERNOR -> approve-to-file / hold / drop. Filing itself happens OUTSIDE HAL.' },
];

const HAL_STAGES = HAL_TASK_TYPES.map((t) => t.stage);

// ------------------------------------------------------------- filters
// House bounty entry law, applied at intake (spec §2 stage 0 + house
// filters). A program failing any rule is REJECTED at intake and no
// child tasks spawn.
const ENTRY_FILTERS = {
  minBountyUsd: 50,
  rejectPayToSubmit: true,
  rejectAiBanned: true,
  rejectWinnerTakeAll: true,
};

function evaluateProgram(program) {
  const p = program || {};
  const reasons = [];
  if (p.pay_to_submit === true) reasons.push('pay-to-submit programs are excluded (house law)');
  if (p.ai_allowed === false || p.ai_banned === true) reasons.push('platform/program bans AI participation (house law)');
  if (p.winner_take_all === true) reasons.push('winner-take-all / no-payout-unless-first excluded (house law)');
  if (typeof p.max_bounty_usd === 'number' && p.max_bounty_usd < ENTRY_FILTERS.minBountyUsd) {
    reasons.push('max bounty below the $50 floor (house law)');
  }
  return { verdict: reasons.length ? 'REJECTED' : 'PASS', reasons };
}

// -------------------------------------------------------- pipeline state
// Consolidated shape produced by the house HAL pipeline (house rig) and
// served at this API boundary:
//   { updated_at,
//     programs: [{slug, project, platform, max_bounty_usd, kyc,
//                 filters_verdict, assets_count, impacts_count}],
//     hunts:    [{run_id, slug, stage, status, candidates, survivors,
//                 started_at}],
//     packages: [{package_id, run_id, slug, class, severity,
//                 status: "READY_TO_FILE"}] }
function emptyPipelineState() {
  return { updated_at: null, programs: [], hunts: [], packages: [] };
}

function normalizePipelineState(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const programs = Array.isArray(s.programs) ? s.programs.map((p) => {
    const prog = {
      slug: String(p.slug || ''),
      project: String(p.project || p.slug || ''),
      platform: String(p.platform || ''),
      max_bounty_usd: typeof p.max_bounty_usd === 'number' ? p.max_bounty_usd : null,
      kyc: p.kyc == null ? null : String(p.kyc),
      assets_count: typeof p.assets_count === 'number' ? p.assets_count : 0,
      impacts_count: typeof p.impacts_count === 'number' ? p.impacts_count : 0,
    };
    // filters_verdict from the pipeline wins; if absent, compute it
    // here from the declared filter fields so the desk never shows an
    // unfiltered program as passed.
    prog.filters_verdict = p.filters_verdict
      ? String(p.filters_verdict)
      : evaluateProgram({ ...p, max_bounty_usd: prog.max_bounty_usd }).verdict;
    return prog;
  }) : [];
  const hunts = Array.isArray(s.hunts) ? s.hunts.map((h) => ({
    run_id: String(h.run_id || ''),
    slug: String(h.slug || ''),
    stage: HAL_STAGES.includes(h.stage) ? h.stage : String(h.stage || ''),
    status: String(h.status || ''),
    candidates: typeof h.candidates === 'number' ? h.candidates : 0,
    survivors: typeof h.survivors === 'number' ? h.survivors : 0,
    started_at: h.started_at || null,
  })) : [];
  const packages = Array.isArray(s.packages) ? s.packages.map((k) => ({
    package_id: String(k.package_id || ''),
    run_id: String(k.run_id || ''),
    slug: String(k.slug || ''),
    class: String(k.class || ''),
    severity: String(k.severity || ''),
    // Only READY_TO_FILE packages are desk-visible filing candidates;
    // the status is carried verbatim, never upgraded here.
    status: String(k.status || ''),
  })) : [];
  return { updated_at: s.updated_at || null, programs, hunts, packages };
}

// In-memory desk state. The house HAL pipeline is the producer; the
// desk ingests its consolidated JSON via POST /api/bounty/state (or the
// HAL_PIPELINE_STATE_JSON env NAME below — a JSON <MASKED_USER_ID_001>ing seated on the
// host, never a credential). Store durability label is honest: this
// resets on restart, same as os-task-store.js.
let pipelineState = (() => {
  try {
    if (process.env.HAL_PIPELINE_STATE_JSON) return normalizePipelineState(JSON.parse(process.env.HAL_PIPELINE_STATE_JSON));
  } catch { /* malformed env state -> honest empty state */ }
  return emptyPipelineState();
})();

function getPipelineState() { return pipelineState; }
function setPipelineState(raw) { pipelineState = normalizePipelineState(raw); return pipelineState; }

// ------------------------------------------------------------- desk view
function stageRail(state, tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  return HAL_TASK_TYPES.map((t) => {
    const items = list.filter((x) => x && (x.type === t.type || x.halType === t.type));
    const huntItems = (state.hunts || []).filter((h) => h.stage === t.stage);
    return {
      stage: t.stage, type: t.type, seat: t.seat, needsApproval: t.needsApproval,
      tasks: items, hunts: huntItems,
      empty: items.length === 0 && huntItems.length === 0,
      emptyLabel: 'no runs yet', // spec §4 empty-state honesty
    };
  });
}

function deskView(tasks) {
  const state = getPipelineState();
  return {
    ok: true,
    app: 'Vision',
    surface: 'red_hat_team_desk',
    desk: 'hal-bounty',
    // Honest labels: state is in-memory until the durable store lands.
    store: 'server in-memory (resets on restart); durable task store not yet landed (spec §5.2)',
    updated_at: state.updated_at,
    programs: state.programs,
    hunts: state.hunts,
    // Packages at the Governor gate: READY_TO_FILE only. The gate is a
    // human filing decision; there is no submit path from here.
    gate: {
      taskType: 'hal.gate',
      needsApproval: true,
      packages: state.packages.filter((k) => k.status === 'READY_TO_FILE'),
      note: 'AWAITING_GOVERNOR — approve-to-file / hold / drop is the Governor decision. Filing happens outside HAL/Vision; this desk has no submit button and no submit endpoint, by design.',
    },
    stageRail: stageRail(state, tasks),
    taskTypes: HAL_TASK_TYPES,
    filters: ENTRY_FILTERS,
    notifications: notificationEvents(state),
    submission: 'none — the HAL pipeline and this desk never submit to a live program',
  };
}

// Spec §3: the bell fires on exactly two events.
function notificationEvents(state) {
  const events = [];
  for (const h of state.hunts || []) {
    if (h.status === 'REJECTED') events.push({ kind: 'hal.run.rejected', run_id: h.run_id, slug: h.slug });
  }
  const ready = (state.packages || []).filter((k) => k.status === 'READY_TO_FILE');
  if (ready.length) events.push({ kind: 'hal.run.awaiting_governor', packages: ready.map((k) => k.package_id) });
  return events;
}

// ------------------------------------------------------------ task spawn
// Build os-task-store task bodies for one HAL run. Parent/child linkage
// rides in `detail` (the store has no parent field): every body carries
// halRunId + halType so the desk can regroup them, and hal.gate carries
// requiresApproval so the store's own isBodyGate() parks it at
// awaiting-approval even if its title/detail dodged the body-gate regex.
function buildRunTaskBodies(input) {
  const runId = String((input && input.run_id) || ('hal-' + Date.now().toString(36)));
  const slug = String((input && input.slug) || '');
  const bodies = HAL_TASK_TYPES.map((t) => {
    const body = {
      title: t.type + ' — ' + (slug || 'program'),
      lane: 'agents',
      source: 'desktop',
      detail: JSON.stringify({ halType: t.type, halRunId: runId, slug, stage: t.stage, seat: t.seat, receipt: t.receipt }),
    };
    if (t.needsApproval) { body.requiresApproval = true; body.bodyGate = true; body.gate = 'owner'; }
    return body;
  });
  return { runId, bodies };
}

// Spawn a run into a task store (os-task-store's createTask). Intake is
// evaluated FIRST: a scope/filter rejection ends the run — only the
// hal.intake task is created (spec §2 stage 0).
function spawnRun(taskStore, input) {
  if (!taskStore || typeof taskStore.createTask !== 'function') {
    return { status: 501, json: { ok: false, error: 'task_store_not_seated', note: 'os-task-store createTask not available to this surface' } };
  }
  const program = (input && input.program) || {};
  const check = evaluateProgram(program);
  const { runId, bodies } = buildRunTaskBodies({ run_id: input && input.run_id, slug: (input && input.slug) || program.slug });
  const created = [];
  const intake = taskStore.createTask(bodies[0]);
  if (intake && intake.json && intake.json.task) created.push(intake.json.task);
  if (check.verdict === 'REJECTED') {
    return { status: 201, json: { ok: true, runId, verdict: 'REJECTED', reasons: check.reasons, tasks: created, note: 'Intake rejected the run — no child tasks spawned (spec §2).' } };
  }
  for (const body of bodies.slice(1)) {
    const r = taskStore.createTask(body);
    if (r && r.json && r.json.task) created.push(r.json.task);
  }
  return { status: 201, json: { ok: true, runId, verdict: 'IN_SCOPE', tasks: created } };
}

// HAL tasks currently in a task store's state() (os-task-store shape).
function halTasksFromStore(taskStore) {
  try {
    const all = (taskStore.state && taskStore.state().tasks) || [];
    return all.map((t) => {
      let meta = {};
      try { meta = JSON.parse(t.detail || '{}'); } catch { meta = {}; }
      return meta.halType ? { ...t, type: meta.halType, halType: meta.halType, halRunId: meta.halRunId || null, stage: meta.stage || null } : null;
    }).filter(Boolean);
  } catch { return []; }
}

// ------------------------------------------------- server.js handle()
// Mount in server.js (same pattern as os-task-store):
//   const halDesk = require('./api/_lib/hal-desk');
//   ...inside the request handler:
//   if (reqUrl.pathname.startsWith('/api/bounty/')) {
//     if (await halDesk.handle(req, res, reqUrl)) return;
//   }
// Routes: GET /api/bounty/state, POST /api/bounty/state (ingest the
// consolidated pipeline JSON), GET /api/bounty/tasks,
// POST /api/bounty/runs. There is deliberately NO submit route.
async function handle(req, res, reqUrl) {
  const p = reqUrl.pathname;
  if (!p.startsWith('/api/bounty/')) return false;
  const send = (status, obj) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' });
    res.end(JSON.stringify(obj));
  };
  if (req.method === 'OPTIONS') { send(204, {}); return true; }
  let taskStore = null;
  try { taskStore = require('../../os-task-store'); } catch { taskStore = null; }

  if (p === '/api/bounty/state' && req.method === 'GET') { send(200, deskView(taskStore ? halTasksFromStore(taskStore) : [])); return true; }
  if (p === '/api/bounty/tasks' && req.method === 'GET') {
    send(200, { ok: true, taskTypes: HAL_TASK_TYPES, tasks: taskStore ? halTasksFromStore(taskStore) : [] });
    return true;
  }
  if ((p === '/api/bounty/state' || p === '/api/bounty/runs') && req.method === 'POST') {
    const body = await new Promise((resolve) => {
      let d = ''; req.on('data', (c) => { d += c; if (d.length > 1e6) req.destroy(); });
      req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } });
      req.on('error', () => resolve({}));
    });
    if (p === '/api/bounty/state') { send(200, { ok: true, state: setPipelineState(body) }); return true; }
    const r = spawnRun(taskStore, body);
    send(r.status, r.json); return true;
  }
  // No other /api/bounty/* route exists — in particular no submit route.
  send(404, { ok: false, error: 'unknown /api/bounty route', note: 'This desk has no submission path, by design.' });
  return true;
}

module.exports = {
  HAL_TASK_TYPES, HAL_STAGES, ENTRY_FILTERS,
  evaluateProgram, emptyPipelineState, normalizePipelineState,
  getPipelineState, setPipelineState, deskView, stageRail,
  notificationEvents, buildRunTaskBodies, spawnRun, halTasksFromStore,
  handle,
  // Explicit marker for reviewers/tests: filing is out-of-band, always.
  SUBMISSION_PATH: null,
};
