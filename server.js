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
const visionOs = require('./vision-os-core'); // OS control plane: tasks/routines/crawl/research/browser
const VoiceEngine = require('./voice-engine.js'); // Lane 4 smooth-human voice
const phoneTasks = require('./os-task-store'); // Lane 6 phone terminal (/api/phone/*)
const halDesk = require('./api/_lib/hal-desk'); // HAL bounty desk (Red Hat Team Desk, /api/bounty/*)

// Host .env loader (zero-dep): Anthony pastes values into .env next to
// server.js on HIS host only (.gitignore covers .env*). Allowlisted keys,
// only fills unset vars, values never logged/returned. Real process env wins.
(function loadHostEnv(){
  const ALLOW=new Set(['PORT','OBSCURA_CDP_URL','HF_TOKEN_VISION_VISIO','HF_TOKEN',
    'MY_1214_BASE_URL','MY_1214_MODEL','MY_1214_TOKEN','MY_1214_PROXY_URL',
    'OWN_OLLAMA_BASE_URL','OWN_OLLAMA_MODEL','OWN_GATEWAY_TOKEN','OWN_OLLAMA_PROXY_URL',
    'ELEVENLABS_API_KEY','ELEVENLABS_VOICE_ID','ELEVENLABS_MODEL_ID',
    'BRIDGE_TOKEN','ASI_BRIDGE_URL','ANTHONY_BRIDGE_URL','FREECHAT_BRIDGE_URL']);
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

/* LANE5 Command OS home: real server event ring for the Live Activity Log.
   Only events that actually happen on this server are recorded. */
const COS_BOOT_AT = Date.now();
const cosEvents = [];
function cosLog(source, message) {
  cosEvents.push({ at: new Date().toISOString(), source: String(source || 'kernel').slice(0, 40), message: String(message || '').slice(0, 240) });
  if (cosEvents.length > 200) cosEvents.splice(0, cosEvents.length - 200);
}
function cosPortOpen(port) {
  return new Promise((resolve) => {
    const s = net.connect(port, '127.0.0.1');
    const done = (v) => { try { s.destroy(); } catch {} resolve(v); };
    s.setTimeout(600, () => done(false));
    s.on('connect', () => done(true));
    s.on('error', () => done(false));
  });
}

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
    if (action === 'list_tabs') {
      return { ok: true, engine: 'obscura+playwright', cdp,
        tabs: context.pages().map((pg) => ({ url: pg.url(), own: ownPageRefs.has(pg) })) };
    }
    // Own tab only: never navigate Anthony's existing tab away.
    const page = await context.newPage();
    ownPageRefs.add(page);
    if (url) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
    const title = await page.title();
    const currentUrl = page.url();
    if (action === 'open_tab') {
      const tabId = 'tab_' + Math.random().toString(36).slice(2, 10);
      ownTabPages.set(tabId, page);
      visionOs.state.ownTabs.push({ id: tabId, url: currentUrl, title, closed: false, at: new Date().toISOString() });
      visionOs.save();
      return { ok: true, engine: 'obscura+playwright', cdp, id: tabId, title, url: currentUrl, own: true };
    }
    if (action === 'screenshot') {
      const buf = await page.screenshot({ type: 'png', fullPage: false });
      await page.close().catch(() => {}); ownPageRefs.delete(page);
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
    await page.close().catch(() => {}); ownPageRefs.delete(page);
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

const ownPageRefs = new Set();
const ownTabPages = new Map();
function isLoopbackCdp(cdpUrl) {
  try {
    const u = new URL(cdpUrl);
    return ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
  } catch { return false; }
}
// Vision OS browser surface: CDP/Playwright own tabs + honest status.
// Extension bridge heartbeat lives in vision-os-core; UI window.open is the
// no-setup own-tab path. Anthony's existing tabs are never closed/navigated.
visionOs.setBrowserHooks({
  status: async () => {
    const status = await checkCdp(DEFAULT_OBSCURA_CDP);
    return { cdpUrl: DEFAULT_OBSCURA_CDP, obscuraOnline: status.online,
      browser: status.browser || null, playwrightInstalled: hasPlaywright(),
      setupCommands: ['obscura serve --port 9222', 'npm install playwright'] };
  },
  openTab: async (url) => {
    const status = await checkCdp(DEFAULT_OBSCURA_CDP);
    if (!status.online || !hasPlaywright()) {
      return { ok: false, obscuraOnline: status.online, playwrightInstalled: hasPlaywright(),
        error: 'CDP browser lane not seated on this host (Obscura offline and/or Playwright not installed).' };
    }
    return runPlaywrightOnObscura({ action: 'open_tab', url, cdpUrl: DEFAULT_OBSCURA_CDP });
  },
  closeTab: async (tabId) => {
    const page = ownTabPages.get(tabId);
    const rec = visionOs.state.ownTabs.find((t) => t.id === tabId);
    if (!page && !rec) return { ok: false, error: 'own tab not found (Vision only closes tabs it opened)' };
    if (page) { await page.close().catch(() => {}); ownPageRefs.delete(page); ownTabPages.delete(tabId); }
    if (rec) { rec.closed = true; visionOs.save(); }
    return { ok: true, closed: tabId };
  },
});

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
   Approval policy (Tony's ruling, Dec 30, 2026 - no approval gates inside
   his builds): shared tasks follow the SAME policy as os-task-store.js -
   routine tasks AUTO-APPROVE on creation (status APPROVED_NOT_SENT) and
   flow; only body-gate classes (phoneTasks.isBodyGate: payments, legal
   signatures, gov-ID/selfie steps, secrets entry, seed phrases - physical
   acts only Tony can perform, not permission gates) park as
   PENDING_APPROVAL for the owner. Auto-approved tasks are still NOT sent
   while the Muse connector is REVIEW PENDING / SETUP NEEDED - that is a
   connection fact, not an approval gate. */
const museTasks=[];let museSeq=0;
const MUSE_NET_STATUS={connector:'muse-network',name:'Muse Network',
  status:'REVIEW PENDING / SETUP NEEDED',connected:false,
  visionSubmitted:false,
  bigThree:{apps:['Anthony Uncensored','FreeChat Uncensored','Anthony ASI'],
    submitted:'2026-12-24',state:'submitted, awaiting review - not approved'},
  approvalRequired:false,secretsStored:false,
  note:'Vision itself has not been submitted as a Muse connector. No live Muse Network connection exists yet; this bridge is the local protocol surface ready for review/setup. Routine tasks auto-approve under the Dec 30, 2026 owner policy (no gates inside the builds); body-gate classes still park for the owner, and approved tasks stay unsent until a real connection is approved and seated.',
  bridge:{protocol:'vision-muse-bridge/1',endpoints:[
    'GET /api/muse-network/status','POST /api/muse-network/tasks',
    'GET /api/muse-network/tasks','GET /api/muse-network/tasks/:id',
    'POST /api/muse-network/tasks/:id/approve',
    'POST /api/muse-network/tasks/:id/deny',
    'POST /api/muse-network/tasks/:id/share']}};

// BRIDGE-1 (2026-12-25): Vision (Visio) <-> big-three bridge, Vision side.
// INLINE into server.js: helpers after hfAuth, routes before /api/vision/status.
// Shared shape with Anthony/FreeChat src/lib/bridge.ts + ASI restore.ts.
// Env ONLY: BRIDGE_TOKEN (shared secret, never returned/logged; add to the
// host .env allowlist). Peer bases default to the public big-three domains
// (override ASI_BRIDGE_URL / ANTHONY_BRIDGE_URL / FREECHAT_BRIDGE_URL).
// Honest 503 BRIDGE_NOT_SEATED until BRIDGE_TOKEN seats. Inbound inbox
// in-memory only (durable:false). Outbound POST is local-UI only by the
// existing localhost trust model — keep server.js bound to localhost/tunnel
// with its own auth; never expose :8787 raw to the internet.
const BIGTHREE_PEERS = {
  asi: () => String(process.env.ASI_BRIDGE_URL || 'https://anthonyasi.com').trim().replace(/\/+$/, ''),
  anthony: () => String(process.env.ANTHONY_BRIDGE_URL || 'https://anthonyuncensored.com').trim().replace(/\/+$/, ''),
  freechat: () => String(process.env.FREECHAT_BRIDGE_URL || 'https://freechatuncensored.com').trim().replace(/\/+$/, ''),
};
const bridgeToken = () => String(process.env.BRIDGE_TOKEN || '').trim();
const bridgeSeated = () => bridgeToken().length > 0;
function bridgeAuthOk(req) {
  const crypto = require('crypto');
  const got = Buffer.from(String(req.headers.authorization || ''));
  const want = Buffer.from(`Bearer ${bridgeToken()}`);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
function bridgePeerOk(base) {
  try { const u = new URL(base);
    return u.protocol === 'https:' || ['127.0.0.1','localhost','[::1]'].includes(u.hostname);
  } catch { return false; }
}
const bridgeInbox = [];
function bridgeStatus(peers = null) {
  return { ok: true, marker: 'BRIDGE-1', app: 'vision-visio', peer: 'bigthree',
    seated: bridgeSeated(), missingEnv: bridgeSeated() ? [] : ['BRIDGE_TOKEN'],
    envNames: ['BRIDGE_TOKEN', 'ASI_BRIDGE_URL', 'ANTHONY_BRIDGE_URL', 'FREECHAT_BRIDGE_URL'],
    peers, inbox: { count: bridgeInbox.length, durable: false, note: 'in-memory only; resets on restart' },
    label: bridgeSeated() ? 'BIG-THREE BRIDGE SEATED' : 'BIG-THREE BRIDGE NOT SEATED - set BRIDGE_TOKEN env on Vision host',
    routes: ['GET /api/bridge/bigthree?action=status', 'POST /api/bridge/bigthree {target:asi|anthony|freechat,action:task|message,title,body}',
             'GET /api/bridge/vision (Bearer BRIDGE_TOKEN)', 'POST /api/bridge/vision {action:task|message,title,body,from} (Bearer)'] };
}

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

  // Drive-by guard: mutating API calls only from Vision's own origin
  // (inbound big-three bridge is Bearer-authenticated instead).
  if (req.method === 'POST' && reqUrl.pathname.startsWith('/api/') &&
      reqUrl.pathname !== '/api/bridge/vision' &&
      !(reqUrl.pathname === '/api/os/browser/bridge/heartbeat' && String(req.headers.origin||'').startsWith('chrome-extension://')) &&
      !visionOs.originGuard(req)) {
    return sendJson(res, 403, { ok: false, error: 'Cross-origin Vision control refused. Open Vision on this computer/phone.' });
  }
  if (reqUrl.pathname.startsWith('/api/') &&
      !['/api/command-os/log', '/api/command-os/status'].includes(reqUrl.pathname)) {
    cosLog('api', `${req.method} ${reqUrl.pathname}`);
  }
  // Lane 6 phone terminal (namespaced: lane3 autonomous engine owns /api/os/*)
  if (reqUrl.pathname.startsWith('/api/phone/')) {
    if (await phoneTasks.handle(req, res, reqUrl)) return;
    return sendJson(res, 404, { ok: false, error: 'unknown phone route' });
  }
  // HAL bounty desk: state + tasks + run spawn + pipeline ingest.
  // handle() returns true for every /api/bounty/* path (404s unknown ones
  // itself) and false for everything else. No submit route exists by design.
  if (reqUrl.pathname.startsWith('/api/bounty/')) {
    if (await halDesk.handle(req, res, reqUrl)) return;
  }
  // Vision OS control plane (tasks/routines/research/browser/code surfaces)
  if (reqUrl.pathname.startsWith('/api/os/') || reqUrl.pathname === '/api/research') {
    if (await visionOs.handleOsApi(req, res, reqUrl, { readBody, sendJson })) return;
    return sendJson(res, 404, { ok: false, error: 'unknown Vision OS route' });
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
    if (!isLoopbackCdp(cdpUrl)) return sendJson(res, 403, { ok: false, error: 'CDP URL must be loopback (Anthony own computer only)' });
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
    if (!visionOs.originGuard(req)) return sendJson(res, 403, { ok: false, error: 'Cross-origin browser control refused. Open Vision on this computer.' });
    try {
      const raw = await readBody(req);
      const { action = 'extract', url = '', cdpUrl = DEFAULT_OBSCURA_CDP, tabId = '' } = JSON.parse(raw || '{}');
      if (!isLoopbackCdp(cdpUrl)) return sendJson(res, 403, { ok: false, error: 'CDP URL must be loopback (Anthony own computer only)' });
      if (action === 'close_tab') {
        const page = ownTabPages.get(tabId);
        const rec = visionOs.state.ownTabs.find((t) => t.id === tabId);
        if (!page && !rec) return sendJson(res, 404, { ok: false, error: 'own tab not found (Vision only closes tabs it opened)' });
        if (page) { await page.close().catch(() => {}); ownPageRefs.delete(page); ownTabPages.delete(tabId); }
        if (rec) { rec.closed = true; visionOs.save(); }
        return sendJson(res, 200, { ok: true, closed: tabId });
      }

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
      // SSRF guard: https public providers, or loopback http (own Ollama).
      // Never forward the caller's Authorization header to an arbitrary URL.
      let tu; try { tu = new URL(targetUrl); } catch { return sendJson(res, 400, { error: 'targetUrl must be a valid URL' }); }
      const th = tu.hostname.toLowerCase().replace(/^\[|\]$/g, '');
      const loop = ['127.0.0.1', 'localhost', '::1'].includes(th);
      const priv = !loop && (th.endsWith('.local') || th.endsWith('.internal') || th.endsWith('.lan') ||
        /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.)/.test(th) || th.includes(':'));
      if (priv || !(tu.protocol === 'https:' || (loop && tu.protocol === 'http:')) || tu.username || tu.password)
        return sendJson(res, 403, { error: 'targetUrl blocked: https public provider or loopback http only' });
      const auth = apiKey ? `Bearer ${apiKey}` : '';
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
      routes:['GET /api/ecosystem/status','GET /api/crawl?url=','GET /api/browser/status','POST /api/browser/run','GET /api/vision/status','GET /api/os/status','POST /api/os/tasks','POST /api/research','GET /api/os/routines']});
  }
  if (reqUrl.pathname === '/api/crawl' && req.method === 'GET') {
    // Crawler v2 in vision-os-core: public/own/authorized only, private +
    // DNS-private blocked, robots groups/longest-match, per-host 1/2s pace,
    // redirects re-validated, honest UA, no stealth/login bypass.
    const result = await visionOs.crawl(reqUrl.searchParams.get('url') || '');
    return sendJson(res, result.status || (result.ok ? 200 : 502), result);
  }

  /* MUSE-NETWORK-1: Muse Network connector bridge (honest; auto-approve
     policy per the Dec 30, 2026 owner ruling, body-gate classes park).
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
    const detail=String(body.detail||'').trim().slice(0,2000);
    // Same policy as os-task-store.js (Tony's ruling, Dec 30, 2026): routine
    // tasks auto-approve; body-gate classes park for the owner.
    const needsApproval=phoneTasks.isBodyGate({title,detail,
      requiresApproval:body.requiresApproval,bodyGate:body.bodyGate,gate:body.gate});
    const task={id:'muse-'+(++museSeq),title,
      target:String(body.target||'Muse Network').trim().slice(0,120),
      detail,
      from:'Vision (Visio)',
      gate:needsApproval?'body-gate':'routine',
      status:needsApproval?'PENDING_APPROVAL':'APPROVED_NOT_SENT',
      shared:false,executed:false,createdAt:new Date().toISOString(),
      decidedAt:needsApproval?null:new Date().toISOString(),
      decidedBy:needsApproval?null:'auto-policy'};
    museTasks.unshift(task);
    return sendJson(res,201,{ok:true,task,
      note:needsApproval
        ?'Body-gate class: parked for the owner (physical acts only Tony can perform). Not shared or executed until approved; even then unsent while Muse connector is REVIEW PENDING / SETUP NEEDED.'
        :'Auto-approved by policy (routine). Not sent: Muse connector is REVIEW PENDING / SETUP NEEDED, no live network connection.'});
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

  // Lane 4 smooth-human voice: ElevenLabs first (key in host env only,
  // never sent to browser), premium browser neural voice fallback.
  const elevenSeated = () => !!String(process.env.ELEVENLABS_API_KEY || '').trim();
  if (reqUrl.pathname === '/api/voice/status' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, service: 'VISION-VOICE-1',
      priority: ['elevenlabs', 'premium-browser-neural', 'browser-basic'],
      elevenlabs: { seated: elevenSeated(), envName: 'ELEVENLABS_API_KEY',
        voiceIdConfigured: !!String(process.env.ELEVENLABS_VOICE_ID || '').trim(),
        voiceName: String(process.env.ELEVENLABS_VOICE_ID || '').trim() ? 'custom (ELEVENLABS_VOICE_ID)' : VoiceEngine.ELEVEN_DEFAULT_VOICE_NAME + ' (Aria-like female, default)',
        model: String(process.env.ELEVENLABS_MODEL_ID || '').trim() || VoiceEngine.ELEVEN_DEFAULT_MODEL_ID,
        note: elevenSeated() ? 'Key seated on host; credits/payment state checked only by a real TTS call.'
                             : 'No key seated: browser premium voice is used. Seat ELEVENLABS_API_KEY in host .env for ElevenLabs.' },
      browserFallback: 'Scored premium natural female en-US (Microsoft Aria/Jenny Natural, Google US English, Samantha), sentence-chunked with prosody pauses, rate 0.98 pitch 1.02.',
      routes: ['GET /api/voice/status', 'POST /api/voice/tts {text}'] });
  }
  if (reqUrl.pathname === '/api/voice/tts' && req.method === 'POST') {
    const nowMs = Date.now();
    global.__visionTtsHits = (global.__visionTtsHits || []).filter((t) => nowMs - t < 60000);
    if (global.__visionTtsHits.length >= 20) return sendJson(res, 429, { ok: false, engine: 'browser-fallback', error: 'Voice rate limit (20/min) - premium browser voice fallback.' });
    global.__visionTtsHits.push(nowMs);
    if (!elevenSeated()) {
      return sendJson(res, 503, { ok: false, engine: 'browser-fallback',
        error: 'ELEVENLABS_API_KEY not seated on host - use premium browser voice.' });
    }
    try {
      const { text = '' } = JSON.parse((await readBody(req)) || '{}');
      const clean = VoiceEngine.cleanForSpeech(text).slice(0, 600);
      if (!clean) return sendJson(res, 400, { ok: false, error: 'text required' });
      const { path: ttsPath, body } = VoiceEngine.buildElevenRequest(clean,
        process.env.ELEVENLABS_VOICE_ID, process.env.ELEVENLABS_MODEL_ID);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      let up;
      try {
        up = await fetch('https://api.elevenlabs.io' + ttsPath, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'xi-api-key': String(process.env.ELEVENLABS_API_KEY).trim(),
            'Content-Type': 'application/json', 'Accept': 'audio/mpeg' },
          body: JSON.stringify(body) });
      } finally { clearTimeout(timer); }
      if (!up.ok) {
        // 401 bad key / 402 payment or credits / 429 rate limit: fall back
        // honestly to browser voice; never echo upstream body or the key.
        return sendJson(res, 502, { ok: false, engine: 'browser-fallback', upstreamStatus: up.status,
          error: 'ElevenLabs TTS failed (HTTP ' + up.status + ') - check key, payment and credits; premium browser voice fallback.' });
      }
      const audio = Buffer.from(await up.arrayBuffer());
      if (audio.length > 2_000_000) return sendJson(res, 502, { ok: false, engine: 'browser-fallback', error: 'ElevenLabs audio oversize - browser voice fallback.' });
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store',
        'X-Voice-Engine': 'elevenlabs', 'X-Voice-Model': body.model_id });
      return res.end(audio);
    } catch (e) {
      return sendJson(res, 502, { ok: false, engine: 'browser-fallback',
        error: 'ElevenLabs TTS unreachable (' + (e.name === 'AbortError' ? 'timeout' : 'network') + ') - premium browser voice fallback.' });
    }
  }

if (reqUrl.pathname === '/api/bridge/bigthree' && req.method === 'GET') {
  const peers = {};
  for (const [name, base] of Object.entries(BIGTHREE_PEERS)) {
    if (!bridgeSeated()) { peers[name] = { reachable: null, seated: false }; continue; }
    if (!bridgePeerOk(base())) { peers[name] = { reachable: false, error: 'peer URL must be https (or loopback) - token not sent' }; continue; }
    try { const r = await fetchJson(`${base()}/api/bridge/bigthree?action=status`,
      { headers: { Authorization: `Bearer ${bridgeToken()}` }, timeout: 8000 });
      peers[name] = { reachable: r.status === 200 && !!r.json?.ok, status: r.status, peer: r.json || null };
    } catch (e) { peers[name] = { reachable: false, error: e.message }; }
  }
  return sendJson(res, 200, bridgeStatus(peers));
}
if (reqUrl.pathname === '/api/bridge/bigthree' && req.method === 'POST') {
  if (!visionOs.originGuard(req)) return sendJson(res, 403, { ok: false, marker: 'BRIDGE-1', error: 'Cross-origin bridge send refused. Open Vision on this computer.' });
  try {
    if (!bridgeSeated()) return sendJson(res, 503, { ok: false, marker: 'BRIDGE-1', code: 'BRIDGE_NOT_SEATED',
      seated: false, missingEnv: ['BRIDGE_TOKEN'], error: 'BRIDGE_TOKEN env not seated on Vision host. Nothing sent.' });
    const input = JSON.parse((await readBody(req)) || '{}');
    const target = BIGTHREE_PEERS[input.target] ? input.target : null;
    if (!target) return sendJson(res, 400, { ok: false, error: 'target must be asi|anthony|freechat' });
    const kind = input.action === 'message' ? 'message' : 'task';
    const body = String(input.body || input.text || '').slice(0, 8000);
    if (!body) return sendJson(res, 400, { ok: false, error: 'body/text required' });
    if (!bridgePeerOk(BIGTHREE_PEERS[target]())) return sendJson(res, 502, { ok: false, marker: 'BRIDGE-1', error: 'Peer URL must be https (or loopback); token not sent.' });
    const r = await fetchJson(`${BIGTHREE_PEERS[target]()}/api/bridge/bigthree`, { method: 'POST', timeout: 15000,
      headers: { Authorization: `Bearer ${bridgeToken()}` },
      body: { action: kind, from: 'vision-visio', title: String(input.title || '').slice(0, 200), body } });
    return sendJson(res, r.status === 200 ? 200 : 502, { ok: r.status === 200, marker: 'BRIDGE-1',
      sentTo: target, kind, peer: r.json || null, error: r.status === 200 ? null : `Peer bridge HTTP ${r.status}` });
  } catch (e) { return sendJson(res, 502, { ok: false, marker: 'BRIDGE-1', error: e.message }); }
}
if (reqUrl.pathname === '/api/bridge/vision') {
  if (!bridgeSeated()) return sendJson(res, 503, { ok: false, marker: 'BRIDGE-1', code: 'BRIDGE_NOT_SEATED',
    seated: false, missingEnv: ['BRIDGE_TOKEN'], error: 'BRIDGE_TOKEN env not seated - inbound bridge closed.' });
  if (!bridgeAuthOk(req))
    return sendJson(res, 401, { ok: false, marker: 'BRIDGE-1', error: 'Bearer BRIDGE_TOKEN required' });
  if (req.method === 'GET') return sendJson(res, 200, { ...bridgeStatus(), inboxItems: bridgeInbox.slice(-50) });
  if (req.method === 'POST') {
    try {
      const input = JSON.parse((await readBody(req)) || '{}');
      const kind = input.action === 'message' ? 'message' : 'task';
      const body = String(input.body || input.text || '').slice(0, 8000);
      if (!body) return sendJson(res, 400, { ok: false, error: 'body/text required' });
      const item = { id: `br-${Date.now().toString(36)}-${bridgeInbox.length + 1}`, kind,
        from: String(input.from || 'bigthree').slice(0, 80), title: String(input.title || '').slice(0, 200),
        body, at: new Date().toISOString(), status: 'received' };
      bridgeInbox.push(item); if (bridgeInbox.length > 200) bridgeInbox.splice(0, bridgeInbox.length - 200);
      return sendJson(res, 200, { ok: true, marker: 'BRIDGE-1', app: 'vision-visio', ack: item.id, kind,
        status: 'received', durable: false, inboxCount: bridgeInbox.length });
    } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
  }
  return sendJson(res, 405, { ok: false, error: 'GET or POST only' });
}
  if (reqUrl.pathname === '/api/vision/status' && req.method === 'GET') {
    const slots=myModelSlots();const seated=slots.find(s=>s.seated);
    return sendJson(res,200,{ok:true,service:'VISION-MERGE-1',name:'Vision',nickname:'Visio',wakePhrases:['Hello Vision','Hello Visio'],team:12,connectors:125,brain:seated?seated.model:'eriktonon/deepseek-v4.1-flash-1017:latest',brainSeated:!!seated,hfSeated:hfSeated(),hfEnvName:hfEnvName(),voice:'smooth-human: ElevenLabs Aria-like (host ELEVENLABS_API_KEY) -> premium browser neural female en-US chunked/prosody -> basic labelled; STT wake Hello Vision/Hello Visio + barge-in, mic tap+permission required',elevenSeated:!!String(process.env.ELEVENLABS_API_KEY||'').trim(),bridgeSeated:bridgeSeated(),routes:['GET /api/vision/status','GET /api/voice/status','POST /api/voice/tts','GET /api/command-os/status','GET /api/os/status','POST /api/os/tasks','POST /api/research','GET /api/phone/state','GET /api/bridge/bigthree?action=status','GET /api/my-model','GET /api/hf/status','GET /api/muse-network/status','POST /api/muse-network/tasks (approval-gated)'],museNetwork:{status:'REVIEW PENDING / SETUP NEEDED',connected:false}});
  }
  /* LANE5 Command OS home status: every number is measured on this host.
     No demo metrics: unseated/offline pieces report false/null plainly. */
  if (reqUrl.pathname === '/api/command-os/status' && req.method === 'GET') {
    const slots = myModelSlots();
    const seated = slots.find((s) => s.seated) || null;
    const cdp = await checkCdp(DEFAULT_OBSCURA_CDP);
    const [p3000, p9222] = await Promise.all([cosPortOpen(3000), cosPortOpen(9222)]);
    let docker = false;
    try {
      const { spawnSync } = require('child_process');
      docker = spawnSync('docker', ['--version'], { timeout: 800 }).status === 0;
    } catch { docker = false; }
    const fileOk = (f) => { try { return fs.statSync(path.join(ROOT, f)).size > 0; } catch { return false; } };
    const checks = [
      { id: 'server', label: 'Vision server :8787', ok: true, detail: `node ${process.version}` },
      { id: 'shell', label: 'Command OS shell files', ok: fileOk('index.html') && fileOk('command-os.js') && fileOk('command-os.css'), detail: 'index + command-os js/css' },
      { id: 'voice', label: 'Voice engine file', ok: fileOk('voice-engine.js'), detail: 'browser TTS/STT, mic tap required' },
      { id: 'model', label: 'Own-host model seated', ok: !!seated, detail: seated ? seated.model : 'not seated - set MY_1214_*/OWN_OLLAMA_* on host' },
      { id: 'hf', label: 'Hugging Face lane seated', ok: hfSeated(), detail: hfSeated() ? 'env seated (value never returned)' : 'not seated on this host' },
      { id: 'playwright', label: 'Playwright installed', ok: hasPlaywright(), detail: hasPlaywright() ? 'npm package resolvable' : 'run: npm install playwright' },
      { id: 'obscura', label: 'Obscura CDP :9222', ok: !!cdp.online, detail: cdp.online ? (cdp.browser || 'CDP online') : 'offline - run: obscura serve --port 9222' },
      { id: 'docker', label: 'Docker CLI', ok: docker, detail: docker ? 'docker --version ok' : 'not found on this host' },
      { id: 'deploy3000', label: 'App deploy :3000', ok: p3000, detail: p3000 ? 'something listening on localhost:3000' : 'nothing listening on localhost:3000' },
    ];
    return sendJson(res, 200, {
      ok: true, service: 'VISION-COMMAND-OS', operator: 'Anthony Maestas',
      port: PORT, uptimeSec: Math.floor((Date.now() - COS_BOOT_AT) / 1000),
      bootAt: new Date(COS_BOOT_AT).toISOString(), time: new Date().toISOString(),
      eventCount: cosEvents.length, lanes: 12,
      checks, checksOk: checks.filter((c) => c.ok).length, checksTotal: checks.length,
      browser: { playwrightInstalled: hasPlaywright(), obscuraOnline: !!cdp.online, cdpUrl: DEFAULT_OBSCURA_CDP, browserName: cdp.browser || null },
      model: { seated: !!seated, model: seated ? seated.model : null },
      ports: { vision8787: true, app3000: p3000, cdp9222: p9222 },
      tasks: null, tasksNote: 'task counts live in browser localStorage (vision_os_tasks_v1), read client-side',
    });
  }
  if (reqUrl.pathname === '/api/command-os/log' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, events: cosEvents.slice(-60) });
  }
  if (reqUrl.pathname === '/api/command-os/event' && req.method === 'POST') {
    try {
      const { source = 'shell', message = '' } = JSON.parse((await readBody(req)) || '{}');
      if (!String(message).trim()) return sendJson(res, 400, { ok: false, error: 'message required' });
      cosLog(source, message);
      return sendJson(res, 200, { ok: true, eventCount: cosEvents.length });
    } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
  }

  // Safe static file serving inside ROOT only
  let filePath = reqUrl.pathname === '/' ? '/index.html' : reqUrl.pathname === '/phone' ? '/phone.html' : reqUrl.pathname;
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
  cosLog('kernel', `Vision Command OS shell serving on localhost:${PORT}`);
  console.log(`V.I.S.I.O.N. Command OS running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`CORS Proxy:   POST http://localhost:${PORT}/api/chat`);
});
