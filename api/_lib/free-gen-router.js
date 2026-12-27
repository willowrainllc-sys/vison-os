// Vision free-generator router (2026-12-26) — Anthony: bad ass designs need
// bad ass generators; ComfyUI has no GPU seated, so auto-fallback across
// verified free tiers with hard self-limits. NO spend, NO card, NO Cloudflare
// (Anthony stopped that route 2026-12-26). Every result labeled with the real
// provider/model; a provider is only called when its lane is seated (keyless
// lanes always, key lanes only when env present) and under its daily cap.
// Verified free-tier facts (checked 2026-12-26, sources in
// workspace/free-generators-2026-12-26/REPORT.md):
//  pollinations-classic: keyless, 1 image/45s/IP, <=768px area, small logo,
//    Sana model, 402+Retry-After past limit. Keyed quest pollen = seat owed.
//  ai-horde: keyless anon key 0000000000, queue/kudos, anon <=576px, slow.
//  nvidia-nim: free dev key, FLUX.1-schnell, up to 40rpm, TRIAL terms =
//    testing/evaluation only, NOT production serving. Explicit lane only.
//  siliconflow: free key, Kolors/Qwen-Image listed free, $1 signup credit.
//  replicate: Try-for-Free collection, unpublished cap, token seat owed.
//  runware: $2 business-email credit, key seat owed.
//  fal: promo credits / MiniMax video free runs, key seat owed.
//  stability: 25 one-time credits (~8 images), key seat owed.
//  gemini-nano-banana: NO free API tier. Free only in Gemini app / Search
//    AI Mode (25/day) / Google Flow (20/day 1K) = manual/browser lane.
//  hf: Inference Providers free credit = none since Oct 2026; ZeroGPU
//    5 GPU-min/day free Spaces = batch lane, seat owed.
//  kaggle-comfy: 30 GPU-h/week T4x2 batch ComfyUI, notebook seat owed.
//  colab-comfy: free T4 when available, <=12h session, no quota promise.
//  EXCLUDED no-free-API: Together ($15 min), DeepInfra (card/prepay),
//    BFL direct (positive balance), OpenAI/xAI image (paid), Cloudflare
//    Workers AI (real free tier but Anthony stopped Cloudflare route).
'use strict';

const DAY = 864e5;
const usage = globalThis.__visionFreeGenUsage || (globalThis.__visionFreeGenUsage = new Map());
function dayKey(id) { return id + ':' + new Date().toISOString().slice(0, 10); }
function usedToday(id) { return usage.get(dayKey(id)) || 0; }
function bump(id) { usage.set(dayKey(id), usedToday(id) + 1); }
const lastCall = globalThis.__visionFreeGenLast || (globalThis.__visionFreeGenLast = new Map());

