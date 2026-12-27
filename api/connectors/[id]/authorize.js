// GET /api/connectors/{id}/authorize — start OAuth (302 to provider).
// Unseated app/state secret => honest 501 setup_required, no fake flow.
// ?format=json returns the authorize URL instead of redirecting.
'use strict';
const { buildAuthorize, send, lookup, cors, ownerVerified } = require('../../_lib/connectors/core');
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return send(res, 405, { executed: false, error: 'method_not_allowed' });
  const c = lookup(req, res); if (!c) return;
  if (!ownerVerified(req).verified) return send(res, 401, { executed: false, permission: 'deny', status: 'denied', error: 'owner_sign_in_required', next_step: 'Connector consent is owner-only. Sign in at /owner first; strangers cannot connect accounts into Vision.' });
  const built = buildAuthorize(req, c, req.query || {});
  if (built.error) return send(res, 501, { ...built, permission: 'allow', owner_verified: true, status: 'backend_not_seated' });
  if ((req.query || {}).format === 'json') return send(res, 200, { connector: c.id, authorize_url: built.url, scopes: built.scopes, redirect_uri: built.redirect_uri });
  res.setHeader('Location', built.url);
  return res.status(302).end();
};
