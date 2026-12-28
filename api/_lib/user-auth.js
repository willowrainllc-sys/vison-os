// Vision USER login — Google / GitHub only + owner passcode (2026-12-27).
// Phone auth REMOVED (Anthony direction 2026-12-27): no phone form, no SMS
// code, phone ID tokens rejected. Firebase, if seated, is only an alternate
// Google/GitHub popup transport when direct OAuth env is not seated.
// Separate from Anthony's owner deck (/owner, vision_owner cookie) and from
// the Muse MCP connector (/api/connector/mcp): a user session NEVER opens
// /command, /mobile, /api/team, or connector writes. Fail-closed: any
// provider whose env credentials are not seated returns 503 not_seated.
// Env (values in Vercel env / Secure Vault only, never chat/code/logs):
//   VISION_USER_SESSION_SECRET   (required, signs user sessions)
//   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
//   GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET
//   FIREBASE_API_KEY / FIREBASE_AUTH_DOMAIN / FIREBASE_PROJECT_ID / FIREBASE_APP_ID
//   (public web config identifiers; seat in Vercel env, never commit values)
//   FIREBASE_MESSAGING_SENDER_ID (optional)
// Redirect URIs to register with Google/GitHub exactly:
//   https://vision.anthonyasi.com/api/auth/google/callback
//   https://vision.anthonyasi.com/api/auth/github/callback
'use strict';
const crypto = require('crypto');
const ownerLib = require('./owner'); // issues vision_owner cookie for allowlisted owner identities
const sessions = require('./sessions'); // separate saved sessions per user+device (2026-12-26)
const teamWire = require('./team-wire'); // team registry + owner identity (2026-12-26)

