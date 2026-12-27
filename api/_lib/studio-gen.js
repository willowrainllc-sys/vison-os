// Vision Studio generation backend (2026-12-26).
// Visio prompt -> own-host uncensored LLM expands -> ComfyUI gateway queue
// -> receipt. NO commercial fallback, ever. If ComfyUI/GPU not seated,
// honest local-render poster (SVG) labeled as itself, never as ComfyUI.
// Env (Secure Vault / Vercel env only, never chat/code):
//   COMFYUI_BASE_URL   https funnel/tunnel to authenticated gateway :8190
//                      (never raw ComfyUI :8188, never raw :8787)
//   COMFYUI_API_TOKEN  bearer for gateway
//   OWN_OLLAMA_BASE_URL + OWN_GATEWAY_TOKEN  gen-x own-host LLM gateway
//   OWN_OLLAMA_MODEL   default eriktonon/deepseek-v4.1-flash-1017:latest (9B exact)
// Licenses/attribution: ComfyUI GPL-3.0 (separate self-host service),
// SD1.5 CreativeML OpenRAIL-M / SDXL Open RAIL++-M / FLUX.1-schnell Apache-2.0,
// LLM publisher Erik Tonon credited, exact 9B label. OpenCut MIT (Studio UI).
'use strict';
const crypto = require('crypto');
const { isOwner } = require('./owner');
const sessions = require('./sessions');
const freeGen = require('./free-gen-router');


const MODELS=[
 {id:'flux-schnell',kind:'image',name:'FLUX.1 Schnell Q4/Q8 GGUF',license:'Apache-2.0',vram:'8-16GB',size_gb:11.6,commercial:true,note:'Best clean image/text, 1-4 steps'},
 {id:'sdxl-realvis',kind:'image',name:'RealVisXL V5 / SDXL',license:'CreativeML OpenRAIL++-M',vram:'8GB',size_gb:6.5,commercial:true,note:'Photoreal, ControlNet/IPAdapter ecosystem'},
 {id:'wan22-i2v',kind:'video',name:'Wan 2.2 I2V/T2V A14B GGUF',license:'Apache-2.0',vram:'12-24GB',size_gb:27,commercial:true,note:'Best open video motion, first/last frame'},
 {id:'wan22-5b',kind:'video',name:'Wan 2.2 TI2V-5B',license:'Apache-2.0',vram:'8-12GB',size_gb:18.1,commercial:true,note:'720p24 fast lane'},
 {id:'ltx-video',kind:'video',name:'LTX-Video 13B distilled',license:'LTXV Open Weights (rev cap)',vram:'8-16GB',size_gb:14,commercial:false,note:'Fast iteration; check revenue cap'},
 {id:'animatediff',kind:'video',name:'AnimateDiff-Evolved SDXL/SD1.5',license:'Apache-2.0 motion',vram:'6-12GB',size_gb:7,commercial:true,note:'Style/character lock IPAdapter+SparseCtrl'},
];

