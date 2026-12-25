/* ==========================================================================
   VISION OS — control plane core (VISION-OS-AUTONOMOUS-1)
   Vision is the computer system itself: an OS shell / control plane over
   desktop, browser, code and agents. Chat/voice/video are inputs only.
   Operator: Anthony (phone + desktop, same user).

   Zero dependencies. Authorized / public / own only. No stealth, no login
   bypass, no captcha solving. Risky verbs (send/pay/delete/post/buy) stop
   at an approval gate; body actions (login/2FA/biometric/physical) stop at
   a body gate that only Anthony can clear. Nothing here fakes a send, a
   payment, a post, or a connected surface: unseated = reported unseated.
   Model code is untouched by this module.
   ========================================================================== */
'use strict';
const http = require('http');
const https = require('https');
const dns = require('dns');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');

const UA = 'Vision-OS/1.0 (+authorized crawler; respects robots)';
const STORE_FILE = process.env.VISION_OS_STATE_FILE || path.join(__dirname, '.vision-os-state.json');
const id = (p) => p + '_' + crypto.randomBytes(6).toString('hex');
const nowIso = () => new Date().toISOString();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- state (tasks, routines, own tabs, bridge) ------------ */
let state = { tasks: [], routines: null, ownTabs: [], bridge: null };
try { state = { ...state, ...JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) }; } catch { /* first boot */ }
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 1)); } catch { /* read-only host: memory only */ }
  }, 150);
}

const DEFAULT_ROUTINES = [
  { id: 'os-self-check', name: 'Vision OS self-check', surface: 'desktop', schedule: { type: 'interval', minutes: 360 },
    task: 'Vision OS self-check: verify browser bridge, crawler and task queue status', enabled: true },
  { id: 'team-good-morning', name: 'Team good morning board', surface: 'agents', schedule: { type: 'daily', time: '09:00', tz: 'America/Chicago' },
    task: 'Prepare team good-morning board (draft only, nothing sent)', enabled: true },
  { id: 'public-research-watch', name: 'Public research watch', surface: 'browser', schedule: { type: 'daily', time: '08:00', tz: 'America/Chicago' },
    task: 'Research watch: crawl https://example.com and summarize changes', enabled: false },
  { id: 'health-reminders', name: 'Health appointment reminders', surface: 'desktop', schedule: { type: 'daily', time: '10:00', tz: 'America/Chicago' },
    task: 'Remind Anthony: ringworm + psychiatry appointments until both are made (board only, nothing sent)', enabled: false },
];
if (!Array.isArray(state.routines)) state.routines = DEFAULT_ROUTINES.map((r) => ({ ...r, lastRun: null, nextRun: null }));
for (const r of state.routines) if (!r.nextRun) r.nextRun = nextRunFor(r, Date.now());

function nextRunFor(routine, fromMs) {
  const s = routine.schedule || {};
  if (s.type === 'interval') return new Date(fromMs + Math.max(5, s.minutes || 60) * 60000).toISOString();
  if (s.type === 'daily') {
    // Next HH:MM in the routine timezone, computed via Intl parts (no deps).
    const tz = s.tz || 'America/Chicago';
    const [hh, mm] = String(s.time || '09:00').split(':').map(Number);
    for (let addMin = 1; addMin <= 60 * 49; addMin += 1) {
      const t = new Date(fromMs + addMin * 60000);
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(t);
      const H = Number(parts.find((p) => p.type === 'hour').value) % 24;
      const M = Number(parts.find((p) => p.type === 'minute').value);
      if (H === hh && M === mm) { t.setSeconds(0, 0); return t.toISOString(); }
    }
  }
  return new Date(fromMs + 3600000).toISOString();
}

/* ---------------- gates: approval + body ------------------------------- */
// Approval gate: irreversible / outward actions. Body gate: only Anthony's
// own body/session can do it (login, 2FA, biometric, card, physical).
const BODY_RE = /\b(log ?in|sign ?in|password|2fa|two[- ]factor|one[- ]time code|otp|captcha|biometric|face ?id|finger ?print|plug in|unplug|restart (the )?(computer|pc|router)|swipe|insert (the )?card)\b/i;
const APPROVAL_RE = /\b(send|email|message|text|dm|post|publish|tweet|pay|buy|purchase|order|checkout|delete|remove|erase|wipe|transfer|withdraw|submit|apply|book|reserve|cancel (the )?(order|booking|subscription)|charge)\b/i;
function classifyGate(text) {
  const t = String(text || '');
  if (BODY_RE.test(t)) return { gate: 'body', reason: 'Needs Anthony himself (login/2FA/biometric/physical) — Vision stops here.' };
  if (APPROVAL_RE.test(t)) return { gate: 'approval', reason: 'Outward/irreversible action (send/pay/delete/post/buy) — needs Anthony approval.' };
  return { gate: 'none', reason: null };
}

