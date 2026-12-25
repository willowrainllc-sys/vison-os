/* ==========================================================================
   V.I.S.I.O.N. Command OS — Local Static Server & CORS-Free AI Proxy Bridge
   Zero dependencies (Node.js built-ins only).
   Run: node server.js
   Open: http://localhost:8787
   ========================================================================== */

const http = require('http');
const https = require('https');
const tls = require('tls');
const net = require('net');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { spawn } = require('child_process');

// Host .env loader (zero-dep): Anthony pastes values into .env next to
// server.js on HIS host only (.gitignore covers .env*). Allowlisted keys,
// only fills unset vars, values never logged/returned. Real process env wins.
(function loadHostEnv(){
  const ALLOW=new Set(['PORT','OBSCURA_CDP_URL','HF_TOKEN_VISION_VISIO','HF_TOKEN',
    'MY_1214_BASE_URL','MY_1214_MODEL','MY_1214_TOKEN','MY_1214_PROXY_URL',
    'OWN_OLLAMA_BASE_URL','OWN_OLLAMA_MODEL','OWN_GATEWAY_TOKEN','OWN_OLLAMA_PROXY_URL']);
  try{
    const txt=fs.readFileSync(path.join(__dirname,'.env'),'utf8');
    for(const line of txt.split(/\r?\n/)){
      const m=line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if(!m||!ALLOW.has(m[1]))continue;
      let v=m[2]; if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);
      if(v&&!String(process.env[m[1]]||'').trim())process.env[m[1]]=v;
    }
  }catch{/* no .env on host yet - env panel / shell env still works */}
})();

const DEFAULT_OBSCURA_CDP = process.env.OBSCURA_CDP_URL || 'http://127.0.0.1:9222';
let obscuraProc = null;

function hasPlaywright() {
  try {
    require.resolve('playwright');
    return true;
  } catch {
    return false;
  }
}

function checkCdp(cdpUrl = DEFAULT_OBSCURA_CDP) {
  return new Promise((resolve) => {
    let parsed;
    try {
      parsed = new URL('/json/version', cdpUrl);
    } catch {
      return resolve({ online: false, error: 'Invalid CDP URL' });
    }
    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname,
        method: 'GET',
        timeout: 1500,
      },
      (up) => {
        let out = '';
        up.on('data', (c) => (out += c));
        up.on('end', () => {
          try {
            const info = JSON.parse(out);
            resolve({ online: up.statusCode === 200, browser: info.Browser || info.browser || 'Obscura/CDP', info });
          } catch {
            resolve({ online: up.statusCode === 200, browser: 'CDP Endpoint' });
          }
        });
      }
    );
    req.on('timeout', () => { req.destroy(); resolve({ online: false, error: 'timeout' }); });
    req.on('error', () => resolve({ online: false, error: 'offline' }));
    req.end();
  });
}

async function runPlaywrightOnObscura({ action, url, cdpUrl }) {
  const cdp = cdpUrl || DEFAULT_OBSCURA_CDP;
  if (!hasPlaywright()) {
    return {
      ok: false,
      needsInstall: true,
      error: 'Playwright is not installed yet. Run: npm install playwright',
    };
  }
  const { chromium } = require('playwright');
  let browser;
  try {
    browser = await chromium.connectOverCDP(cdp);
    const context = browser.contexts()[0] || (await browser.newContext());
    const page = context.pages()[0] || (await context.newPage());
    if (url) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
    const title = await page.title();
    const currentUrl = page.url();
    if (action === 'screenshot') {
      const buf = await page.screenshot({ type: 'png', fullPage: false });
      return {
        ok: true,
        engine: 'obscura+playwright',
        cdp,
        title,
        url: currentUrl,
        screenshotDataUrl: `data:image/png;base64,${buf.toString('base64')}`,
      };
    }
    const text = await page.evaluate(() => (document.body?.innerText || '').trim().slice(0, 2000));
    return {
      ok: true,
      engine: 'obscura+playwright',
      cdp,
      title,
      url: currentUrl,
      text,
    };
  } finally {
    if (browser) {
      // Disconnects CDP session while keeping `obscura serve` running
      await browser.close().catch(() => {});
    }
  }
}

const PORT = Number(process.env.PORT || 8787);
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 5 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

