// Vision Trading data proxy (2026-12-26). Read-only market data only.
// Sources (all public, no keys): DexScreener boosts/profiles/pairs,
// pump.fun frontend-api-v3 currently-live (browser Origin gets 403, so
// server-side here), GeckoTerminal new/trending pools.
// No trading, no wallet, no keys. Executor stays locked in the UI until
// funded wallet + Anthony exact trade approval + risk limits (money Ask).
const { isOwner } = require('./owner');
const sessions = require('./sessions');

let cache = { at: 0, body: null };
const TTL_MS = 15000;

async function getJson(url, timeout = 9000) {
  const r = await fetch(url, {
    headers: { 'User-Agent': 'VisionTrading/1.0 (+https://vision.anthonyasi.com)', accept: 'application/json' },
    signal: AbortSignal.timeout(timeout),
  });
  if (!r.ok) throw new Error('http_' + r.status);
  return r.json();
}
async function settle(name, p) {
  try { return { name, ok: true, data: await p }; }
  catch (e) { return { name, ok: false, error: String((e && e.message) || 'fetch_failed'), data: null }; }
}
function trimPump(c) {
  if (!c || !c.mint) return null;
  return {
    mint: c.mint, name: c.name, symbol: String(c.symbol || '').trim(),
    image: c.image_uri || c.thumbnail || null,
    created_timestamp: c.created_timestamp, last_trade_timestamp: c.last_trade_timestamp,
    complete: !!c.complete, market_cap_usd: c.market_cap_usd || c.usd_market_cap || null,
    ath_market_cap: c.ath_market_cap || null, price_usd: c.price_usd || null,
    volume_1h_usd: c.volume_1h_usd || null, volume_24h_usd: c.volume_24h_usd || null,
    canonical_pool_liquidity_usd: c.canonical_pool_liquidity_usd || null,
    pool_address: c.pool_address || null, price_change_24h_bps: c.price_change_24h_bps,
    num_participants: c.num_participants || null, is_currently_live: !!c.is_currently_live,
    twitter: c.twitter || null, creator: c.creator || null,
    security_verdict: c.security_verdict && c.security_verdict.verdict || null,
  };
}
async function aggregate() {
  const pumpBase = 'https://frontend-api-v3.pump.fun/coins/currently-live?offset=0&includeNsfw=false';
  const jobs = [
    settle('dex_boosts_top', getJson('https://api.dexscreener.com/token-boosts/top/v1')),
    settle('dex_boosts_latest', getJson('https://api.dexscreener.com/token-boosts/latest/v1')),
    settle('dex_profiles_latest', getJson('https://api.dexscreener.com/token-profiles/latest/v1')),
    settle('pump_new', getJson(pumpBase + '&limit=30&sort=created_timestamp&order=DESC')),
    settle('pump_mcap', getJson(pumpBase + '&limit=30&sort=market_cap&order=DESC')),
    settle('pump_active', getJson(pumpBase + '&limit=30&sort=last_trade_timestamp&order=DESC')),
    settle('gecko_new', getJson('https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1')),
    settle('gecko_trending', getJson('https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1')),
    settle('sol_pair', getJson('https://api.dexscreener.com/latest/dex/pairs/solana/58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2')),
  ];
  const res = await Promise.all(jobs);
  const by = {}; res.forEach(r => { by[r.name] = r; });

  // Resolve boosted/profile tokens to real pairs (price/mcap/liq/vol/txns).
  const addrs = [];
  ['dex_boosts_top', 'dex_boosts_latest', 'dex_profiles_latest'].forEach(k => {
    const arr = Array.isArray(by[k].data) ? by[k].data : [];
    arr.filter(x => x && x.chainId === 'solana' && x.tokenAddress)
      .forEach(x => { if (!addrs.includes(x.tokenAddress)) addrs.push(x.tokenAddress); });
  });
  let dexPairs = [];
  if (addrs.length) {
    const chunks = [];
    for (let i = 0; i < Math.min(addrs.length, 60); i += 30) chunks.push(addrs.slice(i, i + 30));
    const pairRes = await Promise.all(chunks.map((c, i) =>
      settle('dex_pairs_' + i, getJson('https://api.dexscreener.com/latest/dex/tokens/' + c.join(',')))));
    pairRes.forEach(r => { by[r.name] = r; if (r.ok && r.data && Array.isArray(r.data.pairs)) dexPairs = dexPairs.concat(r.data.pairs); });
  }
  const boostAmt = {};
  ['dex_boosts_top', 'dex_boosts_latest'].forEach(k => {
    (Array.isArray(by[k].data) ? by[k].data : []).forEach(x => {
      if (x && x.tokenAddress) boostAmt[x.tokenAddress] = Math.max(boostAmt[x.tokenAddress] || 0, x.totalAmount || x.amount || 0);
    });
  });
  dexPairs.forEach(p => { if (p.baseToken && boostAmt[p.baseToken.address]) p._boost = boostAmt[p.baseToken.address]; });

  const pump = {};
  ['pump_new', 'pump_mcap', 'pump_active'].forEach(k => {
    (Array.isArray(by[k].data) ? by[k].data : []).forEach(c => { const t = trimPump(c); if (t) pump[t.mint] = t; });
  });
  const sources = {};
  Object.values(by).forEach(r => {
    sources[r.name] = r.ok
      ? { ok: true, count: Array.isArray(r.data) ? r.data.length : (r.data && r.data.data ? r.data.data.length : (r.data && r.data.pairs ? r.data.pairs.length : 1)) }
      : { ok: false, error: r.error };
  });
  return {
    ok: Object.values(sources).some(s => s.ok),
    fetched_at: new Date().toISOString(),
    sources,
    sol: by.sol_pair.ok && by.sol_pair.data && by.sol_pair.data.pair ? by.sol_pair.data.pair : null,
    dex_pairs: dexPairs.slice(0, 120),
    pump_coins: Object.values(pump),
    gecko_new: by.gecko_new.ok && by.gecko_new.data ? by.gecko_new.data.data || [] : [],
    gecko_trending: by.gecko_trending.ok && by.gecko_trending.data ? by.gecko_trending.data.data || [] : [],
    note: 'Read-only live market data. Real executor LOCKED: funded wallet + Anthony exact trade approval + risk limits required (money Ask).',
  };
}