// Self-limits are deliberately BELOW provider caps so a free tier is never
// burned in one burst; queue serializes per provider.
const PROVIDERS = [
  // BEST QUALITY FREE FIRST (2026-12-26 audit): open Apache-2.0 models
  // Z-Image-Turbo 6B / Qwen-Image-2512 20B / FLUX.2-klein-4B via HF
  // ZeroGPU Spaces (5 GPU-min/day free acct, ~2min logged-out, shared).
  // Keyless Sana/SD lanes are LAST resort only — that was the quality bug.
  { id: 'hf-spaces-open', rank: 1, kind: ['image'], keyless: false, env: ['HF_TOKEN'], env_any: [['HF_TOKEN','HF_TOKEN_VISION_VISIO','HUGGINGFACE_API_KEY']],
    daily_cap: 12, min_interval_ms: 5000, quality: 'Z-Image-Turbo/Qwen-Image/FLUX.2-klein-4B Apache-2.0 via ZeroGPU Spaces 1024px',
    status: 'seat-owed: HF_TOKEN env (Anthonyasi token exists, seat to app env)' },
  { id: 'pollinations-classic', rank: 90, kind: ['image'], keyless: true, env: [],
    daily_cap: 120, min_interval_ms: 46000, quality: 'Sana <=768px, small logo', status: 'live keyless' },
  { id: 'ai-horde', rank: 91, kind: ['image'], keyless: true, env: [],
    daily_cap: 60, min_interval_ms: 30000, quality: 'SD models <=576px anon, queue minutes', status: 'live keyless, slow' },
  { id: 'nvidia-nim-flux', rank: 4, kind: ['image'], keyless: false, env: ['NVIDIA_API_KEY'], explicit_only: true,
    daily_cap: 60, min_interval_ms: 2000, quality: 'FLUX.1-schnell bad-ass, TRIAL testing-only terms', status: 'seat-owed: free dev key' },
  { id: 'siliconflow-free', rank: 3, kind: ['image', 'video'], keyless: false, env: ['SILICONFLOW_API_KEY'],
    daily_cap: 100, min_interval_ms: 3000, quality: 'Kwai-Kolors/Kolors free-listed (Qwen-Image paid, not default) + $1 signup credit', status: 'seat-owed: free key' },
  { id: 'gemini-nano-banana-api', rank: 5, kind: ['image'], keyless: false, env: ['GEMINI_API_KEY', 'GEMINI_IMAGE_SPEND_ACK'],
    daily_cap: 20, min_interval_ms: 3000, quality: 'Nano Banana 3 bad-ass 1K $0.0336/image API — Google AI Pro does NOT include API credits',
    status: 'seat-owed: AI Studio key + Anthony spend-cap ack (Pro sub != API)' },
  { id: 'gemini-pro-browser', kind: ['image'], keyless: false, env: [], manual: true,
    daily_cap: 150, min_interval_ms: 0, quality: 'willow.rain Google AI Pro: Flow 150/day 1K + 75/day 2K, Gemini app 4x limits, AI Studio Pro access',
    status: 'browser/manual lane on Anthony Pro account, no password/API automation' },
  { id: 'replicate-try-free', kind: ['image', 'video'], keyless: false, env: ['REPLICATE_API_TOKEN'],
    daily_cap: 30, min_interval_ms: 5000, quality: 'FLUX/Imagen try-free collection, cap unpublished', status: 'seat-owed: free token' },
  { id: 'runware-credit', kind: ['image', 'video'], keyless: false, env: ['RUNWARE_API_KEY'],
    daily_cap: 100, min_interval_ms: 3000, quality: '$2 business-email credit', status: 'seat-owed: key' },
  { id: 'fal-promo', kind: ['image', 'video'], keyless: false, env: ['FAL_KEY'],
    daily_cap: 30, min_interval_ms: 5000, quality: 'promo credits, MiniMax video free runs', status: 'seat-owed: key' },
  { id: 'stability-credits', kind: ['image'], keyless: false, env: ['STABILITY_API_KEY'],
    daily_cap: 8, min_interval_ms: 5000, quality: '25 one-time credits ~8 images total', status: 'seat-owed: key, one-time' },
  { id: 'pollinations-keyed', rank: 2, kind: ['image', 'video'], keyless: false, env: ['POLLINATIONS_API_KEY'],
    daily_cap: 100, min_interval_ms: 6000, quality: 'quest pollen FLUX.1-schnell/Z-Image-Turbo/FLUX.2-klein, no logo, ~125 schnell or ~62 Z-Image per 0.25 pollen', status: 'seat-owed: GitHub key + quests' },
  { id: 'own-comfyui', kind: ['image', 'video'], keyless: false, env: ['COMFYUI_BASE_URL', 'COMFYUI_API_TOKEN'],
    daily_cap: 500, min_interval_ms: 0, quality: 'bad-ass own GPU (FLUX/Wan)', status: 'OPTIONAL later: GPU+gateway funnel, free router is primary' },
  { id: 'kaggle-comfy-batch', kind: ['image', 'video'], keyless: false, env: ['KAGGLE_COMFY_GATEWAY_URL'],
    daily_cap: 200, min_interval_ms: 0, quality: 'ComfyUI FLUX/Wan on 30 GPU-h/week T4x2', status: 'seat-owed: notebook+gateway' },
  { id: 'hf-zerogpu-batch', kind: ['image', 'video'], keyless: false, env: ['HF_ZEROGPU_SPACE_URL'],
    daily_cap: 20, min_interval_ms: 60000, quality: 'ZeroGPU 5 GPU-min/day free', status: 'seat-owed: Space' },
];

