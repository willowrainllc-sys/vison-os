// Vision Second Brain — Khoj feature parity, better (2026-12-26).
// Anthony direction: wire Khoj's whole list into Vision better than Khoj.
// Khoj itself stays a HEADLESS backend service (AGPL-3.0 separate self-host,
// 127.0.0.1:42110, anonymous-local or kk- API key, Obsidian Force Sync);
// Vision is the frontend + execution layer on top. Zero Khoj code copied.
// This lib adds, owner/API-key gated, merged into /api/status?brain=vision:
//  1. Any LLM: own Ollama gen-x 9B, LM Studio/vLLM/any OpenAI-compatible,
//     OpenRouter FREE models only (openrouter/free or *:free, $0; any paid
//     model/fallback hard-blocked unless BRAIN_PAID_ACK=1 +
//     OPENROUTER_ALLOW_PAID=1), OpenAI/Anthropic/Gemini/DeepSeek (paid
//     lanes spend-ack gated).
//  2. Knowledge index: Markdown/Org/text, PDF, Word (.docx), Notion, GitHub
//     repos, images (metadata; OCR seat owed), live web page reading.
//  3. Multi-step research loops + custom agents (persona/knowledge/model/
//     MCP tools) with step receipts.
//  4. Automations: scheduled research briefings -> push/email (seat owed),
//     voice flag, image generation via free-gen-router.
//  5. Clients: Browser panel, Obsidian plugin (headless Khoj + Vision API),
//     Emacs.  6. Auth: anonymous (localhost self-host only, never public),
//     Google/GitHub (existing) + owner passcode, generic OIDC, magic links.
// Honest labels: in-memory index/agents/automations durable:false until DB
// seat; every unseated lane says seat_owed, never fakes a result.
'use strict';
const crypto = require('crypto');
const zlib = require('zlib');
const { isOwner, requireOwner } = require('./owner');
const khoj = require('./khoj');

/* ---------------- state (durable:false until DB seat) ---------------- */
const index = [];        // {id,title,source,kind,text,chunks,at}
const agents = new Map();      // id -> agent
const automations = new Map(); // id -> automation
const receipts = [];
let seq = 0;
const rid = p => p + '_' + (++seq).toString(36) + Date.now().toString(36);
function receipt(kind, detail) {
  const r = { id: rid('rcpt'), kind, detail, at: new Date().toISOString() };
  receipts.unshift(r); if (receipts.length > 100) receipts.pop();
  return r;
}