/* ---------------- crawler (public/own/authorized only) ----------------- */
function isPrivateIp(ip) {
  if (!ip) return true;
  const v = String(ip).toLowerCase();
  if (v === '::1' || v === '::' || v.startsWith('fe80:') || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('::ffff:127.') || v.startsWith('::ffff:10.') || v.startsWith('::ffff:192.168.')) return true;
  const m = v.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) || (a === 198 && (b === 18 || b === 19)) || a >= 240;
}
async function validatePublicUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return { ok: false, status: 400, error: 'valid url required' }; }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, status: 400, error: 'http/https only' };
  if (u.username || u.password) return { ok: false, status: 400, error: 'URLs with embedded credentials are refused' };
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.lan'))
    return { ok: false, status: 403, error: 'Private/local hosts blocked in crawler; use the authorized local bridge instead' };
  if (/^[\d.]+$/.test(host) || host.includes(':')) {
    if (isPrivateIp(host)) return { ok: false, status: 403, error: 'Private/reserved IP blocked in crawler' };
    return { ok: true, url: u, dnsCheck: 'ip-literal-public' };
  }
  // DNS check: a public name must not resolve to a private address.
  // Residual risk (honest): check-then-connect TOCTOU / rebinding is not
  // fully pinned without a custom agent; redirects are re-validated.
  try {
    const addrs = await new Promise((resolve, reject) =>
      dns.lookup(host, { all: true }, (e, a) => (e ? reject(e) : resolve(a))));
    const ips = addrs.map((a) => a.address);
    const proxyFakeIp = ips.length && ips.every((ip) => /^198\.(18|19)\./.test(ip)) &&
      !!(process.env.https_proxy || process.env.HTTPS_PROXY || process.env.http_proxy);
    if (proxyFakeIp) return { ok: true, url: u, dnsCheck: 'proxy-fake-ip (198.18/15 via env proxy)' };
    if (ips.some(isPrivateIp)) return { ok: false, status: 403, error: `Host resolves to a private address (${host}) — blocked` };
    return { ok: true, url: u, dnsCheck: 'public' };
  } catch {
    return { ok: false, status: 502, error: `DNS lookup failed for ${host} - not crawled (fail closed)` };
  }
}

function fetchText(u, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const lib = u.protocol === 'https:' ? https : http;
    const req = lib.request({
      hostname: u.hostname, port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: u.pathname + u.search, method: 'GET', timeout: timeoutMs,
      headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,text/plain' },
    }, (up) => {
      let out = ''; let bytes = 0;
      up.on('data', (c) => { bytes += c.length; if (bytes > 800000) { req.destroy(); return; } out += c; });
      up.on('end', () => resolve({ status: up.statusCode || 500, body: out, headers: up.headers, truncated: bytes > 800000 }));
      up.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
    req.end();
  });
}
async function fetchTextRetry(u) {
  try { return await fetchText(u); }
  catch (e) { await sleep(1200); return fetchText(u); } // one polite retry (proxy tunnel flakes)
}

/* robots.txt: proper groups; Vision-OS group beats *; longest match wins. */
function parseRobots(body) {
  const groups = []; let cur = null;
  for (const rawLine of String(body).replace(/^﻿/, '').split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    const m = line.match(/^(user-agent|disallow|allow)\s*:\s*(.*)$/i);
    if (!m) continue;
    const k = m[1].toLowerCase(); const v = m[2].trim();
    if (k === 'user-agent') {
      if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(v.toLowerCase());
    } else if (cur) cur.rules.push({ type: k, path: v });
  }
  return groups;
}
function robotsVerdict(groups, pathname) {
  const specific = groups.filter((g) => g.agents.some((a) => a && 'vision-os'.startsWith(a.replace(/\*$/, '')) && a !== '*'));
  const chosen = specific.length ? specific : groups.filter((g) => g.agents.includes('*'));
  let best = null;
  for (const g of chosen) for (const r of g.rules) {
    if (!r.path) continue;
    const pattern = r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    const re = new RegExp('^' + pattern.replace(/\\\$$/, '$'));
    if (re.test(pathname) && (!best || r.path.length > best.path.length ||
        (r.path.length === best.path.length && r.type === 'allow'))) best = r;
  }
  return best ? best.type === 'allow' : true;
}
const robotsCache = new Map();
async function robotsAllowed(u) {
  const origin = u.origin;
  if (!robotsCache.has(origin) || Date.now() - robotsCache.get(origin).at > 3600000) {
    let entry = { at: Date.now(), groups: null, note: 'no robots.txt (allowed)' };
    try {
      const r = await fetchTextRetry(new URL('/robots.txt', origin));
      if (r.status === 200 && r.body) { entry.groups = parseRobots(r.body); entry.note = 'robots.txt checked'; }
    } catch { entry.note = 'robots check failed (proceeding public page only)'; }
    robotsCache.set(origin, entry);
  }
  const e = robotsCache.get(origin);
  if (!e.groups) return { allowed: true, note: e.note };
  const allowed = robotsVerdict(e.groups, u.pathname + u.search);
  return { allowed, note: allowed ? 'allowed by robots.txt' : 'disallowed by robots.txt for this path' };
}

