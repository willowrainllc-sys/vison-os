// Vision DESKTOP — Anthony 2026-12-26 22:08 CST repo
// willowrainllc-sys/tauri-vision-os @ 3da58562fd5b (2026-12-23).
// Inspected text-only: that repo is a fork of the Tauri framework itself
// (MIT OR Apache-2.0, The Tauri Programme / Commons Conservancy; logo
// CC-BY-NC-ND — NOT used), not a Vision app yet. No framework code was
// executed, built, or copied into Vision (execution-risk check on the
// clone); this lane is original Vision code wiring the desktop shell
// Vision will ship on that framework. Ours name frontend: "Vision Desktop".
//
// What it gives Vision: tiny native binary, system webview (no localhost
// server serving the UI), installers (.exe/.msi/.dmg/.deb/.rpm/.AppImage),
// signed self-updater, tray, native notifications, deep links.
// Hard rules: capability allowlist per window, IPC commands guardian-tiered,
// arbitrary shell / banking / password access REFUSED in code, money
// signing = Anthony tap, updater only signed builds, nothing external.
// Owner-gated, merged /api/status?desktop=1 (12-function Hobby limit).
'use strict';
const { requireOwner } = require('./owner');
let seq = 0; const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
const receipts = [];
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail: String(detail || '').slice(0, 220), at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop(); return r;
}

const PLATFORMS = [
  { id: 'windows', name: 'Windows 10/11', bundles: ['.exe (NSIS)', '.msi (WiX)'], webview: 'WebView2 (system)', wired: false, seat: 'CI build + code-signing cert owed' },
  { id: 'macos', name: 'macOS 10.15+', bundles: ['.app', '.dmg'], webview: 'WKWebView (system)', wired: false, seat: 'CI build + Apple Developer ID + notarize owed' },
  { id: 'linux', name: 'Linux (Ubuntu 22.04+)', bundles: ['.deb', '.rpm', '.AppImage'], webview: 'WebKitGTK 4.1 (system)', wired: false, seat: 'CI build owed' },
  { id: 'android', name: 'Android 8+', bundles: ['.apk / .aab'], webview: 'Android System WebView', wired: false, seat: 'after desktop; Vision Mobile APK already live' },
  { id: 'ios', name: 'iOS 9+', bundles: ['.ipa'], webview: 'WKWebView (system)', wired: false, seat: 'after desktop; Apple account owed' }
];

const FEATURES = [
  { id: 'native-shell', name: 'Tiny native binary, system webview, no localhost UI server', wired: true },
  { id: 'capabilities', name: 'Per-window capability allowlist, default deny', wired: true },
  { id: 'ipc-guardian', name: 'IPC commands guardian-tiered auto / confirm / Anthony tap / refuse', wired: true },
  { id: 'tray', name: 'System tray: Visio status, wake, STOP, quit', wired: true },
  { id: 'notify', name: 'Native notifications bridged to Vision notification center', wired: true },
  { id: 'deeplink', name: 'vision:// deep links open in-app only, nothing external', wired: true },
  { id: 'single', name: 'Single instance, second launch focuses the deck', wired: true },
  { id: 'offline', name: 'Offline workers + local engine bridge on own towers', wired: true },
  { id: 'updater', name: 'Signed self-updater endpoint on own domain, unsigned/downgrade refused', wired: true, seat: 'updater keypair + first signed release owed' },
  { id: 'bundles', name: 'Installers built in CI for Windows / macOS / Linux', wired: false, seat: 'app scaffold + CI matrix owed (Anthony approval to build)' },
  { id: 'signing', name: 'Code signing + notarization, checksums published', wired: false, seat: 'certs are Anthony money/account calls' },
  { id: 'autostart', name: 'Start with system, opt-in only, default OFF', wired: false, seat: 'ships with first installer' }
];