function envVal(env, names) { for (const n of names) if ((env || process.env)[n]) return (env || process.env)[n]; return null; }
function seated(p, env) {
  if (p.manual) return false;
  if (p.keyless) return true;
  if (p.env_any) return p.env_any.every(g => !!envVal(env, g));
  return p.env.every(k => !!(env || process.env)[k]);
}
function plan(kind, opts = {}) {
  const env = opts.env || process.env;
  return PROVIDERS.filter(p => p.kind.includes(kind)).slice().sort((a,b)=>(a.rank||50)-(b.rank||50)).map(p => ({ rank: p.rank || 50,
    id: p.id, quality: p.quality, status: p.status, daily_cap: p.daily_cap,
    used_today: usedToday(p.id), seated: seated(p, env),
    eligible: seated(p, env) && usedToday(p.id) < p.daily_cap &&
      (!p.explicit_only || opts.explicit_trial === true),
    why_not: !seated(p, env) ? (p.manual ? 'manual lane, no API' : 'seat owed: ' + p.env.join('+'))
      : usedToday(p.id) >= p.daily_cap ? 'daily self-cap reached'
      : (p.explicit_only && opts.explicit_trial !== true) ? 'explicit trial lane, opt-in required' : null,
  }));
}

async function pace(p) {
  const wait = p.min_interval_ms - (Date.now() - (lastCall.get(p.id) || 0));
  if (wait > 0) await new Promise(r => setTimeout(r, Math.min(wait, 50000)));
  lastCall.set(p.id, Date.now());
}

async function genPollinations(prompt, o) {
  const p = PROVIDERS.find(x => x.id === 'pollinations-classic');
  await pace(p);
  const seed = o.seed || Math.floor(Math.random() * 1e9);
  const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt.slice(0, 900)) +
    '?width=768&height=768&seed=' + seed;
  const r = await fetch(url, { signal: AbortSignal.timeout(120000) });
  const ct = r.headers.get('content-type') || '';
  if (!r.ok || !ct.startsWith('image/')) {
    const retry = r.headers.get('retry-after');
    throw new Error('pollinations_' + r.status + (retry ? ':retry_after_' + retry : ''));
  }
  const buf = Buffer.from(await r.arrayBuffer());
  return { provider: p.id, model: 'Sana (Pollinations Classic free)', mime: ct, bytes: buf.length,
    data_url: 'data:' + ct + ';base64,' + buf.toString('base64'), seed,
    label: 'Pollinations Classic free keyless — small logo, <=768px, 1/45s/IP' };
}

