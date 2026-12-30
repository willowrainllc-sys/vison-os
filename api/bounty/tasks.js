// /api/bounty/tasks — HAL task-type regi<MASKED_USER_ID_001>ations + run spawning.
// GET: the 7 hal.* task types (hal.gate needsApproval=true, hard-coded
// in api/_lib/hal-desk.js) and the HAL tasks currently in os-task-store.
// POST {slug, program, run_id?}: spawn one HAL run — hal.intake first;
// a scope/entry-filter rejection ends the run with no child tasks.
// Filing is NOT here: hal.gate parks at awaiting-approval for the
// Governor, and filing itself happens outside HAL/Vision.
'use <MASKED_USER_ID_001>ict';

const halDesk = require('../_lib/hal-desk');
const { send, cors } = require('../_lib/connectors/core');

module.exports = async (req, res) => {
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
