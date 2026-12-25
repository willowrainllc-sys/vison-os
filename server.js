/* ==========================================================================
   V.I.S.I.O.N. Command OS — Local Static Server & CORS-Free AI Proxy Bridge
   Zero dependencies (Node.js built-ins only).
   Run: node server.js
   Open: http://localhost:8787
   ========================================================================== */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { spawn } = require('child_process');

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

function proxyPost(targetUrl, payload, authHeader) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch {
      return reject(new Error('Invalid target URL'));
    }
    const lib = parsed.protocol === 'https:' ? https : http;
    const body = JSON.stringify(payload);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    };
    if (authHeader) headers.Authorization = authHeader;

    const req = lib.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: 'POST',
        headers,
        timeout: 180000,
      },
      (up) => {
        let out = '';
        up.on('data', (c) => (out += c));
        up.on('end', () => resolve({ status: up.statusCode || 500, body: out }));
      }
    );
    req.on('timeout', () => req.destroy(new Error('Upstream timeout')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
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

  // Anthony's uncensored model only: own-host gateway via env, no hosted fallback.
  if (reqUrl.pathname === '/api/my-model' && req.method === 'GET') {
    const base = process.env.OWN_OLLAMA_BASE_URL || '';
    return sendJson(res, 200, { ok: true, engine: 'my-uncensored-own-host', seated: !!base,
      model: process.env.OWN_OLLAMA_MODEL || 'eriktonon/deepseek-v4.1-flash-1017:latest',
      label: 'Anthony uncensored own-host 9B exact, not 763B 1214',
      error: base ? null : 'MY UNCENSORED MODEL NOT SEATED - set OWN_OLLAMA_BASE_URL/MODEL/OWN_GATEWAY_TOKEN env on host' });
  }
  if (reqUrl.pathname === '/api/chat' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      let { targetUrl, payload, apiKey } = JSON.parse(raw || '{}');
      if (!targetUrl || !payload) {
        return sendJson(res, 400, { error: 'Missing targetUrl or payload' });
      }
      if (targetUrl === 'my-uncensored') {
        const base = (process.env.OWN_OLLAMA_BASE_URL || '').replace(/\/$/, '');
        if (!base) return sendJson(res, 502, { error: 'MY UNCENSORED MODEL NOT ANSWERING - own-host not seated, no fallback' });
        targetUrl = base + '/chat/completions';
        payload = { ...payload, model: process.env.OWN_OLLAMA_MODEL || payload.model };
        apiKey = process.env.OWN_GATEWAY_TOKEN || '';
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

  // Safe static file serving inside ROOT only
  let filePath = reqUrl.pathname === '/' ? '/index.html' : reqUrl.pathname;
  const safePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(ROOT, safePath);
  if (!fullPath.startsWith(ROOT)) {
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