/* ---------------- 1. Any LLM registry ---------------- */
function llmRegistry(env = process.env) {
  const paidAck = env.BRAIN_PAID_ACK === '1';
  const L = [
    { id: 'own-ollama', label: 'Own Ollama gen-x 9B exact', kind: 'local', paid: false,
      seated: !!(env.OWN_OLLAMA_BASE_URL || env.VISION_OWN_HOST_URL),
      seat: 'OWN_OLLAMA_BASE_URL + OWN_GATEWAY_TOKEN secure env (permanent funnel owed)',
      base: () => (env.OWN_OLLAMA_BASE_URL || env.VISION_OWN_HOST_URL || '').replace(/\/$/, '').replace(/\/v1$/, '') + '/v1',
      key: () => env.OWN_GATEWAY_TOKEN || env.VISION_HOST_BRIDGE_TOKEN || '',
      model: () => env.OWN_OLLAMA_MODEL || 'eriktonon/deepseek-v4.1-flash-1017:latest' },
    { id: 'openai-compat', label: 'LM Studio / vLLM / any OpenAI-compatible', kind: 'local', paid: false,
      seated: !!env.OPENAI_COMPAT_BASE_URL,
      seat: 'OPENAI_COMPAT_BASE_URL (+ OPENAI_COMPAT_API_KEY / OPENAI_COMPAT_MODEL) secure env',
      base: () => (env.OPENAI_COMPAT_BASE_URL || '').replace(/\/$/, ''),
      key: () => env.OPENAI_COMPAT_API_KEY || '', model: () => env.OPENAI_COMPAT_MODEL || 'local-model' },
    { id: 'khoj-headless', label: 'Khoj headless backend :42110', kind: 'local', paid: false,
      seated: !!env.KHOJ_BASE_URL, seat: 'KHOJ_BASE_URL + KHOJ_API_KEY secure env (docker gen-x/AWS)',
      khoj: true },
    // OpenRouter (Anthony keys "vision os api" + "ultron api", $0.000,
    // never used, 2026-12-26): FREE models only. Default openrouter/free
    // router ($0, 20 req/min, 50 req/day on a $0 account; failed attempts
    // count). A model is free iff it is openrouter/free or ends in :free.
    // Any non-free model or fallback is hard-blocked (lane unseated) unless
    // BOTH BRAIN_PAID_ACK=1 and OPENROUTER_ALLOW_PAID=1 — spend gated, so a
    // $0 key can never silently bill. Fallback list is filtered to free.
    (() => {
      const isFree = m => m === 'openrouter/free' || /:free$/.test(m);
      const model = env.OPENROUTER_MODEL || 'openrouter/free';
      const fallbacks = (env.OPENROUTER_FALLBACK_MODELS || '')
        .split(',').map(s => s.trim()).filter(Boolean);
      const paidAllowed = paidAck && env.OPENROUTER_ALLOW_PAID === '1';
      const allFree = isFree(model) && fallbacks.every(isFree);
      return { id: 'openrouter-free', label: 'OpenRouter free models ($0)', kind: 'cloud',
        paid: !allFree, openrouter: true, isFree, fallbacks: () => fallbacks,
        seated: !!env.OPENROUTER_API_KEY && (allFree || paidAllowed),
        seat: 'OPENROUTER_API_KEY secure env x4 (vision os api key; free models only, ' +
          'paid needs BRAIN_PAID_ACK=1 + OPENROUTER_ALLOW_PAID=1)',
        base: () => 'https://openrouter.ai/api/v1',
        key: () => env.OPENROUTER_API_KEY || '', model: () => model };
    })(),
    { id: 'deepseek', label: 'DeepSeek', kind: 'cloud', paid: true,
      seated: !!env.DEEPSEEK_API_KEY && paidAck, seat: 'DEEPSEEK_API_KEY + BRAIN_PAID_ACK=1 (spend ack)',
      base: () => 'https://api.deepseek.com/v1', key: () => env.DEEPSEEK_API_KEY || '',
      model: () => env.DEEPSEEK_MODEL || 'deepseek-chat' },
    { id: 'gemini', label: 'Gemini', kind: 'cloud', paid: true,
      seated: !!env.GEMINI_API_KEY && paidAck, seat: 'GEMINI_API_KEY + BRAIN_PAID_ACK=1 (Pro has no API credits)',
      base: () => 'https://generativelanguage.googleapis.com/v1beta/openai',
      key: () => env.GEMINI_API_KEY || '', model: () => env.GEMINI_MODEL || 'gemini-2.5-flash' },
    { id: 'openai', label: 'OpenAI', kind: 'cloud', paid: true,
      seated: !!env.OPENAI_API_KEY && paidAck, seat: 'OPENAI_API_KEY + BRAIN_PAID_ACK=1 (spend ack)',
      base: () => 'https://api.openai.com/v1', key: () => env.OPENAI_API_KEY || '',
      model: () => env.OPENAI_MODEL || 'gpt-4o-mini' },
    { id: 'anthropic', label: 'Anthropic Claude', kind: 'cloud', paid: true,
      seated: !!env.ANTHROPIC_API_KEY && paidAck, seat: 'ANTHROPIC_API_KEY + BRAIN_PAID_ACK=1 (spend ack)',
      anthropic: true, key: () => env.ANTHROPIC_API_KEY || '',
      model: () => env.ANTHROPIC_MODEL || 'claude-sonnet-4-5' },
  ];
  return L;
}
async function llmChat(messages, opts = {}) {
  const lanes = llmRegistry().filter(l => l.seated && (!opts.lane || l.id === opts.lane));
  const attempts = [];
  for (const lane of lanes) {
    try {
      if (lane.khoj) {
        const q = messages.filter(m => m.role === 'user').map(m => m.content).join('\n').slice(0, 1000);
        const r = await fetch(process.env.KHOJ_BASE_URL.replace(/\/$/, '') + '/api/chat', {
          method: 'POST', signal: AbortSignal.timeout(30000),
          headers: { 'Content-Type': 'application/json', ...(process.env.KHOJ_API_KEY ? { Authorization: 'Bearer ' + process.env.KHOJ_API_KEY } : {}) },
          body: JSON.stringify({ q, stream: false }) });
        if (!r.ok) throw new Error('khoj_' + r.status);
        const j = await r.json().catch(() => ({}));
        const text = String(j.response || j.answer || j.message || '');
        if (!text) throw new Error('khoj_empty');
        return { ok: true, lane: lane.id, model: 'khoj-agent', text, attempts };
      }
      if (lane.anthropic) {
        const r = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST', signal: AbortSignal.timeout(45000),
          headers: { 'Content-Type': 'application/json', 'x-api-key': lane.key(), 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({ model: lane.model(), max_tokens: 1200,
            system: (messages.find(m => m.role === 'system') || {}).content || '',
            messages: messages.filter(m => m.role !== 'system') }) });
        if (!r.ok) throw new Error('anthropic_' + r.status);
        const j = await r.json();
        return { ok: true, lane: lane.id, model: lane.model(), text: (j.content || []).map(c => c.text || '').join(''), attempts };
      }
      // OpenRouter spend guard, re-checked at call time: never send a
      // non-free model/fallback unless both spend acks are seated.
      let models;
      if (lane.openrouter) {
        const paidAllowed = process.env.BRAIN_PAID_ACK === '1' &&
          process.env.OPENROUTER_ALLOW_PAID === '1';
        const wanted = [lane.model(), ...lane.fallbacks()];
        if (!paidAllowed && !wanted.every(lane.isFree))
          throw new Error('openrouter_paid_model_blocked_spend_gate');
        // Fallbacks only ever free models unless paid is explicitly acked
        // (a paid fallback bills even when the first model is :free).
        models = wanted.filter(m => paidAllowed || lane.isFree(m));
      }
      const r = await fetch(lane.base() + '/chat/completions', {
        method: 'POST', signal: AbortSignal.timeout(60000),
        headers: { 'Content-Type': 'application/json',
          ...(lane.key() ? { Authorization: 'Bearer ' + lane.key() } : {}),
          ...(lane.openrouter ? { 'HTTP-Referer': 'https://vision.anthonyasi.com',
            'X-Title': 'Vision (Visio)' } : {}) },
        body: JSON.stringify({ model: lane.model(), messages, stream: false,
          ...(models && models.length > 1 ? { models } : {}) }) });
      if (!r.ok) throw new Error(lane.id + '_' + r.status);
      const j = await r.json();
      const text = (((j.choices || [])[0] || {}).message || {}).content || '';
      if (!text) throw new Error(lane.id + '_empty');
      // openrouter/free resolves to a real free model — report it exact.
      return { ok: true, lane: lane.id, model: j.model || lane.model(),
        text: String(text), attempts };
    } catch (e) { attempts.push({ lane: lane.id, error: String(e.message || e).slice(0, 120) }); }
  }
  return { ok: false, lane: null, text: null, attempts,
    note: lanes.length ? 'All seated LLM lanes failed — extractive fallback, no fake answer'
                       : 'No LLM lane seated — seat own Ollama funnel or an API key (paid needs BRAIN_PAID_ACK=1)' };
}

