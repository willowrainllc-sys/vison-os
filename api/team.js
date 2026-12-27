// Vision team bridge — live streaming terminal chat between Anthony, Visio (orb agent),
// Selena and the whole team. Warm-instance ring buffer + SSE heartbeat stream.
// Honest limits: serverless memory is not durable; durable history lives on
// Anthony's Vision host bridge when VISION_HOST_BRIDGE_URL/TOKEN are seated
// (posts are forwarded there and the forward result is reported, never faked).
// Lanes stay connected via this REST/SSE bridge, the MCP connector
// (/api/connector/mcp, 19 tools), or the CLI harness (vision-team.mjs).
const {requireOwner}=require('./_lib/owner');
const g = globalThis;
if (!g.__visionTeam) g.__visionTeam = { seq: 0, msgs: [], lanes: {}, subs: new Set(), visionBusy: false, posts: [] };
const T = g.__visionTeam;
const LANES = ['ANTHONY','VISIO','SELENA','ANTHONY CHRISTOPHER','ALPHA','OMEGA','GHOST','RUMI LILY','ANTHONY ASI','ANTHONY UNCENSORED','FREECHAT UNCENSORED','LEDGER','FORGE','PLAYMAKER','REELFORGE','NORTHLIGHT','SIGNAL','TOWERKEEPER','BRIDGEKEY','LINKSMITH','ADWATCH','SENTINEL','KEYSTONE','VAULTGUARD','CLOCKWORK','SUNRISE','REPLYCRAFT','MIRROR','GATEKEEPER']; // Anthony owner -> Visio orb agent main handler -> big three answer to Visio; Selena manager
function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n).trim(); }
function post(from, text, kind) {
  const m = { seq: ++T.seq, at: new Date().toISOString(), from: clean(from, 40) || 'ANTHONY', text: clean(text, 2000), kind: kind || 'chat' };
  if (!m.text) return null;
  T.msgs.push(m); if (T.msgs.length > 300) T.msgs = T.msgs.slice(-300);
  T.lanes[m.from] = Date.now();
  for (const send of T.subs) { try { send('message', m); } catch {} }
  return m;
}
async function forwardHost(m) {
  const url = process.env.VISION_HOST_BRIDGE_URL || '', tok = process.env.VISION_HOST_BRIDGE_TOKEN || '';
  if (!url || !tok || !/^https:\/\//.test(url)) return { forwarded: false, reason: 'host bridge env not seated — warm-instance bridge only, not durable' };
  try {
    const r = await fetch(url.replace(/\/$/, '') + '/team', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(m), signal: AbortSignal.timeout(8000) });
    return { forwarded: r.ok, host_status: r.status };
  } catch (e) { return { forwarded: false, reason: 'host bridge unreachable: ' + String(e.name || e) }; }
}
async function visionReply(prompt) {
  const base = (process.env.OWN_OLLAMA_BASE_URL || process.env.VISION_OWN_HOST_URL || '').replace(/\/$/, '').replace(/\/v1$/, '');
  const token = process.env.OWN_GATEWAY_TOKEN || process.env.VISION_HOST_BRIDGE_TOKEN || '';
  const model = process.env.OWN_OLLAMA_MODEL || 'eriktonon/deepseek-v4.1-flash-1017:latest';
  if (!base || !token) return post('VISIO', 'Engine env not seated — I will not fake a reply. No fallback used.', 'system');
  try {
    const r = await fetch(base + '/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ model, messages: [
        { role: 'system', content: 'You are Visio, the orb agent of Vision (Anthony Maestas platform), main handler/president; Anthony ASI, Anthony Uncensored and FreeChat Uncensored answer/report to you; Selena is manager/oversight, talking live in the team terminal with Anthony, Selena and the team. Talk clear and clean, short. Say Now / Next / After when reporting work. Writes are Allow/Deny only, Ask only for money/credit, secrets Deny human-only. You shoot little task-orbs to sectors/widgets. Never claim a write executed unless it actually executed.' },
        { role: 'user', content: prompt.slice(0, 3000) }], max_tokens: 220 }), signal: AbortSignal.timeout(110000) });
    const j = await r.json().catch(() => null);
    const t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (r.ok && t) return post('VISIO', t, 'chat');
    return post('VISIO', 'Engine did not answer through the tunnel right now. No fallback faked. Retry shortly.', 'system');
  } catch (e) { return post('VISIO', 'Engine unreachable (' + String(e.name || e) + '). No fallback faked.', 'system'); }
}
function laneState() {
  const now = Date.now();
  return LANES.map(name => ({ lane: name, last_seen: T.lanes[name] ? new Date(T.lanes[name]).toISOString() : null,
    state: T.lanes[name] && now - T.lanes[name] < 90000 ? 'connected' : 'standby',
    via: name === 'VISIO' ? 'MCP /api/connector/mcp + this bridge' : 'REST/SSE bridge or CLI harness or MCP' }));
}
module.exports = async (req, res) => {
  // Owner-only: team messages are private. No CORS wildcard.
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!requireOwner(req, res)) return;
  const url = new URL(req.url, 'https://vision.anthonyasi.com');
  if (req.method === 'POST') {
    let body = req.body; if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
    body = body || {};
    if (body.type === 'heartbeat' || body.action === 'heartbeat') {
      const lane = clean(body.lane || body.from, 40) || 'UNKNOWN LANE';
      T.lanes[lane] = Date.now();
      return res.status(200).json({ ok: true, lane, at: new Date().toISOString(), seq: T.seq, lanes: laneState() });
    }
    const nowMs = Date.now();
    T.posts = T.posts.filter(t => nowMs - t < 60000);
    if (T.posts.length >= 120) return res.status(429).json({ ok: false, error: 'team bridge rate limit (120 posts/min/instance) — retry shortly, nothing posted' });
    T.posts.push(nowMs);
    const m = post(body.from || body.lane || 'UNKNOWN LANE', body.text, body.kind);
    if (!m) return res.status(400).json({ ok: false, error: 'text required' });
    const fwd = await forwardHost(m);
    let reply = null;
    if (body.vision_reply) {
      if (T.visionBusy) reply = post('VISIO', 'I am already thinking on the last message (gen-x 9B CPU, no fallback). Send again in a moment and I will answer.', 'system');
      else { T.visionBusy = true; try { reply = await visionReply(m.from + ' said in team terminal: ' + m.text); } finally { T.visionBusy = false; } }
    }
    return res.status(200).json({ ok: true, message: m, reply, bridge: fwd, durable: !!fwd.forwarded });
  }
  if (url.searchParams.get('stream') === '1') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive', 'x-accel-buffering': 'no' });
    let dead = false;
    const send = (ev, data) => { if (dead) return; try { res.write('event: ' + ev + '\ndata: ' + JSON.stringify(data) + '\n\n'); } catch { dead = true; clearInterval(iv); T.subs.delete(send); } };
    send('hello', { at: new Date().toISOString(), seq: T.seq, lanes: laneState(), note: 'Vision team bridge live. Heartbeat streaming.' });
    for (const m of T.msgs.slice(-30)) send('message', m);
    T.subs.add(send);
    let beat = 0;
    var iv = setInterval(() => {
      beat++;
      send('heartbeat', { at: new Date().toISOString(), beat, seq: T.seq, subscribers: T.subs.size, lanes: laneState() });
    }, 2000);
    const life = setTimeout(() => { clearInterval(iv); T.subs.delete(send); try { res.end(); } catch {} }, 55000);
    req.on('close', () => { clearInterval(iv); clearTimeout(life); T.subs.delete(send); });
    return;
  }
  const since = Number(url.searchParams.get('since') || 0);
  return res.status(200).json({ ok: true, at: new Date().toISOString(), seq: T.seq,
    messages: T.msgs.filter(m => m.seq > since).slice(-100), lanes: laneState(),
    bridge: { transport: 'REST + SSE /api/team?stream=1', mcp: 'https://vision.anthonyasi.com/api/connector/mcp (19 tools, writes Allow/Deny, Ask only money/credit)',
      cli: 'vision-team.mjs post|read|stream|heartbeat|ask', durable: false,
      host_bridge_env: !!(process.env.VISION_HOST_BRIDGE_URL && process.env.VISION_HOST_BRIDGE_TOKEN),
      note: 'Warm-instance ring buffer; env seated does not prove durable forwarding — a post reports durable:true only when the host bridge accepts it. Nothing here executes writes.' } });
};