async function genHorde(prompt, o) {
  const p = PROVIDERS.find(x => x.id === 'ai-horde');
  await pace(p);
  const r = await fetch('https://aihorde.net/api/v2/generate/async', { method: 'POST',
    headers: { 'content-type': 'application/json', apikey: process.env.AI_HORDE_API_KEY || '0000000000' },
    body: JSON.stringify({ prompt: prompt.slice(0, 900),
      params: { width: 576, height: 576, steps: 30, sampler_name: 'k_euler_a' },
      nsfw: false, censor_nsfw: true, r2: true }),
    signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error('ai_horde_submit_' + r.status);
  const deadline = Date.now() + (o.horde_wait_ms || 240000);
  while (Date.now() < deadline) {
    await new Promise(r2 => setTimeout(r2, 10000));
    const s = await fetch('https://aihorde.net/api/v2/generate/status/' + j.id,
      { signal: AbortSignal.timeout(20000) }).then(x => x.json()).catch(() => ({}));
    if (s.done && s.generations && s.generations[0]) {
      const g = s.generations[0];
      return { provider: p.id, model: g.model || 'AI Horde volunteer SD', mime: 'image/webp',
        image_url: g.img, label: 'AI Horde free volunteer GPU — queue/kudos, anon <=576px' };
    }
    if (s.faulted) throw new Error('ai_horde_faulted');
  }
  throw new Error('ai_horde_queue_timeout_job_' + j.id);
}

async function genNvidia(prompt, o) {
  const r = await fetch('https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-schnell', {
    method: 'POST', headers: { 'content-type': 'application/json',
      authorization: 'Bearer ' + process.env.NVIDIA_API_KEY, accept: 'application/json' },
    body: JSON.stringify({ prompt: prompt.slice(0, 900), width: 1024, height: 1024,
      seed: o.seed || 0, steps: 4 }),
    signal: AbortSignal.timeout(180000) });
  const j = await r.json().catch(() => ({}));
  const b64 = j.artifacts && j.artifacts[0] && j.artifacts[0].base64;
  if (!r.ok || !b64) throw new Error('nvidia_nim_' + r.status);
  return { provider: 'nvidia-nim-flux', model: 'FLUX.1-schnell (NVIDIA NIM trial)',
    mime: 'image/jpeg', data_url: 'data:image/jpeg;base64,' + b64,
    label: 'NVIDIA NIM free trial — testing/evaluation terms, not production serving' };
}

async function genSiliconFlow(prompt, o) {
  const r = await fetch('https://api.siliconflow.com/v1/images/generations', {
    method: 'POST', headers: { 'content-type': 'application/json',
      authorization: 'Bearer ' + process.env.SILICONFLOW_API_KEY },
    body: JSON.stringify({ model: process.env.SILICONFLOW_IMAGE_MODEL || 'Kwai-Kolors/Kolors',
      prompt: prompt.slice(0, 900), image_size: '1024x1024', num_inference_steps: 20 }),
    signal: AbortSignal.timeout(180000) });
  const j = await r.json().catch(() => ({}));
  const url = j.images && j.images[0] && j.images[0].url;
  if (!r.ok || !url) throw new Error('siliconflow_' + r.status);
  return { provider: 'siliconflow-free', model: process.env.SILICONFLOW_IMAGE_MODEL || 'Kwai-Kolors/Kolors',
    mime: 'image/png', image_url: url, label: 'SiliconFlow free-listed model / signup credit' };
}


async function genGemini(prompt, o) {
  // Paid API lane, hard-gated: key + explicit spend ack env, daily self-cap 20
  // (~$0.67/day max at 1K). Google AI Pro subscription does not fund this.
  if (process.env.GEMINI_IMAGE_SPEND_ACK !== 'yes') throw new Error('gemini_spend_ack_owed');
  const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-3';
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt.slice(0, 4000) }] }],
      generationConfig: { responseModalities: ['IMAGE'] } }),
    signal: AbortSignal.timeout(180000) });
  const j = await r.json().catch(() => ({}));
  const parts = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || [];
  const img = parts.find(p => p.inlineData && p.inlineData.data);
  if (!r.ok || !img) throw new Error('gemini_api_' + r.status);
  return { provider: 'gemini-nano-banana-api', model, mime: img.inlineData.mimeType || 'image/png',
    data_url: 'data:' + (img.inlineData.mimeType || 'image/png') + ';base64,' + img.inlineData.data,
    label: 'Gemini Nano Banana API paid lane $0.0336/1K, spend-ack gated, cap 20/day' };
}

