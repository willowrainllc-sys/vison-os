/* In-app checkout + entitlement — Anthony 2026-12-26: payment links must
   not open external / open to his stuff.
   - Embedded Checkout mounts INSIDE our app (no buy.stripe.com tab, no
     owner dashboard, no owner session/email/card ever sent or shown).
     The card/Link a buyer sees is the BUYER's own, from their browser.
   - Server-side plan allowlist only; client cannot set price/amount.
   - Checkout requires a signed-in app session so entitlement binds to
     that uid. Owner role gets no special data in checkout.
   - Entitlement is granted ONLY by signature-verified webhook events,
     never by return_url / client claims. Idempotent by event id.
   Env seat (values never in code/chat): STRIPE_SECRET_KEY,
   STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET, optional
   STRIPE_PRICE_ASI / STRIPE_PRICE_ANTHONY / STRIPE_PRICE_FREECHAT.
   Durable store: sessions store (Firestore/Supabase) when seated,
   else warm memory durable:false labeled honestly. */
'use strict';
const crypto = require('crypto');
const sessions = require('./sessions');

const PLANS = {
  'asi-unlimited': { app: 'asi', name: 'Anthony ASI Unlimited', amount: 1000, priceEnv: 'STRIPE_PRICE_ASI' },
  'anthony-pro': { app: 'anthony', name: 'Anthony Uncensored Pro', amount: 1500, priceEnv: 'STRIPE_PRICE_ANTHONY' },
  'freechat-pro': { app: 'freechat', name: 'FreeChat Uncensored Pro', amount: 1500, priceEnv: 'STRIPE_PRICE_FREECHAT' },
};
const ORIGINS = {
  asi: 'https://anthonyasi.com', anthony: 'https://anthonyuncensored.com',
  freechat: 'https://freechatuncensored.com', vision: 'https://vision.anthonyasi.com',
};
const seenEvents = new Map(); // event id -> at (idempotency, warm instance)
const entMem = new Map(); // uidHash -> entitlement record (fallback)

const seated = () => !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PUBLISHABLE_KEY);
const webhookSeated = () => !!process.env.STRIPE_WEBHOOK_SECRET;
const uidHash = uid => crypto.createHash('sha256').update('vision-ent:' + String(uid)).digest('hex');

function json(res, code, obj) {
  res.statusCode = code; res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj));
}
function readRaw(req) {
  if (typeof req.rawBody === 'string') return Promise.resolve(req.rawBody);
  if (Buffer.isBuffer(req.rawBody)) return Promise.resolve(req.rawBody.toString('utf8'));
  return new Promise(r => { let d = ''; req.on('data', c => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on('end', () => r(d)); req.on('error', () => r('')); });
}
async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(await readRaw(req) || '{}'); } catch (e) { return {}; }
}
function csrfOk(req) {
  const origin = req.headers && req.headers.origin;
  if (!origin) return true; // same-origin fetch may omit; cookie SameSite=Lax still applies
  return Object.values(ORIGINS).includes(origin);
}

async function stripeApi(path, params) {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + process.env.STRIPE_SECRET_KEY,
      'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params), signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error('stripe_' + r.status); e.code = (j.error && j.error.code) || null; throw e; }
  return j;
}

/* Embedded session params — exported for proof tests. No owner data:
   no customer, no customer_email, no prefilled anything. */
function sessionParams(planKey, uid, origin) {
  const plan = PLANS[planKey];
  const p = {
    'ui_mode': 'embedded',
    'mode': 'subscription',
    'return_url': origin + '/checkout.html?session_id={CHECKOUT_SESSION_ID}',
    'client_reference_id': uidHash(uid),
    'metadata[uid_hash]': uidHash(uid),
    'metadata[app]': plan.app,
    'metadata[plan]': planKey,
    'subscription_data[metadata][uid_hash]': uidHash(uid),
    'subscription_data[metadata][app]': plan.app,
    'subscription_data[metadata][plan]': planKey,
    'allow_promotion_codes': 'true',
  };
  const priceId = process.env[plan.priceEnv];
  if (priceId) p['line_items[0][price]'] = priceId;
  else {
    p['line_items[0][price_data][currency]'] = 'usd';
    p['line_items[0][price_data][unit_amount]'] = String(plan.amount);
    p['line_items[0][price_data][recurring][interval]'] = 'month';
    p['line_items[0][price_data][product_data][name]'] = plan.name;
  }
  p['line_items[0][quantity]'] = '1';
  return p;
}

async function saveEntitlement(uidH, rec) {
  entMem.set(uidH, rec);
  try {
    await sessions._test.putRecord('vision_user_data', 'ent:' + uidH,
      { uid: uidH, namespace: 'entitlements', data_json: JSON.stringify(rec), updated_at: Date.now() });
    return sessions.durable();
  } catch (e) { return false; }
}
async function loadEntitlement(uid) {
  const h = uidHash(uid);
  try {
    const rec = await sessions._test.getRecord('vision_user_data', 'ent:' + h);
    if (rec && rec.data_json) return { ...JSON.parse(rec.data_json), durable: sessions.durable() };
  } catch (e) { /* fall through */ }
  const m = entMem.get(h);
  return m ? { ...m, durable: false } : null;
}

