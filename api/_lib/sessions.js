// Vision separate saved sessions — 2026-12-26 (Anthony direction).
// One login for everyone; routing by VERIFIED identity only:
//   owner identities (allowlist in user-auth) -> role 'owner' -> his deck
//   everyone else -> role 'user' -> their own workspace, never his deck,
//   team, connectors, or data. Fail closed.
// Stay logged in unless logged out: server-side revocable session record
// (sid) + persistent httpOnly Secure SameSite cookie, 1-year sliding expiry
// refreshed on use. Logout revokes that session; logout-all revokes every
// session for that uid. Sessions are keyed uid + device; data namespace is
// per-uid, so cross-user reads are structurally impossible here.
// Durable store seating (env names only, values never in code/chat):
//   Firestore: FIREBASE_PROJECT_ID + FIREBASE_SERVICE_ACCOUNT_JSON
//     (collections vision_sessions, vision_user_data)
//   or Supabase: SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
//     (tables vision_sessions, vision_user_data; see report SQL)
// Neither seated => warm-instance memory fallback, durable:false, labeled
// honestly in every status response. No fake durable claim.
'use strict';
const crypto = require('crypto');

const SESSION_MS = 365 * 24 * 3600 * 1000; // 1 year, sliding
const REFRESH_AFTER_MS = 24 * 3600 * 1000; // slide at most daily
const secret = () => process.env.VISION_USER_SESSION_SECRET || '';
const b64u = b => Buffer.from(b).toString('base64url');
const sha256hex = v => crypto.createHash('sha256').update(String(v)).digest('hex');
function eq(a, b) {
  if (!a || !b) return false;
  return crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(),
    crypto.createHash('sha256').update(String(b)).digest());
}
const dataNamespace = uid => 'users/' + sha256hex(uid);
const deviceKey = raw => raw ? sha256hex('vision-device:' + String(raw).slice(0, 200)) : 'unknown-device';

// ---------- store backends ----------
const g = globalThis;
if (!g.__visionSessions) g.__visionSessions = { sessions: new Map(), data: new Map() };
const mem = g.__visionSessions;

function storeKind() {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_SERVICE_ACCOUNT_JSON) return 'firestore';
  if (/^https:\/\//.test(process.env.SUPABASE_URL || '') && process.env.SUPABASE_SERVICE_ROLE_KEY) return 'supabase';
  return 'memory';
}
const durable = () => storeKind() !== 'memory';

// Firestore REST via service-account JWT -> Google OAuth token (cached).
let fsToken = { at: 0, token: '' };
async function firestoreToken() {
  if (fsToken.token && Date.now() - fsToken.at < 3000000) return fsToken.token;
  const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64u(JSON.stringify({ iss: sa.client_email, sub: sa.client_email,
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/datastore' }));
  const sig = crypto.sign('RSA-SHA256', Buffer.from(head + '.' + body), sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: head + '.' + body + '.' + sig }),
    signal: AbortSignal.timeout(10000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error('firestore_auth_failed');
  fsToken = { at: Date.now(), token: j.access_token };
  return fsToken.token;
}
const fsBase = () => 'https://firestore.googleapis.com/v1/projects/' +
  encodeURIComponent(process.env.FIREBASE_PROJECT_ID) + '/databases/(default)/documents';
function fsFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === null || v === undefined) fields[k] = { nullValue: null };
    else if (typeof v === 'number') fields[k] = { integerValue: String(Math.trunc(v)) };
    else if (typeof v === 'boolean') fields[k] = { booleanValue: v };
    else fields[k] = { stringValue: String(v) };
  }
  return { fields };
}
function fsParse(doc) {
  if (!doc || !doc.fields) return null;
  const out = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    if ('stringValue' in v) out[k] = v.stringValue;
    else if ('integerValue' in v) out[k] = Number(v.integerValue);
    else if ('booleanValue' in v) out[k] = v.booleanValue;
    else out[k] = null;
  }
  return out;
}
async function fsCall(method, path, bodyObj) {
  const tok = await firestoreToken();
  const r = await fetch(fsBase() + path, { method,
    headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' },
    body: bodyObj ? JSON.stringify(bodyObj) : undefined,
    signal: AbortSignal.timeout(10000) });
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('firestore_' + r.status);
  return j;
}
async function fsQuery(collection, field, value) {
  const j = await fsCall('POST', ':runQuery', { structuredQuery: {
    from: [{ collectionId: collection }],
    where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: String(value) } } },
    limit: 100 } });
  return (Array.isArray(j) ? j : []).map(x => fsParse(x.document)).filter(Boolean);
}
async function sbCall(method, path, bodyObj, prefer) {
  const base = String(process.env.SUPABASE_URL).replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const r = await fetch(base + '/rest/v1/' + path, { method,
    headers: { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json',
      ...(prefer ? { prefer } : {}) },
    body: bodyObj ? JSON.stringify(bodyObj) : undefined,
    signal: AbortSignal.timeout(10000) });
  if (r.status === 404) return null;
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error('supabase_' + r.status);
  return j;
}