// Raw-socket HTTP-proxy POST for own-host slots behind a tunnel proxy
// (e.g. Tailscale :3130). Node's http client rejects absolute-URI proxy
// paths and its CONNECT handling hangs up against this proxy, so write the
// request manually: absolute-URI for http targets, CONNECT+TLS for https.
function rawProxyPost(parsed, proxy, body, headers, timeoutMs) {
  return new Promise((resolve, reject) => {
    const targetPort = parsed.port || (parsed.protocol === 'https:' ? 443 : 80);
    const authority = `${parsed.hostname}:${targetPort}`;
    const requestHead = (requestTarget) => {
      const lines = [
        `POST ${requestTarget} HTTP/1.1`,
        `Host: ${authority}`,
        ...Object.entries(headers).map(([k, v]) => `${k}: ${v}`),
        'Connection: close',
        '',
        '',
      ];
      return lines.join('\r\n');
    };
    let settled = false;
    const fail = (err) => { if (!settled) { settled = true; reject(err); } };
    const socket = net.connect(Number(proxy.port || 80), proxy.hostname);
    socket.setTimeout(timeoutMs, () => { socket.destroy(); fail(new Error('Upstream timeout')); });
    socket.on('error', fail);
    const collect = (stream, initial) => {
      const chunks = initial && initial.length ? [initial] : [];
      stream.on('data', (c) => chunks.push(c));
      stream.on('error', fail);
      stream.on('end', () => {
        if (settled) return;
        settled = true;
        const raw = Buffer.concat(chunks);
        const headEnd = raw.indexOf('\r\n\r\n');
        if (headEnd < 0) return reject(new Error('Malformed upstream response'));
        const head = raw.slice(0, headEnd).toString('utf8');
        const status = Number((head.match(/^HTTP\/\d\.\d (\d{3})/) || [])[1] || 500);
        let payload = raw.slice(headEnd + 4);
        if (/transfer-encoding:\s*chunked/i.test(head)) {
          const parts = [];
          let offset = 0;
          while (offset < payload.length) {
            const lineEnd = payload.indexOf('\r\n', offset);
            if (lineEnd < 0) break;
            const size = parseInt(payload.slice(offset, lineEnd).toString('utf8'), 16);
            if (!size) break;
            parts.push(payload.slice(lineEnd + 2, lineEnd + 2 + size));
            offset = lineEnd + 2 + size + 2;
          }
          payload = Buffer.concat(parts);
        }
        resolve({ status, body: payload.toString('utf8') });
      });
    };
    socket.on('connect', () => {
      if (parsed.protocol !== 'https:') {
        collect(socket);
        socket.write(requestHead(parsed.href) + body);
        return;
      }
      socket.write(`CONNECT ${authority} HTTP/1.1\r\nHost: ${authority}\r\nProxy-Connection: keep-alive\r\n\r\n`);
      let buf = Buffer.alloc(0);
      const onData = (chunk) => {
        buf = Buffer.concat([buf, chunk]);
        const headEnd = buf.indexOf('\r\n\r\n');
        if (headEnd < 0) return;
        socket.removeListener('data', onData);
        const head = buf.slice(0, headEnd).toString('utf8');
        const status = Number((head.match(/^HTTP\/\d\.\d (\d{3})/) || [])[1] || 0);
        if (status !== 200) {
          socket.destroy();
          return fail(new Error(`Proxy CONNECT failed: HTTP ${status}`));
        }
        const tlsSocket = tls.connect({ socket, servername: parsed.hostname });
        tlsSocket.setTimeout(timeoutMs, () => { tlsSocket.destroy(); fail(new Error('Upstream timeout')); });
        tlsSocket.on('secureConnect', () => {
          collect(tlsSocket, buf.slice(headEnd + 4));
          tlsSocket.write(requestHead(parsed.pathname + parsed.search) + body);
        });
        tlsSocket.on('error', fail);
      };
      socket.on('data', onData);
    });
  });
}

function proxyPost(targetUrl, payload, authHeader, proxyUrl = '', timeoutMs = 180000) {
  return new Promise((resolve, reject) => {
    let parsed;
    let proxy = null;
    try {
      parsed = new URL(targetUrl);
      if (proxyUrl) proxy = new URL(proxyUrl);
    } catch {
      return reject(new Error('Invalid target URL'));
    }
    const body = JSON.stringify(payload);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    };
    if (authHeader) headers.Authorization = authHeader;
    const onResponse = (up) => {
      let out = '';
      up.on('data', (c) => (out += c));
      up.on('end', () => resolve({ status: up.statusCode || 500, body: out }));
    };
    const send = (lib, options) => {
      const req = lib.request({ ...options, method: 'POST', headers, timeout: timeoutMs }, onResponse);
      req.on('timeout', () => req.destroy(new Error('Upstream timeout')));
      req.on('error', reject);
      req.write(body);
      req.end();
    };
    const targetPort = parsed.port || (parsed.protocol === 'https:' ? 443 : 80);
    if (!proxy) {
      return send(parsed.protocol === 'https:' ? https : http, {
        hostname: parsed.hostname,
        port: targetPort,
        path: parsed.pathname + parsed.search,
      });
    }
    // Optional HTTP proxy (e.g. Tailscale tunnel proxy on :3130) for own-host
    // slots only. Proxy URL comes from env, never from the request body.
    rawProxyPost(parsed, proxy, body, headers, timeoutMs).then(resolve, reject);
  });
}

