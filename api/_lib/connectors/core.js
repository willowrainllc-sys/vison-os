// Vision connector core — Lane B, 2026-12-25; Allow/Deny model 2026-12-26.
// OAuth framework + token-storage interface + Allow/Deny permission gates.
// Anthony directive: fully autonomous — Allow or Deny, never Ask, except
// money/credit. Rules (same as the live MCP connector, extended to providers):
//  - Secrets live ONLY in env or the vault service. Never in code, args,
//    responses, or logs. This file reads env var values and never echoes them.
//  - Authenticated owner (owner key header x-vision-approval-token matching
//    env-only VISION_OWNER_APPROVAL_TOKEN, timing-safe, or owner session)
//    + non-money = permission:'allow': executes autonomously when a provider
//    token is seated; not seated => executed:false, permission:'allow',
//    status:'backend_not_seated'.
//  - Unauthenticated / wrong key = permission:'deny', status:'denied',
//    executed:false. NEVER approval_required for non-money.
//  - Money/credit only (payments, charges, refunds, purchases,
//    subscriptions, checkout, trading, billing, credit) = permission:'ask',
//    status:'ask_money', human approval required.
//  - Secrets/passwords/OTP/seed phrases/biometrics and legal signing/filing
//    = permission:'deny', human_only:true (deny, not ask).
//  - Account reads need a seated provider token; unauthenticated callers get
//    executed:false/auth_required and no account data. Connection status
//    (connected or not) is hidden from unauthenticated callers.
'use strict';
const crypto = require('crypto');
const { byId, envNames, tokenEnvName } = require('./registry');
const { isOwner } = require('../owner');

const env = (n) => process.env[n] || '';
const sha = (v) => crypto.createHash('sha256').update(String(v)).digest();

function redact(s) {
  return String(s == null ? '' : s)
    .replace(/(password|passwd|secret|token|api[_-]?key|authorization|seed phrase|private key|card number|cvv|client_secret|access_token|refresh_token)\s*[:=]\s*\S+/gi, '$1=[redacted]')
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]{8,}/g, 'Bearer [redacted]')
    .slice(0, 2000);
}
function stripSecrets(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (/token|password|secret|seed|private|api[_-]?key|cvv/i.test(k)) continue;
    out[k] = v;
  }
  return out;
}

// ---------- Allow/Deny gates (Ask only money/credit) ----------
function ownerVerified(req) {
  if (isOwner(req)) return { verified: true }; // owner key header or owner session
  const expected = env('VISION_OWNER_APPROVAL_TOKEN');
  const h = (req && req.headers) || {};
  const supplied = String(h['x-vision-approval-token'] || '');
  if (!expected) return { verified: false, reason: 'owner key env (VISION_OWNER_APPROVAL_TOKEN) not seated on this endpoint and no owner session' };
  if (!supplied) return { verified: false, reason: 'unauthenticated: no owner key header (x-vision-approval-token) and no owner session' };
  return crypto.timingSafeEqual(sha(supplied), sha(expected))
    ? { verified: true }
    : { verified: false, reason: 'owner key did not match the env-seated owner key' };
}
const MONEY_GATES = ['payment', 'money', 'credit', 'trading', 'subscription', 'billing', 'refund', 'purchase', 'checkout'];
const DENY_GATES = ['legal', 'biometric', 'secrets', 'seed_phrase'];
const BODY_GATES = [...MONEY_GATES, ...DENY_GATES];
function gatePermission(gate) { return MONEY_GATES.includes(gate) ? 'ask' : 'deny'; }
function bodyGate(actionId, args) {
  const cat = String((args && args.category) || '').toLowerCase();
  if (BODY_GATES.includes(cat)) return cat;
  const blob = (actionId + ' ' + JSON.stringify(stripSecrets(args))).toLowerCase();
  if (/seed phrase|mnemonic|private key|recovery phrase/.test(blob)) return 'seed_phrase';
  if (/biometric|face ?id|touch ?id|fingerprint/.test(blob)) return 'biometric';
  if (/password|one-time code|2fa code|verification code|otp code/.test(blob)) return 'secrets';
  if (/sign (the )?(contract|agreement|lease|document)|legal filing|file (a )?(lawsuit|claim in court)|notar/.test(blob)) return 'legal';
  if (/\b(refund|refunds|payout|pay|payment|payments|checkout|purchase|purchases|buy now|buy this|wire transfer|send money|subscription|billing|capture_payment|create_charge|charge (my|the|a|his|her|their) (card|account)|credit (card|line|limit|account|check|application)|trading|trade (stocks|crypto|options|shares))\b/.test(blob)) return 'payment';
  return null;
}