async function genHfSpaces(prompt, o) {
  // Gradio queue API on official Spaces; HF_TOKEN raises ZeroGPU quota
  // (5 GPU-min/day free acct vs ~2min logged-out shared). Spaces tried in
  // quality order; any error falls through to next lane, never faked.
  const spaces = [
    ['tongyi-mai-z-image-turbo.hf.space', 'generate', [prompt.slice(0,900), '1024x1024 ( 1:1 )', o.seed || 42, 8, 3.0, false, []]],
    ['black-forest-labs-flux-2-klein-4b.hf.space', 'infer', [prompt.slice(0,900), [], 'Distilled (4 steps)', o.seed || 42, false, 1024, 1024, 4, 1.0, false]],
    ['qwen-qwen-image.hf.space', 'infer', [prompt.slice(0,900), o.seed || 42, false, '1:1', 4.0, 30, true]],
  ];
  const hdr = { 'content-type': 'application/json', authorization: 'Bearer ' + (process.env.HF_TOKEN || process.env.HF_TOKEN_VISION_VISIO || process.env.HUGGINGFACE_API_KEY) };
  let last = 'hf_spaces_no_attempt';
  for (const [host, api, data] of spaces) {
    try {
      const jr = await fetch('https://' + host + '/gradio_api/call/' + api,
        { method: 'POST', headers: hdr, body: JSON.stringify({ data }), signal: AbortSignal.timeout(60000) });
      const jj = await jr.json().catch(() => ({}));
      if (!jr.ok || !jj.event_id) { last = host + '_' + jr.status; continue; }
      const er = await fetch('https://' + host + '/gradio_api/call/' + api + '/' + jj.event_id,
        { headers: hdr, signal: AbortSignal.timeout(300000) });
      const txt = await er.text();
      const m = txt.match(/https:\/\/[^"\\ ]+\.(?:png|jpg|jpeg|webp)[^"\\ ]*/i);
      if (!m) { last = host + '_no_image_event'; continue; }
      return { provider: 'hf-spaces-open', model: host.split('.hf.space')[0], mime: 'image/png',
        image_url: m[0], label: 'HF ZeroGPU Space free quota (5 GPU-min/day free acct) — open Apache-2.0 model' };
    } catch (e) { last = host + '_' + String(e.message || e).slice(0, 80); }
  }
  throw new Error(last);
}
async function genPollinationsKeyed(prompt, o) {
  const model = process.env.POLLINATIONS_IMAGE_MODEL || 'black-forest-labs/flux.1-schnell';
  const r = await fetch('https://gen.pollinations.ai/image/' + encodeURIComponent(prompt.slice(0, 900)) +
    '?model=' + encodeURIComponent(model) + '&width=1024&height=1024&seed=' + (o.seed || 42),
    { headers: { authorization: 'Bearer ' + process.env.POLLINATIONS_API_KEY }, signal: AbortSignal.timeout(180000) });
  const ct = r.headers.get('content-type') || '';
  if (!r.ok || !ct.startsWith('image/')) throw new Error('pollinations_keyed_' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  return { provider: 'pollinations-keyed', model, mime: ct, bytes: buf.length,
    data_url: 'data:' + ct + ';base64,' + buf.toString('base64'),
    label: 'Pollinations quest-pollen free lane, no logo' };
}
const RUNNERS = { 'hf-spaces-open': genHfSpaces, 'pollinations-keyed': genPollinationsKeyed, 'pollinations-classic': genPollinations, 'ai-horde': genHorde,
  'nvidia-nim-flux': genNvidia, 'siliconflow-free': genSiliconFlow, 'gemini-nano-banana-api': genGemini };
// own-comfyui / kaggle / replicate / runware / fal / stability / pollinations-keyed:
// seated via studio-gen ComfyUI path or seat-owed keys; router reports them in
// plan() and skips until a runner+key are seated — never fakes a result.

// Auto-fallback: try eligible lanes in order, record every attempt, stop at
// first real image. Video: no keyless free API exists — returns honest queue
// plan (own/Kaggle ComfyUI batch, fal/Replicate free runs when seated).
async function generate(kind, prompt, opts = {}) {
  const attempts = [];
  if (kind === 'video') {
    return { ok: false, kind, queued: true, attempts,
      plan: plan('video', opts),
      note: 'No keyless free video API. Video queues to own/Kaggle ComfyUI Wan batch or seated fal/Replicate free runs — never faked.' };
  }
  const rows = plan('image', opts); // rank order: seated quality first, keyless weak last
  for (const row of rows) { // seated quality lanes first, keyless weak lanes last
    if (!row.eligible || !RUNNERS[row.id]) { attempts.push({ id: row.id, skipped: row.why_not || 'runner seat owed' }); continue; }
    try {
      const out = await RUNNERS[row.id](prompt, opts);
      bump(row.id);
      return { ok: true, kind, attempts, used_today: usedToday(row.id),
        daily_cap: row.daily_cap, ...out };
    } catch (e) { attempts.push({ id: row.id, error: String(e.message || e).slice(0, 160) }); }
  }
  return { ok: false, kind, attempts, plan: plan('image', opts),
    note: 'All seated free lanes failed/capped — queued, no spend, no card, no fake image.' };
}

module.exports = { PROVIDERS, plan, generate, usedToday, _test: { seated, usage } };