/* per-host politeness: 1 request / 2s / host */
const hostLastAt = new Map();
async function paceHost(host, wait) {
  const last = hostLastAt.get(host) || 0;
  const waitMs = 2000 - (Date.now() - last);
  if (waitMs > 0) {
    if (!wait) return waitMs;
    await sleep(Math.min(waitMs, 10000));
  }
  hostLastAt.set(host, Date.now());
  return 0;
}

const decodeEntities = (s) => String(s)
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
function extractPage(html, base) {
  const title = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim() || null;
  const description = decodeEntities(
    (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
     html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i) || [])[1] || '').trim() || null;
  const headings = [...html.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => decodeEntities(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean).slice(0, 20);
  const main = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(nav|header|footer|aside|form|noscript)[\s\S]*?<\/\1>/gi, ' ');
  const text = decodeEntities(main.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  const links = [...new Set([...html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)]
    .map((m) => { try { const l = new URL(m[1], base); return /^https?:$/.test(l.protocol) ? l.href : null; } catch { return null; } })
    .filter(Boolean))].slice(0, 25);
  return { title, description, headings, text, links };
}
function extractiveSummary(text, maxSentences = 5) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.length > 40 && s.length < 400);
  if (sentences.length <= maxSentences) return sentences.join(' ') || text.slice(0, 900);
  const freq = {};
  for (const w of text.toLowerCase().match(/[a-z][a-z-]{3,}/g) || []) freq[w] = (freq[w] || 0) + 1;
  return sentences
    .map((s, i) => ({ s, i, score: (s.toLowerCase().match(/[a-z][a-z-]{3,}/g) || [])
      .reduce((a, w) => a + Math.min(freq[w] || 0, 8), 0) / Math.sqrt(s.length) * (1 + 2.5 / (i + 2)) })) // lead sentences carry the definition
    .sort((a, b) => b.score - a.score).slice(0, maxSentences)
    .sort((a, b) => a.i - b.i).map((x) => x.s).join(' ');
}

async function crawl(rawUrl, { waitForPace = false } = {}) {
  const v = await validatePublicUrl(rawUrl);
  if (!v.ok) return { ok: false, status: v.status, error: v.error };
  let target = v.url;
  const retryAfterMs = await paceHost(target.hostname, waitForPace);
  if (retryAfterMs > 0) return { ok: false, status: 429, error: 'Rate limited: 1 crawl / 2s / host', retryAfterMs };
  const robots = await robotsAllowed(target);
  if (!robots.allowed) return { ok: false, status: 403, robots: robots.note, error: 'robots.txt disallows this path — not crawled' };
  let page; let hops = 0;
  for (;;) {
    try { page = await fetchTextRetry(target); }
    catch (e) { return { ok: false, status: 502, robots: robots.note, error: e.message }; }
    if ([301, 302, 303, 307, 308].includes(page.status) && page.headers.location) {
      if (++hops > 3) return { ok: false, status: 502, error: 'Too many redirects (>3)' };
      const next = new URL(page.headers.location, target);
      const nv = await validatePublicUrl(next.href);
      if (!nv.ok) return { ok: false, status: nv.status, error: 'Redirect blocked: ' + nv.error };
      const nr = await robotsAllowed(nv.url);
      if (!nr.allowed) return { ok: false, status: 403, robots: nr.note, error: 'Redirect target disallowed by robots.txt — not crawled' };
      target = nv.url; continue;
    }
    break;
  }
  if (page.status !== 200) return { ok: false, status: 502, robots: robots.note, error: `HTTP ${page.status}` };
  const ctype = String(page.headers['content-type'] || '');
  if (ctype && !/(text\/html|application\/xhtml|text\/plain)/i.test(ctype))
    return { ok: false, status: 415, error: `Not a readable page (content-type ${ctype.split(';')[0]})` };
  const ex = extractPage(page.body, target);
  return {
    ok: true, status: 200, engine: 'vision-crawler-authorized', url: target.href,
    title: ex.title, description: ex.description, headings: ex.headings, robots: robots.note,
    dnsCheck: v.dnsCheck, summary: extractiveSummary(ex.text), excerpt: ex.text.slice(0, 1200),
    chars: ex.text.length, words: ex.text ? ex.text.split(/\s+/).length : 0, links: ex.links,
    policy: 'public/own/authorized only, robots respected, rate-limited 1/2s/host, honest UA, no stealth, no login bypass',
  };
}

