// GET /api/connectors/{id}/status — one connector. Connected state and
// token meta only for the owner (owner key / owner session); token never returned.
// DELETE (owner key) disconnects: removes the vault token.
'use strict';
const { statusView, ownerVerified, tokenStore, send, lookup, cors } = require('../../_lib/connectors/core');
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  const c = lookup(req, res); if (!c) return;
  if (req.method === 'GET') return send(res, 200, await statusView(req, c));
  if (req.method === 'DELETE') {
    const auth = ownerVerified(req);
    if (!auth.verified) return send(res, 200, { connector: c.id, executed: false, permission: 'deny', status: 'denied', reason: auth.reason });
    const r = await tokenStore.remove(c);
    return send(res, 200, { connector: c.id, executed: r.removed, permission: 'allow', owner_verified: true, status: r.removed ? 'disconnected_vault_token_removed' : 'backend_not_seated', note: 'Env-seated tokens are removed by unseating the env var, not here.' });
  }
  return send(res, 405, { executed: false, error: 'method_not_allowed' });
};
