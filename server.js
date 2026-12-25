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


// --- Hugging Face + free/keyless tools lane (VISION-OS-HF-1) ---
// Anthony uncensored model stays default brain. HF is explicit tools/models lane only,
// never a silent/commercial fallback. HF_TOKEN env only, never in code/chat/UI.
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
const hfAuth=()=>process.env.HF_TOKEN?{Authorization:`Bearer ${process.env.HF_TOKEN}`}:{};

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


  // HF status: seated = HF_TOKEN env present (value never returned)
  if (reqUrl.pathname === '/api/hf/status' && req.method === 'GET') {
    let hub=null; try{ const r=await fetchJson('https://huggingface.co/api/models?limit=1',{headers:hfAuth(),timeout:10000}); hub=r.status===200; }catch{hub=false;}
    return sendJson(res,200,{ok:true,engine:'huggingface-tools',seated:!!process.env.HF_TOKEN,hubReachable:hub,
      defaultBrain:'my-uncensored',label:'HF tools/models lane only - Anthony uncensored model is default brain, no fallback relabel',
      routes:['GET /api/hf/search?type=models|datasets|spaces&q=','POST /api/hf/chat {model,prompt}'],
      error:process.env.HF_TOKEN?null:'HF_TOKEN not seated - set HF_TOKEN env on host (hub search still keyless)'});
  }
  if (reqUrl.pathname === '/api/hf/search' && req.method === 'GET') {
    const type=['models','datasets','spaces'].includes(reqUrl.searchParams.get('type'))?reqUrl.searchParams.get('type'):'models';
    const q=(reqUrl.searchParams.get('q')||'').slice(0,120);
    const limit=Math.min(20,Math.max(1,Number(reqUrl.searchParams.get('limit')||10)));
    try{
      const r=await fetchJson(`https://huggingface.co/api/${type}?search=${encodeURIComponent(q)}&limit=${limit}&sort=downloads&direction=-1`,{headers:hfAuth()});
      if(r.status!==200||!Array.isArray(r.json)) return sendJson(res,502,{ok:false,engine:'huggingface-hub',error:`HF hub HTTP ${r.status}`});
      return sendJson(res,200,{ok:true,engine:'huggingface-hub',type,q,seated:!!process.env.HF_TOKEN,
        results:r.json.map(x=>({id:x.id||x.modelId,downloads:x.downloads??null,likes:x.likes??null,pipeline:x.pipeline_tag||null,url:`https://huggingface.co/${type==='models'?'':type+'/' }${x.id||x.modelId}`}))});
    }catch(e){return sendJson(res,502,{ok:false,engine:'huggingface-hub',error:e.message});}
  }
  if (reqUrl.pathname === '/api/hf/chat' && req.method === 'POST') {
    try{
      const {model,prompt,messages}=JSON.parse((await readBody(req))||'{}');
      if(!process.env.HF_TOKEN) return sendJson(res,502,{ok:false,engine:'huggingface-router',seated:false,error:'HF NOT SEATED - set HF_TOKEN env on host, no fallback'});
      if(!model||(!prompt&&!messages)) return sendJson(res,400,{ok:false,error:'model + prompt/messages required'});
      const r=await fetchJson('https://router.huggingface.co/v1/chat/completions',{method:'POST',headers:hfAuth(),timeout:120000,
        body:{model:String(model).slice(0,200),messages:messages||[{role:'user',content:String(prompt).slice(0,4000)}],max_tokens:512}});
      if(r.status!==200) return sendJson(res,r.status>=400&&r.status<600?r.status:502,{ok:false,engine:'huggingface-router',model,error:r.json?.error?.message||r.body});
      return sendJson(res,200,{ok:true,engine:'huggingface-router',model:r.json?.model||model,content:r.json?.choices?.[0]?.message?.content||'',usage:r.json?.usage||null,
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
