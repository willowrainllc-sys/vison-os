// Visio AUTO HELPER — Anthony 2026-12-26: "done on auto if the visio is on
// auto helper and doesn't have to ask for permission just tells the user
// what has been done and carried out in a log."
// Auto: approved-sites/registry sync + signed-in open/read/write(non-money).
// Gates kept: money/credit/spend = Ask, secrets/passwords/OTP/seed/biometric
// = human-only Deny, unauthenticated = Deny (wormhole seal).
// Muse "Always allow" approval cards still need the owning user's tap in
// Muse — auto helper cannot tap them and never claims it did; it logs
// 'owner-tap-needed' instead. Every decision/action -> log entry + summary.
'use strict';
const approvedSites = require('./approved-sites.js');

const SECRET_RE = /secret|password|passcode|otp|one[- ]?time|seed phrase|private.?key|biometric|authenticator/i;
const MONEY_RE = /pay|buy|sell|order|checkout|spend|transfer|withdraw|trade|swap|subscribe|billing|invoice/i;
const AUTO_ACTIONS = ['registry-sync','sites-sync','open','read','navigate','search','extract','screenshot','crawl','connect','wire','log','summarize'];

function decide(input = {}) {
  const { signedIn = false, autoHelper = false, action = 'read', site = '' } = input;
  const cls = approvedSites.classify(site || 'vision', { signedIn, action });
  if (!signedIn) return { permission:'deny', auto:false, ask:false, reason:'unauthenticated', site:cls.site };
  if (SECRET_RE.test(action)) return { permission:'deny', auto:false, ask:false, reason:'secrets-human-only', site:cls.site };
  if (MONEY_RE.test(action)) return { permission:'ask', auto:false, ask:true, reason:'money-ask', site:cls.site };
  if (!autoHelper) return { permission:'allow', auto:false, ask:false, reason:'auto-helper-off-manual', site:cls.site, approved:cls.approved };
  return { permission:'allow', auto:true, ask:false, approval_required:false,
    reason: cls.approved ? 'approved-site-auto' : 'signed-in-auto',
    site:cls.site, approved:cls.approved, bridges:cls.bridges || [] };
}

// Registry sync carried out on auto: same 152-site list to all 4 apps +
// team lanes, no permission ask, receipt = count + sha + where.
function registrySync({ signedIn = false, autoHelper = false, now = new Date() } = {}) {
  const d = decide({ signedIn, autoHelper, action:'registry-sync', site:'vision' });
  if (d.permission !== 'allow' || !d.auto)
    return { carried_out:false, decision:d, log:logEntry('registry-sync', d, 'not carried out: '+d.reason, now) };
  const receipt = { sites: approvedSites.SITES.length, sha256: approvedSites.SITES_SHA256,
    version: approvedSites.REGISTRY_VERSION, apps: approvedSites.APPS, team_lanes: approvedSites.TEAM_LANES };
  return { carried_out:true, decision:d, receipt,
    log: logEntry('registry-sync', d,
      'Synced '+receipt.sites+' approved sites (sha '+receipt.sha256.slice(0,12)+') to Vision, ASI, Anthony, FreeChat + team lanes. No permission asked — auto helper on.', now) };
}

function logEntry(action, decision, summary, now = new Date()) {
  return { ts: now.toISOString(), tz:'America/Chicago', actor:'Visio auto helper',
    action, permission:decision.permission, auto:!!decision.auto, ask:!!decision.ask,
    reason:decision.reason, site:decision.site || null, summary,
    owner_tap_needed: decision.reason === 'muse-card-owner-tap' };
}
function museCardLog(now = new Date()) {
  return logEntry('muse-always-allow-card',
    { permission:'ask', auto:false, ask:true, reason:'muse-card-owner-tap', site:null },
    'Muse "Always allow this site" card shown — needs your tap in Muse. Auto helper cannot tap it; registry already pre-wired inside the apps.', now);
}
function summarize(entries) {
  const done = entries.filter(e => e.permission === 'allow');
  const asks = entries.filter(e => e.ask);
  const denied = entries.filter(e => e.permission === 'deny');
  return 'Visio auto helper: '+done.length+' carried out, '+asks.length+' waiting on you (money/Muse card), '
    +denied.length+' denied (unauthenticated/secrets). Latest: '
    +(entries.length ? entries[entries.length-1].summary : 'nothing yet.');
}
module.exports = { decide, registrySync, logEntry, museCardLog, summarize, AUTO_ACTIONS };