/* ---------------- 2. Knowledge index ---------------- */
function chunkText(text, size = 900) {
  const clean = String(text || '').replace(/\r/g, '').trim();
  const out = [];
  for (let i = 0; i < clean.length && out.length < 400; i += size) out.push(clean.slice(i, i + size));
  return out.length ? out : [''];
}
function addDoc({ title, source, kind, text }) {
  const doc = { id: rid('doc'), title: String(title || 'Untitled').slice(0, 200),
    source: String(source || 'upload').slice(0, 200), kind: kind || 'text',
    text: String(text || '').slice(0, 400000), at: new Date().toISOString() };
  doc.chunks = chunkText(doc.text);
  index.unshift(doc); if (index.length > 500) index.pop();
  receipt('index', doc.kind + ' "' + doc.title + '" ' + doc.chunks.length + ' chunks');
  return { id: doc.id, title: doc.title, source: doc.source, kind: doc.kind, chunks: doc.chunks.length, chars: doc.text.length };
}
// Minimal zero-dep extractors (honest best-effort, labeled).
function pdfText(buf) {
  const raw = buf.toString('latin1'); const parts = [];
  const re = /stream\r?\n([\s\S]*?)\r?\nendstream/g; let m;
  while ((m = re.exec(raw))) {
    let data = Buffer.from(m[1], 'latin1');
    try { data = zlib.inflateSync(data); } catch (e) { try { data = zlib.unzipSync(data); } catch (e2) {} }
    const s = data.toString('latin1');
    for (const t of s.matchAll(/\((?:\\.|[^()\\])*\)\s*Tj/g)) parts.push(t[0].slice(1, t[0].lastIndexOf(')')).replace(/\\([()\\])/g, '$1'));
    for (const t of s.matchAll(/\[((?:\\.|[^\]])*)\]\s*TJ/g))
      for (const p of t[1].matchAll(/\((?:\\.|[^()\\])*\)/g)) parts.push(p[0].slice(1, -1).replace(/\\([()\\])/g, '$1'));
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
function docxText(buf) {
  // ZIP central directory -> word/document.xml -> strip tags.
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0 && i > buf.length - 66000; i--)
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return '';
  let off = buf.readUInt32LE(eocd + 16); const count = buf.readUInt16LE(eocd + 10);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const method = buf.readUInt16LE(off + 10), csize = buf.readUInt32LE(off + 20);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32);
    const name = buf.toString('utf8', off + 46, off + 46 + nlen);
    const lho = buf.readUInt32LE(off + 42);
    if (name === 'word/document.xml') {
      const lnlen = buf.readUInt16LE(lho + 26), lelen = buf.readUInt16LE(lho + 28);
      const data = buf.subarray(lho + 30 + lnlen + lelen, lho + 30 + lnlen + lelen + csize);
      const xml = (method === 8 ? zlib.inflateRawSync(data) : data).toString('utf8');
      return xml.replace(/<w:p[\s>]/g, '\n<w:p ').replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{2,}/g, '\n').trim();
    }
    off += 46 + nlen + elen + clen;
  }
  return '';
}
function stripHtml(html) {
  return String(html || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}
function ssrfGuard(u) {
  let url; try { url = new URL(u); } catch (e) { return null; }
  if (!/^https?:$/.test(url.protocol)) return null;
  const h = url.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return null;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h)) return null;
  const m = h.match(/^172\.(\d+)\./); if (m && +m[1] >= 16 && +m[1] <= 31) return null;
  if (h === '::1' || h.startsWith('[')) return null;
  return url;
}
async function ingestUrl(u) {
  const url = ssrfGuard(u);
  if (!url) throw new Error('url_blocked_ssrf_guard');
  const r = await fetch(url, { signal: AbortSignal.timeout(15000),
    headers: { 'User-Agent': 'Mozilla/5.0 VisionSecondBrain/1.0' } });
  if (!r.ok) throw new Error('fetch_' + r.status);
  const html = (await r.text()).slice(0, 800000);
  const title = stripHtml((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || url.hostname);
  return addDoc({ title: title || url.href, source: url.href, kind: 'web', text: stripHtml(html) });
}
async function ingestGitHub(repo) { // owner/name — README + top-level md via API
  const m = String(repo || '').match(/^([\w.-]+)\/([\w.-]+)$/);
  if (!m) throw new Error('repo must be owner/name');
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'VisionSecondBrain' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const r = await fetch('https://api.github.com/repos/' + m[1] + '/' + m[2] + '/contents/', { headers, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('github_' + r.status + (process.env.GITHUB_TOKEN ? '' : ' (seat GITHUB_TOKEN for private repos)'));
  const files = (await r.json()).filter(f => f.type === 'file' && /\.(md|org|txt)$/i.test(f.name)).slice(0, 12);
  const added = [];
  for (const f of files) {
    const fr = await fetch(f.download_url, { signal: AbortSignal.timeout(15000) });
    if (fr.ok) added.push(addDoc({ title: repo + '/' + f.name, source: 'github:' + repo, kind: 'github', text: await fr.text() }));
  }
  return added;
}
async function ingestNotion(q) {
  if (!process.env.NOTION_API_KEY) throw new Error('seat_owed: NOTION_API_KEY secure env (Notion integration token)');
  const r = await fetch('https://api.notion.com/v1/search', { method: 'POST', signal: AbortSignal.timeout(15000),
    headers: { Authorization: 'Bearer ' + process.env.NOTION_API_KEY, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q || '', page_size: 10 }) });
  if (!r.ok) throw new Error('notion_' + r.status);
  const j = await r.json(); const added = [];
  for (const p of (j.results || [])) {
    const props = p.properties || {};
    const titleProp = Object.values(props).find(v => v && v.type === 'title');
    const title = titleProp ? (titleProp.title || []).map(t => t.plain_text).join('') : 'Notion page';
    added.push(addDoc({ title: title || 'Notion page', source: 'notion', kind: 'notion',
      text: title + '\n' + JSON.stringify(props).slice(0, 4000) }));
  }
  return added;
}
function searchIndex(q, n = 6) {
  const terms = String(q).toLowerCase().split(/\W+/).filter(t => t.length > 2);
  const scored = [];
  for (const doc of index) for (const chunk of doc.chunks) {
    const hay = (doc.title + ' ' + chunk).toLowerCase();
    let score = 0; for (const t of terms) { let i = hay.indexOf(t); while (i >= 0) { score++; i = hay.indexOf(t, i + t.length); } }
    if (score) scored.push({ title: doc.title, source: doc.source, kind: doc.kind, score,
      snippet: chunk.replace(/\s+/g, ' ').slice(0, 500) });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, n);
}
async function searchAll(q, n = 6) {
  const local = searchIndex(q, n);
  const memory = khoj.localMemorySearch(q, n).map(r => ({ ...r, kind: 'memory' }));
  let khojHits = [];
  if (process.env.KHOJ_BASE_URL) {
    try {
      const r = await fetch(process.env.KHOJ_BASE_URL.replace(/\/$/, '') + '/api/search?q=' + encodeURIComponent(q) + '&n=' + n,
        { signal: AbortSignal.timeout(12000), headers: process.env.KHOJ_API_KEY ? { Authorization: 'Bearer ' + process.env.KHOJ_API_KEY } : {} });
      if (r.ok) khojHits = khoj.normKhojResults(await r.json(), n).map(x => ({ ...x, kind: 'khoj' }));
    } catch (e) { /* honest: khoj unreachable, local still answers */ }
  }
  return { q, sources: { index: local.length, memory: memory.length, khoj: khojHits.length,
      khoj_seated: !!process.env.KHOJ_BASE_URL },
    results: [...khojHits, ...local, ...memory].slice(0, n * 2) };
}

/* ---------------- 3. Research + custom agents ---------------- */
const PRESET_AGENTS = [
  { id: 'visio', name: 'Visio', persona: 'Vision master agent. Executes, receipts, never echoes.', model: 'own-ollama', tools: ['vision_mcp_19', 'browser', 'connectors_125'], knowledge: 'all' },
  { id: 'ledger', name: 'Ledger', persona: 'Trading guardian. BLOCK/WATCH/ALLOW, paper first, real money locked.', model: 'own-ollama', tools: ['trading', 'wallets', 'guardian'], knowledge: 'trading' },
  { id: 'forge', name: 'Forge', persona: 'Code + build agent. Additive only, test-gated patches, rollback.', model: 'own-ollama', tools: ['code', 'mcp', 'cli'], knowledge: 'code' },
  { id: 'researcher', name: 'Researcher', persona: 'Deep research: multi-step, cited, honest gaps.', model: null, tools: ['knowledge', 'web', 'khoj'], knowledge: 'all' },
];
for (const a of PRESET_AGENTS) agents.set(a.id, { ...a, preset: true });
async function research(topic, opts = {}) {
  const steps = [];
  const queries = [topic, topic + ' latest', topic + ' how it works', topic + ' risks problems'].slice(0, opts.depth || 3);
  const evidence = [];
  for (const q of queries) {
    const s = await searchAll(q, 5);
    steps.push({ step: 'search', q, hits: s.results.length, sources: s.sources });
    for (const r of s.results) if (!evidence.some(e => e.snippet === r.snippet)) evidence.push(r);
  }
  if (opts.urls) for (const u of [].concat(opts.urls).slice(0, 5)) {
    try { const d = await ingestUrl(u); steps.push({ step: 'read_web', url: u, doc: d.id, chunks: d.chunks }); }
    catch (e) { steps.push({ step: 'read_web', url: u, error: String(e.message || e) }); }
  }
  const evText = evidence.slice(0, 10).map((e, i) => '[' + (i + 1) + '] ' + e.title + ' (' + e.source + '): ' + e.snippet).join('\n');
  const persona = opts.persona || 'You are Visio research. Answer from evidence, cite [n], name gaps honestly.';
  const llm = await llmChat([
    { role: 'system', content: persona },
    { role: 'user', content: 'Topic: ' + topic + '\nEvidence:\n' + (evText || '(none indexed yet)') +
      '\nWrite a tight cited brief: what it is, key facts, risks/gaps, next step.' }],
    { lane: opts.lane });
  steps.push({ step: 'synthesize', lane: llm.lane, ok: llm.ok, attempts: llm.attempts });
  const brief = llm.ok ? llm.text
    : 'EXTRACTIVE BRIEF (no LLM lane seated — seat own Ollama funnel or API key):\n' +
      (evidence.slice(0, 6).map((e, i) => '[' + (i + 1) + '] ' + e.title + ': ' + e.snippet).join('\n') ||
       'No evidence indexed yet — ingest notes/web/GitHub first, or seat Khoj headless.');
  const rcpt = receipt('research', topic + ' · ' + evidence.length + ' evidence · lane ' + (llm.lane || 'extractive'));
  return { topic, brief, evidence: evidence.slice(0, 10), steps, lane: llm.lane, receipt: rcpt.id,
    note: llm.ok ? undefined : llm.note };
}

/* ---------------- 4. Automations / briefings ---------------- */
async function runAutomation(a) {
  const r = await research(a.topic, { depth: 2 });
  let image = null;
  if (a.image) {
    try { const gen = require('./free-gen-router');
      const g = await gen.generate('image', a.topic + ' — briefing cover, dark render, our palette', {});
      image = { ok: !!g.ok, lane: g.lane || null, note: g.ok ? undefined : 'generator lanes seat owed / capped — no fake image' };
    } catch (e) { image = { ok: false, note: String(e.message || e).slice(0, 120) }; }
  }
  const delivery = { push: 'seat_owed: VAPID env + subscription', email: 'seat_owed: RESEND_API_KEY or SMTP env' };
  if (a.channel === 'push' || a.channel === 'both') {
    try { const notify = require('./notify');
      const subs = notify._subs ? [...notify._subs.values()] : [];
      if (subs.length && process.env.VAPID_PUBLIC_KEY) {
        for (const s of subs.slice(0, 5)) await notify.sendPush(s, { title: 'Visio briefing: ' + a.topic, body: r.brief.slice(0, 180) });
        delivery.push = 'sent to ' + Math.min(5, subs.length) + ' subscriptions';
      }
    } catch (e) { delivery.push = 'failed: ' + String(e.message || e).slice(0, 100); }
  }
  if ((a.channel === 'email' || a.channel === 'both') && process.env.RESEND_API_KEY && a.email) {
    try {
      const resp = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.BRIEFING_FROM || 'Visio <onboarding@resend.dev>', to: [a.email],
          subject: 'Visio briefing: ' + a.topic, text: r.brief }) });
      delivery.email = resp.ok ? 'sent via Resend' : 'resend_' + resp.status;
    } catch (e) { delivery.email = 'failed: ' + String(e.message || e).slice(0, 100); }
  }
  a.last_run = new Date().toISOString(); a.runs = (a.runs || 0) + 1;
  const rcpt = receipt('automation', a.name + ' · ' + delivery.push + ' · ' + delivery.email);
  return { automation: a.id, topic: a.topic, brief: r.brief, evidence: r.evidence.length,
    voice: a.voice ? 'speak in frontend (man voice) — Hey Visio reads briefings' : false,
    image, delivery, receipt: rcpt.id };
}