// Generic record ops over {sessions, data} collections keyed by id.
async function putRecord(collection, id, record) {
  const kind = storeKind();
  if (kind === 'firestore') {
    await fsCall('PATCH', '/' + collection + '/' + encodeURIComponent(id), fsFields(record));
  } else if (kind === 'supabase') {
    await sbCall('POST', collection, [{ id, ...record }], 'resolution=merge-duplicates');
  } else {
    (collection === 'vision_sessions' ? mem.sessions : mem.data).set(id, { ...record });
  }
  return record;
}
async function getRecord(collection, id) {
  const kind = storeKind();
  if (kind === 'firestore') return fsParse(await fsCall('GET', '/' + collection + '/' + encodeURIComponent(id)));
  if (kind === 'supabase') {
    const rows = await sbCall('GET', collection + '?id=eq.' + encodeURIComponent(id) + '&select=*');
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }
  const r = (collection === 'vision_sessions' ? mem.sessions : mem.data).get(id);
  return r ? { ...r } : null;
}
// Generic append-log listing (skills log 2026-12-26): newest first by ts.
async function listCollection(collection, limit) {
  const n = Math.min(Math.max(Number(limit) || 100, 1), 1000);
  const kind = storeKind();
  let rows;
  if (kind === 'firestore') {
    const j = await fsCall('POST', ':runQuery', { structuredQuery: {
      from: [{ collectionId: collection }],
      orderBy: [{ field: { fieldPath: 'ts' }, direction: 'DESCENDING' }], limit: n } });
    rows = (Array.isArray(j) ? j : []).map(x => fsParse(x.document)).filter(Boolean);
  } else if (kind === 'supabase') {
    rows = await sbCall('GET', collection + '?select=*&order=ts.desc&limit=' + n);
    rows = Array.isArray(rows) ? rows : [];
  } else {
    rows = [...(collection === 'vision_sessions' ? mem.sessions : mem.data).values()]
      .filter(r => r && r.collection === collection).map(r => ({ ...r }));
  }
  return rows.sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0)).slice(0, n);
}
async function listByUid(collection, uid) {
  const kind = storeKind();
  if (kind === 'firestore') return fsQuery(collection, 'uid', uid);
  if (kind === 'supabase') {
    const rows = await sbCall('GET', collection + '?uid=eq.' + encodeURIComponent(uid) + '&select=*&limit=100');
    return Array.isArray(rows) ? rows : [];
  }
  return [...(collection === 'vision_sessions' ? mem.sessions : mem.data).values()]
    .filter(r => r.uid === uid).map(r => ({ ...r }));
}

// ---------- session lifecycle ----------
function cookieHeader(record) {
  const mac = crypto.createHmac('sha256', secret()).update('vision-session:' + record.sid).digest('base64url');
  return 'vision_session=' + encodeURIComponent(record.sid + '.' + mac) +
    '; Path=/; Max-Age=' + Math.floor(SESSION_MS / 1000) + '; HttpOnly; Secure; SameSite=Lax';
}
const clearSessionCookie = () =>
  'vision_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
