// POST /api/connectors/{id}/action {action, params?, body?, category?}
// Allowlisted actions only. Allow/Deny only, never Ask except money/credit:
// owner + non-money = permission:'allow' (autonomous when provider token
// seated, else status:'backend_not_seated'); unauthenticated =
// permission:'deny', status:'denied', executed:false; money/credit =
// permission:'ask', status:'ask_money'; secrets/biometrics/seed/legal =
// permission:'deny', human_only:true. Account reads also need owner + token.
'use strict';
const { executeAction, readBody, send, lookup, cors } = require('../../_lib/connectors/core');
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return send(res, 405, { executed: false, permission: 'deny', status: 'denied', error: 'method_not_allowed' });
  const c = lookup(req, res); if (!c) return;
  const body = readBody(req);
  if (!body.action) return send(res, 400, { executed: false, permission: 'deny', status: 'denied', error: 'action_required', actions: c.actions.map((a) => a.id) });
  const { http, body: out } = await executeAction(req, c, String(body.action), body);
  return send(res, http, out);
};