/* ---------------- 5/6. Clients + auth modes ---------------- */
function clientConfigs() {
  return {
    browser: { label: 'Browser', how: 'Second Brain panel in Vision command (this UI) + /api/status?brain=vision', status: 'wired' },
    obsidian: { label: 'Obsidian plugin → Khoj headless backend',
      khoj_url: 'http://127.0.0.1:42110', auth: 'anonymous-mode (localhost only) OR kk- API key from Khoj settings',
      steps: ['Run Khoj headless: docker compose up -d (or khoj --anonymous-mode on the tower)',
        'Obsidian → Community plugins → Khoj → install/enable',
        'Plugin settings: Khoj URL http://127.0.0.1:42110, paste kk- API key (skip if anonymous local)',
        'Force Sync vault — indexes Markdown/PDF/Word/images in the vault',
        'Vision reads the same index over KHOJ_BASE_URL; Obsidian never talks to public Vision with owner data'],
      vision_api: 'Same vault can POST /api/status?brain=vision&action=ingest with x-vision-brain-key (BRAIN_API_KEY env)',
      status: process.env.KHOJ_BASE_URL ? 'khoj seated' : 'seat_owed: Khoj docker + env' },
    emacs: { label: 'Emacs', how: 'khoj.el against headless :42110, or Vision API via curl/url-retrieve with x-vision-brain-key',
      snippet: "(setq khoj-server-url \"http://127.0.0.1:42110\") ;; + kk- key if not anonymous", status: 'config ready' },
  };
}
function authModes(req) {
  const env = process.env;
  const host = String((req && req.headers && req.headers.host) || '');
  const local = /^(127\.0\.0\.1|localhost)(:|$)/.test(host);
  return {
    anonymous: { seated: env.BRAIN_ANONYMOUS === '1' && local,
      rule: 'Khoj --anonymous-mode / BRAIN_ANONYMOUS=1 ONLY on 127.0.0.1 self-host. Never on public Vision — owner seal stands.',
      this_request_local: local },
    google_github: { seated: !!(env.FIREBASE_API_KEY || env.GOOGLE_CLIENT_ID),
      how: 'Existing Vision login: Google/GitHub + owner passcode only (phone auth removed), owner identity opens deck, others separate sessions' },
    oidc: { seated: !!(env.OIDC_ISSUER && env.OIDC_CLIENT_ID),
      seat: 'OIDC_ISSUER + OIDC_CLIENT_ID + OIDC_CLIENT_SECRET secure env; discovery at <issuer>/.well-known/openid-configuration',
      authorize_url: env.OIDC_ISSUER ? env.OIDC_ISSUER.replace(/\/$/, '') + '/authorize?response_type=code&client_id=' +
        encodeURIComponent(env.OIDC_CLIENT_ID || '') + '&redirect_uri=' +
        encodeURIComponent('https://vision.anthonyasi.com/api/status?brain=vision&action=oidc-callback') + '&scope=openid%20email%20profile' : null },
    magic_link: { seated: !!(env.RESEND_API_KEY || env.SMTP_URL),
      seat: 'RESEND_API_KEY (or SMTP_URL) + MAGIC_LINK_SECRET secure env; token issue/verify wired, sending seat owed',
      token_wired: true },
    api_key: { seated: !!env.BRAIN_API_KEY, how: 'x-vision-brain-key header for Obsidian/Emacs/scripts; seat BRAIN_API_KEY secure env' },
  };
}
function magicToken(email, ttlMin = 15) {
  const secret = process.env.MAGIC_LINK_SECRET || process.env.VISION_OWNER_APPROVAL_TOKEN || '';
  if (!secret) return null;
  const exp = Date.now() + ttlMin * 60000;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString('base64url');
  const mac = crypto.createHmac('sha256', secret).update('magic:' + payload).digest('hex');
  return payload + '.' + mac;
}
function magicVerify(token) {
  const secret = process.env.MAGIC_LINK_SECRET || process.env.VISION_OWNER_APPROVAL_TOKEN || '';
  if (!secret || !token) return { ok: false, error: 'not_seated_or_missing' };
  const [payload, mac] = String(token).split('.');
  const expect = crypto.createHmac('sha256', secret).update('magic:' + payload).digest('hex');
  if (!mac || mac.length !== 64 || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expect)))
    return { ok: false, error: 'bad_signature' };
  try { const j = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (Date.now() > j.exp) return { ok: false, error: 'expired' };
    return { ok: true, email: j.email };
  } catch (e) { return { ok: false, error: 'bad_payload' }; }
}

