// Vision house connector extension — wiring branch feat/connector-wiring.
// Lane: house wiring run, Dec 30, 2026 (Tony's direct orders Dec 29–30).
//
// This file EXTENDS api/_lib/connectors/registry.js in the same declarative
// style: provider entries, env-var NAMES (never values), honest status.
// It does NOT edit the existing registry — the merge step (importing these
// entries into CONNECTORS) is a separate, reviewable change. Until merged,
// nothing in this file makes any connector usable or "connected" in Vision.
//
// HONESTY RULE (matches registry.js's own header): listing != connected.
// houseState below is the HOUSE-side state from the Muse seat proof record
// (~/workspace/launch-ops/connector-wiring-4apps/MATRIX.md, Dec 29, 2026;
// connector-duplication STATUS.md, Dec 26, 2026). For Vision EVERY house
// lane is SPEC-ONLY: nothing is seated in Vision, and her seat is UNPROVEN
// (she has never answered) — states can only rise on read-backs from her
// side after seating via the Secure Vault flow.
//
// TEAM ACCESS (Tony's order, Dec 30, 2026): the whole team's connector
// access runs through the house Secure Vault pattern. Values live only in
// the vault / env token store (see registry.js header + token-store);
// repos hold env NAMES and status only.
'use strict';

// Entry shape mirrors registry.js conventions:
//   id, name, group, auth ('api-key' | 'oauth2' | 'mcp' | 'keyless'),
//   env (env-var NAMES only), houseState, note.
// Actions are intentionally NOT declared here: an action allowlist is only
// written once a lane is seated and proof-called from Vision's side.
const H = (id, name, group, auth, env, houseState, note) => ({
  id, name, group, auth, env, houseState, note: note || null,
});