const BASE = () => {
  const b = process.env.VISION_PUBLIC_BASE_URL || 'https://vision.anthonyasi.com';
  return /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(b) ? b.replace(/\/$/, '') : 'https://vision.anthonyasi.com';
};
const secret = () => process.env.VISION_USER_SESSION_SECRET || '';
const b64u = buf => Buffer.from(buf).toString('base64url');
const unb64u = s => Buffer.from(String(s), 'base64url');
const sha256 = v => crypto.createHash('sha256').update(String(v)).digest();
function eq(a, b) { return !!a && !!b && crypto.timingSafeEqual(sha256(a), sha256(b)); }
function sign(domain, payloadObj) {
  const p = b64u(JSON.stringify(payloadObj));
  const mac = crypto.createHmac('sha256', secret()).update(domain + '.' + p).digest('base64url');
  return p + '.' + mac;
}
function verify(domain, token) {
  if (!secret() || !token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const mac = crypto.createHmac('sha256', secret()).update(domain + '.' + parts[0]).digest('base64url');
  if (!eq(mac, parts[1])) return null;
  let obj; try { obj = JSON.parse(unb64u(parts[0]).toString('utf8')); } catch { return null; }
  if (!obj || !obj.exp || Date.now() > obj.exp) return null;
  return obj;
}
function cookie(req, name) {
  const c = (req.headers && req.headers.cookie) || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
}
const SESSION_MS = 30 * 24 * 3600 * 1000;
function sessionCookie(user) {
  const now = Date.now();
  const payload = { sub: user.sub, provider: user.provider, email: user.email || null,
    name: user.name || null, avatar: user.avatar || null, iat: now, exp: now + SESSION_MS };
  return 'vision_user=' + encodeURIComponent(sign('vision-user-session', payload)) +
    '; Path=/; Max-Age=' + (SESSION_MS / 1000) + '; HttpOnly; Secure; SameSite=Lax';
}
const clearCookie = name => name + '=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
function safeNext(n) {
  const ok = ['/', '/login', '/download', '/start', '/workspace'];
  return ok.includes(n) ? n : '/workspace';
}
// One login same for everyone (Anthony 2026-12-26): routing is by verified
// identity only. Owner identity -> his deck; everyone else -> their own
// separate workspace, never his deck/team/connectors/data.
async function issueLogin(req, user, deviceRaw) {
  const owner = !!ownerLib.keyMaterial() && isOwnerIdentity(user);
  const record = await sessions.createSession({
    user, role: owner ? 'owner' : 'user',
    deviceRaw: deviceRaw || cookie(req, 'vision_device'),
    userAgent: (req.headers && req.headers['user-agent']) || '' });
  const cookies = [sessions.cookieHeader(record), clearCookie('vision_user')];
  if (owner) cookies.push(ownerLib.issueCookie(record.sid));
  return { record, cookies, owner, next: owner ? '/command' : '/workspace' };
}
// Owner sign-in (2026-12-26): Anthony logs into his own deck with the same
// Google / GitHub buttons as regular users — owner passcode is Anthony-only.
// created. Owner access is granted ONLY when the verified identity matches
// an allowlist seated in env (values never in code/chat):
//   VISION_OWNER_EMAILS          comma list, Google/GitHub verified email
//   VISION_OWNER_GITHUB_LOGINS   comma list, GitHub login
// Empty allowlist = nobody is owner via login (fail closed). A non-owner
// identity still gets a normal user session and never enters the deck.
const envList = name => String(process.env[name] || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
function ownerAllowlist() {
  // Defaults (verified Willow Gmail + GitHub willowrainllc-sys) merged with env.
  return teamWire.ownerAllowlist(process.env);
}
function isOwnerIdentity(user) {
  // Email counts ONLY when emailVerified === true (unverified/public GitHub
  // profile email never opens the deck). See team-wire.js.
  return teamWire.isOwnerIdentity(user, process.env);
}
function safeOwnerNext(n) {
  const ok = ['/command', '/mobile', '/flow'];
  return ok.includes(n) ? n : '/command';
}

function firebaseConfig() {
  return {
    apiKey: process.env.FIREBASE_API_KEY || '',
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    appId: process.env.FIREBASE_APP_ID || '',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || ''
  };
}
function firebaseSeated() {
  const c = firebaseConfig();
  return !!(c.apiKey && c.authDomain && c.projectId && c.appId);
}
function providers() {
  const fb = firebaseSeated();
  const gDirect = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const ghDirect = !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  // Legacy booleans = a route exists to ATTEMPT sign-in. They never prove
  // the Firebase Console provider is enabled: config seated in env cannot
  // see Console toggles or authorized domains. That
  // truth lives in provider_detail below — no fake "seated/working" claim.
  return {
    google: gDirect || fb,
    github: ghDirect || fb,
    google_mode: gDirect ? 'direct' : (fb ? 'firebase' : null),
    github_mode: ghDirect ? 'direct' : (fb ? 'firebase' : null),
    phone: false, // phone auth removed 2026-12-27 — never re-enable here
    phone_auth: 'removed',
    firebase: fb,
    session: !!secret()
  };
}
function providerDetail() {
  const p = providers();
  const fb = p.firebase;
  const detail = (routeReady, mode, directEnv) => ({
    route_ready: !!routeReady,
    mode: mode || null,
    config_seated: mode === 'direct' ? true : fb,
    console_enablement: mode === 'direct' ? 'direct_oauth_env_seated'
      : fb ? 'unverified_until_first_successful_signin' : 'not_seated',
    next_step: routeReady
      ? (mode === 'firebase'
        ? 'Config seated. Provider must also be enabled in Firebase Console; first successful sign-in is the proof. Owner passcode at /owner works regardless.'
        : 'Direct OAuth env seated; register the exact callback URI with the provider.')
      : 'Fastest everyone-login: seat ' + directEnv + ' in Vercel env (direct OAuth, free, no Firebase needed) + register the exact /api/auth callback, redeploy. Or FIREBASE_* + Console enable Google/GitHub. Phone auth is removed. Values never in chat. Owner passcode at /owner works now (owner only).'
  });
  return {
    google: detail(p.google, p.google_mode, 'GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET'),
    github: detail(p.github, p.github_mode, 'GITHUB_CLIENT_ID/GITHUB_CLIENT_SECRET'),
    phone_auth: 'removed',
    methods: ['google', 'github', 'owner-passcode'],
    firebase_config_seated: fb,
    session_secret_seated: p.session
  };
}
// In-memory rate limits (warm instance). OAuth state is single-use signed cookie.
const g = globalThis; if (!g.__visionAuthRate) g.__visionAuthRate = new Map();
function rateLimited(key, max, windowMs) {
  const now = Date.now();
  const arr = (g.__visionAuthRate.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) { g.__visionAuthRate.set(key, arr); return true; }
  arr.push(now); g.__visionAuthRate.set(key, arr);
  if (g.__visionAuthRate.size > 5000) g.__visionAuthRate.clear();
  return false;
}
const clientIp = req => String((req.headers && (req.headers['x-forwarded-for'] || '')) || '').split(',')[0].trim() || 'unknown';
async function fetchJson(url, opts) {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(10000) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
// Google id_token RS256 verification against Google JWKS (no blind trust).
let jwksCache = { at: 0, keys: [] };
async function verifyGoogleIdToken(idToken, nonce) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(unb64u(parts[0]).toString('utf8'));
    payload = JSON.parse(unb64u(parts[1]).toString('utf8'));
  } catch { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  if (Date.now() - jwksCache.at > 3600000 || !jwksCache.keys.length) {
    const { ok, j } = await fetchJson('https://www.googleapis.com/oauth2/v3/certs', {});
    if (!ok || !Array.isArray(j.keys)) return null;
    jwksCache = { at: Date.now(), keys: j.keys };
  }
  const jwk = jwksCache.keys.find(k => k.kid === header.kid);
  if (!jwk) return null;
  let valid = false;
  try {
    const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    valid = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), key, unb64u(parts[2]));
  } catch { return null; }
  if (!valid) return null;
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss)) return null;
  if (payload.aud !== process.env.GOOGLE_CLIENT_ID) return null;
  if (!payload.exp || Date.now() / 1000 > payload.exp) return null;
  if (payload.iat && payload.iat > Date.now() / 1000 + 300) return null;
  if (nonce && payload.nonce !== nonce) return null;
  if (payload.email_verified !== true && payload.email_verified !== 'true') return null;
  if (!payload.sub) return null;
  return payload;
}
function redirect(res, location, cookies) {
  if (cookies && cookies.length) res.setHeader('Set-Cookie', cookies);
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = 302; res.setHeader('Location', location); res.end();
}
function json(res, status, obj, cookies) {
  if (cookies && cookies.length) res.setHeader('Set-Cookie', cookies);
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(obj);
}
function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  return b || {};
}
function csrfOk(req) {
  // Custom header cannot be set by a cross-site form; Origin checked if sent
  // against the public base OR this deployment's own Host (preview domains).
  if ((req.headers && req.headers['x-vision-auth']) !== '1') return false;
  const origin = req.headers && req.headers.origin;
  if (!origin) return true;
  if (origin === BASE()) return true;
  try { return new URL(origin).host === String((req.headers && req.headers.host) || ''); }
  catch { return false; }
}
function startOAuth(req, res, provider, next, intent) {
  const p = providers();
  if (!p.session) return json(res, 503, { ok: false, error: 'session_secret_not_seated', next_step: 'Seat VISION_USER_SESSION_SECRET in Vercel env (never in chat), redeploy, then sign in.' });
  if (!p[provider]) return json(res, 503, { ok: false, error: provider + '_not_seated', next_step: 'Seat the ' + provider + ' OAuth client id/secret in Vercel env (never in chat), register redirect ' + BASE() + '/api/auth/' + provider + '/callback, redeploy. Owner passcode at /owner works now.' });
  // Firebase mode has no direct OAuth client: this GET route cannot start
  // it (client_id would be empty). Fail closed to the login page, where the
  // Firebase popup runs, instead of redirecting to a broken provider URL.
  if (p[provider + '_mode'] !== 'direct') return json(res, 503, { ok: false, error: provider + '_firebase_mode',
    next_step: provider + ' sign-in runs through Firebase on /login (or /owner). Direct OAuth env is not seated.' });
  const state = b64u(crypto.randomBytes(24));
  const verifier = b64u(crypto.randomBytes(32));
  const challenge = b64u(crypto.createHash('sha256').update(verifier).digest());
  const nonce = b64u(crypto.randomBytes(16));
  const ownerIntent = intent === 'owner';
  const stateCookie = 'vision_auth_state=' + encodeURIComponent(sign('vision-auth-state',
    { provider, state, verifier, nonce, intent: ownerIntent ? 'owner' : 'user',
      next: ownerIntent ? safeOwnerNext(next) : safeNext(next), exp: Date.now() + 600000 })) +
    '; Path=/api/auth; Max-Age=600; HttpOnly; Secure; SameSite=Lax';
  const redirectUri = BASE() + '/api/auth/' + provider + '/callback';
  let url;
  if (provider === 'google') {
    url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: redirectUri, response_type: 'code',
      scope: 'openid email profile', state, nonce, code_challenge: challenge,
      code_challenge_method: 'S256', prompt: 'select_account' });
  } else {
    url = 'https://github.com/login/oauth/authorize?' + new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID, redirect_uri: redirectUri,
      scope: 'read:user user:email', state, code_challenge: challenge, code_challenge_method: 'S256' });
  }
  return redirect(res, url, [stateCookie]);
}
async function oauthCallback(req, res, provider, q) {
  const fail = code => redirect(res, '/login?error=' + code, [clearCookie('vision_auth_state')]);
  const st = verify('vision-auth-state', cookie(req, 'vision_auth_state'));
  if (!st || st.provider !== provider || !q.code || !eq(String(q.state || ''), st.state)) return fail('state');
  const redirectUri = BASE() + '/api/auth/' + provider + '/callback';
  try {
    let user = null;
    if (provider === 'google') {
      const { ok, j } = await fetchJson('https://oauth2.googleapis.com/token', {
        method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code: q.code, client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET, redirect_uri: redirectUri,
          grant_type: 'authorization_code', code_verifier: st.verifier }) });
      if (!ok || !j.id_token) return fail('google');
      const claims = await verifyGoogleIdToken(j.id_token, st.nonce);
      if (!claims) return fail('google');
      user = { sub: 'google:' + claims.sub, provider: 'google', email: claims.email || null, emailVerified: true,
        name: claims.name || claims.email || 'Vision user', avatar: claims.picture || null };
    } else {
      const { ok, j } = await fetchJson('https://github.com/login/oauth/access_token', {
        method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
        body: new URLSearchParams({ code: q.code, client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET, redirect_uri: redirectUri, code_verifier: st.verifier }) });
      if (!ok || !j.access_token) return fail('github');
      const auth = { authorization: 'Bearer ' + j.access_token, accept: 'application/vnd.github+json', 'user-agent': 'Vision' };
      const u = await fetchJson('https://api.github.com/user', { headers: auth });
      if (!u.ok || !u.j.id) return fail('github');
      // Public profile email is unverified — never owner evidence. Only a
      // verified primary email from /user/emails counts (scope user:email).
      let email = null, emailVerified = false;
      const e = await fetchJson('https://api.github.com/user/emails', { headers: auth });
      const primary = Array.isArray(e.j) && e.j.find(x => x.primary && x.verified);
      if (primary) { email = primary.email; emailVerified = true; }
      user = { sub: 'github:' + u.j.id, provider: 'github', email, emailVerified, login: u.j.login || null,
        name: u.j.name || u.j.login || 'Vision user', avatar: u.j.avatar_url || null };
    }
    const issued = await issueLogin(req, user);
    const dest = issued.owner ? safeOwnerNext(st.intent === 'owner' ? st.next : '/command')
      : (st.intent === 'owner' ? '/workspace?error=not_owner' : safeNext(st.next) + '?signed_in=1');
    return redirect(res, dest, [...issued.cookies, clearCookie('vision_auth_state')]);
  } catch { return fail(provider); }
}
// Firebase Google/GitHub popup sign-in (alternate transport only): browser
// posts the Firebase ID token here. Server verifies RS256 signature against
// Google securetoken JWKS + issuer/audience/expiry before issuing any Vision
// session/owner cookie. Phone-provider tokens are rejected below.
let fbJwksCache = { at: 0, keys: [] };
async function verifyFirebaseIdToken(idToken) {
  const projectId = firebaseConfig().projectId;
  if (!projectId || !idToken) return null;
  const parts = String(idToken).split('.');
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(unb64u(parts[0]).toString('utf8'));
    payload = JSON.parse(unb64u(parts[1]).toString('utf8'));
  } catch { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  if (Date.now() - fbJwksCache.at > 3600000 || !fbJwksCache.keys.length) {
    const { ok, j } = await fetchJson('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com', {});
    if (!ok || !Array.isArray(j.keys)) return null;
    fbJwksCache = { at: Date.now(), keys: j.keys };
  }
  const jwk = fbJwksCache.keys.find(k => k.kid === header.kid);
  if (!jwk) return null;
  let valid = false;
  try {
    const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    valid = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), key, unb64u(parts[2]));
  } catch { return null; }
  if (!valid) return null;
  if (payload.iss !== 'https://securetoken.google.com/' + projectId) return null;
  if (payload.aud !== projectId) return null;
  if (!payload.exp || Date.now() / 1000 > payload.exp) return null;
  if (payload.iat && payload.iat > Date.now() / 1000 + 300) return null;
  if (payload.auth_time && payload.auth_time > Date.now() / 1000 + 300) return null;
  if (!payload.sub) return null;
  const signInProvider = payload.firebase && payload.firebase.sign_in_provider;
  if (!['google.com', 'github.com'].includes(signInProvider)) return null; // phone tokens rejected
  return payload;
}
async function firebaseVerify(req, res) {
  const p = providers();
  if (!p.session) return json(res, 503, { ok: false, error: 'session_secret_not_seated' });
  if (!p.firebase) return json(res, 503, { ok: false, error: 'firebase_not_seated',
    next_step: 'Seat direct GOOGLE_/GITHUB_ OAuth env (preferred) or FIREBASE_* web config + enable Google/GitHub + authorized domain vision.anthonyasi.com in Firebase Console, redeploy. Phone auth is removed.' });
  const b = body(req);
  if (rateLimited('firebase-verify:' + clientIp(req), 20, 600000))
    return json(res, 429, { ok: false, error: 'too_many_attempts', hint: 'Wait a few minutes, then try again.' });
  const claims = await verifyFirebaseIdToken(String(b.idToken || ''));
  if (!claims) return json(res, 401, { ok: false, error: 'firebase_token_not_accepted', hint: 'That sign-in did not verify — try Google or GitHub again.' });
  const sp = claims.firebase && claims.firebase.sign_in_provider;
  const ghIds = claims.firebase && claims.firebase.identities && claims.firebase.identities['github.com'];
  const provider = sp === 'google.com' ? 'google' : 'github';
  const user = { sub: 'firebase:' + claims.sub, provider,
    email: claims.email || null,
    emailVerified: claims.email_verified === true || claims.email_verified === 'true',
    githubId: Array.isArray(ghIds) && ghIds.length ? String(ghIds[0]) : null,
    name: claims.name || claims.email || 'Vision user',
    avatar: claims.picture || null };
  const issued = await issueLogin(req, user, b.deviceId);
  return json(res, 200, { ok: true, owner: issued.owner, role: issued.record.role,
    next: issued.owner ? safeOwnerNext(b.next) : '/workspace',
    session: { durable: sessions.durable(), store: sessions.storeKind() },
    user: { provider, name: user.name, email: user.email } }, issued.cookies);
}