async function research({ question, urls }) {
  let targets = (urls || []).slice(0, 5);
  let finder = null;
  if (!targets.length && question) {
    // Keyless public finder: Wikipedia opensearch API (labeled, not web search).
    finder = 'wikipedia-opensearch (keyless public API; no general web-search connector seated)';
    // Try the question, then progressively shorter content-word queries:
    // opensearch matches titles, so "Research web crawlers and how robots
    // works" must degrade to "web crawlers robots" to find sources.
    const clean = String(question).replace(/^\s*(research|find out|look up|investigate)\s+/i, '').slice(0, 160);
    const words = clean.toLowerCase().match(/[a-z][a-z-]{2,}/g) || [];
    const stop = new Set(['and','the','how','what','works','work','does','with','for','from','that','this']);
    const content = words.filter((w) => !stop.has(w));
    const queries = [...new Set([clean, content.slice(0, 4).join(' '), content.slice(0, 2).join(' ')])].filter(Boolean);
    for (const q of queries) {
      const api = 'https://en.wikipedia.org/w/api.php?action=opensearch&limit=3&format=json&search=' + encodeURIComponent(q);
      const r = await fetchTextRetry(new URL(api));
      const json = JSON.parse(r.body);
      targets = (json[3] || []).slice(0, 2);
      if (targets.length) { finder += `; matched query "${q}"`; break; }
    }
    if (!targets.length) return { ok: false, status: 404, finder, error: 'No public sources found for that question — give Vision URLs to research.' };
  }
  if (!targets.length) return { ok: false, status: 400, error: 'question or urls required' };
  const sources = [];
  for (const u of targets) {
    const c = await crawl(u, { waitForPace: true });
    sources.push(c.ok
      ? { url: c.url, title: c.title, robots: c.robots, summary: c.summary, headings: c.headings.slice(0, 6), chars: c.chars }
      : { url: u, error: c.error, robots: c.robots || null });
  }
  const good = sources.filter((s) => !s.error);
  return {
    ok: good.length > 0, status: good.length ? 200 : 502, engine: 'vision-research-extractive',
    question: question || null, finder, sources,
    brief: good.map((s, i) => `[${i + 1}] ${s.title || s.url}: ${s.summary}`).join('\n\n') || null,
    note: 'Extractive brief from crawled public pages (no model call, no invented facts). Citations are the source URLs.',
  };
}

