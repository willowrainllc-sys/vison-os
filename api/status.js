// Vision real-status probe. No mock data: every field is a live check or an honest blocked label.
// Probes Anthony's own public apps + the own-host engine tunnel (env-seated, token never returned).
async function probe(url, opts = {}, timeout = 6000) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeout), redirect: 'follow' });
    return { ok: r.ok, status: r.status, ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, status: 0, ms: Date.now() - t0, error: String(e && e.name || 'fetch_failed') };
  }
}
const {isOwner}=require('./_lib/owner');
const teamWire=require('./_lib/team-wire');
// News Live merged here 2026-12-25 (12-function Hobby limit; /api/status?news=1)
const FEEDS = {
  stocks:    { label: 'CNBC Markets',        url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html' },
  political: { label: 'Fox News Politics',   url: 'https://feeds.foxnews.com/foxnews/politics' },
  tech:      { label: 'BBC Technology',      url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
  local:     { label: 'St. Louis Local',     urls: ['https://www.ksdk.com/feeds/syndication/rss/news', 'https://fox2now.com/feed/'] },
};
function clean(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .trim();
}
function imgUrl(u){u=clean(u).replace(/&amp;/g,'&');return /^https:\/\//.test(u)?u:null;}
function parse(xml, n) {
  const items = [];
  const blocks = xml.split(/<item[\s>]/).slice(1);
  for (const b of blocks) {
    const t = clean((b.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]);
    let link = clean((b.match(/<link[^>]*>([\s\S]*?)<\/link>/) || [])[1]);
    if (!link) link = clean((b.match(/<link[^>]*href="([^"]+)"/) || [])[1]);
    const date = clean((b.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/) || [])[1]);
    // Matching article image from the feed itself: media:content/thumbnail,
    // image enclosure, or an <img> inside description/content:encoded.
    let image = imgUrl((b.match(/<media:(?:content|thumbnail)[^>]*url="([^"]+)"/) || [])[1])
      || imgUrl((b.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image\//) || [])[1])
      || imgUrl((b.match(/<enclosure[^>]*type="image\/[^"]*"[^>]*url="([^"]+)"/) || [])[1])
      || imgUrl((b.match(/&lt;img[^&]*?src=(?:&quot;|")([^"&]+)/) || [])[1])
      || imgUrl((b.match(/<img[^>]*src="([^"]+)"/) || [])[1]);
    if (t && /^https?:\/\//.test(link)) items.push({ title: t.slice(0, 220), link, date, image });
    if (items.length >= n * 3) break;
  }
  // Relevant = newest first, deduped; fresh (<=48h) ahead of stale.
  const seen = new Set(), now = Date.now();
  const dedup = items.filter(i => { const k = i.title.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  dedup.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  const fresh = dedup.filter(i => now - (Date.parse(i.date) || 0) <= 48 * 3600e3);
  return (fresh.length >= 4 ? fresh : dedup).slice(0, n);
}
// CNBC RSS carries no image: pull the article's own og:image (matching photo).
async function ogImage(link) {
  try {
    const r = await fetch(link, { headers: { 'User-Agent': 'Mozilla/5.0 VisionNewsLive/1.0' }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const h = (await r.text()).slice(0, 200000);
    return imgUrl((h.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/) || [])[1])
      || imgUrl((h.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:image"/) || [])[1]);
  } catch (e) { return null; }
}
async function newsHandler(req,res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=7200, stale-while-revalidate=7200'); // 2h relevant-content cycle
  const out = {};
  await Promise.all(Object.entries(FEEDS).map(async ([key, f]) => {
    try {
      let items = [];
      for (const u of (f.urls || [f.url])) {
        try {
          const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) VisionNewsLive/1.0', Accept: 'application/rss+xml,application/xml,text/xml,*/*' }, signal: AbortSignal.timeout(8000) });
          if (r.ok) { items = parse(await r.text(), 8); if (items.length) break; }
        } catch (e) { /* try next source */ }
      }
      if (!items.length) throw new Error('no_items_parsed');
      await Promise.all(items.filter(i => !i.image).map(async i => { i.image = await ogImage(i.link); }));
      out[key] = { label: f.label, ok: items.length > 0, items, error: items.length ? null : 'no_items_parsed' };
    } catch (e) {
      out[key] = { label: f.label, ok: false, items: [], error: String((e && e.message) || 'fetch_failed') };
    }
  }));
  const now = new Date();
  res.status(200).json({ ok: Object.values(out).some(f => f.ok), fetched_at: now.toISOString(), next_update_at: new Date(now.getTime() + 7200e3).toISOString(), refresh_hours: 2, kind: 'rss_headlines', feeds: out });
}

// Resolve each channel's CURRENT live videoId (embed/live_stream?channel= is
// unreliable/blocked; embedding the live videoId plays). Public channel pages.
const LIVE_CHANNELS={bloomberg:'UCIALMKvObZNtJ6AmdCLP7Lg',cnbc:'UCvJJ_dzjViJCoLf5uKUTwoA',
 yahoo:'UCEAZeUIeJs0IjQiqTCdVSIg',schwab:'UCqoSrYgusd8ZddtMoWhjHYA',livenow:'UCJg9wBPyKMNA5sRDnvzmkdg',
 foxnews:'UCXIJgqnII2ZOINSWNOGFThA',sky:'UCoMdktPbSTixAyNGwb-UYkQ',abc:'UCBi2mrWuNuyYy4gbM6fU18Q',
 dw:'UCknLrEdhRCp1aegoMqRaCZg',aljazeera:'UCNye-wNBqNL5ZzHSJj3l8Bg',nasa:'UCLA_DiR1FfKNvjuUpBHmylQ',
 foxweather:'UC1FbPiXx59_ltnFVx7IxWow'};
async function liveHandler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Cache-Control','public, s-maxage=240, stale-while-revalidate=600');
  const out={};
  const entries=Object.entries(LIVE_CHANNELS);
  for(let i=0;i<entries.length;i+=4)await Promise.all(entries.slice(i,i+4).map(async([key,id])=>{
    try{
      const r=await fetch('https://www.youtube.com/channel/'+id+'/live',
        {headers:{'User-Agent':'Mozilla/5.0','Accept-Language':'en-US'},signal:AbortSignal.timeout(9000)});
      const h=await r.text();
      const canon=(h.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/)||[])[1];
      const vid=canon||(h.match(/"videoId":"([\w-]{11})"/)||[])[1]||null;
      const title=clean((h.match(/<title>([^<]+)<\/title>/)||[])[1]).replace(/ - YouTube$/,'');
      out[key]={videoId:vid,live:/"isLive":true/.test(h),title:title.slice(0,140)};
    }catch(e){out[key]={videoId:null,live:false,error:String((e&&e.message)||'fetch_failed')};}
  }));
  res.status(200).json({ok:Object.values(out).some(c=>c.videoId),fetched_at:new Date().toISOString(),
    kind:'youtube_live_video_ids',channels:out});
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('studio')==='1') return require('./_lib/studio-gen').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('brain')==='khoj') return require('./_lib/khoj').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('brain')==='vision') return require('./_lib/brain').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('manus')==='1') return require('./_lib/manus').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('ultron')==='1') return require('./_lib/ultron').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('feedtech')==='1') return require('./_lib/feedtech').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('local')==='1') return require('./_lib/localengine').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('unison')==='1') return require('./_lib/unison').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('workers')==='1') return require('./_lib/workers').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('miner')==='1') return require('./_lib/miner').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('desktop')==='1') return require('./_lib/desktop').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('desktopplugins')==='1') return require('./_lib/desktop-plugins').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('updater')==='1') return require('./_lib/updater').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('gateway')==='1') return require('./_lib/gateway').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('claw')==='1') return require('./_lib/claw').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('clawforge')==='1') return require('./_lib/clawforge').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('clawfree')==='1') return require('./_lib/clawfree').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('registry')==='1') return require('./_lib/registry').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('skills')==='1') return require('./_lib/skills').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('aegis')==='1') return require('./_lib/aegis').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('clawnano')==='1') return require('./_lib/clawnano').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('evolve')==='1') return require('./_lib/evolve').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('oversight')==='1') return require('./_lib/oversight').handler(req,res);
  // Notify merged here 2026-12-26 hourly fix: 12 api routes + middleware = 13 > Hobby 12.
  // /api/notify rewrites to /api/status?notify=1 (action param preserved); POST subscribe included.
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('pay')==='1') return require('./_lib/stripe-checkout').handler(req,res);
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('notify')==='1') return require('./_lib/notify').handle(req,res);
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'GET only' });
  const _news=new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('news');
  if (_news==='1') return newsHandler(req,res);
  if (_news==='live') return liveHandler(req,res);
  // Trading merged here too (12-function Hobby limit; /api/status?trading=1)
  if (new URL(req.url,'https://vision.anthonyasi.com').searchParams.get('trading')==='1') return require('./_lib/trading').tradingHandler(req,res);
  const base = (process.env.OWN_OLLAMA_BASE_URL || process.env.VISION_OWN_HOST_URL || '').replace(/\/$/, '').replace(/\/v1$/, '');
  const token = process.env.OWN_GATEWAY_TOKEN || process.env.VISION_HOST_BRIDGE_TOKEN || '';
  const teamHealth = isOwner(req) ? await teamWire.probeTeamHealth(process.env).catch(() => []) : null;
  const [asi, anthony, freechat, visionHome, engine] = await Promise.all([
    probe('https://anthonyasi.com/'),
    probe('https://anthonyuncensored.com/'),
    probe('https://freechatuncensored.com/'),
    probe('https://vision.anthonyasi.com/'),
    base
      ? probe(base + '/health', { headers: token ? { authorization: 'Bearer ' + token } : {} }, 8000)
      : Promise.resolve({ ok: false, status: 0, ms: 0, error: 'env_not_seated' }),
  ]);
  if (!isOwner(req)) {
    return res.status(200).json({ checked_at: new Date().toISOString(), heartbeat: 'live',
      apps: { vision: { ok: visionHome.ok, status: visionHome.status } },
      engine: { tunnel_ok: !!engine.ok },
      note: 'Public status is minimal. Owner detail requires sign-in at /owner.' });
  }
  res.status(200).json({
    checked_at: new Date().toISOString(),
    heartbeat: 'live',
    apps: {
      vision: { url: 'https://vision.anthonyasi.com', ...visionHome },
      anthony_asi: { url: 'https://anthonyasi.com', tools: 99, tools_source: 'last-known, not probed here', ...asi },
      anthony_uncensored: { url: 'https://anthonyuncensored.com', tools: 15, tools_source: 'last-known, not probed here', ...anthony },
      freechat_uncensored: { url: 'https://freechatuncensored.com', tools: 15, tools_source: 'last-known, not probed here', ...freechat },
    },
    engine: {
      label: 'gen-x own-host eriktonon/deepseek-v4.1-flash-1017 9B exact',
      env_seated: !!(base && token),
      tunnel_ok: !!engine.ok,
      status: engine.status, ms: engine.ms,
      blocked: engine.ok ? null : 'tunnel down / expired — permanent funnel owed, no fallback used',
    },
    bridge: {
      host_bridge_env: !!(process.env.VISION_HOST_BRIDGE_URL && process.env.VISION_HOST_BRIDGE_TOKEN),
      owner_key_env: !!process.env.VISION_OWNER_APPROVAL_TOKEN,
      permission_model: 'allow_deny_ask_money_only',
      writes: 'Allow/Deny only, never Ask except money/credit: owner + non-money = allow (autonomous when backend seated, else backend_not_seated); unauthenticated = deny, executed:false; money/credit = ask; secrets = deny human-only',
    },
    team_vpn: {
      registry: teamHealth, // owner-only detail; names/status only, no IPs
      note: 'gen-x probed via gateway /health; other machines registered-not-probed or mapping-unknown until tailnet reporter seats. Green dot != answering.',
      github_signin: 'owner = verified willow.rain.llc@gmail.com or GitHub willowrainllc-sys; others separate sessions',
    },
    towers: {
      gen_x: engine.ok ? 'engine tunnel answering' : 'not answering via tunnel (host may be on, tunnel expired)',
      aws: 'willow-tower-aws t3.small, credits to ~2027-04-21 (last-known, not probed)',
      oracle: 'no VM (last-known)', azure: 'quota 0 (last-known)', google: 'billing suspended (last-known)',
      comfyui: process.env.COMFYUI_BASE_URL ? 'gateway env seated, health via /api/status?studio=1' : 'not live anywhere — GPU blocked, Studio queue wired honest local-render fallback',
    },
    stores: { revenue_verified: 0, ads: 'Getting ready, $0 earning' },
    trading: { mode: 'paper', executor: 'locked' },
  });
};

// Raw body: webhook signature verification needs exact bytes (stripe-checkout).
module.exports.config = { api: { bodyParser: false } };