// --- Anthony's own-model slots (VISION-OS-MY-1214-1) ---
// Order: 1) MY_1214_* slot when seated, 2) OWN_OLLAMA_* gen-x 9B exact.
// No HF/commercial/hosted fallback ever: if no seated slot answers, honest 502.
// Tokens/base/proxy values stay in env only; disclosure returns booleans only.
const GEN_X_9B_MODEL = 'eriktonon/deepseek-v4.1-flash-1017:latest';
function myModelSlots() {
  const my1214Base = (process.env.MY_1214_BASE_URL || '').replace(/\/$/, '');
  const my1214Model = process.env.MY_1214_MODEL || '';
  const ownBase = (process.env.OWN_OLLAMA_BASE_URL || '').replace(/\/$/, '');
  return [
    {
      slot: 'my-1214',
      order: 1,
      engine: 'my-1214-own-host',
      label: 'Anthony 1214 slot, tried first when seated',
      baseUrl: my1214Base,
      model: my1214Model,
      token: process.env.MY_1214_TOKEN || '',
      proxyUrl: process.env.MY_1214_PROXY_URL || '',
      env: { baseUrl: 'MY_1214_BASE_URL', model: 'MY_1214_MODEL', token: 'MY_1214_TOKEN', proxyUrl: 'MY_1214_PROXY_URL' },
      seated: !!(my1214Base && my1214Model),
    },
    {
      slot: 'own-ollama-gen-x-9b',
      order: 2,
      engine: 'my-uncensored-own-host-gen-x-9b',
      label: 'Anthony uncensored own-host gen-x 9B exact, not 763B 1214',
      baseUrl: ownBase,
      model: process.env.OWN_OLLAMA_MODEL || GEN_X_9B_MODEL,
      token: process.env.OWN_GATEWAY_TOKEN || '',
      proxyUrl: process.env.OWN_OLLAMA_PROXY_URL || '',
      env: { baseUrl: 'OWN_OLLAMA_BASE_URL', model: 'OWN_OLLAMA_MODEL', token: 'OWN_GATEWAY_TOKEN', proxyUrl: 'OWN_OLLAMA_PROXY_URL' },
      seated: !!ownBase,
    },
  ];
}
function slotDisclosure(slot) {
  return {
    slot: slot.slot,
    order: slot.order,
    engine: slot.engine,
    label: slot.label,
    seated: slot.seated,
    model: slot.model || null,
    baseSeated: !!slot.baseUrl,
    tokenSeated: !!slot.token,
    proxySeated: !!slot.proxyUrl,
    env: slot.env,
  };
}
function chatCompletionsUrl(baseUrl) {
  const base = String(baseUrl || '').replace(/\/$/, '');
  if (/\/chat\/completions$/.test(base)) return base;
  if (/\/v1$/.test(base)) return base + '/chat/completions';
  return base + '/v1/chat/completions';
}


// --- Hugging Face + free/keyless tools lane (VISION-OS-HF-1) ---
// Anthony uncensored model stays default brain. HF is explicit tools/models lane only,
// never a silent/commercial fallback. App-labeled env first: HF_TOKEN_VISION_VISIO,
// plain HF_TOKEN fallback. Value never in code/chat/UI/status (envName only).
function fetchJson(url, {method='GET', body=null, headers={}, timeout=30000}={}) {
  return new Promise((resolve,reject)=>{
    let parsed; try{parsed=new URL(url);}catch{return reject(new Error('Invalid URL'));}
    const lib=parsed.protocol==='https:'?https:http;
    const data=body?JSON.stringify(body):null;
    const req=lib.request({hostname:parsed.hostname,port:parsed.port||(parsed.protocol==='https:'?443:80),
      path:parsed.pathname+parsed.search,method,timeout,
      headers:{'Accept':'application/json','User-Agent':'Vision-OS/1.0',...(data?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}:{}),...headers}},
      (up)=>{let out='';up.on('data',c=>out+=c);up.on('end',()=>{let json=null;try{json=JSON.parse(out);}catch{} resolve({status:up.statusCode||500,json,body:out.slice(0,2000)});});});
    req.on('timeout',()=>req.destroy(new Error('Upstream timeout'))); req.on('error',reject);
    if(data)req.write(data); req.end();
  });
}
const HF_ENV_NAMES=['HF_TOKEN_VISION_VISIO','HF_TOKEN'];
const hfEnvName=()=>HF_ENV_NAMES.find(n=>String(process.env[n]||'').trim().length>0)||HF_ENV_NAMES[0];
const hfToken=()=>String(process.env[hfEnvName()]||'').trim();
const hfSeated=()=>hfToken().length>0;
const hfAuth=()=>hfSeated()?{Authorization:`Bearer ${hfToken()}`}:{};

/* MUSE-NETWORK-1 bridge state: in-memory only (not durable), no secrets.
   Approval-gated: tasks are created PENDING_APPROVAL and are never shared
   or executed without an explicit approve; even approved tasks are NOT
   sent while the Muse connector is REVIEW PENDING / SETUP NEEDED. */
