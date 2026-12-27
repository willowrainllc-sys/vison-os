// GET /api/connectors — registry catalog (public read, no account data).
// Listing != connected. Connection state is hidden unauthenticated.
'use strict';
const { CONNECTORS, GROUPS, publicView } = require('../_lib/connectors/registry');
const { statusView, send, cors, ownerVerified } = require('../_lib/connectors/core');
module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return send(res, 405, { executed: false, error: 'method_not_allowed' });
  const group = req.query && req.query.group;
  const list = CONNECTORS.filter((c) => !group || c.group === group);
  const connectors = [];
  const owner = ownerVerified(req).verified;
  for (const c of list) connectors.push(owner ? { ...publicView(c), status: await statusView(req, c) } : { id: c.id, name: c.name, group: c.group });
  return send(res, 200, {
    app: 'Vision', surface: 'connector_registry', version: '1.0.0-lane-b',
    count: connectors.length, groups: GROUPS,
    honesty: 'Registry listing is not a connection. A connector works only after its OAuth app env is seated + Anthony grants consent (token in vault), or its API-key env is seated. Permission model: Allow/Deny only, never Ask except money/credit: authenticated owner (owner key header x-vision-approval-token matching env-only VISION_OWNER_APPROVAL_TOKEN, or owner session) + non-money = permission allow, executes autonomously when the backend/provider credential is seated, otherwise executed:false + permission allow + status backend_not_seated. Unauthenticated/wrong key = permission deny + status denied + executed:false (never approval_required). Money/credit only (payments, charges, refunds, purchases, subscriptions, checkout, trading, billing, credit) = permission ask + status ask_money, human approval required. Secrets/passwords/one-time codes/seed phrases/biometrics and legal signing/filing = permission deny + human_only true.',
    permission_model: 'allow_deny_ask_money_only',
    routes: { authorize: 'GET /api/connectors/{id}/authorize', callback: 'GET /api/connectors/{id}/callback', status: 'GET /api/connectors/{id}/status', action: 'POST /api/connectors/{id}/action {action, params, body, category?}' },
    connectors,
  });
};