const HOUSE_CONNECTORS = [
  // --- House LLM / service lanes (proven in Anthony Asi's env, Dec 26, 2026;
  //     for Vision: SPEC-ONLY until seated + proof-called from her side) ---
  H('venice', 'Venice', 'ai', 'api-key', ['VENICE_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi (house seat proof, Dec 26, 2026).'),
  H('groq', 'Groq', 'ai', 'api-key', ['GROQ_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi. Needs a normal app User-Agent.'),
  H('openrouter', 'OpenRouter', 'ai', 'api-key', ['OPENROUTER_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi.'),
  H('unorouter', 'UnoRouter', 'ai', 'api-key', ['UNOROUTER_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi.'),
  H('deepseek', 'DeepSeek', 'ai', 'api-key', ['DEEPSEEK_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi. Chat calls spend account balance.'),
  H('elevenlabs', 'ElevenLabs (voice)', 'ai', 'api-key', ['ELEVENLABS_API_KEY'], 'SPEC-ONLY', 'PRIORITY: Vision\u2019s voice. See voice-elevenlabs.js in this folder. House lane SEATED-PROVEN (Dec 26, 2026). Audiobooks NEVER route to ElevenLabs (owner ruling, Nov 4, 2026).'),
  H('netlify', 'Netlify', 'dev', 'api-key', ['NETLIFY_TOKEN'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi. Read-first by house ruling.'),
  H('namesilo', 'NameSilo', 'dev', 'api-key', ['NAMESILO_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi.'),
  H('mapquest', 'MapQuest', 'data', 'api-key', ['MAPQUEST_API_KEY'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi.'),
  H('cloudflare', 'Cloudflare', 'dev', 'api-key', ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi. ACCOUNT_ID is a scope value, not a secret.'),
  H('facebook-graph', 'Facebook Graph', 'social', 'api-key', ['FACEBOOK_GRAPH_TOKEN'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi. Reach is page-scoped until Business Settings assigns more. (Distinct from the OAuth facebook entry in registry.js.)'),
  H('printful', 'Printful', 'commerce', 'api-key', ['PRINTFUL_API_TOKEN'], 'SPEC-ONLY', 'SEATED-PROVEN in Anthony Asi.'),

  // --- Seated in AA, proof not PASS ---
  H('brevo', 'Brevo', 'comms', 'api-key', ['BREVO_API_KEY'], 'SPEC-ONLY', 'SEATED-UNPROVEN in AA: proof FAIL — Brevo IP allowlist rejects the house egress (401). Owner step at app.brevo.com/security/authorised_ips.'),
  H('nvidia', 'NVIDIA Build API', 'ai', 'api-key', ['NVIDIA_API_KEY'], 'SPEC-ONLY', 'SEATED-UNPROVEN in AA: credential accepted, app-side proof inconclusive; evaluation-only terms.'),
  H('abliteration', 'Abliteration', 'ai', 'api-key', ['ABLITERATION_API_KEY'], 'SPEC-ONLY', 'SEATED-UNPROVEN in AA: host timed out on every proof attempt; proof owed since Dec 13, 2026.'),
  H('neon', 'Neon', 'dev', 'api-key', ['NEON_API_KEY'], 'SPEC-ONLY', 'Credential seated in authd, retrievable; live proof inconclusive (API host timeouts, Dec 26, 2026).'),

  // --- MCP / keyless / platform lanes ---
  H('agentpit', 'AgentPit', 'trading', 'mcp', [], 'SPEC-ONLY', 'Hosted MCP, live on the house side. Paper-trading lane only — live trading is HELD (owner ruling, Nov 18, 2026). No trading action may ever be allowlisted from this entry.'),
  H('house-properties', 'House Properties MCP', 'house', 'mcp', [], 'SPEC-ONLY', 'Local MCP server on the house seat; Vision uses its MCP/HTTP face, not env.'),
  H('literature', 'Literature MCP', 'data', 'mcp', [], 'SPEC-ONLY', 'Local MCP server over keyless public lanes.'),
  H('mesh', 'Mesh Cloud MCP', 'house', 'mcp', [], 'SPEC-ONLY', 'Local MCP server present on the house seat; no client proof run on record.'),
  H('antcoin', 'AntCoin Chain Data', 'trading', 'keyless', [], 'SPEC-ONLY', 'Keyless public lanes (GoPlus / Robinhood Chain RPC / GeckoTerminal). Read-only; never trades.'),
  H('kraken', 'Kraken (public market data)', 'trading', 'keyless', [], 'SPEC-ONLY', 'Keyless public API. Read-only by design; never trades.'),
  H('modal', 'Modal', 'ai', 'api-key', ['MODAL_TOKEN_ID', 'MODAL_TOKEN_SECRET'], 'SPEC-ONLY', 'Rig-side pair BY DESIGN — never seat into Vision\u2019s web env. Reach Modal through the house media-engine lane.'),
  H('runway', 'Runway', 'ai', 'oauth2', [], 'SPEC-ONLY', 'Runs through the Muse platform runway_mcp connector (hosted MCP, OAuth). No key exists to copy; generations burn account credits behind the pre-check.'),

  // --- Connected on the Muse side Dec 29–30, 2026; app-side is spec ---
  H('instaport', 'Instaport', 'trading', 'mcp', [], 'SPEC-ONLY', 'Hosted MCP endpoint https://mcp.instaport.ai/mcp. Connected + market-data proof PASSED on the Muse side Dec 29, 2026; portfolio side UNPROVEN (list_portfolios not exposed). App-side auth arrangement is an open item — no key invented. Read-only research for the trading desk; never trades, never an order control. Spec: ~/workspace/launch-ops/instaport-wiring/WIRING-SPEC.md.'),
  H('webcad', 'WebCAD (Web Caddy)', 'design', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse-side access is the connector CLI; its connector doc states NO app-side API/MCP route — an app integration needs WebCAD\u2019s own arrangement. None invented here.'),

  // --- BLOCKED house-wide (blocker named; full list in the MATRIX) ---
  H('activecampaign', 'ActiveCampaign', 'comms', 'api-key', ['ACTIVECAMPAIGN_API_KEY', 'ACTIVECAMPAIGN_API_URL'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('ahrefs', 'Ahrefs', 'data', 'api-key', ['AHREFS_API_KEY'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('backblaze-b2', 'Backblaze B2', 'dev', 'api-key', ['B2_APPLICATION_KEY_ID', 'B2_APPLICATION_KEY'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('basecamp', 'Basecamp', 'productivity', 'api-key', ['BASECAMP_ACCESS_TOKEN'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('call-e', 'CALL-E (AI Rudder)', 'comms', 'api-key', ['CALL_E_API_KEY'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('intercom', 'Intercom', 'comms', 'api-key', ['INTERCOM_ACCESS_TOKEN'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('mailerlite', 'MailerLite', 'comms', 'api-key', ['MAILERLITE_API_KEY'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow.'),
  H('meta-model-api', 'Meta Model API', 'ai', 'api-key', ['META_MODEL_API_KEY'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow when Tony names it.'),
  H('tailscale-api', 'Tailscale API', 'dev', 'api-key', ['TAILSCALE_API_KEY'], 'BLOCKED', 'NOT_SEATED — seat via Secure Vault flow. (Distinct from any OAuth tailscale entry elsewhere.)'),
  H('gemini', 'Gemini (Google AI Studio)', 'ai', 'api-key', ['GEMINI_API_KEY'], 'BLOCKED', 'BLOCKED-CREDENTIAL-ROUTE — authd policy block S693585. Seat the real value via the vault flow.'),
  H('atlassian', 'Atlassian', 'dev', 'api-key', ['ATLASSIAN_API_TOKEN'], 'BLOCKED', 'Already in registry.js as an OAuth-style entry; the house API lane is REJECTED — verify 401 (token expired). Re-seat via vault flow.'),
  H('hackerone', 'HackerOne', 'security', 'api-key', ['HACKERONE_API_USERNAME', 'HACKERONE_API_TOKEN'], 'BLOCKED', 'Credential seated but REJECTED — 401. Needs the combined Basic-form re-seat via Secure Vault (owner packet D-2).'),
  H('deepgram', 'Deepgram', 'ai', 'api-key', ['DEEPGRAM_API_KEY'], 'BLOCKED', 'DEAD — verify 401 twice Dec 26, 2026. Owner re-seat via vault.'),
  H('devpost', 'Devpost', 'dev', 'mcp', ['DEVPOST_API_KEY'], 'BLOCKED', 'Credential seated but REJECTED — hosted MCP endpoint 403.'),
  H('bugcrowd', 'Bugcrowd', 'security', 'api-key', ['BUGCROWD_API_TOKEN'], 'BLOCKED', 'NOT_SEATED — mint + seat is a browser item.'),
  H('intigriti', 'Intigriti', 'security', 'api-key', ['INTIGRITI_API_TOKEN'], 'BLOCKED', 'NOT_SEATED — PAT minted Dec 29, 2026, value never captured; capture/seat via the vault flow.'),
  H('yeswehack', 'YesWeHack', 'security', 'api-key', ['YESWEHACK_API_TOKEN'], 'BLOCKED', 'NOT_SEATED — hunter accounts cannot mint PATs at the provider (role-gated).'),
  H('tigris', 'Tigris', 'dev', 'api-key', ['TIGRIS_ACCESS_KEY_ID', 'TIGRIS_SECRET_ACCESS_KEY'], 'BLOCKED', 'Account does not exist yet — signup first, then vault seating.'),
  H('hackenproof', 'HackenProof', 'security', 'api-key', ['HACKENPROOF_API_KEY'], 'BLOCKED', 'Docs-only scaffold — no live API lane built. Env name PROPOSED.'),
  H('kaggle', 'Kaggle', 'data', 'api-key', ['KAGGLE_API_TOKEN'], 'BLOCKED', 'Docs-only scaffold — no live API lane built. Env name PROPOSED.'),
  H('webagent', 'Web Agent (Lenovo)', 'house', 'mcp', [], 'BLOCKED', 'Host lane, not an app credential; the Lenovo host is dark per the standing record.'),


  // --- Connected on the Muse side Dec 30, 2026 — SPEC-ONLY in every app ---
  H('prophecy_ai', 'Prophecy AI', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Sports data across MLB, NFL, NBA and NHL: schedules, standings, lineups, team and player stats, box scores. Tony flagged it Dec 30, 2026 as a priority lane for the prediction and trading desks — read-only research input to the prediction desk; never a trade signal by itself and never advice copy. Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY.'),
  H('fizzy', 'Fizzy', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Boards and cards project tracking.'),
  H('wix', 'Wix', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Website management lane. Backup only — house properties serve through Obsidian City.'),
  H('typeform', 'Typeform', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Forms and surveys, response analysis.'),
  H('partypal', 'PartyPal', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Party planning: invitations, guest responses, budgets, vendors.'),
  H('peristyle_grocery_cart', 'Peristyle Grocery Cart', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Recipes and meal plans matched to Kroger or Walmart products, pantry tracking.'),
  H('dmi_tools', 'DMI Tools', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Diamond core drill bit catalog search, availability and retail pricing — field business lane.'),
  H('within', 'Within', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Live stock, prices, sizes and delivered cost from independent boutiques.'),
  H('withings', 'Withings', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Health measurements: weight, blood pressure, heart rate, steps, sleep, workouts, ECG.'),
  H('estimatekit', 'EstimateKit', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Customers, estimates from templates and price books, jobs and invoices — field business lane.'),
  H('gift_genius', 'Gift Genius', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Gift ideas by interest, occasion and budget.'),
  H('playdrop', 'PlayDrop', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Browser game publishing, shareable play links, leaderboards/saves/multiplayer SDK.'),
  H('wigoo', 'Wigoo', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. Travel eSIM plans by country and region.'),
  H('help_me_find_jobs', 'Help Me Find Jobs', 'platform', 'oauth2', [], 'SPEC-ONLY', 'Connected on the Muse side Dec 30, 2026 (Tony). Muse platform connection only — no app-side API/MCP route established for this app, no env names or capabilities invented. SPEC-ONLY. US job listings search, bookmarks, application tracking.'),

  // --- EXCLUDED — never wire ---
  H('cursor-grok', 'Cursor Grok', 'ai', 'api-key', [], 'EXCLUDED', 'REMOVED by owner order Nov 5, 2026 (xAI retired). Never re-seat.'),
  H('xai', 'xAI', 'ai', 'api-key', ['XAI_API_KEY'], 'EXCLUDED', 'REMOVED by owner order Nov 5, 2026. Never re-seat.'),
  H('kdp', 'Amazon KDP', 'commerce', 'keyless', [], 'EXCLUDED', 'No KDP API exists by Amazon\u2019s design — dashboard + local report parser only.'),
];

module.exports = { HOUSE_CONNECTORS };