/* ---------------- planner + executor (plan -> act -> verify) ----------- */
const URL_RE = /https?:\/\/[^\s"'<>]+/gi;
function planTask({ title, detail, source, urls, transcript }) {
  const text = [title, detail, transcript].filter(Boolean).join('\n');
  const foundUrls = [...new Set([...(urls || []), ...(text.match(URL_RE) || [])])].slice(0, 5);
  const steps = [];
  const add = (kind, label, extra = {}) => {
    const g = classifyGate(label);
    steps.push({ id: id('step'), kind, label, gate: extra.gate || g.gate,
      gateReason: extra.gateReason || g.reason, status: 'pending', evidence: null, at: null });
  };
  if (source === 'video' && !transcript && !detail) {
    add('body', 'Anthony: paste the video transcript/steps (Vision cannot watch video yet — no fake watching)',
      { gate: 'body', gateReason: 'Video understanding is not seated; transcript/steps from Anthony unlock the plan.' });
    return steps;
  }
  if (source === 'video' && transcript) {
    const lines = transcript.split(/\r?\n/).map((l) => l.replace(/^\s*(step\s*)?\d+[.)]\s*/i, '').trim()).filter((l) => l.length > 8);
    for (const line of lines.slice(0, 10)) {
      const lineUrls = line.match(URL_RE) || [];
      if (lineUrls.length) add('crawl', `Crawl + understand ${lineUrls[0]} (from video steps)`, {});
      else add('note', `Video step: ${line.slice(0, 180)}`);
    }
    if (steps.length) return steps;
  }
  if (/\bopen\b/i.test(title) && foundUrls.length) add('browser_open', `Open own browser tab: ${foundUrls[0]}`);
  else if (foundUrls.length > 1 || /\bresearch|compare|investigate\b/i.test(text))
    add('research', `Research: ${title}`.slice(0, 200), {});
  else if (foundUrls.length === 1) add('crawl', `Crawl + understand ${foundUrls[0]}`);
  else if (/\bresearch|find out|look up|what is|how (do|does|to)\b/i.test(text))
    add('research', `Research: ${title}`.slice(0, 200), {});
  else if (/\bself-check|status check|verify (the )?(os|system|bridge)\b/i.test(text))
    add('self_check', 'Vision OS self-check (browser bridge, crawler policy, queue)');
  else add('note', `Board task: ${title}`.slice(0, 200));
  // A risky tail (e.g. "...and email it to X") becomes its own gated step.
  const tail = text.match(/\b(and|then)\s+((send|email|message|post|publish|pay|buy|delete|submit|book)\b[^.\n]*)/i);
  if (tail && !steps.some((s) => s.gate !== 'none')) add('gated_action', tail[2].trim().slice(0, 200));
  if (classifyGate(title).gate !== 'none' && steps.every((s) => s.gate === 'none'))
    add('gated_action', title.slice(0, 200));
  add('verify', 'Verify result + report to Anthony board');
  return steps.slice(0, 12);
}

let browserHooks = { status: async () => ({ obscuraOnline: false, playwrightInstalled: false }),
  openTab: async () => ({ ok: false, error: 'browser hooks not wired' }),
  closeTab: async () => ({ ok: false, error: 'browser hooks not wired' }) };
function setBrowserHooks(hooks) { browserHooks = { ...browserHooks, ...hooks }; }

async function executeStep(task, step) {
  step.status = 'running'; step.at = nowIso(); save();
  try {
    if (step.kind === 'crawl') {
      const url = (step.label.match(URL_RE) || [])[0] || (task.urls || [])[0];
      const c = await crawl(url, { waitForPace: true });
      if (!c.ok) throw new Error(c.error);
      step.evidence = { url: c.url, title: c.title, robots: c.robots, chars: c.chars, summary: c.summary };
      step.verified = c.chars > 0 && !!c.summary;
    } else if (step.kind === 'research') {
      const r = await research({ question: task.title, urls: task.urls });
      if (!r.ok) throw new Error(r.error || 'research found no readable sources');
      step.evidence = { finder: r.finder, sources: r.sources.map((s) => ({ url: s.url, title: s.title || null, error: s.error || null })), brief: r.brief };
      step.verified = r.sources.some((s) => !s.error);
    } else if (step.kind === 'browser_open') {
      const url = (step.label.match(URL_RE) || [])[0];
      const r = await browserHooks.openTab(url);
      if (!r.ok) { step.status = 'blocked'; step.evidence = r; step.verified = false; save(); return 'blocked'; }
      step.evidence = r; step.verified = !!r.url;
    } else if (step.kind === 'self_check') {
      const b = await browserHooks.status();
      step.evidence = { browser: b, tasks: state.tasks.length, routines: state.routines.map((r) => ({ id: r.id, enabled: r.enabled, nextRun: r.nextRun })) };
      step.verified = true;
    } else if (step.kind === 'gated_action') {
      // Approved by Anthony, but no send/pay/post connector is seated in Vision.
      // Honest handoff instead of a fake "sent".
      step.evidence = { approved: true, executed: false,
        handoff: 'Approved. No send/pay/post/delete connector seated in Vision OS yet — handed to Anthony/team with this exact text. Nothing was sent/paid/posted/deleted.' };
      step.verified = false;
    } else if (step.kind === 'verify') {
      const prior = task.plan.filter((s) => s !== step);
      step.evidence = { stepsDone: prior.filter((s) => s.status === 'done').length,
        stepsBlocked: prior.filter((s) => s.status === 'blocked').length,
        stepsVerified: prior.filter((s) => s.verified).length };
      step.verified = true;
    } else { // note / body-cleared note
      step.evidence = { note: 'Recorded on the OS board. No external action taken.' };
      step.verified = true;
    }
    step.status = 'done';
  } catch (e) {
    step.status = 'failed'; step.evidence = { error: e.message }; step.verified = false;
  }
  step.at = nowIso(); save();
  return step.status;
}

