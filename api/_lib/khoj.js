// Khoj second-brain bridge — 2026-12-26. Khoj (khoj-ai/khoj) is AGPL-3.0,
// maintenance mode, self-host only (Khoj Cloud closed). Legit wiring = separate
// self-hosted Khoj service talked to over its HTTP API; NO Khoj code is copied
// or embedded in Vision (AGPL network copyleft stays on the Khoj service).
// Seat: KHOJ_BASE_URL (https funnel/tailnet gateway to Khoj :42110) +
// KHOJ_API_KEY (kk- key from Khoj settings) in secure env, never chat.
// Owner-only. When not seated/unreachable: honest local fallback search over
// the sanitized vision-memory.json bridge, labeled source:'vision-memory'.
'use strict';
const { requireOwner } = require('./owner');
const fs = require('fs'); const path = require('path');

function cfg() {
  return {
    base: (process.env.KHOJ_BASE_URL || '').replace(/\/$/, ''),
    key: process.env.KHOJ_API_KEY || '',
  };
}
async function khojFetch(p, opts = {}, timeout = 12000) {
  const { base, key } = cfg();
  const r = await fetch(base + p, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: 'Bearer ' + key } : {}), ...(opts.headers || {}) },
    signal: AbortSignal.timeout(timeout),
  });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch (e) {}
  return { ok: r.ok, status: r.status, json, text: json ? null : text.slice(0, 500) };
}
function localMemorySearch(q, n) {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'vision-memory.json'), 'utf8');
    const items = (JSON.parse(raw).items || []);
    const terms = q.toLowerCase().split(/\W+/).filter(t => t.length > 2);
    const scored = items.map(it => {
      const hay = (it.topic + ' ' + it.fact).toLowerCase();
      return { it, score: terms.reduce((s, t) => s + (hay.includes(t) ? 1 : 0), 0) };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
    return scored.map(x => ({ title: x.it.topic, snippet: x.it.fact, source: 'vision-memory' }));
  } catch (e) { return []; }
}
function normKhojResults(json, n) {
  const arr = Array.isArray(json) ? json : (json && (json.results || json.data)) || [];
  return arr.slice(0, n).map(r => ({
    title: String(r.title || r.file || r.source || 'Khoj note').slice(0, 160),
    snippet: String(r.entry || r.snippet || r.content || r.text || '').replace(/\s+/g, ' ').slice(0, 600),
    source: 'khoj',
  })).filter(r => r.snippet);
}
async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireOwner(req, res)) return;
  const url = new URL(req.url, 'https://vision.anthonyasi.com');
  const action = url.searchParams.get('action') || 'health';
  const { base, key } = cfg();
  const seated = !!base;
  if (action === 'health') {
    if (!seated) return res.status(200).json({ ok: true, khoj: { seated: false, reachable: false, license: 'AGPL-3.0 separate self-host service', next_step: 'Run Khoj docker on gen-x/AWS tower, seat KHOJ_BASE_URL + KHOJ_API_KEY secure env' }, fallback: 'vision-memory local search active' });
    try {
      const r = await khojFetch('/api/health', {}, 6000).catch(() => khojFetch('/', {}, 6000));
      return res.status(200).json({ ok: true, khoj: { seated: true, key_seated: !!key, reachable: r.ok || r.status < 500, status: r.status } });
    } catch (e) { return res.status(200).json({ ok: true, khoj: { seated: true, reachable: false, error: String(e.name || 'fetch_failed') }, fallback: 'vision-memory local search active' }); }
  }
  if (action === 'search') {
    const q = String(url.searchParams.get('q') || '').slice(0, 300).trim();
    const n = Math.min(20, Math.max(1, Number(url.searchParams.get('n')) || 5));
    if (!q) return res.status(400).json({ ok: false, error: 'q required' });
    if (seated) {
      try {
        const r = await khojFetch('/api/search?q=' + encodeURIComponent(q) + '&n=' + n);
        if (r.ok) { const results = normKhojResults(r.json, n); if (results.length) return res.status(200).json({ ok: true, source: 'khoj', q, results }); }
      } catch (e) { /* fall through to honest local */ }
    }
    const results = localMemorySearch(q, n);
    return res.status(200).json({ ok: true, source: 'vision-memory', khoj_seated: seated, q, results, note: seated ? 'Khoj unreachable/empty — local memory bridge results' : 'Khoj not seated yet — local memory bridge results' });
  }
  if (action === 'chat') {
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
    let body = {}; try { body = req.body && typeof req.body==='object' ? req.body : JSON.parse(typeof req.body==='string'?req.body:(await new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>r(d||'{}'));req.on('error',()=>r('{}'));}))); } catch (e) {}
    const q = String(body.q || '').slice(0, 1000).trim();
    if (!q) return res.status(400).json({ ok: false, error: 'q required' });
    if (!seated) return res.status(200).json({ ok: true, source: 'vision-memory', answer: null, results: localMemorySearch(q, 5), note: 'Khoj chat seat owed — memory search results instead, no fake answer' });
    try {
      const r = await khojFetch('/api/chat', { method: 'POST', body: JSON.stringify({ q, stream: false }) }, 30000);
      if (!r.ok) throw new Error('khoj_' + r.status);
      const j = r.json || {};
      return res.status(200).json({ ok: true, source: 'khoj', answer: String(j.response || j.answer || j.message || '').slice(0, 4000), references: normKhojResults(j.references || j.context || [], 5) });
    } catch (e) {
      return res.status(200).json({ ok: true, source: 'vision-memory', answer: null, results: localMemorySearch(q, 5), note: 'Khoj chat failed (' + String(e.message || e) + ') — memory results, no fake answer' });
    }
  }
  return res.status(400).json({ ok: false, error: 'action health|search|chat' });
}
module.exports = { handler, localMemorySearch, normKhojResults };
