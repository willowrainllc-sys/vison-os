// /api/connectors/{id}/[...slug] — connector OAuth + action router.
// Consolidated 2026-12-30 from the four single-route files
// ([id]/authorize.js, [id]/callback.js, [id]/status.js, [id]/action.js)
// — Vercel Hobby 12-function limit; Selena QA blocker on head 1916e5a8.
// Routes are unchanged:
//   GET    /api/connectors/{id}/authorize
//   GET    /api/connectors/{id}/callback
//   GET|DELETE /api/connectors/{id}/status
//   POST   /api/connectors/{id}/action
// Handlers are the original files verbatim (same directory depth, so the
// ../../_lib requires are untouched), dispatched on the first slug
// segment. The connector id still comes from req.query.id via lookup().
'use strict';
const { executeAction, readBody, buildAuthorize, openState, tokenExchange, tokenStore,
  statusView, ownerVerified, send, lookup, cors, redact } = require('../../_lib/connectors/core');

// GET /api/connectors/{id}/authorize — start OAuth (302 to provider).
// Unseated app/state secret => honest 501 setup_required, no fake flow.
// ?format=json returns the authorize URL instead of redirecting.
const handleAuthorize = async (req, res) => {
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

// GET /api/connectors/{id}/callback — OAuth redirect target.
// Verifies sealed state, exchanges code, stores token in VAULT ONLY.
// No vault seated => token is dropped, connected:false said plainly.
// Token values are never echoed in any response.
const handleCallback = async (req, res) => {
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

// GET /api/connectors/{id}/status — one connector. Connected state and
// token meta only for the owner (owner key / owner session); token never returned.
// DELETE (owner key) disconnects: removes the vault token.
const handleStatus = async (req, res) => {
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

// POST /api/connectors/{id}/action {action, params?, body?, category?}
// Allowlisted actions only. Allow/Deny only, never Ask except money/credit:
// owner + non-money = permission:'allow' (autonomous when provider token
// seated, else status:'backend_not_seated'); unauthenticated =
// permission:'deny', status:'denied', executed:false; money/credit =
// permission:'ask', status:'ask_money'; secrets/biometrics/seed/legal =
// permission:'deny', human_only:true. Account reads also need owner + token.
const handleAction = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return send(res, 405, { executed: false, permission: 'deny', status: 'denied', error: 'method_not_allowed' });
  const c = lookup(req, res); if (!c) return;
  const body = readBody(req);
  if (!body.action) return send(res, 400, { executed: false, permission: 'deny', status: 'denied', error: 'action_required', actions: c.actions.map((a) => a.id) });
  const { http, body: out } = await executeAction(req, c, String(body.action), body);
  return send(res, http, out);
};

const HANDLERS = { authorize: handleAuthorize, callback: handleCallback, status: handleStatus, action: handleAction };
module.exports = async (req, res) => {
  const slug = (req.query && req.query.slug) || [];
  const segs = Array.isArray(slug) ? slug : String(slug).split('/').filter(Boolean);
  const fn = segs.length === 1 ? HANDLERS[segs[0]] : null;
  if (!fn) {
    cors(res);
    if (req.method === 'OPTIONS') return res.status(204).end();
    return send(res, 404, { executed: false, error: 'unknown_connector_route', known: Object.keys(HANDLERS) });
  }
  return fn(req, res);
};