/* Stripe webhook signature: t=...,v1=hmac_sha256(secret, t + '.' + raw) */
function verifyWebhook(raw, header, secret, nowMs) {
  if (!raw || !header || !secret) return false;
  const parts = Object.fromEntries(String(header).split(',').map(s => s.trim().split('=')));
  const t = Number(parts.t);
  if (!t || Math.abs((nowMs || Date.now()) / 1000 - t) > 300) return false;
  const expect = crypto.createHmac('sha256', secret).update(t + '.' + raw).digest('hex');
  const got = String(parts.v1 || '');
  return got.length === expect.length &&
    crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect));
}

async function applyEvent(ev) {
  const obj = (ev.data && ev.data.object) || {};
  const md = obj.metadata || {};
  const uidH = md.uid_hash || obj.client_reference_id || '';
  if (!uidH || !/^[a-f0-9]{64}$/.test(uidH)) return { applied: false, reason: 'no_uid_binding' };
  const active = ev.type === 'checkout.session.completed' ? obj.payment_status === 'paid' || obj.status === 'complete'
    : ev.type === 'invoice.paid' ? true
    : ev.type === 'customer.subscription.deleted' ? false
    : ev.type === 'customer.subscription.updated' ? ['active', 'trialing'].includes(obj.status)
    : ev.type === 'invoice.payment_failed' ? false : null;
  if (active === null) return { applied: false, reason: 'ignored_event' };
  const rec = { uid_hash: uidH, app: md.app || null, plan: md.plan || null,
    active, status: obj.status || ev.type, subscription: obj.subscription || obj.id || null,
    event: ev.id, updated_at: new Date().toISOString(), source: 'webhook_verified' };
  const durable = await saveEntitlement(uidH, rec);
  return { applied: true, active, durable };
}

async function handler(req, res) {
  const url = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = url.searchParams.get('action') || 'health';

  if (action === 'health') {
    return json(res, 200, { ok: true, in_app_checkout: true, external_payment_links: false,
      owner_data_exposed: false, checkout_seated: seated(), webhook_seated: webhookSeated(),
      entitlement_source: 'webhook_verified_only', durable: sessions.durable(),
      plans: Object.entries(PLANS).map(([k, p]) => ({ plan: k, app: p.app, name: p.name,
        amount_usd: p.amount / 100, interval: 'month' })),
      seat_owed: seated() && webhookSeated() ? [] :
        ['STRIPE_SECRET_KEY', 'STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET'] });
  }

  if (action === 'webhook') {
    if (req.method !== 'POST') return json(res, 405, { ok: false });
    if (!webhookSeated()) return json(res, 503, { ok: false, error: 'webhook_not_seated' });
    const raw = await readRaw(req);
    if (!verifyWebhook(raw, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET))
      return json(res, 400, { ok: false, error: 'bad_signature' });
    let ev; try { ev = JSON.parse(raw); } catch (e) { return json(res, 400, { ok: false }); }
    if (seenEvents.has(ev.id)) return json(res, 200, { ok: true, duplicate: true });
    seenEvents.set(ev.id, Date.now());
    const out = await applyEvent(ev);
    return json(res, 200, { ok: true, ...out });
  }

  // Everything below needs the buyer's own signed-in app session.
  const cur = await sessions.currentSession(req).catch(() => null);
  if (!cur) return json(res, 401, { ok: false, error: 'sign_in_required',
    note: 'Sign in to your own account first so the subscription binds to you. Checkout never opens owner accounts.' });

  if (action === 'entitlement') {
    const ent = await loadEntitlement(cur.record.uid);
    return json(res, 200, { ok: true, entitled: !!(ent && ent.active),
      plan: ent ? ent.plan : null, app: ent ? ent.app : null,
      durable: ent ? !!ent.durable : sessions.durable(), source: ent ? ent.source : null });
  }

  if (action === 'create-session') {
    if (req.method !== 'POST') return json(res, 405, { ok: false });
    if (!csrfOk(req)) return json(res, 403, { ok: false, error: 'bad_origin' });
    if (!seated()) return json(res, 503, { ok: false, error: 'checkout_not_seated',
      seat: ['STRIPE_SECRET_KEY', 'STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET'],
      note: 'No external payment-link fallback. Seat env, then checkout mounts in-app.' });
    const body = await readJson(req);
    const planKey = String(body.plan || '');
    if (!PLANS[planKey]) return json(res, 400, { ok: false, error: 'unknown_plan' });
    const origin = ORIGINS[PLANS[planKey].app] && req.headers.origin &&
      Object.values(ORIGINS).includes(req.headers.origin) ? req.headers.origin : ORIGINS.vision;
    try {
      const s = await stripeApi('checkout/sessions', sessionParams(planKey, cur.record.uid, origin));
      // client_secret is the buyer's own embedded session secret, by design.
      return json(res, 200, { ok: true, client_secret: s.client_secret,
        publishable_key: process.env.STRIPE_PUBLISHABLE_KEY, plan: planKey, in_app: true });
    } catch (e) {
      return json(res, 502, { ok: false, error: 'checkout_create_failed', code: e.code || null });
    }
  }
  return json(res, 404, { ok: false, error: 'unknown_action' });
}

module.exports = { handler, PLANS, sessionParams, verifyWebhook, applyEvent, uidHash,
  _test: { entMem, seenEvents } };
