/* Web Push server (RFC 8291/8292) — no deps. Env seat: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT.
   Subscriptions in-memory (durable:false) until Supabase/DB seat; receipts returned per send. */
const crypto = require('crypto');
const subs = new Map(); // endpoint -> {app, subscription, toggles, at}
const b64u = b => Buffer.from(b).toString('base64url');
const fromB64u = s => Buffer.from(s, 'base64url');
function vapid() {
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  return pub && priv ? { pub, priv, subject: process.env.VAPID_SUBJECT || 'mailto:owner@example.com' } : null;
}
function vapidJwt(endpoint, v) {
  const aud = new URL(endpoint).origin;
  const head = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const body = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: v.subject }));
  const pub = fromB64u(v.pub);
  const key = crypto.createPrivateKey({ format: 'jwk', key: {
    kty: 'EC', crv: 'P-256', d: v.priv,
    x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33, 65).toString('base64url')
  } });
  const sig = crypto.sign('sha256', Buffer.from(head + '.' + body), { key, dsaEncoding: 'ieee-p1363' });
  return head + '.' + body + '.' + b64u(sig);
}
function hkdf(salt, ikm, info, len) {
  const prk = crypto.createHmac('sha256', salt).update(ikm).digest();
  return crypto.createHmac('sha256', prk).update(Buffer.concat([info, Buffer.from([1])])).digest().subarray(0, len);
}
function encryptPayload(sub, payload) {
  const uaPub = fromB64u(sub.keys.p256dh), auth = fromB64u(sub.keys.auth);
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const secret = ecdh.computeSecret(uaPub);
  const salt = crypto.randomBytes(16);
  const ikm = hkdf(auth, secret, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, ecdh.getPublicKey()]), 32);
  const cek = hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
  const nonce = hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const ct = Buffer.concat([cipher.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([ecdh.getPublicKey().length]), ecdh.getPublicKey(), ct]);
}
async function sendPush(record, payloadObj) {
  const v = vapid(); if (!v) return { ok: false, error: 'vapid_not_seated' };
  const sub = record.subscription;
  const body = encryptPayload(sub, JSON.stringify(payloadObj));
  const r = await fetch(sub.endpoint, { method: 'POST', headers: {
    'Content-Type': 'application/octet-stream', 'Content-Encoding': 'aes128gcm', TTL: '86400',
    Authorization: 'vapid t=' + vapidJwt(sub.endpoint, v) + ', k=' + v.pub
  }, body });
  if (r.status === 404 || r.status === 410) subs.delete(sub.endpoint);
  return { ok: r.ok, status: r.status, endpointHost: new URL(sub.endpoint).host };
}
async function handle(req, res) {
  const url = new URL(req.url, 'http://x'), action = url.searchParams.get('action') || 'config';
  const json = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
  const v = vapid();
  if (action === 'config') return json(200, { ok: true, vapidPublicKey: v ? v.pub : null, pushSeated: !!v, subscriptions: subs.size, durable: false });
  let body = {}; try { body = typeof req.body === 'object' && req.body ? req.body : JSON.parse(await readBody(req) || '{}'); } catch (e) {}
  if (action === 'subscribe') {
    const s = body.subscription;
    if (!s || !s.endpoint || !s.keys || !s.keys.p256dh || !s.keys.auth) return json(400, { ok: false, error: 'bad_subscription' });
    subs.set(s.endpoint, { app: body.app || 'app', subscription: s, toggles: body.toggles || {}, at: new Date().toISOString() });
    return json(200, { ok: true, receipt: 'subscribed', app: body.app || 'app', subscriptions: subs.size, durable: false });
  }
  if (action === 'send' || action === 'test') {
    if (!v) return json(503, { ok: false, error: 'vapid_not_seated', seat: ['VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'VAPID_SUBJECT'] });
    const cat = body.category || 'system';
    const targets = [...subs.values()].filter(r => (!body.app || r.app === body.app) && r.toggles.master !== false && r.toggles[cat] !== false);
    const receipts = [];
    for (const t of targets) receipts.push({ app: t.app, ...(await sendPush(t, {
      title: body.title || (t.app + ' notification'), body: body.body || 'Test notification', url: body.url || '/', tag: 'app-' + cat
    })) });
    return json(200, { ok: true, sent: receipts.filter(r => r.ok).length, receipts });
  }
  return json(404, { ok: false, error: 'unknown_action' });
}
function readBody(req) { return new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); req.on('error', () => r('')); }); }
module.exports = { handle, encryptPayload, vapidJwt, _subs: subs };
