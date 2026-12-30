// USER-FACING CONNECT SURFACE — SPEC for Vision.
// Tony's order, Dec 30, 2026 (~00:17 CST): the apps show the connectors
// openly so END USERS can connect THEIR OWN accounts independently,
// alongside Tony's house accounts (which stay tied to his accounts).
//
// STATE: SPEC-ONLY for the house lanes. What already exists in Vision:
// registry.js models per-connector OAuth (authorize/callback routes in
// api/connectors/index.js: GET /api/connectors/{id}/authorize,
// /callback, /status, POST /action) under her permission model
// (Allow/Deny, Ask only for money/credit, secrets human-only). The OAuth
// registry entries are therefore the per-user-connectable set BY DESIGN:
// a user authorizes their own account, the token lands in the vault /
// env token store, and Tony's accounts are untouched.
//
// THIS FILE classifies the HOUSE extension lanes (house-registry.js):
// they are HOUSE-ACCOUNT-ONLY. End users get the feature (voice, market
// research, house data), never Tony's accounts, and these lanes must not
// be offered on a user-facing connect screen. No provider capability is
// claimed beyond the MATRIX
// (~/workspace/launch-ops/connector-wiring-4apps/MATRIX.md).
'use strict';

const USER_CONNECT_SPEC = {
  state: 'SPEC-ONLY',
  perUserConnectable:
    'Every oauth2 entry in registry.js (google suite, microsoft suite, meta socials, github, shopify, ...) via the existing authorize/callback routes — the END USER authorizes their own account; tokens live in the vault/token store under her permission model.',
  houseAccountOnly: [
    { group: 'llm-lanes', ids: ['venice', 'groq', 'openrouter', 'unorouter', 'deepseek'], why: 'House API keys power Vision\u2019s own brain; billed to the house.' },
    { group: 'voice', ids: ['elevenlabs'], why: 'House voice lane; users hear Vision speak, they do not get the ElevenLabs account. Audiobooks never route here (owner ruling, Nov 4, 2026).' },
    { group: 'market-research', ids: ['instaport', 'antcoin', 'kraken', 'agentpit'], why: 'House research data, read-only. Instaport per-user linking is NOT established on record — no capability invented. AgentPit stays paper-only (live trading HELD); money/credit actions stay Ask under her permission model regardless.' },
    { group: 'ops-lanes', ids: ['netlify', 'namesilo', 'mapquest', 'cloudflare', 'facebook-graph', 'printful', 'brevo', 'nvidia', 'abliteration', 'neon'], why: 'House operations lanes; no end-user account concept applies.' },
    { group: 'server-lanes', ids: ['house-properties', 'literature', 'mesh', 'modal', 'runway', 'webcad'], why: 'Server-side / platform lanes with no per-user credential. WebCAD\u2019s doc states no app-side route.' },
  ],
  houseAccountsNote:
    'Tony\u2019s connector accounts stay tied to his accounts. Team access runs through the house Secure Vault; repos hold env NAMES and status only.',
};

module.exports = { USER_CONNECT_SPEC };
