// Vision house-lane health — wiring branch feat/connector-wiring.
// Companion to api/connectors/status.js (which covers registry.js entries).
// This covers the HOUSE_CONNECTORS extension entries in house-registry.js:
//
//  - KEYLESS lanes get a real public read (Kraken ticker).
//  - The hosted Instaport MCP gets a JSON-RPC initialize ping — any HTTP
//    answer proves reachability ONLY; app-side auth for Vision is an open
//    item and is never claimed here.
//  - API-KEY lanes are reported as env-presence (configured boolean + env
//    NAMES). Presence is not proof; Vision-side proof calls are owed after
//    seating, and her seat is UNPROVEN (she has never answered), so every
//    houseState stays exactly as recorded in house-registry.js.
//  - One attempt per lane; a provider 429 is a hard stop, reported as-is.
'use strict';

const { HOUSE_CONNECTORS } = require('./house-registry');

const TIMEOUT_MS = 8000;

async function probe(url, init) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...(init || {}), signal: controller.signal });
    return { status: res.status, ok: res.ok };
  } finally {
    clearTimeout(timer);
  }
}

async function checkOne(c) {
  const base = { id: c.id, houseState: c.houseState };
  if (c.id === 'kraken') {
    try {
      const r = await probe('https://api.kraken.com/0/public/Ticker?pair=XBTUSD');
      return { ...base, probed: 'keyless-read', up: r.ok, detail: `HTTP ${r.status}` };
    } catch (e) {
      return { ...base, probed: 'keyless-read', up: false, detail: String((e && e.name) || e) };
    }
  }
  if (c.id === 'instaport') {
    try {
      const r = await probe('https://mcp.instaport.ai/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
        body: JSON.stringify({
          jsonrpc: '2.0', id: 1, method: 'initialize',
          params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'vision-health', version: '0.1.0' } },
        }),
      });
      return { ...base, probed: 'mcp-ping', up: r.status > 0, detail: `HTTP ${r.status} (reachability only — app-side auth not proven)` };
    } catch (e) {
      return { ...base, probed: 'mcp-ping', up: false, detail: String((e && e.name) || e) };
    }
  }
  if (c.auth === 'mcp') {
    return { ...base, probed: 'not-probed-here', up: null, detail: 'MCP lane probed from the house seat, not from Vision\u2019s runtime.' };
  }
  if (c.env && c.env.length) {
    const missing = c.env.filter((n) => !process.env[n]);
    return {
      ...base, probed: 'env-presence', up: null, missing,
      detail: missing.length ? 'env names not present in this runtime' : 'env names present (presence is not a proof call)',
    };
  }
  return { ...base, probed: 'not-probed-here', up: null };
}

async function houseHealth() {
  const connectors = [];
  for (const c of HOUSE_CONNECTORS) connectors.push(await checkOne(c));
  return { app: 'Vision', surface: 'house_connector_health', connectors };
}

module.exports = { houseHealth };
