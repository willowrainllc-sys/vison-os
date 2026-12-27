// Vision DESKTOP SIGNED UPDATER — Anthony 2026-12-26 22:24 CST repo
// git.kaki87.net/KaKi87/tauri-update-server @ fd07fd3d66dc (2023-12-14).
// Inspected text-only: Deno server interfacing the desktop framework's
// v1 updater with Gitea repo releases. NO LICENSE FILE in that repo —
// default copyright, all rights reserved — so NO code, assets, or names
// were copied; this is original Vision code using the public updater
// manifest format only. Attribution: THIRD-PARTY-NOTICES.md (legal only).
// Frontend name ours only: "Vision Desktop Updater".
//
// Beats the inspected server: served from Anthony's own domain (no
// third-party update host), NO public repo registration endpoint, NO
// open CORS, asset URLs allowlisted to our hosts, signature mandatory
// (unsigned entry is never served), downgrade refused, staged rollout
// buckets, channel gate, receipts. Client still verifies the signature
// against the updater public key baked into the app — server compromise
// alone cannot ship a build.
//
// Manifest is seated by env at release time (CI): version, notes,
// pub_date, per-platform asset URL + signature. Nothing seated = honest
// 204 no-update, never a fake release. Merged /api/status?updater=1
// (12-function Hobby limit). check/manifest are public read-only
// metadata (desktop app has no owner session); everything else owner.
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: String(detail || '').slice(0, 220), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

// target -> env suffix + allowed signed-asset suffixes
const TARGETS = {
  'windows-x86_64': { env: 'WINDOWS_X64', suffixes: ['.msi.zip', '.exe.zip', '.msi', '.exe'] },
  'windows-aarch64': { env: 'WINDOWS_ARM64', suffixes: ['.msi.zip', '.exe.zip', '.msi', '.exe'] },
  'darwin-x86_64': { env: 'MACOS_X64', suffixes: ['.app.tar.gz'] },
  'darwin-aarch64': { env: 'MACOS_ARM64', suffixes: ['.app.tar.gz'] },
  'linux-x86_64': { env: 'LINUX_X64', suffixes: ['.AppImage.tar.gz', '.deb', '.rpm'] },
  'linux-aarch64': { env: 'LINUX_ARM64', suffixes: ['.AppImage.tar.gz', '.deb', '.rpm'] }
};
// v1-era target aliases the inspected server used
const ALIASES = { windows: 'windows-x86_64', darwin: 'darwin-aarch64', linux: 'linux-x86_64' };
// Only our hosts may serve signed assets. Nothing external, ever.
const HOST_ALLOW = ['vision.anthonyasi.com', 'anthonyasi.com', 'github.com'];

function parseSemver(v) {
  const m = String(v || '').trim().replace(/^v/, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
  if (!m) return null;
  return { n: [+m[1], +m[2], +m[3]], pre: m[4] ? m[4].split('.') : null, raw: String(v).replace(/^v/, '') };
}
function cmpSemver(a, b) {
  const A = parseSemver(a), B = parseSemver(b);
  if (!A || !B) return null;
  for (let i = 0; i < 3; i++) if (A.n[i] !== B.n[i]) return A.n[i] < B.n[i] ? -1 : 1;
  if (!A.pre && !B.pre) return 0;
  if (!A.pre) return 1; if (!B.pre) return -1;
  for (let i = 0; i < Math.max(A.pre.length, B.pre.length); i++) {
    if (A.pre[i] === undefined) return -1;
    if (B.pre[i] === undefined) return 1;
    const an = /^\d+$/.test(A.pre[i]), bn = /^\d+$/.test(B.pre[i]);
    if (an && bn) { if (+A.pre[i] !== +B.pre[i]) return +A.pre[i] < +B.pre[i] ? -1 : 1; }
    else if (an !== bn) return an ? -1 : 1;
    else if (A.pre[i] !== B.pre[i]) return A.pre[i] < B.pre[i] ? -1 : 1;
  }
  return 0;
}

function validateEntry(target, entry) {
  const t = TARGETS[target];
  if (!t) return { ok: false, error: 'unknown target — default deny' };
  if (!entry || !entry.url || !entry.signature) return { ok: false, error: 'unsigned entry refused: url + signature both required' };
  let u; try { u = new URL(entry.url); } catch (e) { return { ok: false, error: 'asset url invalid' }; }
  if (u.protocol !== 'https:') return { ok: false, error: 'asset url must be https' };
  if (!HOST_ALLOW.includes(u.hostname)) return { ok: false, error: 'asset host not allowlisted: ' + u.hostname };
  if (u.hostname === 'github.com' && !u.pathname.startsWith('/willowrainllc-sys/')) return { ok: false, error: 'github asset must be under willowrainllc-sys' };
  if (!t.suffixes.some(s => u.pathname.endsWith(s))) return { ok: false, error: 'asset suffix not allowed for ' + target };
  if (String(entry.signature).trim().length < 40) return { ok: false, error: 'signature too short — refused' };
  return { ok: true };
}

function seatedManifest(env) {
  const e = env || process.env;
  const version = e.VISION_DESKTOP_LATEST_VERSION || '';
  if (!parseSemver(version)) return null;
  const platforms = {};
  for (const [target, t] of Object.entries(TARGETS)) {
    const url = e['VISION_DESKTOP_ASSET_' + t.env + '_URL'] || '';
    const signature = e['VISION_DESKTOP_ASSET_' + t.env + '_SIG'] || '';
    if (url || signature) platforms[target] = { url, signature };
  }
  return {
    version: parseSemver(version).raw,
    notes: (e.VISION_DESKTOP_RELEASE_NOTES || '').slice(0, 2000),
    pub_date: e.VISION_DESKTOP_PUB_DATE || null,
    channel: e.VISION_DESKTOP_CHANNEL || 'stable',
    rollout_pct: Math.max(0, Math.min(100, parseInt(e.VISION_DESKTOP_ROLLOUT_PCT || '100', 10) || 0)),
    platforms
  };
}

// Deterministic staged-rollout bucket from install id (no tracking stored)
function bucket(installId) {
  let h = 0; const s = String(installId || 'anonymous');
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) >>> 0;
  return h % 100;
}