const jobs = globalThis.__visionStudioJobs || (globalThis.__visionStudioJobs = new Map());
const MODEL = () => process.env.OWN_OLLAMA_MODEL || 'eriktonon/deepseek-v4.1-flash-1017:latest';
const comfyBase = () => (process.env.COMFYUI_BASE_URL || '').replace(/\/$/, '');
const comfyToken = () => process.env.COMFYUI_API_TOKEN || '';
const llmBase = () => (process.env.OWN_OLLAMA_BASE_URL || process.env.VISION_OWN_HOST_URL || '').replace(/\/$/, '').replace(/\/v1$/, '');
const llmToken = () => process.env.OWN_GATEWAY_TOKEN || process.env.VISION_HOST_BRIDGE_TOKEN || '';
const httpsOk = u => (/^https:\/\//.test(u) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(u)) && !/:8188(\/|$)/.test(u) && !/:8787(\/|$)/.test(u);
const nowCT = () => new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' }) + ' CT';
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function actor(req) {
  if (isOwner(req)) return { role: 'owner', uid: 'owner' };
  try { const s = await sessions.currentSession(req); if (s) return { role: s.role || 'user', uid: s.uid || s.sub || 'user' }; } catch (e) {}
  return null;
}

async function comfyHealth() {
  const base = comfyBase();
  if (!base || !comfyToken()) return { seated: false, ok: false, reason: 'env_not_seated: COMFYUI_BASE_URL + COMFYUI_API_TOKEN owed (gateway funnel, never raw :8188)' };
  if (!httpsOk(base)) return { seated: false, ok: false, reason: 'base_url_rejected: must be https gateway, never raw :8188/:8787' };
  try {
    const r = await fetch(base + '/health', { signal: AbortSignal.timeout(6000) });
    return { seated: true, ok: r.ok, status: r.status, reason: r.ok ? null : 'gateway_health_' + r.status };
  } catch (e) { return { seated: true, ok: false, reason: 'gateway_unreachable' }; }
}

async function visioExpand(prompt, kind) {
  const base = llmBase(), token = llmToken();
  if (!base || !token || !httpsOk(base)) return { engine: 'template', seated: false, label: 'Visio LLM not seated — deterministic template expansion, no commercial fallback', text: templateExpand(prompt, kind) };
  try {
    const r = await fetch(base + '/v1/chat/completions', { method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ model: MODEL(), max_tokens: 220, messages: [
        { role: 'system', content: 'You are Visio, orb agent of Vision. Expand the user idea into ONE ' + kind + ' generation prompt: hyper-realistic, clean premium glass UI, Visio orb dead-center still, small task orbs only to tasks, purple/violet/magenta/cyan/teal/gold. Output prompt only.' },
        { role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(90000) });
    const j = await r.json().catch(() => null);
    const t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (r.ok && t) return { engine: 'own-host-llm', seated: true, label: 'Visio own-host ' + MODEL() + ' 9B exact (publisher Erik Tonon)', text: String(t).trim().slice(0, 1500) };
    return { engine: 'template', seated: true, label: 'Visio LLM seated but did not answer — template expansion, no commercial fallback', text: templateExpand(prompt, kind) };
  } catch (e) { return { engine: 'template', seated: true, label: 'Visio LLM unreachable — template expansion, no commercial fallback', text: templateExpand(prompt, kind) }; }
}
function templateExpand(prompt, kind) {
  return 'Hyper-realistic ' + kind + ', ' + prompt + ', Vision platform, Visio orb dead-center still with internal waveform, small task orbs only traveling to their tasks, clean premium glass popups, onyx black, purple violet magenta cyan teal gold nebula, cinematic depth, ultra detailed';
}

function localPoster(job) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280"><defs><radialGradient id="o" cx="50%" cy="42%"><stop offset="0%" stop-color="#fff"/><stop offset="35%" stop-color="#22d3ee"/><stop offset="70%" stop-color="#8b3dff"/><stop offset="100%" stop-color="#050607"/></radialGradient></defs><rect width="720" height="1280" fill="#050607"/><circle cx="360" cy="540" r="150" fill="url(#o)"/><text x="360" y="820" fill="#f7f8f2" font-family="sans-serif" font-size="44" font-weight="800" text-anchor="middle">VISION STUDIO</text><text x="360" y="880" fill="#d8ff3d" font-family="sans-serif" font-size="24" text-anchor="middle">LOCAL RENDER · NOT COMFYUI</text><foreignObject x="60" y="930" width="600" height="240"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#ccc;font-family:sans-serif;font-size:22px;text-align:center">' + esc(job.prompt.slice(0, 220)) + '</div></foreignObject></svg>';
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}

async function submitToComfy(job) {
  const r = await fetch(comfyBase() + (job.kind === 'video' ? '/generate-video' : '/generate'), { method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + comfyToken() },
    body: JSON.stringify({ prompt: job.expanded, negative: 'blurry, lowres, watermark, flat cartoon, orbs shooting everywhere, ugly popup',
      profile: job.profile, width: job.width, height: job.height, seed: job.seed, frames: job.frames || undefined,
      flow: job.flow || undefined }),
    signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 202 && j.prompt_id) return { prompt_id: j.prompt_id };
  throw new Error('comfy_gateway_' + r.status + (j.error ? ':' + String(j.error).slice(0, 120) : ''));
}

async function pollComfy(job) {
  const r = await fetch(comfyBase() + '/status/' + encodeURIComponent(job.prompt_id),
    { headers: { authorization: 'Bearer ' + comfyToken() }, signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  const entry = j[job.prompt_id] || j;
  const outs = entry && entry.outputs ? Object.values(entry.outputs) : [];
  for (const o of outs) {
    const files = (o.images || []).concat(o.gifs || [], o.videos || []);
    if (files.length) return { done: true, filename: files[0].filename, subfolder: files[0].subfolder || '', type: files[0].type || 'output' };
  }
  return { done: false };
}

function receipt(job) {
  return { id: job.id, kind: job.kind, status: job.status, engine: job.engine, prompt: job.prompt,
    expanded_prompt: job.expanded, visio: job.visio_label, profile: job.profile, seed: job.seed,
    prompt_id: job.prompt_id || null, filename: job.filename || null, flow: job.flow || null,
    view_url: job.filename ? '/api/status?studio=1&action=view&id=' + job.id : null,
    poster: job.poster || null, durable: false,
    note: job.note, created_ct: job.created_ct, updated_ct: job.updated_ct,
    attribution: 'ComfyUI GPL-3.0 separate service · checkpoint license per profile · LLM ' + MODEL() + ' 9B exact, publisher Erik Tonon · OpenCut MIT Studio' };
}

function sanitizeFlow(f) {
  if (!f || typeof f !== 'object') return null;
  const str = (v, n) => String(v == null ? '' : v).slice(0, n || 80);
  const arr = (v, n, m) => Array.isArray(v) ? v.slice(0, n).map(x => str(x, m || 60)) : [];
  return { mode: ['text','frames','ingredients','extend'].includes(f.mode) ? f.mode : 'text',
    characters: arr(f.characters, 6, 32), ingredients: arr(f.ingredients, 3, 60),
    frames: f.frames ? { start: str(f.frames.start, 120), end: str(f.frames.end, 120) } : null,
    camera: f.camera ? { move: str(f.camera.move, 40), angle: str(f.camera.angle, 40),
      lens: str(f.camera.lens, 16), speed: Math.min(100, Math.max(0, +f.camera.speed || 0)) } : null,
    dialogue: Array.isArray(f.dialogue) ? f.dialogue.slice(0, 12).map(l =>
      ({ who: str(l && l.who, 32), voice: str(l && l.voice, 48), text: str(l && l.text, 240) })) : [],
    duration_sec: Math.min(30, Math.max(1, +f.duration_sec || 8)),
    aspect: ['9:16','16:9','1:1'].includes(f.aspect) ? f.aspect : '9:16',
    parent_id: f.parent_id ? str(f.parent_id, 80) : null,
    batch_id: f.batch_id ? str(f.batch_id, 80) : null,
    comfy_nodes: arr(f.comfy_nodes, 10, 48) };
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const q = new URL(req.url, 'https://vision.anthonyasi.com').searchParams;
  const action = q.get('action') || 'health';
  if (action === 'health' && req.method === 'GET') {
    const comfy = await comfyHealth();
    return res.status(200).json({ ok: true, studio: 'vision-studio-gen', comfyui: comfy,
      llm: { seated: !!(llmBase() && llmToken()), model: MODEL(), label: 'own-host 9B exact, no commercial fallback' },
      queue_depth: [...jobs.values()].filter(j => j.status === 'queued' || j.status === 'running').length,
      models: MODELS, gpu_seat: comfy.ok ? 'gateway answering' : 'BLOCKED — check-host.ps1 on gen-x/Lenovo, GPU+checkpoint proof, gateway funnel, seat COMFYUI_BASE_URL/COMFYUI_API_TOKEN',
      fallback: 'free-generator auto-fallback (Pollinations keyless -> AI Horde -> seated free keys) then local-render poster labeled NOT COMFYUI; no spend/card/Cloudflare',
      free_generators: { image: freeGen.plan('image'), video: freeGen.plan('video') },
      checked_ct: nowCT() });
  }
  const me = await actor(req);
  if (!me) return res.status(401).json({ ok: false, permission: 'deny', executed: false, error: 'sign_in_required: generation is Allow for signed-in owner/user, Deny unauthenticated' });
  if (action === 'queue' && req.method === 'POST') {
    let body = req.body;
    if (!body || typeof body === 'string') { try { body = JSON.parse(typeof body==='string'?body:(await new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>r(d||'{}'));req.on('error',()=>r('{}'));}))); } catch (e) { body = {}; } }
    body = body || {};
    const prompt = String(body.prompt || '').trim().slice(0, 800);
    if (!prompt) return res.status(400).json({ ok: false, error: 'prompt required' });
    const kind = body.kind === 'video' ? 'video' : 'image';
    const mine = [...jobs.values()].filter(j => j.uid === me.uid && (j.status === 'queued' || j.status === 'running'));
    if (mine.length >= 2) return res.status(429).json({ ok: false, error: 'queue_cap_2_per_user', note: 'GPU serializes; wait for a receipt' });
    const visio = await visioExpand(prompt, kind);
    const job = { id: crypto.randomUUID(), uid: me.uid, kind, prompt, expanded: visio.text, visio_label: visio.label,
      profile: (MODELS.find(m=>m.id===body.model&&m.kind===kind)||MODELS.find(m=>m.kind===kind)).id,
      width: kind === 'video' ? 720 : 1024, height: kind === 'video' ? 1280 : 1024,
      frames: kind === 'video' ? Math.min(121, Math.max(16, parseInt(body.frames, 10) || 49)) : null,
      seed: Number.isInteger(body.seed) ? body.seed : crypto.randomInt(1, 2 ** 31),
      flow: sanitizeFlow(body.flow),
      status: 'queued', engine: 'pending', created_ct: nowCT(), updated_ct: nowCT(), note: '' };
    jobs.set(job.id, job);
    const comfy = await comfyHealth();
    if (comfy.ok && kind === 'video') { // free router primary for image; ComfyUI optional GPU later
      try { const s = await submitToComfy(job); job.prompt_id = s.prompt_id; job.status = 'running'; job.engine = 'own-comfyui'; job.note = 'Queued on own ComfyUI gateway; poll status for filename receipt.'; }
      catch (e) { job.status = 'blocked'; job.engine = 'own-comfyui'; job.note = 'ComfyUI gateway refused: ' + e.message + (kind === 'video' ? ' — video nodes (AnimateDiff/WAN) seat owed on tower.' : ''); job.poster = localPoster(job); }
    } else if (kind === 'image') {
      // Anthony 2026-12-26: massive free-tier generators, auto fallback,
      // per-provider limits. Real provider/model labeled on the receipt.
      const gen = await freeGen.generate('image', job.expanded,
        { seed: job.seed, explicit_trial: body.explicit_trial === true });
      job.free_gen_attempts = gen.attempts;
      if (gen.ok) {
        job.status = 'done'; job.engine = gen.provider; job.poster = gen.data_url || gen.image_url;
        job.note = 'Generated free: ' + gen.label + ' · model ' + gen.model +
          ' · used ' + gen.used_today + '/' + gen.daily_cap + ' today. ComfyUI/GPU still seat-owed.';
      } else {
        job.status = 'local_render'; job.engine = 'local-render'; job.poster = localPoster(job);
        job.note = 'ComfyUI/GPU not seated (' + comfy.reason + ') and free lanes failed/capped: ' +
          gen.attempts.filter(a => a.error).map(a => a.id + '=' + a.error).join('; ') +
          '. Local poster only — NOT a generation. No spend/card used.';
      }
    } else {
      job.status = 'local_render'; job.engine = 'local-render'; job.poster = localPoster(job);
      job.note = 'ComfyUI/GPU not seated (' + comfy.reason + '). Video queues to own/Kaggle ComfyUI Wan batch or seated fal/Replicate free runs — no keyless free video API, never faked. Local poster only.';
    }
    job.updated_ct = nowCT();
    return res.status(202).json({ ok: true, executed: job.status !== 'blocked', receipt: receipt(job) });
  }
  if (action === 'status' && req.method === 'GET') {
    const job = jobs.get(q.get('id') || '');
    if (!job || (job.uid !== me.uid && me.role !== 'owner')) return res.status(404).json({ ok: false, error: 'job_not_found' });
    if (job.status === 'running' && job.prompt_id) {
      try { const p = await pollComfy(job); if (p.done) { job.status = 'done'; job.filename = p.filename; job.subfolder = p.subfolder; job.ftype = p.type; job.note = 'ComfyUI file receipt: ' + p.filename; } }
      catch (e) { job.note = 'Poll failed, still running on tower: ' + e.message; }
      job.updated_ct = nowCT();
    }
    return res.status(200).json({ ok: true, receipt: receipt(job) });
  }
  if (action === 'view' && req.method === 'GET') {
    const job = jobs.get(q.get('id') || '');
    if (!job || !job.filename || (job.uid !== me.uid && me.role !== 'owner')) return res.status(404).json({ ok: false, error: 'file_not_ready' });
    const u = comfyBase() + '/view?filename=' + encodeURIComponent(job.filename) + '&subfolder=' + encodeURIComponent(job.subfolder || '') + '&type=' + encodeURIComponent(job.ftype || 'output');
    const r = await fetch(u, { headers: { authorization: 'Bearer ' + comfyToken() }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'gateway_view_' + r.status });
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/png');
    return res.status(200).send(Buffer.from(await r.arrayBuffer()));
  }
  if (action === 'list' && req.method === 'GET') {
    return res.status(200).json({ ok: true, jobs: [...jobs.values()].filter(j => j.uid === me.uid || me.role === 'owner').slice(-20).map(receipt) });
  }
  return res.status(400).json({ ok: false, error: 'unknown studio action' });
}
module.exports = { handler, MODELS, _test: { jobs, MODELS, templateExpand, localPoster, httpsOk, sanitizeFlow } };