const running = new Set();
async function runTask(task) {
  if (running.has(task.id)) return task;
  running.add(task.id);
  task.status = 'RUNNING'; task.updatedAt = nowIso(); save();
  try {
    for (const step of task.plan) {
      if (step.status === 'done') continue;
      if (step.gate !== 'none' && !step.gateCleared) {
        task.status = step.gate === 'body' ? 'AWAITING_BODY' : 'AWAITING_APPROVAL';
        task.waitingOn = { stepId: step.id, gate: step.gate, reason: step.gateReason, label: step.label };
        task.updatedAt = nowIso(); save();
        return task;
      }
      const outcome = await executeStep(task, step);
      if (outcome === 'blocked') {
        task.status = 'BLOCKED'; task.waitingOn = { stepId: step.id, gate: 'setup', reason: step.evidence?.error || 'surface not seated' };
        task.updatedAt = nowIso(); save();
        return task;
      }
    }
    const failed = task.plan.some((s) => s.status === 'failed');
    task.status = failed ? 'FAILED' : 'DONE';
    task.waitingOn = null;
    task.result = task.plan.filter((s) => s.evidence?.brief || s.evidence?.summary)
      .map((s) => s.evidence.brief || s.evidence.summary).join('\n\n') || null;
    task.updatedAt = nowIso(); save();
    return task;
  } finally { running.delete(task.id); }
}

function createTask({ title, detail = '', source = 'chat', urls = [], transcript = '', autoRun = true }) {
  const task = {
    id: id('task'), title: String(title || 'Untitled task').slice(0, 300),
    detail: String(detail || '').slice(0, 4000), source, urls: (urls || []).slice(0, 5),
    status: 'QUEUED', plan: planTask({ title, detail, source, urls, transcript }),
    waitingOn: null, result: null, createdAt: nowIso(), updatedAt: nowIso(),
  };
  state.tasks.unshift(task);
  state.tasks = state.tasks.slice(0, 200);
  save();
  if (autoRun) runTask(task).catch(() => {});
  return task;
}

/* routines tick: creates local tasks only — never sends/pays/posts */
setInterval(() => {
  const now = Date.now();
  for (const r of state.routines) {
    if (!r.enabled || !r.nextRun || Date.parse(r.nextRun) > now) continue;
    r.lastRun = nowIso(); r.nextRun = nextRunFor(r, now);
    createTask({ title: r.task, source: 'routine', autoRun: true });
  }
  save();
}, 30000).unref?.();

/* ---------------- code surface (allowlisted checks, no shell) ---------- */
const CODE_ALLOWLIST = ['server.js', 'vision-os-core.js', 'vision-ecosystem.js', 'vision-merge.js', 'vision-os-ui.js', 'app.js', 'browser-runner.js', 'vision-connectors-hub.js', 'command-os.js', 'voice-engine.js', 'os-task-store.js', 'phone.js'];
function codeCheck() {
  return Promise.all(CODE_ALLOWLIST.map((f) => new Promise((resolve) => {
    if (!fs.existsSync(path.join(__dirname, f))) return resolve({ file: f, ok: false, error: 'missing' });
    execFile(process.execPath, ['--check', path.join(__dirname, f)], { timeout: 10000 },
      (e) => resolve({ file: f, ok: !e, error: e ? String(e.stderr || e.message).slice(0, 300) : null }));
  })));
}

/* ---------------- HTTP surface ------------------------------------------ */
function originGuard(req) {
  // Mutating OS endpoints: a random website must not drive Anthony's OS via
  // localhost. Browser requests carry Origin — only Vision's own origin (or
  // the extension, heartbeat only) passes. Local tools (no Origin) pass.
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const o = new URL(origin);
    // Same-origin (localhost desktop or Tailscale phone page) or loopback.
    return o.host === String(req.headers.host || '') ||
      ['localhost', '127.0.0.1', '[::1]'].includes(o.hostname);
  } catch { return false; }
}

