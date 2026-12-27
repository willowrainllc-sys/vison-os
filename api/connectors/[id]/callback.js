// GET /api/connectors/{id}/callback — OAuth redirect target.
// Verifies sealed state, exchanges code, stores token in VAULT ONLY.
// No vault seated => token is dropped, connected:false said plainly.
// Token values are never echoed in any response.
'use strict';
const { openState, tokenExchange, tokenStore, send, lookup, cors, redact } = require('../../_lib/connectors/core');
module.exports = async (req, res) => {
  cors(res);
  if (req.method !== 'GET') return send(res, 405, { executed: false, error: 'method_not_allowed' });
  const c = lookup(req, res); if (!c) return;
  const q = req.query || {};
  if (q.error) return send(res, 200, { connector: c.id, connected: false, executed: false, status: 'consent_denied_or_error', provider_error: redact(q.error), next_step: 'Anthony can retry authorize and grant consent.' });
  const state = openState(q.state);
  if (!state || state.id !== c.id) return send(res, 400, { connector: c.id, connected: false, executed: false, status: 'invalid_or_expired_state', next_step: 'Restart from /api/connectors/' + c.id + '/authorize (state lives 10 minutes).' });
  if (!q.code) return send(res, 400, { connector: c.id, connected: false, executed: false, status: 'missing_code' });
  let record;
  try {
    const params = { grant_type: 'authorization_code', code: String(q.code), redirect_uri: (process.env.VISION_PUBLIC_ORIGIN || ('https://' + ((req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || 'vision.anthonyasi.com'))).replace(/\/$/, '') + '/api/connectors/' + c.id + '/callback' };
    if (state.verifier) params.code_verifier = state.verifier;
    record = await tokenExchange(c, params, state.shop);
  } catch (e) {
    return send(res, 200, { connector: c.id, connected: false, executed: false, status: 'token_exchange_failed', reason: redact(e.message) });
  }
  const stored = await tokenStore.put(c, record);
  if (!stored.stored) return send(res, 200, { connector: c.id, connected: false, executed: false, status: 'token_received_storage_not_seated', token_received: true, token_stored: false, env_required: stored.env_required, next_step: 'Consent worked but no vault is seated, so the token was dropped (never echoed or disk-written). Seat VISION_CONNECTOR_VAULT_URL (https) + VISION_CONNECTOR_VAULT_TOKEN, then reconnect.' });
  return send(res, 200, { connector: c.id, connected: true, executed: false, status: 'connected', token_source: 'vault', scope: record.scope, expires_at: record.expires_at, next_step: 'Connected. Owner actions now run autonomously under Allow/Deny (Ask only money/credit; secrets Deny human-only).' });
};
