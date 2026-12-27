// GET /api/connectors/status — aggregate status. Unauthenticated callers see
// configured booleans + env NAMES only; connected state needs owner key.
'use strict';
const { CONNECTORS } = require('../_lib/connectors/registry');
const { statusView, ownerVerified, vaultSeated, send, cors } = require('../_lib/connectors/core');
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return send(res, 405, { executed: false, error: 'method_not_allowed' });
  const owner = ownerVerified(req).verified;
  if (!owner) return send(res, 401, { executed: false, permission: 'deny', status: 'denied', error: 'owner_sign_in_required', total: CONNECTORS.length });
  const statuses = [];
  for (const c of CONNECTORS) statuses.push(await statusView(req, c));
  return send(res, 200, {
    app: 'Vision', surface: 'connector_status', total: statuses.length,
    vault_seated: vaultSeated(),
    owner_view: owner,
    connected_count: owner ? statuses.filter((s) => s.connected).length : null,
    configured_count: statuses.filter((s) => s.oauth_app_configured || s.api_key_configured).length,
    connectors: statuses,
  });
};