async function handleOsApi(req, res, reqUrl, { readBody, sendJson }) {
  const p = reqUrl.pathname;
  const mutating = req.method === 'POST';
  if (mutating && !originGuard(req) && p !== '/api/os/browser/bridge/heartbeat')
    return sendJson(res, 403, { ok: false, error: 'Cross-origin control of Vision OS refused. Open Vision on this computer.' }), true;
  const body = async () => { try { return JSON.parse((await readBody(req)) || '{}'); } catch { return {}; } };

  if (p === '/api/os/status' && req.method === 'GET') {
    const b = await browserHooks.status();
    sendJson(res, 200, {
      ok: true, service: 'VISION-OS-AUTONOMOUS-1',
      frame: 'Vision is the OS shell / control plane. Chat, voice and video are inputs only.',
      operator: 'Anthony (phone + desktop, same user)',
      surfaces: {
        desktop: { status: 'host process running', platform: process.platform, node: process.version,
          uptimeSec: Math.round(process.uptime()),
          nativeDesktopControl: 'NOT SEATED — needs Anthony host agent (mouse/keyboard/windows). Tasks/routines run here now.' },
        browser: { ...b, ownTabs: state.ownTabs.filter((t) => !t.closed),
          extensionBridge: state.bridge && Date.now() - state.bridge.at < 120000
            ? { online: true, tabs: state.bridge.tabs, lastHeartbeat: new Date(state.bridge.at).toISOString() }
            : { online: false, note: 'No extension heartbeat. Install Anthony extension or use CDP lane; own-tab open/close works in the Vision UI.' } },
        code: { status: 'allowlisted checks only', files: CODE_ALLOWLIST,
          note: 'No arbitrary shell endpoint by design. Code edits are approval-gated tasks for Anthony/team.' },
        agents: { team: ['Selena', 'Anthony Christopher', 'Alpha', 'Omega', 'Ghost', 'Vision (Visio)', 'Rumi Lily'],
          queue: state.tasks.filter((t) => !['DONE', 'FAILED', 'DENIED'].includes(t.status)).length },
        tasks: { total: state.tasks.length,
          awaitingApproval: state.tasks.filter((t) => t.status === 'AWAITING_APPROVAL').length,
          awaitingBody: state.tasks.filter((t) => t.status === 'AWAITING_BODY').length },
        routines: state.routines.map((r) => ({ id: r.id, name: r.name, enabled: r.enabled, nextRun: r.nextRun, lastRun: r.lastRun })),
      },
      gates: 'send/pay/delete/post/buy = approval gate; login/2FA/biometric/physical = body gate (Anthony only)',
      policy: 'authorized/public/own only, robots + rate limit, no stealth/evasion',
      routes: ['GET /api/os/status', 'POST /api/os/tasks', 'GET /api/os/tasks', 'GET /api/os/tasks/:id',
        'POST /api/os/tasks/:id/approve|deny|run|cancel', 'GET /api/os/routines',
        'POST /api/os/routines/:id/run-now|toggle', 'POST /api/research', 'GET /api/crawl?url=',
        'GET /api/os/browser/status', 'POST /api/os/browser/tabs', 'POST /api/os/browser/tabs/:id/close',
        'POST /api/os/browser/bridge/heartbeat', 'POST /api/os/code/check'],
    });
    return true;
  }
  if (p === '/api/research' && req.method === 'POST') {
    const b = await body();
    const r = await research({ question: b.question || b.title, urls: b.urls || (b.url ? [b.url] : []) });
    sendJson(res, r.status || 200, r);
    return true;
  }
  if (p === '/api/os/tasks' && req.method === 'GET') { sendJson(res, 200, { ok: true, tasks: state.tasks.slice(0, 50) }); return true; }
  if (p === '/api/os/tasks' && req.method === 'POST') {
    const b = await body();
    if (!b.title && !b.transcript) { sendJson(res, 400, { ok: false, error: 'title (or video transcript) required' }); return true; }
    const task = createTask({ title: b.title || 'Video task', detail: b.detail, source: b.source || 'chat',
      urls: b.urls, transcript: b.transcript, autoRun: b.autoRun !== false });
    sendJson(res, 201, { ok: true, task });
    return true;
  }
  const taskMatch = p.match(/^\/api\/os\/tasks\/([\w-]+)(?:\/(approve|deny|run|cancel))?$/);
  if (taskMatch) {
    const task = state.tasks.find((t) => t.id === taskMatch[1]);
    if (!task) { sendJson(res, 404, { ok: false, error: 'task not found' }); return true; }
    if (req.method === 'GET' && !taskMatch[2]) { sendJson(res, 200, { ok: true, task }); return true; }
    if (req.method === 'POST') {
      const b = await body();
      const action = taskMatch[2];
      if (action === 'deny') { task.status = 'DENIED'; task.waitingOn = null; task.updatedAt = nowIso(); save(); }
      else if (action === 'cancel') { task.status = 'CANCELLED'; task.waitingOn = null; task.updatedAt = nowIso(); save(); }
      else if (action === 'approve') {
        // Body gate can only be cleared by Anthony saying he did it himself.
        const waiting = task.plan.find((s) => s.id === task.waitingOn?.stepId);
        if (waiting?.gate === 'body' && b.bodyDone !== true) {
          sendJson(res, 409, { ok: false, error: 'Body gate: Anthony must do this himself, then approve with bodyDone:true.', task });
          return true;
        }
        if (waiting) { waiting.gateCleared = true; waiting.clearedBy = b.by || 'Anthony'; waiting.clearedAt = nowIso(); }
        task.waitingOn = null; save();
        await runTask(task);
      } else if (action === 'run') { await runTask(task); }
      sendJson(res, 200, { ok: true, task });
      return true;
    }
  }
  if (p === '/api/os/routines' && req.method === 'GET') { sendJson(res, 200, { ok: true, routines: state.routines }); return true; }
  const routineMatch = p.match(/^\/api\/os\/routines\/([\w-]+)\/(run-now|toggle)$/);
  if (routineMatch && req.method === 'POST') {
    const r = state.routines.find((x) => x.id === routineMatch[1]);
    if (!r) { sendJson(res, 404, { ok: false, error: 'routine not found' }); return true; }
    if (routineMatch[2] === 'toggle') { r.enabled = !r.enabled; r.nextRun = nextRunFor(r, Date.now()); save(); sendJson(res, 200, { ok: true, routine: r }); return true; }
    r.lastRun = nowIso(); r.nextRun = nextRunFor(r, Date.now()); save();
    const task = createTask({ title: r.task, source: 'routine', autoRun: true });
    sendJson(res, 201, { ok: true, routine: r, task });
    return true;
  }
  if (p === '/api/os/browser/status' && req.method === 'GET') {
    const b = await browserHooks.status();
    sendJson(res, 200, { ok: true, ...b, ownTabs: state.ownTabs.filter((t) => !t.closed),
      extensionBridge: state.bridge && Date.now() - state.bridge.at < 120000
        ? { online: true, tabs: state.bridge.tabs, lastHeartbeat: new Date(state.bridge.at).toISOString() }
        : { online: false, note: 'No extension heartbeat in last 2 min — bridge offline, not faked.' } });
    return true;
  }
  if (p === '/api/os/browser/bridge/heartbeat' && req.method === 'POST') {
    const b = await body();
    state.bridge = { at: Date.now(), tabs: Array.isArray(b.tabs) ? b.tabs.slice(0, 50) : [], agent: String(b.agent || 'extension').slice(0, 80) };
    save();
    sendJson(res, 200, { ok: true, bridge: 'online' });
    return true;
  }
  if (p === '/api/os/browser/tabs' && req.method === 'POST') {
    const b = await body();
    if (!b.url || !/^https?:\/\//i.test(b.url)) { sendJson(res, 400, { ok: false, error: 'http/https url required' }); return true; }
    const v = await validatePublicUrl(b.url);
    if (!v.ok) { sendJson(res, v.status || 403, { ok: false, error: v.error }); return true; }
    const r = await browserHooks.openTab(b.url);
    sendJson(res, r.ok ? 201 : 503, r.ok ? { ok: true, tab: r } : { ok: false, ...r,
      fallback: 'Use OPEN TAB in the Vision UI (window.open own tab) until CDP/extension bridge is seated.' });
    return true;
  }
  const tabMatch = p.match(/^\/api\/os\/browser\/tabs\/([\w-]+)\/close$/);
  if (tabMatch && req.method === 'POST') {
    const r = await browserHooks.closeTab(tabMatch[1]);
    sendJson(res, r.ok ? 200 : 404, r);
    return true;
  }
  if (p === '/api/os/code/check' && req.method === 'POST') {
    const results = await codeCheck();
    sendJson(res, 200, { ok: results.every((r) => r.ok), surface: 'code', results });
    return true;
  }
  return false;
}

module.exports = { crawl, research, createTask, runTask, classifyGate, planTask,
  handleOsApi, setBrowserHooks, originGuard, state, save, nextRunFor, robotsVerdict, parseRobots };