// ---------- token storage interface (env / vault only) ----------
// Token record shape (vault-side only): {access_token, refresh_token?,
// expires_at?, scope?, token_type?, obtained_at}. Callers outside this file
// receive meta only: {source, expires_at, scope} — never the token itself,
// except executeAction which uses it in-process to call the provider.
function vaultSeated() {
  const u = env('VISION_CONNECTOR_VAULT_URL');
  return /^https:\/\//.test(u) && !!env('VISION_CONNECTOR_VAULT_TOKEN');
}
async function vaultCall(method, id, record) {
  const base = env('VISION_CONNECTOR_VAULT_URL').replace(/\/$/, '');
  const r = await fetch(base + '/tokens/' + encodeURIComponent(id), {
    method,
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env('VISION_CONNECTOR_VAULT_TOKEN') },
    body: record ? JSON.stringify(record) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('vault HTTP ' + r.status);
  return method === 'GET' ? r.json() : { ok: true };
}
const tokenStore = {
  // -> {record, source:'vault'|'env'} | null. Env fallback is read-only:
  // VISION_CONNECTOR_TOKEN_<ID>, or the provider API-key env for api_key auth.
  async get(connector) {
    if (vaultSeated()) {
      try {
        const rec = await vaultCall('GET', connector.id);
        if (rec && rec.access_token) return { record: rec, source: 'vault' };
      } catch (e) { /* fall through to env; status reports vault error separately */ }
    }
    const envToken = env(tokenEnvName(connector)) || (connector.auth === 'api_key' ? env(connector.apiKeyEnv) : '');
    if (envToken) return { record: { access_token: envToken, token_type: 'Bearer' }, source: 'env' };
    return null;
  },
  // Persisting is vault-only. Without a seated vault we refuse to store and
  // say so — tokens are never written to disk, memory caches, or responses.
  async put(connector, record) {
    if (!vaultSeated()) return { stored: false, reason: 'vault_not_seated', env_required: ['VISION_CONNECTOR_VAULT_URL (https)', 'VISION_CONNECTOR_VAULT_TOKEN'] };
    await vaultCall('PUT', connector.id, record);
    return { stored: true, source: 'vault' };
  },
  async remove(connector) {
    if (!vaultSeated()) return { removed: false, reason: 'vault_not_seated' };
    await vaultCall('DELETE', connector.id);
    return { removed: true };
  },
  meta(found) {
    if (!found) return null;
    const r = found.record;
    return { source: found.source, expires_at: r.expires_at || null, scope: r.scope || null, obtained_at: r.obtained_at || null, has_refresh_token: !!r.refresh_token };
  },
};

// ---------- OAuth state (encrypted, stateless; carries PKCE verifier) ----------
function stateKey() {
  const material = env('VISION_CONNECTOR_STATE_SECRET') || env('VISION_OWNER_APPROVAL_TOKEN');
  return material ? sha('vision-connector-state:' + material) : null;
}
function sealState(payload) {
  const key = stateKey();
  if (!key) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ct]).toString('base64url');
}
function openState(state) {
  const key = stateKey();
  if (!key || !state) return null;
  try {
    const buf = Buffer.from(String(state), 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    const payload = JSON.parse(Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch { return null; }
}
const pkcePair = () => {
  const verifier = crypto.randomBytes(32).toString('base64url');
  return { verifier, challenge: crypto.createHash('sha256').update(verifier).digest('base64url') };
};

function originOf(req) {
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || 'vision.anthonyasi.com';
  const proto = (req.headers && req.headers['x-forwarded-proto']) || 'https';
  return env('VISION_PUBLIC_ORIGIN').replace(/\/$/, '') || proto + '://' + host;
}
const redirectUri = (req, c) => originOf(req) + '/api/connectors/' + c.id + '/callback';
const validShop = (s) => /^[a-z0-9][a-z0-9-]*$/.test(String(s || ''));
const fillShop = (url, shop) => url.replace('{shop}', shop);

function clientCreds(c) {
  if (c.auth !== 'oauth2') return null;
  const id = env(c.envPrefix + '_OAUTH_CLIENT_ID'), secret = env(c.envPrefix + '_OAUTH_CLIENT_SECRET');
  return id && secret ? { id, secret } : null;
}
function configured(c) {
  return c.auth === 'api_key' ? !!env(c.apiKeyEnv) || !!env(tokenEnvName(c)) : !!clientCreds(c);
}

// Build provider authorize URL, or an honest setup_required object.
function buildAuthorize(req, c, query) {
  if (c.auth !== 'oauth2') return { error: 'api_key_connector', executed: false, next_step: 'Seat ' + c.apiKeyEnv + ' in env (or vault token ' + tokenEnvName(c) + '); no OAuth flow for this connector.' };
  const creds = clientCreds(c);
  if (!creds) return { error: 'oauth_app_not_seated', executed: false, connector: c.id, env_required: envNames(c), redirect_uri_to_register: redirectUri(req, c), scopes: c.scopes, next_step: 'Create the provider OAuth app, register the redirect URI, seat the client id/secret env names above (values env/vault only, never chat), then retry authorize.' };
  if (!stateKey()) return { error: 'state_secret_not_seated', executed: false, connector: c.id, env_required: ['VISION_CONNECTOR_STATE_SECRET (or VISION_OWNER_APPROVAL_TOKEN)'], next_step: 'Seat the state secret env so OAuth state + PKCE verifier can be sealed; refusing an unprotected flow.' };
  let shop = null;
  if (c.shopScoped) {
    shop = String((query && query.shop) || '');
    if (!validShop(shop)) return { error: 'valid_shop_required', executed: false, connector: c.id, next_step: 'Pass ?shop=<store> (lowercase letters, digits, hyphens) for the per-shop install.' };
  }
  const pkce = c.pkce ? pkcePair() : null;
  const state = sealState({ id: c.id, shop, verifier: pkce ? pkce.verifier : null, nonce: crypto.randomBytes(8).toString('hex'), exp: Date.now() + 10 * 60 * 1000 });
  const u = new URL(fillShop(c.authorizeUrl, shop || ''));
  u.searchParams.set('client_id', creds.id);
  u.searchParams.set('redirect_uri', redirectUri(req, c));
  u.searchParams.set('response_type', 'code');
  if (c.scopes.length) u.searchParams.set('scope', c.scopes.join(c.id === 'facebook' || c.id === 'messenger' || c.id === 'whatsapp' ? ',' : ' '));
  u.searchParams.set('state', state);
  for (const [k, v] of Object.entries(c.authorizeParams || {})) u.searchParams.set(k, v);
  if (pkce) { u.searchParams.set('code_challenge', pkce.challenge); u.searchParams.set('code_challenge_method', 'S256'); }
  return { url: u.toString(), scopes: c.scopes, redirect_uri: redirectUri(req, c) };
}

// Exchange code (or refresh) at provider token endpoint. Returns record or throws.
async function tokenExchange(c, params, shop) {
  const creds = clientCreds(c);
  if (!creds) throw new Error('oauth app env not seated for ' + c.id);
  const body = new URLSearchParams(params);
  const headers = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' };
  if (c.tokenAuth === 'basic') headers.authorization = 'Basic ' + Buffer.from(creds.id + ':' + creds.secret).toString('base64');
  else { body.set('client_id', creds.id); body.set('client_secret', creds.secret); }
  const r = await fetch(fillShop(c.tokenUrl, shop || ''), { method: 'POST', headers, body, signal: AbortSignal.timeout(20000) });
  const text = await r.text();
  let j = null; try { j = JSON.parse(text); } catch { /* form-encoded (GitHub) */ }
  if (!j) j = Object.fromEntries(new URLSearchParams(text));
  const access = j.access_token || (j.authed_user && j.authed_user.access_token) || (j.bot && j.bot.bot_access_token);
  if (!r.ok || !access) throw new Error('token exchange failed HTTP ' + r.status + ': ' + redact(j.error_description || j.error || 'no access_token in response'));
  return {
    access_token: access,
    refresh_token: j.refresh_token || null,
    token_type: j.token_type || 'Bearer',
    scope: j.scope || c.scopes.join(' '),
    expires_at: j.expires_in ? new Date(Date.now() + Number(j.expires_in) * 1000).toISOString() : null,
    obtained_at: new Date().toISOString(),
    shop: shop || null,
  };
}

// Refresh in place when expired and a refresh token + vault exist.
async function freshToken(c, found) {
  const rec = found.record;
  if (!rec.expires_at || Date.parse(rec.expires_at) > Date.now() + 60000) return found;
  if (!rec.refresh_token || c.auth !== 'oauth2') return found;
  const next = await tokenExchange(c, { grant_type: 'refresh_token', refresh_token: rec.refresh_token }, rec.shop);
  next.refresh_token = next.refresh_token || rec.refresh_token;
  if (found.source === 'vault') await tokenStore.put(c, next);
  return { record: next, source: found.source };
}

// ---------- action execution (allowlist only) ----------
function fillTemplate(url, params) {
  const missing = [];
  const filled = url.replace(/\{(\w+)\}/g, (m, k) => {
    const v = params && params[k];
    if (v == null || v === '') { missing.push(k); return m; }
    return encodeURIComponent(String(v));
  });
  return { url: filled, missing };
}
async function executeAction(req, c, actionId, args) {
  const action = c.actions.find((a) => a.id === actionId);
  if (!action) return { http: 404, body: { executed: false, permission: 'deny', error: 'unknown_action', status: 'denied_unknown_action', connector: c.id, actions: c.actions.map((a) => a.id) } };
  const safeArgs = stripSecrets(args);
  const base = { connector: c.id, action: action.id, kind: action.kind };
  const gate = bodyGate(action.id, safeArgs);
  if (gate && gatePermission(gate) === 'ask') return { http: 200, body: { ...base, executed: false, permission: 'ask', approval_required: true, human_only: false, body_gate: gate, status: 'ask_money', next_step: 'Money/credit is the only Ask: Anthony must approve this exact money action himself. Vision does not execute money/credit autonomously. Nothing was charged, paid, purchased or traded.' } };
  if (gate) return { http: 200, body: { ...base, executed: false, permission: 'deny', human_only: true, body_gate: gate, status: 'denied_human_only', next_step: 'Denied, human-only (' + gate + '): Anthony does this step himself. Vision prepares everything up to it. This is a Deny, not an Ask.' } };
  {
    const auth = ownerVerified(req);
    if (!auth.verified) return { http: 200, body: { ...base, executed: false, permission: 'deny', human_only: false, status: 'denied', reason: auth.reason, required_auth: 'Authenticated owner only: owner key header x-vision-approval-token matching env-only VISION_OWNER_APPROVAL_TOKEN, or owner session. Non-money actions are Allow/Deny only — no Ask/approval step.', next_step: 'Nothing was executed, sent, posted, or charged. Authenticate as the owner and retry; owner + non-money is Allow and runs autonomously.' } };
  }
  const found = await tokenStore.get(c);
  if (!found) return { http: 200, body: { ...base, executed: false, permission: 'allow', owner_verified: true, status: 'backend_not_seated', reason: 'Owner Allow, but no seated provider token for ' + c.id + ' (vault or env), so there is no honest executor here. Listing in the registry is not a connection. Allowed, not executed, and not an Ask.', next_step: c.auth === 'oauth2' ? 'Seat ' + envNames(c).join(' + ') + ', then GET /api/connectors/' + c.id + '/authorize and grant consent; token lands in the vault. Then owner actions execute autonomously.' : 'Seat ' + c.apiKeyEnv + ' env (values env/vault only, never chat). Then owner actions execute autonomously.' } };
  const params = { ...(safeArgs.params || {}), ...safeArgs };
  if (c.shopScoped && !params.shop && found.record.shop) params.shop = found.record.shop;
  if (c.shopScoped && !validShop(params.shop)) return { http: 400, body: { ...base, executed: false, permission: 'allow', owner_verified: true, error: 'valid_shop_required', status: 'invalid_params' } };
  const { url, missing } = fillTemplate(action.url, params);
  if (missing.length) return { http: 400, body: { ...base, executed: false, permission: 'allow', owner_verified: true, error: 'missing_params', status: 'invalid_params', missing } };
  let live;
  try { live = await freshToken(c, found); }
  catch (e) { return { http: 200, body: { ...base, executed: false, permission: 'allow', owner_verified: true, status: 'token_refresh_failed', reason: redact(e.message), next_step: 'Reconnect via /api/connectors/' + c.id + '/authorize.' } }; }
  const headers = { authorization: 'Bearer ' + live.record.access_token, accept: 'application/json' };
  if (c.id === 'notion') headers['notion-version'] = '2022-06-28';
  if (c.id === 'square') headers['square-version'] = '2024-10-17';
  if (c.id === 'twilio') headers.authorization = 'Basic ' + Buffer.from(String(params.accountSid || env('TWILIO_ACCOUNT_SID')) + ':' + live.record.access_token).toString('base64');
  const hasBody = !['GET', 'DELETE'].includes(action.method) && safeArgs.body != null;
  if (hasBody) headers['content-type'] = 'application/json';
  try {
    const r = await fetch(url, { method: action.method, headers, body: hasBody ? JSON.stringify(safeArgs.body) : undefined, signal: AbortSignal.timeout(30000) });
    const text = (await r.text()).slice(0, 20000);
    let parsed = null; try { parsed = JSON.parse(text); } catch { /* keep text */ }
    if (!r.ok) return { http: 200, body: { ...base, executed: false, permission: 'allow', owner_verified: true, status: 'provider_error', provider_http_status: r.status, provider_response: redact(parsed ? JSON.stringify(parsed) : text), next_step: 'Provider refused; do not claim this action happened.' } };
    return { http: 200, body: { ...base, executed: true, permission: 'allow', owner_verified: true, status: 'executed', token_source: live.source, provider_http_status: r.status, result: parsed != null ? JSON.parse(redact(JSON.stringify(parsed))) : redact(text) } };
  } catch (e) {
    return { http: 200, body: { ...base, executed: false, permission: 'allow', owner_verified: true, status: 'provider_unreachable', reason: redact(e.message) } };
  }
}

// Status view. Unauthenticated: configured booleans + env NAMES only,
// connected hidden. Owner: connected + token meta (never token).
async function statusView(req, c) {
  const owner = ownerVerified(req).verified;
  const view = {
    id: c.id, name: c.name, group: c.group, auth: c.auth,
    oauth_app_configured: c.auth === 'oauth2' ? configured(c) : null,
    api_key_configured: c.auth === 'api_key' ? configured(c) : null,
    vault_seated: vaultSeated(),
    env_required: envNames(c),
    scopes: c.scopes,
    connected: owner ? false : null,
    permission_model: 'allow_deny_ask_money_only',
    connected_note: owner ? undefined : 'hidden from unauthenticated callers; send x-vision-approval-token (owner key) or use owner session to see connection state',
  };
  if (owner) {
    const found = await tokenStore.get(c);
    view.connected = !!found;
    view.token_meta = tokenStore.meta(found);
  }
  return view;
}

// Shared handler helpers for the route files.
function send(res, http, body) { return res.status(http).json(body); }
function lookup(req, res) {
  const id = String((req.query && req.query.id) || '');
  const c = byId[id];
  if (!c) { send(res, 404, { executed: false, error: 'unknown_connector', connector: id, known: Object.keys(byId) }); return null; }
  return c;
}
function readBody(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  return b || {};
}
function cors(res) {
  res.setHeader('Access-Control-Allow-Headers', 'content-type, x-vision-approval-token');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
}

module.exports = {
  redact, stripSecrets, ownerVerified, approvalVerified: ownerVerified, bodyGate, gatePermission, MONEY_GATES, DENY_GATES, tokenStore, vaultSeated,
  sealState, openState, buildAuthorize, tokenExchange, executeAction,
  statusView, configured, redirectUri, validShop, send, lookup, readBody, cors,
};