module.exports = async (req, res) => {
  const url = new URL(req.url || '/', BASE());
  const action = url.searchParams.get('action') || '';
  const q = Object.fromEntries(url.searchParams.entries());
  try {
    if (req.method === 'GET' && action === 'status') {
      const a = ownerAllowlist();
      const pv = providers();
      return json(res, 200, { ok: true, providers: pv,
        everyone: { login_route: '/login', workspace_route: '/workspace',
          owner_route: '/command', owner_login_route: '/owner',
          google: pv.google, github: pv.github, phone: false, phone_auth: 'removed',
          methods: ['google', 'github', 'owner-passcode'],
          google_mode: pv.google_mode, github_mode: pv.github_mode,
          any_provider_ready: !!(pv.google || pv.github),
          passcode_owner_only: true,
          routing: 'verified owner identity -> /command; everyone else -> own /workspace, never owner deck' },
        provider_detail: providerDetail(),
        sessions: { durable: sessions.durable(), store: sessions.storeKind(),
          stay_logged_in: 'until logout (1-year sliding, revocable)',
          cookie: 'vision_session HttpOnly Secure SameSite=Lax; owner adds vision_owner (same flags)' },
        owner: { emails_seated: a.emails.length > 0, github_logins_seated: a.githubLogins.length > 0,
          github_ids_seated: a.githubIds.length > 0,
          owner_key_seated: !!ownerLib.keyMaterial(),
          passcode_seated: !!process.env.VISION_OWNER_PASSCODE,
          passcode_route: '/api/owner-login',
          owner_login_route: '/owner', login_route: '/login' },
        checked_at: new Date().toISOString() });
    }
    if (req.method === 'GET' && action === 'firebase-config') {
      if (!firebaseSeated()) return json(res, 503, { ok: false, error: 'firebase_not_seated' });
      return json(res, 200, { ok: true, config: firebaseConfig() });
    }
    if (req.method === 'GET' && action === 'me') {
      let cur = await sessions.currentSession(req);
      if (!cur) { // migrate a legacy 30-day user cookie into a saved session (role user only, never owner)
        const u = verify('vision-user-session', cookie(req, 'vision_user'));
        if (u && u.sub) {
          const record = await sessions.createSession({ user: u, role: 'user',
            deviceRaw: cookie(req, 'vision_device'),
            userAgent: (req.headers && req.headers['user-agent']) || '' });
          cur = { record, refreshedCookie: sessions.cookieHeader(record) };
        }
      }
      if (!cur) return json(res, 401, { ok: false, error: 'not_signed_in' });
      const r = cur.record, cookies = [];
      if (cur.refreshedCookie) cookies.push(cur.refreshedCookie);
      if (r.role === 'owner' && ownerLib.keyMaterial() && !ownerLib.isOwner(req))
        cookies.push(ownerLib.issueCookie(r.sid)); // sliding owner cookie, bound to this session
      return json(res, 200, { ok: true, role: r.role, owner: r.role === 'owner',
        workspace: r.role === 'owner' ? '/command' : '/workspace',
        session: { sid: r.sid, device_label: r.device_label, created_at: Number(r.created_at),
          last_seen_at: Number(r.last_seen_at), expires_at: Number(r.expires_at),
          durable: sessions.durable(), store: sessions.storeKind() },
        user: { provider: r.provider, email: r.email, name: r.name, avatar: r.avatar } }, cookies);
    }
    if (req.method === 'GET' && action === 'sessions') {
      const cur = await sessions.currentSession(req);
      if (!cur) return json(res, 401, { ok: false, error: 'not_signed_in' });
      const list = await sessions.listSessions(cur.record.uid);
      return json(res, 200, { ok: true, durable: sessions.durable(), store: sessions.storeKind(),
        sessions: list.map(x => ({ ...x, current: x.sid === cur.record.sid })) });
    }
    if (req.method === 'GET' && action === 'workspace-data') {
      const cur = await sessions.currentSession(req);
      if (!cur) return json(res, 401, { ok: false, error: 'not_signed_in' });
      const wd = await sessions.getUserData(cur.record.uid); // uid from session only
      return json(res, 200, { ok: true, role: cur.record.role, ...wd,
        durable: sessions.durable(), store: sessions.storeKind() });
    }
    if (req.method === 'GET' && (action === 'google' || action === 'github'))
      return startOAuth(req, res, action, q.next, q.intent);
    if (req.method === 'GET' && (action === 'google-callback' || action === 'github-callback'))
      return oauthCallback(req, res, action.replace('-callback', ''), q);
    if (['sms-send', 'sms-verify', 'phone', 'phone-verify'].includes(action))
      return json(res, 410, { ok: false, error: 'phone_auth_removed', hint: 'Phone sign-in was removed. Use Google, GitHub, or the owner passcode.' });
    if (req.method === 'POST' &&
        ['firebase-verify', 'logout', 'logout-all', 'revoke-session', 'workspace-data'].includes(action)) {
      if (!csrfOk(req)) return json(res, 403, { ok: false, error: 'csrf_check_failed' });
      if (action === 'firebase-verify') return firebaseVerify(req, res);
      const cur = await sessions.currentSession(req);
      const clearAll = [sessions.clearSessionCookie(), clearCookie('vision_user'), ownerLib.clearCookie()];
      if (action === 'logout') { // kills this saved session only
        if (cur) await sessions.revokeSession(cur.record.sid).catch(() => {});
        return json(res, 200, { ok: true, signed_out: true }, clearAll);
      }
      if (!cur) return json(res, 401, { ok: false, error: 'not_signed_in' });
      if (action === 'logout-all') {
        const n = await sessions.revokeAllSessions(cur.record.uid);
        return json(res, 200, { ok: true, signed_out: true, revoked: n }, clearAll);
      }
      if (action === 'revoke-session') {
        const target = String(body(req).sid || '');
        const mine = await sessions.listSessions(cur.record.uid);
        if (!mine.some(x => x.sid === target))
          return json(res, 404, { ok: false, error: 'session_not_found' }); // only own sessions
        await sessions.revokeSession(target);
        return json(res, 200, { ok: true, revoked: target },
          target === cur.record.sid ? clearAll : undefined);
      }
      // workspace-data POST: own namespace only (uid from session, never input)
      const wd = await sessions.putUserData(cur.record.uid, body(req).data || {});
      return json(res, 200, { ok: true, ...wd, durable: sessions.durable(), store: sessions.storeKind() });
    }
    return json(res, 404, { ok: false, error: 'unknown_auth_action' });
  } catch {
    return json(res, 500, { ok: false, error: 'auth_unavailable' });
  }
};
module.exports._test = { safeNext, safeOwnerNext, sign, verify, providers, providerDetail, csrfOk, sessionCookie, isOwnerIdentity, ownerAllowlist, firebaseSeated, verifyFirebaseIdToken, issueLogin, sessions };