const museTasks=[];let museSeq=0;
const MUSE_NET_STATUS={connector:'muse-network',name:'Muse Network',
  status:'REVIEW PENDING / SETUP NEEDED',connected:false,
  visionSubmitted:false,
  bigThree:{apps:['Anthony Uncensored','FreeChat Uncensored','Anthony ASI'],
    submitted:'2026-12-24',state:'submitted, awaiting review - not approved'},
  approvalRequired:true,secretsStored:false,
  note:'Vision itself has not been submitted as a Muse connector. No live Muse Network connection exists yet; this bridge is the local protocol surface ready for review/setup. Nothing is shared or executed without approval, and approved tasks stay unsent until a real connection is approved and seated.',
  bridge:{protocol:'vision-muse-bridge/1',endpoints:[
    'GET /api/muse-network/status','POST /api/muse-network/tasks',
    'GET /api/muse-network/tasks','GET /api/muse-network/tasks/:id',
    'POST /api/muse-network/tasks/:id/approve',
    'POST /api/muse-network/tasks/:id/deny',
    'POST /api/muse-network/tasks/:id/share']}};

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    });
    return res.end();
  }

  if (reqUrl.pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      service: 'V.I.S.I.O.N. Local Proxy Bridge',
      browserEngine: 'obscura+playwright',
      cdpDefault: DEFAULT_OBSCURA_CDP,
      playwrightInstalled: hasPlaywright(),
      time: new Date().toISOString(),
      port: PORT,
    });
  }

  // Obscura + Playwright Browser Engine Status
  if (reqUrl.pathname === '/api/browser/status' && req.method === 'GET') {
    const cdpUrl = reqUrl.searchParams.get('cdpUrl') || DEFAULT_OBSCURA_CDP;
    const status = await checkCdp(cdpUrl);
    return sendJson(res, 200, {
      ok: true,
      cdpUrl,
      obscuraOnline: status.online,
      browser: status.browser || null,
      playwrightInstalled: hasPlaywright(),
      setupCommands: [
        'obscura serve --port 9222',
        'npm install playwright',
      ],
    });
  }

  // Drive Obscura open-source browser via Playwright over CDP
  if (reqUrl.pathname === '/api/browser/run' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      const { action = 'extract', url = '', cdpUrl = DEFAULT_OBSCURA_CDP } = JSON.parse(raw || '{}');

      if (action === 'close_obscura') {
        if (obscuraProc) {
          try { obscuraProc.kill(); } catch {}
          obscuraProc = null;
          return sendJson(res, 200, { ok: true, closed: true, message: 'Obscura process terminated.' });
        }
        return sendJson(res, 200, { ok: true, closed: false, message: 'No managed Obscura process was running.' });
      }

      if (action === 'launch_obscura') {
        const existing = await checkCdp(cdpUrl);
        if (existing.online) {
          return sendJson(res, 200, { ok: true, alreadyRunning: true, cdpUrl, browser: existing.browser });
        }
        const parsed = new URL(cdpUrl);
        const port = parsed.port || '9222';
        obscuraProc = spawn('obscura', ['serve', '--port', String(port)], {
          detached: false,
          stdio: 'ignore',
        });
        obscuraProc.on('error', () => { obscuraProc = null; });
        await new Promise((r) => setTimeout(r, 900));
        const after = await checkCdp(cdpUrl);
        if (!after.online) {
          return sendJson(res, 503, {
            ok: false,
            error: 'Could not launch Obscura automatically. Install Obscura and run: obscura serve --port 9222',
            cdpUrl,
          });
        }
        return sendJson(res, 200, { ok: true, launched: true, cdpUrl, browser: after.browser });
      }

      if (url && !/^https?:\/\//i.test(url)) {
        return sendJson(res, 400, { ok: false, error: 'URL must start with http:// or https://' });
      }

      const result = await runPlaywrightOnObscura({ action, url, cdpUrl });
      return sendJson(res, result.ok ? 200 : 503, result);
    } catch (err) {
      return sendJson(res, 502, {
        ok: false,
        error: err.message || 'Obscura/Playwright error',
        hint: 'Make sure `obscura serve --port 9222` is running and `npm install playwright` is installed.',
      });
    }
  }

  // Anthony's uncensored models only: MY_1214 slot first when seated, then
  // OWN_OLLAMA gen-x 9B exact. No HF/commercial/hosted fallback; honest 502.
  if (reqUrl.pathname === '/api/my-model' && req.method === 'GET') {
    const slots = myModelSlots();
    const firstSeated = slots.find((s) => s.seated) || null;
    return sendJson(res, 200, {
      ok: true,
      engine: firstSeated ? firstSeated.engine : 'my-uncensored-own-host',
      seated: !!firstSeated,
      model: firstSeated ? firstSeated.model : GEN_X_9B_MODEL,
      label: 'MY_1214 slot first when seated, then Anthony uncensored own-host gen-x 9B exact (not 763B 1214)',
      order: slots.map((s) => s.slot),
      slots: slots.map(slotDisclosure),
      fallback: 'none - no HF/commercial/hosted fallback; honest 502 if no seated slot answers',
      error: firstSeated ? null : 'MY UNCENSORED MODEL NOT SEATED - set MY_1214_BASE_URL+MY_1214_MODEL (+MY_1214_TOKEN) or OWN_OLLAMA_BASE_URL (+OWN_OLLAMA_MODEL/OWN_GATEWAY_TOKEN) env on host',
    });
  }
  if (reqUrl.pathname === '/api/chat' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      let { targetUrl, payload, apiKey } = JSON.parse(raw || '{}');
      if (!targetUrl || !payload) {
        return sendJson(res, 400, { error: 'Missing targetUrl or payload' });
      }
      if (targetUrl === 'my-uncensored') {
        const slots = myModelSlots();
        const seatedSlots = slots.filter((s) => s.seated);
        if (!seatedSlots.length) {
          return sendJson(res, 502, {
            ok: false,
            error: 'MY UNCENSORED MODEL NOT ANSWERING - no slot seated (MY_1214_BASE_URL+MY_1214_MODEL, or OWN_OLLAMA_BASE_URL), no fallback',
            slots: slots.map(slotDisclosure),
            attempts: [],
          });
        }
        const attempts = [];
        const startedAll = Date.now();
        for (const slot of seatedSlots) {
          const started = Date.now();
          try {
            const result = await proxyPost(
              chatCompletionsUrl(slot.baseUrl),
              { ...payload, model: slot.model, stream: false },
              slot.token ? `Bearer ${slot.token}` : '',
              slot.proxyUrl,
              180000
            );
            const elapsedMs = Date.now() - started;
            let json = null;
            try { json = JSON.parse(result.body); } catch {}
            if (result.status >= 200 && result.status < 300 && json && Array.isArray(json.choices)) {
              attempts.push({ slot: slot.slot, engine: slot.engine, model: slot.model, status: result.status, elapsedMs, ok: true });
              return sendJson(res, 200, {
                ...json,
                ok: true,
                engine: slot.engine,
                slot: slot.slot,
                model: json.model || slot.model,
                requestedModel: slot.model,
                label: slot.label,
                elapsedMs,
                attempts,
                ownSlotFallbackUsed: attempts.length > 1,
                fallback: 'none - no HF/commercial/hosted fallback used',
              });
            }
            attempts.push({
              slot: slot.slot, engine: slot.engine, model: slot.model,
              status: result.status, elapsedMs, ok: false,
              error: (json && (json.error?.message || json.error)) || String(result.body || '').slice(0, 300) || 'empty upstream response',
            });
          } catch (err) {
            attempts.push({
              slot: slot.slot, engine: slot.engine, model: slot.model,
              status: null, elapsedMs: Date.now() - started, ok: false,
              error: err.message || 'upstream error',
            });
          }
        }
        return sendJson(res, 502, {
          ok: false,
          error: 'MY UNCENSORED MODEL NOT ANSWERING - seated slot(s) failed, no HF/commercial/hosted fallback',
          slots: slots.map(slotDisclosure),
          attempts,
          elapsedMs: Date.now() - startedAll,
        });
      }
      const auth = apiKey ? `Bearer ${apiKey}` : req.headers.authorization || '';
      const result = await proxyPost(targetUrl, payload, auth);
      res.writeHead(result.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      });
      return res.end(result.body);
    } catch (err) {
      return sendJson(res, 502, { error: err.message || 'Proxy error' });
    }
  }


  // HF status: seated = HF_TOKEN_VISION_VISIO (or HF_TOKEN fallback) present; envName only, value never returned
  if (reqUrl.pathname === '/api/hf/status' && req.method === 'GET') {
    let hub=null; try{ const r=await fetchJson('https://huggingface.co/api/models?limit=1',{headers:hfAuth(),timeout:10000}); hub=r.status===200; }catch{hub=false;}
    // hubReachable is keyless-public, NOT token proof. whoami-v2 is the proof.
    let hostVerified=false,hostWhoami=null;
    if(hfSeated()){try{const w=await fetchJson('https://huggingface.co/api/whoami-v2',{headers:hfAuth(),timeout:10000});
      hostVerified=w.status===200; hostWhoami=hostVerified?(w.json?.name||null):null;}catch{}}
    return sendJson(res,200,{ok:true,marker:'HF-LABELS-1',engine:'huggingface-tools',seated:hfSeated(),hostEnvSeated:hfSeated(),hostEnvVerified:hostVerified,hostWhoami,vault:{connector:'custom.vision-visio-hf',seatedInVault:true,verified:true,whoami:'Anthonyasi verified 2026-12-25',tokenName:'vision-visio-full'},envName:hfEnvName(),envNames:HF_ENV_NAMES,hubReachable:hub,
      defaultBrain:'my-uncensored',label:'HF tools/models lane only - Anthony uncensored model is default brain, no fallback relabel',
      routes:['GET /api/hf/search?type=models|datasets|spaces&q=','POST /api/hf/chat {model,prompt}'],
      error:hfSeated()?null:`${hfEnvName()} not seated - set HF_TOKEN_VISION_VISIO env on host (HF_TOKEN fallback also accepted; hub search still keyless)`});
  }
  if (reqUrl.pathname === '/api/hf/search' && req.method === 'GET') {
    const type=['models','datasets','spaces'].includes(reqUrl.searchParams.get('type'))?reqUrl.searchParams.get('type'):'models';
    const q=(reqUrl.searchParams.get('q')||'').slice(0,120);
    const limit=Math.min(20,Math.max(1,Number(reqUrl.searchParams.get('limit')||10)));
    try{
      const r=await fetchJson(`https://huggingface.co/api/${type}?search=${encodeURIComponent(q)}&limit=${limit}&sort=downloads&direction=-1`,{headers:hfAuth()});
      if(r.status!==200||!Array.isArray(r.json)) return sendJson(res,502,{ok:false,engine:'huggingface-hub',error:`HF hub HTTP ${r.status}`});
      return sendJson(res,200,{ok:true,marker:'HF-LABELS-1',engine:'huggingface-hub',type,q,seated:hfSeated(),envName:hfEnvName(),
        results:r.json.map(x=>({id:x.id||x.modelId,downloads:x.downloads??null,likes:x.likes??null,pipeline:x.pipeline_tag||null,url:`https://huggingface.co/${type==='models'?'':type+'/' }${x.id||x.modelId}`}))});
    }catch(e){return sendJson(res,502,{ok:false,engine:'huggingface-hub',error:e.message});}
  }
  if (reqUrl.pathname === '/api/hf/chat' && req.method === 'POST') {
    try{
      const {model,prompt,messages}=JSON.parse((await readBody(req))||'{}');
      if(!hfSeated()) return sendJson(res,502,{ok:false,marker:'HF-LABELS-1',engine:'huggingface-router',seated:false,envName:hfEnvName(),error:`HF NOT SEATED - set ${hfEnvName()} env on host (HF_TOKEN fallback also accepted), no fallback`});
      if(!model||(!prompt&&!messages)) return sendJson(res,400,{ok:false,error:'model + prompt/messages required'});
      const r=await fetchJson('https://router.huggingface.co/v1/chat/completions',{method:'POST',headers:hfAuth(),timeout:120000,
        body:{model:String(model).slice(0,200),messages:messages||[{role:'user',content:String(prompt).slice(0,4000)}],max_tokens:512}});
      if(r.status!==200) return sendJson(res,r.status>=400&&r.status<600?r.status:502,{ok:false,engine:'huggingface-router',model,error:r.json?.error?.message||r.body});
      return sendJson(res,200,{ok:true,marker:'HF-LABELS-1',engine:'huggingface-router',seated:true,envName:hfEnvName(),model:r.json?.model||model,content:r.json?.choices?.[0]?.message?.content||'',usage:r.json?.usage||null,
        label:'Explicit HF lane - not Anthony uncensored default brain'});
    }catch(e){return sendJson(res,502,{ok:false,engine:'huggingface-router',error:e.message});}
  }
  // Free/keyless tools: weather (Open-Meteo), DexScreener, RugCheck
  if (reqUrl.pathname === '/api/tools/weather' && req.method === 'GET') {
    const lat=Number(reqUrl.searchParams.get('lat')||38.79), lon=Number(reqUrl.searchParams.get('lon')||-90.48);
    try{const r=await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit`);
      return sendJson(res,r.status===200?200:502,{ok:r.status===200,engine:'open-meteo-keyless',current:r.json?.current||null,error:r.status===200?null:`HTTP ${r.status}`});
    }catch(e){return sendJson(res,502,{ok:false,engine:'open-meteo-keyless',error:e.message});}
  }
  if (reqUrl.pathname === '/api/tools/dex' && req.method === 'GET') {
    const q=(reqUrl.searchParams.get('q')||'SOL').slice(0,80);
    try{const r=await fetchJson(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(q)}`);
      const pairs=(r.json?.pairs||[]).slice(0,10).map(x=>({chain:x.chainId,dex:x.dexId,pair:`${x.baseToken?.symbol}/${x.quoteToken?.symbol}`,priceUsd:x.priceUsd,liquidityUsd:x.liquidity?.usd??null,url:x.url}));
      return sendJson(res,r.status===200?200:502,{ok:r.status===200,engine:'dexscreener-keyless',q,pairs,error:r.status===200?null:`HTTP ${r.status}`});
    }catch(e){return sendJson(res,502,{ok:false,engine:'dexscreener-keyless',error:e.message});}
  }
  if (reqUrl.pathname === '/api/tools/rug' && req.method === 'GET') {
    const mint=(reqUrl.searchParams.get('mint')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,64);
    if(!mint) return sendJson(res,400,{ok:false,error:'mint required'});
    try{const r=await fetchJson(`https://api.rugcheck.xyz/v1/tokens/${mint}/report/summary`);
      return sendJson(res,r.status===200?200:502,{ok:r.status===200,engine:'rugcheck-keyless',mint,report:r.json||null,error:r.status===200?null:`HTTP ${r.status}`});
    }catch(e){return sendJson(res,502,{ok:false,engine:'rugcheck-keyless',error:e.message});}
  }


  // VISION-ECOSYSTEM-1: team/projects/status + authorized crawler.
  if (reqUrl.pathname === '/api/ecosystem/status' && req.method === 'GET') {
    const slots=myModelSlots();const seated=slots.find(x=>x.seated);
    return sendJson(res,200,{ok:true,service:'VISION-ECOSYSTEM-1',
      name:'Vision',nickname:'Visio',wakePhrases:['Hello Vision','Hello Visio'],team:['Selena','Anthony Christopher','Alpha','Omega','Ghost','Vision (Visio)','Rumi Lily'],
      projects:8,connectors:125,brain:seated?seated.model:GEN_X_9B_MODEL,brainSeated:!!seated,hfSeated:hfSeated(),hfHostEnvSeated:hfSeated(),hfVaultSeated:true,hfVaultVerified:true,hfEnvName:hfEnvName(),
      browser:'Vision opens/closes own tabs; Anthony tabs via extension bridge or Playwright CDP, authorized own computer',
      location:'geolocation consent tap only',crawler:'public/own/authorized, robots+rate-limit, no stealth',
      routes:['GET /api/ecosystem/status','GET /api/crawl?url=','GET /api/browser/status','POST /api/browser/run','GET /api/vision/status']});
  }
  if (reqUrl.pathname === '/api/crawl' && req.method === 'GET') {
    // Public/own/authorized only: block private/local hosts, respect robots.txt
    // for * and Vision-OS, rate-limit, honest UA, no stealth/login bypass.
    const now=Date.now();
    if (global.__visionCrawlAt && now-global.__visionCrawlAt<2000)
      return sendJson(res,429,{ok:false,error:'Rate limited: 1 crawl / 2s'});
    global.__visionCrawlAt=now;
    let target; try{target=new URL(reqUrl.searchParams.get('url')||'');}catch{return sendJson(res,400,{ok:false,error:'valid url required'});}
    if(!/^https?:$/.test(target.protocol)) return sendJson(res,400,{ok:false,error:'http/https only'});
    const host=target.hostname.toLowerCase();
    if(host==='localhost'||host.endsWith('.local')||/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1)/.test(host))
      return sendJson(res,403,{ok:false,error:'Private/local hosts blocked in crawler; use authorized local bridge instead'});
    const fetchText=(u)=>new Promise((resolve,reject)=>{
      const lib=u.protocol==='https:'?https:http;
      const req2=lib.request({hostname:u.hostname,port:u.port||(u.protocol==='https:'?443:80),path:u.pathname+u.search,method:'GET',timeout:15000,
        headers:{'User-Agent':'Vision-OS/1.0 (+authorized crawler; respects robots)','Accept':'text/html,text/plain'}},(up)=>{
        let out='';up.on('data',c=>{out+=c;if(out.length>600000)req2.destroy();});up.on('end',()=>resolve({status:up.statusCode||500,body:out,headers:up.headers}));});
      req2.on('timeout',()=>req2.destroy(new Error('timeout')));req2.on('error',reject);req2.end();});
    try{
      let robots='no robots.txt (allowed)';
      try{
        const r=await fetchText(new URL('/robots.txt',target.origin));
        if(r.status===200){
          let agentApplies=false,blocked=false;
          for(const line of r.body.split(/\r?\n/)){
            const m=line.match(/^\s*(user-agent|disallow|allow)\s*:\s*(.*?)\s*$/i);if(!m)continue;
            const k=m[1].toLowerCase(),v=m[2];
            if(k==='user-agent')agentApplies=(v==='*'||/vision/i.test(v));
            else if(agentApplies&&k==='disallow'&&v&&target.pathname.startsWith(v))blocked=true;
            else if(agentApplies&&k==='allow'&&v&&target.pathname.startsWith(v))blocked=false;
          }
          robots=blocked?'disallowed for this path':'allowed';
          if(blocked)return sendJson(res,403,{ok:false,robots,error:'robots.txt disallows this path - not crawled'});
        }
      }catch{robots='robots check failed (proceeding public page only)';}
      const page=await fetchText(target);
      if(page.status!==200)return sendJson(res,502,{ok:false,robots,error:`HTTP ${page.status}`});
      const html=page.body;
      const title=(html.match(/<title[^>]*>([^<]*)<\/title>/i)||[])[1]?.trim()||null;
      const text=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ')
        .replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
      const links=[...html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)].map(m=>{try{return new URL(m[1],target).href}catch{return null}}).filter(Boolean);
      return sendJson(res,200,{ok:true,engine:'vision-crawler-authorized',url:target.href,title,robots,
        summary:text.slice(0,1200),chars:text.length,links:[...new Set(links)].slice(0,25),
        policy:'public/own/authorized only, robots respected, rate-limited, no stealth'});
    }catch(e){return sendJson(res,502,{ok:false,error:e.message});}
  }

  /* MUSE-NETWORK-1: Muse Network connector bridge (honest, approval-gated).
     Status is REVIEW PENDING / SETUP NEEDED - never fake-connected. */
  if (reqUrl.pathname === '/api/muse-network/status' && req.method === 'GET') {
    return sendJson(res,200,{ok:true,...MUSE_NET_STATUS,
      tasks:{total:museTasks.length,
        pending:museTasks.filter(t=>t.status==='PENDING_APPROVAL').length,
        approvedNotSent:museTasks.filter(t=>t.status==='APPROVED_NOT_SENT').length,
        denied:museTasks.filter(t=>t.status==='DENIED').length},
      durable:false});
  }
  if (reqUrl.pathname === '/api/muse-network/tasks' && req.method === 'GET') {
    return sendJson(res,200,{ok:true,connected:false,
      status:MUSE_NET_STATUS.status,tasks:museTasks});
  }
  if (reqUrl.pathname === '/api/muse-network/tasks' && req.method === 'POST') {
    let body={};try{body=JSON.parse(await readBody(req)||'{}');}catch{return sendJson(res,400,{ok:false,error:'Invalid JSON body'});}
    const title=String(body.title||'').trim().slice(0,300);
    if(!title)return sendJson(res,400,{ok:false,error:'title is required'});
    const task={id:'muse-'+(++museSeq),title,
      target:String(body.target||'Muse Network').trim().slice(0,120),
      detail:String(body.detail||'').trim().slice(0,2000),
      from:'Vision (Visio)',status:'PENDING_APPROVAL',
      shared:false,executed:false,createdAt:new Date().toISOString(),
      decidedAt:null};
    museTasks.unshift(task);
    return sendJson(res,201,{ok:true,task,
      note:'Pending approval. Not shared or executed until approved; even then unsent while Muse connector is REVIEW PENDING / SETUP NEEDED.'});
  }
  const museMatch=reqUrl.pathname.match(/^\/api\/muse-network\/tasks\/([A-Za-z0-9-]+)(\/(approve|deny|share))?$/);
  if (museMatch) {
    const task=museTasks.find(t=>t.id===museMatch[1]);
    if(!task)return sendJson(res,404,{ok:false,error:'Task not found'});
    const action=museMatch[3]||'';
    if(req.method==='GET'&&!action)return sendJson(res,200,{ok:true,connected:false,task});
    if(req.method==='POST'&&(action==='approve'||action==='deny')){
      if(task.status!=='PENDING_APPROVAL')
        return sendJson(res,409,{ok:false,error:'Task already decided: '+task.status,task});
      task.status=action==='approve'?'APPROVED_NOT_SENT':'DENIED';
      task.decidedAt=new Date().toISOString();
      return sendJson(res,200,{ok:true,task,shared:false,executed:false,
        note:action==='approve'
          ?'Approved locally, NOT sent: Muse connector is REVIEW PENDING / SETUP NEEDED, no live network connection.'
          :'Denied. Nothing shared or executed.'});
    }
    if(req.method==='POST'&&action==='share'){
      if(task.status==='PENDING_APPROVAL'||task.status==='DENIED')
        return sendJson(res,403,{ok:false,error:'Approval required before share; task is '+task.status,task,shared:false});
      return sendJson(res,503,{ok:false,error:'Cannot share: Muse connector REVIEW PENDING / SETUP NEEDED (big-three submitted 2026-12-24 awaiting review; Vision not submitted). Nothing sent.',task,shared:false,connected:false});
    }
    return sendJson(res,405,{ok:false,error:'Method not allowed for this bridge route'});
  }

  if (reqUrl.pathname === '/api/vision/status' && req.method === 'GET') {
    const slots=myModelSlots();const seated=slots.find(s=>s.seated);
    return sendJson(res,200,{ok:true,service:'VISION-MERGE-1',name:'Vision',nickname:'Visio',wakePhrases:['Hello Vision','Hello Visio'],team:12,connectors:125,brain:seated?seated.model:'eriktonon/deepseek-v4.1-flash-1017:latest',brainSeated:!!seated,hfSeated:hfSeated(),hfEnvName:hfEnvName(),voice:'browser TTS+STT wake Hello Vision/Hello Visio + barge-in, mic tap+permission required',routes:['GET /api/vision/status','GET /api/my-model','GET /api/hf/status','GET /api/muse-network/status','POST /api/muse-network/tasks (approval-gated)'],museNetwork:{status:'REVIEW PENDING / SETUP NEEDED',connected:false}});
  }
  // Safe static file serving inside ROOT only
  let filePath = reqUrl.pathname === '/' ? '/index.html' : reqUrl.pathname;
  const safePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(ROOT, safePath);
  // Never serve dotfiles (.env holds host secrets) or anything outside ROOT
  if (safePath.split(/[\\/]/).some(seg=>seg.startsWith('.')) || !fullPath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`V.I.S.I.O.N. Command OS running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`CORS Proxy:   POST http://localhost:${PORT}/api/chat`);
});