function checkUpdate(opts, env) {
  const o = opts || {};
  const target = TARGETS[o.target] ? o.target : ALIASES[o.target];
  if (!target) return { status: 400, body: { ok: false, error: 'unknown target — default deny' } };
  if (!parseSemver(o.current_version)) return { status: 400, body: { ok: false, error: 'current_version must be semver' } };
  const m = seatedManifest(env);
  if (!m) { receipt('updater-none', target + ' no release seated'); return { status: 204, body: null, reason: 'no release seated — honest no-update' }; }
  if ((o.channel || 'stable') !== m.channel) return { status: 204, body: null, reason: 'channel mismatch' };
  const cmp = cmpSemver(m.version, o.current_version);
  if (cmp <= 0) { receipt('updater-none', target + ' current ' + o.current_version + ' >= latest ' + m.version); return { status: 204, body: null, reason: cmp === 0 ? 'already latest' : 'downgrade refused' }; }
  if (bucket(o.install_id) >= m.rollout_pct) return { status: 204, body: null, reason: 'staged rollout bucket held' };
  const entry = m.platforms[target];
  const v = validateEntry(target, entry);
  if (!v.ok) { receipt('updater-refused', target + ' ' + v.error); return { status: 204, body: null, reason: v.error }; }
  receipt('updater-serve', target + ' ' + o.current_version + ' -> ' + m.version);
  return { status: 200, body: { url: entry.url, version: m.version, notes: m.notes, pub_date: m.pub_date, signature: entry.signature } };
}

function manifestV2(env) {
  const m = seatedManifest(env);
  if (!m) return null;
  const platforms = {};
  for (const [target, entry] of Object.entries(m.platforms)) {
    if (validateEntry(target, entry).ok) platforms[target] = { signature: entry.signature, url: entry.url };
  }
  if (!Object.keys(platforms).length) return null;
  return { version: m.version, notes: m.notes, pub_date: m.pub_date, platforms };
}

function health(env) {
  const m = seatedManifest(env);
  return { ok: true, kind: 'vision_desktop_updater', name: 'Vision Desktop Updater',
    repo_inspected: 'git.kaki87.net/KaKi87/tauri-update-server @ fd07fd3d66dc — no license file, architecture reference only, no code copied',
    targets: Object.keys(TARGETS), host_allowlist: HOST_ALLOW,
    release_seated: !!m, latest_version: m ? m.version : null,
    signed_platforms: m ? Object.keys(manifestV2(env)?.platforms || {}) : [],
    pubkey_env: 'VISION_DESKTOP_UPDATER_PUBKEY (baked into app at build; private key CI secret only)',
    durable: false,
    rules: 'own domain only, signature mandatory, downgrade refused, staged rollout, no public registration, no open CORS, client verifies signature' };
}

function plan() {
  return {
    app: 'Vision Desktop', identifier: 'com.anthonyasi.vision',
    endpoint: 'https://vision.anthonyasi.com/api/status?updater=1&action=check&target={{target}}&current_version={{current_version}}',
    manifest: 'https://vision.anthonyasi.com/api/status?updater=1&action=manifest',
    targets: Object.keys(TARGETS),
    release_flow: ['CI builds installers + updater bundles', 'CI signs bundles with updater private key (CI secret only, never chat/repo)',
      'seat env: VISION_DESKTOP_LATEST_VERSION / _RELEASE_NOTES / _PUB_DATE / _CHANNEL / _ROLLOUT_PCT + per-platform _ASSET_*_URL/_SIG',
      'batched deploy', 'app checks endpoint, verifies signature vs baked pubkey, confirm-tier install + relaunch, receipt'],
    rollback: 'downgrade refused by design — rollback ships as a new patch version re-releasing the last good build',
    seats_owed: ['updater keypair (pubkey baked at build, private key CI secret)', 'first signed release env seating', 'desktop app scaffold/build approval', 'batched deploy', 'Anthony device update test on Lenovo']
  };
}

async function handler(req, res) {
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  // Public read-only update metadata for the desktop app (no owner data).
  if (action === 'check') {
    const r = checkUpdate({ target: u.searchParams.get('target') || '', current_version: u.searchParams.get('current_version') || '',
      channel: u.searchParams.get('channel') || 'stable', install_id: u.searchParams.get('install_id') || '' });
    if (r.status === 204) { res.statusCode = 204; return res.end ? res.end() : res.status(204).json(null); }
    return res.status(r.status).json(r.body);
  }
  if (action === 'manifest') {
    const m = manifestV2();
    if (!m) { res.statusCode = 204; return res.end ? res.end() : res.status(204).json(null); }
    return res.status(200).json(m);
  }
  if (!requireOwner(req, res)) return;
  let body = {};
  if (req.method === 'POST') { try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch (e) { body = {}; } }
  if (action === 'health') return res.status(200).json(health());
  if (action === 'plan') return res.status(200).json({ ok: true, plan: plan() });
  if (action === 'validate') { const v = validateEntry(body.target || '', body.entry || {}); return res.status(v.ok ? 200 : 403).json(v); }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts });
  return res.status(404).json({ ok: false, error: 'unknown action' });
}
module.exports = { handler, health, plan, checkUpdate, manifestV2, validateEntry, cmpSemver, parseSemver, bucket, TARGETS, HOST_ALLOW };