async function tradingHandler(req, res) {
  // Same seal as the deck: owner or signed-in session only, no public proxy.
  let authed = isOwner(req);
  if (!authed) {
    try { const s = await sessions.currentSession(req); authed = !!(s && s.record); } catch {}
  }
  if (!authed) return res.status(401).json({ ok: false, error: 'owner_or_session_required' });
  const qs = new URL(req.url, 'https://vision.anthonyasi.com').searchParams;
  if (qs.get('trading') === 'ohlcv') {
    const pool = String(qs.get('pool') || '');
    if (!/^[A-Za-z0-9]{32,64}$/.test(pool)) return res.status(400).json({ ok: false, error: 'bad_pool' });
    const tfMap = { '1m': ['minute', 1], '5m': ['minute', 5], '15m': ['minute', 15], '1h': ['hour', 1], '1d': ['day', 1] };
    const t = tfMap[qs.get('tf')] || tfMap['5m'];
    try {
      const j = await getJson('https://api.geckoterminal.com/api/v2/networks/solana/pools/' + pool +
        '/ohlcv/' + t[0] + '?aggregate=' + t[1] + '&limit=120');
      const list = (j.data && j.data.attributes && j.data.attributes.ohlcv_list) || [];
      res.setHeader('Cache-Control', 'private, max-age=10');
      return res.status(200).json({ ok: true, fetched_at: new Date().toISOString(), source: 'geckoterminal_ohlcv', candles: list.slice().reverse() });
    } catch (e) { return res.status(502).json({ ok: false, error: String((e && e.message) || 'ohlcv_failed') }); }
  }
  if (qs.get('trading') === 'tick') {
    // Live memecoin tick via DexScreener (browser-direct is CORS/rate blocked).
    const pair = String(qs.get('pair') || ''), mint = String(qs.get('mint') || '');
    if (!/^[A-Za-z0-9]{32,64}$/.test(pair) && !/^[A-Za-z0-9]{32,64}$/.test(mint))
      return res.status(400).json({ ok: false, error: 'bad_pair_mint' });
    try {
      let j = pair ? await getJson('https://api.dexscreener.com/latest/dex/pairs/solana/' + pair).catch(() => null) : null;
      let pr = j && j.pairs && j.pairs[0];
      if (!pr && mint) {
        j = await getJson('https://api.dexscreener.com/latest/dex/tokens/' + mint);
        pr = (j.pairs || []).sort((a, b) => ((b.liquidity && b.liquidity.usd) || 0) - ((a.liquidity && a.liquidity.usd) || 0))[0];
      }
      if (!pr) return res.status(502).json({ ok: false, error: 'no_pair' });
      res.setHeader('Cache-Control', 'private, max-age=2');
      return res.status(200).json({ ok: true, fetched_at: new Date().toISOString(), source: 'dexscreener_tick',
        price: parseFloat(pr.priceUsd), pair: pr.pairAddress, symbol: pr.baseToken && pr.baseToken.symbol,
        liquidity: pr.liquidity && pr.liquidity.usd, volume5m: pr.volume && pr.volume.m5 });
    } catch (e) { return res.status(502).json({ ok: false, error: String((e && e.message) || 'tick_failed') }); }
  }
  if (qs.get('trading') === 'book') {
    try {
      const [book, trades, majors] = await Promise.all([
        getJson('https://api.exchange.coinbase.com/products/SOL-USD/book?level=2'),
        getJson('https://api.exchange.coinbase.com/products/SOL-USD/trades?limit=18'),
        getJson('https://api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true').catch(() => null),
      ]);
      res.setHeader('Cache-Control', 'private, max-age=3');
      return res.status(200).json({ ok: true, fetched_at: new Date().toISOString(), source: 'coinbase+coingecko',
        asks: (book.asks || []).slice(0, 9), bids: (book.bids || []).slice(0, 9),
        trades: Array.isArray(trades) ? trades : [], majors });
    } catch (e) { return res.status(502).json({ ok: false, error: String((e && e.message) || 'book_failed') }); }
  }
  if (qs.get('trading') === 'stock') {
    // Free stock/ETF/index quotes+chart via Yahoo chart API (no key).
    const symbol = String(qs.get('symbol') || 'SPY').toUpperCase();
    if (!/^[A-Z0-9.\-^=]{1,12}$/.test(symbol)) return res.status(400).json({ ok: false, error: 'bad_symbol' });
    const interval = ['1m', '5m', '15m', '60m', '1d'].includes(qs.get('interval')) ? qs.get('interval') : '5m';
    const range = { '1m': '1d', '5m': '5d', '15m': '5d', '60m': '1mo', '1d': '6mo' }[interval];
    try {
      const j = await getJson('https://query1.finance.yahoo.com/v8/finance/chart/' +
        encodeURIComponent(symbol) + '?interval=' + interval + '&range=' + range + '&includePrePost=false');
      const r0 = j && j.chart && j.chart.result && j.chart.result[0];
      if (!r0) return res.status(502).json({ ok: false, error: 'no_chart' });
      const q = (r0.indicators && r0.indicators.quote && r0.indicators.quote[0]) || {};
      const candles = (r0.timestamp || []).map((t, i) => [t, q.open && q.open[i], q.high && q.high[i], q.low && q.low[i], q.close && q.close[i], q.volume && q.volume[i]])
        .filter(c => c[4] != null);
      res.setHeader('Cache-Control', 'private, max-age=15');
      return res.status(200).json({ ok: true, fetched_at: new Date().toISOString(), source: 'yahoo_chart',
        symbol, meta: r0.meta || {}, candles });
    } catch (e) { return res.status(502).json({ ok: false, error: String((e && e.message) || 'stock_fetch_failed') }); }
  }
  const now = Date.now();
  if (cache.body && now - cache.at < TTL_MS) {
    res.setHeader('Cache-Control', 'private, max-age=5');
    return res.status(200).json({ ...cache.body, cached: true, cache_age_ms: now - cache.at });
  }
  try {
    const body = await aggregate();
    cache = { at: now, body };
    res.setHeader('Cache-Control', 'private, max-age=5');
    return res.status(200).json({ ...body, cached: false });
  } catch (e) {
    return res.status(502).json({ ok: false, error: String((e && e.message) || 'trading_fetch_failed') });
  }
}
module.exports = { tradingHandler, aggregate };
