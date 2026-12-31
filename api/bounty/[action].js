// /api/bounty/[action] — HAL (Red Hat Team Desk) serverless router.
// Consolidated 2026-12-30 from api/bounty/state.js + api/bounty/tasks.js
// (Vercel Hobby 12-function limit; Selena QA blocker on head 1916e5a8).
// Routes are unchanged: GET /api/bounty/state, GET|POST /api/bounty/tasks.
// Both handlers are the original files verbatim, dispatched on the
// [action] segment. There is no submit surface — the desk never submits
// to a live program; hal.gate parks packages for the Governor.
'use strict';

const halDesk = require('../_lib/hal-desk');
const { send, cors } = require('../_lib/connectors/core');

// GET /api/bounty/state — Red Hat Team Desk (HAL) pipeline state.
// Serves the consolidated HAL pipeline shape (programs in intake, hunts
// in progress, READY_TO_FILE packages at the Governor gate) plus the
// hal.* task view from os-task-store. Public read of pipeline state;
// no account data, no credentials. There is no POST/submit surface on
// this route — the desk never submits to a live program.
'use strict';


const handleState = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return send(res, 405, { executed: false, error: 'method_not_allowed', note: 'The HAL desk is read-only here; filing happens outside Vision.' });
  let tasks = [];
  try { tasks = halDesk.halTasksFromStore(require('../../os-task-store')); } catch { tasks = []; }
  return send(res, 200, halDesk.deskView(tasks));
};

// /api/bounty/tasks — HAL task-type registrations + run spawning.
// GET: the 7 hal.* task types (hal.gate needsApproval=true, hard-coded
// in api/_lib/hal-desk.js) and the HAL tasks currently in os-task-store.
// POST {slug, program, run_id?}: spawn one HAL run — hal.intake first;
// a scope/entry-filter rejection ends the run with no child tasks.
// Filing is NOT here: hal.gate parks at awaiting-approval for the
// Governor, and filing itself happens outside HAL/Vision.
'use strict';


const handleTasks = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  let taskStore = null;
  try { taskStore = require('../../os-task-store'); } catch { taskStore = null; }

  if (req.method === 'GET') {
    return send(res, 200, {
      ok: true,
      taskTypes: halDesk.HAL_TASK_TYPES,
      filters: halDesk.ENTRY_FILTERS,
      tasks: taskStore ? halDesk.halTasksFromStore(taskStore) : [],
      store: 'os-task-store (in-memory; resets on restart)',
    });
  }
  if (req.method === 'POST') {
    const r = halDesk.spawnRun(taskStore, req.body || {});
    return send(res, r.status, r.json);
  }
  return send(res, 405, { executed: false, error: 'method_not_allowed' });
};

module.exports = async (req, res) => {
  const action = String((req.query && req.query.action) || '');
  if (action === 'state') return handleState(req, res);
  if (action === 'tasks') return handleTasks(req, res);
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  return send(res, 404, { executed: false, error: 'unknown_bounty_action', known: ['state', 'tasks'] });
};
