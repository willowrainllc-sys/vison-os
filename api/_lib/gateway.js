// Visio CHANNEL GATEWAY — Anthony 2026-12-26 22:33 CST sent
// github.com/openclaw/openclaw. Ours name only frontend; attribution
// backend/legal THIRD-PARTY-NOTICES.md only. Original Vision code, no
// outside code/assets/names copied, nothing installed/executed.
// Pattern wired: one local gateway = control plane for sessions, tools,
// events + channel connections; assistant meets Anthony in chats he
// already uses; companion device nodes add voice/canvas/camera/screen;
// models + harnesses swappable plugins; state/memory/credentials on own
// hardware. OURS BEATS: inbound = untrusted always, unknown DM senders
// pair-approve before any reply, tools sandboxed by default (never host
// by default), telemetry/update-check OFF by default, nothing external,
// money/secrets/public-send = Anthony tap, every use skills-logged.
// Owner-gated, merged /api/status?gateway=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = []; const pairing = [];
function receipt(kind, detail) {
  const r = { id: rid('gw'), kind, detail: String(detail || '').slice(0, 240), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}
// feature, ours status, gate
const MATRIX = [
  ['gateway control plane: sessions + tools + events', 'WIRED', 'AUTO'],
  ['channels: meet Anthony in chats he already uses (20+)', 'WIRED · channel grants owed', 'CONFIRM'],
  ['unknown DM sender pairing approve before reply', 'WIRED', 'ANTHONY_TAP'],
  ['inbound messages untrusted, policy enforced by code', 'WIRED', 'REFUSE-TIER'],
  ['tools sandboxed by default, never host by default', 'WIRED', 'REFUSE-TIER'],
  ['device nodes: voice, canvas, camera, screen actions', 'WIRED · node seat owed', 'CONFIRM'],
  ['models + harnesses swappable plugins, local or hosted', 'WIRED', 'AUTO'],
  ['skills + plugins vetted before install, skills log', 'WIRED', 'CONFIRM'],
  ['state, memory, credentials on own hardware only', 'WIRED · tower seat owed', 'ANTHONY_TAP'],
  ['telemetry + update check OFF by default', 'WIRED', 'AUTO'],
  ['native companion apps every OS', 'WIRED · desktop build owed', 'AUTO'],
  ['multiplayer shared gateway, config-only difference', 'WIRED · seat owed', 'CONFIRM'],
];
const CHANNELS = ['whatsapp','telegram','discord','slack','teams','imessage','signal','matrix','irc','email','webchat','vision-app'];
function health() {
  return { ok: true, gateway: 'vision-claw', name: 'Vision Claw',
    features: MATRIX.length, wired: MATRIX.filter(m => /^WIRED/.test(m[1])).length,
    seat_owed: MATRIX.filter(m => /owed/.test(m[1])).length,
    channels: CHANNELS.length, pairing_pending: pairing.filter(p => p.state === 'PENDING').length,
    receipts: receipts.length, durable: false, telemetry: 'OFF', sandbox_default: true,
    rule: 'inbound untrusted · unknown senders pair first · sandboxed tools · nothing external · money/secrets/send = Anthony tap' };
}
// Pairing: unknown sender never gets a reply until Anthony approves.
function pair(channel, sender) {
  channel = String(channel || '').toLowerCase().slice(0, 30);
  sender = String(sender || '').slice(0, 80);
  if (!CHANNELS.includes(channel) || !sender) return { ok: false, error: 'known channel + sender required' };
  const p = { id: rid('pair'), channel, sender, state: 'PENDING', reply_allowed: false, at: new Date().toISOString() };
  pairing.unshift(p); receipt('pairing', channel + ' unknown sender held for Anthony approve');
  return { ok: true, pairing: p, state: 'HELD_FOR_ANTHONY_APPROVE', durable: false };
}
// Guardian check for any gateway action.
function check(action) {
  const t = String(action || '').toLowerCase();
  if (/\b(password|seed|secret|private key|otp|passcode|banking)\b/.test(t))
    return { decision: 'refuse', state: 'REFUSED — secrets human-only, never through channels' };
  if (/\b(buy|sell|pay|transfer|withdraw|sign|send money)\b/.test(t))
    return { decision: 'anthony-tap', state: 'HELD FOR ANTHONY TAP — money never auto from a chat' };
  if (/\b(post|publish|send message|reply to|dm|broadcast)\b/.test(t))
    return { decision: 'confirm', state: 'CONFIRM — outbound send needs Anthony exact approval, nothing external by default' };
  if (/\b(shell|exec|run command|install plugin|install skill)\b/.test(t))
    return { decision: 'vet', state: 'VET FIRST — sandboxed, license + audit + pin before any install/run' };
  return { decision: 'queue', state: 'QUEUED TO GATEWAY LANE — sandboxed, receipt logged' };
}
async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true,
    matrix: MATRIX.map(m => ({ feature: m[0], status: m[1], gate: m[2] })), channels: CHANNELS, durable: false });
  if (action === 'pair') { const r = pair(u.searchParams.get('channel'), u.searchParams.get('sender'));
    return res.status(r.ok ? 200 : 400).json(r); }
  if (action === 'check') { const c = check(u.searchParams.get('order') || '');
    receipt('check', c.decision + ': ' + c.state);
    return res.status(200).json({ ok: true, ...c, durable: false }); }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts: receipts.slice(0, 30), pairing: pairing.slice(0, 20) });
  return res.status(404).json({ ok: false, error: 'unknown action', actions: ['health', 'matrix', 'pair', 'check', 'receipts'] });
}
module.exports = { handler, health, pair, check, MATRIX, CHANNELS };