function sidFromCookie(req) {
  const c = (req.headers && req.headers.cookie) || '';
  const m = c.match(/(?:^|;\s*)vision_session=([^;]+)/);
  if (!m || !secret()) return '';
  const val = decodeURIComponent(m[1]);
  const dot = val.lastIndexOf('.');
  if (dot < 1) return '';
  const sid = val.slice(0, dot), mac = val.slice(dot + 1);
  const expect = crypto.createHmac('sha256', secret()).update('vision-session:' + sid).digest('base64url');
  return eq(mac, expect) ? sid : '';
}
async function createSession({ user, role, deviceRaw, userAgent }) {
  const now = Date.now();
  const record = {
    sid: b64u(crypto.randomBytes(32)),
    uid: String(user.sub),
    provider: user.provider || '',
    email: user.email || null,
    name: user.name || null,
    avatar: user.avatar || null,
    role: role === 'owner' ? 'owner' : 'user',
    device: deviceKey(deviceRaw),
    device_label: String(userAgent || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, 120),
    namespace: dataNamespace(user.sub),
    created_at: now, last_seen_at: now, expires_at: now + SESSION_MS,
    revoked_at: null
  };
  await putRecord('vision_sessions', record.sid, record);
  return record;
}
// Returns {record, refreshedCookie|null} or null. Sliding: extends expiry
// (and reissues the cookie) when last seen >1 day ago. Revoked/expired = null.
async function currentSession(req) {
  const sid = sidFromCookie(req);
  if (!sid) return null;
  let record;
  try { record = await getRecord('vision_sessions', sid); } catch { return null; }
  if (!record || record.revoked_at || Date.now() > Number(record.expires_at)) return null;
  let refreshedCookie = null;
  if (Date.now() - Number(record.last_seen_at || 0) > REFRESH_AFTER_MS) {
    record = { ...record, last_seen_at: Date.now(), expires_at: Date.now() + SESSION_MS };
    try { await putRecord('vision_sessions', sid, record); refreshedCookie = cookieHeader(record); }
    catch { /* keep serving the valid session; refresh retries next day */ }
  }
  return { record, refreshedCookie };
}
async function revokeSession(sid) {
  const record = await getRecord('vision_sessions', sid).catch(() => null);
  if (!record) return false;
  await putRecord('vision_sessions', sid, { ...record, revoked_at: Date.now() });
  return true;
}
async function listSessions(uid) {
  const rows = await listByUid('vision_sessions', uid);
  return rows.filter(r => !r.revoked_at && Date.now() <= Number(r.expires_at))
    .sort((a, b) => Number(b.last_seen_at) - Number(a.last_seen_at))
    .map(r => ({ sid: r.sid, provider: r.provider, role: r.role,
      device_label: r.device_label, created_at: Number(r.created_at),
      last_seen_at: Number(r.last_seen_at), expires_at: Number(r.expires_at) }));
}
async function revokeAllSessions(uid) {
  const rows = await listByUid('vision_sessions', uid);
  let n = 0;
  for (const r of rows) {
    if (!r.revoked_at) { await putRecord('vision_sessions', r.sid, { ...r, revoked_at: Date.now() }); n++; }
  }
  return n;
}
// Per-user workspace data: keyed by uid hash namespace; a session can only
// ever address its own uid record (uid comes from the session, never input).
async function getUserData(uid) {
  const rec = await getRecord('vision_user_data', sha256hex(uid)).catch(() => null);
  if (!rec) return { namespace: dataNamespace(uid), data: {} };
  let data = {};
  try { data = JSON.parse(rec.data_json || '{}'); } catch { data = {}; }
  return { namespace: dataNamespace(uid), data };
}
async function putUserData(uid, data) {
  const clean = {};
  for (const [k, v] of Object.entries(data || {}).slice(0, 100)) {
    if (/token|password|secret|seed|private|api[_-]?key|cvv/i.test(k)) continue;
    clean[String(k).slice(0, 80)] = v;
  }
  await putRecord('vision_user_data', sha256hex(uid),
    { uid: String(uid), namespace: dataNamespace(uid), data_json: JSON.stringify(clean).slice(0, 65536),
      updated_at: Date.now() });
  return { namespace: dataNamespace(uid), data: clean };
}

module.exports = { SESSION_MS, storeKind, durable, dataNamespace, deviceKey,
  createSession, currentSession, revokeSession, listSessions, revokeAllSessions,
  getUserData, putUserData, cookieHeader, clearSessionCookie, sidFromCookie,
  putRecord, getRecord, listCollection,
  _test: { mem, putRecord, getRecord, listCollection } };