/* ---------------- handler ---------------- */
function authed(req) {
  if (isOwner(req)) return true;
  const key = process.env.BRAIN_API_KEY || '';
  const given = String((req.headers && req.headers['x-vision-brain-key']) || '');
  if (key && given && crypto.timingSafeEqual(crypto.createHash('sha256').update(given).digest(),
      crypto.createHash('sha256').update(key).digest())) return true;
  const host = String((req.headers && req.headers.host) || '');
  if (process.env.BRAIN_ANONYMOUS === '1' && /^(127\.0\.0\.1|localhost)(:|$)/.test(host)) return true;
  return false;
}
async function readJson(req) {
  if (req.body) { try { return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch (e) { return {}; } }
  return new Promise(r => { let d = ''; req.on('data', c => { d += c; if (d.length > 2e6) req.destroy(); });
    req.on('end', () => { try { r(JSON.parse(d || '{}')); } catch (e) { r({}); } }); req.on('error', () => r({})); });
}
async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = url.searchParams.get('action') || 'health';
  if (action === 'magic-verify') { // public by design: token is the credential
    const v = magicVerify(url.searchParams.get('token') || '');
    return res.status(v.ok ? 200 : 401).json({ ok: v.ok, email: v.email || null, error: v.error || null,
      note: v.ok ? 'Magic link valid — session mint rides existing user-auth seat' : undefined });
  }
  if (!authed(req)) return requireOwner(req, res);
  try {
    if (action === 'health') {
      const lanes = llmRegistry().map(l => ({ id: l.id, label: l.label, kind: l.kind, paid: l.paid,
        seated: l.seated, seat: l.seated ? undefined : l.seat }));
      return res.status(200).json({ ok: true, brain: 'vision-second-brain', durable: false,
        khoj_headless: { seated: !!process.env.KHOJ_BASE_URL, url_local: 'http://127.0.0.1:42110',
          role: 'backend helps frontend: Khoj indexes/searches headless, Vision panel + Visio execute' },
        llm_lanes: lanes, index_docs: index.length,
        index_kinds: ['markdown', 'org', 'text', 'pdf', 'docx', 'notion', 'github', 'image', 'web'],
        agents: [...agents.values()].map(a => a.id), automations: automations.size,
        clients: clientConfigs(), auth: authModes(req), receipts: receipts.slice(0, 5) });
    }
    if (action === 'search') {
      const q = String(url.searchParams.get('q') || '').slice(0, 300).trim();
      if (!q) return res.status(400).json({ ok: false, error: 'q required' });
      return res.status(200).json({ ok: true, ...(await searchAll(q, Math.min(20, +url.searchParams.get('n') || 6))) });
    }
    if (action === 'chat') {
      const b = await readJson(req);
      const q = String(b.q || '').slice(0, 2000).trim();
      if (!q) return res.status(400).json({ ok: false, error: 'q required' });
      const agent = agents.get(b.agent || 'visio') || agents.get('visio');
      const ev = await searchAll(q, 5);
      const llm = await llmChat([
        { role: 'system', content: agent.persona + ' Ground answers in evidence, cite [n], honest gaps.' },
        { role: 'user', content: q + '\nEvidence:\n' + ev.results.map((e, i) => '[' + (i + 1) + '] ' + e.title + ': ' + e.snippet).join('\n') }],
        { lane: b.lane || agent.model || undefined });
      return res.status(200).json({ ok: true, agent: agent.id, lane: llm.lane,
        answer: llm.ok ? llm.text : null, evidence: ev.results, note: llm.ok ? undefined : llm.note });
    }
    if (action === 'ingest') {
      const b = await readJson(req);
      if (b.url) return res.status(200).json({ ok: true, added: [await ingestUrl(b.url)] });
      if (b.github) return res.status(200).json({ ok: true, added: await ingestGitHub(b.github) });
      if (b.notion !== undefined) return res.status(200).json({ ok: true, added: await ingestNotion(b.notion) });
      const kind = String(b.kind || 'markdown').toLowerCase();
      let text = String(b.text || '');
      if ((kind === 'pdf' || kind === 'docx') && b.base64) {
        const buf = Buffer.from(String(b.base64), 'base64');
        text = kind === 'pdf' ? pdfText(buf) : docxText(buf);
        if (!text) return res.status(200).json({ ok: false, error: kind + '_no_text_extracted',
          note: 'Scanned/image PDF needs OCR seat — honest fail, nothing indexed' });
      }
      if (kind === 'image') text = 'Image: ' + (b.title || 'untitled') + ' ' + String(b.alt || '') +
        ' [OCR/vision indexing seat owed — metadata only, labeled]';
      if (!text.trim()) return res.status(400).json({ ok: false, error: 'text|url|github|notion|base64 required' });
      return res.status(200).json({ ok: true, added: [addDoc({ title: b.title, source: b.source || 'upload', kind, text })] });
    }
    if (action === 'research') {
      const b = req.method === 'POST' ? await readJson(req) : { topic: url.searchParams.get('q') };
      const topic = String(b.topic || b.q || '').slice(0, 300).trim();
      if (!topic) return res.status(400).json({ ok: false, error: 'topic required' });
      return res.status(200).json({ ok: true, ...(await research(topic, b)) });
    }
    if (action === 'agents') {
      if (req.method === 'POST') {
        const b = await readJson(req);
        const a = { id: rid('agent'), name: String(b.name || 'Custom agent').slice(0, 80),
          persona: String(b.persona || 'Helpful Vision agent.').slice(0, 1000),
          model: b.model || null, tools: Array.isArray(b.tools) ? b.tools.slice(0, 20) : ['knowledge', 'web'],
          knowledge: b.knowledge || 'all', mcp: 'Vision MCP 19 tools + ASI 99 / Anthony+FreeChat 15 (connector)' };
        agents.set(a.id, a); receipt('agent_create', a.name);
        return res.status(200).json({ ok: true, agent: a, durable: false });
      }
      return res.status(200).json({ ok: true, agents: [...agents.values()] });
    }
    if (action === 'automations') {
      if (req.method === 'POST') {
        const b = await readJson(req);
        if (b.run) { const a = automations.get(b.run);
          if (!a) return res.status(404).json({ ok: false, error: 'automation not found' });
          return res.status(200).json({ ok: true, ...(await runAutomation(a)) }); }
        const a = { id: rid('auto'), name: String(b.name || 'Briefing').slice(0, 80),
          topic: String(b.topic || '').slice(0, 300), schedule: String(b.schedule || 'daily 07:00 America/Chicago'),
          channel: b.channel || 'push', email: b.email || null, voice: !!b.voice, image: !!b.image,
          runs: 0, last_run: null, scheduler: 'definition stored; hourly Vision test-fix loop + cron seat runs due briefings' };
        if (!a.topic) return res.status(400).json({ ok: false, error: 'topic required' });
        automations.set(a.id, a); receipt('automation_create', a.name + ' · ' + a.schedule);
        return res.status(200).json({ ok: true, automation: a, durable: false });
      }
      return res.status(200).json({ ok: true, automations: [...automations.values()] });
    }
    if (action === 'magic-link') {
      const b = await readJson(req);
      const email = String(b.email || '').slice(0, 200).trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ ok: false, error: 'valid email required' });
      const token = magicToken(email);
      if (!token) return res.status(200).json({ ok: false, seat_owed: 'MAGIC_LINK_SECRET secure env' });
      let sent = 'seat_owed: RESEND_API_KEY or SMTP_URL — token minted, not sent, never returned in prod response';
      if (process.env.RESEND_API_KEY) {
        const link = 'https://vision.anthonyasi.com/api/status?brain=vision&action=magic-verify&token=' + token;
        const resp = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(15000),
          headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: process.env.BRIEFING_FROM || 'Visio <onboarding@resend.dev>', to: [email],
            subject: 'Vision sign-in link', text: 'Sign in to Vision (15 min): ' + link }) });
        sent = resp.ok ? 'sent via Resend' : 'resend_' + resp.status;
      }
      receipt('magic_link', email + ' · ' + sent);
      return res.status(200).json({ ok: true, email, delivery: sent });
    }
    if (action === 'oidc-callback') {
      return res.status(200).json({ ok: false, seat_owed: 'OIDC token exchange seats with OIDC_* env + session mint; authorize URL in action=health auth.oidc' });
    }
    return res.status(400).json({ ok: false, error: 'action health|search|chat|ingest|research|agents|automations|magic-link|magic-verify' });
  } catch (e) {
    return res.status(200).json({ ok: false, error: String(e.message || e).slice(0, 200) });
  }
}
module.exports = { handler, llmRegistry, llmChat, addDoc, searchIndex, searchAll, research,
  pdfText, docxText, stripHtml, ssrfGuard, magicToken, magicVerify, authModes, clientConfigs,
  _state: { index, agents, automations, receipts } };