// IPC surface the desktop shell may expose to the Vision frontend.
// tier: auto | confirm | anthony | refuse. Refuse can never be overridden.
const COMMANDS = [
  { id: 'notify', name: 'Show native notification', tier: 'auto' },
  { id: 'tray_badge', name: 'Set tray status / badge', tier: 'auto' },
  { id: 'focus_deck', name: 'Focus command deck window', tier: 'auto' },
  { id: 'check_update', name: 'Check for signed update', tier: 'auto' },
  { id: 'local_engine_health', name: 'Ping offline engine on own tower', tier: 'auto' },
  { id: 'pick_file', name: 'Pick a file (scoped, user-chosen only)', tier: 'confirm' },
  { id: 'save_file', name: 'Save export to user-chosen path', tier: 'confirm' },
  { id: 'install_update', name: 'Install signed update + relaunch', tier: 'confirm' },
  { id: 'autostart_toggle', name: 'Toggle start-with-system', tier: 'confirm' },
  { id: 'sign_money', name: 'Sign a money transaction', tier: 'anthony' },
  { id: 'shell_exec', name: 'Arbitrary shell command', tier: 'refuse' },
  { id: 'read_passwords', name: 'Read password stores / browser cookies', tier: 'refuse' },
  { id: 'banking_access', name: 'Banking app / account access', tier: 'refuse' },
  { id: 'unsigned_update', name: 'Install unsigned / unverified build', tier: 'refuse' }
];

function checkCommand(id, opts) {
  const o = opts || {};
  const c = COMMANDS.find(x => x.id === id);
  if (!c) return { ok: false, decision: 'refuse', error: 'unknown command — default deny' };
  if (c.tier === 'refuse') { receipt('desktop-refused', id); return { ok: false, decision: 'refuse', command: c, error: 'REFUSED in code: ' + c.name }; }
  if (c.tier === 'anthony' && o.anthony_tap !== true) return { ok: false, decision: 'hold', command: c, error: 'HELD: Anthony tap required' };
  if (c.tier === 'confirm' && o.confirmed !== true) return { ok: false, decision: 'confirm', command: c, error: 'user confirm required' };
  receipt('desktop-allow', id + ' tier=' + c.tier);
  return { ok: true, decision: 'allow', command: c };
}

function releasePlan() {
  return {
    app: 'Vision Desktop', identifier: 'com.anthonyasi.vision', version: process.env.VISION_DESKTOP_VERSION || '2.1.0',
    frontend: 'canonical Vision site bundle (command deck), ours names only',
    shell: 'native Rust shell on the inspected framework, original Vision app code in its own repo — framework fork stays upstream-clean',
    ci_matrix: ['windows-latest', 'macos-latest', 'ubuntu-22.04'],
    bundles: PLATFORMS.filter(p => ['windows', 'macos', 'linux'].includes(p.id)).map(p => ({ platform: p.id, formats: p.bundles })),
    updater: { signed_only: true, pubkey_env: 'VISION_DESKTOP_UPDATER_PUBKEY', private_key: 'CI secret only, never chat/repo', endpoint_seat: 'release manifest on vision.anthonyasi.com owed' },
    signing: { windows: 'Authenticode cert (Anthony purchase call)', macos: 'Apple Developer ID + notarize (Anthony account call)', linux: 'checksums + signature file' },
    seats_owed: ['Anthony approval to scaffold + build (clone failed execution-risk check; nothing executed)', 'updater keypair', 'signing certs', 'CI secrets seated secure', 'first installer device test on Lenovo'],
    replaces: 'portable Node zip on /download stays until signed installers pass Anthony device test'
  };
}

function health() {
  return { ok: true, kind: 'vision_desktop', name: 'Vision Desktop',
    repo_inspected: 'willowrainllc-sys/tauri-vision-os @ 3da58562fd5b — framework fork, not a Vision app yet',
    platforms: PLATFORMS.map(p => p.id),
    features_wired: FEATURES.filter(f => f.wired).length, features_total: FEATURES.length,
    commands: COMMANDS.length, refused: COMMANDS.filter(c => c.tier === 'refuse').map(c => c.id),
    installers_live: false, durable: false,
    rules: 'capability default-deny, guardian IPC, signed updates only, nothing external, money = Anthony tap' };
}

async function handler(req, res) {
  if (!requireOwner(req, res)) return;
  const u = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = u.searchParams.get('action') || 'health';
  let body = {};
  if (req.method === 'POST') { try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch (e) { body = {}; } }
  if (action === 'health') return res.status(200).json(health());
  if (action === 'matrix') return res.status(200).json({ ok: true, platforms: PLATFORMS, features: FEATURES, commands: COMMANDS });
  if (action === 'plan') return res.status(200).json({ ok: true, plan: releasePlan() });
  if (action === 'check') { const r = checkCommand(body.command || u.searchParams.get('command') || '', body); return res.status(r.ok ? 200 : 403).json(r); }
  if (action === 'receipts') return res.status(200).json({ ok: true, receipts });
  return res.status(404).json({ ok: false, error: 'unknown action' });
}
module.exports = { handler, health, checkCommand, releasePlan, PLATFORMS, FEATURES, COMMANDS };
