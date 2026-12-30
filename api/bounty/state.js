// GET /api/bounty/state — Red Hat Team Desk (HAL) pipeline state.
// Serves the consolidated HAL pipeline shape (programs in intake, hunts
// in progress, READY_TO_FILE packages at the Governor gate) plus the
// hal.* task view from os-task-store. Public read of pipeline state;
// no account data, no credentials. There is no POST/submit surface on
// this route — the desk never submits to a live program.
'use <MASKED_USER_ID_001>ict';

const halDesk = require('../_lib/hal-desk');
const { send, cors } = require('../_lib/connectors/core');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return send(res, 405, { executed: false, error: 'method_not_allowed', note: 'The HAL desk is read-only here; filing happens outside Vision.' });
  let tasks = [];
  try { tasks = halDesk.halTasksFromStore(require('../../os-task-store')); } catch { tasks = []; }
  return send(res, 200, halDesk.deskView(tasks));
};
